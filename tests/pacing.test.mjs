import test from 'node:test';
import assert from 'node:assert/strict';
import { readingTime, messagePages } from '../src/battle/pacing.mjs';

test('los mensajes se separan y el tiempo de lectura se limita', () => {
    assert.deepEqual(messagePages(' ¡Ataque!\n\n ¡Golpe crítico! '), ['¡Ataque!', '¡Golpe crítico!']);
    assert.ok(readingTime('Un mensaje largo '.repeat(5)) > readingTime('¡Sí!'));
    assert.equal(readingTime('a'.repeat(1000)), 3300);
    assert.ok(readingTime('') >= 1400);
});
