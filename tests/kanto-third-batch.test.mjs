import test from 'node:test';
import assert from 'node:assert/strict';
import { KANTO_THIRD_MOVES } from '../src/data/kanto-third-moves.mjs';
import { KANTO_SPECIES, KANTO_LEARNSETS } from '../src/data/kanto-species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { abilityStatus } from '../src/data/abilities.mjs';
import { hitChance } from '../src/battle/accuracy.mjs';
import { damageValues } from '../src/battle/damage.mjs';
import { doubleTargetMode } from '../src/battle/doubles.mjs';

test('la tercera tanda tiene repertorios y movimientos disponibles', () => {
    assert.equal(Object.keys(KANTO_THIRD_MOVES).length, 10);
    for (const name of ['Butterfree', 'Beedrill', 'Raticate', 'Golbat', 'Hypno', 'Electabuzz',
        'Magmar', 'Mr. Mime', 'Porygon', "Farfetch'd", 'Venomoth']) {
        assert.ok(KANTO_SPECIES.some(p => p.name === name));
        assert.ok(KANTO_LEARNSETS[name].every(key => MOVIMIENTOS[key]));
    }
    assert.equal(doubleTargetMode({ ...MOVIMIENTOS.vientoHielo, key: 'vientoHielo' }), 'spread');
    assert.equal(doubleTargetMode({ ...MOVIMIENTOS.meteoros, key: 'meteoros' }), 'spread');
});

test('las nuevas habilidades modifican sueño, precisión y daño resistido', () => {
    assert.equal(abilityStatus({ ability: 'Insomnio' }, 'sueno'), false);
    assert.equal(hitChance({ precision: 75 }, { ability: 'Ojo Compuesto' }, {}), 97.5);
    const attacker = { ability: 'Cromolente', type: 'Bicho', level: 50 };
    const defender = { type: 'Fuego' };
    const move = { tipo: 'Bicho', categoria: 'especial', poder: 90 };
    const getStat = () => 100;
    const boosted = damageValues(attacker, defender, move, getStat).damage;
    const normal = damageValues({ ...attacker, ability: '' }, defender, move, getStat).damage;
    assert.ok(boosted > normal);
});
