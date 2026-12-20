export const VISUAL = {
    ink: 0x101e2b, panel: 0x192e3e, line: 0x486475, gold: 0xe9c77e,
    button: 0x29495c, hover: 0x38677b, light: 0xe8f1f1
};

export const visualUI = {
    drawStudioBackdrop() {
        const g = this.addElement(this.add.graphics());
        g.fillGradientStyle(0x182c3b, 0x263e50, 0x0b1724, 0x112635, 1);
        g.fillRect(0, 0, 1000, 600);
        g.lineStyle(1, 0x7193a3, 0.12);
        for (let x = -600; x < 1200; x += 34) {
            g.beginPath(); g.moveTo(x, 600); g.lineTo(x + 470, 0); g.strokePath();
        }
        g.lineStyle(1, VISUAL.gold, 0.22);
        g.strokeRoundedRect(12, 12, 976, 576, 18);
        return g;
    },
    drawStudioArtwork(x, y, width, height) {
        const frame = this.addElement(this.add.graphics());
        frame.fillStyle(VISUAL.ink, 1).fillRoundedRect(x - width / 2 - 5, y - height / 2 - 5, width + 10, height + 10, 8);
        frame.lineStyle(2, VISUAL.gold, 0.9).strokeRoundedRect(x - width / 2 - 5, y - height / 2 - 5, width + 10, height + 10, 8);
        this.addElement(this.add.image(x, y, 'portada').setDisplaySize(width, height));
    },
    drawEmblem(x, y, radius) {
        const g = this.addElement(this.add.graphics());
        g.lineStyle(1, VISUAL.gold, 0.3).strokeCircle(x, y, radius + 9);
        g.fillStyle(0x203e50, 1).fillCircle(x, y, radius);
        g.lineStyle(3, VISUAL.gold, 0.9).strokeCircle(x, y, radius);
        g.lineBetween(x - radius, y, x + radius, y);
        g.fillStyle(VISUAL.ink, 1).fillCircle(x, y, radius * 0.3);
        g.lineStyle(3, VISUAL.gold, 1).strokeCircle(x, y, radius * 0.3);
        g.fillStyle(VISUAL.gold, 1).fillCircle(x, y, radius * 0.1);
    },
    drawButtonSurface(g, x, y, width, height, state) {
        const fill = state === 'active' ? 0x315e70 : state === 'hover' ? VISUAL.hover : VISUAL.button;
        g.clear();
        g.fillStyle(0x08131d, 0.55).fillRoundedRect(x - width / 2, y - height / 2 + 3, width, height, 8);
        g.fillStyle(fill, 1).fillRoundedRect(x - width / 2, y - height / 2, width, height, 8);
        g.lineStyle(state === 'active' ? 2 : 1, state === 'active' ? VISUAL.gold : VISUAL.line, 1)
            .strokeRoundedRect(x - width / 2, y - height / 2, width, height, 8);
        g.fillStyle(state === 'active' ? VISUAL.gold : 0x6b9aab, 1)
            .fillRoundedRect(x - width / 2 + 5, y - height / 2 + 8, 3, Math.max(8, height - 16), 2);
    }
};
