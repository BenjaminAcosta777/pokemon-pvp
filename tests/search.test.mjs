import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesSearch, normalizeSearch } from '../src/data/search.mjs';

test('la búsqueda acepta fragmentos sin tildes ni distinción de mayúsculas', () => {
    assert.equal(matchesSearch('Recuperación', ' recuperacion '), true);
    assert.equal(matchesSearch('Pokémon', 'KÉM'), true);
    assert.equal(matchesSearch('Lanzallamas', 'rayo'), false);
    assert.equal(normalizeSearch('  Onda   Trueno '), 'onda trueno');
    assert.equal(matchesSearch('Zapdos', ''), true);
});
