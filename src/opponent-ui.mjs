import { POKEMON, MOVIMIENTOS_INICIALES } from './data/species.mjs';
import { MOVIMIENTOS } from './data/moves.js';
import { readOpponent, writeOpponent, opponentPokemon } from './data/opponent.mjs';
import { getLevel } from './data/customization.mjs';
import { matchesSearch } from './data/search.mjs';

export const opponentUI = {
    openOpponentEditor() {
        this.opponentSettings = readOpponent(POKEMON, MOVIMIENTOS_INICIALES, MOVIMIENTOS);
        this.opponentSlot = 0;
        this.opponentOffset = 0;
        this.opponentQuery = '';
        this.editingOpponent = true;
        this.showOpponentEditor();
    },
    showOpponentEditor() {
        this.editingOpponent = true;
        const settings = this.opponentSettings;
        const selected = settings.members[this.opponentSlot];
        this.buildPanel('EQUIPO RIVAL');
        this.buildButton(260, 94, 390, 38, 'Modo · ' + (settings.mode === 'random' ? 'Aleatorio' : 'Personalizado'), () => {
            settings.mode = settings.mode === 'random' ? 'custom' : 'random';
            if (settings.mode === 'random') settings.matchLevel = true;
            this.showOpponentEditor();
        });
        this.buildButton(730, 94, 430, 38, 'Nivel · ' + (settings.matchLevel ? 'Igual al jugador' : 'Personalizado'), () => {
            settings.matchLevel = !settings.matchLevel;
            if (!settings.matchLevel) settings.mode = 'custom';
            this.showOpponentEditor();
        });
        this.addText(155, 134, 'EQUIPO', { fontSize: '14px', color: '#f5d982' });
        this.buildButton(800, 134, 300, 30, this.opponentQuery ? 'BUSCAR · ' + this.opponentQuery.slice(0, 14) : 'BUSCAR POKÉMON', () => {
            this.openTextInput({
                title: 'BUSCAR POKÉMON RIVAL',
                hint: 'Escribe parte del nombre. Déjalo vacío para mostrar todos.',
                value: this.opponentQuery ?? '',
                maxLength: 40,
                placeholder: 'Nombre del Pokémon',
                submitLabel: 'BUSCAR',
                onSubmit: query => {
                    this.opponentQuery = query;
                    this.opponentOffset = 0;
                    this.showOpponentEditor();
                }
            });
        });
        settings.members.forEach((pokemon, index) => {
            const y = 168 + index * 48;
            this.buildButton(155, y, 235, 40, (index + 1) + '. ' + pokemon.name, () => {
                this.opponentSlot = index;
                this.showOpponentEditor();
            }, index === this.opponentSlot);
        });
        const shiftOpponent = delta => {
            const next = this.opponentSlot + delta;
            if (next < 0 || next >= settings.members.length) return;
            const [member] = settings.members.splice(this.opponentSlot, 1);
            settings.members.splice(next, 0, member);
            this.opponentSlot = next;
            settings.mode = 'custom';
            this.showOpponentEditor();
        };
        this.buildButton(100, 468, 110, 30, 'SUBIR', () => shiftOpponent(-1));
        this.buildButton(220, 468, 110, 30, 'BAJAR', () => shiftOpponent(1));
        this.animatePokemonSprite(this.addElement(this.add.image(465, 215, selected.name).setScale(1.6)));
        this.addText(465, 296, selected.name, { fontSize: '19px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(465, 320, 'Nivel ' + getLevel(selected) + ' · ' + selected.build.ability, { fontSize: '12px', color: '#c5edc4' });
        this.buildButton(465, 365, 260, 42, 'EDITAR MOVIMIENTOS Y DATOS', () => {
            settings.mode = 'custom';
            this.selectedMovePokemonIndex = this.opponentSlot;
            this.selectedMoveSlot = 0;
            this.moveListOffset = 0;
            this.showMoveEditor();
        });
        this.addText(465, 410, settings.matchLevel ? 'El nivel se igualará al jugador.' : 'Se usarán los niveles elegidos.', {
            fontSize: '11px', color: '#c5edc4'
        });
        const visible = 7;
        const available = POKEMON.filter(p => matchesSearch(p.name, this.opponentQuery));
        const max = Math.max(0, available.length - visible);
        this.opponentOffset = Math.max(0, Math.min(max, this.opponentOffset));
        const scroll = delta => {
            const next = Math.max(0, Math.min(max, this.opponentOffset + delta));
            if (next !== this.opponentOffset) {
                this.opponentOffset = next;
                this.showOpponentEditor();
            }
        };
        if (!available.length) this.addText(800, 270, 'Sin resultados', { fontSize: '16px', color: '#c5edc4' });
        available.slice(this.opponentOffset, this.opponentOffset + visible).forEach((species, index) => {
            const y = 171 + index * 40;
            this.buildButton(800, y, 300, 35, species.name, () => {
                const existing = settings.members.findIndex(p => p.name === species.name);
                if (existing >= 0) {
                    [settings.members[this.opponentSlot], settings.members[existing]] =
                        [settings.members[existing], settings.members[this.opponentSlot]];
                } else {
                    settings.members[this.opponentSlot] = opponentPokemon(species, MOVIMIENTOS_INICIALES, getLevel(selected));
                }
                settings.mode = 'custom';
                this.showOpponentEditor();
            }, species.name === selected.name);
        });
        this.buildButton(715, 460, 125, 30, '▲ Subir', () => scroll(-1));
        this.buildButton(885, 460, 125, 30, '▼ Bajar', () => scroll(1));
        this.menuWheelHandler = (pointer, objects, dx, dy) => {
            if (pointer.x > 640 && dy) scroll(dy > 0 ? 1 : -1);
        };
        this.input.on('wheel', this.menuWheelHandler);
        this.buildButton(300, 540, 280, 42, 'GUARDAR RIVAL', () => {
            if (!writeOpponent(settings)) return this.showMessage('No se pudo guardar');
            this.showMainMenu();
            this.showMessage('Rival guardado');
        });
        this.buildButton(700, 540, 250, 42, 'SALIR SIN GUARDAR', () => this.showMainMenu());
        this.backAction = () => this.showMainMenu();
    }
};
