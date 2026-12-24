const KEY = 'pokemon-pvp-audio-v1';
const clamp = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
export const BATTLE_TRACKS = [
    { id: 'kanto', label: 'Clásico' },
    { id: 'hoenn', label: 'Impulso' },
    { id: 'sinnoh', label: 'Dramático' }
];
export function readAudioSettings(storage) {
    let value;
    try { value = JSON.parse(storage?.getItem(KEY) || 'null'); } catch {}
    return { music: clamp(value?.music ?? 0.3), effects: clamp(value?.effects ?? 0.45), muted: value?.muted === true,
        track: BATTLE_TRACKS.some(t => t.id === value?.track) ? value.track : 'kanto' };
}
export function writeAudioSettings(settings, storage) {
    try { storage?.setItem(KEY, JSON.stringify(settings)); } catch {}
}

// Original eight-bar themes. Notes use MIDI pitch numbers, with 0 for rests.
// Temas propios con estilo de combate clásico: no usan música de los juegos originales.
const THEMES = {
    menu: { bpm: 92, melody: [64,0,67,71,69,0,67,0, 62,0,66,69,67,0,64,0, 60,64,67,0,71,0,69,67, 62,66,69,0,67,0,62,0],
        bass: [48,55,52,55, 50,57,54,57, 48,55,52,55, 50,57,55,50] },
    kanto: { bpm: 146, wave: 'triangle', melody: [64,67,71,74,71,67,69,71, 65,69,72,76,72,69,67,65, 64,67,71,76,74,71,67,64, 66,69,74,72,71,69,67,66],
        bass: [40,40,47,43, 41,41,48,45, 40,40,47,43, 42,45,47,42] },
    hoenn: { bpm: 154, wave: 'square', melody: [69,72,76,79,76,72,74,76, 71,74,79,83,79,74,72,71, 69,72,76,81,79,76,74,72, 74,71,69,71,72,0,69,0],
        bass: [45,45,52,45, 47,47,54,47, 45,45,52,45, 50,52,54,52] },
    sinnoh: { bpm: 138, wave: 'sawtooth', melody: [64,67,71,74,73,71,69,67, 65,68,72,75,74,72,70,68, 64,67,71,76,74,71,69,67, 66,69,73,71,69,66,64,63],
        bass: [40,40,40,40, 41,41,41,41, 43,43,43,43, 42,42,43,45] }
};
THEMES.battle = THEMES.kanto;
const hz = note => 440 * 2 ** ((note - 69) / 12);
const FX = {
    click: [76, 81], fire: [55, 62, 67], water: [74, 69, 64], electric: [83, 76, 88],
    psychic: [65, 72, 77], grass: [67, 71, 74], ice: [79, 76, 72],
    hit: [44, 38], critical: [72, 79, 84], effective: [67, 74, 79],
    status: [60, 63, 60], ability: [67, 72, 76], normal: [60, 65],
    condition_veneno: [49, 54, 47, 51], condition_toxico: [46, 52, 45, 49],
    condition_quemadura: [52, 57, 60, 55], condition_paralisis: [88, 73, 91, 69, 82],
    condition_sueno: [67, 64, 60], condition_congelacion: [83, 78, 74],
    condition_confusion: [65, 72, 66], statUp: [60, 64, 67, 72], statDown: [72, 67, 63, 58],
    ballThrow: [60, 67, 74], ballOpen: [72, 79, 84, 91], faintReturn: [67, 60, 53, 46]
};
export function moveSound(type) {
    return ({ Fuego: 'fire', Agua: 'water', 'Eléctrico': 'electric', 'Psíquico': 'psychic',
        Planta: 'grass', Hielo: 'ice' })[type] ?? 'normal';
}

export class GameAudio {
    constructor(storage) {
        this.storage = storage;
        this.settings = readAudioSettings(storage);
        this.mode = 'menu';
        this.context = null;
        this.voices = new Set();
        this.musicAudio = null;
        this.musicFileMode = null;
    }
    unlock() {
        if (!this.context) {
            const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
            if (!Audio) return;
            this.context = new Audio();
            this.musicBus = this.context.createGain();
            this.fxBus = this.context.createGain();
            this.musicBus.connect(this.context.destination);
            this.fxBus.connect(this.context.destination);
            this.applyVolumes();
            this.step = 0;
            this.nextTime = this.context.currentTime + .06;
            this.timer = setInterval(() => this.schedule(), 80);
        }
        if (this.context.state === 'suspended') this.context.resume().catch(() => {});
        this.syncFileMusic();
    }
    applyVolumes() {
        if (this.context) {
            const now = this.context.currentTime;
            this.musicBus.gain.setTargetAtTime(this.settings.muted || this.musicAudio ? 0 : this.settings.music * .38, now, .025);
            this.fxBus.gain.setTargetAtTime(this.settings.muted ? 0 : this.settings.effects * .55, now, .025);
        }
        if (this.musicAudio) {
            this.musicAudio.volume = this.settings.muted ? 0 : clamp(this.settings.music);
        }
    }
    update(patch) {
        this.settings = { ...this.settings, ...patch };
        writeAudioSettings(this.settings, this.storage);
        this.applyVolumes();
    }
    tone(note, time, duration, wave, volume, bus, music = false, endNote = note) {
        if (!this.context || !note) return;
        const ctx = this.context, osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(hz(note), time);
        osc.frequency.exponentialRampToValueAtTime(hz(endNote), time + duration);
        gain.gain.setValueAtTime(.0001, time);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), time + Math.min(.015, duration / 4));
        gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
        osc.connect(gain); gain.connect(bus);
        if (music) this.voices.add(osc);
        osc.onended = () => { this.voices.delete(osc); osc.disconnect(); gain.disconnect(); };
        osc.start(time); osc.stop(time + duration + .01);
    }
    schedule() {
        if (!this.context || this.context.state !== 'running') return;
        if (this.musicAudio) { this.step = 0; this.nextTime = this.context.currentTime + .1; return; }
        const theme = this.mode === 'battle' ? (THEMES[this.settings.track] || THEMES.kanto) : THEMES[this.mode], ctx = this.context;
        if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + .04;
        const beat = 60 / theme.bpm / 2;
        while (this.nextTime < ctx.currentTime + .18) {
            const i = this.step, t = this.nextTime;
            if (!this.settings.muted && this.settings.music > 0) {
                const note = theme.melody[i % theme.melody.length];
                this.tone(note, t, beat * .82, theme.wave || 'triangle', .32, this.musicBus, true);
                if (this.mode === 'battle' && note && i % 2 === 1)
                    this.tone(note + 12, t, beat * .4, theme.wave || 'triangle', .07, this.musicBus, true);
                if (i % 2 === 0) this.tone(theme.bass[(i / 2) % theme.bass.length], t, beat * 1.7, 'sine', .38, this.musicBus, true);
                if (this.mode === 'battle' && i % 4 === 0) this.tone(36, t, .09, 'triangle', .26, this.musicBus, true, 24);
                if (this.mode === 'battle' && i % 4 === 2) this.tone(48, t, .05, 'square', .08, this.musicBus, true, 36);
            }
            this.step = (i + 1) % theme.melody.length;
            this.nextTime += beat;
        }
    }
    setTrack(track) {
        if (!BATTLE_TRACKS.some(t => t.id === track)) return;
        this.update({ track });
        if (this.context && this.mode === 'battle') {
            for (const voice of this.voices) { try { voice.stop(); } catch {} }
            this.voices.clear();
            this.step = 0;
            this.nextTime = this.context.currentTime + .04;
        }
    }
    musicFileForMode() {
        if (this.mode !== 'battle') return 'audio/menu.mp3';
        const zone = this.battleZone || 'yermo';
        const map = { helado: 'hielo' };
        const name = map[zone] || zone;
        return `audio/${name}.mp3`;
    }
    syncFileMusic() {
        const AudioCtor = globalThis.Audio;
        if (typeof AudioCtor !== 'function') return;
        const file = this.musicFileForMode();
        if (this.musicFileMode === file && this.musicAudio) {
            this.applyVolumes();
            if (!this.settings.muted) this.musicAudio.play().catch(() => {});
            return;
        }
        if (this.musicAudio) { try { this.musicAudio.pause(); } catch {} this.musicAudio = null; }
        this.musicFileMode = file;
        const audio = new AudioCtor(file);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = this.settings.muted ? 0 : clamp(this.settings.music);
        this.musicAudio = audio;
        // if file fails to load/play, fall back to synth
        audio.addEventListener('error', () => {
            if (this.musicAudio === audio) { this.musicAudio = null; this.musicFileMode = null; this.applyVolumes(); }
        }, { once: true });
        audio.play().catch(() => {
            // autoplay blocked or missing file -> synth fallback
            if (this.musicAudio === audio) { this.musicAudio = null; this.musicFileMode = null; this.applyVolumes(); }
        });
        this.applyVolumes();
    }
    setBattleZone(zone) {
        this.battleZone = zone;
        if (this.mode === 'battle') this.syncFileMusic();
    }
    setMode(mode) {
        if (!THEMES[mode] || mode === this.mode) {
            if (mode === 'battle') this.syncFileMusic();
            return;
        }
        this.mode = mode;
        if (this.context) {
            for (const voice of this.voices) { try { voice.stop(); } catch {} }
            this.voices.clear();
            this.step = 0;
            this.nextTime = this.context.currentTime + .04;
        }
        this.syncFileMusic();
    }
    effect(name) {
        if (!this.context || this.context.state !== 'running' || this.settings.muted || !this.settings.effects) return;
        const notes = FX[name] ?? FX.normal, t = this.context.currentTime + .015;
        if (name === 'critical') {
            this.tone(43, t, .18, 'triangle', .55, this.fxBus, false, 31);
            this.tone(90, t + .015, .09, 'triangle', .3, this.fxBus, false, 76);
        }
        const electric = name === 'condition_paralisis';
        const poison = name === 'condition_veneno' || name === 'condition_toxico';
        const wave = electric ? 'sawtooth' : poison || name === 'hit' || name === 'condition_quemadura' ? 'triangle' : 'sine';
        notes.forEach((note, i) => this.tone(note, t + i * (electric ? .035 : .055), electric ? .065 : .13,
            wave, electric ? .22 : .4, this.fxBus, false, electric || poison ? note - 3 : note));
    }
    dispose() {
        clearInterval(this.timer);
        if (this.musicAudio) { try { this.musicAudio.pause(); } catch {} this.musicAudio = null; }
        this.context?.close().catch(() => {});
        this.context = null;
    }
}
