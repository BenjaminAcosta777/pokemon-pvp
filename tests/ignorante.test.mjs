import test from 'node:test';
import assert from 'node:assert/strict';
import { damageValues } from '../src/battle/damage.mjs';

test('Ignorante ignora las etapas del contrario en el cálculo de daño', () => {
    const attacker = { type: 'Normal', level: 50, hp: 100, maxHP: 100, stages: { atk: 4 } };
    const defender = { type: 'Normal', hp: 100, maxHP: 100, stages: { def: 4 } };
    const move = { tipo: 'Normal', categoria: 'fisico', poder: 80 };
    const stat = (pokemon, key) => 100 * (2 + (pokemon.stages[key] ?? 0)) / 2;
    const base = damageValues({ ...attacker, stages: {} }, { ...defender, stages: {} }, move, stat).damage;
    assert.equal(damageValues(attacker, { ...defender, ability: 'Ignorante' }, move, stat).damage,
        damageValues({ ...attacker, stages: {} }, defender, move, stat).damage);
    assert.equal(damageValues({ ...attacker, ability: 'Ignorante' }, defender, move, stat).damage,
        damageValues(attacker, { ...defender, stages: {} }, move, stat).damage);
    assert.ok(base > 0);
});
