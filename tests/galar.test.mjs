import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { GALAR_SPECIES, GALAR_LEARNSETS, GALAR_INITIAL, GALAR_ABILITIES } from '../src/data/galar-species.mjs';
import { GALAR_MOVES } from '../src/data/galar-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';

const GALAR_IDS = Array.from({ length: 96 }, (_, i) => 810 + i);
const BASE_GALAR = new Set([812, 815, 823, 876]);

test('Galar está completa: 96 especies (810-905) presentes en el catálogo con datos válidos', () => {
  const inCatalog = POKEMON.filter(p => p.id >= 810 && p.id <= 905);
  assert.deepEqual(inCatalog.map(p => p.id).sort((a, b) => a - b), GALAR_IDS);

  const expectedNew = GALAR_IDS.filter(id => !BASE_GALAR.has(id));
  assert.deepEqual(GALAR_SPECIES.map(p => p.id).sort((a, b) => a - b), GALAR_IDS);

  for (const p of GALAR_SPECIES.filter(x => !BASE_GALAR.has(x.id))) {
    assert.equal(p.localSprite, true, `${p.name} debe usar sprite local`);
    assert.ok(Array.isArray(GALAR_LEARNSETS[p.name]) && GALAR_LEARNSETS[p.name].length >= 4, `learnset inválido para ${p.name}`);
    assert.ok(Array.isArray(GALAR_INITIAL[p.name]) && GALAR_INITIAL[p.name].length >= 1, `iniciales inválidas para ${p.name}`);
    assert.ok(Array.isArray(GALAR_ABILITIES[p.name]) && GALAR_ABILITIES[p.name].length >= 1, `habilidades inválidas para ${p.name}`);

    for (const m of GALAR_LEARNSETS[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inexistente ${m} en ${p.name}`);
    for (const m of GALAR_INITIAL[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inicial inexistente ${m} en ${p.name}`);
    for (const ab of GALAR_ABILITIES[p.name]) assert.ok(ABILITY_DESCRIPTIONS[ab], `falta descripción de habilidad ${ab} (${p.name})`);

    const inGlobal = POKEMON.find(x => x.id === p.id);
    assert.ok(inGlobal, `${p.name} no está integrado en POKEMON`);
    assert.deepEqual(APRENDIZAJE[p.name], GALAR_LEARNSETS[p.name]);
    assert.deepEqual(MOVIMIENTOS_INICIALES[p.name], GALAR_INITIAL[p.name]);
    assert.deepEqual(ABILITIES[p.name], GALAR_ABILITIES[p.name]);
  }

  for (const id of BASE_GALAR) {
    const p = POKEMON.find(x => x.id === id);
    assert.ok(p, `falta base #${id}`);
    assert.ok((APRENDIZAJE[p.name] || []).length >= 1, `base ${p.name} sin learnset`);
    assert.ok((MOVIMIENTOS_INICIALES[p.name] || []).length >= 1, `base ${p.name} sin iniciales`);
    assert.ok((ABILITIES[p.name] || []).length >= 1, `base ${p.name} sin habilidades`);
  }
});

test('los movimientos nuevos de Galar existen en el catálogo global y tienen slug', () => {
  for (const [key, data] of Object.entries(GALAR_MOVES)) {
    assert.ok(MOVIMIENTOS[key], `falta ${key} en MOVIMIENTOS`);
    assert.ok(MOVE_SLUGS[key], `${key}: falta slug de PokeAPI`);
    assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
    assert.ok(data.precision >= 0 && data.precision <= 100, key);
    assert.ok(data.pp >= 1, key);
  }
});
