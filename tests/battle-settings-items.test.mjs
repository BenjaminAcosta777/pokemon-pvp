import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readBattleSettings, writeBattleSettings, readScenario, writeScenario } from '../src/data/battle-settings.mjs';
import { applyIncomingDamage, itemDamage, itemEndTurn } from '../src/data/items.mjs';
import { randomEnemyTeam } from '../src/battle/random-team.mjs';

test('las reglas se guardan y validan', () => {
    let value;
    const storage = { getItem: () => value, setItem: (_, next) => { value = next; } };
    writeBattleSettings({ levelMode: 'fixed', fixedLevel: 150, difficulty: 'hard', balanced: false }, storage);
    assert.deepEqual(readBattleSettings(storage), {
        levelMode: 'fixed', fixedLevel: 100, difficulty: 'hard', balanced: false, showDamage: true
    });
});

test('los objetos modifican daño, supervivencia y curación', () => {
    assert.equal(itemDamage({ item: 'vidasfera' }), 1.3);
    const focus = { item: 'bandaFocus', hp: 100, maxHP: 100 };
    assert.equal(applyIncomingDamage(focus, 120).damage, 99);
    assert.equal(focus.itemUsed, true);
    assert.equal(applyIncomingDamage(focus, 120).damage, 120);
    const leftovers = { item: 'restos', hp: 98, maxHP: 100 };
    assert.equal(itemEndTurn(leftovers), 2);
    assert.equal(leftovers.hp, 100);
    leftovers.hp = 0;
    assert.equal(itemEndTurn(leftovers), 0);
});

test('el equipo equilibrado prioriza tipos distintos', () => {
    const species = ['Fuego', 'Fuego', 'Agua', 'Planta'].map((type, i) => ({ name: String(i), type, stats: {} }));
    const moves = Object.fromEntries(species.map(p => [p.name, ['a']]));
    const team = randomEnemyTeam(species, moves, [{ level: 73 }], () => 0.99, 3, true);
    assert.equal(new Set(team.map(p => p.type)).size, 3);
    assert.ok(team.every(p => p.level === 73));
});

test('los seis escenarios se guardan y los indices invalidos vuelven al primero', () => {
    const data = new Map();
    const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
    assert.equal(readScenario(storage), 0);
    writeScenario(5, storage);
    assert.equal(readScenario(storage), 5);
    writeScenario(6, storage);
    assert.equal(readScenario(storage), 0);
    writeScenario(-1, storage);
    assert.equal(readScenario(storage), 0);
    assert.ok(existsSync('public/escenarios/v2/volcan.svg'));
    assert.ok(existsSync('public/escenarios/v2/galaxia.svg'));
});
