import { FIELD_NAMES } from './battle/field.mjs';

const WEATHER_COLORS = { rain: 0x477cbe, sun: 0xf6ae42, sand: 0xc18d51, snow: 0xa6d9f5 };
const TERRAIN_COLORS = { electric: 0xf5d346, grassy: 0x63bd65, misty: 0xd7a4df, psychic: 0xa76cdb };

export const fieldUI = {
    drawFieldDisplay() {
        this.fieldTint = this.addElement(this.add.graphics());
        this.fieldBadge = this.addElement(this.add.rectangle(500, 180, 278, 45, 0x142736, .9)
            .setStrokeStyle(1, 0xe9c77e));
        this.fieldLabel = this.addText(500, 180, '', { fontSize: '13px', fontStyle: 'bold', color: '#f3d48e' });
        this.syncFieldDisplay();
    },
    syncFieldDisplay() {
        if (!this.fieldTint?.active || !this.fieldLabel?.active) return;
        const field = this.battleField;
        const tint = this.fieldTint.clear();
        if (WEATHER_COLORS[field?.weather]) tint.fillStyle(WEATHER_COLORS[field.weather], .16).fillRect(0, 145, 1000, 300);
        if (TERRAIN_COLORS[field?.terrain]) {
            const color = TERRAIN_COLORS[field.terrain];
            tint.fillStyle(color, .22).fillRect(0, 150, 1000, 295);
            tint.fillStyle(color, .18).fillEllipse(500, 395, 950, 100);
            tint.lineStyle(2, color, .65).strokeEllipse(500, 395, 900, 90);
            for (let i = 0; i < 22; i++) {
                const x = 24 + (i * 137 % 950), y = 205 + (i * 43 % 222);
                if (field.terrain === 'psychic') {
                    tint.lineStyle(2, 0xdab5ff, .65).strokeEllipse(x, y, 24, 10);
                    tint.lineStyle(1, 0xe5cbff, .55).strokeEllipse(x, y, 13, 5);
                } else if (field.terrain === 'electric') {
                    tint.lineStyle(2, 0xffe88a, .8).lineBetween(x, y-8, x-5, y);
                    tint.lineBetween(x-5, y, x+3, y).lineBetween(x+3, y, x-2, y+8);
                } else if (field.terrain === 'grassy') {
                    tint.lineStyle(2, 0x9ee58a, .8).lineBetween(x, y, x-5, y-7);
                    tint.lineBetween(x, y, x+4, y-9);
                } else {
                    tint.fillStyle(0xf2caff, .32).fillEllipse(x, y, 35, 8);
                    tint.lineStyle(1, 0xf2caff, .5).strokeEllipse(x, y, 39, 10);
                }
            }
        }
        if (field?.weather === 'sun') {
            tint.fillStyle(0xffcf70, .22).fillEllipse(500, 160, 850, 75);
        }
        if (field?.weather === 'rain' || field?.weather === 'snow' || field?.weather === 'sand') {
            for (let i = 0; i < 32; i++) {
                const x = i % 2 ? 10 + (i * 19 % 65) : 990 - (i * 19 % 65);
                const y = 155 + (i * 47 % 335);
                if (field.weather === 'snow') tint.fillStyle(0xe8f7ff, .75).fillCircle(x, y, 2);
                else {
                    tint.lineStyle(1.5, field.weather === 'rain' ? 0xb5dcff : 0xe7bb77, .55);
                    tint.lineBetween(x, y, x + (field.weather === 'rain' ? -5 : 8), y + 7);
                }
            }
        }
        const labels = ['weather', 'terrain'].filter(kind => field?.[kind])
            .map(kind => FIELD_NAMES[field[kind]] + ' · ' + field[kind + 'Turns'] + 'T');
        this.fieldBadge.setVisible(labels.length > 0);
        this.fieldLabel.setVisible(labels.length > 0).setText(labels.join('\n'));
    }
};
