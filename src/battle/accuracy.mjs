export function hitChance(move, attacker, defender, field) {
    if (move.key === 'vendaval' && field?.weather === 'rain') return 100;
    if (move.key === 'vendaval' && field?.weather === 'sun') return 50;
    if (move.key === 'ventisca' && field?.weather === 'snow') return 100;
    if (move.key === 'trueno' && field?.weather === 'rain') return 100;
    if (move.key === 'trueno' && field?.weather === 'sun') return 50;
    if (attacker?.ability === 'Indefenso' || defender?.ability === 'Indefenso') return 100;
    if (attacker?.lockOn) return 100;
    if (move.siempreAcierta) return 100;
    const accuracy = move.precision ?? 100;
    if (move.objetivo === 'usuario') return 100;
    const evasion = attacker?.ability === 'Vista Lince' ? 0 : defender?.stages?.evasion ?? 0;
    const stage = Math.max(-6, Math.min(6, (attacker?.stages?.accuracy ?? 0) - evasion));
    const multiplier = stage >= 0 ? (3 + stage) / 3 : 3 / (3 - stage);
    const sandVeil = field?.weather === 'sand' && defender?.ability === 'Velo arena' ? .8 : 1;
    const compoundEyes = attacker?.ability === 'Ojo Compuesto' ? 1.3 : 1;
    return Math.max(0, Math.min(100, accuracy * multiplier * sandVeil * compoundEyes));
}

export function moveHits(move, attacker, defender, random = Math.random, field) {
    return random() * 100 < hitChance(move, attacker, defender, field);
}
