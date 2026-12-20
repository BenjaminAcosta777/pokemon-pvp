export function normalizeTextInput(value, { maxLength = 40, numeric = false } = {}) {
    let text = String(value ?? '');
    text = numeric ? text.replace(/[^0-9]/g, '') : text.replace(/[\u0000-\u001f\u007f]/g, '');
    return text.slice(0, maxLength);
}

// Devuelve el nuevo texto si la tecla edita el campo, o null si no aplica.
export function applyTextEdit(value, key, { maxLength = 40, numeric = false } = {}) {
    const current = String(value ?? '');
    if (key === 'Backspace') return current.slice(0, -1);
    if (typeof key !== 'string' || key.length !== 1) return null;
    if (numeric && !/[0-9]/.test(key)) return current;
    if (current.length >= maxLength) return current;
    return current + key;
}

export function validateNumberInput(raw, { min = -Infinity, max = Infinity } = {}) {
    const text = String(raw ?? '').trim();
    if (!text) return { ok: false, error: 'Escribe un número.' };
    if (!/^\d+$/.test(text)) return { ok: false, error: 'Usa solo números.' };
    const value = Number(text);
    if (value < min || value > max) return { ok: false, error: `El valor debe estar entre ${min} y ${max}.` };
    return { ok: true, value };
}
