import test from 'node:test';
import assert from 'node:assert/strict';
import { damageAbilityTriggers, afterContact } from '../src/data/abilities.mjs';

test('los avisos de daño corresponden a habilidades activas', () => {
    const attacker = { ability: 'Mar llamas', hp: 25, maxHP: 90, type: 'Fuego', stages: {} };
    const defender = { ability: 'Multiescamas', hp: 100, maxHP: 100, stages: {} };
    const move = { tipo: 'Fuego', poder: 80, categoria: 'especial' };
    assert.deepEqual(damageAbilityTriggers(attacker, defender, move).map(([, name]) => name), ['Mar llamas', 'Multiescamas']);
    attacker.hp = 90;
    defender.hp = 50;
    assert.deepEqual(damageAbilityTriggers(attacker, defender, move), []);
    assert.deepEqual(afterContact(attacker, defender, move), []);
});
