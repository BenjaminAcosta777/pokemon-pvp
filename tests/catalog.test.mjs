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

test('el catálogo de movimientos no tiene duplicados, claves frágiles ni movimientos huérfanos', () => {
    const names = new Map();
    const learned = new Set(POKEMON.flatMap(pokemon => APRENDIZAJE[pokemon.name] || []));
    for (const [key, move] of Object.entries(MOVIMIENTOS)) {
        assert.match(key, /^[A-Za-z0-9]+$/, 'clave no ASCII: ' + key);
        assert.ok(!names.has(move.nombre), 'nombre duplicado: ' + move.nombre + ' (' + names.get(move.nombre) + ', ' + key + ')');
        names.set(move.nombre, key);
        assert.ok(learned.has(key), 'nadie aprende ' + key);
    }
    for (const pokemon of POKEMON) {
        const learnset = APRENDIZAJE[pokemon.name] || [];
        for (const key of MOVIMIENTOS_INICIALES[pokemon.name] || []) {
            assert.ok(learnset.includes(key), pokemon.name + ' usa ' + key + ' sin tenerlo en su aprendizaje');
        }
    }
});
