import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { PALDEA_SPECIES, PALDEA_LEARNSETS, PALDEA_INITIAL, PALDEA_ABILITIES } from '../src/data/paldea-species.mjs';
import { PALDEA_MOVES } from '../src/data/paldea-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';

const PALDEA_IDS = Array.from({ length: 120 }, (_, i) => 906 + i);
const BASE_PALDEA = new Set([908, 970]);

test('Paldea está completa: 120 especies (906-1025) presentes en el catálogo con datos válidos', () => {
  const inCatalog = POKEMON.filter(p => p.id >= 906 && p.id <= 1025);
  assert.deepEqual(inCatalog.map(p => p.id).sort((a, b) => a - b), PALDEA_IDS);

  const expectedNew = PALDEA_IDS.filter(id => !BASE_PALDEA.has(id));
  assert.deepEqual(PALDEA_SPECIES.map(p => p.id).sort((a, b) => a - b), PALDEA_IDS);

  for (const p of PALDEA_SPECIES.filter(x => !BASE_PALDEA.has(x.id))) {
    assert.equal(p.localSprite, true, `${p.name} debe usar sprite local`);
    assert.ok(Array.isArray(PALDEA_LEARNSETS[p.name]) && PALDEA_LEARNSETS[p.name].length >= 4, `learnset inválido para ${p.name}`);
    assert.ok(Array.isArray(PALDEA_INITIAL[p.name]) && PALDEA_INITIAL[p.name].length >= 1, `iniciales inválidas para ${p.name}`);
    assert.ok(Array.isArray(PALDEA_ABILITIES[p.name]) && PALDEA_ABILITIES[p.name].length >= 1, `habilidades inválidas para ${p.name}`);

    for (const m of PALDEA_LEARNSETS[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inexistente ${m} en ${p.name}`);
    for (const m of PALDEA_INITIAL[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inicial inexistente ${m} en ${p.name}`);
    for (const ab of PALDEA_ABILITIES[p.name]) assert.ok(ABILITY_DESCRIPTIONS[ab], `falta descripción de habilidad ${ab} (${p.name})`);

    const inGlobal = POKEMON.find(x => x.id === p.id);
    assert.ok(inGlobal, `${p.name} no está integrado en POKEMON`);
    assert.deepEqual(APRENDIZAJE[p.name], PALDEA_LEARNSETS[p.name]);
    assert.deepEqual(MOVIMIENTOS_INICIALES[p.name], PALDEA_INITIAL[p.name]);
    assert.deepEqual(ABILITIES[p.name], PALDEA_ABILITIES[p.name]);
  }

  for (const id of BASE_PALDEA) {
    const p = POKEMON.find(x => x.id === id);
    assert.ok(p, `falta base #${id}`);
    assert.ok((APRENDIZAJE[p.name] || []).length >= 1, `base ${p.name} sin learnset`);
    assert.ok((MOVIMIENTOS_INICIALES[p.name] || []).length >= 1, `base ${p.name} sin iniciales`);
    assert.ok((ABILITIES[p.name] || []).length >= 1, `base ${p.name} sin habilidades`);
  }
});

test('los movimientos nuevos de Paldea existen en el catálogo global y tienen slug', () => {
  for (const [key, data] of Object.entries(PALDEA_MOVES)) {
    assert.ok(MOVIMIENTOS[key], `falta ${key} en MOVIMIENTOS`);
    assert.ok(MOVE_SLUGS[key], `${key}: falta slug de PokeAPI`);
    assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
    assert.ok(data.precision >= 0 && data.precision <= 100, key);
    assert.ok(data.pp >= 1, key);
  }
});
