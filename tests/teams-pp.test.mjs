import test from 'node:test';
import assert from 'node:assert/strict';
import { initialPP, availablePP, spendPP } from '../src/battle/pp.mjs';
import { snapshotTeam, restoreTeam, readTeams, writeTeams } from '../src/data/teams.mjs';
import { getBuild } from '../src/data/customization.mjs';

test('los PP se gastan y respetan la inutilización', () => {
    const p = { pp: initialPP(['rayo'], { rayo: { pp: 2 } }) };
    assert.equal(spendPP(p, 'rayo'), true);
    assert.equal(availablePP(p, 'rayo'), 1);
    p.disabledMove = 'rayo';
    p.disabledTurns = 2;
    assert.equal(spendPP(p, 'rayo'), false);
    p.disabledTurns = 0;
    assert.equal(spendPP(p, 'rayo'), true);
    assert.equal(spendPP(p, 'rayo'), false);
    assert.equal(spendPP(p, 'esfuerzo'), true);
});

test('un equipo guardado conserva una copia independiente de su configuración', () => {
    const p = { name: 'Pikachu', moveset: ['a', 'b', 'c', 'd'] };
    getBuild(p).nature = 'Firme';
    const snapshot = snapshotTeam('Mi equipo', [p]);
    getBuild(p).nature = 'Fuerte';
    p.moveset[0] = 'z';
    const storage = new Map();
    const adapter = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
    assert.equal(writeTeams([snapshot], adapter), true);
    const restored = restoreTeam(readTeams(adapter)[0], [p], { a: {}, b: {}, c: {}, d: {} });
    assert.equal(getBuild(restored[0]).nature, 'Firme');
    assert.deepEqual(restored[0].moveset, ['a', 'b', 'c', 'd']);
});
