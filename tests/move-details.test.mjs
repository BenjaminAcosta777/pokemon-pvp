import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { moveDetails } from '../src/data/move-details.mjs';

test('las fichas muestran datos y efectos de curación, estados y prioridad', () => {
    assert.match(moveDetails(MOVIMIENTOS.recuperacion, 'recuperacion').description, /50%/);
    assert.match(moveDetails(MOVIMIENTOS.rayo, 'rayo').description, /10%.*paralizar/);
    assert.match(moveDetails(MOVIMIENTOS.ondaTrueno, 'ondaTrueno').description, /^Paraliza al objetivo\./);
    assert.match(moveDetails(MOVIMIENTOS.toxico, 'toxico').description, /^Envenena gravemente al objetivo\./);
    const quick = moveDetails(MOVIMIENTOS.ataqueRapido, 'ataqueRapido');
    assert.equal(quick.priority, '+1');
    assert.equal(quick.accuracy, '100%');
    assert.equal(quick.category, 'Físico');
    assert.match(moveDetails(MOVIMIENTOS.danzaEspada, 'danzaEspada').description, /2 niveles/);
    assert.equal(moveDetails(MOVIMIENTOS.ondaIgnea, 'ondaIgnea').target, 'Área en dobles');
});

test('todos los movimientos tienen ficha', () => {
    for (const [key, move] of Object.entries(MOVIMIENTOS)) {
        const details = moveDetails(move, key);
        assert.ok(details.name && details.description && details.category && details.target);
    }
});
