import { createServer } from 'vite';
import { execFile } from 'node:child_process';

const gameId = 'pokemon-pvp-local-7f40d2';

async function isGameRunning(url) {
    try {
        const response = await fetch(new URL('game-id.txt', url), {
            signal: AbortSignal.timeout(2500)
        });
        return response.ok && (await response.text()).trim() === gameId;
    } catch {
        return false;
    }
}

function openGame(url) {
    console.log('El juego ya esta abierto. Puedes usar esta direccion: ' + url);
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], error => {
        if (error) console.log('Abre la direccion anterior en Chrome.');
    });
}

const defaultUrl = 'http://127.0.0.1:5173/';
if (await isGameRunning(defaultUrl)) {
    openGame(defaultUrl);
} else {
    let server;
    try {
        server = await createServer({ server: { host: '127.0.0.1', open: true } });
        await server.listen();
        server.printUrls();
    } catch (error) {
        await server?.close();
        const message = String(error.message);
        const match = message.match(/Found another Vite dev process for this project at (http:\/\/(?:127\.0\.0\.1|localhost):\d+\/?)/i);
        if (match) {
            openGame(match[1]);
        } else {
            console.error('No se pudo iniciar el juego:', error.message);
            process.exitCode = 1;
        }
    }
}
