import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { ABILITIES } from '../src/data/customization.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { KANTO_COMPLETION_SPECIES } from '../src/data/kanto-completion.mjs';
import { changeStage, endTurnAbility, absorbMove } from '../src/data/abilities.mjs';
import { residualDamage, confuse } from '../src/data/status.mjs';
import { transformPokemon, undoTransform } from '../src/battle/transform.mjs';
import { movePower } from '../src/battle/damage.mjs';

test('Kanto contiene las 151 especies con sprites y repertorios utilizables', () => {
    const kanto = POKEMON.filter(p => p.id >= 1 && p.id <= 151);
    assert.equal(kanto.length, 151);
    assert.deepEqual(kanto.map(p => p.id).sort((a,b) => a-b), Array.from({ length: 151 }, (_, i) => i+1));
    for (const p of KANTO_COMPLETION_SPECIES) {
        assert.ok(ABILITIES[p.name]?.length);
        assert.ok(APRENDIZAJE[p.name]?.length);
        assert.ok(APRENDIZAJE[p.name].every(key => MOVIMIENTOS[key]));
        assert.ok(MOVIMIENTOS_INICIALES[p.name].length >= 1);
        for (const suffix of ['', '_back']) {
            const png = readFileSync(new URL('../public/sprites/pokemon/' + p.id + suffix + '.png', import.meta.url));
            assert.equal(png.subarray(1, 4).toString(), 'PNG');
        }
    }
});

test('las habilidades nuevas y la potencia variable se aplican', () => {
    const competitive = { ability: 'Tenacidad', stages: { atk: 0, spa: 0 } };
    changeStage(competitive, 'atk', -1, {});
    assert.equal(competitive.stages.spa, 2);
    assert.equal(residualDamage({ hp: 100, maxHP: 100, status: 'veneno', ability: 'Muro Mágico' }), 0);
    const shed = { name: 'Metapod', hp: 50, status: 'veneno', ability: 'Mudar' };
    assert.ok(endTurnAbility(shed, () => 0));
    assert.equal(shed.status, null);
    assert.equal(confuse({ hp: 100, ability: 'Ritmo Propio' }), false);
    const skin = { hp: 50, maxHP: 100, ability: 'Piel Seca' };
    assert.equal(absorbMove(skin, { tipo: 'Agua', poder: 80 }), true);
    assert.equal(skin.hp, 75);
    assert.equal(movePower({ hp: 1, maxHP: 100 }, { key: 'azote', poder: 20 }), 200);
});

test('Transformación copia al rival y restaura al retirarse', () => {
    const ditto = { name: 'Ditto', speciesName: 'Ditto', hp: 60, maxHP: 100, type: 'Normal', ability: 'Impostor',
        stats: { hp: 100, atk: 50 }, stages: { atk: 0 }, moveset: ['transformacion'], pp: { transformacion: 9 } };
    const foe = { name: 'Charizard', speciesName: 'Charizard', hp: 90, type: 'Fuego / Volador',
        ability: 'Mar llamas', stats: { hp: 120, atk: 110 }, stages: { atk: 2 }, moveset: ['lanzallamas'], pp: { lanzallamas: 12 } };
    assert.equal(transformPokemon(ditto, foe), true);
    assert.equal(ditto.speciesName, 'Charizard');
    assert.equal(ditto.stats.hp, 100);
    assert.equal(ditto.hp, 60);
    assert.equal(ditto.pp.lanzallamas, 5);
    undoTransform(ditto);
    assert.equal(ditto.speciesName, 'Ditto');
    assert.equal(ditto.pp.transformacion, 9);
});
