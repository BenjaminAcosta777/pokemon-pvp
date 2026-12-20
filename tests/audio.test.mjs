import test from 'node:test';
import assert from 'node:assert/strict';
import { GameAudio, readAudioSettings, writeAudioSettings, moveSound } from '../src/audio.mjs';

test('los ajustes de sonido se guardan y limitan', () => {
    const data = new Map();
    const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
    assert.equal(readAudioSettings(storage).music, .3);
    writeAudioSettings({ music: 2, effects: -1, muted: true }, storage);
    assert.deepEqual(readAudioSettings(storage), { music: 1, effects: 0, muted: true });
});

test('los ataques eligen efectos por tipo y el modo se conserva', () => {
    const audio = new GameAudio();
    assert.equal(moveSound('Eléctrico'), 'electric');
    assert.equal(moveSound('Fuego'), 'fire');
    assert.equal(moveSound('Normal'), 'normal');
    audio.setMode('battle');
    audio.setMode('desconocido');
    assert.equal(audio.mode, 'battle');
    audio.effect('click');
    audio.dispose();
});
