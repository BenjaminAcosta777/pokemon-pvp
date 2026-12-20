import test from 'node:test';
import assert from 'node:assert/strict';
import { consumeBerry, itemStat } from '../src/data/items.mjs';
import { availablePP } from '../src/battle/pp.mjs';
import { resetOnSwitch } from '../src/data/abilities.mjs';

test('las bayas se consumen una vez y los objetos elegidos fijan el movimiento', () => {
    const berry = { name: 'Prueba', item: 'bayaZidra', hp: 40, maxHP: 100 };
    assert.ok(consumeBerry(berry));
    assert.equal(berry.hp, 65);
    assert.equal(consumeBerry(berry), '');
    const cure = { name: 'Prueba', item: 'bayaZiuela', hp: 100, maxHP: 100, status: 'veneno' };
    consumeBerry(cure);
    assert.equal(cure.status, null);
    const choice = { item: 'cintaEleccion', choiceMove: 'a', pp: { a: 10, b: 10 }, stages: {} };
    assert.equal(itemStat(choice, 'atk'), 1.5);
    assert.equal(availablePP(choice, 'b'), 0);
    resetOnSwitch(choice);
    assert.equal(availablePP(choice, 'b'), 10);
});

