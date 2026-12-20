import test from 'node:test';
import assert from 'node:assert/strict';
import { CONDITION_STYLES, ENTRY_ABILITIES } from '../src/battle/condition-effects.mjs';

test('los estados y habilidades de entrada tienen efectos definidos', () => {
    for (const status of ['veneno', 'toxico', 'quemadura', 'paralisis', 'sueno', 'congelacion', 'confusion']) {
        assert.equal(CONDITION_STYLES[status].length, 2);
    }
    for (const ability of ['Intimidación', 'Llovizna', 'Psicogénesis']) assert.ok(ENTRY_ABILITIES.has(ability));
});
