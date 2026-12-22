import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { FORMAS_SPECIES, FORMAS_LEARNSETS, FORMAS_INITIAL } from '../src/data/forms-species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { speciesInRegion } from '../src/data/regions.mjs';

const byName = name => POKEMON.find(pokemon => pokemon.name === name);

test('las 28 formas jugables están en el catálogo con su región, sprites y movimientos', () => {
    assert.equal(FORMAS_SPECIES.length, 28);
    assert.deepEqual(Object.keys(FORMAS_LEARNSETS).sort(), FORMAS_SPECIES.map(p => p.name).sort());
    assert.deepEqual(Object.keys(FORMAS_INITIAL).sort(), FORMAS_SPECIES.map(p => p.name).sort());
    const ids = POKEMON.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, 'ids duplicados');
    const names = POKEMON.map(p => p.name);
    assert.equal(new Set(names).size, names.length, 'nombres duplicados');
    for (const form of FORMAS_SPECIES) {
        assert.ok(form.id > 10000, form.name + ': id de forma esperado');
        assert.ok(form.regionId >= 1 && form.regionId <= 1025, form.name + ': regionId');
        assert.ok(ABILTIES_OK(form), form.name);
        const learnset = APRENDIZAJE[form.name] || [];
        assert.ok(learnset.length >= 1, form.name + ': sin aprendizaje');
        for (const key of learnset) assert.ok(MOVIMIENTOS[key], form.name + ': ' + key);
        for (const key of MOVIMIENTOS_INICIALES[form.name] || []) assert.ok(learnset.includes(key), form.name + ': inicial fuera del aprendizaje');
        for (const suffix of ['', '_back']) {
            const file = `public/sprites/pokemon/${form.id}${suffix}.png`;
            assert.ok(existsSync(file), `${form.name}: falta ${file}`);
            assert.equal(readFileSync(file).subarray(0, 4).toString('hex'), '89504e47', file);
        }
    }
    function ABILTIES_OK(form) {
        return ABILITIES[form.name]?.length > 0 && ABILITIES[form.name].every(label => ABILITY_DESCRIPTIONS[label]);
    }
    // Conteo por región incluyendo formas vía regionId.
    assert.equal(speciesInRegion(POKEMON, 3).length, 141);
    assert.equal(speciesInRegion(POKEMON, 4).length, 116);
    assert.equal(speciesInRegion(POKEMON, 5).length, 168);
    assert.ok(speciesInRegion(POKEMON, 5).some(p => p.name === 'Landorus Tótem'));
    assert.ok(speciesInRegion(POKEMON, 8).some(p => p.name === 'Indeedee Hembra'));
});

test('las formas Tótem cambian estadísticas y habilidad respecto a la forma base', () => {
    const tornadus = byName('Tornadus-Incarnate'), totem = byName('Tornadus Tótem');
    assert.ok(tornadus && totem);
    assert.equal(totem.regionId, 641);
    assert.equal(totem.stats.spa, 110);
    assert.equal(totem.stats.spe, 121);
    assert.ok(ABILITIES['Tornadus Tótem'].includes('Regeneración'));
    assert.ok(ABILITIES['Tornadus-Incarnate'].includes('Bromista'));

    const landorus = byName('Landorus Tótem');
    assert.equal(landorus.stats.atk, 145);
    assert.ok(ABILITIES['Landorus Tótem'].includes('Intimidación'));

    const thundurus = byName('Thundurus Tótem');
    assert.equal(thundurus.stats.spa, 145);
    assert.ok(ABILITIES['Thundurus Tótem'].includes('Absorbe Electricidad'));
});

test('las demás formas conservan los rasgos que las diferencian en los juegos', () => {
    assert.equal(byName('Deoxys Ataque').stats.atk, 180);
    assert.equal(byName('Deoxys Ataque').stats.def, 20);
    assert.equal(byName('Deoxys Velocidad').stats.spe, 180);
    assert.equal(byName('Giratina Origen').stats.atk, 120);
    assert.equal(byName('Shaymin Cielo').type, 'Planta / Volador');
    assert.equal(byName('Shaymin Cielo').stats.spe, 127);
    assert.equal(byName('Rotom Lavadora').type, 'Eléctrico / Agua');
    assert.equal(byName('Rotom Calor').type, 'Eléctrico / Fuego');
    assert.equal(byName('Wormadam Basura').type, 'Bicho / Acero');
    assert.equal(byName('Wormadam Arena').type, 'Bicho / Tierra');
    assert.equal(byName('Castform Sol').type, 'Fuego');
    assert.equal(byName('Castform Lluvia').type, 'Agua');
    assert.equal(byName('Castform Nieve').type, 'Hielo');
    assert.equal(byName('Kyurem Blanco').stats.spa, 170);
    assert.equal(byName('Kyurem Negro').stats.atk, 170);
    assert.equal(byName('Darmanitan Daruma').type, 'Fuego / Psíquico');
    assert.equal(byName('Darmanitan Daruma').stats.spa, 140);
    assert.equal(byName('Meloetta Danza').type, 'Normal / Lucha');
    assert.equal(byName('Basculin Azul').stats.spe, 98);
    assert.deepEqual(byName('Indeedee Hembra').stats, { hp: 70, atk: 55, def: 65, spa: 95, spd: 105, spe: 85 });
    assert.ok(ABILITIES['Indeedee Hembra'].includes('Psicogénesis'));
});
