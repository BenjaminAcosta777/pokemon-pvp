import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanNickname, setNickname, displayName } from '../src/data/customization.mjs';
import { snapshotTeam, restoreTeam } from '../src/data/teams.mjs';

test('los motes conservan la especie y se guardan con el equipo', () => {
    const species = { name: 'Pikachu', stats: {} };
    setNickname(species, '  Chispita  ');
    assert.equal(displayName(species), 'Chispita');
    assert.equal(species.name, 'Pikachu');
    const snapshot = snapshotTeam('Locke', [species]);
    setNickname(species, '');
    assert.equal(displayName(species), 'Pikachu');
    const [restored] = restoreTeam(snapshot, [species], {});
    assert.equal(displayName(restored), 'Chispita');
});

test('los motes admiten doce caracteres y eliminan controles', () => {
    assert.equal(cleanNickname('abcdefghijklmnop'), 'abcdefghijkl');
    assert.equal(cleanNickname('  Á\n🌟  '), 'Á🌟');
});
