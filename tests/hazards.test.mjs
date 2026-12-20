import test from 'node:test';
import assert from 'node:assert/strict';
import { createHazards, addHazard, clearHazards, entryHazards } from '../src/battle/hazards.mjs';

const mon = (type = 'Normal', item) => ({
    name: 'Pokémon', type, item, hp: 160, maxHP: 160, stages: { spe: 0 }, status: null
});

test('las hazards respetan sus capas y se limpian por lado', () => {
    const h = createHazards();
    for (const [kind, max] of Object.entries({ rocks: 1, spikes: 3, toxic: 2, web: 1 })) {
        for (let i = 0; i < max; i++) assert.equal(addHazard(h, 'player', kind), true);
        assert.equal(addHazard(h, 'player', kind), false);
    }
    addHazard(h, 'enemy', 'rocks');
    assert.equal(clearHazards(h, 'player'), true);
    assert.deepEqual(h.player, {});
    assert.equal(h.enemy.rocks, 1);
    assert.equal(clearHazards(h), true);
    assert.equal(clearHazards(h), false);
});

test('rocas escalan por tipo y las púas afectan solo al suelo', () => {
    const h = createHazards();
    addHazard(h, 'player', 'rocks');
    for (let i = 0; i < 3; i++) addHazard(h, 'player', 'spikes');
    const flying = mon('Fuego / Volador');
    entryHazards(h, 'player', flying);
    assert.equal(flying.hp, 80);
    const normal = mon();
    entryHazards(h, 'player', normal);
    assert.equal(normal.hp, 100);
});

test('púas tóxicas, absorción, red y botas gruesas', () => {
    const h = createHazards();
    addHazard(h, 'player', 'toxic');
    addHazard(h, 'player', 'toxic');
    addHazard(h, 'player', 'web');
    const normal = mon();
    entryHazards(h, 'player', normal);
    assert.equal(normal.status, 'toxico');
    assert.equal(normal.stages.spe, -1);
    const boots = mon('Normal', 'botasGruesas');
    entryHazards(h, 'player', boots);
    assert.equal(boots.status, null);
    assert.equal(boots.stages.spe, 0);
    entryHazards(h, 'player', mon('Veneno'));
    assert.equal(h.player.toxic, undefined);
});
