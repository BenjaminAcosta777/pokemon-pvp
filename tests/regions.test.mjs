import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, regionForId, speciesInRegion } from '../src/data/regions.mjs';
import { POKEMON } from '../src/data/species.mjs';
import { isTrapped } from '../src/battle/trap.mjs';

test('las especies se distribuyen entre las nueve generaciones', () => {
    assert.equal(REGIONS.length, 9);
    assert.equal(regionForId(157).name, 'Johto');
    assert.equal(regionForId(908).name, 'Paldea');
    assert.equal(regionForId(0), undefined);
    assert.ok(REGIONS.every(region => speciesInRegion(POKEMON, region.generation).length > 0));
    assert.equal(speciesInRegion(POKEMON, 1).length, 151);
    assert.equal(speciesInRegion(POKEMON, 2).length, 100);
    assert.equal(speciesInRegion(POKEMON, 3).length, 135);
    assert.equal(speciesInRegion(POKEMON, 4).length, 107);
    assert.equal(speciesInRegion(POKEMON, 5).length, 156);
});

test('la trampa termina al retirarse o debilitarse quien la aplicó', () => {
    const source = { hp: 10 };
    const target = { trappedBy: source };
    assert.equal(isTrapped(target, source), true);
    assert.equal(isTrapped(target, { hp: 10 }), false);
    source.hp = 0;
    assert.equal(isTrapped(target, source), false);
});
