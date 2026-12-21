import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { JOHTO_SPECIES, JOHTO_LEARNSETS, JOHTO_INITIAL } from '../src/data/johto-species.mjs';
import { JOHTO_MOVES } from '../src/data/johto-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { hitChance } from '../src/battle/accuracy.mjs';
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

test('Johto esta completo: 100 especies (152-251) con habilidades, movimientos y sprites', () => {
    const johto = POKEMON.filter(pokemon => pokemon.id >= 152 && pokemon.id <= 251);
    assert.equal(johto.length, 100);
    assert.deepEqual(johto.map(p => p.id).sort((a, b) => a - b), Array.from({ length: 100 }, (_, i) => 152 + i));
    assert.equal(JOHTO_SPECIES.length, 94);
    for (const pokemon of johto) {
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
    assert.deepEqual(Object.keys(JOHTO_LEARNSETS).sort(), JOHTO_SPECIES.map(p => p.name).sort());
    assert.deepEqual(Object.keys(JOHTO_INITIAL).sort(), JOHTO_SPECIES.map(p => p.name).sort());
});

test('los 65 movimientos nuevos de Johto estan en el catalogo, tienen slug y se aprenden', () => {
    assert.equal(Object.keys(JOHTO_MOVES).length, 65);
    const learned = new Set(POKEMON.flatMap(pokemon => APRENDIZAJE[pokemon.name] || []));
    for (const [key, data] of Object.entries(JOHTO_MOVES)) {
        assert.ok(MOVIMIENTOS[key], key);
        assert.equal(MOVIMIENTOS[key].nombre, data.nombre, key);
        assert.ok(MOVE_SLUGS[key], key + ': falta slug de PokeAPI');
        assert.ok(learned.has(key), 'nadie aprende ' + key);
        assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
        assert.ok(data.precision >= 0 && data.precision <= 100, key);
        assert.ok(data.pp >= 1, key);
    }
});

test('los movimientos de Johto con efectos funcionan en el motor de turnos', () => {
    const attacker = makePokemon({ name: 'Atacante', moves: ['triplePatada'] });
    const defender = makePokemon({ name: 'Defensor' });
    const tripleCtx = makeContext(attacker, defender);
    performStatusAwareMove(tripleCtx, move('triplePatada'), attacker, defender);
    const tripleDamage = defender.maxHP - defender.hp;

    const singleAttacker = makePokemon({ name: 'Atacante', moves: ['triplePatada'] });
    const singleDefender = makePokemon({ name: 'Defensor' });
    const singleMove = { ...move('triplePatada'), golpes: 1 };
    performStatusAwareMove(makeContext(singleAttacker, singleDefender), singleMove, singleAttacker, singleDefender);
    assert.equal(tripleDamage, (singleDefender.maxHP - singleDefender.hp) * 3);
    assert.match(tripleCtx.battleMessage.text, /Golpeó 3 veces/);

    const protector = makePokemon({ name: 'Protector', moves: ['proteccion'] });
    const rival = makePokemon({ name: 'Rival', moves: ['placaje'] });
    const protectCtx = makeContext(protector, rival);
    performStatusAwareMove(protectCtx, move('proteccion'), protector, rival);
    performStatusAwareMove(protectCtx, move('placaje'), rival, protector);
    assert.equal(protector.hp, protector.maxHP);
    assert.match(protectCtx.battleMessage.text, /se protegió/);

    const endurer = makePokemon({ name: 'Resistente', moves: ['aguante'] });
    const brute = makePokemon({ name: 'Bruto', moves: ['placaje'], stats: { atk: 1000 } });
    const endureCtx = makeContext(endurer, brute);
    performStatusAwareMove(endureCtx, move('aguante'), endurer, brute);
    performStatusAwareMove(endureCtx, move('placaje'), brute, endurer);
    assert.equal(endurer.hp, 1);

    const swiper = makePokemon({ name: 'Swiper', moves: ['falsoTortazo'], stats: { atk: 500 } });
    const weak = makePokemon({ name: 'Debil', stats: { hp: 10 } });
    const swipeCtx = makeContext(swiper, weak);
    performStatusAwareMove(swipeCtx, move('falsoTortazo'), swiper, weak);
    assert.equal(weak.hp, 1);
    assert.match(swipeCtx.battleMessage.text, /resistió con 1 PS/);

    const thief = makePokemon({ name: 'Ladron', moves: ['ladron'] });
    const carrier = makePokemon({ name: 'Portador', item: 'restos' });
    const thiefCtx = makeContext(thief, carrier);
    performStatusAwareMove(thiefCtx, move('ladron'), thief, carrier);
    assert.equal(carrier.item, 'ninguno');
    assert.match(thiefCtx.battleMessage.text, /perdió Restos/);
});

test('los movimientos de estado especiales de Johto aplican sus efectos', () => {
    const drummer = makePokemon({ name: 'Tambor', moves: ['tambor'] });
    const dummy = makePokemon({ name: 'Dummy' });
    performStatusAwareMove(makeContext(drummer, dummy), move('tambor'), drummer, dummy);
    assert.equal(drummer.hp, 100);
    assert.equal(drummer.stages.atk, 6);

    const splitter = makePokemon({ name: 'Splitter', moves: ['divideDolor'] });
    const hurt = makePokemon({ name: 'Herido' });
    hurt.hp = 50;
    performStatusAwareMove(makeContext(splitter, hurt), move('divideDolor'), splitter, hurt);
    assert.equal(splitter.hp, 125);
    assert.equal(hurt.hp, 125);

    const healer = makePokemon({ name: 'Curador', moves: ['cascabelCura'], status: 'quemadura' });
    performStatusAwareMove(makeContext(healer, dummy), move('cascabelCura'), healer, dummy);
    assert.equal(healer.status, null);

    const swagger = makePokemon({ name: 'Fanfarron', moves: ['fanfarronear'] });
    const target = makePokemon({ name: 'Objetivo' });
    performStatusAwareMove(makeContext(swagger, target), move('fanfarronear'), swagger, target);
    assert.equal(target.stages.atk, 2);
    assert.ok(target.confusionTurns > 0);

    const locker = makePokemon({ name: 'Fijador', moves: ['fijarBlanco'] });
    const dodger = makePokemon({ name: 'Esquivo', moves: ['fijarBlanco'] });
    dodger.stages.evasion = 6;
    const lockCtx = makeContext(locker, dodger);
    performStatusAwareMove(lockCtx, move('fijarBlanco'), locker, dodger);
    assert.equal(locker.lockOn, true);
    assert.equal(hitChance(move('placaje'), locker, dodger), 100);

    const webber = makePokemon({ name: 'Tejedor', moves: ['telarana'] });
    const runner = makePokemon({ name: 'Corredor' });
    performStatusAwareMove(makeContext(webber, runner), move('telarana'), webber, runner);
    assert.equal(runner.trappedBy, webber);

    const copier = makePokemon({ name: 'Copion', moves: ['autosugestion'] });
    const buffed = makePokemon({ name: 'Buff', stats: { hp: 200 } });
    buffed.stages = { atk: 2, def: -1, spa: 1, spd: 0, spe: 3, accuracy: 0, evasion: 0 };
    performStatusAwareMove(makeContext(copier, buffed), move('autosugestion'), copier, buffed);
    assert.deepEqual(copier.stages, buffed.stages);
});

test('maldicion, pesadilla y canto mortal se resuelven al final del turno', () => {
    const ghost = makePokemon({ name: 'Fantasma', type: 'Fantasma', moves: ['maldicion'] });
    const victim = makePokemon({ name: 'Victima' });
    const curseCtx = makeContext(ghost, victim);
    performStatusAwareMove(curseCtx, move('maldicion'), ghost, victim);
    assert.equal(ghost.hp, 100);
    assert.equal(victim.cursed, true);
    applyEndOfTurnEffects(curseCtx);
    assert.equal(victim.hp, 150);

    const dreamer = makePokemon({ name: 'Sonador', moves: ['pesadilla'] });
    const sleeper = makePokemon({ name: 'Dormido', status: 'sueno', statusTurns: 5 });
    const nightmareCtx = makeContext(dreamer, sleeper);
    performStatusAwareMove(nightmareCtx, move('pesadilla'), dreamer, sleeper);
    assert.equal(sleeper.nightmare, true);
    applyEndOfTurnEffects(nightmareCtx);
    assert.equal(sleeper.hp, 150);

    const singer = makePokemon({ name: 'Cantor', moves: ['cantoMortal'] });
    const listener = makePokemon({ name: 'Oyente' });
    const songCtx = makeContext(singer, listener);
    performStatusAwareMove(songCtx, move('cantoMortal'), singer, listener);
    assert.equal(singer.perishTurns, 3);
    assert.equal(listener.perishTurns, 3);
    applyEndOfTurnEffects(songCtx);
    applyEndOfTurnEffects(songCtx);
    assert.ok(singer.hp > 0 && listener.hp > 0);
    applyEndOfTurnEffects(songCtx);
    assert.equal(singer.hp, 0);
    assert.equal(listener.hp, 0);
});
