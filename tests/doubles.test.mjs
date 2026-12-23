import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVIMIENTOS } from '../src/data/moves.js';
import {
    createDoubles, activeAt, livingSlots, reserves, doubleTargets, doubleTargetMode,
    orderDoubles, resolveDoubleAction, switchDouble, finishDoublesTurn, chooseDoubleAI, doubleStat
} from '../src/battle/doubles.mjs';
import { addHazard } from '../src/battle/hazards.mjs';
import { STRUGGLE } from '../src/battle/pp.mjs';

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

function customMon(name, overrides = {}) {
    const base = mon(name, overrides.speed ?? 100);
    return {
        ...base, ...overrides,
        stats: { ...base.stats, ...(overrides.stats ?? {}) },
        stages: { ...base.stages, ...(overrides.stages ?? {}) },
        pp: { ...base.pp, ...(overrides.pp ?? {}) }
    };
}

test('dobles comparte estadísticas, habilidades y bloqueos del motor individual', () => {
    const quick = customMon('Rapido', { ability: 'Pies rápidos', status: 'paralisis' });
    assert.equal(doubleStat(createDoubles([quick], [customMon('X')]).field, quick, 'spe'), 150);

    const s = createDoubles([customMon('Dormilon', { pp: { somnifero: 15 } }), customMon('B')],
        [customMon('Planta', { type: 'Planta' }), customMon('Y')]);
    const target = activeAt(s, 'enemy', 0);
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('somnifero'),
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.ok(!target.status);
    assert.match(resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('somnifero'),
        target: { side: 'enemy', slot: 0 } }, () => .1).join(' '), /no tuvo efecto/);

    const a = customMon('Muta', { ability: 'Mutatipo', pp: { lanzallamas: 15, placaje: 35 } });
    const s2 = createDoubles([a, customMon('B')], [customMon('X'), customMon('Y')]);
    resolveDoubleAction(s2, { side: 'player', slot: 0, actorIndex: 0, move: move('lanzallamas'),
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.equal(a.type, 'Fuego');

    const s3 = createDoubles([customMon('Atador', { pp: { torbellino: 15 } }), customMon('B')],
        [customMon('X'), customMon('Y')]);
    const atador = activeAt(s3, 'player', 0), victim = activeAt(s3, 'enemy', 0);
    resolveDoubleAction(s3, { side: 'player', slot: 0, actorIndex: 0, move: move('torbellino'),
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.equal(victim.trappedBy, atador);
});

test('dobles aplica los mecanismos de la 2.ª generación y el fin de turno completo', () => {
    const s = createDoubles([
        customMon('Protector', { pp: { proteccion: 10, aguante: 10, fijarBlanco: 5, triplePatada: 10 } }),
        customMon('B')
    ], [customMon('Bruto', { pp: { cuchillada: 20 } }), customMon('Y')]);
    const protector = activeAt(s, 'player', 0), brute = activeAt(s, 'enemy', 0);
    const bruteAction = { side: 'enemy', slot: 0, actorIndex: 0, move: move('cuchillada'),
        target: { side: 'player', slot: 0 } };
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('proteccion') }, fixed);
    assert.equal(protector.protectedThisTurn, true);
    resolveDoubleAction(s, bruteAction, fixed);
    assert.equal(protector.hp, 200);
    finishDoublesTurn(s);
    assert.equal(protector.protectedThisTurn, false);

    brute.stats.atk = 1000;
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('aguante') }, fixed);
    resolveDoubleAction(s, bruteAction, fixed);
    assert.equal(protector.hp, 1);

    const s2 = createDoubles([customMon('Luchador', { pp: { triplePatada: 10, fijarBlanco: 5 } }), customMon('B')],
        [customMon('Esquivo', { stages: { evasion: 6 } }), customMon('Y')]);
    const fighter = activeAt(s2, 'player', 0), dodger = activeAt(s2, 'enemy', 0);
    resolveDoubleAction(s2, { side: 'player', slot: 0, actorIndex: 0, move: move('fijarBlanco') }, fixed);
    assert.equal(fighter.lockOn, true);
    const hitMessages = resolveDoubleAction(s2, { side: 'player', slot: 0, actorIndex: 0,
        move: move('triplePatada'), target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.ok(dodger.hp < dodger.maxHP);
    assert.match(hitMessages.join(' '), /Golpeó 3 veces/);

    const s3 = createDoubles([customMon('Lanza', { pp: { relevo: 40 } }), customMon('B'), customMon('Reserva')],
        [customMon('X'), customMon('Y')]);
    resolveDoubleAction(s3, { side: 'player', slot: 0, actorIndex: 0, move: move('relevo') }, fixed);
    assert.deepEqual(s3.pendingPivot, { side: 'player', slot: 0 });

    const s4 = createDoubles([customMon('Lanza', { pp: { esfuerzo: 0 } }), customMon('B')],
        [customMon('X'), customMon('Y')]);
    const lanza = activeAt(s4, 'player', 0);
    resolveDoubleAction(s4, { side: 'player', slot: 0, actorIndex: 0, move: { ...STRUGGLE },
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.equal(lanza.hp, 150);
});

test('dobles aplica trampas, objetos, confusión bloqueada y estados de fin de turno', () => {
    const s = createDoubles([
        customMon('Barrendero', { pp: { despejar: 15 } }),
        customMon('Restaurador', { item: 'restos', hp: 150 })
    ], [customMon('X'), customMon('Y', { status: 'sueno', statusTurns: 5 })]);
    addHazard(s.hazards, 'player', 'rocks');
    addHazard(s.hazards, 'enemy', 'spikes');
    const sweeper = activeAt(s, 'player', 0), enemy = activeAt(s, 'enemy', 0);
    enemy.stages.evasion = 0;
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('despejar') }, fixed);
    assert.ok(!s.hazards.player.rocks);
    assert.ok(!s.hazards.enemy.spikes);
    assert.equal(enemy.stages.evasion, -1);

    const s2 = createDoubles([customMon('Atacante', { pp: { placaje: 35 } }), customMon('B')],
        [customMon('Toxico', { ability: 'Capa Tóxica' }), customMon('Y')]);
    resolveDoubleAction(s2, { side: 'player', slot: 0, actorIndex: 0, move: move('placaje'),
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.equal(s2.hazards.player.toxic, 1);

    const s3 = createDoubles([customMon('Confuso', { pp: { besoDulce: 10 } }), customMon('B')],
        [customMon('X'), customMon('Y')]);
    s3.field.terrain = 'misty';
    s3.field.terrainTurns = 5;
    resolveDoubleAction(s3, { side: 'player', slot: 0, actorIndex: 0, move: move('besoDulce'),
        target: { side: 'enemy', slot: 0 } }, () => .1);
    assert.equal(activeAt(s3, 'enemy', 0).confusionTurns ?? 0, 0);

    const sleeper = activeAt(s, 'enemy', 1);
    sleeper.nightmare = true;
    activeAt(s, 'enemy', 0).cursed = true;
    activeAt(s, 'player', 0).perishTurns = 1;
    const messages = finishDoublesTurn(s, () => .1);
    assert.ok(sleeper.hp < 200);
    assert.ok(activeAt(s, 'enemy', 0).hp < 200);
    assert.equal(activeAt(s, 'player', 0).hp, 0);
    assert.ok(messages.some(m => m.includes('Restos')));
    assert.ok(messages.some(m => m.includes('pesadilla')));
    assert.ok(messages.some(m => m.includes('maldición')));
    assert.ok(messages.some(m => m.includes('Canto Mortal')));
});

test('dobles respeta si un área golpea solo a los rivales o también al aliado', () => {
    assert.equal(doubleTargetMode(move('mundoGelido')), 'spread');
    assert.equal(doubleTargetMode(move('terratemblor')), 'adjacent');
    assert.equal(doubleTargetMode(move('humareda')), 'adjacent');
    assert.equal(doubleTargetMode(move('cargaParabola')), 'adjacent');
    assert.equal(doubleTargetMode(move('tormentaFloral')), 'adjacent');
    assert.equal(doubleTargetMode(move('estallido')), 'adjacent');
    assert.equal(doubleTargetMode(move('chispazo')), 'adjacent');
    assert.equal(doubleTargetMode(move('alarido')), 'spread');
    assert.equal(doubleTargetMode(move('calcinacion')), 'spread');

    const s = createDoubles([
        customMon('Kyurem', { pp: { mundoGelido: 10, terratemblor: 20 }, ability: 'Presión' }),
        customMon('Aliado')
    ], [customMon('X'), customMon('Y')]);
    resolveDoubleAction(s, { side: 'player', slot: 0, actorIndex: 0, move: move('mundoGelido') }, fixed);
    assert.equal(activeAt(s, 'player', 1).hp, 200);
    assert.ok(activeAt(s, 'enemy', 0).hp < 200);
    assert.ok(activeAt(s, 'enemy', 1).hp < 200);
    assert.equal(activeAt(s, 'enemy', 0).stages.spe, -1);
    assert.equal(activeAt(s, 'enemy', 1).stages.spe, -1);

    const s2 = createDoubles([
        customMon('Topo', { pp: { terratemblor: 20 } }),
        customMon('Aliado')
    ], [customMon('X'), customMon('Y')]);
    resolveDoubleAction(s2, { side: 'player', slot: 0, actorIndex: 0, move: move('terratemblor') }, fixed);
    assert.ok(activeAt(s2, 'player', 1).hp < 200);
    assert.ok(activeAt(s2, 'enemy', 0).hp < 200);
    assert.ok(activeAt(s2, 'enemy', 1).hp < 200);
});
