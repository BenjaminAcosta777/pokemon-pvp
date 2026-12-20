export function normalizeSearch(value) {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function matchesSearch(name, query) {
    return normalizeSearch(name).includes(normalizeSearch(query));
}
