import { MOVIMIENTOS } from './data/moves.js';
import { getBuild } from './data/customization.mjs';

const DEFAULT_ONLINE_URL = 'wss://pokemon-pvp-17e7.onrender.com';

const onlineUrl = () => {
    const saved = localStorage.getItem('pokemon-pvp-online-url');
    if (globalThis.__ONLINE_URL__) return globalThis.__ONLINE_URL__;
    if (saved) return saved;
    const loc = globalThis.location;
    if (!loc?.hostname) return DEFAULT_ONLINE_URL;
    const proto = loc.protocol === 'https:' ? 'wss:' : 'ws:';
    // Si la web se sirve desde el mismo servidor (cloud), usa el mismo host/puerto.
    if (loc.port && loc.port !== '5173' && loc.port !== '4173') return `${proto}//${loc.host}`;
    if (!loc.port || loc.port === '80' || loc.port === '443') return `${proto}//${loc.host}`;
    return DEFAULT_ONLINE_URL;
};

export const onlineUI = {
    closeOnlineSocket() {
        if (this.onlineSocket) {
            this.onlineSocket.onclose = null;
            this.onlineSocket.close();
            this.onlineSocket = null;
        }
        this.onlineState = null;
        this.onlineScreen = null;
    },

    ensureOnlineSocket(onReady) {
        if (this.onlineSocket?.readyState === WebSocket.OPEN) { onReady?.(); return; }
        this.showMessage('Conectando con el servidor online...');
        const socket = new WebSocket(onlineUrl());
        this.onlineSocket = socket;
        socket.onopen = () => onReady?.();
        socket.onerror = () => {
            this.onlineSocket = null;
            if (this.onlineScreen?.startsWith('battle')) return;
            this.showMessage('No se pudo conectar. Inicia el servidor con: npm run online');
            if (this.onlineScreen === 'menu') this.showOnlineMenu();
        };
        socket.onclose = () => {
            if (this.onlineSocket === socket) this.onlineSocket = null;
            if (this.onlineScreen === 'battle' || this.onlineScreen === 'room') {
                this.onlineScreen = null;
                this.showMessage('Se cerró la conexión o el rival abandonó la sala.');
                this.showOnlineMenu();
            }
        };
        socket.onmessage = event => {
            let message;
            try { message = JSON.parse(event.data); } catch { return; }
            if (message.type === 'room') {
                this.onlineCode = message.code;
                this.onlineRole = message.role;
                this.onlineTeamSent = false;
                this.onlineOpponentReady = false;
                this.showOnlineRoom();
            } else if (message.type === 'opponentJoined') {
                if (this.onlineScreen === 'room') this.showOnlineRoom('Tu amigo se unió a la sala.');
            } else if (message.type === 'opponentReady') {
                this.onlineOpponentReady = true;
                if (this.onlineScreen === 'room') this.showOnlineRoom('El rival ya envió su equipo.');
            } else if (message.type === 'state') {
                this.onlineState = message.state;
                this.onlineScreen = 'battle';
                this.renderOnlineBattle();
            } else if (message.type === 'error') {
                this.showMessage(message.message);
            } else if (message.type === 'roomClosed') {
                this.closeOnlineSocket();
                this.showMessage(message.message);
                this.showOnlineMenu();
            }
        };
    },

    sendOnline(message) {
        if (this.onlineSocket?.readyState !== WebSocket.OPEN) {
            this.showMessage('Sin conexión con el servidor online.');
            return;
        }
        this.onlineSocket.send(JSON.stringify(message));
    },

    showOnlineMenu() {
        this.onlineScreen = 'menu';
        this.clearScreen();
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x172d3b, .98).setStrokeStyle(3, 0xe8d49b));
        this.addText(500, 55, 'COMBATE ONLINE', { fontSize: '30px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(500, 95, 'Crea una sala y pasa el código a un amigo para pelear.', { fontSize: '16px' });
        this.addText(500, 122, 'Servidor: ' + onlineUrl(), { fontSize: '12px', color: '#b6d2d9' });
        if (!this.team.length) {
            this.addText(500, 170, 'Primero elige tu equipo Pokémon (botón POKÉMON).', { fontSize: '17px', color: '#f5d982' });
        }
        this.buildButton(500, 230, 420, 54, 'CREAR SALA', () => {
            if (!this.team.length) return this.showMessage('Primero elige tu equipo Pokémon');
            this.ensureOnlineSocket(() => this.sendOnline({ type: 'create' }));
        }, this.team.length > 0);
        this.buildButton(500, 300, 420, 54, 'UNIRSE CON UN CÓDIGO', () => {
            if (!this.team.length) return this.showMessage('Primero elige tu equipo Pokémon');
            this.openTextInput({
                title: 'CÓDIGO DE LA SALA',
                value: '',
                maxLength: 6,
                placeholder: 'ABC123',
                onSubmit: code => {
                    const clean = String(code || '').trim().toUpperCase();
                    if (!/^[A-Z0-9]{6}$/.test(clean)) { this.showMessage('El código tiene 6 letras o números.'); return; }
                    this.ensureOnlineSocket(() => this.sendOnline({ type: 'join', code: clean }));
                }
            });
        }, this.team.length > 0);
        this.buildButton(500, 370, 420, 44, 'CONFIGURAR SERVIDOR', () => {
            this.openTextInput({
                title: 'URL DEL SERVIDOR (ws://...)',
                value: localStorage.getItem('pokemon-pvp-online-url') || '',
                maxLength: 120,
                placeholder: 'ws://192.168.1.10:8787',
                onSubmit: url => {
                    const clean = String(url || '').trim();
                    if (clean) localStorage.setItem('pokemon-pvp-online-url', clean);
                    else localStorage.removeItem('pokemon-pvp-online-url');
                    this.showOnlineMenu();
                }
            });
        });
        this.buildButton(500, 450, 300, 42, 'VOLVER AL MENÚ', () => this.showMainMenu());
        this.backAction = () => this.showMainMenu();
    },

    showOnlineRoom(note = '') {
        this.onlineScreen = 'room';
        this.clearScreen();
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x172d3b, .98).setStrokeStyle(3, 0xe8d49b));
        this.addText(500, 62, this.onlineRole === 'host' ? 'SALA CREADA' : 'SALA', { fontSize: '28px', fontStyle: 'bold', color: '#f5d982' });
        this.addText(500, 120, 'Código para compartir', { fontSize: '16px', color: '#b6d2d9' });
        this.addText(500, 175, this.onlineCode, { fontSize: '56px', fontStyle: 'bold', color: '#ffffff' });
        this.addText(500, 225, note || (this.onlineRole === 'host'
            ? 'Pasa el código a tu amigo: se une y ambos envían su equipo.'
            : 'Ya estás en la sala. Envía tu equipo para empezar.'), { fontSize: '15px', wordWrap: { width: 780 }, align: 'center' });
        this.addText(500, 285, 'Tu equipo: ' + this.team.map(p => p.name).join(', '), { fontSize: '15px', wordWrap: { width: 780 }, align: 'center' });
        const rivalText = this.onlineOpponentReady ? 'El rival ya está listo.' : 'Esperando al rival...';
        this.addText(500, 330, rivalText + (this.onlineTeamSent ? ' Tu equipo ya fue enviado.' : ''), { fontSize: '15px', color: '#f5d982' });
        this.buildButton(500, 400, 380, 50, this.onlineTeamSent ? 'EQUIPO ENVIADO' : 'ENVIAR MI EQUIPO Y JUGAR', () => {
            this.onlineTeamSent = true;
            this.sendOnline({
                type: 'team',
                team: this.team.map(p => ({ name: p.name, moveset: p.moveset, build: getBuild(p) }))
            });
            this.showOnlineRoom('Equipo enviado. Esperando al rival...');
        }, !this.onlineTeamSent);
        this.buildButton(500, 490, 300, 42, 'ABANDONAR SALA', () => {
            this.closeOnlineSocket();
            this.showOnlineMenu();
        });
        this.backAction = () => { this.closeOnlineSocket(); this.showMainMenu(); };
    },

    sendOnlineAction(action) {
        this.sendOnline({ type: 'action', action });
        this.showMessage('Acción enviada. Esperando al rival...');
    },

    renderOnlineBattle() {
        const state = this.onlineState;
        if (!state) return;
        this.clearScreen();
        this.addElement(this.add.rectangle(500, 300, 960, 570, 0x0e2233, 1).setStrokeStyle(3, 0xe8d49b));
        const foe = state.foe.active, you = state.you.active;
        this.animatePokemonSprite?.(this.addElement(this.add.image(710, 170, foe.speciesName).setScale(1.8)));
        this.animatePokemonSprite?.(this.addElement(this.add.image(280, 330, (this.textures.exists(you.speciesName + '_back') ? you.speciesName + '_back' : you.speciesName)).setScale(1.8)));

        const info = (x, y, mon, exact) => {
            this.addElement(this.add.rectangle(x, y, 280, 62, 0x172d3b, .96).setStrokeStyle(2, 0xe8d49b));
            this.addText(x, y - 18, mon.name + ' · Nv. ' + mon.level + (mon.status ? ' · ' + mon.status : ''), { fontSize: '14px', fontStyle: 'bold', color: '#f5d982' });
            this.addElement(this.add.rectangle(x - 120, y + 8, 240, 16, 0x273b48).setOrigin(0, .5));
            const pct = exact ? Math.max(0, mon.hp / mon.maxHP) : mon.hpPercent / 100;
            this.addElement(this.add.rectangle(x - 120, y + 8, Math.max(0, 240 * pct), 16, pct > .5 ? 0x58d66d : pct > .2 ? 0xf5d982 : 0xe74c3c).setOrigin(0, .5));
            this.addText(x, y + 25, exact ? `${mon.hp}/${mon.maxHP} PS` : `${mon.hpPercent}% PS`, { fontSize: '12px', fontStyle: 'bold', color: '#ffffff' });
        };
        info(720, 62, foe, false);
        info(270, 445, you, true);

        this.addElement(this.add.rectangle(500, 515, 940, 96, 0x172d3b, .97).setStrokeStyle(2, 0xe8d49b));
        const messages = (state.messages || []).slice(-3).join('\n');
        this.addText(500, 478, `Turno ${state.turn} · ${state.phase === 'ended' ? 'Fin del combate' : state.mustSwitch ? 'Elige tu reemplazo' : 'Elige tu acción'}`, { fontSize: '13px', color: '#b6d2d9' });
        this.addText(500, 515, messages || '¡Comienza el combate online!', { fontSize: '14px', wordWrap: { width: 880 }, align: 'center' });

        const leave = () => { this.closeOnlineSocket(); this.showMainMenu(); };
        this.buildButton(77, 18, 150, 27, 'SALIR', leave);
        this.backAction = leave;

        if (state.phase === 'ended') {
            const title = state.winner === 'you' ? '¡VICTORIA!' : state.winner === 'foe' ? 'Derrota' : '¡Empate!';
            this.addText(500, 250, title, { fontSize: '40px', fontStyle: 'bold', color: '#f5d982' });
            this.buildButton(500, 330, 320, 50, 'VOLVER AL MENÚ', leave);
            return;
        }

        const acted = !state.mustSwitch && state.phase === 'action' && !(state.waitingFor || []).includes('player');
        if (state.phase === 'switch' && !state.mustSwitch) {
            this.addText(500, 300, 'El rival está eligiendo su próximo Pokémon...', { fontSize: '17px', color: '#f5d982' });
            return;
        }
        if (acted) {
            this.addText(500, 300, 'Acción enviada. Esperando a tu rival...', { fontSize: '17px', color: '#f5d982' });
            return;
        }

        const reserves = state.you.team.filter(p => p.hp > 0 && !p.active);
        const pickSwitch = () => {
            reserves.forEach((p, i) => {
                this.buildButton(200 + (i % 3) * 300, 250 + Math.floor(i / 3) * 52, 280, 44,
                    `${p.name} · ${p.hp}/${p.maxHP} PS`, () => this.sendOnlineAction({ type: 'switch', index: p.index }));
            });
        };
        if (state.mustSwitch || this.onlinePickingSwitch) {
            this.addText(500, 205, state.mustSwitch ? 'Tu Pokémon se debilitó. Elige el reemplazo:' : '¿A quién mando al combate?', { fontSize: '17px', color: '#f5d982' });
            pickSwitch();
            if (!state.mustSwitch) this.buildButton(500, 390, 220, 38, 'VOLVER', () => { this.onlinePickingSwitch = false; this.renderOnlineBattle(); });
            return;
        }

        you.moveset.forEach((key, i) => {
            const move = MOVIMIENTOS[key] || { nombre: key, tipo: 'Normal', categoria: 'fisico', poder: 50 };
            const ppText = key === 'esfuerzo' ? '-- PP' : `${you.pp?.[key] ?? 0} PP`;
            const x = 280 + (i % 2) * 440, y = 250 + Math.floor(i / 2) * 56;
            this.drawMoveCard(x, y, 400, 48, { ...move, key }, ppText, null, () => {
                this.onlinePickingSwitch = false;
                this.sendOnlineAction({ type: 'move', key });
            });
        });
        if (reserves.length) {
            this.buildButton(500, 390, 300, 42, 'CAMBIAR POKÉMON', () => {
                this.onlinePickingSwitch = true;
                this.renderOnlineBattle();
            });
        }
    }
};
