export type Sfx =
  | "dice"
  | "full"
  | "complicated"
  | "fail"
  | "nat1"
  | "nat12"
  | "page"
  | "ink"
  | "brass"
  | "telegraph"
  | "terror8"
  | "terror12"
  | "dawn"
  | "dusk"
  | "night"
  | "heir";

const KEY = "londonhorror.audio.v1";
const DEFAULTS = { sound: true, ambience: false };

type Prefs = { sound: boolean; ambience: boolean };

let prefs: Prefs = { ...DEFAULTS };
let loaded = false;
let ctx: AudioContext | null = null;
let unlocked = false;
let unlockBound = false;
let lastName: Sfx | "" = "";
let lastAt = 0;
let weatherId = "fog";
let ambience: { stop: () => void } | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* a listener must never break audio */
    }
  }
}

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      sound: parsed.sound !== false,
      ambience: parsed.ambience === true,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function writePrefs(next: Prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* blocked storage keeps the in-memory choice */
  }
}

function ensureLoaded() {
  if (loaded) return;
  prefs = readPrefs();
  loaded = true;
}

function notify() {
  ensureLoaded();
  emit();
}

export function reducedMotion(): boolean {
  try {
    return !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  } catch {
    return false;
  }
}

export function getAudioPrefs(): { sound: boolean; ambience: boolean } {
  ensureLoaded();
  return { sound: prefs.sound, ambience: prefs.ambience };
}

export function subscribeAudio(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function ctor(): typeof AudioContext | null {
  try {
    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    return window.AudioContext ?? w.webkitAudioContext ?? null;
  } catch {
    return null;
  }
}

function ensureCtx(): AudioContext | null {
  if (ctx) return ctx;
  const C = ctor();
  if (!C) return null;
  try {
    ctx = new C();
    return ctx;
  } catch {
    ctx = null;
    return null;
  }
}

function envGain(audio: AudioContext, peak: number, attack: number, release: number, start: number, dur: number) {
  const g = audio.createGain();
  const p = Math.min(0.25, Math.max(0, peak));
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(p, start + Math.max(0.004, attack));
  g.gain.setValueAtTime(p, start + Math.max(attack, dur - release));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  g.connect(audio.destination);
  return g;
}

function noiseBuffer(audio: AudioContext, seconds: number) {
  const n = Math.max(1, Math.floor(audio.sampleRate * seconds));
  const buf = audio.createBuffer(1, n, audio.sampleRate);
  const data = buf.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    brown = (brown + 0.02 * white) / 1.02;
    data[i] = brown * 3.5;
  }
  return buf;
}

function playNoise(audio: AudioContext, start: number, dur: number, peak: number, freq: number, q: number, type: BiquadFilterType = "bandpass") {
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer(audio, dur + 0.05);
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = envGain(audio, peak, 0.008, 0.04, start, dur);
  src.connect(filter);
  filter.connect(g);
  src.start(start);
  src.stop(start + dur + 0.02);
}

function playTone(audio: AudioContext, start: number, dur: number, freq: number, peak: number, type: OscillatorType = "sine", extra?: (osc: OscillatorNode, g: GainNode) => void) {
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  const g = envGain(audio, peak, 0.012, Math.min(0.12, dur * 0.35), start, dur);
  extra?.(osc, g);
  osc.connect(g);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function synth(name: Sfx, audio: AudioContext) {
  const t = audio.currentTime + 0.01;
  if (name === "dice") {
    const gaps = [0, 0.07, 0.13, 0.18, 0.22];
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      playNoise(audio, t + (gaps[i] ?? 0.22), 0.045, 0.16, 1800 - i * 180, 1.4);
    }
    playTone(audio, t + 0.24, 0.08, 180, 0.12, "sine");
    return;
  }
  if (name === "full") {
    playTone(audio, t, 0.5, 220, 0.12, "triangle");
    playTone(audio, t + 0.08, 0.42, 277.18, 0.11, "triangle");
    playTone(audio, t + 0.16, 0.34, 329.63, 0.1, "triangle");
    return;
  }
  if (name === "complicated") {
    playTone(audio, t, 0.42, 293.66, 0.11, "triangle", (osc, g) => {
      const lfo = audio.createOscillator();
      lfo.frequency.value = 7;
      const depth = audio.createGain();
      depth.gain.value = 0.03;
      lfo.connect(depth);
      depth.connect(g.gain);
      lfo.start(t);
      lfo.stop(t + 0.44);
      osc.frequency.setValueAtTime(293.66, t);
    });
    playTone(audio, t + 0.06, 0.36, 311.13, 0.1, "triangle");
    return;
  }
  if (name === "fail") {
    const osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.38);
    const g = envGain(audio, 0.16, 0.01, 0.12, t, 0.4);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.42);
    playNoise(audio, t, 0.22, 0.08, 280, 0.8, "lowpass");
    return;
  }
  if (name === "nat1") {
    playTone(audio, t, 0.9, 1568, 0.1, "sine");
    playTone(audio, t, 0.7, 1568 * 2.76, 0.04, "sine");
    playTone(audio, t, 0.5, 1568 * 5.4, 0.025, "sine");
    return;
  }
  if (name === "nat12") {
    playTone(audio, t, 1.1, 196, 0.14, "sine");
    playTone(audio, t, 0.9, 196 * 1.47, 0.06, "sine");
    playTone(audio, t, 0.7, 196 * 2.31, 0.04, "triangle");
    playNoise(audio, t, 0.18, 0.1, 900, 0.7, "highpass");
    return;
  }
  if (name === "page") {
    playNoise(audio, t, 0.18, 0.1, 1400, 0.6, "bandpass");
    return;
  }
  if (name === "ink") {
    playNoise(audio, t, 0.09, 0.12, 2400, 0.8, "highpass");
    return;
  }
  if (name === "brass") {
    playTone(audio, t, 0.04, 2400, 0.1, "sine");
    return;
  }
  if (name === "telegraph") {
    playTone(audio, t, 0.03, 1100, 0.1, "square");
    return;
  }
  if (name === "terror8") {
    playTone(audio, t, 0.7, 330, 0.12, "sine");
    playTone(audio, t, 0.55, 330 * 2.02, 0.04, "sine");
    return;
  }
  if (name === "terror12") {
    playTone(audio, t, 0.75, 220, 0.13, "sine");
    playTone(audio, t, 0.6, 220 * 2.02, 0.045, "sine");
    return;
  }
  if (name === "dawn") {
    playTone(audio, t, 0.28, 293.66, 0.1, "sine");
    playTone(audio, t + 0.12, 0.28, 349.23, 0.1, "sine");
    playTone(audio, t + 0.24, 0.32, 440, 0.1, "sine");
    return;
  }
  if (name === "dusk") {
    playTone(audio, t, 0.28, 440, 0.1, "sine");
    playTone(audio, t + 0.12, 0.28, 349.23, 0.1, "sine");
    playTone(audio, t + 0.24, 0.32, 293.66, 0.1, "sine");
    return;
  }
  if (name === "night") {
    playNoise(audio, t, 0.8, 0.08, 220, 0.7, "lowpass");
    playTone(audio, t, 0.8, 73, 0.08, "sine");
    return;
  }
  if (name === "heir") {
    playTone(audio, t + 0.5, 1.2, 147, 0.12, "sine");
    playTone(audio, t + 0.5, 0.9, 147 * 2.01, 0.04, "sine");
  }
}

function stopAmbience() {
  try {
    ambience?.stop();
  } catch {
    /* already gone */
  }
  ambience = null;
}

function startAmbience() {
  if (!unlocked || !prefs.sound || !prefs.ambience) {
    stopAmbience();
    return;
  }
  const audio = ensureCtx();
  if (!audio) return;
  try {
    if (audio.state === "suspended") void audio.resume();
  } catch {
    return;
  }
  stopAmbience();
  try {
    const src = audio.createBufferSource();
    src.buffer = noiseBuffer(audio, 2.4);
    src.loop = true;
    const filter = audio.createBiquadFilter();
    const wet = weatherId === "rain" || weatherId === "fog";
    filter.type = wet ? "bandpass" : "lowpass";
    filter.frequency.value = wet ? 900 : 280;
    filter.Q.value = wet ? 0.7 : 0.5;
    const g = audio.createGain();
    g.gain.value = 0.045;
    src.connect(filter);
    filter.connect(g);
    g.connect(audio.destination);
    src.start();
    ambience = {
      stop: () => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
        try {
          src.disconnect();
          filter.disconnect();
          g.disconnect();
        } catch {
          /* already disconnected */
        }
      },
    };
  } catch {
    ambience = null;
  }
}

function syncAmbience() {
  if (typeof document !== "undefined" && document.hidden) {
    stopAmbience();
    return;
  }
  if (prefs.sound && prefs.ambience && unlocked) startAmbience();
  else stopAmbience();
}

function onVis() {
  try {
    syncAmbience();
  } catch {
    /* ignore */
  }
}

export function setAmbienceWeather(id: string) {
  weatherId = id || "fog";
  try {
    if (ambience) startAmbience();
  } catch {
    /* ignore */
  }
}

export function unlockAudio(): void {
  try {
    ensureLoaded();
    const audio = ensureCtx();
    if (!audio) return;
    unlocked = true;
    if (audio.state === "suspended") void audio.resume();
    syncAmbience();
  } catch {
    /* missing or throwing Web Audio stays silent */
  }
}

export function bindAudioUnlock() {
  if (unlockBound || typeof window === "undefined") return;
  unlockBound = true;
  const once = () => {
    unlockAudio();
    window.removeEventListener("pointerdown", once);
    window.removeEventListener("keydown", once);
  };
  try {
    window.addEventListener("pointerdown", once, { once: true });
    window.addEventListener("keydown", once, { once: true });
    document.addEventListener("visibilitychange", onVis);
  } catch {
    /* ignore */
  }
}

export function setAudioPrefs(p: Partial<{ sound: boolean; ambience: boolean }>): void {
  try {
    ensureLoaded();
    prefs = {
      sound: p.sound ?? prefs.sound,
      ambience: p.ambience ?? prefs.ambience,
    };
    writePrefs(prefs);
    syncAmbience();
    notify();
  } catch {
    /* ignore */
  }
}

export function playSfx(name: Sfx): void {
  try {
    ensureLoaded();
    if (!prefs.sound || !unlocked) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (lastName === name && now - lastAt < 120) return;
    lastName = name;
    lastAt = now;
    const audio = ensureCtx();
    if (!audio) return;
    if (audio.state === "suspended") void audio.resume();
    synth(name, audio);
  } catch {
    /* no error reaches the console */
  }
}
