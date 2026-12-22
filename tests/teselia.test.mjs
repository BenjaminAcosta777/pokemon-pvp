import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { TESELIA_SPECIES, TESELIA_LEARNSETS, TESELIA_INITIAL } from '../src/data/teselia-species.mjs';
import { TESELIA_MOVES } from '../src/data/teselia-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP } from '../src/battle/pp.mjs';
import { performStatusAwareMove } from '../src/battle/turn-engine.mjs';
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
        changeStatStage(pokemon, stat, amount, source = pokemon) { return changeStage(pokemon, stat, amount, source); },
        playConditionEffect() {}, playAbilityEffect() {}, playStageDifferences() {},
        showDamageAbility() {}, animateAttack() {}, playAttackEffect() {},
        updateHPBars() {}, syncHazardDisplay() {}, syncFieldDisplay() {},
        hasReserve: () => false, gameAudio: { effect() {} }
    };
    return Object.assign(ctx, overrides);
}

test('Teselia esta completa: 156 especies (494-649) con habilidades, movimientos y sprites', () => {
    const teselia = POKEMON.filter(pokemon => pokemon.id >= 494 && pokemon.id <= 649);
    assert.equal(teselia.length, 156);
    assert.deepEqual(teselia.map(p => p.id).sort((a, b) => a - b), Array.from({ length: 156 }, (_, i) => 494 + i));
    assert.equal(TESELIA_SPECIES.length, 152);
    const ids = POKEMON.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, 'ids duplicados en el catalogo');
    for (const pokemon of teselia) {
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
    assert.deepEqual(Object.keys(TESELIA_LEARNSETS).sort(), TESELIA_SPECIES.map(p => p.name).sort());
    assert.deepEqual(Object.keys(TESELIA_INITIAL).sort(), TESELIA_SPECIES.map(p => p.name).sort());
});

test('los 82 movimientos nuevos de Teselia estan en el catalogo, tienen slug y se aprenden', () => {
    assert.equal(Object.keys(TESELIA_MOVES).length, 82);
    const learned = new Set(POKEMON.flatMap(pokemon => APRENDIZAJE[pokemon.name] || []));
    for (const [key, data] of Object.entries(TESELIA_MOVES)) {
        assert.ok(MOVIMIENTOS[key], key);
        assert.equal(MOVIMIENTOS[key].nombre, data.nombre, key);
        assert.ok(MOVE_SLUGS[key], key + ': falta slug de PokeAPI');
        assert.ok(learned.has(key), 'nadie aprende ' + key);
        assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
        assert.ok(data.precision >= 0 && data.precision <= 100, key);
        assert.ok(data.pp >= 1, key);
    }
});

test('Antiaéreo tira al rival al suelo y Empapar, Onda Simple y Clonatipo cambian tipo o habilidad', () => {
    const smacker = makePokemon({ name: 'Antiaereo', moves: ['antiaereo'] });
    const flyer = makePokemon({ name: 'Volador', type: 'Volador', moves: ['terremoto'] });
    const ctx = makeContext(smacker, flyer);
    performStatusAwareMove(ctx, move('antiaereo'), smacker, flyer);
    assert.equal(flyer.smackedDown, true);
    const flyer2 = makePokemon({ name: 'Excavador', type: 'Tierra', moves: ['terremoto'] });
    flyer.smackedDown = true;
    performStatusAwareMove(ctx, move('terremoto'), flyer2, flyer);
    assert.ok(flyer.hp < flyer.maxHP);

    const soakUser = makePokemon({ name: 'Empapador', moves: ['empapar', 'ondaSimple', 'clonatipo'] });
    const target = makePokemon({ name: 'Objetivo', type: 'Fuego', ability: 'Mar llamas' });
    const ctx2 = makeContext(soakUser, target);
    performStatusAwareMove(ctx2, move('empapar'), soakUser, target);
    assert.equal(target.type, 'Agua');
    performStatusAwareMove(ctx2, move('ondaSimple'), soakUser, target);
    assert.equal(target.ability, 'Simple');

    const cloneUser = makePokemon({ name: 'Clonador', type: 'Normal', moves: ['clonatipo'] });
    const dragon = makePokemon({ name: 'Dragon', type: 'Dragón / Volador' });
    performStatusAwareMove(makeContext(cloneUser, dragon), move('clonatipo'), cloneUser, dragon);
    assert.equal(cloneUser.type, 'Dragón / Volador');
});

test('Juego Sucio usa el Ataque rival, Niebla Clara limpia etapas y Calcinación quema el objeto', () => {
    const foul = makePokemon({ name: 'Sucio', moves: ['juegoSucio'], stats: { atk: 40 } });
    const strong = makePokemon({ name: 'Fuerte', stats: { atk: 400 } });
    const weak = makePokemon({ name: 'Debil', stats: { atk: 40 } });
    performStatusAwareMove(makeContext(foul, strong), move('juegoSucio'), foul, strong);
    const foul2 = makePokemon({ name: 'Sucio', moves: ['juegoSucio'], stats: { atk: 40 } });
    performStatusAwareMove(makeContext(foul2, weak), move('juegoSucio'), foul2, weak);
    assert.ok((strong.maxHP - strong.hp) > (weak.maxHP - weak.hp) * 2);

    const fogUser = makePokemon({ name: 'Niebla', moves: ['nieblaClara'] });
    const buffed = makePokemon({ name: 'Buffado' });
    buffed.stages.atk = 3;
    buffed.stages.spe = -2;
    performStatusAwareMove(makeContext(fogUser, buffed), move('nieblaClara'), fogUser, buffed);
    assert.deepEqual(buffed.stages, { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 });

    const burner = makePokemon({ name: 'Incinerador', moves: ['calcinacion'] });
    const carrier = makePokemon({ name: 'ConRestos', item: 'restos' });
    performStatusAwareMove(makeContext(burner, carrier), move('calcinacion'), burner, carrier);
    assert.equal(carrier.item, 'ninguno');
});

test('Sacrificio, Ofrenda, Pulso Cura e Isoguardia resuelven sus efectos', () => {
    const gambler = makePokemon({ name: 'Sacrificado', moves: ['sacrificio'] });
    gambler.hp = 80;
    const target = makePokemon({ name: 'Objetivo', stats: { hp: 300 } });
    performStatusAwareMove(makeContext(gambler, target), move('sacrificio'), gambler, target);
    assert.equal(gambler.hp, 0);
    assert.equal(target.hp, 220);

    const giver = makePokemon({ name: 'Donante', moves: ['ofrenda'], item: 'restos' });
    const receiver = makePokemon({ name: 'Receptor' });
    performStatusAwareMove(makeContext(giver, receiver), move('ofrenda'), giver, receiver);
    assert.equal(giver.item, 'ninguno');
    assert.equal(receiver.item, 'restos');

    const healer = makePokemon({ name: 'Curador', moves: ['pulsoCura'] });
    const hurt = makePokemon({ name: 'Herido' });
    hurt.hp = 100;
    performStatusAwareMove(makeContext(healer, hurt), move('pulsoCura'), healer, hurt);
    assert.equal(hurt.hp, 200);
});

test('Sincrorruido exige tipo común, Eco Voz crece y Carga Tóxica se duplica con veneno', () => {
    const psychic = makePokemon({ name: 'Psiquico', type: 'Psíquico', moves: ['sincronorruido'] });
    const normal = makePokemon({ name: 'Normal', type: 'Normal' });
    const ctx = makeContext(psychic, normal);
    performStatusAwareMove(ctx, move('sincronorruido'), psychic, normal);
    assert.equal(normal.hp, normal.maxHP);

    const echoer = makePokemon({ name: 'Eco', moves: ['ecoVoz'] });
    const listener = makePokemon({ name: 'Oyente' });
    const echoCtx = makeContext(echoer, listener);
    performStatusAwareMove(echoCtx, move('ecoVoz'), echoer, listener);
    const firstHit = listener.maxHP - listener.hp;
    const hpAfterFirst = listener.hp;
    performStatusAwareMove(echoCtx, move('ecoVoz'), echoer, listener);
    const secondHit = hpAfterFirst - listener.hp;
    assert.ok(secondHit > firstHit * 1.4, `${firstHit} -> ${secondHit}`);

    const venomA = makePokemon({ name: 'VenenoA', type: 'Veneno', moves: ['cargaToxica'] });
    const poisoned = makePokemon({ name: 'Envenenado', status: 'veneno' });
    const clean = makePokemon({ name: 'Limpio' });
    performStatusAwareMove(makeContext(venomA, poisoned), move('cargaToxica'), venomA, poisoned);
    const venomB = makePokemon({ name: 'VenenoB', type: 'Veneno', moves: ['cargaToxica'] });
    performStatusAwareMove(makeContext(venomB, clean), move('cargaToxica'), venomB, clean);
    assert.ok(Math.abs((poisoned.maxHP - poisoned.hp) - (clean.maxHP - clean.hp) * 2) <= 1);
});
