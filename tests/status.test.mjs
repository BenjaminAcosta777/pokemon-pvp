import test from 'node:test';
import assert from 'node:assert/strict';
import { applyStatus, beforeAction, residualDamage } from '../src/data/status.mjs';

const makePokemon = (type = 'Normal') => ({ name: 'Eevee', type, hp: 160, maxHP: 160 });

test('los tipos inmunes y los estados existentes impiden aplicar otro estado', () => {
    assert.equal(applyStatus(makePokemon('Fuego'), 'quemadura'), false);
    assert.equal(applyStatus(makePokemon('Acero / Volador'), 'toxico'), false);
    const pokemon = makePokemon();
    assert.equal(applyStatus(pokemon, 'veneno'), true);
    assert.equal(applyStatus(pokemon, 'sueno'), false);
});

test('el veneno grave aumenta el daño por turno', () => {
    const pokemon = makePokemon();
    applyStatus(pokemon, 'toxico');
    assert.deepEqual([residualDamage(pokemon), residualDamage(pokemon), residualDamage(pokemon)], [10, 20, 30]);
});

test('el sueño termina y la parálisis y congelación pueden impedir actuar', () => {
    const pokemon = makePokemon();
    applyStatus(pokemon, 'sueno', () => 0);
    assert.equal(beforeAction(pokemon).canAct, false);
    assert.equal(beforeAction(pokemon).canAct, true);
    applyStatus(pokemon, 'paralisis');
    assert.equal(beforeAction(pokemon, () => 0).canAct, false);
    pokemon.status = null;
    applyStatus(pokemon, 'congelacion');
    assert.equal(beforeAction(pokemon, () => 0.9).canAct, false);
    assert.equal(beforeAction(pokemon, () => 0).canAct, true);
});
