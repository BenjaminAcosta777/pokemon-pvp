import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from './data/species.mjs';
import { randomEnemyTeam } from './battle/random-team.mjs';
import { opponentUI } from './opponent-ui.mjs';
import { doublesUI } from './doubles-ui.mjs';
import { visualUI } from './visual-ui.mjs';
import { fieldUI } from './battle-field-ui.mjs';
import { GameAudio, moveSound } from './audio.mjs';
import { BATTLE_PACING, readingTime, messagePages } from './battle/pacing.mjs';
import { attackEffects, attackMotion, impactDelay } from './battle/attack-effects.mjs';
import { conditionEffects } from './battle/condition-effects.mjs';
import { entryEffects } from './battle/entry-effects.mjs';
import { signatureEffects } from './battle/signature-effects.mjs';
import { audioUI } from './audio-ui.mjs';
import { hazardUI } from './hazard-ui.mjs';
import { createHazards, addHazard, clearHazards, entryHazards, otherSide, HAZARDS } from './battle/hazards.mjs';
import { createField, setField, fieldBlocksStatus, fieldBlocksPriority, fieldEndTurn, tickField } from './battle/field.mjs';
import { battleSettingsUI } from './battle-settings-ui.mjs';
import { readBattleSettings } from './data/battle-settings.mjs';
import { applyIncomingDamage, itemEndTurn, consumeBerry, removeHeldItem, ITEMS } from './data/items.mjs';
import { readOpponent, configuredOpponentTeam } from './data/opponent.mjs';
import { withBattleAI } from './battle/ai.mjs';
import { withBattleStats } from './battle/stats.mjs';
import { STRUGGLE, availablePP, spendPP } from './battle/pp.mjs';
import { moveHits } from './battle/accuracy.mjs';
import { animateHealth } from './battle/health-display.mjs';
import { isTrapped } from './battle/trap.mjs';

import Phaser from 'phaser';
import './style.css';
import { getTypeEffectiveness } from './data/types.js';
import { MOVIMIENTOS } from './data/moves.js';
import { STATUS, STATUS_MOVES, beforeAction, residualDamage, confuse, checkConfusion, visibleStatus } from './data/status.mjs';
import { customizationUI } from './customization-ui.mjs';
import { displayName } from './data/customization.mjs';
import { matchesSearch } from './data/search.mjs';
import { moveDetails } from './data/move-details.mjs';
import { battleIndicatorsUI } from './battle-indicators-ui.mjs';
import { typePalette, paintTypeMotif } from './battle/battle-indicators.mjs';
import { transformPokemon } from './battle/transform.mjs';
import { endTurnAbility } from './data/abilities.mjs';
import { teamUI } from './team-ui.mjs';
import { regionUI } from './region-ui.mjs';
import { modalUI } from './modal-ui.mjs';
import { REGIONS, speciesInRegion } from './data/regions.mjs';
import { absorbMove, onAbilityEntry, applyBattleStatus, afterContact, resetOnSwitch } from './data/abilities.mjs';

for (const [key, move] of Object.entries(MOVIMIENTOS)) move.key = key;

class MainScene extends withBattleAI(withBattleStats(Phaser.Scene)) {

    constructor() {
    super('MainScene');
    this.team = [];
    this.selectedPokemon = null;
    this.battleBusy = false;

    // Cada Pokémon conserva sus propios cuatro movimientos.
    POKEMON.forEach(pokemon => {
        if (!pokemon.moveset) {
            pokemon.moveset = [
                ...MOVIMIENTOS_INICIALES[pokemon.name]
            ];
        }
    });
}

    
    preload() {
        this.drawLoadingScreen();
        POKEMON.forEach(pokemon => {
            this.load.image(pokemon.name, 'sprites/pokemon/' + pokemon.id + '.png');
            this.load.image(pokemon.name + '_back', 'sprites/pokemon/' + pokemon.id + '_back.png');
        });

        // PORTADA
        this.load.image('portada', 'portada/portada.jpeg');

        // ESCENARIOS DE COMBATE
        for (const key of ['yermo', 'bosque', 'estadio', 'helado']) {
            this.load.svg(key, 'escenarios/v2/' + key + '.svg');
        }

        this.load.on('loaderror', file => {
            console.warn('No se pudo cargar:', file.key);
        });
    }

    drawLoadingScreen() {
        this.loadingElements = [
            this.add.rectangle(500, 300, 1000, 600, 0x101e2b),
            this.add.text(500, 245, 'POKÉMON PvP', {
                fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '38px', fontStyle: 'bold', color: '#edf5f5'
            }).setOrigin(0.5),
            this.add.text(500, 292, 'Cargando sprites y escenarios…', {
                fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '16px', color: '#c5edc4'
            }).setOrigin(0.5),
            this.add.rectangle(500, 340, 464, 18, 0x192e3e).setStrokeStyle(2, 0x486475),
            this.add.rectangle(270, 340, 0, 10, 0xe9c77e).setOrigin(0, 0.5)
        ];
        const fill = this.loadingElements[4];
        const percent = this.add.text(500, 372, '0%', {
            fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '14px', color: '#f5d982'
        }).setOrigin(0.5);
        this.loadingElements.push(percent);
        const cleanup = () => {
            for (const element of this.loadingElements) element.destroy();
            this.loadingElements = null;
        };
        this.load.on('progress', value => {
            if (!fill.active) return;
            fill.setSize(460 * Math.max(0, Math.min(1, value)), 10);
            percent.setText(Math.round(value * 100) + '%');
        });
        this.load.once('complete', cleanup);
    }

    ensureSpriteFallbacks() {
        for (const pokemon of POKEMON) {
            for (const key of [pokemon.name, pokemon.name + '_back']) {
                if (this.textures.exists(key)) continue;
                const texture = this.textures.createCanvas(key, 96, 96);
                if (!texture) continue;
                const ctx = texture.context;
                ctx.fillStyle = '#101e2b';
                ctx.fillRect(0, 0, 96, 96);
                ctx.beginPath();
                ctx.arc(48, 46, 27, 0, Math.PI * 2);
                ctx.fillStyle = '#' + (pokemon.color >>> 0).toString(16).padStart(6, '0');
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = '#e9c77e';
                ctx.stroke();
                ctx.fillStyle = '#edf5f5';
                ctx.font = 'bold 28px Segoe UI, Arial, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(pokemon.name[0], 48, 47);
                texture.refresh();
            }
        }
    }


  create() {
    this.gameAudio = new GameAudio(window.localStorage);
    const unlockAudio = () => this.gameAudio.unlock();
    const handleKeyboard = event => this.handleGlobalKeyDown(event);
    window.addEventListener('pointerdown', unlockAudio, true);
    window.addEventListener('keydown', unlockAudio, true);
    window.addEventListener('keydown', handleKeyboard);
    this.events.once('shutdown', () => {
        window.removeEventListener('pointerdown', unlockAudio, true);
        window.removeEventListener('keydown', unlockAudio, true);
        window.removeEventListener('keydown', handleKeyboard);
        this.gameAudio.dispose();
    });
    this.ensureSpriteFallbacks();
    this.showTitleScreen();
}

    
   
    drawBackground() {
        if (this.backgroundImage) {
            this.backgroundImage.destroy();
            this.backgroundImage = null;
        }

        const escenarios = [
            'yermo',
            'bosque',
            'estadio',
            'helado'
        ];

        const escenario = this.selectedScenario ?? 0;
        const key = escenarios[escenario] || 'yermo';
        const imagen = this.textures.exists(key) ? key : key + '_legacy';

        this.backgroundImage = this.add.image(
            500,
            300,
            imagen
        );

        this.backgroundImage
            .setDisplaySize(1000, 600)
            .setDepth(-1);
    }



    clearScreen() {
        this.resetKeyboardNavigation();
        this.abilityBannerTimer?.remove(false);
        this.abilityBannerTimer = null;
        this.abilityBannerQueue = [];
        if (this.menuWheelHandler) {
            this.input.off('wheel', this.menuWheelHandler);
            this.menuWheelHandler = null;
        }
        if (this.screenElements) {
            this.screenElements.forEach(element => {
                if (element) this.tweens.killTweensOf(element);
                if (element && element.destroy) element.destroy();
            });
        }
        if (this.screenOverlay) {
            this.tweens.killTweensOf(this.screenOverlay);
            this.screenOverlay.destroy();
            this.screenOverlay = null;
        }
        this.screenElements = [];
        this.detailElements = [];
        this.teamSlots = [];
        const now = this.time.now;
        if (this.motionEnabled() && (this.lastScreenTransition == null || now - this.lastScreenTransition > 350)) {
            this.lastScreenTransition = now;
            const overlay = this.add.rectangle(500, 300, 1000, 600, 0x101d2a, 0.2).setDepth(10000);
            this.screenOverlay = overlay;
            this.tweens.add({
                targets: overlay, alpha: 0, duration: 170, ease: 'Sine.Out',
                onComplete: () => {
                    overlay.destroy();
                    if (this.screenOverlay === overlay) this.screenOverlay = null;
                }
            });
        }
    }

    addElement(element) {
        this.screenElements.push(element);
        if (this.motionEnabled() && element.type === 'Rectangle' && element.input?.enabled &&
            element.width <= 420 && element.height <= 100) {
            const scaleX = element.scaleX;
            const scaleY = element.scaleY;
            const scaleTo = (x, y) => {
                this.tweens.killTweensOf(element);
                this.tweens.add({ targets: element, scaleX: x, scaleY: y, duration: 110, ease: 'Sine.Out' });
            };
            element.on('pointerover', () => scaleTo(scaleX * 1.025, scaleY * 1.025));
            element.on('pointerout', () => scaleTo(scaleX, scaleY));
            element.on('pointerdown', () => scaleTo(scaleX * 0.98, scaleY * 0.98));
            element.on('pointerup', () => scaleTo(scaleX * 1.025, scaleY * 1.025));
        }
        return element;
    }

    motionEnabled() {
        return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    }

    animatePokemonSprite(sprite) {
        if (this.motionEnabled()) {
            this.tweens.add({
                targets: sprite, y: sprite.y - 4, duration: 900,
                ease: 'Sine.InOut', yoyo: true, repeat: -1
            });
        }
        return sprite;
    }

    animateAttack(attacker, move, layout = null) {
        if (!this.motionEnabled()) return;
        const isPlayer = layout?.fromPlayer ?? attacker === this.playerPokemon;
        const sprite = layout?.sprite ?? (isPlayer ? this.battlePlayerSprite : this.battleEnemySprite);
        if (!sprite?.active) return;
        const motion = attackMotion(move);
        const distance = motion === 'ground' ? 0 : motion === 'projectile' ? 8 : 55;
        if (distance) this.tweens.add({
            targets: sprite, x: sprite.x + (isPlayer ? distance : -distance),
            duration: motion === 'projectile' ? 100 : 140, yoyo: true, ease: 'Quad.Out'
        });
    }

    addText(x, y, text, options = {}) {
        return this.addElement(
            this.add.text(x, y, text, {
                fontFamily: 'Segoe UI, Arial, sans-serif',
                fontSize: '18px',
                color: '#ffffff',
                ...options
            }).setOrigin(0.5)
        );
    }


    showTitleScreen() {
        this.gameAudio?.setMode('menu');
        this.clearScreen();
        this.drawStudioBackdrop();
        this.drawStudioArtwork(240, 300, 410, 546);
        this.drawEmblem(720, 145, 36);
        this.addText(720, 230, 'POKÉMON PvP', {
            fontSize: '42px', fontStyle: 'bold', color: '#f3d48e', stroke: '#101e2b', strokeThickness: 4
        });
        this.addText(720, 280, 'ARENA DE ENTRENADORES', {
            fontSize: '16px', fontStyle: 'bold', color: '#b6d2d9', letterSpacing: 2
        });
        this.addText(720, 342, 'Prepara tu equipo y entra al combate.', {
            fontSize: '17px', color: '#e0e9ea'
        });
        this.buildButton(720, 430, 300, 52, 'JUGAR', () => this.showMainMenu(), true);
    }

    showMainMenu() {
        this.gameAudio?.setMode('menu');
        this.editingOpponent = false;
        this.clearScreen();
        if (this.backgroundImage) {
            this.backgroundImage.destroy();
            this.backgroundImage = null;
        }
        this.drawStudioBackdrop();
        this.drawStudioArtwork(205, 280, 345, 460);
        this.addText(205, 540, 'POKÉMON PvP', {
            fontSize: '25px', fontStyle: 'bold', color: '#f3d48e'
        });
        const panel = this.addElement(this.add.graphics());
        panel.fillStyle(0x142736, 0.96).fillRoundedRect(405, 28, 565, 544, 18);
        panel.lineStyle(1, 0x486475, 1).strokeRoundedRect(405, 28, 565, 544, 18);
        this.addText(687, 68, 'CENTRO DE COMBATE', {
            fontSize: '29px', fontStyle: 'bold', color: '#f3d48e'
        });
        this.addText(687, 106, 'Equipo actual · ' + this.team.length + ' / 6 Pokémon', {
            fontSize: '16px', color: '#b6d2d9'
        });
        this.buildButton(687, 155, 480, 48, 'COMBATE INDIVIDUAL', () => {
            if (!this.team.length) this.showMessage('Primero elegí tu equipo Pokémon');
            else this.startBattle();
        }, true);
        this.buildButton(687, 212, 480, 42, 'COMBATE DOBLE', () => this.startDoubles());
        this.buildButton(687, 265, 480, 42, 'POKÉMON', () => this.showRegionSelection());
        this.buildButton(687, 318, 480, 42, 'MOVIMIENTOS', () => {
            if (!this.team.length) this.showMessage('Primero elegí tu equipo Pokémon');
            else {
                this.selectedMovePokemonIndex = 0;
                this.selectedMoveSlot = 0;
                this.showMoveEditor();
            }
        });
        this.buildButton(687, 371, 480, 42, 'OPCIONES', () => this.showOptions());
        this.buildButton(562, 430, 230, 40, 'EQUIPOS GUARDADOS', () => this.showSavedTeams());
        this.buildButton(812, 430, 230, 40, 'EQUIPO RIVAL', () => this.openOpponentEditor());
        this.addText(687, 495, 'Tu equipo', { fontSize: '14px', color: '#b6d2d9' });
        for (let i = 0; i < 6; i++) {
            const x = 530 + i * 63;
            const slot = this.addElement(this.add.graphics());
            slot.fillStyle(0x203c4d, 1).fillRoundedRect(x - 23, 512, 46, 43, 7);
            slot.lineStyle(1, 0x486475, 1).strokeRoundedRect(x - 23, 512, 46, 43, 7);
            if (this.team[i]) this.addElement(this.add.image(x, 532, this.team[i].name).setScale(0.65));
            else this.addText(x, 532, '·', { fontSize: '22px', color: '#7193a3' });
        }
        this.backAction = () => this.showTitleScreen();
    }

    showOptions() {
        this.clearScreen();

        this.addElement(
            this.add.rectangle(500, 300, 900, 540, 0x172d3b, 0.97)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.addText(500, 65, 'OPCIONES', {
            fontSize: '42px',
            fontStyle: 'bold',
            color: '#f5d982'
        });

        this.addText(500, 115, 'ELEGÍ EL ESCENARIO DE COMBATE', {
            fontSize: '18px',
            color: '#ffffff'
        });

        const escenarios = [
            { nombre: 'ZONA YERMO', key: 'yermo', detalle: 'Cañones de piedra' },
            { nombre: 'BOSQUE', key: 'bosque', detalle: 'Claro del bosque' },
            { nombre: 'ESTADIO', key: 'estadio', detalle: 'Arena iluminada' },
            { nombre: 'ZONA HELADA', key: 'helado', detalle: 'Glaciares y nieve' }
        ];

        escenarios.forEach((escenario, i) => {
            const x = 240 + (i % 2) * 520;
            const y = 235 + Math.floor(i / 2) * 155;
            const selected = (this.selectedScenario ?? 0) === i;
            this.addElement(this.add.rectangle(x, y, 450, 132, 0x263d4b)
                .setStrokeStyle(selected ? 3 : 1, selected ? 0xe8d49b : 0x486475));
            const key = this.textures.exists(escenario.key) ? escenario.key : escenario.key + '_legacy';
            this.addElement(this.add.image(x - 113, y, key).setDisplaySize(210, 126));
            this.addText(x + 105, y - 22, escenario.nombre, {
                fontSize: '18px', fontStyle: 'bold', color: '#f3d48e'
            });
            this.addText(x + 105, y + 5, escenario.detalle, { fontSize: '14px', color: '#c4d9df' });
            if (selected) this.addText(x + 105, y + 31, 'SELECCIONADO', { fontSize: '11px', color: '#a7ce82', fontStyle: 'bold' });
            this.addElement(this.add.rectangle(x, y, 450, 132, 0xffffff, 0.001)
                .setInteractive({ useHandCursor: true }).on('pointerdown', () => {
                    this.selectedScenario = i;
                    this.showOptions();
                }));
        });

        this.buildButton(240, 525, 250, 42, 'REGLAS DE COMBATE', () => this.showBattleSettings());
        this.buildButton(500, 525, 240, 42, 'SONIDO', () => this.showAudioSettings());
        this.buildButton(760, 525, 250, 42, 'VOLVER AL MENÚ', () => {
            this.showMainMenu();
        });
        this.backAction = () => this.showMainMenu();
    }


    searchPokemon() {
        this.openTextInput({
            title: 'BUSCAR POKÉMON',
            hint: 'Escribe parte del nombre. Déjalo vacío para volver a la región.',
            value: this.pokemonQuery ?? '',
            maxLength: 40,
            placeholder: 'Nombre del Pokémon',
            submitLabel: 'BUSCAR',
            onSubmit: query => {
                this.pokemonQuery = query;
                this.regionListOffset = 0;
                this.showPokemonSelection();
            }
        });
    }

    searchMoves() {
        this.openTextInput({
            title: 'BUSCAR MOVIMIENTO',
            hint: 'Escribe parte del nombre. Déjalo vacío para mostrar todos.',
            value: this.moveQuery ?? '',
            maxLength: 40,
            placeholder: 'Nombre del movimiento',
            submitLabel: 'BUSCAR',
            onSubmit: query => {
                this.moveQuery = query;
                this.moveListOffset = 0;
                this.showMoveEditor();
            }
        });
    }

    showPokemonSelection() {
        this.clearScreen();
        this.teamSlots = [];
        const region = REGIONS.find(item => item.generation === (this.selectedRegion ?? 1)) || REGIONS[0];
        const pokemonQuery = this.pokemonQuery ?? '';
        const available = pokemonQuery ? POKEMON.filter(p => matchesSearch(p.name, pokemonQuery))
            : speciesInRegion(POKEMON, region.generation);
        if (!available.length && pokemonQuery) {
            this.buildPanel('BUSCAR POKÉMON');
            this.addText(500, 260, 'No se encontraron Pokémon para «' + pokemonQuery + '».', { fontSize: '20px' });
            this.buildButton(500, 330, 260, 42, 'BUSCAR DE NUEVO', () => this.searchPokemon());
            this.createButton(500, 552, 'LIMPIAR BÚSQUEDA', () => { this.pokemonQuery = ''; this.showPokemonSelection(); });
            this.backAction = () => this.showRegionSelection();
            return;
        }
        if (!available.length) return this.showRegionSelection();
        const selected = available.includes(this.selectedPokemon) ? this.selectedPokemon : available[0];
        this.selectedPokemon = selected;
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x172d3b, 0.98)
            .setStrokeStyle(4, 0xe8d49b));
        this.addText(500, 43, 'SELECCIÓN DE POKÉMON', { fontSize: '28px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(115, 82, pokemonQuery ? 'RESULTADOS' : region.name.toUpperCase() + ' · GEN. ' + region.generation, { fontSize: '13px', fontStyle: 'bold' });
        this.buildButton(330, 82, 185, 28, pokemonQuery ? 'BUSCAR · ' + pokemonQuery.slice(0, 10) : 'BUSCAR POKÉMON', () => this.searchPokemon());

        const pageSize = 9;
        const maxOffset = Math.max(0, available.length - pageSize);
        this.regionListOffset = Math.max(0, Math.min(maxOffset, this.regionListOffset ?? 0));
        const scroll = delta => {
            const next = Math.max(0, Math.min(maxOffset, this.regionListOffset + delta));
            if (next !== this.regionListOffset) {
                this.regionListOffset = next;
                this.showPokemonSelection();
            }
        };
        available.slice(this.regionListOffset, this.regionListOffset + pageSize).forEach((pokemon, index) => {
            const y = 116 + index * 41;
            const active = pokemon === selected;
            const inTeam = this.team.some(member => member.name === pokemon.name);
            const row = this.addElement(this.add.rectangle(225, y, 390, 37, active ? 0x477f9b : 0x35566a)
                .setStrokeStyle(active ? 2 : 1, active ? 0xffe99a : 0x7795a5)
                .setInteractive({ useHandCursor: true }));
            this.addElement(this.add.image(53, y, pokemon.name).setScale(0.42));
            this.addText(78, y, pokemon.name, { fontSize: '14px', fontStyle: 'bold' }).setOrigin(0, 0.5);
            this.addText(405, y, inTeam ? 'EN EQUIPO' : pokemon.type, {
                fontSize: '11px', color: inTeam ? '#f5d982' : '#c5edc4'
            }).setOrigin(1, 0.5);
            const selectPokemon = () => {
                this.selectedPokemon = pokemon;
                this.showPokemonSelection();
            };
            row.on('pointerdown', selectPokemon);
            this.registerKeyboardControl({ x: 225, y, width: 390, height: 37, callback: selectPokemon });
        });
        if (maxOffset > 0) {
            this.buildButton(120, 495, 130, 30, '▲ Subir', () => scroll(-1));
            this.buildButton(330, 495, 130, 30, '▼ Bajar', () => scroll(1));
            this.menuWheelHandler = (pointer, objects, dx, dy) => {
                if (pointer.x < 435 && dy) scroll(dy > 0 ? 1 : -1);
            };
            this.input.on('wheel', this.menuWheelHandler);
        }

        this.addElement(this.add.rectangle(705, 195, 490, 210, 0x263f50)
            .setStrokeStyle(2, 0x9bb8c4));
        this.addText(705, 105, selected.name, {
            fontSize: '20px', fontStyle: 'bold', color: '#f5d982'
        });
        this.animatePokemonSprite(this.addElement(this.add.image(705, 180, selected.name).setScale(1.7)));
        const types = selected.type.split(' / ');
        types.forEach((type, index) => {
            const x = 705 + (index - (types.length - 1) / 2) * 124;
            const [base, accent] = type === 'Volador' ? [0x53616e, 0xc2d3df]
                : type === 'Fuego' ? [0xa95724, 0xffbc70] : typePalette(type);
            const badge = this.addElement(this.add.graphics());
            badge.fillStyle(base, 1).fillRoundedRect(x - 57, 263, 114, 28, 8);
            badge.lineStyle(2, accent, 1).strokeRoundedRect(x - 57, 263, 114, 28, 8);
            paintTypeMotif(badge, type, x - 40, 277, accent);
            this.addText(x + 10, 277, type, { fontSize: '13px', fontStyle: 'bold', color: '#ffffff' });
        });
        this.addText(705, 310, 'ESTADÍSTICAS BASE', {
            fontSize: '15px', fontStyle: 'bold', color: '#f5d982'
        });
        const stats = selected.stats;
        const cells = [['PS', 'hp'], ['Ataque físico', 'atk'], ['Ataque especial', 'spa'],
            ['Defensa física', 'def'], ['Defensa especial', 'spd'], ['Velocidad', 'spe']];
        cells.forEach(([label, key], index) => {
            const x = 545 + (index % 3) * 160;
            const y = 347 + Math.floor(index / 3) * 52;
            this.addElement(this.add.rectangle(x, y, 150, 46, 0x35566a).setStrokeStyle(1, 0x9bb8c4));
            this.addText(x, y - 11, label, { fontSize: '11px', color: '#c5edc4' });
            this.addText(x, y + 9, String(stats[key]), { fontSize: '17px', fontStyle: 'bold' });
        });
        const inTeam = this.team.some(member => member.name === selected.name);
        const add = this.addElement(this.add.rectangle(705, 442, 250, 32, inTeam ? 0x45515a : 0x477f9b)
            .setStrokeStyle(2, 0xd8e9c7).setInteractive({ useHandCursor: true }));
        this.addText(705, 442, inTeam ? 'YA ESTÁ EN EL EQUIPO' : 'AÑADIR AL EQUIPO', { fontSize: '13px', fontStyle: 'bold' });
        const addToTeam = () => {
            this.addPokemon(selected);
            this.showPokemonSelection();
        };
        add.on('pointerdown', addToTeam);
        this.registerKeyboardControl({ x: 705, y: 442, width: 250, height: 32, callback: addToTeam });
        this.addText(705, 471, 'TU EQUIPO · pulsa un espacio ocupado para quitarlo', { fontSize: '12px', color: '#c5edc4' });
        for (let index = 0; index < 6; index++) {
            const x = 505 + index * 80;
            const member = this.team[index];
            const slot = this.addElement(this.add.rectangle(x, 505, 76, 42, 0x35566a)
                .setStrokeStyle(1, 0x9bb8c4).setInteractive({ useHandCursor: true }));
            this.addText(x, 505, member ? displayName(member) : (index + 1) + '. Vacío', { fontSize: '11px' });
            const toggleSlot = () => {
                this.removePokemon(index);
                this.showPokemonSelection();
            };
            slot.on('pointerdown', toggleSlot);
            this.registerKeyboardControl({ x, y: 505, width: 76, height: 42, callback: toggleSlot });
        }
        this.createButton(190, 562, 'CAMBIAR REGIÓN', () => this.showRegionSelection());
        this.createButton(810, 562, 'CONFIRMAR EQUIPO', () => {
            if (!this.team.length) this.showMessage('Primero elegí algún Pokémon');
            else this.showMainMenu();
        });
        this.backAction = () => this.showRegionSelection();
    }

    addPokemon(pokemon) {
        if (this.team.length >= 6) {
            this.showMessage('¡Tu equipo ya tiene seis Pokémon!');
            return;
        }

        if (this.team.some(member => member.name === pokemon.name)) {
            this.showMessage('¡Ya elegiste ese Pokémon!');
            return;
        }

        this.team.push(pokemon);
        this.updateTeamDisplay();
    }

    removePokemon(index) {
        if (!this.team[index]) return;
        this.team.splice(index, 1);
        this.updateTeamDisplay();
    }

    updateTeamDisplay() {
        if (!this.teamSlots) return;

        this.teamSlots.forEach((slot, index) => {
            const pokemon = this.team[index];

            if (pokemon) {
                slot.slot.setFillStyle(pokemon.color);
                slot.label.setText((index + 1) + '. ' + displayName(pokemon));
                slot.label.setColor('#172d3b');
            } else {
                slot.slot.setFillStyle(0x35566a);
                slot.label.setText((index + 1) + '. Vacío');
                slot.label.setColor('#ffffff');
            }
        });
    }

   
    startBattle() {
        if (this.team.length === 0) {
            this.showMessage('Primero elegí tu equipo Pokémon');
            return;
        }

        this.gameAudio?.setMode('battle');
        this.gameAudio?.effect('ability');
        this.battleSettings = readBattleSettings();
        this.battleField = createField();
        this.hazards = createHazards();
        this.partyContinuation = null;
        this.pendingPivot = null;
        const levelOverride = this.battleSettings.levelMode === 'fixed' ? this.battleSettings.fixedLevel : undefined;
        this.playerTeam = this.team.map(pokemon =>
            this.createBattlePokemon(pokemon, levelOverride)
        );

        const opponent = readOpponent(POKEMON, MOVIMIENTOS_INICIALES, MOVIMIENTOS);
        const enemies = opponent.mode === 'custom'
            ? configuredOpponentTeam(opponent, this.playerTeam)
            : randomEnemyTeam(POKEMON, MOVIMIENTOS_INICIALES, this.playerTeam, Math.random, 6, this.battleSettings.balanced);
        this.enemyTeam = enemies.map(pokemon => this.createBattlePokemon(pokemon, levelOverride));

        this.playerActiveIndex = 0;
        this.enemyActiveIndex = 0;
        this.playerPokemon = this.playerTeam[this.playerActiveIndex];
        this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];
        this.enemyTypes = this.enemyPokemon.type.split(' / ');
        const entrants = [[this.playerPokemon, this.enemyPokemon], [this.enemyPokemon, this.playerPokemon]]
            .sort(([a], [b]) => this.getModifiedStat(b, 'spe') - this.getModifiedStat(a, 'spe'));
        const entryAbilities = [];
        const entryStages = entrants.map(([pokemon]) => [pokemon, { ...pokemon.stages }]);
        const entryMessages = entrants.map(([pokemon, opponent]) => {
            const ability = pokemon.ability;
            const message = onAbilityEntry(pokemon, opponent, this.battleField);
            if (message || ability === 'Intimidación' || (ability === 'Rastro' && pokemon.ability !== ability)) {
                entryAbilities.push([pokemon, ability]);
            }
            return message;
        }).filter(Boolean);
        this.battleBusy = false;
        this.battleEnded = false;

        this.drawBackground();
        this.showBattle(['¡' + this.playerPokemon.name + ', adelante!', ...entryMessages].join('\n'));
        this.playPokeballEntry(this.battlePlayerSprite, [290, 330], 'player');
        this.playPokeballEntry(this.battleEnemySprite, [720, 205], 'enemy', 180);
        const entrySprite = this.battlePlayerSprite;
        this.time.delayedCall(this.motionEnabled() ? 1250 : 0, () => {
            if (!entrySprite.active) return;
            entryStages.forEach(([pokemon, stages]) => this.playStageDifferences(pokemon, stages));
            entryAbilities.forEach(([pokemon, ability]) => this.playAbilityEffect(pokemon, ability));
        });
    }

    showBattle(message = null) {
        const pendingBanners = [...(this.abilityBannerQueue ?? [])];
        this.clearScreen();
        this.drawFieldDisplay();

        this.playerPokemon = this.playerTeam[this.playerActiveIndex];
        this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];
        this.enemyTypes = this.enemyPokemon.type.split(' / ');

        
        this.addElement(
            this.add.rectangle(750, 95, 390, 90, 0x172d3b, 0.95)
                .setStrokeStyle(3, 0xe8d49b)
        );

        this.addText(640, 75, this.enemyPokemon.name + '  Nv.' + this.enemyPokemon.level, {
            fontSize: '21px',
            fontStyle: 'bold'
        });

        this.addElement(
            this.add.rectangle(250, 95, 390, 90, 0x172d3b, 0.95)
                .setStrokeStyle(3, 0xe8d49b)
        );

        this.addText(150, 75, this.playerPokemon.name + '  Nv.' + this.playerPokemon.level, {
            fontSize: '21px',
            fontStyle: 'bold'
        });

        const platforms = this.addElement(this.add.graphics());
        for (const [x, y, width] of [[720, 275, 180], [290, 419, 230]]) {
            platforms.fillStyle(0x101e2b, 0.38).fillEllipse(x, y + 4, width, 24);
            platforms.lineStyle(2, 0xf0d69c, 0.55).strokeEllipse(x, y, width - 8, 18);
        }
        this.battleEnemySprite = this.animatePokemonSprite(
            this.addElement(this.add.image(720, 205, this.enemyPokemon.speciesName ?? this.enemyPokemon.name).setScale(2.5))
        );

        const playerKey = this.playerPokemon.speciesName ?? this.playerPokemon.name;
        const playerTexture = this.textures.exists(playerKey + '_back')
            && this.textures.get(playerKey + '_back').key !== '__MISSING'
            ? playerKey + '_back' : playerKey;

        this.battlePlayerSprite = this.animatePokemonSprite(
            this.addElement(this.add.image(290, 340, playerTexture).setScale(2.7))
        );
        this.drawHazardDisplay();

        this.addText(600, 112, 'PS', { fontSize: '14px', fontStyle: 'bold' });
        this.addText(105, 112, 'PS', { fontSize: '14px', fontStyle: 'bold' });

        this.enemyStatusText = this.addText(900, 145, '', { fontSize: '11px', fontStyle: 'bold' });
        this.playerStatusText = this.addText(395, 145, '', { fontSize: '11px', fontStyle: 'bold' });

        this.enemyHPBar = this.createHPBar(650, 125, 230);
        this.playerHPBar = this.createHPBar(155, 125, 230);

        this.enemyHPText = this.addText(765, 125, '', {
            fontSize: '13px', fontStyle: 'bold',
            color: '#ffffff', stroke: '#182731', strokeThickness: 3
        });

        this.playerHPText = this.addText(270, 125, '', {
            fontSize: '13px', fontStyle: 'bold',
            color: '#ffffff', stroke: '#182731', strokeThickness: 3
        });

        this.updateHPBars();
        this.addStageButton(500, 95, [
            { pokemon: this.playerPokemon, side: 'player' }, { pokemon: this.enemyPokemon, side: 'enemy' }
        ]);

        this.addElement(
            this.add.rectangle(500, 520, 960, 160, 0x172d3b, 0.97)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.battleMessage = this.addText(500, 465,
            message || '¿Qué hará ' + this.playerPokemon.name + '?', {
                fontSize: '18px',
                fontStyle: 'bold',
                color: '#f5d982'
            }
        );

                const playerMoves = this.getPlayerMoves();

        const positions = [[280, 505], [720, 505], [280, 555], [720, 555]];
        playerMoves.forEach((move, index) => {
            const remaining = availablePP(this.playerPokemon, move.key);
            const pp = Number.isFinite(remaining) ? remaining + '/' + move.pp : '';
            this.drawMoveCard(...positions[index], 390, 43, move, pp, this.enemyPokemon, () => {
                if (!this.battleBusy && !this.battleEnded) this.useMove(index);
            }, remaining > 0);
        });

        this.createSmallBattleButton(380, 590, 'CAMBIAR POKÉMON', () => {
            this.openPartySelection(false);
        });

        this.createSmallBattleButton(650, 590, 'VOLVER AL MENÚ', () => {
            this.showMainMenu();
        });
        if (pendingBanners.length) {
            this.abilityBannerQueue = pendingBanners;
            this.showNextAbilityBanner();
        }
    }

    createHPBar(x, y, width) {
        const statusFrame = this.addElement(this.add.rectangle(x + width / 2, y, width + 6, 30, 0x000000, 0)
            .setStrokeStyle(3, 0xffffff).setVisible(false));
        this.addElement(
            this.add.rectangle(x, y, width, 24, 0x35404a)
                .setOrigin(0, 0.5)
                .setStrokeStyle(2, 0xffffff)
        );

        const bar = this.addElement(
            this.add.rectangle(x + 2, y, width - 4, 20, 0x58d66d)
                .setOrigin(0, 0.5)
        );
        bar.statusFrame = statusFrame;
        return bar;
    }

    updateHPBars() {
        if (!this.playerHPBar || !this.enemyHPBar) return;

        animateHealth(this, this.enemyHPBar, this.enemyHPText, this.enemyPokemon, 226, 20);
        animateHealth(this, this.playerHPBar, this.playerHPText, this.playerPokemon, 226, 20);
        for (const [bar, pokemon] of [[this.playerHPBar, this.playerPokemon], [this.enemyHPBar, this.enemyPokemon]]) {
            const color = visibleStatus(pokemon)?.frame;
            bar.statusFrame.setVisible(color !== undefined && pokemon.hp > 0);
            if (color !== undefined) bar.statusFrame.setStrokeStyle(3, color);
        }

        for (const [label, pokemon] of [[this.playerStatusText, this.playerPokemon], [this.enemyStatusText, this.enemyPokemon]]) {
            if (!label) continue;
            const status = visibleStatus(pokemon);
            label.setText(status?.label ?? '').setColor(status?.color ?? '#ffffff');
        }
    }

    createMoveButton(x, y, label, moveIndex, enabled = true) {
        const button = this.addElement(
            this.add.rectangle(x, y, 300, 43, enabled ? 0x477f9b : 0x45515a)
                .setStrokeStyle(2, 0xd8e9c7)
                .setInteractive({ useHandCursor: enabled })
        );

        this.addText(x, y, label, {
            fontSize: '15px',
            fontStyle: 'bold'
        });

        button.on('pointerover', () => {
            if (enabled && !this.battleBusy && !this.battleEnded) {
                button.setFillStyle(0x68a9b8);
            }
        });

        button.on('pointerout', () => button.setFillStyle(enabled ? 0x477f9b : 0x45515a));
        button.on('pointerdown', () => { if (enabled) this.useMove(moveIndex); });
    }

    createSmallBattleButton(x, y, label, callback) {
        const button = this.addElement(
            this.add.rectangle(x, y, 230, 30, 0x35566a)
                .setStrokeStyle(2, 0xe8d49b)
                .setInteractive({ useHandCursor: true })
        );

        this.addText(x, y, label, {
            fontSize: '12px',
            fontStyle: 'bold'
        });

        button.on('pointerover', () => {
            if (!this.battleBusy && !this.battleEnded) {
                button.setFillStyle(0x527f91);
            }
        });

        button.on('pointerout', () => button.setFillStyle(0x35566a));

        button.on('pointerdown', () => {
            if (!this.battleBusy && !this.battleEnded) callback();
        });
    }

    openPartySelection(mandatory) {
        if (this.battleEnded) return;
        if (!mandatory && this.battleBusy) return;
        if (!mandatory && isTrapped(this.playerPokemon, this.enemyPokemon)) {
            this.battleMessage.setText('¡' + this.playerPokemon.name + ' no puede retirarse!');
            return;
        }

        const availablePokemon = this.playerTeam.filter(pokemon => pokemon.hp > 0);

        if (availablePokemon.length === 0) {
            this.endBattle(false);
            return;
        }

        const otherAvailable = this.playerTeam.some((pokemon, index) =>
            pokemon.hp > 0 && index !== this.playerActiveIndex
        );

        if (!otherAvailable) {
            if (mandatory) {
                this.endBattle(false);
            } else {
                this.battleMessage.setText('No tenés otro Pokémon disponible.');
            }
            return;
        }

        this.partySelectionMandatory = mandatory;
        this.battleBusy = true;
        this.showPartySelection(mandatory);
    }

    showPartySelection(mandatory) {
        this.clearScreen();

        this.addElement(
            this.add.rectangle(500, 300, 950, 550, 0x172d3b, 0.98)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.addText(500, 48, 'TU EQUIPO POKÉMON', {
            fontSize: '30px',
            fontStyle: 'bold',
            color: '#f5d982'
        });

        this.addText(500, 88,
            mandatory
                ? '¡Elegí un Pokémon para continuar!'
                : 'Elegí el Pokémon que querés enviar al combate.', {
                fontSize: '16px',
                color: '#c5edc4'
            }
        );

        this.playerTeam.forEach((pokemon, index) => {
            const col = index % 2;
            const row = Math.floor(index / 2);
            const x = col === 0 ? 270 : 730;
            const y = 175 + row * 115;

            const fainted = pokemon.hp <= 0;
            const isActive = index === this.playerActiveIndex;
            const unavailable = fainted || isActive;

            const cardColor = fainted
                ? 0x542f39
                : isActive
                    ? 0x45515a
                    : pokemon.color;

            const card = this.addElement(
                this.add.rectangle(x, y, 420, 95, cardColor)
                    .setStrokeStyle(
                        3,
                        fainted ? 0xe65b65 : isActive ? 0xf5d982 : 0xffffff
                    )
            );

            if (!unavailable) card.setInteractive({ useHandCursor: true });

            const sprite = this.addElement(
                this.add.image(x - 160, y, pokemon.speciesName ?? pokemon.name).setScale(1.1)
            );

            if (fainted) sprite.setTint(0x777777);

            const nameColor = fainted ? '#ff9999' : '#172d3b';

            this.addText(x - 35, y - 27, pokemon.name + '  Nv.' + pokemon.level, {
                fontSize: '17px',
                fontStyle: 'bold',
                color: nameColor
            });

            const ratio = Math.max(0, pokemon.hp / pokemon.maxHP);
            const barColor = fainted
                ? 0x9b303b
                : ratio > 0.5
                    ? 0x58d66d
                    : ratio > 0.2
                        ? 0xf0ce45
                        : 0xe65b51;

            this.addElement(
                this.add.rectangle(x - 25, y + 5, 190, 12, 0x26323b)
                    .setOrigin(0, 0.5)
                    .setStrokeStyle(1, 0xffffff)
            );

            this.addElement(
                this.add.rectangle(x - 23, y + 5, 186 * ratio, 8, barColor)
                    .setOrigin(0, 0.5)
            );

            this.addText(x + 95, y + 5,
                pokemon.hp + ' / ' + pokemon.maxHP + ' PS', {
                    fontSize: '12px',
                    color: nameColor
                }
            );

            let statusText = 'DISPONIBLE';
            let statusColor = '#176b35';

            if (fainted) {
                statusText = 'DEBILITADO';
                statusColor = '#ff7777';
            } else if (isActive) {
                statusText = 'EN COMBATE';
                statusColor = '#f5d982';
            }

            this.addText(x, y + 33, statusText, {
                fontSize: '12px',
                fontStyle: 'bold',
                color: statusColor
            });

            if (!unavailable) {
                card.on('pointerover', () => card.setStrokeStyle(5, 0xffe99a));
                card.on('pointerout', () => card.setStrokeStyle(3, 0xffffff));
                card.on('pointerdown', () => this.selectPartyPokemon(index, mandatory));
            }
        });

        if (!mandatory) {
            this.createButton(500, 555, 'CANCELAR', () => {
                this.showBattle('¿Qué hará ' + this.playerPokemon.name + '?');
                this.battleBusy = false;
            });
        } else {
            this.addText(500, 555,
                'Los Pokémon debilitados no se pueden seleccionar.', {
                    fontSize: '14px',
                    color: '#ffaaaa'
                }
            );
        }
    }

    selectPartyPokemon(index, mandatory) {
        const pokemon = this.playerTeam[index];
        if (!pokemon || pokemon.hp <= 0) return;
        if (index === this.playerActiveIndex) return;
        const continuation = this.partyContinuation ?? (mandatory
            ? () => this.readyForNextTurn()
            : () => this.enemyTurn());
        this.partyContinuation = null;
        this.completeSwitch('player', index, continuation);
    }

    hasReserve(side) {
        const team = side === 'player' ? this.playerTeam : this.enemyTeam;
        const active = side === 'player' ? this.playerActiveIndex : this.enemyActiveIndex;
        return team.some((p, i) => i !== active && p.hp > 0);
    }

    chooseReplacement(side) {
        const team = side === 'player' ? this.playerTeam : this.enemyTeam;
        const active = side === 'player' ? this.playerActiveIndex : this.enemyActiveIndex;
        const candidates = team.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== active && p.hp > 0);
        const score = p => {
            const opponent = side === 'player' ? this.enemyPokemon : this.playerPokemon;
            const threats = opponent.type.split(' / ').map(t => getTypeEffectiveness(t, p.type.split(' / ')));
            const layers = this.hazards[side];
            const penalty = p.item === 'botasGruesas' ? 0 : (layers.rocks ? 1 : 0) + (layers.spikes ?? 0) / 2;
            return p.hp / p.maxHP * 3 - Math.max(...threats) - penalty;
        };
        candidates.sort((a, b) => score(b.p) - score(a.p));
        return candidates[0]?.i ?? -1;
    }

    completeSwitch(side, index, continuation) {
        const isPlayer = side === 'player';
        const team = isPlayer ? this.playerTeam : this.enemyTeam;
        const previous = isPlayer ? this.playerPokemon : this.enemyPokemon;
        const opponent = isPlayer ? this.enemyPokemon : this.playerPokemon;
        const incoming = team[index];
        if (!incoming || incoming.hp <= 0) return;
        const previousAbility = previous?.ability, previousHP = previous?.hp, previousStatusValue = previous?.status;
        resetOnSwitch(previous, opponent);
        if (isPlayer) { this.playerActiveIndex = index; this.playerPokemon = incoming; }
        else { this.enemyActiveIndex = index; this.enemyPokemon = incoming; }
        const previousStatus = incoming.status;
        const opponentStages = { ...opponent.stages };
        const messages = ['¡' + incoming.name + ' entra al combate!', ...entryHazards(this.hazards, side, incoming, this.battleField)];
        const berry = consumeBerry(incoming);
        if (berry) messages.push(berry);
        let entryAbility = null;
        if (incoming.hp > 0) {
            const originalAbility = incoming.ability;
            const ability = onAbilityEntry(incoming, opponent, this.battleField);
            if (ability || originalAbility === 'Intimidación' || (originalAbility === 'Rastro' && incoming.ability !== originalAbility)) entryAbility = originalAbility;
            if (ability) messages.push(ability);
        }
        this.battleBusy = true;
        this.showBattle(messages.join('\n'));
        const incomingSprite = isPlayer ? this.battlePlayerSprite : this.battleEnemySprite;
        if (incoming.hp > 0) this.playPokeballEntry(incomingSprite, isPlayer ? [290, 330] : [720, 205], side);
        this.time.delayedCall(this.motionEnabled() ? 1050 : 0, () => {
            if (!incomingSprite.active) return;
            this.playStageDifferences(opponent, opponentStages);
            if (entryAbility) this.playAbilityEffect(incoming, entryAbility);
            if (incoming.status && incoming.status !== previousStatus) this.playConditionEffect(incoming, incoming.status);
        });
        if (previousHP > 0 && ((previousAbility === 'Regeneración' && previous.hp > previousHP) ||
            (previousAbility === 'Cura natural' && previousStatusValue))) {
            this.queueAbilityBanner(previous, previousAbility, side);
            this.gameAudio?.effect('ability');
        }
        this.presentBattlePages(messages.join('\n'), () => {
            if (incoming.hp > 0) return continuation();
            if (!this.hasReserve(side)) return this.endBattle(!isPlayer);
            if (isPlayer) {
                this.partyContinuation = continuation;
                this.showPartySelection(true);
            } else {
                this.completeSwitch('enemy', this.chooseReplacement('enemy'), continuation);
            }
        });
    }

    presentBattleMessage(message) {
        if (!this.battleMessage?.active) return;
        this.tweens.killTweensOf(this.battleMessage);
        this.battleMessage.setText(message);
        if (this.motionEnabled()) {
            this.battleMessage.setAlpha(0);
            this.tweens.add({ targets: this.battleMessage, alpha: 1, duration: BATTLE_PACING.fade });
        } else this.battleMessage.setAlpha(1);
    }

    presentBattlePages(message, continuation) {
        const pages = messagePages(message);
        const show = index => {
            if (index >= pages.length) return continuation();
            this.presentBattleMessage(pages[index]);
            this.time.delayedCall(readingTime(pages[index]), () => show(index + 1));
        };
        show(0);
    }

    performTurnAction(side, move, continuation) {
        if (!move) return continuation();
        const attacker = side === 'player' ? this.playerPokemon : this.enemyPokemon;
        this.presentBattleMessage(`¡${attacker.name} se prepara para usar ${move.nombre}!`);
        this.time.delayedCall(BATTLE_PACING.preparation, () => {
            if (this.battleEnded) return;
            this.resolveTurnAction(side, move, continuation);
        });
    }

    resolveTurnAction(side, move, continuation) {
        this.pendingPivot = null;
        const attacker = side === 'player' ? this.playerPokemon : this.enemyPokemon;
        if (side === 'player') this.executePlayerMove(move);
        else this.executeEnemyMove(move);
        const berries = [this.playerPokemon, this.enemyPokemon].map(consumeBerry).filter(Boolean);
        const result = [this.battleMessage.text, ...berries].join('\n');
        if (berries.length) this.updateHPBars();
        this.presentBattlePages(result, () => {
        if (this.battleEnded) return;
        const finish = () => {
            if (this.enemyPokemon.hp <= 0) return this.enemyFainted();
            if (this.playerPokemon.hp <= 0) return this.playerFainted();
            continuation();
        };
        if (attacker.hp <= 0) return this.handleContactFaint(attacker);
        if (this.pendingPivot === side && this.hasReserve(side)) {
            this.pendingPivot = null;
            if (side === 'player') {
                this.partyContinuation = finish;
                this.showPartySelection(true);
            } else this.completeSwitch('enemy', this.chooseReplacement('enemy'), finish);
            return;
        }
        finish();
        });
    }

    showMoveEditor() {
        const roster = this.editingOpponent ? this.opponentSettings.members : this.team;
        this.clearScreen();
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x172d3b, 0.98)
            .setStrokeStyle(4, 0xe8d49b));
        this.addText(500, 42, 'EDITOR DE MOVIMIENTOS', { fontSize: '28px', fontStyle: 'bold', color: '#f5d982' });
        if (!roster.length) {
            this.addText(500, 270, 'Primero tenés que elegir tu equipo.');
            this.createButton(500, 550, 'VOLVER', () => this.showMainMenu());
            this.backAction = () => this.showMainMenu();
            return;
        }
        this.selectedMovePokemonIndex = Math.min(this.selectedMovePokemonIndex ?? 0, roster.length - 1);
        this.selectedMoveSlot ??= 0;
        const pokemon = roster[this.selectedMovePokemonIndex];
        pokemon.moveset ??= [...MOVIMIENTOS_INICIALES[pokemon.name]];
        this.addText(155, 85, this.editingOpponent ? 'EQUIPO RIVAL' : 'TU EQUIPO', { fontSize: '16px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(465, 85, 'MOVIMIENTOS EQUIPADOS', { fontSize: '15px', fontStyle: 'bold', color: '#f5d982' });
        if (this.moveQueryPokemon !== pokemon.name) {
            this.moveQueryPokemon = pokemon.name;
            this.moveQuery = '';
        }
        this.buildButton(800, 85, 300, 32, this.moveQuery ? 'BUSCAR · ' + this.moveQuery.slice(0, 16) : 'BUSCAR MOVIMIENTO', () => this.searchMoves());

        roster.forEach((member, index) => {
            const y = 130 + index * 65;
            const active = index === this.selectedMovePokemonIndex;
            const row = this.addElement(this.add.rectangle(155, y, 240, 55, active ? 0x477f9b : 0x35566a)
                .setStrokeStyle(active ? 3 : 1, active ? 0xffe99a : 0x9bb8c4)
                .setInteractive({ useHandCursor: true }));
            this.addElement(this.add.image(65, y, member.name).setScale(0.65));
            this.addText(100, y, displayName(member), { fontSize: '15px', fontStyle: 'bold' }).setOrigin(0, 0.5);
            const selectMember = () => {
                this.selectedMovePokemonIndex = index;
                this.selectedMoveSlot = 0;
                this.moveListOffset = 0;
                this.showMoveEditor();
            };
            row.on('pointerdown', selectMember);
            this.registerKeyboardControl({ x: 155, y, width: 240, height: 55, callback: selectMember });
        });
        this.addElement(this.add.image(465, 119, pokemon.name).setScale(0.65));
        const detailsPanel = this.addElement(this.add.container(0, 0));
        const showDetails = key => {
            detailsPanel.removeAll(true);
            const details = moveDetails(MOVIMIENTOS[key], key);
            if (!details) return;
            const label = (x, y, value, style = {}) => this.add.text(x, y, value, {
                fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '13px', color: '#edf5f5', ...style
            });
            detailsPanel.add([
                this.add.rectangle(465, 435, 340, 166, 0x203b4c).setStrokeStyle(1, 0x7795a5),
                label(305, 355, details.name, { fontSize: '16px', fontStyle: 'bold', color: '#f5d982' }),
                label(305, 378, details.type + ' · ' + details.category + ' · PP ' + details.pp),
                label(305, 399, 'Potencia ' + details.power + ' · Precisión ' + details.accuracy + ' · Prioridad ' + details.priority, { fontSize: '12px' }),
                label(305, 420, 'Objetivo · ' + details.target, { color: '#c5edc4' }),
                label(305, 442, details.description, { fontSize: '12px', wordWrap: { width: 318 }, lineSpacing: 1 })
            ]);
        };
        showDetails(pokemon.moveset[this.selectedMoveSlot]);
        pokemon.moveset.forEach((key, index) => {
            const move = MOVIMIENTOS[key];
            const y = 163 + index * 54;
            const active = index === this.selectedMoveSlot;
            const slot = this.addElement(this.add.rectangle(465, y, 275, 46, active ? 0x477f9b : 0x35566a)
                .setStrokeStyle(active ? 3 : 1, active ? 0xffe99a : 0x9bb8c4)
                .setInteractive({ useHandCursor: true }));
            this.addText(465, y - 8, (index + 1) + '. ' + (move?.nombre ?? 'Vacío'), { fontSize: '14px', fontStyle: 'bold' });
            this.addText(465, y + 11, move ? move.tipo + ' · ' + move.categoria : '', { fontSize: '11px', color: '#c5edc4' });
            const selectSlot = () => {
                this.selectedMoveSlot = index;
                this.showMoveEditor();
            };
            slot.on('pointerover', () => showDetails(key));
            slot.on('pointerdown', selectSlot);
            this.registerKeyboardControl({ x: 465, y, width: 275, height: 46, callback: selectSlot });
        });
        const moves = (APRENDIZAJE[pokemon.name] || []).filter(key => MOVIMIENTOS[key] && matchesSearch(MOVIMIENTOS[key].nombre, this.moveQuery));
        const visible = 6;
        if (!moves.length) this.addText(800, 255, 'Sin resultados', { fontSize: '16px', color: '#c5edc4' });
        const maxOffset = Math.max(0, moves.length - visible);
        this.moveListOffset = Math.max(0, Math.min(this.moveListOffset ?? 0, maxOffset));
        const scroll = delta => {
            const next = Math.max(0, Math.min(maxOffset, this.moveListOffset + delta));
            if (next !== this.moveListOffset) {
                this.moveListOffset = next;
                this.showMoveEditor();
            }
        };
        moves.slice(this.moveListOffset, this.moveListOffset + visible).forEach((key, index) => {
            const move = MOVIMIENTOS[key];
            const y = 125 + index * 57;
            const equipped = pokemon.moveset.includes(key);
            const [base, accent] = typePalette(move.tipo);
            const row = this.addElement(this.add.rectangle(800, y, 300, 50, equipped ? 0x45515a : base)
                .setStrokeStyle(1, accent).setInteractive({ useHandCursor: true }));
            const motif = this.addElement(this.add.graphics());
            paintTypeMotif(motif, move.tipo, 667, y);
            this.addText(687, y - 10, move.nombre, { fontSize: '14px', fontStyle: 'bold' }).setOrigin(0, 0.5);
            this.addText(687, y + 11, move.tipo + ' · ' + move.categoria + ' · ' + move.poder + ' P', {
                fontSize: '11px', color: '#c5edc4'
            }).setOrigin(0, 0.5);
            if (equipped) this.addText(936, y - 10, '✓', { fontSize: '15px', color: '#f5d982' });
            const equipMove = () => {
                showDetails(key);
                if (equipped) return;
                pokemon.moveset[this.selectedMoveSlot] = key;
                this.showMoveEditor();
            };
            row.on('pointerover', () => showDetails(key));
            row.on('pointerdown', equipMove);
            this.registerKeyboardControl({ x: 800, y, width: 300, height: 50, callback: equipMove });
        });
        const pageButton = (x, label, delta) => {
            const button = this.addElement(this.add.rectangle(x, 465, 85, 28, 0x477f9b)
                .setStrokeStyle(1, 0x9bb8c4).setInteractive({ useHandCursor: true }));
            this.addText(x, 465, label, { fontSize: '12px' });
            button.on('pointerdown', () => scroll(delta));
            this.registerKeyboardControl({ x, y: 465, width: 85, height: 28, callback: () => scroll(delta) });
        };
        pageButton(710, '▲ Subir', -1);
        pageButton(890, '▼ Bajar', 1);
        this.addText(800, 465, moves.length ? (this.moveListOffset + 1) + '–' + Math.min(moves.length, this.moveListOffset + visible) : '0', { fontSize: '11px' });
        this.menuWheelHandler = (pointer, objects, dx, dy) => {
            if (pointer.x >= 645 && dy) scroll(dy > 0 ? 1 : -1);
        };
        this.input.on('wheel', this.menuWheelHandler);
        this.addText(465, 530, 'Pasa el ratón para ver los detalles.', { fontSize: '12px', color: '#c5edc4' });
        this.buildButton(155, 550, 245, 38, 'PERSONALIZAR POKÉMON', () => this.showBuildEditor());
        this.createButton(500, 555, this.editingOpponent ? 'VOLVER AL RIVAL' : 'VOLVER AL MENÚ',
            () => this.editingOpponent ? this.showOpponentEditor() : this.showMainMenu());
        this.backAction = () => this.editingOpponent ? this.showOpponentEditor() : this.showMainMenu();
    }

        getPlayerMoves() {
        const moves = this.playerPokemon.moveset.map(key => MOVIMIENTOS[key] || STRUGGLE);
        return moves.some(move => availablePP(this.playerPokemon, move.key) > 0) ? moves : moves.map(() => STRUGGLE);
    }

    getEnemyMoves() {
    const moves = this.enemyPokemon.moveset.map(key => MOVIMIENTOS[key])
        .filter(move => move && availablePP(this.enemyPokemon, move.key) > 0);
    return moves.length ? moves : [STRUGGLE];
}

    
    useMove(moveIndex) {
        if (this.battleBusy || this.battleEnded) return;
        const playerMove = this.getPlayerMoves()[moveIndex];
        if (!playerMove || availablePP(this.playerPokemon, playerMove.key) <= 0) return;
        this.battleBusy = true;
        const finish = () => this.finishBattleTurn();
        const playerAction = () => this.performTurnAction('player', playerMove, finish);
        const switchIndex = this.chooseEnemySwitch();
        if (switchIndex !== -1) {
            this.completeSwitch('enemy', switchIndex, playerAction);
            return;
        }
        const enemyMove = this.chooseEnemyMove();
        const playerFirst = this.playerActsFirst(playerMove, enemyMove);
        const firstSide = playerFirst ? 'player' : 'enemy';
        const secondSide = playerFirst ? 'enemy' : 'player';
        const firstMove = playerFirst ? playerMove : enemyMove;
        const secondMove = playerFirst ? enemyMove : playerMove;
        this.presentBattleMessage('¡' + (playerFirst ? this.playerPokemon.name : this.enemyPokemon.name) + ' se mueve primero!');
        this.time.delayedCall(750, () => this.performTurnAction(firstSide, firstMove, () => {
            this.time.delayedCall(300, () => this.performTurnAction(secondSide, secondMove, finish));
        }));
    }

    // Comprueba si el movimiento acierta.
    moveHits(move, attacker, defender) {
        return moveHits(move, attacker, defender, Math.random, this.battleField);
    }

    handleContactFaint(attacker) {
        if (attacker.hp > 0) return false;
        this.time.delayedCall(900, () => {
            if (this.enemyPokemon.hp <= 0) this.enemyFainted();
            else this.playerFainted();
        });
        return true;
    }

    performStatusAwareMove(move, attacker, defender, resolve) {
        if (!move || attacker.hp <= 0) return;
        if (attacker.flinched) {
            attacker.flinched = false;
            this.battleMessage.setText('¡' + attacker.name + ' retrocedió!');
            return;
        }
        if (attacker.disabledTurns > 0 && attacker.disabledMove === move.key) {
            this.battleMessage.setText('¡' + move.nombre + ' está inutilizado!');
            return;
        }
        const action = beforeAction(attacker);
        if (!action.canAct) {
            this.playConditionEffect(attacker, attacker.status);
            this.battleMessage.setText(action.message);
            this.updateHPBars();
            return;
        }
        const confusion = checkConfusion(attacker);
        if (confusion.hurt) {
            const attack = this.getModifiedStat(attacker, 'atk');
            const defense = this.getModifiedStat(attacker, 'def');
            const damage = Math.max(1, Math.floor((Math.floor((2 * attacker.level / 5 + 2) * 40 * attack / defense / 50) + 2) * (85 + Math.floor(Math.random() * 16)) / 100));
            attacker.hp = Math.max(0, attacker.hp - damage);
            this.battleMessage.setText(confusion.message + ' ¡Se hirió a sí mismo!');
            this.updateHPBars();
            return;
        }
        if (!spendPP(attacker, move.key, !move.healFraction && move.key !== 'descanso' && defender.ability === 'Presión' ? 2 : 1)) return;
        if (ITEMS[attacker.item]?.choice && move.key !== 'esfuerzo') attacker.choiceMove = move.key;
        this.gameAudio?.effect(moveSound(move.tipo));
        if (move.poder > 0) {
            this.animateAttack(attacker, move);
            this.playAttackEffect(attacker, move);
        }
        const side = attacker === this.playerPokemon ? 'player' : 'enemy';
        if (move.hazard) {
            const placed = addHazard(this.hazards, otherSide(side), move.hazard);
            this.battleMessage.setText(placed ? '¡' + HAZARDS[move.hazard].name + ' quedó en el campo rival!' : '¡No se pueden colocar más capas!');
            this.syncHazardDisplay();
            return;
        }
        if (move.removeHazards === 'both') {
            if (!this.moveHits(move, attacker, defender)) {
                this.battleMessage.setText('¡Despejar falló!');
                return;
            }
            const removed = clearHazards(this.hazards);
            this.changeStatStage(defender, 'evasion', -1, attacker);
            this.battleMessage.setText(removed ? '¡Despejar eliminó las trampas de ambos lados!' : '¡' + attacker.name + ' usó Despejar!');
            this.syncHazardDisplay();
            return;
        }
        if (move.parting) {
            if (!this.moveHits(move, attacker, defender) || !this.hasReserve(side)) {
                this.battleMessage.setText('¡Última Palabra no tuvo efecto!');
                return;
            }
            this.changeStatStage(defender, 'atk', -1, attacker);
            this.changeStatStage(defender, 'spa', -1, attacker);
            this.pendingPivot = side;
            this.battleMessage.setText('¡' + attacker.name + ' usó Última Palabra!');
            return;
        }
        if (move.fieldEffect) {
            const message = setField(this.battleField, ...move.fieldEffect);
            this.battleMessage.setText(message || '¡' + move.nombre + ' no tuvo efecto!');
            this.syncFieldDisplay();
            return;
        }
        if (fieldBlocksPriority(this.battleField, defender, move)) {
            this.battleMessage.setText('¡El campo psíquico bloqueó el movimiento!');
            return;
        }
        if (move.efecto === 'confusion') {
            const applied = this.battleField?.terrain !== 'misty' || !fieldBlocksStatus(this.battleField, defender, 'confusion');
            const confused = applied && this.moveHits(move, attacker, defender) && confuse(defender);
            if (confused) this.playConditionEffect(defender, 'confusion');
            this.updateHPBars();
            this.battleMessage.setText(confused ? '¡' + defender.name + ' está confuso!' : '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        if (['Mutatipo', 'Líbero'].includes(attacker.ability) && !attacker.proteanUsed) {
            attacker.type = move.tipo;
            attacker.proteanUsed = true;
            this.playAbilityEffect(attacker);
        }
        const absorbStages = { ...defender.stages };
        if (absorbMove(defender, move)) {
            this.playStageDifferences(defender, absorbStages);
            this.playAbilityEffect(defender);
            this.battleMessage.setText('¡' + defender.name + ' activó ' + defender.ability + '!');
            this.updateHPBars();
            return;
        }
        if (move.healFraction) {
            const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor(attacker.maxHP * move.healFraction)));
            attacker.hp += healing;
            this.battleMessage.setText(healing
                ? `¡${attacker.name} recuperó ${healing} PS con ${move.nombre}!`
                : `¡${attacker.name} ya tiene todos sus PS!`);
            this.updateHPBars();
            return;
        }
        if (move.key === 'transformacion') {
            const transformed = transformPokemon(attacker, defender);
            this.battleMessage.setText(transformed
                ? `¡${attacker.name} se transformó en ${defender.name}!` : '¡Transformación no tuvo efecto!');
            return;
        }
        if (move.key === 'salpicadura') {
            this.battleMessage.setText(`¡${attacker.name} usó Salpicadura! No ocurrió nada.`);
            return;
        }
        if (move.key === 'descanso') {
            if (attacker.hp >= attacker.maxHP || attacker.status === 'sueno' || ['Espíritu Vital', 'Insomnio'].includes(attacker.ability) || fieldBlocksStatus(this.battleField, attacker, 'sueno')) {
                this.battleMessage.setText(`¡${move.nombre} no tuvo efecto!`);
                return;
            }
            attacker.hp = attacker.maxHP;
            attacker.status = 'sueno';
            attacker.statusTurns = 2;
            this.playConditionEffect(attacker, 'sueno');
            this.battleMessage.setText(`¡${attacker.name} recuperó sus PS y se durmió!`);
            this.updateHPBars();
            return;
        }
        const effect = STATUS_MOVES[move.key];
        if (effect && !move.poder) {
            if (!this.moveHits(move, attacker, defender)) {
                this.battleMessage.setText(`¡${attacker.name} falló!`);
                return;
            }
            const types = defender.type.split(' / ');
            const immune = (move.key === 'ondaTrueno' && getTypeEffectiveness(move.tipo, types) === 0) ||
                (move.key === 'somnifero' && types.includes('Planta'));
            const previousSourceStatus = attacker.status;
            const applied = !immune && applyBattleStatus(defender, effect.status, attacker, this.battleField);
            if (applied && defender.ability === 'Sincronía' && attacker.status !== previousSourceStatus) {
                this.playAbilityEffect(defender);
                this.playConditionEffect(attacker, attacker.status);
            }
            if (!applied && !immune && defender.ability === 'Inmunidad' && !defender.status &&
                ['veneno', 'toxico'].includes(effect.status) && !fieldBlocksStatus(this.battleField, defender, effect.status) &&
                !defender.type.split(' / ').some(t => ['Veneno', 'Acero'].includes(t))) this.playAbilityEffect(defender);
            if (applied) this.playConditionEffect(defender, effect.status);
            this.battleMessage.setText(applied
                ? `¡${defender.name} recibió el estado ${STATUS[effect.status].label.toLowerCase()}!`
                : `¡${move.nombre} no tuvo efecto!`);
            this.updateHPBars();
            return;
        }
        const previousHP = defender.hp;
        resolve.call(this, move);
        if (defender.itemTriggerMessage) {
            this.battleMessage.setText(this.battleMessage.text + '\n' + defender.itemTriggerMessage);
            defender.itemTriggerMessage = '';
        }
        if (defender.hp < previousHP) {
            if (move.key === 'desarme' && defender.hp > 0) {
                const removed = removeHeldItem(defender);
                if (removed.ability) this.showDamageAbility(defender, removed, move);
                if (removed.message) this.battleMessage.setText(this.battleMessage.text + '\n' + removed.message);
            }
            if (attacker.hp > 0 && move.cambiosPropios) {
                for (const [stat, amount] of Object.entries(move.cambiosPropios)) this.changeStatStage(attacker, stat, amount);
            }
            if (attacker.hp > 0 && move.subirTodo && Math.random() * 100 < move.subirTodo) {
                for (const stat of ['atk', 'def', 'spa', 'spd', 'spe']) this.changeStatStage(attacker, stat, 1);
            }
            if (defender.ability === 'Capa Tóxica' && move.categoria === 'fisico') {
                if (addHazard(this.hazards, side, 'toxic')) {
                    this.playAbilityEffect(defender);
                    this.battleMessage.setText(this.battleMessage.text + '\n¡Capa Tóxica esparció púas!');
                    this.syncHazardDisplay();
                }
            }
            if (move.removeHazards === 'own' && attacker.hp > 0 && clearHazards(this.hazards, side)) {
                this.battleMessage.setText(this.battleMessage.text + '\n¡Se retiraron las trampas del campo propio!');
                this.syncHazardDisplay();
            }
            if (move.drainFraction && attacker.hp > 0) {
                const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor((previousHP - defender.hp) * move.drainFraction)));
                attacker.hp += healing;
                if (healing) this.battleMessage.setText(this.battleMessage.text + '\n¡' + attacker.name + ' recuperó ' + healing + ' PS!');
            }
            if (move.confusionChance && defender.hp > 0 && !fieldBlocksStatus(this.battleField, defender, 'confusion') && Math.random() * 100 < move.confusionChance && confuse(defender)) {
                this.battleMessage.setText(this.battleMessage.text + '\n¡' + defender.name + ' está confuso!');
            }
            if (move.recoilFraction && !['Cabeza Roca', 'Muro Mágico'].includes(attacker.ability)) {
                const recoil = Math.max(1, Math.floor((previousHP - defender.hp) * move.recoilFraction));
                attacker.hp = Math.max(0, attacker.hp - recoil);
                this.battleMessage.setText(this.battleMessage.text + '\n¡El retroceso dañó a ' + attacker.name + '!');
            }
            if (this.battleSettings?.showDamage) {
                this.battleMessage.setText(this.battleMessage.text + `\nDaño: ${previousHP - defender.hp} PS`);
            }
            if (attacker.item === 'vidasfera' && attacker.ability !== 'Muro Mágico' && move.key !== 'esfuerzo') {
                attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 10)));
                this.battleMessage.setText(this.battleMessage.text + '\n¡Vidasfera consumió PS!');
            }
            const contactStatus = attacker.status;
            const contactStages = { ...defender.stages };
            const contactAbilities = afterContact(attacker, defender, move, this.battleField);
            this.playStageDifferences(defender, contactStages);
            if (attacker.status && attacker.status !== contactStatus) this.playConditionEffect(attacker, attacker.status);
            for (const [pokemon, ability] of contactAbilities) this.playAbilityEffect(pokemon, ability);
            if (move.atrapa && defender.hp > 0 && !['Fantasma'].some(type => defender.type.split(' / ').includes(type))) {
                defender.trappedBy = attacker;
            }
            if (move.bajaDefensa && defender.hp > 0 && Math.random() * 100 < move.bajaDefensa) {
                this.changeStatStage(defender, 'def', -1, attacker);
            }
            if (move.bajaDefensaEspecial && defender.hp > 0 && Math.random() * 100 < move.bajaDefensaEspecial) {
                this.changeStatStage(defender, 'spd', -(move.etapasDefensaEspecial ?? 1), attacker);
            }
            if (move.subeVelocidad && attacker.hp > 0 && Math.random() * 100 < move.subeVelocidad) {
                this.changeStatStage(attacker, 'spe', 1);
            }
            if (move.bajaVelocidad && defender.hp > 0 && Math.random() * 100 < move.bajaVelocidad) {
                this.changeStatStage(defender, 'spe', -1, attacker);
            }
            if (move.subeDefensa && attacker.hp > 0 && Math.random() * 100 < move.subeDefensa) {
                this.changeStatStage(attacker, 'def', 1);
            }
            if (move.subeAtaque && Math.random() * 100 < move.subeAtaque) {
                this.changeStatStage(attacker, 'atk', 1);
            }
            if (move.retroceso && defender.hp > 0 &&
                !['Fuerza Mental', 'Foco interno'].includes(defender.ability) &&
                Math.random() * 100 < move.retroceso) defender.flinched = true;
            if (move.key === 'esfuerzo') {
                attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 4)));
            }
            this.updateHPBars();
            if (move.pivot && attacker.hp > 0 && this.hasReserve(side)) this.pendingPivot = side;
        }
        if (effect && defender.hp > 0 && defender.hp < previousHP && Math.random() * 100 < effect.chance) {
            const previousSourceStatus = attacker.status;
            if (applyBattleStatus(defender, effect.status, attacker, this.battleField)) {
                if (defender.ability === 'Sincronía' && attacker.status !== previousSourceStatus) {
                    this.playAbilityEffect(defender);
                    this.playConditionEffect(attacker, attacker.status);
                }
                this.playConditionEffect(defender, effect.status);
                this.battleMessage.setText(this.battleMessage.text + `\n¡${defender.name}: ${STATUS[effect.status].label}!`);
                this.updateHPBars();
            }
        }
    }

    executePlayerMove(move) {
        this.performStatusAwareMove(move, this.playerPokemon, this.enemyPokemon, this.resolvePlayerMove);
    }

    resolvePlayerMove(move) {

            // Movimientos que modifican estadísticas.
    if (move.efecto === 'estadistica') {
        if (!this.moveHits(move, this.playerPokemon, this.enemyPokemon)) {
            this.battleMessage.setText(
                '¡El ataque de ' + this.playerPokemon.name + ' falló!'
            );
            return;
        }

        const target = move.objetivo === 'usuario'
            ? this.playerPokemon
            : this.enemyPokemon;

        const statNames = {
            atk: 'Ataque',
            def: 'Defensa',
            spa: 'Ataque Especial',
            spd: 'Defensa Especial',
            spe: 'Velocidad',
            accuracy: 'Precisión',
            evasion: 'Evasión'
        };

        const messages = [];

        for (const [stat, amount] of Object.entries(move.cambios)) {
            const applied = this.changeStatStage(target, stat, amount, this.playerPokemon);
            const statName = statNames[stat] || stat;

            if (applied > 0) {
                messages.push('¡' + statName + ' de ' + target.name + ' subió!');
            } else if (applied < 0) {
                messages.push('¡' + statName + ' de ' + target.name + ' bajó!');
            } else if (amount > 0) {
                messages.push('¡' + statName + ' de ' + target.name + ' no puede subir más!');
            } else {
                messages.push('¡' + statName + ' de ' + target.name + ' no puede bajar más!');
            }
        }

        this.battleMessage.setText(
            this.playerPokemon.name + ' usó ' + move.nombre + '!\n' +
            messages.join('\n')
        );

        return;
    }

        // Comprobación de precisión antes de calcular el daño.
        if (!this.moveHits(move, this.playerPokemon, this.enemyPokemon)) {
            this.battleMessage.setText(
                '¡El ataque de ' + this.playerPokemon.name + ' falló!'
            );
            return;
        }

        const effectiveness = getTypeEffectiveness(
            move.tipo,
            this.enemyPokemon.type.split(' / ')
        );

        if (effectiveness === 0) {
            this.battleMessage.setText(
                this.playerPokemon.name + ' usó ' + move.nombre +
                ', ¡pero no afecta a ' + this.enemyPokemon.name + '!'
            );
            return;
        }

               const result = this.calculateDamage(
            this.playerPokemon,
            this.enemyPokemon,
            move
        );

        const incoming = applyIncomingDamage(this.enemyPokemon, result.damage);
        this.showDamageAbility(this.enemyPokemon, incoming, move);
        const damage = incoming.damage;
        this.enemyPokemon.itemTriggerMessage = incoming.message;

        this.enemyPokemon.hp = Math.max(0, this.enemyPokemon.hp - damage);

       let effectivenessText = '';

if (effectiveness > 1) {
    effectivenessText = ' ¡Es supereficaz!';
} else if (effectiveness < 1) {
    effectivenessText = ' No es muy eficaz...';
}

if (result.critical) {
    effectivenessText += ' ¡Golpe crítico!';
}

        this.battleMessage.setText(
            this.playerPokemon.name + ' usó ' + move.nombre + '!' +
            effectivenessText
        );

        this.updateHPBars();
    }

    
executeEnemyMove(move) {
    this.performStatusAwareMove(move, this.enemyPokemon, this.playerPokemon, this.resolveEnemyMove);
}

resolveEnemyMove(move) {
    // Movimientos que modifican estadísticas.
    if (move.efecto === 'estadistica') {
        if (!this.moveHits(move, this.enemyPokemon, this.playerPokemon)) {
            this.battleMessage.setText(
                '¡El ataque de ' + this.enemyPokemon.name + ' falló!'
            );
            return;
        }

        const target = move.objetivo === 'usuario'
            ? this.enemyPokemon
            : this.playerPokemon;

        const statNames = {
            atk: 'Ataque',
            def: 'Defensa',
            spa: 'Ataque Especial',
            spd: 'Defensa Especial',
            spe: 'Velocidad',
            accuracy: 'Precisión',
            evasion: 'Evasión'
        };

        const messages = [];

        for (const [stat, amount] of Object.entries(move.cambios)) {
            const applied = this.changeStatStage(target, stat, amount, this.enemyPokemon);
            const statName = statNames[stat] || stat;

            if (applied > 0) {
                messages.push(
                    '¡' + statName + ' de ' + target.name + ' subió!'
                );
            } else if (applied < 0) {
                messages.push(
                    '¡' + statName + ' de ' + target.name + ' bajó!'
                );
            } else if (amount > 0) {
                messages.push(
                    '¡' + statName + ' de ' + target.name +
                    ' no puede subir más!'
                );
            } else {
                messages.push(
                    '¡' + statName + ' de ' + target.name +
                    ' no puede bajar más!'
                );
            }
        }

        this.battleMessage.setText(
            this.enemyPokemon.name + ' usó ' + move.nombre + '!\n' +
            messages.join('\n')
        );

        return;
    }

    // Los movimientos que no causan daño todavía no se ejecutan aquí.
    if (!move.poder || move.poder <= 0) {
        return;
    }

    if (!this.moveHits(move, this.enemyPokemon, this.playerPokemon)) {
        this.battleMessage.setText(
            '¡El ataque de ' + this.enemyPokemon.name + ' falló!'
        );
        return;
    }

    const result = this.calculateDamage(
        this.enemyPokemon,
        this.playerPokemon,
        move
    );

    const incoming = applyIncomingDamage(this.playerPokemon, result.damage);
    this.showDamageAbility(this.playerPokemon, incoming, move);
    const damage = incoming.damage;
    this.playerPokemon.itemTriggerMessage = incoming.message;

    this.playerPokemon.hp = Math.max(
        0,
        this.playerPokemon.hp - damage
    );

    let effectivenessText = '';

    if (result.effectiveness === 0) {
        effectivenessText = ' ¡Pero no afecta!';
    } else if (result.effectiveness > 1) {
        effectivenessText = ' ¡Es supereficaz!';
    } else if (result.effectiveness < 1) {
        effectivenessText = ' No es muy eficaz...';
    }

    if (result.critical) {
        effectivenessText += ' ¡Golpe crítico!';
    }

    this.battleMessage.setText(
        this.enemyPokemon.name + ' usó ' +
        move.nombre + '!' + effectivenessText
    );

    this.updateHPBars();
}


    finishBattleTurn() {
        if (this.battleEnded) return;

        const messages = [];
        for (const pokemon of [this.playerPokemon, this.enemyPokemon]) {
            pokemon.flinched = false;
            if (pokemon.disabledTurns > 0) pokemon.disabledTurns--;
            const damage = residualDamage(pokemon);
            if (damage) {
                this.playConditionEffect(pokemon, pokemon.status);
                pokemon.hp = Math.max(0, pokemon.hp - damage);
                messages.push(`${pokemon.name} perdió ${damage} PS por ${STATUS[pokemon.status].label.toLowerCase()}.`);
            }
            const abilityMessage = endTurnAbility(pokemon);
            if (abilityMessage) messages.push(abilityMessage);
            const healing = itemEndTurn(pokemon);
            messages.push(...fieldEndTurn(this.battleField, pokemon));
            if (healing) messages.push(`${pokemon.name} recuperó ${healing} PS con Restos.`);
            const berry = consumeBerry(pokemon);
            if (berry) messages.push(berry);
            if (pokemon.hp > 0 && pokemon.ability === 'Impulso' && this.changeStatStage(pokemon, 'spe', 1)) {
                this.playAbilityEffect(pokemon);
                messages.push(`¡Impulso aumentó la velocidad de ${pokemon.name}!`);
            }
        }
        messages.push(...tickField(this.battleField));
        this.syncFieldDisplay();
        if (messages.length) {
            this.updateHPBars();
            this.presentBattlePages(messages.join('\n'), () => {
                if (this.battleEnded) return;
                if (this.enemyPokemon.hp <= 0) return this.enemyFainted();
                if (this.playerPokemon.hp <= 0) return this.playerFainted();
                this.readyForNextTurn();
            });
            return;
        }
        this.readyForNextTurn();
    }

    readyForNextTurn() {
        if (this.battleEnded) return;
        this.showBattle('¿Qué hará ' + this.playerPokemon.name + '?');
        this.battleBusy = false;
    }

    enemyFainted() {
        if (this.battleEnded) return;
        this.enemyPokemon.hp = 0;
        this.playFaintReturn(this.battleEnemySprite, [720, 205], 'enemy');
        this.presentBattleMessage('¡' + this.enemyPokemon.name + ' se ha debilitado!');
        const nextIndex = this.chooseReplacement('enemy');
        if (nextIndex === -1) {
            this.time.delayedCall(BATTLE_PACING.faint, () => this.endBattle(true));
            return;
        }
        this.time.delayedCall(BATTLE_PACING.faint, () => this.completeSwitch('enemy', nextIndex, () => this.readyForNextTurn()));
    }

    enemyTurn() {
        if (this.battleEnded) return;
        const move = this.chooseEnemyMove();
        this.performTurnAction('enemy', move, () => {
            this.time.delayedCall(700, () => this.finishBattleTurn());
        });
    }

    playerFainted() {
        if (this.battleEnded) return;

        this.playerPokemon.hp = 0;
        this.playFaintReturn(this.battlePlayerSprite, [290, 330], 'player');

        this.presentBattleMessage(
            '¡' + this.playerPokemon.name + ' se ha debilitado!'
        );

        const nextIndex = this.playerTeam.findIndex(pokemon => pokemon.hp > 0);

        if (nextIndex === -1) {
            this.time.delayedCall(BATTLE_PACING.faint, () => this.endBattle(false));
            return;
        }

        this.time.delayedCall(BATTLE_PACING.faint, () => {
            this.openPartySelection(true);
        });
    }

    endBattle(victory) {
        this.battleEnded = true;
        this.battleBusy = true;

        this.battleMessage.setText(
            victory
                ? '¡Has derrotado a todo el equipo rival!'
                : '¡Todos tus Pokémon han sido debilitados!'
        );

        this.addElement(
            this.add.rectangle(500, 300, 460, 160, 0x172d3b, 0.98)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.addText(500, 255, victory ? '¡VICTORIA!' : 'DERROTA', {
            fontSize: '36px',
            fontStyle: 'bold',
            color: victory ? '#f5d982' : '#ff9a9a'
        });

        this.addText(500, 300,
            victory
                ? '¡El equipo rival se ha quedado sin Pokémon!'
                : '¡Tu equipo se ha quedado sin Pokémon!', {
                fontSize: '14px',
                color: '#ffffff'
            }
        );

        this.createButton(500, 355, 'VOLVER AL MENÚ', () => {
            this.showMainMenu();
        });
    }

    createButton(x, y, label, callback) {
        this.buildButton(x, y, 290, 43, label, callback);
    }

    showMessage(message) {
        const popup = this.addText(500, 575, message, {
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#fff2b0',
            backgroundColor: '#172d3b',
            padding: { x: 12, y: 7 }
        });

        this.time.delayedCall(1800, () => popup.destroy());
    }
}

Object.assign(MainScene.prototype, modalUI);
Object.assign(MainScene.prototype, customizationUI);
Object.assign(MainScene.prototype, battleIndicatorsUI);
Object.assign(MainScene.prototype, teamUI);
Object.assign(MainScene.prototype, regionUI);
Object.assign(MainScene.prototype, opponentUI);
Object.assign(MainScene.prototype, doublesUI);
Object.assign(MainScene.prototype, visualUI);
Object.assign(MainScene.prototype, fieldUI);
Object.assign(MainScene.prototype, hazardUI);
Object.assign(MainScene.prototype, battleSettingsUI);
Object.assign(MainScene.prototype, audioUI);
Object.assign(MainScene.prototype, attackEffects);
Object.assign(MainScene.prototype, conditionEffects);
Object.assign(MainScene.prototype, entryEffects);
Object.assign(MainScene.prototype, signatureEffects);

const config = {
    type: Phaser.AUTO,
    width: 1000,
    height: 600,
    backgroundColor: '#202b38',
    parent: 'game',
    scene: MainScene,
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

new Phaser.Game(config);

