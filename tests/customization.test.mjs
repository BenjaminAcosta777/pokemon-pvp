import test from 'node:test';
import assert from 'node:assert/strict';
import { NATURES, getBuild, getLevel, setLevel, setBuildValue, calculateStats } from '../src/data/customization.mjs';
import { abilityDamage, onAbilityEntry } from '../src/data/abilities.mjs';

const pokemon = () => ({ name: 'Pikachu', level: 50, stats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 } });

test('el nivel se limita y cambia las estadísticas calculadas', () => {
    const p = pokemon();
    const original = calculateStats(p);
    assert.equal(getLevel(p), 50);
    setLevel(p, 100);
    assert.ok(calculateStats(p).hp > original.hp);
    setLevel(p, 150);
    assert.equal(getLevel(p), 100);
    setLevel(p, -5);
    assert.equal(getLevel(p), 1);
});

test('IV y EV respetan los límites individuales y totales', () => {
    const p = pokemon();
    setBuildValue(p, 'ivs', 'atk', 99);
    setBuildValue(p, 'evs', 'hp', 252);
    setBuildValue(p, 'evs', 'atk', 252);
    setBuildValue(p, 'evs', 'spe', 252);
    assert.equal(getBuild(p).ivs.atk, 31);
    assert.equal(getBuild(p).evs.spe, 6);
});

test('naturaleza modifica las estadísticas y conserva los PS', () => {
    const p = pokemon();
    const neutral = calculateStats(p);
    getBuild(p).nature = 'Firme';
    const changed = calculateStats(p);
    assert.ok(changed.atk > neutral.atk);
    assert.ok(changed.spa < neutral.spa);
    assert.equal(changed.hp, neutral.hp);
    assert.equal(NATURES.length, 25);
});

test('las habilidades modifican daño y estadísticas al entrar', () => {
    assert.equal(abilityDamage({ ability: 'Torrente', hp: 20, maxHP: 100 }, {}, { tipo: 'Agua' }), 1.5);
    const rival = { stages: { atk: 0 } };
    onAbilityEntry({ ability: 'Intimidación' }, rival);
    assert.equal(rival.stages.atk, -1);
});

test('Multiescamas, Experto y Cuerpo Puro funcionan en combate', () => {
    const attacker = { ability: 'Experto', hp: 50, maxHP: 100 };
    const defender = { ability: 'Multiescamas', hp: 100, maxHP: 100, stages: { atk: 0 } };
    assert.equal(abilityDamage(attacker, defender, { tipo: 'Acero', poder: 40 }), 0.75);
    defender.hp = 99;
    assert.equal(abilityDamage(attacker, defender, { tipo: 'Acero', poder: 40 }), 1.5);
    defender.ability = 'Cuerpo Puro';
    onAbilityEntry({ ability: 'Intimidación' }, defender);
    assert.equal(defender.stages.atk, 0);
});
