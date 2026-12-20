import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTextEdit, normalizeTextInput, validateNumberInput } from '../src/data/text-input.mjs';

test('el campo de texto acepta caracteres, respeta el máximo y borra con Backspace', () => {
    assert.equal(applyTextEdit('Equi', 'p', { maxLength: 6 }), 'Equip');
    assert.equal(applyTextEdit('Equipo', 's', { maxLength: 6 }), 'Equipo');
    assert.equal(applyTextEdit('Mote', 'Backspace'), 'Mot');
    assert.equal(applyTextEdit('Mote', 'Enter'), null);
    assert.equal(applyTextEdit('Mote', 'ñ'), 'Moteñ');
});

test('los campos numéricos solo admiten dígitos y validan rangos', () => {
    assert.equal(applyTextEdit('25', 'a', { numeric: true, maxLength: 3 }), '25');
    assert.equal(applyTextEdit('25', '1', { numeric: true, maxLength: 3 }), '251');
    assert.equal(normalizeTextInput('12a-3\n', { numeric: true, maxLength: 4 }), '123');
    assert.deepEqual(validateNumberInput('31', { min: 0, max: 31 }), { ok: true, value: 31 });
    assert.equal(validateNumberInput('', { min: 0, max: 31 }).ok, false);
    assert.equal(validateNumberInput('32', { min: 0, max: 31 }).ok, false);
    assert.equal(validateNumberInput('abc', { min: 0, max: 31 }).ok, false);
    assert.match(validateNumberInput('32', { min: 0, max: 31 }).error, /entre 0 y 31/);
});

test('los textos generales eliminan caracteres de control y se recortan', () => {
    assert.equal(normalizeTextInput('  Pika\u0000chu  ', { maxLength: 6 }), '  Pika');
    assert.equal(normalizeTextInput('abcdef', { maxLength: 0 }), '');
});
