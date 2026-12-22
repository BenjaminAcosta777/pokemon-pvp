import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { HOENN_SPECIES, HOENN_LEARNSETS, HOENN_INITIAL } from '../src/data/hoenn-species.mjs';
import { HOENN_MOVES } from '../src/data/hoenn-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage, movePower } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP } from '../src/battle/pp.mjs';
import { performStatusAwareMove, applyEndOfTurnEffects } from '../src/battle/turn-engine.mjs';
import { changeStage } from '../src/data/abilities.mjs';

const BattleStats = withBattleStats(class {});
const getModifiedStat = BattleStats.prototype.getModifiedStat;
const move = key => {
    assert.ok(MOVIMIENTOS[key], 'movimiento inexistente: ' + key);
    return { ...MOVIMIENTOS[key], key };
};

function makePokemon({ name = 'Sujeto', type = 'Normal', ability = 'Ninguna', item = 'ninguno', moves = [], level = 50, stats = {}, status = null } = {}) {
    const base = { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100, ...stats };
    return {
        name, speciesName: name, type, level, ability, originalAbility: ability, originalType: type,
        item, itemUsed: false, stats: base, baseStats: { ...base }, maxHP: base.hp, hp: base.hp,
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 },
        pp: initialPP(moves, MOVIMIENTOS), moveset: moves, status, statusTurns: 0
    };
}

function makeContext(player, enemy, overrides = {}) {
    const ctx = {
        playerPokemon: player, enemyPokemon: enemy,
        battleField: createField(), hazards: createHazards(),
        battleSettings: { showDamage: false }, pendingPivot: null,
        battleMessage: { text: '', setText(text) { this.text = text; } },
        random: () => 0.5,
        getModifiedStat(pokemon, stat, critical = false, isDefending = false) {
            return getModifiedStat.call(this, pokemon, stat, critical, isDefending);
        },
        moveHits: () => true,
        calculateDamage(attacker, defender, usedMove) {
            return rollDamage(attacker, defender, usedMove, this.getModifiedStat.bind(this), this.random, this.battleField);
        },
        changeStatStage(pokemon, stat, amount, source = pokemon) {
            return changeStage(pokemon, stat, amount, source);
        },
        playConditionEffect() {}, playAbilityEffect() {}, playStageDifferences() {},
        showDamageAbility() {}, animateAttack() {}, playAttackEffect() {},
        updateHPBars() {}, syncHazardDisplay() {}, syncFieldDisplay() {},
        hasReserve: () => false, gameAudio: { effect() {} }
    };
    return Object.assign(ctx, overrides);
}

test('Hoenn esta completo: 135 especies (252-386) con habilidades, movimientos y sprites', () => {
    const hoenn = POKEMON.filter(pokemon => pokemon.id >= 252 && pokemon.id <= 386);
    assert.equal(hoenn.length, 135);
    assert.deepEqual(hoenn.map(p => p.id).sort((a, b) => a - b), Array.from({ length: 135 }, (_, i) => 252 + i));
    assert.equal(HOENN_SPECIES.length, 128);
    const ids = POKEMON.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, 'ids duplicados en el catalogo');
    for (const pokemon of hoenn) {
        assert.ok(ABILITIES[pokemon.name]?.length, pokemon.name + ': sin habilidades');
        for (const label of ABILITIES[pokemon.name]) {
            assert.ok(ABILITY_DESCRIPTIONS[label], pokemon.name + ': habilidad sin descripcion: ' + label);
        }
        const learnset = APRENDIZAJE[pokemon.name] || [];
        assert.ok(learnset.length >= 1, pokemon.name + ': sin aprendizaje');
        for (const key of learnset) assert.ok(MOVIMIENTOS[key], pokemon.name + ': movimiento invalido ' + key);
        const initial = MOVIMIENTOS_INICIALES[pokemon.name] || [];
        assert.ok(initial.length >= 1 && initial.length <= 4, pokemon.name + ': iniciales invalidos');
        for (const key of initial) assert.ok(learnset.includes(key), pokemon.name + ': inicial fuera del aprendizaje');
        for (const suffix of ['', '_back']) {
            const file = `public/sprites/pokemon/${pokemon.id}${suffix}.png`;
            assert.ok(existsSync(file), `${pokemon.name}: falta ${file}`);
            const header = readFileSync(file).subarray(0, 4).toString('hex');
            assert.equal(header, '89504e47', `${pokemon.name}: ${file} no es PNG`);
        }
    }
    assert.deepEqual(Object.keys(HOENN_LEARNSETS).sort(), HOENN_SPECIES.map(p => p.name).sort());
    assert.deepEqual(Object.keys(HOENN_INITIAL).sort(), HOENN_SPECIES.map(p => p.name).sort());
});

test('los 85 movimientos nuevos de Hoenn estan en el catalogo, tienen slug y se aprenden', () => {
    assert.equal(Object.keys(HOENN_MOVES).length, 85);
    const learned = new Set(POKEMON.flatMap(pokemon => APRENDIZAJE[pokemon.name] || []));
    for (const [key, data] of Object.entries(HOENN_MOVES)) {
        assert.ok(MOVIMIENTOS[key], key);
        assert.equal(MOVIMIENTOS[key].nombre, data.nombre, key);
        assert.ok(MOVE_SLUGS[key], key + ': falta slug de PokeAPI');
        assert.ok(learned.has(key), 'nadie aprende ' + key);
        assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
        assert.ok(data.precision >= 0 && data.precision <= 100, key);
        assert.ok(data.pp >= 1, key);
    }
});

test('Reserva, Escupir y Tragar comparten reservas acumuladas', () => {
    const storer = makePokemon({ name: 'Reserva', moves: ['reserva', 'escupir', 'tragar'] });
    const dummy = makePokemon({ name: 'Dummy' });
    const ctx = makeContext(storer, dummy);
    performStatusAwareMove(ctx, move('reserva'), storer, dummy);
    performStatusAwareMove(ctx, move('reserva'), storer, dummy);
    assert.equal(storer.stock, 2);
    assert.equal(storer.stages.def, 2);
    assert.equal(storer.stages.spd, 2);

    const singleTarget = makePokemon({ name: 'Objetivo' });
    const singleAttacker = makePokemon({ name: 'Reserva2', moves: ['escupir'] });
    singleAttacker.stock = 1;
    performStatusAwareMove(makeContext(singleAttacker, singleTarget), { ...move('escupir'), poder: 50 }, singleAttacker, singleTarget);
    const singleDamage = singleTarget.maxHP - singleTarget.hp;

    performStatusAwareMove(ctx, move('escupir'), storer, dummy);
    assert.equal(storer.stock, 0);
    assert.ok(Math.abs((dummy.maxHP - dummy.hp) - singleDamage * 2) <= 2);

    storer.stock = 2;
    storer.hp = 50;
    performStatusAwareMove(ctx, move('tragar'), storer, dummy);
    assert.equal(storer.hp, 150);
    assert.equal(storer.stock, 0);
});

test('Mofa bloquea movimientos de estado y Tormento bloquea repetir movimiento', () => {
    const taunter = makePokemon({ name: 'Mofador', moves: ['mofa'] });
    const target = makePokemon({ name: 'Objetivo', moves: ['danzaDragon', 'placaje'] });
    const ctx = makeContext(taunter, target);
    performStatusAwareMove(ctx, move('mofa'), taunter, target);
    assert.equal(target.tauntedTurns, 3);
    performStatusAwareMove(ctx, move('danzaDragon'), target, taunter);
    assert.equal(target.stages.atk, 0);
    assert.equal(target.pp.danzaDragon, MOVIMIENTOS.danzaDragon.pp);
    assert.match(ctx.battleMessage.text, /Mofa/);

    const tormenter = makePokemon({ name: 'Tormentoso', moves: ['tormento'] });
    const repeater = makePokemon({ name: 'Repetidor', moves: ['placaje'] });
    const ctx2 = makeContext(tormenter, repeater);
    performStatusAwareMove(ctx2, move('tormento'), tormenter, repeater);
    performStatusAwareMove(ctx2, move('placaje'), repeater, tormenter);
    const hpAfterFirst = tormenter.hp;
    performStatusAwareMove(ctx2, move('placaje'), repeater, tormenter);
    assert.equal(tormenter.hp, hpAfterFirst);
    assert.match(ctx2.battleMessage.text, /Tormento/);
});

test('Truco e Intercambio intercambian objeto y habilidad; Legado debilita al usuario', () => {
    const tricky = makePokemon({ name: 'Truco', moves: ['truco'], item: 'restos' });
    const carrier = makePokemon({ name: 'Portador', item: 'vidasfera' });
    performStatusAwareMove(makeContext(tricky, carrier), move('truco'), tricky, carrier);
    assert.equal(tricky.item, 'vidasfera');
    assert.equal(carrier.item, 'restos');

    const swapper = makePokemon({ name: 'Swap', ability: 'Impulso', moves: ['intercambio'] });
    const other = makePokemon({ name: 'Otro', ability: 'Absorbe Agua' });
    performStatusAwareMove(makeContext(swapper, other), move('intercambio'), swapper, other);
    assert.equal(swapper.ability, 'Absorbe Agua');
    assert.equal(other.ability, 'Impulso');

    const mementoUser = makePokemon({ name: 'Legado', moves: ['legado'] });
    const victim = makePokemon({ name: 'Victima' });
    performStatusAwareMove(makeContext(mementoUser, victim), move('legado'), mementoUser, victim);
    assert.equal(mementoUser.hp, 0);
    assert.equal(victim.stages.atk, -2);
    assert.equal(victim.stages.spa, -2);
});

test('Deseo cura al turno siguiente, Carga potencia el siguiente Eléctrico y Bostezo duerme', () => {
    const wisher = makePokemon({ name: 'Deseoso', moves: ['deseo'] });
    wisher.hp = 80;
    const dummy = makePokemon({ name: 'Dummy' });
    const wishCtx = makeContext(wisher, dummy);
    performStatusAwareMove(wishCtx, move('deseo'), wisher, dummy);
    applyEndOfTurnEffects(wishCtx);
    assert.equal(wisher.hp, 80);
    applyEndOfTurnEffects(wishCtx);
    assert.equal(wisher.hp, 180);

    const charger = makePokemon({ name: 'Cargador', type: 'Eléctrico', moves: ['carga', 'rayo'] });
    const target = makePokemon({ name: 'Planta', type: 'Planta' });
    const chargeCtx = makeContext(charger, target);
    performStatusAwareMove(chargeCtx, move('carga'), charger, target);
    assert.equal(charger.charged, true);
    assert.equal(charger.stages.def, 1);
    performStatusAwareMove(chargeCtx, move('rayo'), charger, target);
    assert.equal(charger.charged, false);
    const chargedDamage = target.maxHP - target.hp;

    const plain = makePokemon({ name: 'Plano', type: 'Eléctrico', moves: ['rayo'] });
    const plainTarget = makePokemon({ name: 'Planta', type: 'Planta' });
    performStatusAwareMove(makeContext(plain, plainTarget), move('rayo'), plain, plainTarget);
    assert.ok(Math.abs(chargedDamage - (plainTarget.maxHP - plainTarget.hp) * 2) <= 1);

    const yawner = makePokemon({ name: 'Bostezador', moves: ['bostezo'] });
    const sleepy = makePokemon({ name: 'Dormilon' });
    const yawnCtx = makeContext(yawner, sleepy);
    performStatusAwareMove(yawnCtx, move('bostezo'), yawner, sleepy);
    applyEndOfTurnEffects(yawnCtx);
    assert.equal(sleepy.status, null);
    applyEndOfTurnEffects(yawnCtx);
    assert.equal(sleepy.status, 'sueno');
});

test('Constancia, Frío Polar, Empujón variable y Fachada funcionan según sus reglas', () => {
    const equalizer = makePokemon({ name: 'Igualador', moves: ['constancia'] });
    equalizer.hp = 50;
    const fuller = makePokemon({ name: 'Lleno' });
    fuller.hp = 170;
    performStatusAwareMove(makeContext(equalizer, fuller), move('constancia'), equalizer, fuller);
    assert.equal(fuller.hp, 50);

    const freezer = makePokemon({ name: 'Gélido', moves: ['frioPolar'] });
    const victim = makePokemon({ name: 'Víctima' });
    performStatusAwareMove(makeContext(freezer, victim), move('frioPolar'), freezer, victim);
    assert.equal(victim.hp, 0);

    const lowFreezer = makePokemon({ name: 'Bajo', moves: ['frioPolar'], level: 40 });
    const highVictim = makePokemon({ name: 'Alto', level: 60 });
    performStatusAwareMove(makeContext(lowFreezer, highVictim), move('frioPolar'), lowFreezer, highVictim);
    assert.equal(highVictim.hp, highVictim.maxHP);

    const pusher = makePokemon({ name: 'Empujador', moves: ['empujon'] });
    const pushed = makePokemon({ name: 'Empujado' });
    const pushCtx = makeContext(pusher, pushed);
    performStatusAwareMove(pushCtx, move('empujon'), pusher, pushed);
    assert.match(pushCtx.battleMessage.text, /Golpeó 4 veces/);

    const singlePusher = makePokemon({ name: 'Uno', moves: ['empujon'] });
    const singlePushed = makePokemon({ name: 'Otro' });
    performStatusAwareMove(makeContext(singlePusher, singlePushed), { ...move('empujon'), golpesRango: null, golpes: 1 }, singlePusher, singlePushed);
    assert.equal(pushed.maxHP - pushed.hp, (singlePushed.maxHP - singlePushed.hp) * 4);

    const facade = makePokemon({ name: 'Fachada', moves: ['fachada'], status: 'quemadura' });
    assert.equal(movePower(facade, move('fachada')), 140);
    const healthy = makePokemon({ name: 'Sano', moves: ['fachada'] });
    assert.equal(movePower(healthy, move('fachada')), 70);
});
