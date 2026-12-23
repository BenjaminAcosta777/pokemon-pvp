import { SIGNATURE_ATTACKS } from './signature-effects.mjs';

export const ATTACK_STYLES = {
    Normal: [0xd8d5c7, 0xffffff, 'impact'], Lucha: [0xf39a62, 0xffe1ac, 'impact'],
    Fuego: [0xff542b, 0xffce52, 'flame'], Agua: [0x318eea, 0x9deaff, 'wave'],
    'Eléctrico': [0xffd72f, 0xffffaf, 'bolt'], 'Psíquico': [0xb469f5, 0xe7c4ff, 'ring'],
    Planta: [0x53c765, 0xc6f18b, 'leaf'], Hielo: [0x83dfff, 0xe4faff, 'shard'],
    Veneno: [0xa250c5, 0xe5a4ff, 'bubble'], Tierra: [0xaf7846, 0xe8bd79, 'rock'],
    Roca: [0x99806a, 0xe2c8a2, 'rock'], Volador: [0x85b8e7, 0xe1f3ff, 'wave'],
    Bicho: [0x93bb3c, 0xd8ef80, 'leaf'], Fantasma: [0x7155b4, 0xc2aaff, 'ring'],
    Siniestro: [0x594d65, 0xb5a0c5, 'bubble'], Acero: [0x83a9bc, 0xe3f7ff, 'shard'],
    Hada: [0xf58fc8, 0xffd2ed, 'spark'], Dragón: [0x5b72ef, 0xbec8ff, 'flame']
};
export const attackStyle = type => ATTACK_STYLES[type] ?? ATTACK_STYLES.Normal;
const groundMoves = new Set(['terremoto', 'excavar']);
const rangedPhysical = new Set(['rocaAfilada', 'avalancha', 'shurikenAgua', 'acuaJet', 'balonIgneo', 'trucoFloral', 'tajoAereo', 'bombaIman']);
export function attackMotion(move) {
    if (move?.categoria !== 'fisico') return 'projectile';
    if (groundMoves.has(move.key)) return 'ground';
    if (rangedPhysical.has(move.key)) return 'projectile';
    const name = (move.key ?? '').toLowerCase();
    if (/tajo|garra|hoja|tijera|filo|corte|cuchillada|desarme|puntada/.test(name)) return 'slash';
    if (/mordisco|colmillo|triturar/.test(name)) return 'bite';
    if (/giro|taladradora/.test(name)) return 'spin';
    return 'strike';
}
export const impactDelay = move => SIGNATURE_ATTACKS[move?.key] ??
    (['strike', 'slash', 'bite', 'spin'].includes(attackMotion(move)) ? 250 : 430);

function slashArc(g, x, y, radius, angle, color, alpha) {
    g.lineStyle(4, color, alpha).beginPath();
    for (let i = 0; i <= 12; i++) {
        const a = angle - .9 + i * 1.8 / 12;
        const xx = x + Math.cos(a)*radius, yy = y + Math.sin(a)*radius;
        if (i === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
    }
    g.strokePath();
}

function diamond(g, x, y, r, color, alpha) {
    g.fillStyle(color, alpha).fillTriangle(x, y-r, x-r*.65, y, x, y+r)
        .fillTriangle(x, y-r, x+r*.65, y, x, y+r);
}
function shape(g, kind, x, y, r, color, bright, alpha, phase) {
    if (kind === 'bolt') {
        g.lineStyle(Math.max(2, r*.3), bright, alpha).lineBetween(x-r, y-r, x+1, y);
        g.lineBetween(x+1, y, x-r*.4, y).lineBetween(x-r*.4, y, x+r, y+r);
    } else if (kind === 'ring' || kind === 'wave') {
        g.lineStyle(3, color, alpha).strokeEllipse(x, y, r*2.5, r*1.5);
        g.lineStyle(2, bright, alpha).strokeEllipse(x, y, r*1.5, r*.8);
    } else if (kind === 'leaf') {
        g.fillStyle(color, alpha).fillEllipse(x, y, r*1.8, r*.8);
        g.lineStyle(1.5, bright, alpha).lineBetween(x-r*.7, y, x+r*.7, y);
    } else if (kind === 'flame') {
        g.fillStyle(color, alpha).fillTriangle(x-r, y+r*.5, x+r, y+r*.5, x+Math.sin(phase)*r*.5, y-r*1.5);
        g.fillStyle(bright, alpha).fillCircle(x, y+r*.2, r*.45);
    } else if (['shard', 'spark'].includes(kind)) diamond(g, x, y, r, bright, alpha);
    else if (kind === 'rock') {
        g.fillStyle(color, alpha).fillTriangle(x-r, y+r, x-r*.4, y-r, x+r, y+r*.5);
        g.fillStyle(bright, alpha*.7).fillTriangle(x-r*.4, y-r, x+r*.2, y-r*.4, x+r, y+r*.5);
    } else if (kind === 'bubble') {
        g.fillStyle(color, alpha).fillCircle(x, y, r);
        g.lineStyle(2, bright, alpha).strokeCircle(x, y, r*.7);
    } else {
        g.lineStyle(3, bright, alpha).lineBetween(x-r, y-r, x+r, y+r);
        g.lineBetween(x-r, y+r, x+r, y-r);
    }
}

export const attackEffects = {
    playCriticalEffect(x, y) {
        if (!this.motionEnabled()) return;
        this.cameras.main.shake(130, .0025);
        const g = this.addElement(this.add.graphics()).setDepth(920), clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: 540, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, alpha = (1 - p) ** 1.5, radius = 15 + p * 75;
            if (p < .23) {
                g.fillStyle(0xfff2c2, (.23 - p) * 2.4).fillCircle(x, y, 32 + p * 70);
            }
            g.lineStyle(5, 0xffb644, alpha).strokeCircle(x, y, radius);
            g.lineStyle(2, 0xfff6c7, alpha).strokeCircle(x, y, radius * .78);
            for (let i = 0; i < 14; i++) {
                const a = i * Math.PI * 2 / 14 + .12;
                const inner = radius * .82, outer = radius + 13 * alpha;
                const cx = x + Math.cos(a) * inner, cy = y + Math.sin(a) * inner;
                const dx = Math.sin(a) * 4 * alpha, dy = -Math.cos(a) * 4 * alpha;
                g.fillStyle(i % 2 ? 0xffa335 : 0xfff5b7, alpha)
                    .fillTriangle(cx - dx, cy - dy, cx + dx, cy + dy, x + Math.cos(a) * outer, y + Math.sin(a) * outer);
            }
            g.lineStyle(3, 0xfff9dc, alpha).lineBetween(x - radius * .75, y + radius * .65, x + radius * .75, y - radius * .65);
        }, onComplete: () => { if (g.active) g.destroy(); } });
    },

    playAttackEffect(attacker, move, layout = null) {
        if (!this.motionEnabled()) return;
        if (this.playSignatureAttack?.(attacker, move, layout)) return;
        const type = move.tipo, motion = attackMotion(move);
        const fromPlayer = layout?.fromPlayer ?? attacker === this.playerPokemon;
        const source = layout?.source ?? (fromPlayer ? [290, 330] : [720, 205]);
        const target = layout?.target ?? (fromPlayer ? [720, 205] : [290, 330]);
        const [color, bright, kind] = attackStyle(type);
        const g = this.addElement(this.add.graphics()).setDepth(900);
        const clock = { progress: 0 };
        const paint = () => {
            if (!g.active) return;
            g.clear();
            const p = clock.progress;
            if (motion !== 'projectile') {
                if (motion === 'ground') {
                    const groundY = layout ? target[1] + 65 : fromPlayer ? 275 : 419;
                    g.lineStyle(3, color, 1-p).strokeEllipse(target[0], groundY, 30+p*115, 8+p*22);
                    for (let i = 0; i < 6; i++) {
                        const xx = target[0] - 45 + i*18;
                        const yy = groundY - Math.sin(p*Math.PI)*(12+(i%3)*9);
                        shape(g, 'rock', xx, yy, 5, color, bright, 1-p, p);
                    }
                } else {
                    const direction = fromPlayer ? 1 : -1;
                    const x = source[0] + direction * p * 35;
                    if (motion === 'slash' || motion === 'spin') {
                        slashArc(g, x, source[1], 24+p*16, p*3 + (fromPlayer ? 0 : Math.PI), bright, 1-p);
                    } else {
                        for (let i = 0; i < 3; i++) {
                            const yy = source[1] - 14 + i*14;
                            g.lineStyle(2, bright, (1-p)*.8).lineBetween(x-direction*28, yy, x, yy);
                        }
                    }
                }
                return;
            }
            if (p < .22) {
                const flash = 1 - p / .22;
                g.fillStyle(bright, flash * .9).fillCircle(source[0], source[1], 10 + p * 46);
                g.lineStyle(3, color, flash).strokeCircle(source[0], source[1], 14 + p * 60);
                for (let i = 0; i < 6; i++) {
                    const a = i * Math.PI / 3 + p * 2;
                    g.lineStyle(2.4, bright, flash)
                        .lineBetween(source[0] + Math.cos(a) * 8, source[1] + Math.sin(a) * 8,
                            source[0] + Math.cos(a) * (22 + p * 52), source[1] + Math.sin(a) * (22 + p * 52));
                }
            }
            for (let i = 0; i < 9; i++) {
                const t = Math.max(0, Math.min(1, (p - i*.035) / .68));
                if (t <= 0 || t >= 1) continue;
                const x = source[0] + (target[0]-source[0])*t;
                const y = source[1] + (target[1]-source[1])*t + Math.sin(t*Math.PI*2+i)* (7+i*2);
                shape(g, kind, x, y, 12-i*.7, color, bright, .9, p*14+i);
            }
        };
        this.tweens.add({ targets: clock, progress: 1, duration: motion === 'projectile' || motion === 'ground' ? 650 : 300, ease: 'Linear',
            onUpdate: paint, onComplete: () => { if (g.active) g.destroy(); } });
    },
    playImpactEffect(defender, type, critical, effective, move, layout = null) {
        if (!this.motionEnabled()) return;
        const [x, y] = layout?.position ?? (defender === this.playerPokemon ? [290, 330] : [720, 205]);
        if (critical) this.playCriticalEffect(x, y);
        const [color, bright] = attackStyle(type);
        const motion = attackMotion(move);
        const power = move?.poder || 0;
        const strong = power >= 95;
        const signature = (this.isSignatureAttackMove?.(move)) || strong;
        if (strong && !critical) this.cameras.main.shake(90, .0015);
        const sprite = layout?.sprite ?? (defender === this.playerPokemon ? this.battlePlayerSprite : this.battleEnemySprite);
        if ((motion !== 'projectile' || strong) && sprite?.active) {
            const startX = sprite.x;
            const knock = critical ? 17 : strong ? 14 : effective ? 12 : 8;
            this.tweens.add({ targets: sprite, x: startX + ((layout?.side === 'player' || (!layout && defender === this.playerPokemon)) ? -knock : knock),
                duration: critical ? 75 : 95, yoyo: true, repeat: critical || strong ? 2 : 1, ease: 'Sine.InOut',
                onComplete: () => { if (sprite.active) sprite.x = startX; } });
        }
        const g = this.addElement(this.add.graphics()).setDepth(901);
        const clock = { progress: 0 };
        this.tweens.add({ targets: clock, progress: 1, duration: strong ? 520 : 420, ease: 'Cubic.Out',
            onUpdate: () => {
                if (!g.active) return;
                g.clear();
                const p = clock.progress, alpha = 1-p, radius = 10 + p*(critical ? 78 : strong ? 62 : 45);
                if (motion === 'slash') {
                    slashArc(g, x, y, radius, -.7, bright, alpha);
                    slashArc(g, x, y, radius*.8, 2.4, color, alpha);
                } else if (motion === 'bite') {
                    g.fillStyle(bright, alpha).fillTriangle(x-radius, y-radius, x+radius, y-radius, x, y-3);
                    g.fillTriangle(x-radius, y+radius, x+radius, y+radius, x, y+3);
                } else if (motion === 'spin') {
                    slashArc(g, x, y, radius, p*5, bright, alpha);
                    slashArc(g, x, y, radius*.8, p*5+Math.PI, color, alpha);
                } else if (motion === 'strike') {
                    g.lineStyle(3, bright, alpha).lineBetween(x-radius, y, x+radius, y);
                    g.lineBetween(x, y-radius, x, y+radius);
                } else g.lineStyle(3, bright, alpha).strokeCircle(x, y, radius);
                if (strong) g.lineStyle(2, bright, alpha * .7).strokeCircle(x, y, radius * 0.55);
                const count = effective || critical || strong ? 14 : 7;
                for (let i = 0; i < count; i++) {
                    const a = i*Math.PI*2/count;
                    diamond(g, x+Math.cos(a)*radius, y+Math.sin(a)*radius, (strong ? 6 : 5)*(1-p)+1, i%2 ? color : bright, alpha);
                }
            }, onComplete: () => { if (g.active) g.destroy(); } });
    }
};
