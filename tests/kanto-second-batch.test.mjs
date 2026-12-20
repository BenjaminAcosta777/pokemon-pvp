import test from 'node:test';
import assert from 'node:assert/strict';
import { KANTO_EXTRA_MOVES } from '../src/data/kanto-extra-moves.mjs';
import { KANTO_SPECIES, KANTO_LEARNSETS } from '../src/data/kanto-species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { abilityStatus, blocksStatDrop } from '../src/data/abilities.mjs';
import { doubleTargetMode, createDoubles, doubleTargets } from '../src/battle/doubles.mjs';

test('la segunda tanda incorpora especies, ataques y habilidades compatibles', () => {
    assert.equal(Object.keys(KANTO_EXTRA_MOVES).length, 12);
    for (const name of ['Nidoqueen', 'Arbok', 'Golduck', 'Dodrio', 'Dewgong', 'Kingler',
        'Hitmonlee', 'Hitmonchan', 'Rhydon', 'Tangela', 'Kangaskhan', 'Seaking', 'Pinsir']) {
        assert.ok(KANTO_SPECIES.some(p => p.name === name));
        assert.ok(KANTO_LEARNSETS[name].every(key => MOVIMIENTOS[key]));
    }
    assert.equal(abilityStatus({ ability: 'Flexibilidad' }, 'paralisis'), false);
    assert.equal(blocksStatDrop({ ability: 'Corte Fuerte' }, 'atk'), true);
    assert.equal(blocksStatDrop({ ability: 'Corte Fuerte' }, 'def'), false);
    assert.equal(doubleTargetMode({ ...MOVIMIENTOS.ondaToxica, key: 'ondaToxica' }), 'adjacent');
    const state = createDoubles([{ hp: 100 }, { hp: 100 }], [{ hp: 100 }, { hp: 100 }]);
    assert.equal(doubleTargets(state, 'player', 0, { ...MOVIMIENTOS.ondaToxica, key: 'ondaToxica' }).length, 3);
});
