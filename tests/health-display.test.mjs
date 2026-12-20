import test from 'node:test';
import assert from 'node:assert/strict';
import { healthPercent, healthLabel } from '../src/battle/health-display.mjs';

test('el porcentaje refleja los PS actuales y conserva los extremos', () => {
    assert.equal(healthPercent(200, 200), 100);
    assert.equal(healthPercent(94, 200), 47);
    assert.equal(healthPercent(1, 350), 1);
    assert.equal(healthPercent(0, 200), 0);
    assert.equal(healthLabel(94, 200), '47% · 94/200 PS');
});
