import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, canEquipItem, itemStat, itemDamage, applyIncomingDamage, consumeBerry, itemEndTurn } from '../src/data/items.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP } from '../src/battle/pp.mjs';
import { performStatusAwareMove } from '../src/battle/turn-engine.mjs';
import { changeStage } from '../src/data/abilities.mjs';

const BattleStats = withBattleStats(class {});
const getModifiedStat = BattleStats.prototype.getModifiedStat;
const move = key => ({ ...MOVIMIENTOS[key], key });

function makePokemon({ name = 'Sujeto', type = 'Normal', ability = 'Ninguna', item = 'ninguno', moves = [], status = null } = {}) {
    const stats = { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 };
    return {
        name, speciesName: name, type, level: 50, ability, originalAbility: ability, originalType: type,
        item, itemUsed: false, stats, baseStats: { ...stats }, maxHP: 200, hp: 200,
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 },
        pp: initialPP(moves, MOVIMIENTOS), moveset: moves, status, statusTurns: 0
    };
}
function makeContext(player, enemy) {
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
    return ctx;
}

test('el catalogo de objetos cubre bayas, potencia, equipo y objetos de especie', () => {
    const berries = Object.entries(ITEMS).filter(([, item]) => item.category === 'berries');
    const objects = Object.entries(ITEMS).filter(([, item]) => item.category === 'objects');
    assert.ok(berries.length >= 30, 'bayas: ' + berries.length);
    assert.ok(objects.length >= 40, 'objetos: ' + objects.length);
    for (const [key, item] of Object.entries(ITEMS)) {
        assert.ok(item.name && item.description, key);
    }
    assert.equal(ITEMS.bayaOcca.resistType, 'Fuego');
    assert.equal(ITEMS.bayaRoseli.resistType, 'Hada');
    assert.equal(ITEMS.carbon.type, 'Fuego');
    assert.equal(ITEMS.placaLlama.plateType, 'Fuego');
    assert.equal(canEquipItem('bolaLuminosa', 'Pikachu'), true);
    assert.equal(canEquipItem('bolaLuminosa', 'Bulbasaur'), false);
    assert.equal(canEquipItem('placaLlama', 'Arceus'), true);
    assert.equal(canEquipItem('placaLlama', 'Pikachu'), false);
    assert.equal(canEquipItem('rocioDivino', 'Latios'), true);
    assert.equal(canEquipItem('cintaEleccion', 'Cualquiera'), true);
});

test('los multiplicadores de objeto se aplican por tipo, categoria y eficacia', () => {
    assert.equal(itemDamage({ item: 'vidasfera' }), 1.3);
    assert.equal(itemDamage({ item: 'carbon' }, 1, { tipo: 'Fuego' }), 1.2);
    assert.equal(itemDamage({ item: 'carbon' }, 1, { tipo: 'Agua' }), 1);
    assert.equal(itemDamage({ item: 'placaDraco' }, 1, { tipo: 'Dragón' }), 1.2);
    assert.equal(itemDamage({ item: 'cinturonExperto' }, 2, {}), 1.2);
    assert.equal(itemDamage({ item: 'cinturonExperto' }, 1, {}), 1);
    assert.equal(itemDamage({ item: 'bandaMuscular' }, 1, { categoria: 'fisico' }), 1.1);
    assert.equal(itemDamage({ item: 'gafasExpertas' }, 1, { categoria: 'especial' }), 1.1);
    assert.equal(itemStat({ item: 'chalecoAsalto' }, 'spd'), 1.5);
    assert.equal(itemStat({ item: 'bolaFerrea' }, 'spe'), .5);
    assert.equal(itemStat({ item: 'bolaLuminosa', speciesName: 'Pikachu' }, 'atk'), 2);
    assert.equal(itemStat({ item: 'bolaLuminosa', speciesName: 'Raichu' }, 'atk'), 1);
    assert.equal(itemStat({ item: 'rocioDivino', speciesName: 'Latias' }, 'spa'), 1.2);
});

test('las bayas de resistencia, pinch y curacion se consumen con su efecto', () => {
    const holder = { name: 'Portador', item: 'bayaOcca', hp: 200, maxHP: 200, itemUsed: false };
    const resisted = applyIncomingDamage(holder, 100, { tipo: 'Fuego' });
    assert.equal(resisted.damage, 50);
    assert.equal(holder.itemUsed, true);
    assert.match(resisted.message, /Baya Occa/);
    assert.equal(applyIncomingDamage(holder, 100, { tipo: 'Fuego' }).damage, 100);

    const pinch = { name: 'Pinch', item: 'bayaLiechi', hp: 40, maxHP: 200, stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 } };
    assert.ok(consumeBerry(pinch));
    assert.equal(pinch.stages.atk, 1);

    const healer = { name: 'Curada', item: 'bayaQuesera', hp: 40, maxHP: 200 };
    assert.ok(consumeBerry(healer));
    assert.ok(healer.hp > 40);

    const sleeper = { name: 'Dormida', item: 'bayaChesto', hp: 200, maxHP: 200, status: 'sueno', statusTurns: 2 };
    assert.ok(consumeBerry(sleeper));
    assert.equal(sleeper.status, null);

    const orbHolder = { name: 'Orbe', type: 'Normal', item: 'orbeLlama', hp: 200, maxHP: 200, status: null };
    itemEndTurn(orbHolder);
    assert.equal(orbHolder.status, 'quemadura');
});

test('Casco Roca, Chaleco Asalto e Hierba Blanca funcionan en combate', () => {
    const attacker = makePokemon({ name: 'Atacante', moves: ['placaje'] });
    const helmet = makePokemon({ name: 'Casco', item: 'cascoRoca' });
    const ctx = makeContext(attacker, helmet);
    performStatusAwareMove(ctx, move('placaje'), attacker, helmet);
    assert.ok(attacker.hp < attacker.maxHP);
    assert.match(ctx.battleMessage.text, /Casco Roca/);

    const vested = makePokemon({ name: 'Chaleco', item: 'chalecoAsalto', moves: ['danzaDragon'] });
    const dummy = makePokemon({ name: 'Dummy' });
    const vestCtx = makeContext(vested, dummy);
    performStatusAwareMove(vestCtx, move('danzaDragon'), vested, dummy);
    assert.equal(vested.stages.atk, 0);
    assert.match(vestCtx.battleMessage.text, /Chaleco Asalto/);

    const herbed = makePokemon({ name: 'Hierba', item: 'hierbaBlanca' });
    const foe = makePokemon({ name: 'Enemigo' });
    changeStage(herbed, 'def', -1, foe);
    assert.equal(herbed.stages.def, 0);
    assert.equal(herbed.itemUsed, true);
    changeStage(herbed, 'def', -1, foe);
    assert.equal(herbed.stages.def, -1);
});

test('el Carbón potencia en combate un movimiento de Fuego', () => {
    const withCoal = makePokemon({ name: 'ConCarbon', type: 'Fuego', item: 'carbon', moves: ['lanzallamas'] });
    const plain = makePokemon({ name: 'Plano', type: 'Fuego', moves: ['lanzallamas'] });
    const targetA = makePokemon({ name: 'Objetivo', type: 'Planta' });
    const targetB = makePokemon({ name: 'Objetivo', type: 'Planta' });
    performStatusAwareMove(makeContext(withCoal, targetA), move('lanzallamas'), withCoal, targetA);
    performStatusAwareMove(makeContext(plain, targetB), move('lanzallamas'), plain, targetB);
    const boosted = targetA.maxHP - targetA.hp;
    const normal = targetB.maxHP - targetB.hp;
    assert.ok(Math.abs(boosted - normal * 1.2) <= 1, `${boosted} vs ${normal}`);
});
