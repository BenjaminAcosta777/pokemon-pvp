import { BATTLE_TRACKS } from './audio.mjs';

export const audioUI = {
    showAudioSettings() {
        this.buildPanel('SONIDO');
        const audio = this.gameAudio;
        this.addText(500, 105, 'Ajusta el volumen de la música y los efectos.', { fontSize: '16px', color: '#c5edc4' });
        for (const [key, label, y] of [['music', 'Música', 180], ['effects', 'Efectos', 280]]) {
            const value = audio.settings[key];
            this.addText(500, y - 28, label + ' · ' + Math.round(value * 100) + '%', { fontSize: '20px', color: '#f5d982' });
            this.buildButton(350, y + 16, 70, 40, '−', () => { audio.update({ [key]: Math.max(0, Math.round(value * 10) / 10 - .1) }); this.showAudioSettings(); });
            this.addElement(this.add.rectangle(500, y + 16, 190, 12, 0x35566a));
            if (value > 0) this.addElement(this.add.rectangle(405, y + 16, 190 * value, 12, 0xe9c77e).setOrigin(0, .5));
            this.buildButton(650, y + 16, 70, 40, '+', () => { audio.update({ [key]: Math.min(1, Math.round(value * 10) / 10 + .1) }); this.showAudioSettings(); });
        }
        this.addText(500, 322, 'MÚSICA DE COMBATE', { fontSize: '17px', fontStyle: 'bold', color: '#f5d982' });
        BATTLE_TRACKS.forEach((track, i) => {
            const selected = (audio.settings.track || 'kanto') === track.id;
            this.buildButton(330 + i * 175, 360, 160, 40, (selected ? '▶ ' : '') + track.label.toUpperCase(), () => {
                audio.setTrack(track.id);
                this.showAudioSettings();
            });
        });
        this.addText(500, 392, 'Se escucha en los combates. Temas originales con estilo de los juegos clásicos.', { fontSize: '12px', color: '#b6d2d9' });
        this.buildButton(500, 435, 350, 44, audio.settings.muted ? 'SONIDO · SILENCIADO' : 'SONIDO · ACTIVADO', () => {
            audio.update({ muted: !audio.settings.muted });
            this.showAudioSettings();
        });
        this.buildButton(500, 492, 350, 40, 'PROBAR EFECTOS', () => audio.effect('effective'));
        this.createButton(500, 552, 'VOLVER A OPCIONES', () => this.showOptions());
        this.backAction = () => this.showOptions();
    }
};
