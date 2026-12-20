import test from 'node:test';
import assert from 'node:assert/strict';
import { applyIncomingDamage } from '../src/data/items.mjs';
import { conditionEffects } from '../src/battle/condition-effects.mjs';

test('Robustez comunica su activación como habilidad al evitar el KO', () => {
    const magneton = { hp: 100, maxHP: 100, ability: 'Robustez' };
    assert.deepEqual(applyIncomingDamage(magneton, 150), { damage: 99, message: '', ability: 'Robustez' });
    assert.equal(applyIncomingDamage(magneton, 50).ability, undefined);
    magneton.hp = 80;
    assert.equal(applyIncomingDamage(magneton, 150).ability, undefined);
});

test('el aviso de habilidad se presenta al impactar', () => {
    const pokemon = {}, calls = [];
    const scene = { playerPokemon: pokemon, motionEnabled: () => false,
        time: { delayedCall(delay, callback) { assert.equal(delay, 0); callback(); } },
        playAbilityEffect: (...args) => calls.push(args) };
    conditionEffects.showDamageAbility.call(scene, pokemon, { ability: 'Robustez' }, {});
    assert.deepEqual(calls, [[pokemon, 'Robustez']]);
});
