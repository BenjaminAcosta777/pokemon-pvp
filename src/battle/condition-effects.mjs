import { FIELD_ABILITIES } from './field.mjs';
import { impactDelay } from './attack-effects.mjs';

export const CONDITION_STYLES = {
    veneno: [0xb46cda, 0xe9b5ff], toxico: [0x923ac2, 0xe9a2ff],
    quemadura: [0xff663d, 0xffd077], paralisis: [0xf1cd38, 0xfff5a0],
    sueno: [0x9ca7b5, 0xe1e5eb], congelacion: [0x73cde9, 0xd5f7ff],
    confusion: [0xe8a2d5, 0xffd9f5]
};
export const ENTRY_ABILITIES = new Set(['Intimidación', 'Rastro', ...Object.keys(FIELD_ABILITIES)]);

export const conditionEffects = {
    showDamageAbility(pokemon, incoming, move) {
        if (!incoming.ability) return;
        const delay = this.motionEnabled() ? impactDelay(move) : 0;
        this.time.delayedCall(delay, () => {
            if (pokemon === this.playerPokemon || pokemon === this.enemyPokemon)
                this.playAbilityEffect(pokemon, incoming.ability);
        });
    },
    battleSpriteFor(pokemon) {
        if (this.doubleState && this.doubleSprites) {
            for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
                const index = this.doubleState.active[side][slot];
                if (index != null && this.doubleState.teams[side][index] === pokemon) return this.doubleSprites[side][slot];
            }
        }
        return pokemon === this.playerPokemon ? this.battlePlayerSprite
            : pokemon === this.enemyPokemon ? this.battleEnemySprite : null;
    },

    playConditionEffect(pokemon, status, position = null) {
        if (!CONDITION_STYLES[status]) return;
        this.gameAudio?.effect('condition_' + status);
        if (!this.motionEnabled()) return;
        const [color, bright] = CONDITION_STYLES[status];
        const [x, y] = position ?? (pokemon === this.playerPokemon ? [290, 330] : [720, 205]);
        const sprite = this.battleSpriteFor(pokemon);
        if (sprite?.active && !['sueno', 'confusion'].includes(status)) {
            const token = sprite.conditionTintToken = (sprite.conditionTintToken ?? 0) + 1;
            sprite.setTint(color);
            this.time.delayedCall(520, () => {
                if (sprite.active && sprite.conditionTintToken === token) sprite.clearTint();
            });
        }
        const g = this.addElement(this.add.graphics()).setDepth(910);
        const clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: 850, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, alpha = Math.min(1, (1-p)*3);
            if (status === 'sueno') {
                for (let i = 0; i < 3; i++) {
                    const q = Math.max(0, Math.min(1, (p - i * .16) / .68));
                    if (!q || q >= 1) continue;
                    const xx = x + 20 + q * 38 + i * 6, yy = y - 28 - q * 53, r = 5 + i * 1.5;
                    g.lineStyle(4, 0x39414b, (1-q)*.85).lineBetween(xx-r, yy-r, xx+r, yy-r)
                        .lineBetween(xx+r, yy-r, xx-r, yy+r).lineBetween(xx-r, yy+r, xx+r, yy+r);
                    g.lineStyle(2, bright, 1-q).lineBetween(xx-r, yy-r, xx+r, yy-r)
                        .lineBetween(xx+r, yy-r, xx-r, yy+r).lineBetween(xx-r, yy+r, xx+r, yy+r);
                }
                return;
            }
            if (['veneno', 'toxico', 'quemadura', 'congelacion'].includes(status)) {
                g.fillStyle(color, .15 * alpha).fillEllipse(x, y, 82, 70);
            }
            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4 + p * 1.8;
                const xx = x + Math.cos(angle) * (32 + p*38);
                const yy = y + 24 - p*65 + Math.sin(angle)*24;
                if (status === 'veneno' || status === 'toxico') {
                    g.fillStyle(color, alpha*.7).fillCircle(xx, yy, 4+i%3);
                    g.lineStyle(1, bright, alpha).strokeCircle(xx-1, yy-1, 2);
                } else if (status === 'quemadura') {
                    g.fillStyle(0xe43e25, alpha*.8).fillTriangle(xx-6, yy+6, xx+6, yy+6, xx+Math.sin(i+p*8)*4, yy-12);
                    g.fillStyle(color, alpha).fillTriangle(xx-4, yy+5, xx+4, yy+5, xx+Math.sin(i+p*8)*3, yy-9);
                    g.fillStyle(bright, alpha*.9).fillTriangle(xx-2, yy+4, xx+3, yy+4, xx, yy-3);
                } else if (status === 'paralisis') {
                    g.lineStyle(2, bright, alpha).lineBetween(xx-4, yy-6, xx+2, yy);
                    g.lineBetween(xx+2, yy, xx-2, yy+1).lineBetween(xx-2, yy+1, xx+4, yy+7);
                } else if (status === 'confusion') {
                    const r = 4+i%3;
                    g.lineStyle(2, bright, alpha).lineBetween(xx-r, yy-r, xx+r, yy-r);
                    g.lineBetween(xx+r, yy-r, xx-r, yy+r).lineBetween(xx-r, yy+r, xx+r, yy+r);
                } else {
                    g.fillStyle(color, alpha).fillTriangle(xx, yy-7, xx-4, yy, xx, yy+7)
                        .fillTriangle(xx, yy-7, xx+4, yy, xx, yy+7);
                }
            }
        }, onComplete: () => { if (g.active) g.destroy(); } });
    },

    playStatChangeEffect(pokemon, direction, position = null) {
        if (!direction) return;
        const rising = direction > 0;
        this.statEffectTimes ??= new WeakMap();
        const last = this.statEffectTimes.get(pokemon);
        const now = this.time.now;
        if (last && last.rising === rising && now - last.time < 140) return;
        this.statEffectTimes.set(pokemon, { rising, time: now });
        this.gameAudio?.effect(rising ? 'statUp' : 'statDown');
        if (!this.motionEnabled()) return;
        const [x, y] = position ?? (pokemon === this.playerPokemon ? [290, 330] : [720, 205]);
        const color = rising ? 0xffb84d : 0x788cff;
        const bright = rising ? 0xffe6a3 : 0xb9ccff;
        const g = this.addElement(this.add.graphics()).setDepth(905), clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: 900, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, alpha = Math.min(1, (1-p)*4);
            for (let i = 0; i < 4; i++) {
                const q = (p + i/4) % 1, yy = y + (rising ? 34-q*76 : -40+q*76);
                g.lineStyle(3, color, alpha * (1-q*.65)).strokeEllipse(x, yy, 78-q*24, 17);
                g.lineStyle(1, bright, alpha*.8).strokeEllipse(x, yy-2, 70-q*20, 13);
            }
            for (let i = 0; i < 9; i++) {
                const q = (p+i/9)%1, xx = x + Math.sin(i*2.4)*33;
                const yy = y + (rising ? 34-q*75 : -40+q*75), d = rising ? -1 : 1;
                g.fillStyle(i%2 ? color : bright, alpha*.85)
                    .fillTriangle(xx-4, yy-d*3, xx+4, yy-d*3, xx, yy+d*5);
            }
        }, onComplete: () => { if (g.active) g.destroy(); } });
    },

    playStageDifferences(pokemon, previous, position = null) {
        if (!previous || !pokemon?.stages) return;
        const changes = Object.keys(pokemon.stages).map(key => pokemon.stages[key] - (previous[key] ?? 0));
        if (changes.some(n => n > 0)) this.playStatChangeEffect(pokemon, 1, position);
        if (changes.some(n => n < 0)) this.playStatChangeEffect(pokemon, -1, position);
    },
    queueAbilityBanner(pokemon, ability = pokemon?.ability, side = pokemon === this.playerPokemon ? 'player' : 'enemy') {
        if (!ability) return;
        this.abilityBannerQueue ??= [];
        this.abilityBannerQueue.push({ name: pokemon.name, ability, side });
        if (!this.abilityBannerTimer) this.showNextAbilityBanner();
    },
    showNextAbilityBanner() {
        const next = this.abilityBannerQueue?.shift();
        if (!next) { this.abilityBannerTimer = null; return; }
        const x = next.side === 'player' ? 132 : 868;
        const y = next.side === 'player' ? 305 : 190;
        const panel = this.addElement(this.add.rectangle(x, y, 244, 54, 0xf7f8f5, 1)
            .setStrokeStyle(2, 0x526575)).setDepth(1300);
        const accent = this.addElement(this.add.rectangle(x - 115, y, 5, 38, 0xd1a74f)).setDepth(1301);
        const name = this.addText(x, y-12, next.name, { fontSize: '12px', color: '#526575' }).setDepth(1301);
        const title = this.addText(x, y+9, 'Habilidad · ' + next.ability, {
            fontSize: '15px', fontStyle: 'bold', color: '#172d3b'
        }).setDepth(1301);
        const elements = [panel, accent, name, title];
        if (this.motionEnabled()) {
            elements.forEach(e => e.setAlpha(0));
            this.tweens.add({ targets: elements, alpha: 1, duration: 150 });
        }
        this.abilityBannerTimer = this.time.delayedCall(1700, () => {
            elements.forEach(e => { if (e.active) e.destroy(); });
            this.abilityBannerTimer = null;
            this.showNextAbilityBanner();
        });
    },
    playAbilityEffect(pokemon, ability = pokemon?.ability, side = pokemon === this.playerPokemon ? 'player' : 'enemy', position = null) {
        if (!ability) return;
        this.queueAbilityBanner(pokemon, ability, side);
        this.gameAudio?.effect('ability');
        if (!this.motionEnabled()) return;
        const [x, y] = position ?? (side === 'player' ? [290, 330] : [720, 205]);
        const g = this.addElement(this.add.graphics()).setDepth(910);
        const clock = { p: 0 };
        this.tweens.add({ targets: clock, p: 1, duration: 850, ease: 'Linear', onUpdate: () => {
            if (!g.active) return;
            g.clear();
            const p = clock.p, alpha = (1-p)*.8;
            g.lineStyle(3, 0xf1d17c, alpha).strokeEllipse(x, y+28, 60+p*105, 18+p*32);
            for (let i = 0; i < 8; i++) {
                const a = i*Math.PI/4 + p*2;
                const xx = x + Math.cos(a)*(34+p*35), yy = y + Math.sin(a)*30-p*20;
                g.fillStyle(0xffe5a0, alpha).fillTriangle(xx, yy-5, xx-3, yy, xx, yy+5)
                    .fillTriangle(xx, yy-5, xx+3, yy, xx, yy+5);
            }
        }, onComplete: () => { if (g.active) g.destroy(); } });
    }
};
