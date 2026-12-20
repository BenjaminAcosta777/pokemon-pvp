import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KANTO_SPECIES } from '../src/data/kanto-species.mjs';
import { KANTO_MOVES } from '../src/data/kanto-moves.mjs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITIES } from '../src/data/customization.mjs';
import { hitChance } from '../src/battle/accuracy.mjs';
import { absorbMove, abilityStatus } from '../src/data/abilities.mjs';
import { removeHeldItem, hasRemovableItem } from '../src/data/items.mjs';

test('la nueva tanda de Kanto tiene datos, sprites y movimientos válidos', () => {
    assert.equal(KANTO_SPECIES.length, 43);
    assert.equal(new Set(POKEMON.map(p => p.id)).size, POKEMON.length);
    assert.equal(Object.keys(KANTO_MOVES).length, 17);
    for (const p of KANTO_SPECIES) {
        assert.ok(ABILITIES[p.name]?.length);
        assert.equal(MOVIMIENTOS_INICIALES[p.name].length, 4);
        assert.ok(APRENDIZAJE[p.name].every(key => MOVIMIENTOS[key]));
        for (const suffix of ['', '_back']) {
            const bytes = readFileSync(new URL('../public/sprites/pokemon/' + p.id + suffix + '.png', import.meta.url));
            assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
        }
    }
});

test('Vendaval responde al clima y Levitación evita los ataques de tierra', () => {
    const move = { ...MOVIMIENTOS.vendaval, key: 'vendaval' };
    assert.equal(hitChance(move, {}, {}, { weather: 'rain' }), 100);
    assert.equal(hitChance(move, {}, {}, { weather: 'sun' }), 50);
    assert.equal(absorbMove({ ability: 'Levitación' }, MOVIMIENTOS.terremoto), true);
    assert.equal(abilityStatus({ ability: 'Espíritu Vital' }, 'sueno'), false);
});

test('Viscosidad conserva el objeto ante Desarme', () => {
    const muk = { name: 'Muk', ability: 'Viscosidad', item: 'restos' };
    assert.equal(hasRemovableItem(muk), true);
    assert.equal(removeHeldItem(muk).ability, 'Viscosidad');
    assert.equal(muk.item, 'restos');
    muk.ability = '';
    assert.ok(removeHeldItem(muk).message);
    assert.equal(muk.item, 'ninguno');
});
