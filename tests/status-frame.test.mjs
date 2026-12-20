import test from 'node:test';
import assert from 'node:assert/strict';
import { STATUS, visibleStatus, CONFUSION_STYLE } from '../src/data/status.mjs';

test('el borde refleja el estado y la confusión sin tapar un estado principal', () => {
    for (const status of Object.values(STATUS)) assert.equal(typeof status.frame, 'number');
    assert.equal(visibleStatus({ status: 'veneno', confusionTurns: 2 }), STATUS.veneno);
    assert.equal(visibleStatus({ confusionTurns: 2 }), CONFUSION_STYLE);
    assert.equal(visibleStatus({ status: null }), null);
});
