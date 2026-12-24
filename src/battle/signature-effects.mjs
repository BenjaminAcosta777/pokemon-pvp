import { POKEMON, APRENDIZAJE } from '../data/species.mjs';
import { attackStyle, attackMotion } from './attack-effects.mjs';

const LEARN_COUNT = (() => {
  const counts = {};
  for (const p of POKEMON) {
    for (const m of (APRENDIZAJE[p.name] || [])) counts[m] = (counts[m] || 0) + 1;
  }
  return counts;
})();

export function isExclusiveMove(key) {
  return (LEARN_COUNT[key] || 0) === 1;
}
export function isPowerMove(move) {
  return (move?.poder || 0) >= 95;
}
export function isSpecialAnimatedMove(move) {
  if (!move) return false;
  return isPowerMove(move) || isExclusiveMove(move.key) || !!move.efectoClima || !!move.campo || !!move.esZ;
}

export const SIGNATURE_ATTACKS = {
  lanzallamas: 550, hidrobomba: 600, rayo: 480, bolaSombra: 600,
  garraDragon: 280, terremoto: 500
};
export const SIGNATURE_BOOSTS = new Set(['danzaEspada', 'danzaDragon', 'pazMental', 'agilidad']);

function line(g, points, color, width, alpha) {
  g.lineStyle(width, color, alpha).beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokePath();
}
function orb(g, x, y, r, color, bright, alpha) {
  g.fillStyle(color, alpha * .65).fillCircle(x, y, r);
  g.lineStyle(2, bright, alpha).strokeCircle(x, y, r * .8);
  g.fillStyle(bright, alpha * .85).fillCircle(x - r * .22, y - r * .25, r * .23);
}
function burst(g, x, y, radius, color, bright, alpha, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = i * Math.PI * 2 / count;
    g.lineStyle(3, i % 2 ? bright : color, alpha)
      .lineBetween(x + Math.cos(a) * radius * .35, y + Math.sin(a) * radius * .35, x + Math.cos(a) * radius, y + Math.sin(a) * radius);
  }
}

export const signatureEffects = {
  isSignatureAttackMove(move) { return isSpecialAnimatedMove(move); },
  playSignatureAttack(attacker, move, layout = null) {
    if (!this.motionEnabled() || !move) return false;
    const player = attacker === this.playerPokemon;
    const [sx, sy] = layout?.source ?? (player ? [290, 330] : [720, 205]);
    const [tx, ty] = layout?.target ?? (player ? [720, 205] : [290, 330]);
    const special = isSpecialAnimatedMove(move);
    const named = SIGNATURE_ATTACKS[move.key];
    if (!named && !special) return false;

    const [color, bright, kind] = attackStyle(move.tipo);
    const duration = named || (isPowerMove(move) ? 760 : 620);
    const g = this.addElement(this.add.graphics()).setDepth(900);
    const clock = { p: 0 };
    this.tweens.add({ targets: clock, p: 1, duration: duration + 100, ease: 'Linear', onUpdate: () => {
      if (!g.active) return;
      g.clear();
      const p = clock.p, t = Math.min(1, p * 1.2), alpha = Math.min(1, (1 - p) * 5);
      const x = sx + (tx - sx) * t, y = sy + (ty - sy) * t;

      if (move.key === 'lanzallamas') {
        for (let i = 0; i < 18; i++) {
          const q = Math.max(0, t - i * .02);
          const xx = sx + (tx - sx) * q, yy = sy + (ty - sy) * q + Math.sin(p * 18 + i * 1.7) * (6 + i);
          g.fillStyle(i % 2 ? 0xff682e : 0xffb938, alpha * .85).fillTriangle(xx - 8, yy + 7, xx + 9, yy + 7, xx + Math.sin(i + p * 12) * 8, yy - 15);
          g.fillStyle(0xffe58a, alpha * .9).fillCircle(xx, yy, 3);
        }
        burst(g, tx, ty, 20 + p * 35, 0xff682e, 0xfff1a8, alpha * .7, 10);
      } else if (move.key === 'hidrobomba') {
        for (let i = 0; i < 4; i++) {
          const q = Math.max(0, t - i * .04);
          g.lineStyle(4 - i * .6, i % 2 ? 0x8eeaff : 0x3699ef, alpha).strokeEllipse(sx + (tx - sx) * q, sy + (ty - sy) * q, 42 - i * 7, 24 - i * 4);
        }
        orb(g, x, y, 20 * Math.min(1, p * 6), 0x248de2, 0xb5f2ff, alpha);
        burst(g, tx, ty, 20 + p * 30, 0x248de2, 0xb5f2ff, alpha * .6);
      } else if (move.key === 'rayo') {
        const points = [[sx, sy]];
        for (let i = 1; i < 12; i++) { const q = t * i / 12; points.push([sx + (tx - sx) * q, sy + (ty - sy) * q + Math.sin(i * 4 + p * 30) * 18]); }
        points.push([x, y]);
        line(g, points, 0xffc928, 8, alpha * .75);
        line(g, points, 0xfff7b4, 3, alpha);
        burst(g, tx, ty, 16 + p * 28, 0xffc928, 0xfff7b4, alpha * .7);
      } else if (move.key === 'bolaSombra') {
        orb(g, x, y, 22 * Math.min(1, p * 5), 0x493080, 0xba91ff, alpha);
        for (let i = 0; i < 5; i++) { const a = p * 15 + i * Math.PI * 2 / 5; g.lineStyle(2, 0xa782ef, alpha).strokeCircle(x + Math.cos(a) * 25, y + Math.sin(a) * 14, 5); }
        burst(g, tx, ty, 20 + p * 25, 0x493080, 0xba91ff, alpha * .5);
      } else if (move.key.startsWith('garraDragon')) {
        for (let i = 0; i < 4; i++) { const xx = sx + (player ? 1 : -1) * p * 50 + (i - 1.5) * 12; line(g, [[xx - 14, sy - 22 + i * 3], [xx + 5, sy - 5], [xx + 20, sy + 18]], i % 2 ? 0xa7a2ff : 0x6ce6ff, 4, alpha); }
      } else if (move.key === 'terremoto') {
        const floor = player ? 275 : 419;
        for (let i = 0; i < 4; i++) { const q = Math.max(0, p - i * .12); g.lineStyle(3, 0xe2b783, alpha).strokeEllipse(tx, floor, 20 + q * 170, 6 + q * 30); }
        for (let i = 0; i < 12; i++) { const xx = tx - 70 + i * 13; const yy = floor - Math.sin(p * Math.PI) * (14 + i % 3 * 9); g.fillStyle(i % 2 ? 0x98704e : 0xc9a06a, alpha).fillTriangle(xx - 6, yy + 5, xx + 6, yy + 5, xx, yy - 10); }
      } else if (isPowerMove(move) || isExclusiveMove(move.key)) {
        const motion = attackMotion(move);
        const contact = motion !== 'projectile';
        const pivot = move?.pivot && (move?.poder || 0) > 0;
        // aura at source
        g.fillStyle(bright, alpha * .25).fillCircle(sx, sy, 18 + Math.sin(p * 20) * 4);
        g.lineStyle(2, bright, alpha * .8).strokeCircle(sx, sy, 22 + Math.sin(p * 18) * 5);

        if (contact) {
          // Physical/contact: show power at target on impact, not a ranged beam.
          const impactP = Math.max(0, (p - 0.25) / 0.75);
          const flash = Math.sin(p * 18);
          g.lineStyle(3, bright, alpha * .6).strokeCircle(tx, ty, 26 + flash * 4);
          if (kind === 'flame') {
            for (let i = 0; i < 10; i++) { const a = i * Math.PI * 2 / 10; const r = 12 + impactP * 34; g.fillStyle(i % 2 ? color : bright, alpha * .8).fillCircle(tx + Math.cos(a) * r * .4, ty + Math.sin(a) * r * .4, 7 - i * .2); }
          } else if (kind === 'bolt') {
            for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.lineStyle(3, i%2?bright:color, alpha).lineBetween(tx + Math.cos(a) * 10, ty + Math.sin(a) * 10, tx + Math.cos(a) * (28 + impactP * 30), ty + Math.sin(a) * (28 + impactP * 30)); }
          } else if (kind === 'leaf') {
            for (let i = 0; i < 8; i++) { const a = i * Math.PI * 2 / 8; g.fillStyle(i % 2 ? color : bright, alpha * .85).fillEllipse(tx + Math.cos(a) * impactP * 24, ty + Math.sin(a) * impactP * 18, 16, 7); }
          } else if (kind === 'rock') {
            for (let i = 0; i < 6; i++) { const a = i * Math.PI * 2 / 6; const xx = tx + Math.cos(a) * impactP * 20; const yy = ty + Math.sin(a) * impactP * 16; g.fillStyle(i % 2 ? color : bright, alpha * .85).fillTriangle(xx - 8, yy + 8, xx + 8, yy + 8, xx, yy - 10); }
          } else {
            // slash/strike impact marks
            for (let i = 0; i < 3; i++) {
              const off = (i - 1) * 14;
              g.lineStyle(5 - i, bright, alpha * .9).lineBetween(tx - 28 + off, ty - 28 - off * .2, tx + 28 + off, ty + 28 - off * .2);
            }
          }
          if (pivot && p > 0.6) {
            // hint of quick retreat for hit-and-run moves
            const rp = (p - 0.6) / 0.4;
            const rx = tx + (sx - tx) * rp * 0.25;
            const ry = ty + (sy - ty) * rp * 0.25;
            g.lineStyle(2, bright, alpha * .5).strokeCircle(rx, ry, 10 + rp * 8);
          }
        } else {
          // Special/ranged powerful move: projectile/beam by type
          if (kind === 'bolt') {
            const points = [[sx, sy]];
            for (let i = 1; i < 10; i++) { const q = t * i / 10; points.push([sx + (tx - sx) * q, sy + (ty - sy) * q + Math.sin(i * 5 + p * 25) * 20]); }
            points.push([x, y]); line(g, points, color, 8, alpha * .7); line(g, points, bright, 3, alpha);
          } else if (kind === 'flame') {
            for (let i = 0; i < 16; i++) { const q = Math.max(0, t - i * .02); const xx = sx + (tx - sx) * q; const yy = sy + (ty - sy) * q + Math.sin(p * 15 + i) * 10; g.fillStyle(i % 2 ? color : bright, alpha * .8).fillCircle(xx, yy, 10 - i * .35); }
          } else if (kind === 'wave') {
            for (let i = 0; i < 4; i++) { const q = Math.max(0, t - i * .05); g.lineStyle(4 - i * .5, i % 2 ? color : bright, alpha).strokeEllipse(sx + (tx - sx) * q, sy + (ty - sy) * q, 44 - i * 7, 24 - i * 4); }
            orb(g, x, y, 18, color, bright, alpha);
          } else if (kind === 'ring') {
            orb(g, x, y, 22 * Math.min(1, p * 5), color, bright, alpha);
            for (let i = 0; i < 3; i++) { const q = Math.max(0, t - i * .08); g.lineStyle(3, bright, alpha * .8).strokeCircle(sx + (tx - sx) * q, sy + (ty - sy) * q, 18 - i * 3); }
          } else if (kind === 'leaf') {
            for (let i = 0; i < 10; i++) { const q = Math.max(0, t - i * .03); const xx = sx + (tx - sx) * q; const yy = sy + (ty - sy) * q + Math.sin(p * 10 + i * 1.4) * 18; g.fillStyle(i % 2 ? color : bright, alpha * .85).fillEllipse(xx, yy, 18, 8); }
          } else if (kind === 'rock') {
            for (let i = 0; i < 8; i++) { const q = Math.max(0, t - i * .035); const xx = sx + (tx - sx) * q + (i % 2 ? 10 : -10); const yy = sy + (ty - sy) * q - Math.sin(q * Math.PI) * 30; g.fillStyle(i % 2 ? color : bright, alpha * .85).fillTriangle(xx - 8, yy + 8, xx + 8, yy + 8, xx, yy - 10); }
          } else if (kind === 'shard' || kind === 'spark') {
            for (let i = 0; i < 10; i++) { const q = Math.max(0, t - i * .03); const xx = sx + (tx - sx) * q; const yy = sy + (ty - sy) * q; g.fillStyle(i % 2 ? color : bright, alpha * .9).fillTriangle(xx, yy - 10, xx - 7, yy + 6, xx + 7, yy + 6); }
          } else {
            g.lineStyle(10, color, alpha * .35).lineBetween(sx, sy, x, y);
            g.lineStyle(4, bright, alpha * .9).lineBetween(sx, sy, x, y);
            orb(g, x, y, 16, color, bright, alpha);
          }
        }
        // impact burst at target for powerful moves
        if (p > 0.55) burst(g, tx, ty, 18 + (p - .55) * 90, color, bright, alpha, 14);
      } else {
        return; // shouldn't happen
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
      const p = clock.p, alpha = Math.min(1, (1 - p) * 4);
      const color = move.key === 'danzaEspada' ? 0xe7d29a : move.key === 'danzaDragon' ? 0x8876ff : 0xc78cff;
      if (move.key === 'danzaEspada') {
        for (let i = 0; i < 4; i++) { const a = p * 5 + i * Math.PI / 2; const xx = x + Math.cos(a) * 43; const yy = y + Math.sin(a) * 22 - p * 20; g.fillStyle(color, alpha).fillTriangle(xx - 4, yy + 10, xx + 4, yy + 10, xx, yy - 17); g.lineStyle(2, 0xffffff, alpha).lineBetween(xx - 7, yy + 7, xx + 7, yy + 7); }
      } else if (move.key === 'agilidad') {
        for (let i = 0; i < 9; i++) { const yy = y - 28 + i * 7; g.lineStyle(2, color, alpha).lineBetween(x - 45 + p * 20, yy, x - 15 + p * 20, yy); }
      } else {
        for (let i = 0; i < 3; i++) { const q = (p + i / 3) % 1; g.lineStyle(3, color, alpha).strokeEllipse(x, y + 35 - q * 75, 65 - q * 24, 19); }
        if (move.key === 'danzaDragon') for (let i = 0; i < 7; i++) { const xx = x + Math.sin(p * 12 + i) * 32; const yy = y + 30 - i * 10; g.fillStyle(0xb4a5ff, alpha).fillCircle(xx, yy, 3); }
      }
    }, onComplete: () => { if (g.active) g.destroy(); } });
  }
};
