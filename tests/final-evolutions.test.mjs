import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { ABILITIES } from '../src/data/customization.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { abilityDamage } from '../src/data/abilities.mjs';

test('los iniciales evolucionados tienen movimientos y habilidades disponibles', () => {
    for (const name of ['Feraligatr', 'Sceptile', 'Blaziken', 'Swampert', 'Torterra', 'Infernape', 'Empoleon']) {
        assert.ok(POKEMON.some(p => p.name === name));
        assert.ok(ABILITIES[name].length);
        for (const key of MOVIMIENTOS_INICIALES[name]) {
            assert.ok(APRENDIZAJE[name].includes(key), name + ' · ' + key);
            assert.ok(MOVIMIENTOS[key], key);
        }
    }
});

test('Puño Férreo potencia los puñetazos', () => {
    const attacker = { ability: 'Puño Férreo', hp: 100, maxHP: 100 };
    assert.equal(abilityDamage(attacker, {}, { ...MOVIMIENTOS.puñoFuego, key: 'puñoFuego' }), 1.2);
    assert.equal(abilityDamage(attacker, {}, { ...MOVIMIENTOS.lanzallamas, key: 'lanzallamas' }), 1);
});
