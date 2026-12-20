import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVIMIENTOS } from '../src/data/moves.js';
import {
    createDoubles, activeAt, livingSlots, reserves, doubleTargets, doubleTargetMode,
    orderDoubles, resolveDoubleAction, switchDouble, finishDoublesTurn, chooseDoubleAI
} from '../src/battle/doubles.mjs';
import { addHazard } from '../src/battle/hazards.mjs';

const move = key => ({ ...MOVIMIENTOS[key], key });
function mon(name, speed = 100) {
    return { name, type: 'Normal', originalType: 'Normal', level: 50, hp: 200, maxHP: 200,
        stats: { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: speed },
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 },
        ability: '', originalAbility: '', item: 'ninguno', moveset: ['cuchillada'],
        pp: { cuchillada: 20, terremoto: 10, pazMental: 20 } };
}
function battle() {
    return createDoubles([mon('A', 120), mon('B', 90), mon('C')], [mon('X', 110), mon('Y', 80), mon('Z')]);
}
const fixed = () => .9;

test('Recuperación restaura la mitad de los PS máximos y no supera el máximo', () => {
    const s = battle(), a = activeAt(s, 'player', 0);
    const action = { side: 'player', slot: 0, actorIndex: 0, move: move('recuperacion') };
    a.pp.recuperacion = 10;
    a.maxHP = 301;
    a.hp = 40;
    assert.equal(MOVIMIENTOS.recuperacion.healFraction, .5);
    resolveDoubleAction(s, action, fixed);
    assert.equal(a.hp, 190);
    a.hp = 250;
    resolveDoubleAction(s, action, fixed);
    assert.equal(a.hp, 301);
    assert.equal(a.pp.recuperacion, 8);
});

test('dobles distingue objetivos individuales y ataques de área', () => {
    const s = battle();
    assert.equal(doubleTargetMode(move('terremoto')), 'adjacent');
    assert.deepEqual(doubleTargets(s, 'player', 0, move('terremoto')).map(t => t.side), ['enemy', 'enemy', 'player']);
    assert.deepEqual(doubleTargets(s, 'player', 0, move('cuchillada'), { side: 'player', slot: 1 }),
        [{ side: 'player', slot: 1 }]);
    assert.equal(doubleTargetMode(move('pazMental')), 'self');
});
test('los cambios tienen prioridad y los movimientos siguen la velocidad', () => {
    const s = battle();
    const actions = orderDoubles(s, [
        { side: 'enemy', slot: 0, move: move('cuchillada') },
        { side: 'player', slot: 0, move: move('cuchillada') },
        { side: 'player', slot: 1, switchTo: 2 }
    ], fixed);
    assert.deepEqual(actions.map(a => a.slot + ':' + a.side), ['1:player', '0:player', '0:enemy']);
});
test('el ataque de área daña a los rivales y al aliado y gasta PP', () => {
    const s = battle();
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('terremoto') }, fixed);
    assert.equal(activeAt(s, 'player', 0).hp, 200);
    for (const [side, slot] of [['player', 1], ['enemy', 0], ['enemy', 1]]) assert.ok(activeAt(s, side, slot).hp < 200);
    assert.equal(activeAt(s, 'player', 0).pp.terremoto, 9);
});
test('los impactos de dobles comunican los críticos para sus efectos visuales', () => {
    const s = battle();
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('cuchillada'),
        target: { side: 'enemy', slot: 1 } }, () => 0);
    assert.equal(s.hitEvents.length, 1);
    assert.equal(s.hitEvents[0].critical, true);
    assert.equal(s.hitEvents[0].slot, 1);
});
test('los ataques nuevos aplican sus cambios de estadísticas', () => {
    const s = battle(), a = activeAt(s, 'player', 0), d = activeAt(s, 'enemy', 0);
    a.pp.sofoco = 5;
    a.pp.bombaAcida = 20;
    const action = { side: 'player', slot: 0, actorIndex: 0, target: { side: 'enemy', slot: 0 } };
    resolveDoubleAction(s, { ...action, move: move('sofoco') }, () => .5);
    assert.equal(a.stages.spa, -2);
    resolveDoubleAction(s, { ...action, move: move('bombaAcida') }, () => .5);
    assert.equal(d.stages.spd, -2);
});
test('los cambios aplican las hazards del lado correcto y cancelan acciones antiguas', () => {
    const s = battle();
    addHazard(s.hazards, 'player', 'rocks');
    switchDouble(s, 'player', 0, 2);
    assert.equal(activeAt(s, 'player', 0).name, 'C');
    assert.ok(activeAt(s, 'player', 0).hp < 200);
    assert.deepEqual(resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('cuchillada') }, fixed), []);
    assert.equal(reserves(s, 'player')[0].p.name, 'A');
});
test('la IA elige un objetivo válido y el fin del turno aplica estados', () => {
    const s = battle();
    activeAt(s, 'player', 0).status = 'veneno';
    const action = chooseDoubleAI(s, 0, MOVIMIENTOS, fixed);
    assert.ok(livingSlots(s, 'player').includes(action.target.slot));
    finishDoublesTurn(s);
    assert.ok(activeAt(s, 'player', 0).hp < 200);
    assert.equal(s.turn, 2);
});
