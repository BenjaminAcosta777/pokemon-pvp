import { readTeams, writeTeams, snapshotTeam, restoreTeam, renameSavedTeam, overwriteSavedTeam } from './data/teams.mjs';
import { POKEMON } from './data/species.mjs';
import { MOVIMIENTOS } from './data/moves.js';
import { displayName } from './data/customization.mjs';

function memberSummary(team) {
    const summary = (team.members || []).map(displayName).join(' · ');
    return summary.length > 48 ? summary.slice(0, 46) + '…' : summary;
}

export const teamUI = {
    showSavedTeams() {
        this.buildPanel('EQUIPOS GUARDADOS');
        const teams = readTeams();
        this.addText(500, 82, 'Carga, renombra o actualiza un equipo. El primero abre el combate individual.', {
            fontSize: '14px', color: '#c5edc4'
        });
        teams.forEach((team, index) => {
            const y = 128 + index * 62;
            this.addElement(this.add.rectangle(500, y, 920, 54, 0x263f50).setStrokeStyle(1, 0x9bb8c4));
            this.addText(58, y - 12, team.name, { fontSize: '15px', fontStyle: 'bold' }).setOrigin(0, 0.5);
            this.addText(58, y + 12, memberSummary(team) || 'Sin Pokémon', {
                fontSize: '11px', color: '#c5edc4'
            }).setOrigin(0, 0.5);
            const apply = () => {
                this.team = restoreTeam(team, POKEMON, MOVIMIENTOS);
                this.selectedMovePokemonIndex = 0;
                this.teamSlotIndex = 0;
                this.moveListOffset = 0;
                this.showMainMenu();
                this.showMessage('Equipo cargado');
            };
            this.buildButton(620, y, 90, 36, 'CARGAR', () => {
                if (!this.team.length) return apply();
                this.openConfirm({
                    title: 'CARGAR EQUIPO',
                    message: 'El equipo actual se reemplaza por «' + team.name + '».',
                    confirmLabel: 'CARGAR',
                    cancelLabel: 'CANCELAR',
                    onConfirm: apply
                });
            });
            this.buildButton(718, y, 90, 36, 'NOMBRE', () => {
                this.openTextInput({
                    title: 'RENOMBRAR EQUIPO',
                    hint: 'Máximo 20 caracteres. No puede repetir otro equipo.',
                    value: team.name,
                    maxLength: 20,
                    allowEmpty: false,
                    placeholder: 'Nombre del equipo',
                    submitLabel: 'GUARDAR',
                    validate: raw => teams.some((item, itemIndex) => itemIndex !== index && item.name.toLowerCase() === raw.trim().toLowerCase())
                        ? 'Ya hay un equipo con ese nombre.' : '',
                    onSubmit: name => {
                        if (!renameSavedTeam(teams, index, name)) return this.showMessage('No se pudo renombrar');
                        if (!writeTeams(teams)) return this.showMessage('No se pudo guardar el equipo');
                        this.showSavedTeams();
                    }
                });
            });
            this.buildButton(822, y, 110, 36, 'ACTUALIZAR', () => {
                if (!this.team.length) return this.showMessage('Primero elegí tu equipo');
                this.openConfirm({
                    title: 'ACTUALIZAR EQUIPO',
                    message: '«' + team.name + '» pasa a ser una copia del equipo actual.',
                    confirmLabel: 'ACTUALIZAR',
                    cancelLabel: 'CANCELAR',
                    onConfirm: () => {
                        if (!overwriteSavedTeam(teams, index, this.team) || !writeTeams(teams)) {
                            return this.showMessage('No se pudo guardar el equipo');
                        }
                        this.showSavedTeams();
                    }
                });
            });
            this.buildButton(930, y, 80, 36, 'BORRAR', () => {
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
            this.openTextInput({
                title: 'GUARDAR EQUIPO',
                hint: 'Si el nombre ya existe, puedes reemplazar ese equipo.',
                value: 'Equipo ' + (teams.length + 1),
                maxLength: 20,
                allowEmpty: false,
                placeholder: 'Nombre del equipo',
                submitLabel: 'GUARDAR',
                onSubmit: name => {
                    const trimmed = name.trim();
                    const existing = teams.findIndex(item => item.name.toLowerCase() === trimmed.toLowerCase());
                    if (existing < 0 && teams.length >= 6) return this.showMessage('Ya hay seis equipos guardados');
                    const commit = () => {
                        const snapshot = snapshotTeam(trimmed, this.team);
                        if (existing >= 0) teams[existing] = snapshot;
                        else teams.push(snapshot);
                        if (!writeTeams(teams)) return this.showMessage('No se pudo guardar el equipo');
                        this.showSavedTeams();
                    };
                    if (existing < 0) return commit();
                    this.openConfirm({
                        title: 'REEMPLAZAR EQUIPO',
                        message: 'Ya existe «' + teams[existing].name + '». Se sustituye por el equipo actual.',
                        confirmLabel: 'REEMPLAZAR',
                        cancelLabel: 'CANCELAR',
                        onConfirm: commit
                    });
                }
            });
        });
        this.buildButton(700, 525, 250, 42, 'VOLVER AL MENÚ', () => this.showMainMenu());
        this.backAction = () => this.showMainMenu();
    }
};
