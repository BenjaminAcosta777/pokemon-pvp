import { getTypeEffectiveness } from '../data/types.js';

export function effectivenessLabel(move, defender) {
    if (!move?.poder || !defender?.type) return null;
    const value = move.tipo === 'Tierra' && defender.ability === 'Levitación'
        ? 0 : getTypeEffectiveness(move.tipo, defender.type.split(' / '));
    return { text: value === 0 ? 'Sin efecto' : value > 1 ? 'Muy eficaz' : value < 1 ? 'Poco eficaz' : 'Eficacia normal',
        color: value === 0 ? '#ff9898' : value > 1 ? '#a5f3ac' : value < 1 ? '#ffc58b' : '#d6e6ec', value };
}

export const STAGE_LABELS = [
    ['atk', 'Ataque'], ['def', 'Defensa'], ['spa', 'At. especial'], ['spd', 'Def. especial'],
    ['spe', 'Velocidad'], ['accuracy', 'Precisión'], ['evasion', 'Evasión']
];

export function stageTriangles(value) {
    const stage = Math.max(-6, Math.min(6, Math.trunc(value || 0)));
    return Array.from({ length: 6 }, (_, index) => index < Math.abs(stage) ? (stage > 0 ? 'up' : 'down') : 'empty');
}

const palettes = {
    Planta: [0x326443, 0x94e39b, 'leaf'], Agua: [0x285b83, 0x7edaff, 'wave'],
    Fuego: [0x883f32, 0xffa05d, 'flame'], Eléctrico: [0x786021, 0xffdf66, 'bolt'],
    Hielo: [0x316478, 0x9ceaff, 'star'], Psíquico: [0x78466f, 0xffa9d9, 'ring'],
    Tierra: [0x735539, 0xe5b782, 'rock'], Roca: [0x625943, 0xd3c296, 'rock'],
    Veneno: [0x633e79, 0xd59bff, 'ring'], Volador: [0x465c87, 0xb4caff, 'wind'],
    Lucha: [0x804239, 0xff9d80, 'star'], Bicho: [0x536329, 0xc4e477, 'leaf'],
    Fantasma: [0x4f4276, 0xbba4ff, 'ring'], Dragón: [0x47468a, 0xb3afff, 'star'],
    Siniestro: [0x464251, 0xb7b1c6, 'rock'], Acero: [0x485b69, 0xb8d7e7, 'star'],
    Hada: [0x79496d, 0xffb9e7, 'star'], Normal: [0x485762, 0xcbd9dd, 'ring']
};
export function typePalette(type) { return palettes[type] ?? palettes.Normal; }

export function paintTypeMotif(graphics, type, x, y, accent) {
    const [, defaultColor, motif] = typePalette(type);
    const color = accent ?? defaultColor;
    graphics.lineStyle(2, color, .85).fillStyle(color, .75);
    if (motif === 'leaf') {
        graphics.fillTriangle(x-9,y+8,x-5,y-6,x+9,y-10).fillTriangle(x-9,y+8,x+9,y-10,x+5,y+3);
        graphics.lineStyle(1, 0x183c29, .9).lineBetween(x-8,y+7,x+6,y-7);
    } else if (motif === 'wave' || motif === 'wind') {
        for (const dy of [-5, 1, 7]) {
            graphics.lineBetween(x-10,y+dy,x-3,y+dy-3).lineBetween(x-3,y+dy-3,x+4,y+dy).lineBetween(x+4,y+dy,x+10,y+dy-3);
        }
    } else if (motif === 'bolt' || motif === 'flame') {
        graphics.fillTriangle(x+2,y-11,x-8,y+2,x+1,y+1).fillTriangle(x+1,y-1,x+9,y-2,x-3,y+11);
    } else if (motif === 'rock') {
        graphics.fillTriangle(x-10,y+8,x-2,y-9,x+4,y+8).fillTriangle(x+1,y+8,x+6,y-4,x+11,y+8);
    } else if (motif === 'ring') {
        graphics.strokeCircle(x,y,9).strokeCircle(x,y,4);
    } else {
        graphics.lineBetween(x-9,y,x+9,y).lineBetween(x,y-9,x,y+9)
            .lineBetween(x-6,y-6,x+6,y+6).lineBetween(x-6,y+6,x+6,y-6);
    }
}
