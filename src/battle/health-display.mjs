export function healthPercent(hp, maxHP) {
    if (!(maxHP > 0) || hp <= 0) return 0;
    if (hp >= maxHP) return 100;
    return Math.max(1, Math.floor(hp * 100 / maxHP));
}

export function healthLabel(hp, maxHP, { exact = true } = {}) {
    const current = Math.max(0, Math.min(maxHP, Math.round(hp)));
    const percent = healthPercent(current, maxHP) + '%';
    return exact ? percent + ' · ' + current + '/' + maxHP + ' PS' : percent;
}

export function animateHealth(scene, bar, label, pokemon, width, height, fromRatio = bar.healthRatio, options = {}) {
    const target = Math.max(0, Math.min(1, pokemon.hp / pokemon.maxHP));
    if (bar.healthClock) scene.tweens.killTweensOf(bar.healthClock);
    const paint = ratio => {
        if (!bar.active) return;
        bar.healthRatio = ratio;
        bar.setSize(width * ratio, height);
        bar.setFillStyle(ratio > .5 ? 0x58d66d : ratio > .2 ? 0xf0ce45 : 0xe65b51);
        if (label?.active) label.setText(healthLabel(ratio * pokemon.maxHP, pokemon.maxHP, options));
    };
    if (!scene.motionEnabled() || fromRatio == null || Math.abs(fromRatio - target) < .001) {
        paint(target); return;
    }
    const clock = bar.healthClock = { ratio: fromRatio };
    paint(fromRatio);
    scene.tweens.add({ targets: clock, ratio: target, duration: 600, ease: 'Sine.InOut',
        onUpdate: () => paint(clock.ratio), onComplete: () => paint(target) });
}
