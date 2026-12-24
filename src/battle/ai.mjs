import Phaser from 'phaser';
import { getTypeEffectiveness } from '../data/types.js';
import { STATUS_MOVES, canApplyStatus } from '../data/status.mjs';
import { isTrapped } from './trap.mjs';
import { damageValues } from './damage.mjs';
import { hitChance } from './accuracy.mjs';
import { fieldBlocksStatus, fieldBlocksPriority, fieldDamage } from './field.mjs';
import { addHazard, entryHazards } from './hazards.mjs';
export const withBattleAI = Base => class extends Base {
estimateEnemyMoveScore(move) {
    if (!move) return 0;
    if (move.healFraction) {
        const missing = this.enemyPokemon.maxHP - this.enemyPokemon.hp;
        return Math.min(missing, this.enemyPokemon.maxHP * move.healFraction) * 1.25;
    }
    if (move.hazard) {
        const copy = structuredClone(this.hazards);
        if (!addHazard(copy, 'player', move.hazard)) return 0;
        const reserves = this.playerTeam.filter(p => p.hp > 0 && p !== this.playerPokemon).length;
        return reserves ? 22 + reserves * 6 : 0;
    }
    if (move.removeHazards === 'both') {
        const own = Object.keys(this.hazards?.enemy ?? {}).length;
        const opposing = Object.keys(this.hazards?.player ?? {}).length;
        return own ? Math.max(0, own * 23 - opposing * 8) : 0;
    }
    if (move.parting) return this.hasReserve('enemy') ? 25 : 0;
    if (move.fieldEffect) {
        const [kind, value] = move.fieldEffect;
        if (this.battleField?.[kind] === value) return 0;
        const proposed = { ...this.battleField, [kind]: value };
        const own = this.getEnemyMoves().filter(m => m.poder > 0);
        const benefit = own.reduce((sum, m) => sum + fieldDamage(proposed, this.enemyPokemon, this.playerPokemon, m) -
            fieldDamage(this.battleField, this.enemyPokemon, this.playerPokemon, m), 0);
        return Math.max(0, Math.min(45, benefit * 35));
    }
    if (fieldBlocksPriority(this.battleField, this.playerPokemon, move)) return 0;
    if (move.efecto === 'confusion') return this.playerPokemon.confusionTurns > 0 ? 0 : 20 * (move.precision / 100);

    const statusMove = STATUS_MOVES[move.key];
    if (statusMove && !move.poder) {
        const types = this.playerPokemon.type.split(' / ');
        const immune = (move.key === 'ondaTrueno' && getTypeEffectiveness(move.tipo, types) === 0) ||
            (move.key === 'somnifero' && types.includes('Planta'));
        return !immune && !fieldBlocksStatus(this.battleField, this.playerPokemon, statusMove.status) && canApplyStatus(this.playerPokemon, statusMove.status)
            ? 32 * (move.precision / 100) : 0;
    }

    // Identificar los movimientos de estado.
    if (move.efecto === 'estadistica') {
        const target = move.objetivo === 'usuario'
            ? this.enemyPokemon
            : this.playerPokemon;

        let score = 0;

        // Evaluar cada estadística que modifica el movimiento.
        for (const [stat, amount] of Object.entries(move.cambios)) {
            const currentStage = target.stages?.[stat] ?? 0;

            // No gastar turnos si ya llegó al límite.
            if (amount > 0 && currentStage >= 6) continue;
            if (amount < 0 && currentStage <= -6) continue;

            // BOOSTEOS: mejorar nuestra propia posición.
            if (move.objetivo === 'usuario') {
                if (stat === 'spa' && this.getEnemyMoves().some(m => m.poder > 0 && m.categoria === 'especial')) {
                    score += currentStage < 0 ? 65 : 45;
                }
                if (stat === 'spd') score += currentStage < 0 ? 30 : 15;

                // Danza Espada: interesa si tenemos buen Ataque.
                if (stat === 'atk') {
                    const hasPhysicalAttack = this.getEnemyMoves().some(
                        m => m.poder > 0 && m.categoria === 'fisico'
                    );

                    if (!hasPhysicalAttack) continue;

                    const attackAdvantage =
                        this.enemyPokemon.stats.atk >=
                        this.playerPokemon.stats.atk * 0.8;

                    if (attackAdvantage) {
                        score += currentStage < 0 ? 65 : 45;
                    }
                }

                // Agilidad: interesa si necesitamos superar en Velocidad.
                if (stat === 'spe') {
                    const enemySpeed = this.getModifiedStat(
                        this.enemyPokemon,
                        'spe'
                    );

                    const playerSpeed = this.getModifiedStat(
                        this.playerPokemon,
                        'spe'
                    );

                    if (enemySpeed <= playerSpeed) {
                        score += currentStage < 0 ? 65 : 45;
                    }
                }
            }

            // DEBUFFOS: reducir las capacidades del rival.
            if (move.objetivo === 'rival') {

                // Gruñido: reducir Ataque físico.
                if (stat === 'atk') {
                    const playerIsPhysical =
                        this.playerPokemon.stats.atk >=
                        this.playerPokemon.stats.spa * 0.9;

                    if (playerIsPhysical) {
                        score += 45;
                    }
                }

                // Malicioso: reducir Defensa para potenciar
                // nuestros ataques físicos.
                if (stat === 'def') {
                    const hasPhysicalAttack = this.getEnemyMoves().some(
                        m => m.poder > 0 && m.categoria === 'fisico'
                    );

                    if (hasPhysicalAttack) {
                        score += 35;
                    }
                }
            }
        }

        // No utilizar movimientos que no produzcan ningún beneficio.
        if (score === 0) return 0;

        // Si podemos conseguir un KO atacando, preferimos atacar.
        const availableMoves = this.getEnemyMoves();

        for (const otherMove of availableMoves) {
            if (
                otherMove.poder > 0 &&
                this.estimateEnemyMoveScore(otherMove) >= 1000000
            ) {
                return 0;
            }
        }

        // No repetir continuamente el mismo boosteo o debuff.
        return score;
    }

    // MOVIMIENTOS OFENSIVOS
    if (!move.poder || move.poder <= 0) {
        return 0;
    }

    const estimatedDamage = damageValues(
        this.enemyPokemon, this.playerPokemon, move, this.getModifiedStat.bind(this),
        { randomFactor: 0.925, field: this.battleField }
    ).damage;
    if (estimatedDamage === 0) return 0;
    const accuracy = hitChance(move, this.enemyPokemon, this.playerPokemon, this.battleField) / 100;
    const priority = move.prioridad ?? 0;
    const expectedDamage = estimatedDamage * accuracy;

    const canKO = estimatedDamage >= this.playerPokemon.hp;

    if (canKO) {
        return 1000000 + priority * 10000 + expectedDamage;
    }

    const removalBonus = move.removeHazards === 'own' && Object.keys(this.hazards?.enemy ?? {}).length ? 25 : 0;
    const pivotBonus = move.pivot && this.hasReserve('enemy') ? 8 : 0;
    return expectedDamage + priority * 2 + removalBonus + pivotBonus;
}


chooseEnemyMove() {
    const moves = this.getEnemyMoves();

    if (moves.length === 0) return null;
    if (this.battleSettings?.difficulty === 'easy') return Phaser.Utils.Array.GetRandom(moves);

    const evaluatedMoves = moves.map(move => ({
        move,
        score: this.estimateEnemyMoveScore(move)
    }));

    const bestScore = Math.max(
        ...evaluatedMoves.map(item => item.score)
    );
    if ((this.battleSettings?.difficulty ?? 'normal') === 'normal' && Math.random() < 0.2) {
        const alternatives = evaluatedMoves.filter(item => item.score < bestScore);
        if (alternatives.length) return Phaser.Utils.Array.GetRandom(alternatives).move;
    }

    // Si no hay ataques útiles, elige uno de su repertorio.
    if (bestScore <= 0) {
        return Phaser.Utils.Array.GetRandom(moves);
    }

    // Si varios movimientos tienen la misma valoración,
    // elige aleatoriamente entre los mejores.
    const bestMoves = evaluatedMoves
        .filter(item => item.score === bestScore)
        .map(item => item.move);

    return Phaser.Utils.Array.GetRandom(bestMoves);
}
      

chooseEnemySwitch() {
    if (this.battleSettings?.difficulty === 'easy') return -1;
    if ((this.battleSettings?.difficulty ?? 'normal') === 'normal' && Math.random() < 0.3) return -1;
    if (isTrapped(this.enemyPokemon, this.playerPokemon)) return -1;
    // Buscar Pokémon rivales que sigan disponibles.
    const candidates = this.enemyTeam
        .map((pokemon, index) => ({ pokemon, index }))
        .filter(item =>
            item.index !== this.enemyActiveIndex &&
            item.pokemon.hp > 0 &&
            item.pokemon.hp / item.pokemon.maxHP > 0.25
        );

    if (candidates.length === 0) return -1;

    const playerTypes = this.playerPokemon.type.split(' / ');

    // Calcula cuánto amenazan los tipos del jugador
    // al Pokémon rival que estamos evaluando.
    const getThreat = pokemon => Math.max(
        ...playerTypes.map(type =>
            getTypeEffectiveness(
                type,
                pokemon.type.split(' / ')
            )
        )
    );

    // Calcula el mejor ataque de cada Pokémon rival.
    const getBestAttack = pokemon => {
        const previousEnemy = this.enemyPokemon;

        this.enemyPokemon = pokemon;

        const moves = this.getEnemyMoves();

        const bestScore = moves.length > 0
            ? Math.max(
                ...moves.map(move =>
                    this.estimateEnemyMoveScore(move)
                )
            )
            : 0;

        this.enemyPokemon = previousEnemy;

        return bestScore;
    };

    const currentThreat = getThreat(this.enemyPokemon);
    const currentAttack = getBestAttack(this.enemyPokemon);
    const currentHP = this.enemyPokemon.hp / this.enemyPokemon.maxHP;

    // Si tenemos un ataque capaz de debilitar al rival,
// preferimos atacar antes que cambiar.
    if (currentAttack >= 1000000) {
    return -1;
}

    // Solo considera cambiar si está en desventaja,
    // no tiene ataques útiles o está muy debilitado.
    const shouldSwitch =
        currentThreat > 1 ||
        currentAttack <= 0 ||
        currentHP <= 0.25;

    if (!shouldSwitch) return -1;

    const currentScore =
        currentAttack - currentThreat * 10;

    let bestCandidate = null;
    let bestCandidateScore = -Infinity;

    candidates.forEach(item => {
        const pokemon = item.pokemon;
        const threat = getThreat(pokemon);
        const attack = getBestAttack(pokemon);

        // No cambiar a un Pokémon que también esté
        // en una situación defensiva peor.
        if (threat > currentThreat) return;

        // Evitar cambios hacia Pokémon sin ataques útiles.
        if (attack <= 0) return;

        const hpRatio = pokemon.hp / pokemon.maxHP;

        const copy = structuredClone(pokemon);
        entryHazards(structuredClone(this.hazards), 'enemy', copy, this.battleField);
        const entryPenalty = (pokemon.hp - copy.hp) / pokemon.maxHP * 35 + (copy.hp <= 0 ? 1000 : 0);
        const score = attack - threat * 10 + hpRatio * 5 - entryPenalty;

        if (score > bestCandidateScore) {
            bestCandidateScore = score;
            bestCandidate = item;
        }
    });

    // El reemplazo debe representar una mejora real.
    if (
        !bestCandidate ||
        bestCandidateScore <= currentScore + 5
    ) {
        return -1;
    }

    return bestCandidate.index;
}


    

    

    playerActsFirst(playerMove, enemyMove) {
    const playerPriority = playerMove.prioridad ?? 0;
    const enemyPriority = enemyMove.prioridad ?? 0;

    // La prioridad de los movimientos se comprueba primero.
    if (playerPriority > enemyPriority) return true;
    if (playerPriority < enemyPriority) return false;

    // Velocidad modificada por las etapas.
    let playerSpeed = this.getModifiedStat(this.playerPokemon, 'spe');
    let enemySpeed = this.getModifiedStat(this.enemyPokemon, 'spe');
    if (this.battleField?.tailwindPlayerTurns > 0) playerSpeed *= 2;
    if (this.battleField?.tailwindEnemyTurns > 0) enemySpeed *= 2;

    if (this.battleField?.trickRoomTurns > 0) {
        if (playerSpeed < enemySpeed) return true;
        if (playerSpeed > enemySpeed) return false;
    } else {
        if (playerSpeed > enemySpeed) return true;
        if (playerSpeed < enemySpeed) return false;
    }

    // Si empatan, se decide aleatoriamente.
    return Math.random() < 0.5;
}



};
