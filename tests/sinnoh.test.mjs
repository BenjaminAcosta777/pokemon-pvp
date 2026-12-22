import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { SINNOH_SPECIES, SINNOH_LEARNSETS, SINNOH_INITIAL } from '../src/data/sinnoh-species.mjs';
import { SINNOH_MOVES } from '../src/data/sinnoh-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage, movePower } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP } from '../src/battle/pp.mjs';
import { itemEndTurn } from '../src/data/items.mjs';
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

test('Sinnoh esta completa: 107 especies (387-493) con habilidades, movimientos y sprites', () => {
    const sinnoh = POKEMON.filter(pokemon => pokemon.id >= 387 && pokemon.id <= 493);
    assert.equal(sinnoh.length, 107);
    assert.deepEqual(sinnoh.map(p => p.id).sort((a, b) => a - b), Array.from({ length: 107 }, (_, i) => 387 + i));
    assert.equal(SINNOH_SPECIES.length, 101);
    const ids = POKEMON.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, 'ids duplicados en el catalogo');
    for (const pokemon of sinnoh) {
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
    assert.deepEqual(Object.keys(SINNOH_LEARNSETS).sort(), SINNOH_SPECIES.map(p => p.name).sort());
    assert.deepEqual(Object.keys(SINNOH_INITIAL).sort(), SINNOH_SPECIES.map(p => p.name).sort());
});

test('los 76 movimientos nuevos de Sinnoh estan en el catalogo, tienen slug y se aprenden', () => {
    assert.equal(Object.keys(SINNOH_MOVES).length, 76);
    const learned = new Set(POKEMON.flatMap(pokemon => APRENDIZAJE[pokemon.name] || []));
    for (const [key, data] of Object.entries(SINNOH_MOVES)) {
        assert.ok(MOVIMIENTOS[key], key);
        assert.equal(MOVIMIENTOS[key].nombre, data.nombre, key);
        assert.ok(MOVE_SLUGS[key], key + ': falta slug de PokeAPI');
        assert.ok(learned.has(key), 'nadie aprende ' + key);
        assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
        assert.ok(data.precision >= 0 && data.precision <= 100, key);
        assert.ok(data.pp >= 1, key);
    }
});

test('Levitán anula Tierra, Psicocambio transfiere el estado y Bilis suprime la habilidad', () => {
    const floater = makePokemon({ name: 'Levitante', moves: ['levitan'] });
    const digger = makePokemon({ name: 'Excavador', moves: ['terremoto'] });
    const ctx = makeContext(floater, digger);
    performStatusAwareMove(ctx, move('levitan'), floater, digger);
    assert.equal(floater.magnetRise, 5);
    performStatusAwareMove(ctx, move('terremoto'), digger, floater);
    assert.equal(floater.hp, floater.maxHP);

    const shifted = makePokemon({ name: 'Quemado', moves: ['psicocambio'], status: 'quemadura' });
    const target = makePokemon({ name: 'Receptor' });
    performStatusAwareMove(makeContext(shifted, target), move('psicocambio'), shifted, target);
    assert.equal(shifted.status, null);
    assert.equal(target.status, 'quemadura');

    const acidUser = makePokemon({ name: 'Bilis', moves: ['bilis'] });
    const skilled = makePokemon({ name: 'Habilidoso', ability: 'Absorbe Agua' });
    performStatusAwareMove(makeContext(acidUser, skilled), move('bilis'), acidUser, skilled);
    assert.equal(skilled.ability, 'Ninguna');
    assert.equal(skilled.originalAbility, 'Absorbe Agua');
});

test('Embargo bloquea Restos, Anticura bloquea curaciones y Conjuro bloquea críticos', () => {
    const embargoUser = makePokemon({ name: 'Embargador', moves: ['embargo'] });
    const carrier = makePokemon({ name: 'ConRestos', item: 'restos' });
    carrier.hp = 100;
    performStatusAwareMove(makeContext(embargoUser, carrier), move('embargo'), embargoUser, carrier);
    assert.equal(carrier.embargoTurns, 5);
    assert.equal(itemEndTurn(carrier), 0);
    assert.equal(carrier.hp, 100);

    const blocker = makePokemon({ name: 'Bloqueador', moves: ['anticura'] });
    const healer = makePokemon({ name: 'Curador', moves: ['respiro'] });
    healer.hp = 60;
    const ctx = makeContext(blocker, healer);
    performStatusAwareMove(ctx, move('anticura'), blocker, healer);
    performStatusAwareMove(ctx, move('respiro'), healer, blocker);
    assert.equal(healer.hp, 60);
    assert.match(ctx.battleMessage.text, /Anticura/);

    const charmer = makePokemon({ name: 'Conjurador', moves: ['conjuro'] });
    const attacker = makePokemon({ name: 'Critico', moves: ['placaje'] });
    const critCtx = makeContext(charmer, attacker, { random: () => 0 });
    performStatusAwareMove(critCtx, move('conjuro'), charmer, attacker);
    performStatusAwareMove(critCtx, move('placaje'), attacker, charmer);
    assert.doesNotMatch(critCtx.battleMessage.text, /crítico/);
});

test('Cambiafuerza intercambia etapas, Copión repite el último movimiento y Última Baza exige agotar el repertorio', () => {
    const swapper = makePokemon({ name: 'Cambia', moves: ['cambiafuerza'] });
    swapper.stages = { atk: 2, def: 0, spa: -1, spd: 0, spe: 0, accuracy: 0, evasion: 0 };
    const other = makePokemon({ name: 'Otro' });
    other.stages = { atk: -2, def: 0, spa: 3, spd: 0, spe: 0, accuracy: 0, evasion: 0 };
    performStatusAwareMove(makeContext(swapper, other), move('cambiafuerza'), swapper, other);
    assert.equal(swapper.stages.atk, -1);
    assert.equal(swapper.stages.spa, 2);
    assert.equal(other.stages.atk, 3);
    assert.equal(other.stages.spa, -2);

    const copier = makePokemon({ name: 'Copión', moves: ['copion'] });
    const original = makePokemon({ name: 'Original', moves: ['placaje'] });
    original.lastMoveKey = 'placaje';
    performStatusAwareMove(makeContext(copier, original), move('copion'), copier, original);
    assert.ok(original.hp < original.maxHP);

    const desperate = makePokemon({ name: 'Desesperado', moves: ['ultimaBaza', 'placaje'] });
    const dummy = makePokemon({ name: 'Dummy' });
    const ctx = makeContext(desperate, dummy);
    performStatusAwareMove(ctx, move('ultimaBaza'), desperate, dummy);
    assert.equal(dummy.hp, dummy.maxHP);
    performStatusAwareMove(ctx, move('placaje'), desperate, dummy);
    const hpAfterTackle = dummy.hp;
    performStatusAwareMove(ctx, move('ultimaBaza'), desperate, dummy);
    assert.ok(dummy.hp < hpAfterTackle);
});

test('Amago rompe la protección, Picoteo se come la baya y As Oculto escala con el PP', () => {
    const feinter = makePokemon({ name: 'Amagador', moves: ['amago'] });
    const protector = makePokemon({ name: 'Protegido' });
    protector.protectedThisTurn = true;
    performStatusAwareMove(makeContext(feinter, protector), move('amago'), feinter, protector);
    assert.ok(protector.hp < protector.maxHP);
    assert.equal(protector.protectedThisTurn, false);

    const pecker = makePokemon({ name: 'Picoteador', moves: ['picoteo'] });
    const berryHolder = makePokemon({ name: 'ConBaya', item: 'bayaZidra' });
    berryHolder.hp = 100;
    performStatusAwareMove(makeContext(pecker, berryHolder), move('picoteo'), pecker, berryHolder);
    assert.equal(berryHolder.itemUsed, true);

    const trump = makePokemon({ name: 'As', moves: ['asOculto'] });
    assert.equal(movePower(trump, move('asOculto')), 200);
    trump.pp.asOculto = 1;
    assert.equal(movePower(trump, move('asOculto')), 40);
});
