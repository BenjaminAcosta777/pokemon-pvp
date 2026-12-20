import { effectivenessLabel, STAGE_LABELS, stageTriangles, typePalette, paintTypeMotif } from './battle/battle-indicators.mjs';

export const battleIndicatorsUI = {
    drawMoveCard(x, y, width, height, move, pp, defender, callback, enabled = true) {
        const [base, accent] = typePalette(move.tipo);
        const art = this.addElement(this.add.graphics());
        art.fillStyle(enabled ? base : 0x394550, 1).fillRoundedRect(x-width/2, y-height/2, width, height, 7);
        art.lineStyle(2, accent, .9).strokeRoundedRect(x-width/2, y-height/2, width, height, 7);
        paintTypeMotif(art, move.tipo, x-width/2+19, y);
        const effect = effectivenessLabel(move, defender);
        const left = x-width/2+37;
        this.addText(left, y-8, move.nombre + (pp ? ' · ' + pp : ''), { fontSize: '14px', fontStyle: 'bold' }).setOrigin(0, .5);
        this.addText(left, y+11, effect?.text ?? (move.categoria === 'estado' ? 'Estado' : move.tipo), {
            fontSize: '11px', color: effect?.color ?? '#e2e9ed'
        }).setOrigin(0, .5);
        const hit = this.addElement(this.add.rectangle(x, y, width, height, 0xffffff, 0.001)
            .setInteractive({ useHandCursor: enabled }));
        hit.on('pointerover', () => art.setAlpha(.82));
        hit.on('pointerout', () => art.setAlpha(1));
        hit.on('pointerdown', () => { if (enabled) callback(); });
    },

    addStageButton(x, y, pokemonList) {
        const button = this.addElement(this.add.rectangle(x, y, 104, 26, 0x35566a)
            .setStrokeStyle(1, 0xe8d49b).setInteractive({ useHandCursor: true }));
        this.addText(x, y, 'CAMBIOS', { fontSize: '12px', fontStyle: 'bold', color: '#f5d982' });
        button.on('pointerdown', () => {
            if (!this.battleBusy && !this.battleEnded) this.showStagePanel(pokemonList);
        });
    },

    showStagePanel(pokemonList) {
        if (this.stagePanel?.active) return;
        const shade = this.addElement(this.add.rectangle(500, 300, 1000, 600, 0x07121d, .78)
            .setInteractive().setDepth(2000));
        const panel = this.stagePanel = this.addElement(this.add.container(0, 0).setDepth(2001));
        const label = (x, y, text, size = 14, color = '#edf5f5') => this.add.text(x, y, text, {
            fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: size + 'px', color
        }).setOrigin(0, .5);
        panel.add(this.add.rectangle(500, 300, 920, 550, 0x172d3b).setStrokeStyle(3, 0xe8d49b));
        panel.add(label(65, 51, 'CAMBIOS DE ESTADÍSTICAS', 23, '#f5d982'));
        panel.add(label(65, 81, '▲ Sube     ▼ Baja     ·     Hasta 6 niveles por estadística', 14, '#c5edc4'));
        const columns = 2;
        const rows = Math.ceil(pokemonList.length / columns);
        const cardHeight = rows > 1 ? 211 : 390;
        const step = rows > 1 ? 23 : 43;
        pokemonList.forEach(({ pokemon, side }, index) => {
            const x = 65 + (index % columns) * 445;
            const y = 105 + Math.floor(index / columns) * 220;
            panel.add(this.add.rectangle(x+215, y+cardHeight/2, 425, cardHeight-8, 0x263f50).setStrokeStyle(1, 0x527385));
            panel.add(label(x+12, y+17, (side === 'player' ? 'Tu lado' : 'Rival') + ' · ' + (pokemon?.name ?? 'Vacío'), 16, '#f5d982'));
            const art = this.add.graphics();
            STAGE_LABELS.forEach(([key, name], row) => {
                const yy = y + 42 + row * step;
                const value = pokemon?.stages?.[key] ?? 0;
                panel.add(label(x+12, yy, name, 13));
                panel.add(label(x+145, yy, (value > 0 ? '+' : '') + value, 13, '#c5edc4'));
                stageTriangles(value).forEach((direction, n) => {
                    const xx = x+200+n*32;
                    art.fillStyle(direction === 'up' ? 0x56b5ff : direction === 'down' ? 0xff6969 : 0x415969, 1);
                    if (direction === 'down') art.fillTriangle(xx-8, yy-5, xx+8, yy-5, xx, yy+7);
                    else art.fillTriangle(xx-8, yy+5, xx+8, yy+5, xx, yy-7);
                });
            });
            panel.add(art);
        });
        const close = this.add.rectangle(500, 553, 180, 32, 0x35566a).setStrokeStyle(1, 0xe8d49b).setInteractive({ useHandCursor: true });
        panel.add(close);
        panel.add(label(466, 553, 'CERRAR', 14, '#f5d982'));
        close.on('pointerdown', () => { panel.destroy(); shade.destroy(); this.stagePanel = null; });
    }
};
