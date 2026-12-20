export const BATTLE_PACING = {
    preparation: 900,
    fade: 150,
    faint: 1400,
    switch: 1400
};

export function readingTime(message) {
    return Math.max(1400, Math.min(3300, 1000 + String(message ?? '').length * 25));
}

export function messagePages(message) {
    return String(message ?? '').split('\n').map(line => line.trim()).filter(Boolean);
}
