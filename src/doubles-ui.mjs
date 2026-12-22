import { POKEMON, MOVIMIENTOS_INICIALES } from './data/species.mjs';
import { MOVIMIENTOS } from './data/moves.js';
import { displayName } from './data/customization.mjs';
import { readOpponent, configuredOpponentTeam } from './data/opponent.mjs';
import { readBattleSettings } from './data/battle-settings.mjs';
import { randomEnemyTeam } from './battle/random-team.mjs';
import { visibleStatus } from './data/status.mjs';
import {
    createDoubles, activeAt, livingSlots, reserves, doubleEntry, switchDouble,
    doubleMoves, doubleTargetMode, doubleTargets, orderDoubles, resolveDoubleAction,
    finishDoublesTurn, chooseDoubleAI, doubleStat
} from './battle/doubles.mjs';
import { availablePP } from './battle/pp.mjs';
import { HAZARDS } from './battle/hazards.mjs';
import { moveSound } from './audio.mjs';
import { FIELD_ABILITIES } from './battle/field.mjs';
import { readingTime } from './battle/pacing.mjs';
import { animateHealth } from './battle/health-display.mjs';
import { impactDelay } from './battle/attack-effects.mjs';

const POSITIONS = { enemy: [[580, 175], [820, 175]], player: [[180, 321], [420, 321]] };
const positionFor = (side, slot) => POSITIONS[side][slot];

export const doublesUI = {
    startDoubles() {
        if (this.team.length < 4) {
            this.showMessage('Prepará un equipo de al menos cuatro Pokémon.');
            return;
        }
        this.doubleSelection = [];
        this.showDoubleSelection();
    },

    showDoubleSelection() {
        this.clearScreen();
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x172d3b, .98).setStrokeStyle(3, 0xe8d49b));
        this.addText(500, 44, 'COMBATE DOBLE', { fontSize: '28px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(500, 83, 'Elegí cuatro Pokémon en orden · Los dos primeros abrirán el combate', { fontSize: '16px' });
        this.team.forEach((p, index) => {
            const x = 180 + (index % 3) * 320, y = 190 + Math.floor(index / 3) * 145;
            const order = this.doubleSelection.indexOf(index);
            const card = this.addElement(this.add.rectangle(x, y, 285, 125, order >= 0 ? 0x38677b : 0x29495c)
                .setStrokeStyle(order >= 0 ? 3 : 1, order >= 0 ? 0xf5d982 : 0x7795a5).setInteractive({ useHandCursor: true }));
            this.addElement(this.add.image(x - 92, y, p.name).setScale(.85));
            this.addText(x + 35, y - 20, displayName(p), { fontSize: '16px', fontStyle: 'bold' });
            this.addText(x + 35, y + 10, order < 0 ? 'Sin elegir' : (order < 2 ? 'Titular ' : 'Reserva ') + (order + 1),
                { fontSize: '13px', color: '#f5d982' });
            card.on('pointerdown', () => {
                if (order >= 0) this.doubleSelection.splice(order, 1);
                else if (this.doubleSelection.length < 4) this.doubleSelection.push(index);
                this.showDoubleSelection();
            });
        });
        this.addText(500, 420, 'Seleccionados · ' + this.doubleSelection.length + ' / 4', { color: '#f5d982' });
        this.buildButton(500, 475, 280, 42, 'EMPEZAR COMBATE', () => {
            if (this.doubleSelection.length === 4) this.launchDoubles();
        }, this.doubleSelection.length === 4);
        this.buildButton(500, 545, 250, 38, 'VOLVER AL MENÚ', () => this.showMainMenu());
    },

    launchDoubles() {
        const settings = this.battleSettings = readBattleSettings();
        const level = settings.levelMode === 'fixed' ? settings.fixedLevel : undefined;
        const player = this.doubleSelection.map(index => this.createBattlePokemon(this.team[index], level));
        const opponent = readOpponent(POKEMON, MOVIMIENTOS_INICIALES, MOVIMIENTOS);
        const roster = opponent.mode === 'custom'
            ? configuredOpponentTeam(opponent, player)
            : randomEnemyTeam(POKEMON, MOVIMIENTOS_INICIALES, player, Math.random, 6, settings.balanced);
        const enemy = roster.slice(0, 4).map(p => this.createBattlePokemon(p, level));
        if (enemy.length < 4) {
            this.showMessage('El rival necesita cuatro Pokémon.');
            return;
        }
        const state = this.doubleState = createDoubles(player, enemy);
        state.battleSettings = settings;
        this.doubleRenderedActives = null;
        this.battleField = state.field;
        this.gameAudio?.setMode('battle');
        const messages = [];
        const entrants = ['player', 'enemy'].flatMap(side =>
            [0, 1].map(slot => ({ side, slot, speed: doubleStat(state.field, activeAt(state, side, slot), 'spe') })));
        entrants.sort((a, b) => b.speed - a.speed);
        for (const { side, slot } of entrants) messages.push(...doubleEntry(state, side, slot));
        this.drawBackground();
        this.beginDoublePlanning(messages.join(' ') || '¡Comienza el combate doble!');
        for (const { side, slot } of entrants) {
            const p = activeAt(state, side, slot);
            if (FIELD_ABILITIES[p.ability] || ['Intimidación', 'Rastro'].includes(p.ability))
                this.playAbilityEffect(p, p.ability, side, positionFor(side, slot));
        }
    },

    drawDoubleBoard(message = '', previous = null) {
        const state = this.doubleState;
        this.clearScreen();
        this.drawFieldDisplay();
        for (const [side, y] of [['enemy', 45], ['player', 72]]) {
            const hazards = Object.entries(state.hazards[side]).map(([key, count]) => HAZARDS[key].name + (count > 1 ? ' ×' + count : ''));
            if (hazards.length) this.addText(245, y, (side === 'enemy' ? 'Rival' : 'Tu lado') + ' · ' + hazards.join(', '),
                { fontSize: '12px', color: '#f5d982', wordWrap: { width: 450 } });
        }
        const platforms = this.addElement(this.add.graphics());
        this.doubleSprites = { player: [], enemy: [] };
        for (const side of ['enemy', 'player']) for (const slot of [0, 1]) {
            const p = activeAt(state, side, slot), [x, y] = positionFor(side, slot);
            platforms.fillStyle(0x101e2b, .45).fillEllipse(x, y + 69, 166, 23);
            platforms.lineStyle(2, 0xf0d69c, .6).strokeEllipse(x, y + 66, 156, 18);
            if (!p) continue;
            const fainting = p.hp <= 0 && previous?.get(p)?.hp > 0 && this.motionEnabled();
            if (p.hp <= 0 && !fainting) continue;
            const species = p.speciesName ?? p.name;
            const texture = side === 'player' && this.textures.exists(species + '_back') ? species + '_back' : species;
            this.doubleSprites[side][slot] = this.animatePokemonSprite?.(this.addElement(this.add.image(x, y, texture).setScale(1.8))) ?? this.addElement(this.add.image(x, y, texture).setScale(1.8));
            if (fainting) this.playFaintReturn(this.doubleSprites[side][slot], [x, y], side, 420);
        }
        for (const side of ['enemy', 'player']) for (const slot of [0, 1]) {
            const p = activeAt(state, side, slot);
            const x = side === 'enemy' ? 580 + slot * 240 : 180 + slot * 240;
            const y = side === 'enemy' ? 64 : 393;
            this.addElement(this.add.rectangle(x, y, 220, 58, 0x172d3b, .96).setStrokeStyle(2, 0xe8d49b));
            if (!p) { this.addText(x, y, 'Sin Pokémon activo', { fontSize: '13px' }); continue; }
            const condition = visibleStatus(p);
            if (condition) this.addElement(this.add.rectangle(x, y + 6, 198, 26, condition.frame, .85));
            this.addText(x, y - 17, p.name + ' · Nv. ' + p.level + (visibleStatus(p) ? ' · ' + visibleStatus(p).label : ''), {
                fontSize: '13px', fontStyle: 'bold', color: '#f5d982'
            });
            this.addElement(this.add.rectangle(x - 94, y + 6, 188, 22, 0x273b48).setOrigin(0, .5));
            const bar = this.addElement(this.add.rectangle(x - 94, y + 6, 188, 18, 0x58d66d).setOrigin(0, .5));
            const label = this.addText(x, y + 6, '', { fontSize: '11px', fontStyle: 'bold',
                color: '#ffffff', stroke: '#182731', strokeThickness: 3 });
            const oldHP = previous?.get(p)?.hp;
            animateHealth(this, bar, label, p, 188, 18, oldHP == null ? null : oldHP / p.maxHP, { exact: side === 'player' });
        }
        this.addElement(this.add.rectangle(500, 510, 960, 166, 0x172d3b, .97).setStrokeStyle(3, 0xe8d49b));
        this.addText(500, 442, message, { fontSize: '16px', fontStyle: 'bold', color: '#f5d982',
            wordWrap: { width: 900 }, align: 'center' });
        this.buildButton(77, 18, 140, 27, 'MENÚ PRINCIPAL', () => this.confirmLeaveBattle());
        const rendered = { player: [], enemy: [] };
        let entryDelay = 0;
        for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
            const p = activeAt(state, side, slot);
            rendered[side][slot] = p;
            if (p?.hp > 0 && this.doubleRenderedActives?.[side]?.[slot] !== p) {
                this.playPokeballEntry(this.doubleSprites[side][slot], positionFor(side, slot), side, entryDelay);
                entryDelay += 150;
            }
        }
        this.doubleRenderedActives = rendered;
    },

    beginDoublePlanning(message = '') {
        const state = this.doubleState;
        this.doubleActions = [];
        this.doubleSlots = livingSlots(state, 'player');
        this.doubleCursor = 0;
        this.doublePhase = 'moves';
        if (!this.doubleSlots.length || !livingSlots(state, 'enemy').length) {
            this.settleDoubles(); return;
        }
        this.showDoubleMoves(message);
    },

    showDoubleMoves(message = '') {
        const slot = this.doubleSlots[this.doubleCursor];
        const p = activeAt(this.doubleState, 'player', slot);
        this.doublePhase = 'moves';
        this.drawDoubleBoard(message || ('Turno ' + this.doubleState.turn + ' · ¿Qué hará ' + p.name + '?'));
        this.addStageButton(350, 18, ['player', 'enemy'].flatMap(side =>
            [0, 1].map(slot => ({ side, pokemon: activeAt(this.doubleState, side, slot) }))));
        const moves = doubleMoves(p, MOVIMIENTOS);
        moves.forEach((move, i) => {
            const pp = move.key === 'esfuerzo' ? '' : availablePP(p, move.key) + ' PP';
            this.drawMoveCard(140 + i * 240, 493, 230, 45, move, pp, null, () => this.pickDoubleMove(move));
        });
        this.buildButton(300, 551, 250, 37, 'CAMBIAR POKÉMON', () => this.showDoubleSwitch(false));
        if (this.doubleCursor > 0) this.buildButton(690, 551, 250, 37, 'DESHACER ELECCIÓN', () => {
            this.doubleActions.pop(); this.doubleCursor--; this.showDoubleMoves();
        });
    },

    pickDoubleMove(move) {
        const slot = this.doubleSlots[this.doubleCursor];
        const active = activeAt(this.doubleState, 'player', slot);
        if (doubleTargetMode(move, active) !== 'foe') {
            this.addDoubleAction({ side: 'player', slot, move }); return;
        }
        this.doublePhase = 'target';
        this.drawDoubleBoard('Elegí el objetivo de ' + move.nombre);
        const targets = [
            ...livingSlots(this.doubleState, 'enemy').map(s => ({ side: 'enemy', slot: s })),
            ...livingSlots(this.doubleState, 'player').filter(s => s !== slot).map(s => ({ side: 'player', slot: s }))
        ];
        targets.forEach((target, i) => {
            const p = activeAt(this.doubleState, target.side, target.slot);
            this.drawMoveCard(185 + i * 315, 500, 285, 42, { ...move, nombre: p.name + (target.side === 'player' ? ' · Aliado' : ' · Rival') }, '', p, () =>
                this.addDoubleAction({ side: 'player', slot, move, target }));
        });
        this.buildButton(500, 553, 210, 35, 'VOLVER', () => this.showDoubleMoves());
    },

    showDoubleSwitch(forced, forcedSlot = null) {
        const state = this.doubleState;
        const slot = forced ? forcedSlot : this.doubleSlots[this.doubleCursor];
        this.doublePhase = forced ? 'replace' : 'switch';
        this.drawDoubleBoard(forced ? 'Elegí un reemplazo para ' + (activeAt(state, 'player', slot)?.name ?? 'tu equipo') : 'Elegí un Pokémon de reserva');
        const choices = reserves(state, 'player').filter(({ index }) =>
            !this.doubleActions.some(a => a.switchTo === index));
        choices.forEach(({ p, index }, i) => {
            this.buildButton(170 + (i % 3) * 330, 490 + Math.floor(i / 3) * 40, 295, 35,
                p.name + ' · ' + p.hp + '/' + p.maxHP, () => {
                    if (forced) {
                        const messages = switchDouble(state, 'player', slot, index);
                        this.settleDoubles(messages.join(' '));
                    } else this.addDoubleAction({ side: 'player', slot, switchTo: index });
                });
        });
        if (!forced) this.buildButton(500, 572, 190, 30, 'VOLVER', () => this.showDoubleMoves());
    },

    addDoubleAction(action) {
        this.doubleActions.push(action);
        this.doubleCursor++;
        if (this.doubleCursor < this.doubleSlots.length) { this.showDoubleMoves(); return; }
        const state = this.doubleState;
        const difficulty = this.battleSettings?.difficulty ?? readBattleSettings().difficulty;
        const enemyActions = livingSlots(state, 'enemy').map(slot => chooseDoubleAI(state, slot, MOVIMIENTOS, Math.random, difficulty));
        this.doubleQueue = orderDoubles(state, [...this.doubleActions, ...enemyActions]);
        this.doublePhase = 'resolve';
        this.runDoubleQueue();
    },

    runDoubleQueue() {
        const state = this.doubleState;
        const action = this.doubleQueue.shift();
        if (!action) {
            const before = this.snapshotDoubleConditions();
            const messages = finishDoublesTurn(state);
            this.drawDoubleBoard(messages.join(' ') || 'Fin del turno.', before);
            for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
                const p = activeAt(state, side, slot);
                if (p && before.get(p)?.hp > p.hp && ['veneno', 'toxico', 'quemadura'].includes(p.status))
                    this.playConditionEffect(p, p.status, positionFor(side, slot));
            }
            this.showDoubleConditionChanges(before);
            this.time.delayedCall(1000, () => { if (this.doubleState === state) this.settleDoubles(); });
            return;
        }
        const before = this.snapshotDoubleConditions();
        const targets = action.move ? doubleTargets(state, action.side, action.slot, action.move, action.target) : [];
        const messages = resolveDoubleAction(state, action);
        if (!messages.length) { this.continueDoubleQueue(); return; }
        this.drawDoubleBoard(messages.join(' '), before);
        for (const event of state.abilityEvents ?? []) {
            const p = activeAt(state, event.side, event.slot);
            this.time.delayedCall(this.motionEnabled() ? impactDelay(action.move) : 0, () => {
                if (this.doubleState === state && activeAt(state, event.side, event.slot) === p)
                    this.playAbilityEffect(p, event.ability, event.side, positionFor(event.side, event.slot));
            });
        }
        if (action.move && !messages.some(m => m.includes('usó '))) {
            const p = activeAt(state, action.side, action.slot);
            if (p && ['sueno', 'paralisis', 'congelacion'].includes(p.status))
                this.playConditionEffect(p, p.status, positionFor(action.side, action.slot));
            else if (p && messages.some(m => m.includes('confusión')))
                this.playConditionEffect(p, 'confusion', positionFor(action.side, action.slot));
        }
        if (action.move && messages.some(m => m.includes('usó '))) {
            const p = activeAt(state, action.side, action.slot);
            const source = positionFor(action.side, action.slot);
            const first = targets[0];
            this.gameAudio?.effect(moveSound(action.move.tipo));
            if (first && action.move.poder) {
                this.animateAttack(p, action.move, {
                    fromPlayer: action.side === 'player', sprite: this.doubleSprites[action.side][action.slot]
                });
                this.playAttackEffect(p, action.move, {
                    source, target: positionFor(first.side, first.slot), fromPlayer: action.side === 'player'
                });
                for (const target of targets) {
                    const d = activeAt(state, target.side, target.slot);
                    const hit = state.hitEvents?.find(e => e.side === target.side && e.slot === target.slot);
                    if (hit) this.gameAudio?.effect(hit.critical ? 'critical' : hit.effective ? 'effective' : 'hit');
                    if (d && hit) this.playImpactEffect(d, action.move.tipo, hit.critical, hit.effective, action.move, {
                        position: positionFor(target.side, target.slot), side: target.side,
                        sprite: this.doubleSprites[target.side][target.slot]
                    });
                }
            }
        }
        this.showDoubleConditionChanges(before);
        for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
            const p = activeAt(state, side, slot);
            if (p && messages.some(m => m.includes(p.name + ' activó ' + p.ability)))
                this.playAbilityEffect(p, p.ability, side, positionFor(side, slot));
        }
        this.time.delayedCall(Math.min(2400, Math.max(1500, readingTime(messages.join(' ')) - 200)),
            () => { if (this.doubleState === state) this.continueDoubleQueue(); });
    },

    snapshotDoubleConditions() {
        const snapshot = new Map(), state = this.doubleState;
        for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
            const p = activeAt(state, side, slot);
            if (p) snapshot.set(p, { hp: p.hp, status: p.status, confusion: p.confusionTurns ?? 0, stages: { ...p.stages } });
        }
        return snapshot;
    },

    showDoubleConditionChanges(before) {
        for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
            const p = activeAt(this.doubleState, side, slot);
            if (!p) continue;
            const previous = before.get(p);
            this.playStageDifferences(p, previous?.stages, positionFor(side, slot));
            if (p.status && previous?.status !== p.status) this.playConditionEffect(p, p.status, positionFor(side, slot));
            if (p.confusionTurns > (previous?.confusion ?? 0)) this.playConditionEffect(p, 'confusion', positionFor(side, slot));
            if (!previous && (FIELD_ABILITIES[p.ability] || ['Intimidación', 'Rastro'].includes(p.ability)))
                this.playAbilityEffect(p, p.ability, side, positionFor(side, slot));
        }
    },

    continueDoubleQueue() {
        const state = this.doubleState, pivot = state.pendingPivot;
        state.pendingPivot = null;
        if (!pivot || !(activeAt(state, pivot.side, pivot.slot)?.hp > 0) || !reserves(state, pivot.side).length) {
            this.runDoubleQueue(); return;
        }
        if (pivot.side === 'enemy') {
            const messages = switchDouble(state, 'enemy', pivot.slot, reserves(state, 'enemy')[0].index);
            this.drawDoubleBoard(messages.join(' '));
            this.time.delayedCall(900, () => { if (this.doubleState === state) this.runDoubleQueue(); });
            return;
        }
        this.drawDoubleBoard('Elegí un reemplazo para retirar a ' + activeAt(state, 'player', pivot.slot).name);
        const resume = index => {
            const messages = index == null ? [] : switchDouble(state, 'player', pivot.slot, index);
            this.drawDoubleBoard(messages.join(' ') || 'Se mantiene en combate.');
            this.time.delayedCall(900, () => { if (this.doubleState === state) this.runDoubleQueue(); });
        };
        const choices = reserves(state, 'player');
        choices.forEach(({ p, index }, i) => this.buildButton(170 + (i % 3) * 330, 490 + Math.floor(i / 3) * 40,
            295, 35, p.name, () => resume(index)));
        this.buildButton(500, 572, 190, 30, 'QUEDARSE', () => resume(null));
    },

    settleDoubles(message = '') {
        const state = this.doubleState;
        for (const side of ['player', 'enemy']) {
            if (!state.teams[side].some(p => p.hp > 0)) {
                this.doublePhase = 'end';
                this.drawDoubleBoard(side === 'enemy' ? '¡Victoria!' : 'Derrota');
                this.buildButton(500, 510, 270, 44, 'VOLVER AL MENÚ', () => {
                    this.doubleState = null; this.showMainMenu();
                });
                return;
            }
        }
        for (const slot of [0, 1]) {
            if ((activeAt(state, 'enemy', slot)?.hp ?? 0) > 0) continue;
            const reserve = reserves(state, 'enemy')[0];
            if (reserve) message += ' ' + switchDouble(state, 'enemy', slot, reserve.index).join(' ');
            else state.active.enemy[slot] = null;
        }
        for (const slot of [0, 1]) {
            if ((activeAt(state, 'player', slot)?.hp ?? 0) > 0) continue;
            if (reserves(state, 'player').length) { this.showDoubleSwitch(true, slot); return; }
            state.active.player[slot] = null;
        }
        this.beginDoublePlanning(message.trim());
    },

    confirmLeaveBattle() {
        if (!this.doubleState) {
            this.showMainMenu();
            return;
        }
        this.openConfirm({
            title: 'ABANDONAR COMBATE',
            message: '¿Seguro que quieres volver al menú principal? Se perderá el progreso de este combate.',
            confirmLabel: 'ABANDONAR',
            cancelLabel: 'SEGUIR',
            onConfirm: () => {
                this.doubleState = null;
                this.showMainMenu();
            }
        });
    }
};
