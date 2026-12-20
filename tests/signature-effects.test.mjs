import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGNATURE_ATTACKS, SIGNATURE_BOOSTS } from '../src/battle/signature-effects.mjs';
import { impactDelay } from '../src/battle/attack-effects.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';

test('las animaciones propias corresponden a movimientos del catálogo', () => {
    for (const [key, delay] of Object.entries(SIGNATURE_ATTACKS)) {
        assert.ok(MOVIMIENTOS[key], key);
        assert.equal(impactDelay({ key }), delay);
    }
    for (const key of SIGNATURE_BOOSTS) {
        assert.equal(MOVIMIENTOS[key].objetivo, 'usuario');
        assert.equal(MOVIMIENTOS[key].efecto, 'estadistica');
    }
});
