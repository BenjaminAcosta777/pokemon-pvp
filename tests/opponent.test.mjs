import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { opponentPokemon, readOpponent, writeOpponent, configuredOpponentTeam } from '../src/data/opponent.mjs';
import { setLevel } from '../src/data/customization.mjs';

test('el rival personalizado se guarda separado y puede igualar el nivel', () => {
    const storage = new Map();
    const adapter = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
    const members = POKEMON.slice(0, 6).map(p => opponentPokemon(p, MOVIMIENTOS_INICIALES));
    setLevel(members[0], 82);
    assert.equal(writeOpponent({ mode: 'custom', matchLevel: false, members }, adapter), true);
    const settings = readOpponent(POKEMON, MOVIMIENTOS_INICIALES, MOVIMIENTOS, adapter);
    assert.equal(settings.members[0].build.level, 82);
    const custom = configuredOpponentTeam(settings, [{ level: 60 }]);
    assert.equal(custom[0].build.level, 82);
    settings.matchLevel = true;
    assert.ok(configuredOpponentTeam(settings, [{ level: 60 }]).every(p => p.build.level === 60));
    assert.equal(settings.members[0].build.level, 82);
    assert.equal(POKEMON[0].build, undefined);
});
