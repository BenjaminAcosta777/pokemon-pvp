import { readBattleSettings, writeBattleSettings } from './data/battle-settings.mjs';

export const battleSettingsUI = {
    showBattleSettings() {
        const settings = readBattleSettings();
        const update = (key, value) => {
            settings[key] = value;
            writeBattleSettings(settings);
            this.showBattleSettings();
        };
        this.buildPanel('REGLAS DE COMBATE');
        this.addText(500, 90, 'Se guardan automáticamente', { fontSize: '16px', color: '#c5edc4' });
        this.buildButton(500, 145, 560, 46, 'Nivel · ' + (settings.levelMode === 'fixed' ? 'Fijo ' + settings.fixedLevel : 'Según el equipo'),
            () => update('levelMode', settings.levelMode === 'fixed' ? 'team' : 'fixed'));
        this.buildButton(500, 200, 560, 40, 'Elegir nivel fijo · ' + settings.fixedLevel, () => {
            this.openTextInput({
                title: 'NIVEL FIJO',
                hint: 'Nivel para ambos equipos durante el combate (1–100).',
                value: String(settings.fixedLevel),
                numeric: true,
                min: 1,
                max: 100,
                maxLength: 3,
                allowEmpty: false,
                placeholder: '50',
                submitLabel: 'APLICAR',
                onSubmit: level => {
                    settings.levelMode = 'fixed';
                    update('fixedLevel', level);
                }
            });
        });
        const difficulties = ['easy', 'normal', 'hard'];
        const labels = { easy: 'Fácil', normal: 'Normal', hard: 'Difícil' };
        this.buildButton(500, 260, 560, 46, 'Dificultad rival · ' + labels[settings.difficulty],
            () => update('difficulty', difficulties[(difficulties.indexOf(settings.difficulty) + 1) % 3]));
        this.buildButton(500, 325, 560, 46, 'Tipos variados al azar · ' + (settings.balanced ? 'Sí' : 'No'),
            () => update('balanced', !settings.balanced));
        this.buildButton(500, 390, 560, 46, 'Mostrar daño en combate · ' + (settings.showDamage ? 'Sí' : 'No'),
            () => update('showDamage', !settings.showDamage));
        this.addText(500, 460, 'El nivel fijo se aplica a los dos equipos durante el combate.', { fontSize: '15px', color: '#c5edc4' });
        this.createButton(500, 540, 'VOLVER A OPCIONES', () => this.showOptions());
        this.backAction = () => this.showOptions();
    }
};
