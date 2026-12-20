export const SIGNATURE_ATTACKS = {
    lanzallamas: 550, hidrobomba: 600, rayo: 480, bolaSombra: 600,
    garraDragon: 280, garraDragon2: 280, terremoto: 500
};
export const SIGNATURE_BOOSTS = new Set(['danzaEspada', 'danzaDragon', 'pazMental', 'agilidad']);

function line(g, points, color, width, alpha) {
    g.lineStyle(width, color, alpha).beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.strokePath();
}
function orb(g, x, y, r, color, bright, alpha) {
    g.fillStyle(color, alpha*.65).fillCircle(x, y, r);
    g.lineStyle(2, bright, alpha).strokeCircle(x, y, r*.8);
    g.fillStyle(bright, alpha*.85).fillCircle(x-r*.22, y-r*.25, r*.23);
}

export const signatureEffects = {
    playSignatureAttack(attacker, move, layout = null) {
        const duration = SIGNATURE_ATTACKS[move.key];
        if (!duration || !this.motionEnabled()) return false;
        const player = attacker === this.playerPokemon;
        const [sx, sy] = layout?.source ?? (player ? [290, 330] : [720, 205]);
        const [tx, ty] = layout?.target ?? (player ? [720, 205] : [290, 330]);
        const g = this.addElement(this.add.graphics()).setDepth(900);
        const clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: duration + 100, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, t = Math.min(1, p*1.2), alpha = Math.min(1, (1-p)*5);
            const x = sx+(tx-sx)*t, y = sy+(ty-sy)*t;
            if (move.key === 'lanzallamas') {
                for (let i = 0; i < 15; i++) {
                    const q = Math.max(0, t-i*.022);
                    const xx = sx+(tx-sx)*q, yy = sy+(ty-sy)*q + Math.sin(p*18+i*1.7)*(5+i*.9);
                    g.fillStyle(i%2 ? 0xff682e : 0xffb938, alpha*.8)
                        .fillTriangle(xx-7, yy+6, xx+8, yy+6, xx+Math.sin(i+p*12)*7, yy-13);
                    g.fillStyle(0xffe58a, alpha*.8).fillCircle(xx, yy, 3);
                }
            } else if (move.key === 'hidrobomba') {
                for (let i = 0; i < 3; i++) {
                    const q = Math.max(0, t-i*.045);
                    g.lineStyle(3-i*.6, i%2 ? 0x8eeaff : 0x3699ef, alpha)
                        .strokeEllipse(sx+(tx-sx)*q, sy+(ty-sy)*q, 38-i*7, 22-i*4);
                }
                orb(g, x, y, 17*Math.min(1, p*6), 0x248de2, 0xb5f2ff, alpha);
            } else if (move.key === 'rayo') {
                const points = [[sx, sy]];
                for (let i = 1; i < 10; i++) {
                    const q = t*i/10;
                    points.push([sx+(tx-sx)*q, sy+(ty-sy)*q + Math.sin(i*4+p*30)*17]);
                }
                points.push([x, y]);
                line(g, points, 0xffc928, 7, alpha*.7);
                line(g, points, 0xfff7b4, 2, alpha);
            } else if (move.key === 'bolaSombra') {
                orb(g, x, y, 19*Math.min(1, p*5), 0x493080, 0xba91ff, alpha);
                for (let i = 0; i < 4; i++) {
                    const a = p*15+i*Math.PI/2;
                    g.lineStyle(2, 0xa782ef, alpha).strokeCircle(x+Math.cos(a)*23, y+Math.sin(a)*13, 5);
                }
            } else if (move.key.startsWith('garraDragon')) {
                for (let i = 0; i < 3; i++) {
                    const xx = sx+(player ? 1 : -1)*p*45 + (i-1)*11;
                    line(g, [[xx-12, sy-20+i*3], [xx+5, sy-5], [xx+17, sy+16]], 0xa7a2ff, 4, alpha);
                }
            } else if (move.key === 'terremoto') {
                const floor = player ? 275 : 419;
                for (let i = 0; i < 3; i++) {
                    const q = Math.max(0, p-i*.13);
                    g.lineStyle(3, 0xe2b783, alpha).strokeEllipse(tx, floor, 20+q*150, 6+q*28);
                }
                for (let i = 0; i < 9; i++) {
                    const xx = tx-60+i*15, yy = floor-Math.sin(p*Math.PI)*(12+i%3*8);
                    g.fillStyle(0x98704e, alpha).fillTriangle(xx-5, yy+4, xx+5, yy+4, xx, yy-8);
                }
            }
        }, onComplete: () => { if (g.active) g.destroy(); } });
        return true;
    },
    playBoostEffect(pokemon, move, position = null, force = false) {
        if ((!force && !SIGNATURE_BOOSTS.has(move.key)) || !this.motionEnabled()) return;
        const [x, y] = position ?? (pokemon === this.playerPokemon ? [290, 330] : [720, 205]);
        const g = this.addElement(this.add.graphics()).setDepth(905), clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: 850, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, alpha = Math.min(1, (1-p)*4);
            const color = move.key === 'danzaEspada' ? 0xe7d29a : move.key === 'danzaDragon' ? 0x8876ff : 0xc78cff;
            if (move.key === 'danzaEspada') {
                for (let i = 0; i < 4; i++) {
                    const a = p*5+i*Math.PI/2, xx = x+Math.cos(a)*43, yy = y+Math.sin(a)*22-p*20;
                    g.fillStyle(color, alpha).fillTriangle(xx-4, yy+10, xx+4, yy+10, xx, yy-17);
                    g.lineStyle(2, 0xffffff, alpha).lineBetween(xx-7, yy+7, xx+7, yy+7);
                }
            } else if (move.key === 'agilidad') {
                for (let i = 0; i < 9; i++) {
                    const yy = y-28+i*7;
                    g.lineStyle(2, color, alpha).lineBetween(x-45+p*20, yy, x-15+p*20, yy);
                }
            } else {
                for (let i = 0; i < 3; i++) {
                    const q = (p+i/3)%1;
                    g.lineStyle(3, color, alpha).strokeEllipse(x, y+35-q*75, 65-q*24, 19);
                }
                if (move.key === 'danzaDragon') for (let i = 0; i < 7; i++) {
                    const xx = x+Math.sin(p*12+i)*32, yy = y+30-i*10;
                    g.fillStyle(0xb4a5ff, alpha).fillCircle(xx, yy, 3);
                }
            }
        }, onComplete: () => { if (g.active) g.destroy(); } });
    }
};
