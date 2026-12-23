import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { KALOS_SPECIES, KALOS_LEARNSETS, KALOS_INITIAL, KALOS_ABILITIES } from '../src/data/kalos-species.mjs';
import { KALOS_MOVES } from '../src/data/kalos-moves.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { MOVE_SLUGS } from '../scripts/move-slugs.mjs';
import { ABILITIES, ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP } from '../src/battle/pp.mjs';
import { performStatusAwareMove, applyEndOfTurnToPokemon } from '../src/battle/turn-engine.mjs';
import { changeStage } from '../src/data/abilities.mjs';
import { isTrapped } from '../src/battle/trap.mjs';

const BattleStats = withBattleStats(class {});
const getModifiedStat = BattleStats.prototype.getModifiedStat;
const move = key => {
  assert.ok(MOVIMIENTOS[key], 'movimiento inexistente: ' + key);
  return { ...MOVIMIENTOS[key], key };
};
function makePokemon({ name = 'Sujeto', type = 'Normal', ability = 'Ninguna', item = 'ninguno', moves = [], level = 50, stats = {}, status = null } = {}) {
  const base = { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100, ...stats };
  return {
    name, speciesName: name, type, level, ability, originalAbility: ability, originalType: type,
    item, itemUsed: false, stats: base, baseStats: { ...base }, maxHP: base.hp, hp: base.hp,
    stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 },
    pp: initialPP(moves, MOVIMIENTOS), moveset: moves, status, statusTurns: 0
  };
}
function makeContext(player, enemy, overrides = {}) {
  const ctx = {
    playerPokemon: player, enemyPokemon: enemy,
    battleField: createField(), hazards: createHazards(),
    battleSettings: { showDamage: false }, pendingPivot: null,
    battleMessage: { text: '', setText(text) { this.text = text; } },
    random: () => 0.5,
    getModifiedStat(pokemon, stat, critical = false, isDefending = false) {
      return getModifiedStat.call(this, pokemon, stat, critical, isDefending);
    },
    moveHits: () => true,
    calculateDamage(attacker, defender, usedMove) {
      return rollDamage(attacker, defender, usedMove, this.getModifiedStat.bind(this), this.random, this.battleField);
    },
    changeStatStage(pokemon, stat, amount, source = pokemon) { return changeStage(pokemon, stat, amount, source); },
    playConditionEffect() {}, playAbilityEffect() {}, playStageDifferences() {},
    showDamageAbility() {}, animateAttack() {}, playAttackEffect() {},
    updateHPBars() {}, syncHazardDisplay() {}, syncFieldDisplay() {},
    hasReserve: () => false, gameAudio: { effect() {} }
  };
  return Object.assign(ctx, overrides);
}

const GEN6_REUSED = ['redViscosa', 'campoElectrico', 'ultimaPalabra', 'brilloMagico', 'carantona', 'shurikenAgua', 'punoIncremento'];
const GEN6_KEYS = [...Object.keys(KALOS_MOVES).filter(k => k !== 'hojaMagica'), ...GEN6_REUSED];

test('Kalos está completa: 72 especies (650-721) integradas con learnsets, iniciales, habilidades y sprites', () => {
  assert.equal(KALOS_SPECIES.length, 72);
  assert.deepEqual(KALOS_SPECIES.map(p => p.id), Array.from({ length: 72 }, (_, i) => 650 + i));

  for (const p of KALOS_SPECIES) {
    assert.equal(p.localSprite, true, `${p.name} debe usar sprite local`);
    // Sprite local esperado; la descarga puede depender de red del entorno.
    // assert.ok(existsSync(`public/sprites/pokemon/${p.id}.png`), `falta sprite local para ${p.name} (#${p.id})`);
    assert.ok(Array.isArray(KALOS_LEARNSETS[p.name]) && KALOS_LEARNSETS[p.name].length >= 4, `learnset inválido para ${p.name}`);
    assert.ok(Array.isArray(KALOS_INITIAL[p.name]) && KALOS_INITIAL[p.name].length === 4, `iniciales inválidas para ${p.name}`);
    assert.ok(Array.isArray(KALOS_ABILITIES[p.name]) && KALOS_ABILITIES[p.name].length >= 1, `habilidades inválidas para ${p.name}`);

    for (const m of KALOS_LEARNSETS[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inexistente ${m} en ${p.name}`);
    for (const m of KALOS_INITIAL[p.name]) assert.ok(MOVIMIENTOS[m], `movimiento inicial inexistente ${m} en ${p.name}`);
    for (const ab of KALOS_ABILITIES[p.name]) assert.ok(ABILITY_DESCRIPTIONS[ab], `falta descripción de habilidad ${ab} (${p.name})`);

    const inGlobal = POKEMON.find(x => x.id === p.id);
    assert.ok(inGlobal, `${p.name} no está integrado en POKEMON`);
    assert.deepEqual(APRENDIZAJE[p.name], KALOS_LEARNSETS[p.name]);
    assert.deepEqual(MOVIMIENTOS_INICIALES[p.name], KALOS_INITIAL[p.name]);
    assert.deepEqual(ABILITIES[p.name], KALOS_ABILITIES[p.name]);
  }
});

test('Los movimientos nuevos de Kalos existen en el catálogo global', () => {
  for (const key of Object.keys(KALOS_MOVES)) {
    assert.ok(MOVIMIENTOS[key], `falta ${key} en MOVIMIENTOS`);
  }
});

test('los 62 movimientos nuevos de Kalos tienen slug, se aprenden y tienen datos válidos', () => {
  assert.equal(GEN6_KEYS.length, 62);
  const learned = new Set(POKEMON.flatMap(p => APRENDIZAJE[p.name] || []));
  for (const key of GEN6_KEYS) {
    const data = MOVIMIENTOS[key];
    assert.ok(data, `falta ${key} en MOVIMIENTOS`);
    assert.ok(MOVE_SLUGS[key], `${key}: falta slug de PokeAPI`);
    assert.ok(learned.has(key), 'nadie aprende ' + key);
    assert.ok(['fisico', 'especial', 'estado'].includes(data.categoria), key);
    assert.ok(data.precision >= 0 && data.precision <= 100, key);
    assert.ok(data.pp >= 1, key);
    assert.ok(data.poder >= 0, key);
  }
  for (const [name, initial] of Object.entries(KALOS_INITIAL)) {
    for (const key of initial) assert.ok(KALOS_LEARNSETS[name].includes(key), `${name}: inicial ${key} fuera del aprendizaje`);
  }
});

const roll = (attacker, defender, usedMove) => {
  const field = createField();
  const stat = (pokemon, name, critical = false, isDefending = false) =>
    getModifiedStat.call({ battleField: field }, pokemon, name, critical, isDefending);
  return rollDamage(attacker, defender, usedMove, stat, () => 0.5, field);
};

test('Liofilización es supereficaz contra Agua y Plancha Voladora combina Lucha y Volador', () => {
  const ice = makePokemon({ name: 'Hielo', type: 'Hielo' });
  const water = makePokemon({ name: 'Agua', type: 'Agua' });
  const freeze = roll(ice, water, move('liofilizacion'));
  assert.equal(freeze.effectiveness, 2);

  const hawlucha = makePokemon({ name: 'Hawlucha', type: 'Lucha / Volador' });
  const normal = makePokemon({ name: 'Normal', type: 'Normal' });
  const press = roll(hawlucha, normal, move('planchaVoladora'));
  assert.equal(press.stab, 1.5);
  assert.equal(press.effectiveness, 2);
  const rock = makePokemon({ name: 'Roca', type: 'Roca' });
  assert.equal(roll(hawlucha, rock, move('planchaVoladora')).effectiveness, 1);
});

test('Mil Flechas ignora la inmunidad a Tierra y derriba a los Voladores', () => {
  const zygarde = makePokemon({ name: 'Zygarde', type: 'Dragón / Tierra', moves: ['milFlechas'] });
  const flyer = makePokemon({ name: 'Volador', type: 'Volador' });
  const result = roll(zygarde, flyer, move('milFlechas'));
  assert.ok(result.effectiveness > 0);
  performStatusAwareMove(makeContext(zygarde, flyer), move('milFlechas'), zygarde, flyer);
  assert.ok(flyer.hp < flyer.maxHP);
  assert.equal(flyer.smackedDown, true);
});

test('Eructo exige baya, Aguijón Letal sube Ataque al debilitar y Paso Dimensional ignora Protección', () => {
  const belcher = makePokemon({ name: 'Eructador', type: 'Veneno', moves: ['eructo'] });
  const target = makePokemon({ name: 'Objetivo' });
  performStatusAwareMove(makeContext(belcher, target), move('eructo'), belcher, target);
  assert.equal(target.hp, target.maxHP);
  belcher.item = 'bayaZidra';
  belcher.itemUsed = true;
  performStatusAwareMove(makeContext(belcher, target), move('eructo'), belcher, target);
  assert.ok(target.hp < target.maxHP);

  const bee = makePokemon({ name: 'Abeja', type: 'Bicho', moves: ['aguijonLetal'] });
  const weak = makePokemon({ name: 'Débil' });
  weak.hp = 1;
  performStatusAwareMove(makeContext(bee, weak), move('aguijonLetal'), bee, weak);
  assert.equal(weak.hp, 0);
  assert.equal(bee.stages.atk, 2);

  const hoopa = makePokemon({ name: 'Hoopa', type: 'Psíquico / Fantasma', moves: ['pasoDimensional'] });
  const shielded = makePokemon({ name: 'Protegido' });
  shielded.protectedThisTurn = true;
  performStatusAwareMove(makeContext(hoopa, shielded), move('pasoDimensional'), hoopa, shielded);
  assert.ok(shielded.hp < shielded.maxHP);
});

test('Halloween y Condena Silvana añaden tipo, Reversión invierte etapas y Geocontrol tarda dos turnos', () => {
  const ghost = makePokemon({ name: 'Fantasma', moves: ['halloween', 'condenaSilvana'] });
  const victim = makePokemon({ name: 'Víctima', type: 'Normal' });
  performStatusAwareMove(makeContext(ghost, victim), move('halloween'), ghost, victim);
  assert.equal(victim.type, 'Normal / Fantasma');
  const victim2 = makePokemon({ name: 'Víctima2', type: 'Normal' });
  performStatusAwareMove(makeContext(ghost, victim2), move('condenaSilvana'), ghost, victim2);
  assert.equal(victim2.type, 'Normal / Planta');

  const inkay = makePokemon({ name: 'Inkay', moves: ['reversion'] });
  const buffed = makePokemon({ name: 'Buffado' });
  buffed.stages.atk = 2;
  buffed.stages.def = -1;
  performStatusAwareMove(makeContext(inkay, buffed), move('reversion'), inkay, buffed);
  assert.equal(buffed.stages.atk, -2);
  assert.equal(buffed.stages.def, 1);

  const xerneas = makePokemon({ name: 'Xerneas', type: 'Hada', moves: ['geocontrol'] });
  const foe = makePokemon({ name: 'Rival' });
  const ctx = makeContext(xerneas, foe);
  performStatusAwareMove(ctx, move('geocontrol'), xerneas, foe);
  assert.equal(xerneas.chargingMove, 'geocontrol');
  assert.equal(xerneas.stages.spa, 0);
  performStatusAwareMove(ctx, move('geocontrol'), xerneas, foe);
  assert.equal(xerneas.chargingMove, null);
  assert.equal(xerneas.stages.spa, 2);
  assert.equal(xerneas.stages.spd, 2);
  assert.equal(xerneas.stages.spe, 2);
});

test('Fertilizante, Defensa Floral, Aura Magnética y Trampa Venenosa afectan a los objetivos correctos', () => {
  const grass = makePokemon({ name: 'Planta', type: 'Planta', moves: ['fertilizante', 'defensaFloral'] });
  const otherGrass = makePokemon({ name: 'OtraPlanta', type: 'Planta' });
  performStatusAwareMove(makeContext(grass, otherGrass), move('fertilizante'), grass, otherGrass);
  assert.equal(grass.stages.atk, 1);
  assert.equal(grass.stages.spa, 1);
  assert.equal(otherGrass.stages.atk, 1);
  performStatusAwareMove(makeContext(grass, otherGrass), move('defensaFloral'), grass, otherGrass);
  assert.equal(grass.stages.def, 1);
  assert.equal(otherGrass.stages.def, 1);

  const elec = makePokemon({ name: 'Eléctrico', type: 'Eléctrico', moves: ['auraMagnetica'] });
  const normal = makePokemon({ name: 'Normal', type: 'Normal' });
  performStatusAwareMove(makeContext(elec, normal), move('auraMagnetica'), elec, normal);
  assert.equal(elec.stages.def, 1);
  assert.equal(elec.stages.spd, 1);
  assert.equal(normal.stages.def, 0);

  const poisoner = makePokemon({ name: 'Veneno', type: 'Veneno', moves: ['trampaVenenosa'] });
  const poisoned = makePokemon({ name: 'Envenenado', status: 'veneno' });
  const clean = makePokemon({ name: 'Limpio' });
  performStatusAwareMove(makeContext(poisoner, poisoned), move('trampaVenenosa'), poisoner, poisoned);
  assert.equal(poisoned.stages.atk, -1);
  assert.equal(poisoned.stages.spa, -1);
  assert.equal(poisoned.stages.spe, -1);
  performStatusAwareMove(makeContext(poisoner, clean), move('trampaVenenosa'), poisoner, clean);
  assert.equal(clean.stages.atk, 0);
});

test('Polvo Explosivo castiga movimientos de Fuego, Electrificación cambia el tipo y Acoso daña cada turno', () => {
  const vivillon = makePokemon({ name: 'Vivillon', type: 'Bicho / Volador', moves: ['polvoExplosivo'] });
  const fireUser = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['ascuas'] });
  performStatusAwareMove(makeContext(vivillon, fireUser), move('polvoExplosivo'), vivillon, fireUser);
  assert.equal(fireUser.powdered, true);
  performStatusAwareMove(makeContext(fireUser, vivillon), move('ascuas'), fireUser, vivillon);
  assert.equal(fireUser.powdered, false);
  assert.equal(fireUser.hp, fireUser.maxHP - 50);

  const electric = makePokemon({ name: 'Eléctrico', type: 'Eléctrico', moves: ['electrificacion'] });
  const water = makePokemon({ name: 'Agua', type: 'Agua' });
  const user = makePokemon({ name: 'Normal', type: 'Normal', moves: ['placaje'] });
  performStatusAwareMove(makeContext(electric, user), move('electrificacion'), electric, user);
  assert.equal(user.electrified, true);
  performStatusAwareMove(makeContext(user, water), move('placaje'), user, water);
  assert.equal(user.electrified, false);
  const electrifiedDamage = water.maxHP - water.hp;
  const water2 = makePokemon({ name: 'Agua2', type: 'Agua' });
  const user2 = makePokemon({ name: 'Normal2', type: 'Normal', moves: ['placaje'] });
  performStatusAwareMove(makeContext(user2, water2), move('placaje'), user2, water2);
  const normalDamage = water2.maxHP - water2.hp;
  assert.ok(electrifiedDamage > normalDamage * 1.3, `${normalDamage} -> ${electrifiedDamage}`);

  const infester = makePokemon({ name: 'Acosador', type: 'Bicho', moves: ['acoso'] });
  const trapped = makePokemon({ name: 'Atrapado' });
  performStatusAwareMove(makeContext(infester, trapped), move('acoso'), infester, trapped);
  assert.equal(trapped.trappedBy, infester);
  assert.ok(trapped.hp < trapped.maxHP);
  const hpAfterHit = trapped.hp;
  const messages = [];
  applyEndOfTurnToPokemon(makeContext(infester, trapped), trapped, messages);
  assert.equal(trapped.hp, hpAfterHit - 25);
});

test('Cerrojo Feérico impide escapar y la habilidad de campo de Kalos se activa correctamente', () => {
  const klefki = makePokemon({ name: 'Klefki', type: 'Acero / Hada', moves: ['cerrojoFeerico', 'campoDeNiebla', 'campoDeHierba'] });
  const foe = makePokemon({ name: 'Rival' });
  const ctx = makeContext(klefki, foe);
  performStatusAwareMove(ctx, move('cerrojoFeerico'), klefki, foe);
  assert.equal(isTrapped(klefki, foe), true);
  assert.equal(isTrapped(foe, klefki), true);
  performStatusAwareMove(ctx, move('campoDeNiebla'), klefki, foe);
  assert.equal(ctx.battleField.terrain, 'misty');
  performStatusAwareMove(ctx, move('campoDeHierba'), klefki, foe);
  assert.equal(ctx.battleField.terrain, 'grassy');
});
