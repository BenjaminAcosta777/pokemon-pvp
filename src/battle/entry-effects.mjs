function ballHalf(g, x, y, radius, upper, alpha) {
    const start = upper ? Math.PI : 0, end = upper ? Math.PI * 2 : Math.PI;
    g.fillStyle(upper ? 0xe34c43 : 0xe9f2f4, alpha)
        .beginPath().arc(x, y, radius, start, end).closePath().fillPath();
    g.lineStyle(2, 0x263344, alpha)
        .beginPath().arc(x, y, radius, start, end).closePath().strokePath();
}

export const entryEffects = {
    playFaintReturn(sprite, position, side, delay = 0) {
        if (!sprite?.active || sprite.faintReturnPlaying || !this.motionEnabled()) return;
        sprite.faintReturnPlaying = true;
        const [x, y] = position, sx = sprite.scaleX, sy = sprite.scaleY, originalX = sprite.x;
        const direction = side === 'player' ? -1 : 1;
        const bx = Math.max(24, Math.min(976, x + direction * 125)), by = y + 28;
        const g = this.addElement(this.add.graphics()).setDepth(1000), clock = { p: 0 };
        let sounded = false;
        this.tweens.add({
            targets: clock, p: 1, delay, duration: 900, ease: 'Linear',
            onStart: () => {
                if (sprite.active) sprite.setTint(0xff665e);
            },
            onUpdate: () => {
                if (!g.active || !sprite.active) return;
                const p = clock.p, q = Math.min(1, Math.max(0, (p - .18) / .62));
                const ease = q * q * (3 - 2 * q);
                sprite.setAlpha(1 - ease).setScale(sx * (1 - .92 * ease), sy * (1 - .92 * ease));
                sprite.x = originalX + (bx - originalX) * ease;
                g.clear();
                if (p < .18) {
                    g.fillStyle(0xff4c48, p * 1.4).fillEllipse(x, y, 88, 72);
                    return;
                }
                if (q < 1) {
                    const tx = x + (bx - x) * ease, ty = y + (by - y) * ease;
                    g.lineStyle(8, 0xff4941, .35).lineBetween(tx, ty, bx, by);
                    g.lineStyle(3, 0xffd5c7, .9).lineBetween(tx, ty, bx, by);
                    for (let i = 0; i < 5; i++) {
                        const t = (q * 2 + i / 5) % 1;
                        g.fillStyle(0xff8174, 1 - t).fillCircle(tx + (bx - tx) * t, ty + (by - ty) * t + Math.sin(i * 2) * 5, 3);
                    }
                }
                ballHalf(g, bx, by, 12, true, 1);
                ballHalf(g, bx, by, 12, false, 1);
                g.lineStyle(3, 0x263344, 1).lineBetween(bx - 12, by, bx + 12, by);
                g.fillStyle(0xffd3c5, 1).fillCircle(bx, by, 4);
                if (q >= 1 && !sounded) { sounded = true; this.gameAudio?.effect('faintReturn'); }
            },
            onComplete: () => {
                if (sprite.active) sprite.setAlpha(0);
                if (g.active) g.destroy();
            }
        });
    },

    playPokeballEntry(sprite, position, side, delay = 0) {
        if (!sprite?.active || !this.motionEnabled()) return;
        const [x, y] = position, scaleX = sprite.scaleX, scaleY = sprite.scaleY;
        const direction = side === 'player' ? 1 : -1;
        const startX = Math.max(24, Math.min(976, x - direction * 155));
        const startY = y + 40, openY = y - 14;
        sprite.setAlpha(0).setScale(scaleX * .15, scaleY * .15);
        const g = this.addElement(this.add.graphics()).setDepth(1000);
        const clock = { p: 0 };
        let opened = false;
        this.tweens.add({
            targets: clock, p: 1, delay, duration: 1100, ease: 'Linear',
            onStart: () => { if (g.active) this.gameAudio?.effect('ballThrow'); },
            onUpdate: () => {
                if (!g.active || !sprite.active) return;
                const p = clock.p;
                g.clear();
                if (p < .47) {
                    const t = p / .47, bx = startX + (x - startX) * t;
                    const by = startY + (openY - startY) * t - Math.sin(t * Math.PI) * 72;
                    g.fillStyle(0x7edcff, .2).fillCircle(bx, by, 17);
                    ballHalf(g, bx, by, 12, true, 1);
                    ballHalf(g, bx, by, 12, false, 1);
                    g.lineStyle(3, 0x263344, 1).lineBetween(bx - 12, by, bx + 12, by);
                    g.fillStyle(0xeafaff, 1).fillCircle(bx, by, 4);
                    g.lineStyle(2, 0x263344, 1).strokeCircle(bx, by, 4);
                    return;
                }
                if (!opened) { opened = true; this.gameAudio?.effect('ballOpen'); }
                const q = (p - .47) / .53;
                const flash = Math.max(0, 1 - q * 1.55);
                if (q < .52) {
                    const a = Math.max(0, 1 - q / .52), split = Math.min(1, q * 6);
                    ballHalf(g, x - split * 9, openY - split * 13, 12, true, a);
                    ballHalf(g, x + split * 7, openY + split * 9, 12, false, a);
                }
                if (flash > 0) {
                    g.fillStyle(0x5bcfff, flash * .26).fillEllipse(x, y, 100 + q * 65, 85 + q * 50);
                    g.fillStyle(0xc6f5ff, flash * .65).fillCircle(x, openY, 12 + Math.sin(q * Math.PI) * 25);
                    for (let i = 0; i < 12; i++) {
                        const a = i * Math.PI / 6 + q, r = 20 + q * 70;
                        const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r * .8;
                        g.lineStyle(2, 0xb7efff, flash).lineBetween(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .4, xx, yy);
                        g.fillStyle(0xffffff, flash).fillCircle(xx, yy, 2.5);
                    }
                }
                const reveal = Math.min(1, Math.max(0, (q - .12) / .62));
                const eased = 1 - (1 - reveal) ** 3;
                sprite.setAlpha(eased).setScale(scaleX * (.15 + .85 * eased), scaleY * (.15 + .85 * eased));
            },
            onComplete: () => {
                if (sprite.active) sprite.setAlpha(1).setScale(scaleX, scaleY);
                if (g.active) g.destroy();
            }
        });
    }
};
