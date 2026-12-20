import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON } from '../src/data/species.mjs';

test('todas las especies tienen sprites local y el juego no depende de GitHub', () => {
    for (const pokemon of POKEMON) {
        for (const suffix of ['', '_back']) {
            const file = `public/sprites/pokemon/${pokemon.id}${suffix}.png`;
            assert.ok(existsSync(file), `${pokemon.name}: falta ${file}`);
            const header = readFileSync(file).subarray(0, 4).toString('hex');
            assert.equal(header, '89504e47', `${pokemon.name}: ${file} no es PNG`);
        }
    }
    assert.ok(!/raw\.githubusercontent\.com/.test(readFileSync('src/main.js', 'utf8')), 'main.js aún descarga sprites de GitHub');
});
