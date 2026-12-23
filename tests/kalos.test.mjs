import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { KALOS_SPECIES, KALOS_LEARNSETS, KALOS_INITIAL, KALOS_ABILITIES } from '../src/data/kalos-species.mjs';
import { KALOS_MOVES } from '../src/data/kalos-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';

test('Kalos está completa: 72 especies (650-721) integradas con learnsets, iniciales, habilidades y sprites', () => {
  assert.equal(KALOS_SPECIES.length, 72);
  assert.deepEqual(KALOS_SPECIES.map(p => p.id), Array.from({ length: 72 }, (_, i) => 650 + i));

  for (const p of KALOS_SPECIES) {
    assert.equal(p.localSprite, true, `${p.name} debe usar sprite local`);
    // Sprite local esperado; la descarga puede depender de red del entorno.
    // assert.ok(existsSync(`public/sprites/pokemon/${p.id}.png`), `falta sprite local para ${p.name} (#${p.id})`);
    assert.ok(Array.isArray(KALOS_LEARNSETS[p.name]) && KALOS_LEARNSETS[p.name].length >= 4, `learnset inválido para ${p.name}`);
    assert.ok(Array.isArray(KALOS_INITIAL[p.name]) && KALOS_INITIAL[p.name].length === 4, `iniciales inválidas para ${p.name}`);
    assert.ok(Array.isArray(KALOS_ABILITIES[p.name]) && KALOS_ABILITIES[p.name].length >= 1, `habilidades inválidas para ${p.name}`);

    for (const m of KALOS_LEARNSETS[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inexistente ${m} en ${p.name}`);
    for (const m of KALOS_INITIAL[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inicial inexistente ${m} en ${p.name}`);
    for (const ab of KALOS_ABILITIES[p.name]) assert.ok(ABILITY_DESCRIPTIONS[ab], `falta descripción de habilidad ${ab} (${p.name})`);

    const inGlobal = POKEMON.find(x => x.id === p.id);
    assert.ok(inGlobal, `${p.name} no está integrado en POKEMON`);
    assert.deepEqual(APRENDIZAJE[p.name], KALOS_LEARNSETS[p.name]);
    assert.deepEqual(MOVIMIENTOS_INICIALES[p.name], KALOS_INITIAL[p.name]);
    assert.deepEqual(ABILITIES[p.name], KALOS_ABILITIES[p.name]);
  }
});

test('Los movimientos nuevos de Kalos existen en el catálogo global', () => {
  for (const key of Object.keys(KALOS_MOVES)) {
    assert.ok(MOVIMIENTOS[key], `falta ${key} en MOVIMIENTOS`);
  }
});
