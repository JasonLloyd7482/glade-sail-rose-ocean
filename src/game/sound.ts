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
  | "heir"
  | "ward"
  | "breach"
  | "veiled"
  | "face"
  | "confirm";

export interface AmbienceContext {
  weatherId: string;
  terror: number;
  district: string;
}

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
let terrorNow = 0;
let districtNow = "whitechapel";
let ambience: {
  stop: () => void;
  apply: () => void;
} | null = null;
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
  if (name === "confirm") {
    playTone(audio, t, 0.12, 392, 0.1, "triangle");
    playTone(audio, t + 0.08, 0.16, 523.25, 0.09, "triangle");
    return;
  }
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
    playNoise(audio, t, 0.065, 0.14, 2600, 1.8, "bandpass");
    playTone(audio, t, 0.95, 523.25, 0.12, "triangle", (osc) => {
      osc.frequency.setValueAtTime(523.25, t);
      osc.frequency.linearRampToValueAtTime(498, t + 0.95);
    });
    playTone(audio, t, 0.8, 740, 0.07, "sine", (osc) => {
      osc.frequency.setValueAtTime(740, t);
      osc.frequency.linearRampToValueAtTime(712, t + 0.8);
    });
    playTone(audio, t, 0.42, 1115, 0.05, "sine");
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
    playTone(audio, t, 0.65, 246.94, 0.13, "sine");
    playTone(audio, t, 0.5, 246.94 * 2.02, 0.05, "sine");
    playTone(audio, t, 0.35, 246.94 * 3.01, 0.025, "triangle");
    playTone(audio, t + 0.36, 0.95, 185.0, 0.14, "sine");
    playTone(audio, t + 0.36, 0.75, 185.0 * 2.02, 0.055, "sine");
    playTone(audio, t + 0.36, 0.8, 92.5, 0.06, "sine");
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
    return;
  }
  if (name === "ward") {
    playNoise(audio, t, 0.16, 0.11, 1950, 1.3, "bandpass");
    playTone(audio, t + 0.04, 0.38, 440, 0.1, "triangle");
    playTone(audio, t + 0.06, 0.34, 659.25, 0.08, "sine");
    return;
  }
  if (name === "breach") {
    playTone(audio, t, 0.48, 84, 0.15, "sine", (osc) => {
      osc.frequency.setValueAtTime(84, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.48);
    });
    playNoise(audio, t, 0.36, 0.1, 260, 0.7, "lowpass");
    return;
  }
  if (name === "veiled") {
    playTone(audio, t, 1.1, 146.83, 0.1, "sine", (_osc, g) => {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    });
    playTone(audio, t, 1.1, 220, 0.08, "sine");
    playTone(audio, t, 1.1, 293.66, 0.07, "sine");
    return;
  }
  if (name === "face") {
    playTone(audio, t, 0.12, 1318.5, 0.1, "sine");
    playTone(audio, t + 0.05, 0.16, 1975.5, 0.08, "sine");
  }
}

function weatherBed(id: string) {
  if (id === "rain") return { type: "bandpass" as BiquadFilterType, freq: 1120, q: 0.65, gain: 0.038 };
  if (id === "storm") return { type: "bandpass" as BiquadFilterType, freq: 920, q: 0.6, gain: 0.042 };
  if (id === "drizzle") return { type: "bandpass" as BiquadFilterType, freq: 1650, q: 0.85, gain: 0.024 };
  if (id === "fog") return { type: "lowpass" as BiquadFilterType, freq: 320, q: 0.5, gain: 0.03 };
  if (id === "smog") return { type: "lowpass" as BiquadFilterType, freq: 260, q: 0.5, gain: 0.032 };
  return { type: "bandpass" as BiquadFilterType, freq: 640, q: 0.6, gain: 0.018 };
}

function rampParam(param: AudioParam, value: number, audio: AudioContext) {
  const now = audio.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(value, now + 0.45);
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
  if (ambience) {
    ambience.apply();
    return;
  }
  try {
    const src = audio.createBufferSource();
    src.buffer = noiseBuffer(audio, 2.4);
    src.loop = true;
    const filter = audio.createBiquadFilter();
    const weatherGain = audio.createGain();
    const master = audio.createGain();
    master.gain.value = 0.055;
    src.connect(filter);
    filter.connect(weatherGain);
    weatherGain.connect(master);

    const rumbleSrc = audio.createBufferSource();
    rumbleSrc.buffer = noiseBuffer(audio, 2.4);
    rumbleSrc.loop = true;
    const rumbleFilter = audio.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.value = 95;
    const rumbleGain = audio.createGain();
    rumbleGain.gain.value = 0;
    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(master);
    const rumbleLfo = audio.createOscillator();
    rumbleLfo.frequency.value = 0.12;
    const rumbleDepth = audio.createGain();
    rumbleDepth.gain.value = 0;
    rumbleLfo.connect(rumbleDepth);
    rumbleDepth.connect(rumbleGain.gain);

    const horn = audio.createOscillator();
    horn.type = "sine";
    horn.frequency.value = 110;
    const hornGain = audio.createGain();
    hornGain.gain.value = 0;
    horn.connect(hornGain);
    hornGain.connect(master);

    const tideSrc = audio.createBufferSource();
    tideSrc.buffer = noiseBuffer(audio, 2.4);
    tideSrc.loop = true;
    const tideFilter = audio.createBiquadFilter();
    tideFilter.type = "lowpass";
    tideFilter.frequency.value = 220;
    const tideGain = audio.createGain();
    tideGain.gain.value = 0;
    tideSrc.connect(tideFilter);
    tideFilter.connect(tideGain);
    tideGain.connect(master);
    const tideLfo = audio.createOscillator();
    tideLfo.frequency.value = 0.18;
    const tideDepth = audio.createGain();
    tideDepth.gain.value = 0;
    tideLfo.connect(tideDepth);
    tideDepth.connect(tideGain.gain);

    const lampA = audio.createOscillator();
    lampA.type = "sine";
    lampA.frequency.value = 120;
    const lampAGain = audio.createGain();
    lampAGain.gain.value = 0;
    lampA.connect(lampAGain);
    lampAGain.connect(master);
    const lampB = audio.createOscillator();
    lampB.type = "sine";
    lampB.frequency.value = 240;
    const lampBGain = audio.createGain();
    lampBGain.gain.value = 0;
    lampB.connect(lampBGain);
    lampBGain.connect(master);

    const draft = audio.createOscillator();
    draft.type = "sine";
    draft.frequency.value = 185;
    const draftGain = audio.createGain();
    draftGain.gain.value = 0;
    draft.connect(draftGain);
    draftGain.connect(master);

    const dread = audio.createOscillator();
    dread.type = "sine";
    dread.frequency.value = 55;
    const dreadGain = audio.createGain();
    dreadGain.gain.value = 0;
    dread.connect(dreadGain);
    dreadGain.connect(master);
    const dreadLfo = audio.createOscillator();
    dreadLfo.frequency.value = 0.35;
    const dreadDepth = audio.createGain();
    dreadDepth.gain.value = 0;
    dreadLfo.connect(dreadDepth);
    dreadDepth.connect(dreadGain.gain);

    master.connect(audio.destination);
    src.start();
    rumbleSrc.start();
    tideSrc.start();
    rumbleLfo.start();
    tideLfo.start();
    horn.start();
    lampA.start();
    lampB.start();
    draft.start();
    dread.start();
    dreadLfo.start();

    const apply = () => {
      const bed = weatherBed(weatherId);
      filter.type = bed.type;
      rampParam(filter.frequency, bed.freq, audio);
      filter.Q.value = bed.q;
      rampParam(weatherGain.gain, bed.gain, audio);
      const storm = weatherId === "storm";
      rampParam(rumbleGain.gain, storm ? 0.012 : 0, audio);
      rampParam(rumbleDepth.gain, storm && !reducedMotion() ? 0.006 : 0, audio);
      const docks = districtNow === "docks";
      const lamps = districtNow === "mayfair" || districtNow === "city";
      const alleys = districtNow === "whitechapel" || districtNow === "southwark";
      rampParam(hornGain.gain, docks ? 0.008 : 0, audio);
      rampParam(tideGain.gain, docks ? 0.006 : 0, audio);
      rampParam(tideDepth.gain, docks && !reducedMotion() ? 0.003 : 0, audio);
      rampParam(lampAGain.gain, lamps ? 0.006 : 0, audio);
      rampParam(lampBGain.gain, lamps ? 0.003 : 0, audio);
      rampParam(draftGain.gain, alleys ? 0.008 : 0, audio);
      if (terrorNow >= 12) {
        dreadLfo.frequency.value = 0.42;
        rampParam(dreadGain.gain, 0.016, audio);
        rampParam(dreadDepth.gain, reducedMotion() ? 0 : 0.006, audio);
      } else if (terrorNow >= 10) {
        dreadLfo.frequency.value = 0.35;
        rampParam(dreadGain.gain, 0.011, audio);
        rampParam(dreadDepth.gain, reducedMotion() ? 0 : 0.004, audio);
      } else {
        rampParam(dreadGain.gain, 0, audio);
        rampParam(dreadDepth.gain, 0, audio);
      }
    };
    apply();
    ambience = {
      apply,
      stop: () => {
        const nodes: AudioNode[] = [src, rumbleSrc, tideSrc, rumbleLfo, tideLfo, horn, lampA, lampB, draft, dread, dreadLfo, filter, weatherGain, rumbleFilter, rumbleGain, rumbleDepth, hornGain, tideFilter, tideGain, tideDepth, lampAGain, lampBGain, draftGain, dreadGain, dreadDepth, master];
        for (const node of nodes) {
          try {
            if ("stop" in node && typeof (node as OscillatorNode).stop === "function") (node as OscillatorNode).stop();
          } catch {
            /* already stopped */
          }
          try {
            node.disconnect();
          } catch {
            /* already disconnected */
          }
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

export function setAmbienceContext(ctxIn: AmbienceContext): void {
  weatherId = ctxIn.weatherId || "fog";
  terrorNow = ctxIn.terror || 0;
  districtNow = ctxIn.district || "whitechapel";
  try {
    if (ambience) ambience.apply();
    else if (prefs.sound && prefs.ambience && unlocked) startAmbience();
  } catch {
    /* ignore */
  }
}

export function setAmbienceWeather(id: string) {
  setAmbienceContext({ weatherId: id || "fog", terror: terrorNow, district: districtNow });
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
