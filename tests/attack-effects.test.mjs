import test from 'node:test';
import assert from 'node:assert/strict';
import { attackStyle, ATTACK_STYLES, attackMotion, impactDelay } from '../src/battle/attack-effects.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';

test('cada tipo tiene colores y una forma de ataque', () => {
    assert.equal(Object.keys(ATTACK_STYLES).length, 18);
    for (const style of Object.values(ATTACK_STYLES)) {
        assert.equal(style.length, 3);
        assert.equal(typeof style[0], 'number');
        assert.equal(typeof style[2], 'string');
    }
    assert.equal(attackStyle('Eléctrico')[2], 'bolt');
    assert.deepEqual(attackStyle('Desconocido'), ATTACK_STYLES.Normal);
});

test('los ataques físicos distinguen contacto, suelo y proyectiles', () => {
    const motion = key => attackMotion({ ...MOVIMIENTOS[key], key });
    assert.equal(motion('punoTrueno'), 'strike');
    assert.equal(motion('garraSombra'), 'slash');
    assert.equal(motion('mordisco'), 'bite');
    assert.equal(motion('terremoto'), 'ground');
    assert.equal(motion('rocaAfilada'), 'projectile');
    assert.equal(motion('rayo'), 'projectile');
    assert.ok(impactDelay(MOVIMIENTOS.punoTrueno) < impactDelay(MOVIMIENTOS.rayo));
});
