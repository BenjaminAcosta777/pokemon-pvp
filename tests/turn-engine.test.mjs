import test from 'node:test';
import assert from 'node:assert/strict';
import { withBattleStats } from '../src/battle/stats.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards } from '../src/battle/hazards.mjs';
import { initialPP, availablePP } from '../src/battle/pp.mjs';
import { performStatusAwareMove, applyEndOfTurnEffects } from '../src/battle/turn-engine.mjs';
import { changeStage } from '../src/data/abilities.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';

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
    const effects = {
        condition: [], ability: [], stageDiff: [], damageAbility: [], stats: [],
        hpBars: 0, hazards: 0, field: 0, attacks: 0, sounds: []
    };
    const ctx = {
        playerPokemon: player, enemyPokemon: enemy,
        battleField: createField(), hazards: createHazards(),
        battleSettings: { showDamage: false }, pendingPivot: null,
        battleMessage: { text: '', setText(text) { this.text = text; } },
        random: () => 0.5,
        effects,
        getModifiedStat(pokemon, stat, critical = false, isDefending = false) {
            return getModifiedStat.call(this, pokemon, stat, critical, isDefending);
        },
        moveHits: () => true,
        calculateDamage(attacker, defender, usedMove) {
            return rollDamage(attacker, defender, usedMove, this.getModifiedStat.bind(this), this.random, this.battleField);
        },
        changeStatStage(pokemon, stat, amount, source = pokemon) {
            const applied = changeStage(pokemon, stat, amount, source);
            if (applied) effects.stats.push([pokemon.name, stat, applied]);
            return applied;
        },
        playConditionEffect(pokemon, status) { effects.condition.push([pokemon.name, status]); },
        playAbilityEffect(pokemon, ability = pokemon.ability) { effects.ability.push([pokemon.name, ability]); },
        playStageDifferences(pokemon, previous) { effects.stageDiff.push([pokemon.name, previous]); },
        showDamageAbility(pokemon, incoming) {
            if (incoming?.ability) effects.damageAbility.push([pokemon.name, incoming.ability]);
        },
        animateAttack() { effects.attacks++; },
        playAttackEffect() {},
        updateHPBars() { effects.hpBars++; },
        syncHazardDisplay() { effects.hazards++; },
        syncFieldDisplay() { effects.field++; },
        hasReserve: () => false,
        gameAudio: { effect(sound) { effects.sounds.push(sound); } }
    };
    return Object.assign(ctx, overrides);
}

test('el daño de un movimiento es simétrico para jugador y rival', () => {
    const fire = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    const grass = makePokemon({ name: 'Planta', type: 'Planta' });
    const playerCtx = makeContext(fire, grass);
    performStatusAwareMove(playerCtx, move('lanzallamas'), fire, grass);
    const damageByPlayer = grass.maxHP - grass.hp;
    assert.ok(damageByPlayer > 0);
    assert.equal(fire.hp, fire.maxHP);
    assert.equal(fire.pp.lanzallamas, 14);
    assert.equal(playerCtx.battleMessage.text, 'Fuego usó Lanzallamas! ¡Es supereficaz!');
    assert.ok(playerCtx.effects.hpBars > 0);
    assert.deepEqual(playerCtx.effects.sounds, ['fire']);
    assert.equal(playerCtx.effects.attacks, 1);

    const fire2 = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    const grass2 = makePokemon({ name: 'Planta', type: 'Planta' });
    const enemyCtx = makeContext(grass2, fire2);
    performStatusAwareMove(enemyCtx, move('lanzallamas'), fire2, grass2);
    assert.equal(grass2.maxHP - grass2.hp, damageByPlayer);
    assert.equal(fire2.hp, fire2.maxHP);
    assert.equal(fire2.pp.lanzallamas, 14);
    assert.equal(enemyCtx.battleMessage.text, 'Fuego usó Lanzallamas! ¡Es supereficaz!');

    const fire3 = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    const grass3 = makePokemon({ name: 'Planta', type: 'Planta' });
    const critCtx = makeContext(fire3, grass3, { random: () => 0 });
    performStatusAwareMove(critCtx, move('lanzallamas'), fire3, grass3);
    assert.ok(grass3.maxHP - grass3.hp > damageByPlayer);
    assert.equal(grass3.status, 'quemadura');
    assert.equal(critCtx.battleMessage.text, 'Fuego usó Lanzallamas! ¡Es supereficaz! ¡Golpe crítico!\n¡Planta: QUEMADO!');
});

test('un fallo de precisión o una inmunidad de tipo no hacen daño pero consumen PP', () => {
    const attacker = makePokemon({ name: 'Atacante', type: 'Normal', moves: ['placaje'] });
    const ghost = makePokemon({ name: 'Fantasma', type: 'Fantasma' });
    const immuneCtx = makeContext(attacker, ghost);
    performStatusAwareMove(immuneCtx, move('placaje'), attacker, ghost);
    assert.equal(ghost.hp, ghost.maxHP);
    assert.equal(attacker.pp.placaje, 34);
    assert.equal(immuneCtx.battleMessage.text, 'Atacante usó Placaje, ¡pero no afecta a Fantasma!');
    assert.equal(immuneCtx.effects.hpBars, 0);

    const attacker2 = makePokemon({ name: 'Atacante', type: 'Normal', moves: ['placaje'] });
    const target2 = makePokemon({ name: 'Objetivo', type: 'Normal' });
    const failCtx = makeContext(attacker2, target2, { moveHits: () => false });
    performStatusAwareMove(failCtx, move('placaje'), attacker2, target2);
    assert.equal(target2.hp, target2.maxHP);
    assert.equal(attacker2.pp.placaje, 34);
    assert.equal(failCtx.battleMessage.text, '¡El ataque de Atacante falló!');
});

test('los movimientos de estado aplican el estado o lo bloquean según el tipo', () => {
    const attacker = makePokemon({ name: 'Atacante', type: 'Eléctrico', moves: ['ondaTrueno'] });
    const target = makePokemon({ name: 'Objetivo', type: 'Normal' });
    const ctx = makeContext(attacker, target);
    performStatusAwareMove(ctx, move('ondaTrueno'), attacker, target);
    assert.equal(target.status, 'paralisis');
    assert.equal(attacker.pp.ondaTrueno, 19);
    assert.equal(ctx.battleMessage.text, '¡Objetivo recibió el estado paralizado!');
    assert.deepEqual(ctx.effects.condition, [['Objetivo', 'paralisis']]);

    const electric = makePokemon({ name: 'Eléctrico', type: 'Eléctrico' });
    const attacker2 = makePokemon({ name: 'Atacante', type: 'Eléctrico', moves: ['ondaTrueno'] });
    const immuneCtx = makeContext(attacker2, electric);
    performStatusAwareMove(immuneCtx, move('ondaTrueno'), attacker2, electric);
    assert.equal(electric.status, null);
    assert.equal(immuneCtx.battleMessage.text, '¡Onda trueno no tuvo efecto!');
});

test('los movimientos de estadísticas respetan objetivo, topes y precisión', () => {
    const attacker = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['danzaDragon', 'grunido'] });
    const defender = makePokemon({ name: 'Planta', type: 'Planta' });
    const ctx = makeContext(attacker, defender);
    performStatusAwareMove(ctx, move('danzaDragon'), attacker, defender);
    assert.equal(attacker.stages.atk, 1);
    assert.equal(attacker.stages.spe, 1);
    assert.equal(defender.stages.atk, 0);
    assert.equal(ctx.battleMessage.text, 'Fuego usó Danza dragón!\n¡Ataque de Fuego subió!\n¡Velocidad de Fuego subió!');
    assert.equal(attacker.pp.danzaDragon, 19);

    performStatusAwareMove(ctx, move('grunido'), attacker, defender);
    assert.equal(defender.stages.atk, -1);
    assert.equal(ctx.battleMessage.text, 'Fuego usó Gruñido!\n¡Ataque de Planta bajó!');

    attacker.stages.atk = 6;
    const capCtx = makeContext(attacker, defender);
    performStatusAwareMove(capCtx, move('danzaDragon'), attacker, defender);
    assert.equal(attacker.stages.atk, 6);
    assert.equal(attacker.stages.spe, 2);
    assert.match(capCtx.battleMessage.text, /Ataque de Fuego no puede subir más!/);
    assert.match(capCtx.battleMessage.text, /Velocidad de Fuego subió!/);

    const failCtx = makeContext(attacker, defender, { moveHits: () => false });
    performStatusAwareMove(failCtx, move('grunido'), attacker, defender);
    assert.equal(defender.stages.atk, -1);
    assert.equal(failCtx.battleMessage.text, '¡El ataque de Fuego falló!');
});

test('retroceso, movimiento inutilizado, sueño y confusión impiden actuar', () => {
    const defender = makePokemon({ name: 'Planta', type: 'Planta' });

    const attacker = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    const flinchCtx = makeContext(attacker, defender);
    attacker.flinched = true;
    performStatusAwareMove(flinchCtx, move('lanzallamas'), attacker, defender);
    assert.equal(attacker.flinched, false);
    assert.equal(flinchCtx.battleMessage.text, '¡Fuego retrocedió!');
    assert.equal(defender.hp, defender.maxHP);
    assert.equal(attacker.pp.lanzallamas, 15);

    const disabled = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    disabled.disabledTurns = 2;
    disabled.disabledMove = 'lanzallamas';
    const disabledCtx = makeContext(disabled, defender);
    performStatusAwareMove(disabledCtx, move('lanzallamas'), disabled, defender);
    assert.equal(disabledCtx.battleMessage.text, '¡Lanzallamas está inutilizado!');
    assert.equal(disabled.pp.lanzallamas, 15);

    const sleeper = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'], status: 'sueno' });
    sleeper.statusTurns = 2;
    const sleepCtx = makeContext(sleeper, defender);
    performStatusAwareMove(sleepCtx, move('lanzallamas'), sleeper, defender);
    assert.equal(sleeper.statusTurns, 1);
    assert.equal(sleepCtx.battleMessage.text, 'Fuego está dormido.');
    assert.equal(sleeper.pp.lanzallamas, 15);
    assert.deepEqual(sleepCtx.effects.condition, [['Fuego', 'sueno']]);

    const confused = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    confused.confusionTurns = 2;
    const confusionCtx = makeContext(confused, defender, { random: () => 0 });
    performStatusAwareMove(confusionCtx, move('lanzallamas'), confused, defender);
    assert.ok(confused.hp < confused.maxHP);
    assert.equal(confused.confusionTurns, 1);
    assert.match(confusionCtx.battleMessage.text, /está confuso\. ¡Se hirió a sí mismo!/);
    assert.equal(defender.hp, defender.maxHP);
    assert.equal(confused.pp.lanzallamas, 15);
    assert.ok(confusionCtx.effects.hpBars > 0);
});

test('retroceso, drenaje, cambios propios y Vidasfera se aplican tras el daño', () => {
    const normal = makePokemon({ name: 'Normal', type: 'Normal', moves: ['dobleFilo'] });
    const target = makePokemon({ name: 'Objetivo', type: 'Normal' });
    const recoilCtx = makeContext(normal, target);
    performStatusAwareMove(recoilCtx, move('dobleFilo'), normal, target);
    const dealt = target.maxHP - target.hp;
    const recoil = Math.max(1, Math.floor(dealt * move('dobleFilo').recoilFraction));
    assert.ok(dealt > 0);
    assert.equal(normal.hp, normal.maxHP - recoil);
    assert.equal(recoilCtx.battleMessage.text, 'Normal usó Doble Filo!\n¡El retroceso dañó a Normal!');

    const fighter = makePokemon({ name: 'Luchador', type: 'Lucha', moves: ['punoDrenaje'] });
    fighter.hp = 100;
    const drained = makePokemon({ name: 'Objetivo', type: 'Normal' });
    const drainCtx = makeContext(fighter, drained);
    performStatusAwareMove(drainCtx, move('punoDrenaje'), fighter, drained);
    const drainDealt = drained.maxHP - drained.hp;
    const healing = Math.min(fighter.maxHP - 100, Math.max(1, Math.floor(drainDealt * 0.5)));
    assert.ok(drainDealt > 0);
    assert.equal(fighter.hp, 100 + healing);
    assert.match(drainCtx.battleMessage.text, new RegExp('recuperó ' + healing + ' PS'));

    const fire = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['sofoco'] });
    const grass = makePokemon({ name: 'Planta', type: 'Planta' });
    const overheatCtx = makeContext(fire, grass);
    performStatusAwareMove(overheatCtx, move('sofoco'), fire, grass);
    assert.equal(fire.stages.spa, -2);
    assert.match(overheatCtx.battleMessage.text, /Fuego usó Sofoco!/);

    const orb = makePokemon({ name: 'Fuego', type: 'Fuego', item: 'vidasfera', moves: ['lanzallamas'] });
    const orbTarget = makePokemon({ name: 'Planta', type: 'Planta' });
    const orbCtx = makeContext(orb, orbTarget);
    performStatusAwareMove(orbCtx, move('lanzallamas'), orb, orbTarget);
    assert.equal(orb.hp, orb.maxHP - Math.floor(orb.maxHP / 10));
    assert.match(orbCtx.battleMessage.text, /Vidasfera consumió PS!/);
});

test('Presión duplica el PP y la Cinta Elegida bloquea el resto de movimientos', () => {
    const attacker = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['lanzallamas'] });
    const pressure = makePokemon({ name: 'Presión', type: 'Normal', ability: 'Presión' });
    const ctx = makeContext(attacker, pressure);
    performStatusAwareMove(ctx, move('lanzallamas'), attacker, pressure);
    assert.equal(attacker.pp.lanzallamas, 13);

    const choice = makePokemon({ name: 'Fuego', type: 'Fuego', item: 'cintaEleccion', moves: ['lanzallamas', 'terremoto'] });
    const target = makePokemon({ name: 'Planta', type: 'Planta' });
    const choiceCtx = makeContext(choice, target);
    performStatusAwareMove(choiceCtx, move('lanzallamas'), choice, target);
    assert.equal(choice.choiceMove, 'lanzallamas');
    assert.equal(availablePP(choice, 'lanzallamas'), 14);
    assert.equal(availablePP(choice, 'terremoto'), 0);
    assert.equal(choice.pp.terremoto, 10);
});

test('trampas, campo, curación y Última Palabra actualizan el estado de combate', () => {
    const player = makePokemon({ name: 'Fuego', type: 'Fuego', moves: ['trampaRocas', 'danzaLluvia', 'recuperacion', 'ultimaPalabra'] });
    const enemy = makePokemon({ name: 'Rival', type: 'Normal' });
    const ctx = makeContext(player, enemy);
    performStatusAwareMove(ctx, move('trampaRocas'), player, enemy);
    assert.equal(ctx.hazards.enemy.rocks, 1);
    assert.equal(ctx.battleMessage.text, '¡Trampa Rocas quedó en el campo rival!');
    assert.equal(ctx.effects.hazards, 1);

    performStatusAwareMove(ctx, move('danzaLluvia'), player, enemy);
    assert.equal(ctx.battleField.weather, 'rain');
    assert.equal(ctx.battleField.weatherTurns, 5);
    assert.equal(ctx.battleMessage.text, 'Lluvia se activó.');
    assert.equal(ctx.effects.field, 1);

    player.hp = 50;
    performStatusAwareMove(ctx, move('recuperacion'), player, enemy);
    assert.equal(player.hp, 150);
    assert.equal(ctx.battleMessage.text, '¡Fuego recuperó 100 PS con Recuperación!');
    performStatusAwareMove(ctx, move('recuperacion'), player, enemy);
    assert.equal(player.hp, 200);
    assert.equal(ctx.battleMessage.text, '¡Fuego recuperó 50 PS con Recuperación!');
    performStatusAwareMove(ctx, move('recuperacion'), player, enemy);
    assert.equal(player.hp, 200);
    assert.equal(ctx.battleMessage.text, '¡Fuego ya tiene todos sus PS!');

    const noReserveCtx = makeContext(player, enemy);
    performStatusAwareMove(noReserveCtx, move('ultimaPalabra'), player, enemy);
    assert.equal(noReserveCtx.battleMessage.text, '¡Última Palabra no tuvo efecto!');
    assert.equal(noReserveCtx.pendingPivot, null);
    assert.equal(enemy.stages.atk, 0);

    const pivotCtx = makeContext(player, enemy, { hasReserve: side => side === 'player' });
    performStatusAwareMove(pivotCtx, move('ultimaPalabra'), player, enemy);
    assert.equal(pivotCtx.battleMessage.text, '¡Fuego usó Última Palabra!');
    assert.equal(pivotCtx.pendingPivot, 'player');
    assert.equal(enemy.stages.atk, -1);
    assert.equal(enemy.stages.spa, -1);
});

test('el final del turno aplica daño residual, Restos, Impulso y contadores de campo', () => {
    const player = makePokemon({ name: 'Fuego', type: 'Fuego', ability: 'Impulso', item: 'restos', status: 'quemadura' });
    const enemy = makePokemon({ name: 'Rival', type: 'Normal', status: 'veneno' });
    player.hp = 150;
    player.flinched = true;
    player.disabledTurns = 2;
    const ctx = makeContext(player, enemy);
    ctx.battleField.weather = 'rain';
    ctx.battleField.weatherTurns = 1;
    ctx.battleField.terrain = 'electric';
    ctx.battleField.terrainTurns = 2;

    const messages = applyEndOfTurnEffects(ctx);

    assert.equal(player.hp, 150);
    assert.equal(player.flinched, false);
    assert.equal(player.disabledTurns, 1);
    assert.equal(player.stages.spe, 1);
    assert.equal(enemy.hp, 175);
    assert.equal(ctx.battleField.weather, null);
    assert.equal(ctx.battleField.weatherTurns, 0);
    assert.equal(ctx.battleField.terrain, 'electric');
    assert.equal(ctx.battleField.terrainTurns, 1);
    assert.deepEqual(messages, [
        'Fuego perdió 12 PS por quemado.',
        'Fuego recuperó 12 PS con Restos.',
        '¡Impulso aumentó la velocidad de Fuego!',
        'Rival perdió 25 PS por envenenado.',
        'Lluvia terminó.'
    ]);
    assert.deepEqual(ctx.effects.condition, [['Fuego', 'quemadura'], ['Rival', 'veneno']]);
    assert.deepEqual(ctx.effects.ability, [['Fuego', 'Impulso']]);
    assert.deepEqual(ctx.effects.stats, [['Fuego', 'spe', 1]]);
});

test('Mudar cura el estado al final del turno con la probabilidad inyectada', () => {
    const player = makePokemon({ name: 'Fuego', type: 'Fuego' });
    const enemy = makePokemon({ name: 'Rival', type: 'Normal', ability: 'Mudar', status: 'paralisis' });
    const ctx = makeContext(player, enemy, { random: () => 0 });
    const messages = applyEndOfTurnEffects(ctx);
    assert.equal(enemy.status, null);
    assert.deepEqual(messages, ['¡Rival se curó con Mudar!']);
});
