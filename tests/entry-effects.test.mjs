import test from 'node:test';
import assert from 'node:assert/strict';
import { entryEffects } from '../src/battle/entry-effects.mjs';

test('la entrada revela el sprite y reproduce los dos sonidos', () => {
    const sounds = [];
    const sprite = { active: true, scaleX: 2, scaleY: 2, alpha: 1,
        setAlpha(a) { this.alpha = a; return this; },
        setScale(x, y) { this.scaleX = x; this.scaleY = y; return this; } };
    const graphics = { active: true, destroy() { this.active = false; } };
    for (const method of ['setDepth', 'clear', 'fillStyle', 'fillCircle', 'beginPath', 'arc',
        'closePath', 'fillPath', 'lineStyle', 'strokePath', 'lineBetween', 'strokeCircle', 'fillEllipse'])
        graphics[method] = () => graphics;
    let tween;
    const scene = { ...entryEffects, motionEnabled: () => true, add: { graphics: () => graphics },
        addElement: value => value, gameAudio: { effect: name => sounds.push(name) },
        tweens: { add: value => { tween = value; } } };
    scene.playPokeballEntry(sprite, [290, 330], 'player');
    assert.equal(sprite.alpha, 0);
    tween.onStart();
    tween.targets.p = .6;
    tween.onUpdate();
    assert.deepEqual(sounds, ['ballThrow', 'ballOpen']);
    tween.onComplete();
    assert.equal(sprite.alpha, 1);
    assert.equal(sprite.scaleX, 2);
    assert.equal(graphics.active, false);
});

test('el movimiento reducido conserva el sprite visible', () => {
    const sprite = { active: true, alpha: 1 };
    entryEffects.playPokeballEntry.call({ motionEnabled: () => false }, sprite, [0, 0], 'player');
    assert.equal(sprite.alpha, 1);
});
