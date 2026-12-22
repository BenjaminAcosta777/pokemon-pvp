import test from 'node:test';
import assert from 'node:assert/strict';
import { OnlineBattle, battlePokemonFromTeamData, validateTeamData } from '../server/battle-session.mjs';

const team = (name, move) => [{ name, moveset: [move] }];
const placajeTeam = name => team(name, 'placaje');

test('el equipo online valida especies, tamaños y repetidos', () => {
    assert.equal(validateTeamData(placajeTeam('Pikachu')), null);
    assert.match(validateTeamData([]), /entre 1 y 6/);
    assert.match(validateTeamData([placajeTeam('Pikachu')[0], placajeTeam('Pikachu')[0]]), /repetir/);
    assert.match(validateTeamData(team('NoExiste', 'placaje')), /desconocida/);
});

test('un Pokémon de equipo conserva build, nivel y solo movimientos legales', () => {
    const pokemon = battlePokemonFromTeamData({
        name: 'Pikachu', moveset: ['placaje', 'trampaRocas', 'ataqueRapido'],
        build: { ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
            evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
            nature: 'Fuerte', ability: 'Electricidad estática', item: 'restos', level: 50 }
    });
    assert.equal(pokemon.item, 'restos');
    assert.deepEqual(pokemon.moveset, ['placaje', 'ataqueRapido']);
    assert.equal(pokemon.hp, pokemon.maxHP);
    assert.equal(pokemon.pp.placaje, 35);
});

test('ambos jugadores eligen a la vez y el turno se resuelve en el servidor', () => {
    const battle = new OnlineBattle(placajeTeam('Pikachu'), team('Bulbasaur', 'latigazo'), 42);
    assert.equal(battle.snapshotFor('player').you.active.name, 'Pikachu');
    assert.equal(battle.snapshotFor('enemy').foe.active.hp, undefined);
    assert.equal(battle.submitAction('player', { type: 'move', key: 'placaje' }), null);
    assert.equal(battle.snapshotFor('player').waitingFor.includes('player'), false);
    assert.equal(battle.submitAction('enemy', { type: 'move', key: 'latigazo' }), null);
    const afterPlayer = battle.snapshotFor('player');
    const afterEnemy = battle.snapshotFor('enemy');
    assert.ok(afterPlayer.you.active.hp < afterPlayer.you.active.maxHP);
    assert.ok(afterEnemy.you.active.hp < afterEnemy.you.active.maxHP);
    assert.equal(afterPlayer.turn, 2);
    assert.ok(afterPlayer.messages.some(m => m.includes('usó Placaje')));
    assert.equal(afterPlayer.foe.active.hp, undefined);
});

test('cambiar antes de atacar y el reemplazo forzado tras debilitarse', () => {
    const battle = new OnlineBattle(
        [{ name: 'Pikachu', moveset: ['placaje'] }, { name: 'Bulbasaur', moveset: ['latigazo'] }],
        [{ name: 'Charmander', moveset: ['mordiscoFuego'] }], 7);
    battle.submitAction('player', { type: 'switch', index: 1 });
    battle.submitAction('enemy', { type: 'move', key: 'mordiscoFuego' });
    assert.equal(battle.snapshotFor('player').you.active.name, 'Bulbasaur');

    for (let i = 0; i < 40 && battle.phase === 'action'; i++) {
        battle.submitAction('player', { type: 'move', key: battle.activeMon('player').moveset[0] });
        battle.submitAction('enemy', { type: 'move', key: battle.activeMon('enemy').moveset[0] });
    }
    if (battle.phase === 'switch') {
        assert.ok(battle.snapshotFor('enemy').mustSwitch || battle.snapshotFor('player').mustSwitch);
        assert.match(battle.submitAction(battle.forcedSwitch[0], { type: 'move', key: 'placaje' }), /reemplazo/);
    } else {
        assert.equal(battle.phase, 'ended');
    }
});

test('la batalla termina cuando un equipo se queda sin Pokémon', () => {
    const battle = new OnlineBattle(placajeTeam('Pikachu'), placajeTeam('Caterpie'), 99);
    let guard = 0;
    while (battle.phase !== 'ended' && guard++ < 100) {
        const player = battle.snapshotFor('player');
        const enemy = battle.snapshotFor('enemy');
        if (player.mustSwitch) battle.submitAction('player', { type: 'switch', index: 0 });
        if (enemy.mustSwitch) battle.submitAction('enemy', { type: 'switch', index: 0 });
        if (battle.phase !== 'action') continue;
        battle.submitAction('player', { type: 'move', key: battle.activeMon('player').moveset[0] });
        battle.submitAction('enemy', { type: 'move', key: battle.activeMon('enemy').moveset[0] });
    }
    assert.equal(battle.phase, 'ended');
    assert.ok(['player', 'enemy'].includes(battle.winner));
});
