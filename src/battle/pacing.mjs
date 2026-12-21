export const BATTLE_PACING = {
    preparation: 900,
    fade: 150,
    faint: 1400,
    switch: 1400
};

export function readingTime(message) {
    return Math.max(1400, Math.min(3300, 1000 + String(message ?? '').length * 25));
}

export function messagePages(message, width = 72) {
    const pages = [];
    for (const line of String(message ?? '').split('\n').map(item => item.trim()).filter(Boolean)) {
        if (line.length <= width) {
            pages.push(line);
            continue;
        }
        let current = '';
        for (const word of line.split(/\s+/)) {
            const next = current ? current + ' ' + word : word;
            if (current && next.length > width) {
                pages.push(current);
                current = word;
            } else current = next;
        }
        if (current) pages.push(current);
    }
    return pages;
}
