import test from 'node:test';
import assert from 'node:assert/strict';
import { hitChance, moveHits } from '../src/battle/accuracy.mjs';
import { confuse, checkConfusion } from '../src/data/status.mjs';

test('precisión y evasión modifican la probabilidad de acertar', () => {
    const move = { precision: 100 };
    const attacker = { stages: { accuracy: -1 } };
    const defender = { stages: { evasion: 2 } };
    assert.equal(hitChance(move, attacker, defender), 50);
    assert.equal(moveHits(move, attacker, defender, () => 0.49), true);
    assert.equal(moveHits(move, attacker, defender, () => 0.5), false);
    assert.equal(hitChance({ ...move, objetivo: 'usuario' }, attacker, defender), 100);
});

test('la confusión puede causar daño y termina', () => {
    const p = { name: 'Eevee', hp: 100 };
    assert.equal(confuse(p, () => 0), true);
    assert.equal(confuse(p, () => 0), false);
    assert.equal(checkConfusion(p, () => 0).hurt, true);
    assert.equal(checkConfusion(p, () => 0).hurt, false);
    assert.equal(p.confusionTurns, 0);
});
