import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES, ENEMY_TEAM_NAMES } from '../src/data/species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITIES } from '../src/data/customization.mjs';

test('cada especie tiene habilidades y hasta cuatro movimientos iniciales válidos', () => {
    for (const pokemon of POKEMON) {
        assert.ok(ABILITIES[pokemon.name]?.length, pokemon.name);
        const initial = MOVIMIENTOS_INICIALES[pokemon.name];
        assert.ok(initial?.length >= 1 && initial.length <= 4, pokemon.name);
        for (const key of [...initial, ...(APRENDIZAJE[pokemon.name] || [])]) {
            assert.ok(MOVIMIENTOS[key], pokemon.name + ' · ' + key);
        }
    }
    for (const name of ENEMY_TEAM_NAMES) assert.ok(POKEMON.some(p => p.name === name), name);
});
