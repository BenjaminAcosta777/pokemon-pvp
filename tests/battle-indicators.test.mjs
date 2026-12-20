import test from 'node:test';
import assert from 'node:assert/strict';
import { effectivenessLabel, stageTriangles, typePalette } from '../src/battle/battle-indicators.mjs';

test('la efectividad considera ambos tipos y las inmunidades', () => {
    assert.equal(effectivenessLabel({ tipo: 'Agua', poder: 80 }, { type: 'Fuego / Roca' }).value, 4);
    assert.equal(effectivenessLabel({ tipo: 'Eléctrico', poder: 90 }, { type: 'Tierra' }).text, 'Sin efecto');
    assert.equal(effectivenessLabel({ tipo: 'Tierra', poder: 100 }, { type: 'Normal', ability: 'Levitación' }).value, 0);
    assert.equal(effectivenessLabel({ tipo: 'Fuego', poder: 0 }, { type: 'Planta' }), null);
});

test('los cambios muestran hasta seis triángulos en la dirección correcta', () => {
    assert.deepEqual(stageTriangles(2), ['up', 'up', 'empty', 'empty', 'empty', 'empty']);
    assert.deepEqual(stageTriangles(-8), Array(6).fill('down'));
    assert.deepEqual(stageTriangles(0), Array(6).fill('empty'));
    assert.equal(typePalette('Planta')[2], 'leaf');
    assert.equal(typePalette('Agua')[2], 'wave');
});
