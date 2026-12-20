
import Phaser from 'phaser';
import './style.css';
import { getTypeEffectiveness } from './data/types.js';
import { MOVIMIENTOS } from './data/moves.js';

const POKEMON = [
    { name: 'Pikachu', type: 'Eléctrico', level: 50, color: 0xf5d34e, id: 25, stats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 } },
    { name: 'Charizard', type: 'Fuego / Volador', level: 50, color: 0xe58a45, id: 6, stats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 } },
    { name: 'Blastoise', type: 'Agua', level: 50, color: 0x609bd2, id: 9, stats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 } },
    { name: 'Venusaur', type: 'Planta / Veneno', level: 50, color: 0x65a66b, id: 3, stats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 } },
    { name: 'Gengar', type: 'Fantasma / Veneno', level: 50, color: 0x9174b5, id: 94, stats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 } },
    { name: 'Lucario', type: 'Lucha / Acero', level: 50, color: 0x6598bb, id: 448, stats: { hp: 70, atk: 110, def: 70, spa: 115, spd: 70, spe: 90 } },
    { name: 'Garchomp', type: 'Dragón / Tierra', level: 50, color: 0x7794bc, id: 445, stats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 } },
    { name: 'Eevee', type: 'Normal', level: 50, color: 0xb78c60, id: 133, stats: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 } },
    { name: 'Snorlax', type: 'Normal', level: 50, color: 0x688b9c, id: 143, stats: { hp: 160, atk: 110, def: 65, spa: 65, spd: 110, spe: 30 } },
    { name: 'Gardevoir', type: 'Psíquico / Hada', level: 50, color: 0x75b9a0, id: 282, stats: { hp: 68, atk: 65, def: 65, spa: 125, spd: 115, spe: 80 } },
    { name: 'Greninja', type: 'Agua / Siniestro', level: 50, color: 0x5488bd, id: 658, stats: { hp: 72, atk: 95, def: 67, spa: 103, spd: 71, spe: 122 } },
    { name: 'Arcanine', type: 'Fuego', level: 50, color: 0xe49b53, id: 59, stats: { hp: 90, atk: 110, def: 80, spa: 100, spd: 80, spe: 95 } }
];

const ENEMY_TEAM_NAMES = [
    'Gengar', 'Lucario', 'Charizard',
    'Snorlax', 'Greninja', 'Garchomp'
];

class MainScene extends Phaser.Scene {
    constructor() {
        super('MainScene');
        this.team = [];
        this.selectedPokemon = null;
        this.battleBusy = false;
    }

    preload() {
        POKEMON.forEach(pokemon => {
            this.load.image(
                pokemon.name,
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`
            );
            this.load.image(
                pokemon.name + '_back',
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${pokemon.id}.png`
            );
        });

        this.load.on('loaderror', file => {
            console.warn('No se pudo cargar:', file.key);
        });
    }

    create() {
        this.drawBackground();
        this.showMainMenu();
    }

    drawBackground() {
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x75c9e8, 0x75c9e8, 0xc5edc4, 0xc5edc4, 1);
        bg.fillRect(0, 0, 1000, 600);
        bg.fillStyle(0xffe99a);
        bg.fillCircle(850, 90, 45);
        bg.fillStyle(0x8bb8a1);
        bg.fillTriangle(0, 360, 220, 120, 440, 360);
        bg.fillTriangle(350, 360, 650, 130, 950, 360);
        bg.fillStyle(0x478b58);
        bg.fillRect(0, 360, 1000, 240);
        bg.fillStyle(0x70b75f);
        bg.fillRect(0, 360, 1000, 14);
    }

    clearScreen() {
        if (this.screenElements) {
            this.screenElements.forEach(element => {
                if (element && element.destroy) element.destroy();
            });
        }
        this.screenElements = [];
        this.detailElements = [];
        this.teamSlots = [];
    }

    addElement(element) {
        this.screenElements.push(element);
        return element;
    }

    addText(x, y, text, options = {}) {
        return this.addElement(
            this.add.text(x, y, text, {
                fontFamily: 'Arial',
                fontSize: '18px',
                color: '#ffffff',
                ...options
            }).setOrigin(0.5)
        );
    }

    showMainMenu() {
        this.clearScreen();

        this.addElement(
            this.add.rectangle(500, 300, 440, 480, 0x172d3b, 0.96)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.addText(500, 175, 'POKÉMON', {
            fontSize: '52px',
            fontStyle: 'bold'
        });

        this.addText(500, 230, 'JUGADOR CONTRA JUGADOR', {
            fontSize: '20px',
            color: '#f5d982',
            letterSpacing: 4
        });

        this.createButton(500, 310, 'COMBATE INDIVIDUAL', () => {
            if (this.team.length === 0) {
                this.showMessage('Primero elegí tu equipo Pokémon');
            } else {
                this.startBattle();
            }
        });

        this.createButton(500, 370, 'COMBATE DOBLE', () => {
            this.showMessage('El combate doble llegará más adelante');
        });

        this.createButton(500, 430, 'POKÉMON', () => {
            this.showPokemonSelection();
        });

        this.createButton(500, 490, 'OPCIONES', () => {
            this.showMessage('Opciones');
        });
    }

    showPokemonSelection() {
        this.clearScreen();

        this.addElement(
            this.add.rectangle(500, 300, 950, 550, 0x172d3b, 0.97)
                .setStrokeStyle(4, 0xe8d49b)
        );

        this.addText(500, 45, 'SELECCIÓN DE POKÉMON', {
            fontSize: '30px',
            fontStyle: 'bold',
            color: '#f5d982'
        });

        this.addText(290, 95, 'POKÉMON DISPONIBLES', {
            fontSize: '17px',
            fontStyle: 'bold'
        });

        this.addText(790, 95, 'TU EQUIPO', {
            fontSize: '17px',
            fontStyle: 'bold'
        });

        POKEMON.forEach((pokemon, index) => {
            const col = index % 3;
            const row = Math.floor(index / 3);
            const x = 115 + col * 175;
            const y = 155 + row * 95;

            const card = this.addElement(
                this.add.rectangle(x, y, 160, 80, pokemon.color)
                    .setStrokeStyle(3, 0xffffff)
                    .setInteractive({ useHandCursor: true })
            );

            this.addElement(
                this.add.image(x - 48, y, pokemon.name).setScale(0.65)
            );

            this.addText(x + 27, y - 17, pokemon.name, {
                fontSize: '14px',
                fontStyle: 'bold',
                color: '#172d3b'
            });

            this.addText(x + 27, y + 7, pokemon.type, {
                fontSize: '10px',
                color: '#172d3b'
            });

            this.addText(x + 27, y + 25, 'Nivel ' + pokemon.level, {
                fontSize: '10px',
                color: '#172d3b'
            });

            card.on('pointerover', () => card.setStrokeStyle(5, 0xffe99a));
            card.on('pointerout', () => card.setStrokeStyle(3, 0xffffff));

            card.on('pointerdown', () => {
                this.selectedPokemon = pokemon;
                this.showPokemonDetails(pokemon);
                this.addPokemon(pokemon);
            });
        });

        this.teamSlots = [];

        for (let i = 0; i < 6; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = 695 + col * 190;
            const y = 155 + row * 58;

            const slot = this.addElement(
                this.add.rectangle(x, y, 175, 47, 0x35566a)
                    .setStrokeStyle(2, 0x9bb8c4)
                    .setInteractive({ useHandCursor: true })
            );

            const label = this.addText(x, y, (i + 1) + '. Vacío', {
                fontSize: '14px'
            });

            slot.on('pointerdown', () => this.removePokemon(i));
            this.teamSlots.push({ slot, label });
        }

        this.updateTeamDisplay();

        this.addElement(
            this.add.rectangle(790, 430, 365, 175, 0x263f50)
                .setStrokeStyle(2, 0x9bb8c4)
        );

        this.addText(790, 357, 'INFORMACIÓN DEL POKÉMON', {
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#f5d982'
        });

        this.showPokemonDetails(this.selectedPokemon);

        this.addText(300, 520,
            'Hacé clic en un Pokémon para ver sus datos y agregarlo.',
            { fontSize: '12px', color: '#c5edc4' }
        );

        this.createButton(190, 565, 'VOLVER', () => this.showMainMenu());

        this.createButton(810, 565, 'CONFIRMAR EQUIPO', () => {
            if (this.team.length === 0) {
                this.showMessage('Primero elegí algún Pokémon');
            } else {
                this.showMessage('Equipo guardado: ' + this.team.length + '/6');
            }
        });
    }

    showPokemonDetails(pokemon) {
        if (!this.detailElements) this.detailElements = [];

        this.detailElements.forEach(element => {
            element.destroy();
            this.screenElements = this.screenElements.filter(item => item !== element);
        });

        this.detailElements = [];

        const addDetail = element => {
            this.detailElements.push(element);
            this.screenElements.push(element);
            return element;
        };

        if (!pokemon) {
            addDetail(
                this.add.text(790, 430, 'Seleccioná un Pokémon para ver sus datos.', {
                    fontFamily: 'Arial',
                    fontSize: '13px',
                    color: '#c5edc4',
                    align: 'center',
                    wordWrap: { width: 300 }
                }).setOrigin(0.5)
            );
            return;
        }

        const stats = pokemon.stats;
        addDetail(this.add.image(660, 445, pokemon.name).setScale(1.35));

        addDetail(
            this.add.text(825, 385, pokemon.name + ' - Nivel ' + pokemon.level, {
                fontFamily: 'Arial',
                fontSize: '18px',
                fontStyle: 'bold',
                color: '#f5d982'
            }).setOrigin(0.5)
        );

        addDetail(
            this.add.text(825, 410, pokemon.type, {
                fontFamily: 'Arial',
                fontSize: '13px',
                color: '#c5edc4'
            }).setOrigin(0.5)
        );

        const statStyle = {
            fontFamily: 'Arial',
            fontSize: '12px',
            color: '#ffffff'
        };

        [
            ['PS: ' + stats.hp, 790, 445],
            ['Ataque: ' + stats.atk, 790, 468],
            ['Defensa: ' + stats.def, 790, 491],
            ['At. Esp.: ' + stats.spa, 900, 445],
            ['Def. Esp.: ' + stats.spd, 900, 468],
            ['Velocidad: ' + stats.spe, 900, 491]
        ].forEach(([text, x, y]) => {
            addDetail(this.add.text(x, y, text, statStyle).setOrigin(0.5));
        });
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
                slot.label.setText((index + 1) + '. ' + pokemon.name);
                slot.label.setColor('#172d3b');
            } else {
                slot.slot.setFillStyle(0x35566a);
                slot.label.setText((index + 1) + '. Vacío');
                slot.label.setColor('#ffffff');
            }
        });
    }

    createBattlePokemon(pokemon) {
        const maxHP = pokemon.stats.hp * 2 + 60;

        return {
            ...pokemon,
            stats: { ...pokemon.stats },
            maxHP,
            hp: maxHP
        };
    }

    startBattle() {
        if (this.team.length === 0) {
            this.showMessage('Primero elegí tu equipo Pokémon');
            return;
        }

        this.playerTeam = this.team.map(pokemon =>
            this.createBattlePokemon(pokemon)
        );

        this.enemyTeam = ENEMY_TEAM_NAMES.map(name => {
            const pokemon = POKEMON.find(p => p.name === name);
            return this.createBattlePokemon(pokemon);
        });

        this.playerActiveIndex = 0;
        this.enemyActiveIndex = 0;
        this.playerPokemon = this.playerTeam[this.playerActiveIndex];
        this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];
        this.enemyTypes = this.enemyPokemon.type.split(' / ');
        this.battleBusy = false;
        this.battleEnded = false;

        this.showBattle('¡' + this.playerPokemon.name + ', adelante!');
    }

    showBattle(message = null) {
        this.clearScreen();

        this.playerPokemon = this.playerTeam[this.playerActiveIndex];
        this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];
        this.enemyTypes = this.enemyPokemon.type.split(' / ');

        this.addElement(this.add.ellipse(290, 340, 300, 90, 0x438c52, 0.85));
        this.addElement(this.add.ellipse(720, 205, 260, 65, 0x438c52, 0.85));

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

        this.addElement(this.add.image(720, 205, this.enemyPokemon.name).setScale(2.5));

        const playerTexture = this.textures.exists(this.playerPokemon.name + '_back')
            && this.textures.get(this.playerPokemon.name + '_back').key !== '__MISSING'
            ? this.playerPokemon.name + '_back'
            : this.playerPokemon.name;

        this.addElement(this.add.image(290, 340, playerTexture).setScale(2.7));

        this.addText(600, 112, 'PS', { fontSize: '14px', fontStyle: 'bold' });
        this.addText(105, 112, 'PS', { fontSize: '14px', fontStyle: 'bold' });

        this.enemyHPBar = this.createHPBar(650, 125, 230);
        this.playerHPBar = this.createHPBar(155, 125, 230);

        this.enemyHPText = this.addText(790, 145, '', {
            fontSize: '12px',
            color: '#ffffff'
        });

        this.playerHPText = this.addText(295, 145, '', {
            fontSize: '12px',
            color: '#ffffff'
        });

        this.updateHPBars();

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

        this.createMoveButton(280, 505, 'PLACAJE', 0);
        this.createMoveButton(720, 505, 'ATAQUE RÁPIDO', 1);
        this.createMoveButton(280, 555, 'GOLPE FUERTE', 2);
        this.createMoveButton(720, 555, 'RECUPERACIÓN', 3);

        this.createSmallBattleButton(380, 590, 'CAMBIAR POKÉMON', () => {
            this.openPartySelection(false);
        });

        this.createSmallBattleButton(650, 590, 'VOLVER AL MENÚ', () => {
            this.showMainMenu();
        });
    }

    createHPBar(x, y, width) {
        this.addElement(
            this.add.rectangle(x, y, width, 16, 0x35404a)
                .setOrigin(0, 0.5)
                .setStrokeStyle(2, 0xffffff)
        );

        return this.addElement(
            this.add.rectangle(x + 2, y, width - 4, 10, 0x58d66d)
                .setOrigin(0, 0.5)
        );
    }

    updateHPBars() {
        if (!this.playerHPBar || !this.enemyHPBar) return;

        const enemyRatio = Math.max(0, this.enemyPokemon.hp / this.enemyPokemon.maxHP);
        const playerRatio = Math.max(0, this.playerPokemon.hp / this.playerPokemon.maxHP);

        this.enemyHPBar.setSize(226 * enemyRatio, 10);
        this.playerHPBar.setSize(226 * playerRatio, 10);

        this.enemyHPBar.setFillStyle(
            enemyRatio > 0.5 ? 0x58d66d : enemyRatio > 0.2 ? 0xf0ce45 : 0xe65b51
        );

        this.playerHPBar.setFillStyle(
            playerRatio > 0.5 ? 0x58d66d : playerRatio > 0.2 ? 0xf0ce45 : 0xe65b51
        );

        if (this.enemyHPText) {
            this.enemyHPText.setText(this.enemyPokemon.hp + ' / ' + this.enemyPokemon.maxHP);
        }

        if (this.playerHPText) {
            this.playerHPText.setText(this.playerPokemon.hp + ' / ' + this.playerPokemon.maxHP);
        }
    }

    createMoveButton(x, y, label, moveIndex) {
        const button = this.addElement(
            this.add.rectangle(x, y, 300, 43, 0x477f9b)
                .setStrokeStyle(2, 0xd8e9c7)
                .setInteractive({ useHandCursor: true })
        );

        this.addText(x, y, label, {
            fontSize: '15px',
            fontStyle: 'bold'
        });

        button.on('pointerover', () => {
            if (!this.battleBusy && !this.battleEnded) {
                button.setFillStyle(0x68a9b8);
            }
        });

        button.on('pointerout', () => button.setFillStyle(0x477f9b));
        button.on('pointerdown', () => this.useMove(moveIndex));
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
                this.add.image(x - 160, y, pokemon.name).setScale(1.1)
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

        const previousPokemon = this.playerPokemon;
        this.playerActiveIndex = index;
        this.playerPokemon = pokemon;

        const message = mandatory
            ? '¡' + pokemon.name + ', adelante!'
            : '¡' + previousPokemon.name + ', volvé! ¡' + pokemon.name + ', adelante!';

        this.showBattle(message);

        if (mandatory) {
            this.battleBusy = false;
        } else {
            this.battleBusy = true;
            this.time.delayedCall(900, () => this.enemyTurn());
        }
    }

    getPlayerMoves() {
        return [
            MOVIMIENTOS.placaje,
            MOVIMIENTOS.ataqueRapido,
            MOVIMIENTOS.golpeFuerte,
            MOVIMIENTOS.recuperacion
        ];
    }

    getEnemyMoves() {
        if (this.enemyPokemon.name === 'Gengar') {
            return [
                MOVIMIENTOS.bolaSombra,
                MOVIMIENTOS.lenguetazo,
                MOVIMIENTOS.bombaLodo
            ];
        }

        return [
            MOVIMIENTOS.placaje,
            MOVIMIENTOS.ataqueRapido,
            MOVIMIENTOS.golpeFuerte
        ];
    }

    chooseEnemyMove() {
        return Phaser.Utils.Array.GetRandom(this.getEnemyMoves());
    }

    playerActsFirst(playerMove, enemyMove) {
        const playerPriority = playerMove.prioridad ?? 0;
        const enemyPriority = enemyMove.prioridad ?? 0;

        if (playerPriority > enemyPriority) return true;
        if (playerPriority < enemyPriority) return false;

        const playerSpeed = this.playerPokemon.stats.spe;
        const enemySpeed = this.enemyPokemon.stats.spe;

        if (playerSpeed > enemySpeed) return true;
        if (playerSpeed < enemySpeed) return false;

        return Math.random() < 0.5;
    }

    useMove(moveIndex) {
        if (this.battleBusy || this.battleEnded) return;

        const playerMove = this.getPlayerMoves()[moveIndex];
        if (!playerMove) return;

        this.battleBusy = true;

        const enemyMove = this.chooseEnemyMove();
        const playerFirst = this.playerActsFirst(playerMove, enemyMove);

        if (playerFirst) {
            this.battleMessage.setText(
                '¡' + this.playerPokemon.name + ' se mueve primero!'
            );

            this.time.delayedCall(500, () => {
                this.executePlayerMove(playerMove);

                if (this.enemyPokemon.hp <= 0) {
                    this.time.delayedCall(900, () => this.enemyFainted());
                    return;
                }

                this.time.delayedCall(800, () => {
                    this.executeEnemyMove(enemyMove);

                    if (this.playerPokemon.hp <= 0) {
                        this.time.delayedCall(900, () => this.playerFainted());
                        return;
                    }

                    this.finishBattleTurn();
                });
            });
        } else {
            this.battleMessage.setText(
                '¡' + this.enemyPokemon.name + ' se mueve primero!'
            );

            this.time.delayedCall(500, () => {
                this.executeEnemyMove(enemyMove);

                if (this.playerPokemon.hp <= 0) {
                    this.time.delayedCall(900, () => this.playerFainted());
                    return;
                }

                this.time.delayedCall(800, () => {
                    this.executePlayerMove(playerMove);

                    if (this.enemyPokemon.hp <= 0) {
                        this.time.delayedCall(900, () => this.enemyFainted());
                        return;
                    }

                    this.finishBattleTurn();
                });
            });
        }
    }

    // Comprueba si el movimiento acierta.
    // Un movimiento con 100 de precisión siempre acierta.
    moveHits(move) {
        const accuracy = move.precision ?? 100;

        if (accuracy >= 100) return true;
        if (accuracy <= 0) return false;

        return Math.random() * 100 < accuracy;
    }

    executePlayerMove(move) {
        // Los movimientos de curación no necesitan tirar precisión.
        if (move.efecto === 'curacion') {
            const healing = Math.min(
                55,
                this.playerPokemon.maxHP - this.playerPokemon.hp
            );

            this.playerPokemon.hp += healing;

            this.battleMessage.setText(
                healing > 0
                    ? this.playerPokemon.name + ' usó ' + move.nombre +
                      ' y recuperó ' + healing + ' PS.'
                    : this.playerPokemon.name + ' ya tiene todos sus PS.'
            );

            this.updateHPBars();
            return;
        }

        // Comprobación de precisión antes de calcular el daño.
        if (!this.moveHits(move)) {
            this.battleMessage.setText(
                '¡El ataque de ' + this.playerPokemon.name + ' falló!'
            );
            return;
        }

        const effectiveness = getTypeEffectiveness(
            move.tipo,
            this.enemyTypes
        );

        if (effectiveness === 0) {
            this.battleMessage.setText(
                this.playerPokemon.name + ' usó ' + move.nombre +
                ', ¡pero no afecta a ' + this.enemyPokemon.name + '!'
            );
            return;
        }

        const isSpecial = move.categoria === 'especial';

        const attackStat = isSpecial
            ? this.playerPokemon.stats.spa
            : this.playerPokemon.stats.atk;

        const defenseStat = isSpecial
            ? this.enemyPokemon.stats.spd
            : this.enemyPokemon.stats.def;

        const damage = Math.max(
            1,
            Math.floor(
                move.poder *
                (attackStat / defenseStat) *
                0.55 *
                effectiveness
            )
        );

        this.enemyPokemon.hp = Math.max(0, this.enemyPokemon.hp - damage);

        let effectivenessText = '';

        if (effectiveness > 1) {
            effectivenessText = ' ¡Es supereficaz!';
        } else if (effectiveness < 1) {
            effectivenessText = ' No es muy eficaz...';
        }

        this.battleMessage.setText(
            this.playerPokemon.name + ' usó ' + move.nombre + '!' +
            effectivenessText
        );

        this.updateHPBars();
    }

    executeEnemyMove(move) {
        // Comprobación de precisión del movimiento rival.
        if (!this.moveHits(move)) {
            this.battleMessage.setText(
                '¡El ataque de ' + this.enemyPokemon.name + ' falló!'
            );
            return;
        }

        const isSpecial = move.categoria === 'especial';

        const attackStat = isSpecial
            ? this.enemyPokemon.stats.spa
            : this.enemyPokemon.stats.atk;

        const defenseStat = isSpecial
            ? this.playerPokemon.stats.spd
            : this.playerPokemon.stats.def;

        const playerTypes = this.playerPokemon.type.split(' / ');

        const effectiveness = getTypeEffectiveness(
            move.tipo,
            playerTypes
        );

        let damage = 0;
        let effectivenessText = '';

        if (effectiveness > 0) {
            damage = Math.max(
                1,
                Math.floor(
                    move.poder *
                    (attackStat / defenseStat) *
                    0.55 *
                    effectiveness
                )
            );

            this.playerPokemon.hp = Math.max(
                0,
                this.playerPokemon.hp - damage
            );
        }

        if (effectiveness === 0) {
            effectivenessText = ' ¡Pero no afecta!';
        } else if (effectiveness > 1) {
            effectivenessText = ' ¡Es supereficaz!';
        } else if (effectiveness < 1) {
            effectivenessText = ' No es muy eficaz...';
        }

        this.battleMessage.setText(
            this.enemyPokemon.name + ' usó ' +
            move.nombre + '!' + effectivenessText
        );

        this.updateHPBars();
    }

    finishBattleTurn() {
        if (this.battleEnded) return;

        this.battleMessage.setText(
            '¿Qué hará ' + this.playerPokemon.name + '?'
        );

        this.battleBusy = false;
    }

    enemyFainted() {
        if (this.battleEnded) return;

        this.enemyPokemon.hp = 0;

        this.battleMessage.setText(
            '¡' + this.enemyPokemon.name + ' se ha debilitado!'
        );

        const nextIndex = this.enemyTeam.findIndex(pokemon => pokemon.hp > 0);

        if (nextIndex === -1) {
            this.time.delayedCall(1000, () => this.endBattle(true));
            return;
        }

        this.time.delayedCall(1100, () => {
            this.enemyActiveIndex = nextIndex;
            this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];

            this.showBattle(
                '¡El rival envía a ' + this.enemyPokemon.name + '!'
            );

            this.battleBusy = false;
        });
    }

    enemyTurn() {
        if (this.battleEnded) return;

        this.playerPokemon = this.playerTeam[this.playerActiveIndex];
        this.enemyPokemon = this.enemyTeam[this.enemyActiveIndex];

        const move = this.chooseEnemyMove();
        this.executeEnemyMove(move);

        if (this.playerPokemon.hp <= 0) {
            this.time.delayedCall(900, () => this.playerFainted());
            return;
        }

        this.time.delayedCall(700, () => {
            this.battleMessage.setText(
                '¿Qué hará ' + this.playerPokemon.name + '?'
            );

            this.battleBusy = false;
        });
    }

    playerFainted() {
        if (this.battleEnded) return;

        this.playerPokemon.hp = 0;

        this.battleMessage.setText(
            '¡' + this.playerPokemon.name + ' se ha debilitado!'
        );

        const nextIndex = this.playerTeam.findIndex(pokemon => pokemon.hp > 0);

        if (nextIndex === -1) {
            this.time.delayedCall(1000, () => this.endBattle(false));
            return;
        }

        this.time.delayedCall(1100, () => {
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
        const button = this.addElement(
            this.add.rectangle(x, y, 290, 43, 0x477f9b)
                .setStrokeStyle(2, 0xd8e9c7)
                .setInteractive({ useHandCursor: true })
        );

        const text = this.addText(x, y, label, {
            fontSize: '15px',
            fontStyle: 'bold'
        });

        button.on('pointerover', () => {
            button.setFillStyle(0x68a9b8);
            text.setColor('#fff2b0');
        });

        button.on('pointerout', () => {
            button.setFillStyle(0x477f9b);
            text.setColor('#ffffff');
        });

        button.on('pointerdown', callback);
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
