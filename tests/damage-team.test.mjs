import test from 'node:test';
import assert from 'node:assert/strict';
import { baseDamage, damageValues, rollDamage } from '../src/battle/damage.mjs';
import { randomEnemyTeam } from '../src/battle/random-team.mjs';
import { POKEMON, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';

test('el daño aplica nivel, tipo, STAB y críticos simétricamente', () => {
    const attacker = { level: 50, type: 'Eléctrico', hp: 100, maxHP: 100, stats: { spa: 100 } };
    const defender = { type: 'Agua', hp: 100, maxHP: 100, stats: { spd: 100 } };
    const move = { tipo: 'Eléctrico', categoria: 'especial', poder: 90 };
    const getStat = (p, key) => p.stats[key];
    assert.equal(baseDamage(50, 90, 100, 100), 41);
    assert.equal(damageValues(attacker, defender, move, getStat).damage, 123);
    assert.equal(damageValues(attacker, defender, move, getStat, { critical: true }).damage, 184);
    assert.equal(damageValues(attacker, { ...defender, type: 'Tierra' }, move, getStat).damage, 0);
    assert.equal(rollDamage(attacker, { ...defender, ability: 'Caparazón' }, { ...move, criticoSeguro: true }, getStat, () => 0).critical, false);
});

test('el rival tiene seis especies distintas y configuraciones independientes', () => {
    const before = POKEMON.map(p => p.name);
    const team = randomEnemyTeam(POKEMON, MOVIMIENTOS_INICIALES, [{ level: 70 }, { level: 80 }], () => 0.5);
    assert.equal(team.length, 6);
    assert.equal(new Set(team.map(p => p.name)).size, 6);
    assert.ok(team.every(p => p.level === 70 && p.build.level === 70 && p.moveset.length === 4));
    assert.deepEqual(POKEMON.map(p => p.name), before);
    assert.notEqual(team[0].build, POKEMON.find(p => p.name === team[0].name).build);
});
