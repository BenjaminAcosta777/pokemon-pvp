import test from 'node:test';
import assert from 'node:assert/strict';
import { createField, setField, activateFieldAbility, grounded, fieldDamage, fieldStat,
    fieldBlocksStatus, fieldBlocksPriority, fieldEndTurn, tickField, FIELD_ABILITIES } from '../src/battle/field.mjs';
import { applyBattleStatus, onAbilityEntry } from '../src/data/abilities.mjs';
import { hitChance } from '../src/battle/accuracy.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';

const mon = (type = 'Normal', ability = '') => ({ name: 'Prueba', type, ability, hp: 80, maxHP: 100, stages: { atk: 0, spa: 0 } });

test('las habilidades activan clima o terreno durante cinco turnos', () => {
    for (const [ability, [kind, value]] of Object.entries(FIELD_ABILITIES)) {
        const field = createField();
        assert.ok(onAbilityEntry(mon('Normal', ability), mon(), field));
        assert.equal(field[kind], value);
        assert.equal(field[kind + 'Turns'], 5);
        for (let i = 0; i < 5; i++) tickField(field);
        assert.equal(field[kind], null);
    }
    const field = createField();
    activateFieldAbility(mon('Agua', 'Llovizna'), field);
    setField(field, 'terrain', 'grassy');
    assert.equal(field.weather, 'rain');
    assert.equal(setField(field, 'weather', 'rain'), '');
    setField(field, 'weather', 'sun');
    assert.equal(field.weather, 'sun');
});

test('los terrenos afectan solo a los objetivos que tocan el suelo', () => {
    const field = createField(), attacker = mon(), groundedTarget = mon(), flying = mon('Volador');
    assert.equal(grounded(flying), false);
    setField(field, 'terrain', 'electric');
    assert.equal(fieldDamage(field, attacker, groundedTarget, MOVIMIENTOS.rayo), 1.3);
    assert.equal(fieldDamage(field, flying, groundedTarget, MOVIMIENTOS.rayo), 1);
    assert.equal(fieldBlocksStatus(field, groundedTarget, 'sueno'), true);
    assert.equal(fieldBlocksStatus(field, flying, 'sueno'), false);
    setField(field, 'terrain', 'misty');
    assert.equal(fieldDamage(field, attacker, groundedTarget, MOVIMIENTOS.garraDragon), .5);
    assert.equal(applyBattleStatus(groundedTarget, 'quemadura', attacker, field), false);
    setField(field, 'terrain', 'psychic');
    assert.equal(fieldBlocksPriority(field, groundedTarget, MOVIMIENTOS.ataqueRapido), true);
    assert.equal(fieldBlocksPriority(field, flying, MOVIMIENTOS.ataqueRapido), false);
});

test('el clima modifica daño, estadísticas, precisión y efectos de turno', () => {
    const field = createField(), attacker = mon(), target = mon();
    setField(field, 'weather', 'rain');
    assert.equal(fieldDamage(field, attacker, target, MOVIMIENTOS.surf), 1.5);
    assert.equal(fieldDamage(field, attacker, target, MOVIMIENTOS.lanzallamas), .5);
    assert.equal(fieldStat(field, mon('Agua', 'Nado rápido'), 'spe'), 2);
    assert.equal(hitChance({ ...MOVIMIENTOS.trueno, key: 'trueno' }, attacker, target, field), 100);
    setField(field, 'weather', 'sand');
    assert.equal(fieldStat(field, mon('Roca'), 'spd'), 1.5);
    fieldEndTurn(field, target);
    assert.equal(target.hp, 74);
    setField(field, 'weather', 'snow');
    assert.equal(fieldStat(field, mon('Hielo'), 'def'), 1.5);
    assert.equal(hitChance({ ...MOVIMIENTOS.ventisca, key: 'ventisca' }, attacker, target, field), 100);
    setField(field, 'terrain', 'grassy');
    fieldEndTurn(field, target);
    assert.equal(target.hp, 80);
});
