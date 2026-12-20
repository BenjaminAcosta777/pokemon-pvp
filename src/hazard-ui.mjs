import { HAZARDS } from './battle/hazards.mjs';

export const hazardUI = {
    drawHazardDisplay() {
        this.hazardGraphics = this.addElement(this.add.graphics());
        this.hazardLabels = {
            player: this.addText(220, 433, '', { fontSize: '11px', fontStyle: 'bold', color: '#fff1c0', stroke: '#101e2b', strokeThickness: 3 }),
            enemy: this.addText(790, 293, '', { fontSize: '11px', fontStyle: 'bold', color: '#fff1c0', stroke: '#101e2b', strokeThickness: 3 })
        };
        this.syncHazardDisplay();
    },
    syncHazardDisplay() {
        if (!this.hazardGraphics?.active || !this.hazards) return;
        const g = this.hazardGraphics.clear();
        for (const side of ['player', 'enemy']) {
            const layers = this.hazards[side], cx = side === 'player' ? 220 : 790, y = side === 'player' ? 417 : 277;
            const labels = [];
            for (const [kind, info] of Object.entries(HAZARDS)) {
                const count = layers[kind] ?? 0;
                if (!count) continue;
                labels.push(info.name + (count > 1 ? ' ×' + count : ''));
                for (let i = 0; i < 5; i++) {
                    const x = cx - 95 + i * 45, yy = y - Object.keys(layers).indexOf(kind) * 6;
                    if (kind === 'rocks') {
                        g.fillStyle(0x705747, 1).fillTriangle(x-7,yy,x-3,yy-12,x+7,yy);
                        g.fillStyle(0xc4a079, 1).fillTriangle(x-3,yy-12,x+1,yy-8,x+7,yy);
                    } else if (kind === 'spikes' || kind === 'toxic') {
                        const color = kind === 'toxic' ? 0xb471ce : 0xc9a272;
                        for (let j = 0; j < count; j++) {
                            const xx = x + j * 5;
                            g.fillStyle(color, 1).fillTriangle(xx-3,yy,xx+1,yy-10-j*2,xx+5,yy);
                        }
                    } else {
                        g.lineStyle(1.5, 0xe4c98c, .95);
                        g.lineBetween(x-8,yy,x+8,yy-7).lineBetween(x-8,yy-7,x+8,yy);
                        g.lineBetween(x-8,yy,x+8,yy).lineBetween(x-8,yy-7,x+8,yy-7);
                    }
                }
            }
            this.hazardLabels[side].setText(labels.join(' · ')).setVisible(labels.length > 0);
        }
    }
};
