import { readTeams, writeTeams, snapshotTeam, restoreTeam } from './data/teams.mjs';
import { POKEMON } from './data/species.mjs';
import { MOVIMIENTOS } from './data/moves.js';
import { displayName } from './data/customization.mjs';

export const teamUI = {
    showSavedTeams() {
        this.buildPanel('EQUIPOS GUARDADOS');
        const teams = readTeams();
        this.addText(500, 90, 'Carga un equipo o guarda la configuración actual.', { fontSize: '15px', color: '#c5edc4' });
        teams.forEach((team, index) => {
            const y = 140 + index * 57;
            this.addElement(this.add.rectangle(405, y, 640, 49, 0x263f50).setStrokeStyle(1, 0x9bb8c4));
            this.addText(105, y - 10, team.name, { fontSize: '15px', fontStyle: 'bold' }).setOrigin(0, 0.5);
            this.addText(105, y + 11, (team.members || []).map(displayName).join(' · '), {
                fontSize: '11px', color: '#c5edc4'
            }).setOrigin(0, 0.5);
            this.buildButton(790, y, 100, 38, 'CARGAR', () => {
                this.team = restoreTeam(team, POKEMON, MOVIMIENTOS);
                this.selectedMovePokemonIndex = 0;
                this.moveListOffset = 0;
                this.showMainMenu();
                this.showMessage('Equipo cargado');
            });
            this.buildButton(905, y, 88, 38, 'BORRAR', () => {
                this.openConfirm({
                    title: 'BORRAR EQUIPO',
                    message: '¿Seguro que quieres borrar «' + team.name + '»? Esta acción no se puede deshacer.',
                    confirmLabel: 'BORRAR',
                    cancelLabel: 'CANCELAR',
                    onConfirm: () => {
                        teams.splice(index, 1);
                        writeTeams(teams);
                        this.showSavedTeams();
                    }
                });
            });
        });
        if (!teams.length) this.addText(500, 265, 'Todavía no hay equipos guardados.', { fontSize: '19px' });
        this.buildButton(300, 525, 280, 42, 'GUARDAR EQUIPO ACTUAL', () => {
            if (!this.team.length) return this.showMessage('Primero elegí tu equipo');
            if (teams.length >= 6) return this.showMessage('Ya hay seis equipos guardados');
            this.openTextInput({
                title: 'GUARDAR EQUIPO',
                hint: 'Ponle un nombre al equipo (máximo 20 caracteres).',
                value: 'Equipo ' + (teams.length + 1),
                maxLength: 20,
                allowEmpty: false,
                placeholder: 'Nombre del equipo',
                submitLabel: 'GUARDAR',
                onSubmit: name => {
                    teams.push(snapshotTeam(name, this.team));
                    if (!writeTeams(teams)) return this.showMessage('No se pudo guardar el equipo');
                    this.showSavedTeams();
                }
            });
        });
        this.buildButton(700, 525, 250, 42, 'VOLVER AL MENÚ', () => this.showMainMenu());
        this.backAction = () => this.showMainMenu();
    }
};
