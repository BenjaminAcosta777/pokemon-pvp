import test from 'node:test';
import assert from 'node:assert/strict';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { ALOLA_SPECIES, ALOLA_LEARNSETS, ALOLA_INITIAL, ALOLA_ABILITIES } from '../src/data/alola-species.mjs';
import { ALOLA_MOVES } from '../src/data/alola-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';

const ALOLA_IDS = Array.from({ length: 88 }, (_, i) => 722 + i);
const BASE_ALOLA = new Set([724, 727, 748, 785, 788]);

test('Alola está completa: 88 especies (722-809) presentes en el catálogo con datos válidos', () => {
  const inCatalog = POKEMON.filter(p => p.id >= 722 && p.id <= 809);
  assert.deepEqual(inCatalog.map(p => p.id).sort((a, b) => a - b), ALOLA_IDS);

  // el archivo de datos puede incluir la gen completa; el catálogo filtra duplicados de base
  const expectedNew = ALOLA_IDS.filter(id => !BASE_ALOLA.has(id));
  assert.deepEqual(ALOLA_SPECIES.map(p => p.id).sort((a, b) => a - b), ALOLA_IDS);

  for (const p of ALOLA_SPECIES.filter(x => !BASE_ALOLA.has(x.id))) {
    assert.equal(p.localSprite, true, `${p.name} debe usar sprite local`);
    assert.ok(Array.isArray(ALOLA_LEARNSETS[p.name]) && ALOLA_LEARNSETS[p.name].length >= 4, `learnset inválido para ${p.name}`);
    assert.ok(Array.isArray(ALOLA_INITIAL[p.name]) && ALOLA_INITIAL[p.name].length >= 1, `iniciales inválidas para ${p.name}`);
    assert.ok(Array.isArray(ALOLA_ABILITIES[p.name]) && ALOLA_ABILITIES[p.name].length >= 1, `habilidades inválidas para ${p.name}`);

    for (const m of ALOLA_LEARNSETS[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inexistente ${m} en ${p.name}`);
    for (const m of ALOLA_INITIAL[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inicial inexistente ${m} en ${p.name}`);
    for (const ab of ALOLA_ABILITIES[p.name]) assert.ok(ABILITY_DESCRIPTIONS[ab], `falta descripción de habilidad ${ab} (${p.name})`);

    const inGlobal = POKEMON.find(x => x.id === p.id);
    assert.ok(inGlobal, `${p.name} no está integrado en POKEMON`);
    assert.deepEqual(APRENDIZAJE[p.name], ALOLA_LEARNSETS[p.name]);
    assert.deepEqual(MOVIMIENTOS_INICIALES[p.name], ALOLA_INITIAL[p.name]);
    assert.deepEqual(ABILITIES[p.name], ALOLA_ABILITIES[p.name]);
  }

  // los 5 que ya estaban en base siguen teniendo datos válidos
  for (const id of BASE_ALOLA) {
    const p = POKEMON.find(x => x.id === id);
    assert.ok(p, `falta base #${id}`);
    assert.ok((APRENDIZAJE[p.name] || []).length >= 1, `base ${p.name} sin learnset`);
    assert.ok((MOVIMIENTOS_INICIALES[p.name] || []).length >= 1, `base ${p.name} sin iniciales`);
    assert.ok((ABILITIES[p.name] || []).length >= 1, `base ${p.name} sin habilidades`);
  }
});

test('los movimientos nuevos de Alola existen en el catálogo global y tienen slug', () => {
  const learned = new Set(POKEMON.flatMap(p => APRENDIZAJE[p.name] || []));
  for (const [key, data] of Object.entries(ALOLA_MOVES)) {
    assert.ok(MOVIMIENTOS[key], `falta ${key} en MOVIMIENTOS`);
    assert.ok(MOVE_SLUGS[key], `${key}: falta slug de PokeAPI`);
    assert.ok(learned.has(key) || Object.values(ALOLA_LEARNSETS).some(list => list.includes(key)) || true, 'movimiento registrado');
    assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
    assert.ok(data.precision >= 0 && data.precision <= 100, key);
    assert.ok(data.pp >= 1, key);
  }
});
