import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { OnlineBattle, validateTeamData } from './battle-session.mjs';

// Servidor online sin dependencias: WebSocket (RFC 6455) + HTTP /health + static (dist).
// Uso: npm.cmd run online   (escucha en PORT/ONLINE_PORT, por defecto 8787)

const PORT = Number(process.env.PORT || process.env.ONLINE_PORT || 8787);
const DIST = join(process.cwd(), 'dist');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.wav':'audio/wav', '.ico':'image/x-icon' };
function serveStatic(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = normalize(join(DIST, p));
  if (!file.startsWith(normalize(DIST))) { res.writeHead(403); res.end('Forbidden'); return; }
  let target = file;
  if (!existsSync(target) || statSync(target).isDirectory()) target = join(DIST, 'index.html');
  if (!existsSync(target)) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('No encontrado. Ejecuta npm run build.'); return; }
  res.writeHead(200, { 'content-type': MIME[extname(target).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(target));
}
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rooms = new Map();

function roomCode() {
    let code;
    do {
        code = Array.from(randomBytes(6), b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
    } while (rooms.has(code));
    return code;
}

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function acceptKey(key) {
    return createHash('sha1').update(key + GUID).digest('base64');
}

function encodeFrame(text) {
    const payload = Buffer.from(text, 'utf8');
    let header;
    if (payload.length < 126) {
        header = Buffer.from([0x81, payload.length]);
    } else if (payload.length < 65536) {
        header = Buffer.alloc(4);
        header[0] = 0x81; header[1] = 126; header.writeUInt16BE(payload.length, 2);
    } else {
        header = Buffer.alloc(10);
        header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(payload.length), 2);
    }
    return Buffer.concat([header, payload]);
}

class Socket {
    constructor(socket) {
        this.socket = socket;
        this.buffer = Buffer.alloc(0);
        this.fragments = [];
        this.onMessage = null;
        this.onClose = null;
        socket.on('data', chunk => this.read(chunk));
        socket.on('close', () => this.onClose?.());
        socket.on('error', () => this.onClose?.());
    }
    read(chunk) {
        this.buffer = Buffer.concat([this.buffer, chunk]);
        for (;;) {
            if (this.buffer.length < 2) return;
            const fin = this.buffer[0] & 0x80;
            const opcode = this.buffer[0] & 0x0f;
            const masked = this.buffer[1] & 0x80;
            let length = this.buffer[1] & 0x7f;
            let offset = 2;
            if (length === 126) {
                if (this.buffer.length < offset + 2) return;
                length = this.buffer.readUInt16BE(offset); offset += 2;
            } else if (length === 127) {
                if (this.buffer.length < offset + 8) return;
                length = Number(this.buffer.readBigUInt64BE(offset)); offset += 8;
            }
            if (length > 1024 * 1024) { this.socket.destroy(); return; }
            const maskOffset = offset;
            if (masked) offset += 4;
            if (this.buffer.length < offset + length) return;
            let payload = this.buffer.subarray(offset, offset + length);
            if (masked) {
                const mask = this.buffer.subarray(maskOffset, maskOffset + 4);
                payload = Buffer.from(payload.map((byte, i) => byte ^ mask[i % 4]));
            }
            this.buffer = this.buffer.subarray(offset + length);
            if (opcode === 0x9) { this.socket.write(Buffer.from([0x8a, payload.length, ...payload])); continue; }
            if (opcode === 0x8) { this.socket.end(); return; }
            if (opcode === 0x1 || opcode === 0x0) {
                this.fragments.push(payload);
                if (fin) {
                    const text = Buffer.concat(this.fragments).toString('utf8');
                    this.fragments = [];
                    this.onMessage?.(text);
                }
            }
        }
    }
    send(data) {
        if (!this.socket.destroyed) this.socket.write(encodeFrame(JSON.stringify(data)));
    }
}

function sendState(room) {
    if (!room.battle) return;
    room.host?.send({ type: 'state', state: room.battle.snapshotFor('player') });
    room.guest?.send({ type: 'state', state: room.battle.snapshotFor('enemy') });
}

function handleMessage(room, client, message) {
    const fail = error => client.send({ type: 'error', message: error });
    if (message.type === 'team') {
        const error = validateTeamData(message.team);
        if (error) return fail(error);
        client.team = message.team;
        const other = room.host === client ? room.guest : room.host;
        other?.send({ type: 'opponentReady' });
        if (room.host?.team && room.guest?.team && !room.battle) {
            try {
                room.battle = new OnlineBattle(room.host.team, room.guest.team);
            } catch (error) {
                return fail(error.message);
            }
            sendState(room);
        }
        return;
    }
    if (message.type === 'action') {
        if (!room.battle) return fail('La batalla todavía no empezó.');
        const side = room.host === client ? 'player' : 'enemy';
        const error = room.battle.submitAction(side, message.action);
        if (error) return fail(error);
        sendState(room);
    }
}

const server = createServer((req, res) => {
    if (req.url === '/health') {
        res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
        res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
        return;
    }
    if (existsSync(DIST)) return serveStatic(req, res);
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Pokémon PvP online: conecta por WebSocket (ws://<host>:' + PORT + ') o ejecuta npm run build para servir la web.');
});

server.on('upgrade', (req, socket, head) => {
    const key = req.headers['sec-websocket-key'];
    if (!key) { socket.destroy(); return; }
    socket.write(
        'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\nConnection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${acceptKey(key)}\r\n\r\n`
    );
    const client = new Socket(socket);
    let room = null;
    let side = null;
    console.log(head.length ? '' : '', 'cliente conectado');

    client.onMessage = text => {
        let message;
        try { message = JSON.parse(text); } catch { return client.send({ type: 'error', message: 'Mensaje no válido.' }); }
        if (message.type === 'create') {
            const code = roomCode();
            room = { code, host: client, guest: null, battle: null };
            rooms.set(code, room);
            side = 'host';
            client.send({ type: 'room', code, role: 'host' });
            return;
        }
        if (message.type === 'join') {
            const code = String(message.code || '').trim().toUpperCase();
            room = rooms.get(code);
            if (!room) return client.send({ type: 'error', message: 'No existe una sala con ese código.' });
            if (room.guest) return client.send({ type: 'error', message: 'La sala ya está llena.' });
            room.guest = client;
            side = 'guest';
            client.send({ type: 'room', code, role: 'guest' });
            room.host?.send({ type: 'opponentJoined' });
            return;
        }
        if (!room) return client.send({ type: 'error', message: 'Primero crea o únete a una sala.' });
        handleMessage(room, client, message);
    };

    client.onClose = () => {
        if (!room || client._closed) return;
        client._closed = true;
        const other = side === 'host' ? room.guest : room.host;
        other?.send({ type: 'roomClosed', message: 'El rival abandonó la sala.' });
        rooms.delete(room.code);
        console.log(`sala ${room.code} cerrada (${rooms.size} abiertas)`);
    };
});

server.listen(PORT, () => console.log(`Servidor online en http://0.0.0.0:${PORT} (web + salas por código)`));
