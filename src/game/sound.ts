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
  | "confirm"
  | "deedMilestone"
  | "waxSeal"
  | "endingTriumph"
  | "endingPyrrhic"
  | "endingBreach"
  | "endingFallen";

export interface AmbienceContext {
  weatherId: string;
  terror: number;
  district: string;
}

const KEY = "londonhorror.audio.v1";
const PREFS_KEY = KEY;
void PREFS_KEY;
const DEFAULTS = { sound: true, ambience: false, music: true };

export interface AudioPrefs {
  sound: boolean;
  ambience: boolean;
  music: boolean;
}

type Prefs = AudioPrefs;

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

const pinkBuffers = new WeakMap<AudioContext, AudioBuffer>();
const parlorReverbs = new WeakMap<AudioContext, { send: GainNode; conv: ConvolverNode; ret: GainNode }>();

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
      music: parsed.music !== false,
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

export function getAudioPrefs(): AudioPrefs {
  ensureLoaded();
  return { sound: prefs.sound, ambience: prefs.ambience, music: prefs.music };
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
    try { ctx.addEventListener?.("statechange", () => emit()); } catch { /* ignore */ }
    return ctx;
  } catch {
    ctx = null;
    return null;
  }
}

export function isAudioRunning(): boolean {
  try {
    return !!ctx && ctx.state === "running";
  } catch {
    return false;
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

function getPinkNoiseBuffer(audio: AudioContext): AudioBuffer {
  const cached = pinkBuffers.get(audio);
  if (cached) return cached;
  const n = Math.max(1, Math.floor(audio.sampleRate * 1.5));
  const buf = audio.createBuffer(1, n, audio.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    b6 = white * 0.115926;
    const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    data[i] = Math.max(-1, Math.min(1, pink * 0.11));
  }
  pinkBuffers.set(audio, buf);
  return buf;
}

function getParlorReverb(audio: AudioContext) {
  const cached = parlorReverbs.get(audio);
  if (cached) return cached;
  const sr = audio.sampleRate;
  const len = Math.max(1, Math.floor(sr * 1.8));
  const preDelay = Math.floor(sr * 0.018);
  const tailLen = Math.max(1, len - preDelay);
  const ir = audio.createBuffer(2, len, sr);
  const alpha = Math.min(1, (2 * Math.PI * 2200) / sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      if (i < preDelay) {
        data[i] = 0;
        continue;
      }
      const env = Math.pow(1 - (i - preDelay) / tailLen, 3.2);
      const white = Math.random() * 2 - 1;
      lp += alpha * (white - lp);
      data[i] = lp * env;
    }
  }
  const send = audio.createGain();
  const conv = audio.createConvolver();
  conv.buffer = ir;
  const ret = audio.createGain();
  ret.gain.value = 0.85;
  send.connect(conv);
  conv.connect(ret);
  ret.connect(audio.destination);
  const pack = { send, conv, ret };
  parlorReverbs.set(audio, pack);
  return pack;
}

function decayGain(audio: AudioContext, start: number, attack: number, dur: number, peak: number) {
  const g = audio.createGain();
  const p = Math.max(0.0001, peak);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(p, start + Math.max(0.001, attack));
  g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(attack + 0.01, dur));
  return g;
}

function connectDryWet(audio: AudioContext, src: AudioNode, dryAmt: number, wetAmt: number) {
  const dry = audio.createGain();
  dry.gain.value = dryAmt;
  src.connect(dry);
  dry.connect(audio.destination);
  const wet = audio.createGain();
  wet.gain.value = wetAmt;
  src.connect(wet);
  wet.connect(getParlorReverb(audio).send);
}

function pinkBurst(audio: AudioContext, start: number, dur: number) {
  const src = audio.createBufferSource();
  src.buffer = getPinkNoiseBuffer(audio);
  src.loop = true;
  const offset = Math.random() * 0.8;
  src.start(start, offset);
  src.stop(start + dur + 0.02);
  return src;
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

function playPageTurn(audio: AudioContext, t: number) {
  const pitchJitter = 0.94 + Math.random() * 0.12;
  const durJitter = 0.93 + Math.random() * 0.14;
  const bus = audio.createGain();
  connectDryWet(audio, bus, 0.85, 0.15);

  const lift = pinkBurst(audio, t, 0.045 * durJitter);
  const liftBp = audio.createBiquadFilter();
  liftBp.type = "bandpass";
  liftBp.Q.value = 1.6;
  liftBp.frequency.setValueAtTime(2600 * pitchJitter, t);
  liftBp.frequency.linearRampToValueAtTime(3600 * pitchJitter, t + 0.045 * durJitter);
  const liftEnv = decayGain(audio, t, 0.010, 0.045 * durJitter, 0.045);
  lift.connect(liftBp);
  liftBp.connect(liftEnv);
  liftEnv.connect(bus);

  const tick = pinkBurst(audio, t + 0.006, 0.012);
  const tickHp = audio.createBiquadFilter();
  tickHp.type = "highpass";
  tickHp.frequency.value = 3200 * pitchJitter;
  const tickEnv = decayGain(audio, t + 0.006, 0.002, 0.012, 0.022);
  tick.connect(tickHp);
  tickHp.connect(tickEnv);
  tickEnv.connect(bus);

  const whoosh = pinkBurst(audio, t + 0.030, 0.190 * durJitter);
  const whooshBp = audio.createBiquadFilter();
  whooshBp.type = "bandpass";
  whooshBp.Q.value = 1.1;
  whooshBp.frequency.setValueAtTime(520 * pitchJitter, t + 0.030);
  whooshBp.frequency.linearRampToValueAtTime(1550 * pitchJitter, t + 0.115 * durJitter);
  whooshBp.frequency.linearRampToValueAtTime(680 * pitchJitter, t + 0.220 * durJitter);
  const whooshEnv = audio.createGain();
  whooshEnv.gain.setValueAtTime(0.0001, t + 0.030);
  whooshEnv.gain.linearRampToValueAtTime(0.075, t + 0.115 * durJitter);
  whooshEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.220 * durJitter);
  whoosh.connect(whooshBp);
  whooshBp.connect(whooshEnv);
  whooshEnv.connect(bus);

  const shimmer = pinkBurst(audio, t + 0.035, 0.170 * durJitter);
  const shimmerBp = audio.createBiquadFilter();
  shimmerBp.type = "bandpass";
  shimmerBp.Q.value = 1.4;
  shimmerBp.frequency.setValueAtTime(2200 * pitchJitter, t + 0.035);
  shimmerBp.frequency.linearRampToValueAtTime(4100 * pitchJitter, t + 0.120 * durJitter);
  shimmerBp.frequency.linearRampToValueAtTime(1900 * pitchJitter, t + 0.205 * durJitter);
  const shimmerGain = audio.createGain();
  shimmerGain.gain.value = 0.030;
  const lfo = audio.createOscillator();
  lfo.frequency.value = 20;
  const lfoDepth = audio.createGain();
  lfoDepth.gain.value = 0.006;
  lfo.connect(lfoDepth);
  lfoDepth.connect(shimmerGain.gain);
  lfo.start(t + 0.035);
  lfo.stop(t + 0.205 * durJitter + 0.02);
  const shimmerEnv = decayGain(audio, t + 0.035, 0.045, 0.17 * durJitter, 1.0);
  shimmer.connect(shimmerBp);
  shimmerBp.connect(shimmerGain);
  shimmerGain.connect(shimmerEnv);
  shimmerEnv.connect(bus);

  const settleAt = t + 0.195 * durJitter;
  const settle = pinkBurst(audio, settleAt, 0.075 * durJitter);
  const settleLp = audio.createBiquadFilter();
  settleLp.type = "lowpass";
  settleLp.Q.value = 0.7;
  settleLp.frequency.setValueAtTime(380, settleAt);
  settleLp.frequency.linearRampToValueAtTime(180, settleAt + 0.075 * durJitter);
  const settleEnv = decayGain(audio, settleAt, 0.012, 0.075 * durJitter, 0.046);
  settle.connect(settleLp);
  settleLp.connect(settleEnv);
  settleEnv.connect(bus);

  const patAt = t + 0.200 * durJitter;
  const pat = audio.createOscillator();
  pat.type = "sine";
  pat.frequency.value = 140 * pitchJitter;
  const patEnv = decayGain(audio, patAt, 0.006, 0.055 * durJitter, 0.016);
  pat.connect(patEnv);
  patEnv.connect(bus);
  pat.start(patAt);
  pat.stop(patAt + 0.055 * durJitter + 0.02);
}

function playTelegraphClick(audio: AudioContext, t: number, mult: number) {
  const burst = pinkBurst(audio, t, 0.014);
  const bp = audio.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  bp.Q.value = 1.6;
  const env = decayGain(audio, t, 0.002, 0.014, 0.065 * mult);
  burst.connect(bp);
  bp.connect(env);
  env.connect(audio.destination);
  for (const [freq, peak] of [[920, 0.04 * mult], [1480, 0.02 * mult]] as const) {
    const osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const g = decayGain(audio, t, 0.002, 0.026, peak);
    osc.connect(g);
    g.connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }
}

function playChimeNote(audio: AudioContext, bus: GainNode, start: number, freq: number, peak: number, harm: number, dur: number) {
  const lp = audio.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1600;
  lp.connect(bus);
  const fund = audio.createOscillator();
  fund.type = "sine";
  fund.frequency.value = freq;
  const fundEnv = decayGain(audio, start, 0.006, dur, peak);
  fund.connect(fundEnv);
  fundEnv.connect(lp);
  fund.start(start);
  fund.stop(start + dur + 0.04);
  const over = audio.createOscillator();
  over.type = "sine";
  over.frequency.value = freq * 2;
  const overEnv = decayGain(audio, start, 0.006, dur, peak * harm);
  over.connect(overEnv);
  overEnv.connect(lp);
  over.start(start);
  over.stop(start + dur + 0.04);
}

function synth(name: Sfx, audio: AudioContext) {
  const t = audio.currentTime + 0.01;
  switch (name) {
    case "confirm": {
      const bus = audio.createGain();
      connectDryWet(audio, bus, 0.85, 0.15);
      playChimeNote(audio, bus, t, 293.66, 0.055, 0.22, 0.24);
      playChimeNote(audio, bus, t + 0.065, 440, 0.045, 0.22, 0.24);
      break;
    }
    case "deedMilestone": {
      const bus = audio.createGain();
      connectDryWet(audio, bus, 0.8, 0.2);
      playChimeNote(audio, bus, t, 392, 0.07, 0.55, 0.28);
      playChimeNote(audio, bus, t + 0.09, 493.88, 0.065, 0.58, 0.26);
      playChimeNote(audio, bus, t + 0.18, 587.33, 0.08, 0.7, 0.3);
      break;
    }
    case "waxSeal": {
      playTone(audio, t, 0.09, 92, 0.16, "sine");
      playNoise(audio, t, 0.05, 0.12, 420, 1.1);
      playNoise(audio, t + 0.04, 0.08, 0.05, 1800, 0.8);
      break;
    }
    case "endingTriumph": {
      playTone(audio, t, 0.7, 261.63, 0.1, "triangle");
      playTone(audio, t + 0.28, 0.7, 329.63, 0.1, "triangle");
      playTone(audio, t + 0.56, 0.9, 392, 0.11, "triangle");
      playTone(audio, t + 0.9, 1.2, 523.25, 0.09, "sine");
      break;
    }
    case "endingPyrrhic": {
      playTone(audio, t, 0.8, 246.94, 0.1, "triangle");
      playTone(audio, t + 0.35, 0.75, 293.66, 0.09, "triangle");
      playTone(audio, t + 0.75, 1.1, 220, 0.1, "sine");
      break;
    }
    case "endingBreach": {
      playTone(audio, t, 1.1, 110, 0.12, "sawtooth");
      playTone(audio, t + 0.4, 1.2, 116.54, 0.1, "sawtooth");
      playNoise(audio, t + 0.2, 0.8, 0.08, 240, 0.7);
      break;
    }
    case "endingFallen": {
      playTone(audio, t, 1.4, 196, 0.09, "sine");
      playTone(audio, t + 0.55, 1.5, 146.83, 0.08, "sine");
      playTone(audio, t + 1.15, 1.3, 98, 0.07, "triangle");
      break;
    }
    case "dice": {
      const gaps = [0, 0.07, 0.13, 0.18, 0.22];
      const n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        playNoise(audio, t + (gaps[i] ?? 0.22), 0.045, 0.16, 1800 - i * 180, 1.4);
      }
      playTone(audio, t + 0.24, 0.08, 180, 0.12, "sine");
      break;
    }
    case "full": {
      playTone(audio, t, 0.5, 220, 0.12, "triangle");
      playTone(audio, t + 0.08, 0.42, 277.18, 0.11, "triangle");
      playTone(audio, t + 0.16, 0.34, 329.63, 0.1, "triangle");
      break;
    }
    case "complicated": {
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
      break;
    }
    case "fail": {
      const osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.38);
      const g = envGain(audio, 0.16, 0.01, 0.12, t, 0.4);
      osc.connect(g);
      osc.start(t);
      osc.stop(t + 0.42);
      playNoise(audio, t, 0.22, 0.08, 280, 0.8, "lowpass");
      break;
    }
    case "nat1": {
      playTone(audio, t, 0.9, 1568, 0.1, "sine");
      playTone(audio, t, 0.7, 1568 * 2.76, 0.04, "sine");
      playTone(audio, t, 0.5, 1568 * 5.4, 0.025, "sine");
      break;
    }
    case "nat12": {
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
      break;
    }
    case "page": {
      playPageTurn(audio, t);
      break;
    }
    case "ink": {
      const first = pinkBurst(audio, t, 0.055);
      const firstBp = audio.createBiquadFilter();
      firstBp.type = "bandpass";
      firstBp.Q.value = 1.9;
      firstBp.frequency.setValueAtTime(2800, t);
      firstBp.frequency.linearRampToValueAtTime(4100, t + 0.055);
      const firstEnv = decayGain(audio, t, 0.006, 0.055, 0.052);
      first.connect(firstBp);
      firstBp.connect(firstEnv);
      firstEnv.connect(audio.destination);
      const second = pinkBurst(audio, t + 0.038, 0.075);
      const secondBp = audio.createBiquadFilter();
      secondBp.type = "bandpass";
      secondBp.Q.value = 1.9;
      secondBp.frequency.setValueAtTime(3400, t + 0.038);
      secondBp.frequency.linearRampToValueAtTime(2200, t + 0.113);
      const secondEnv = decayGain(audio, t + 0.038, 0.006, 0.075, 0.052);
      second.connect(secondBp);
      secondBp.connect(secondEnv);
      secondEnv.connect(audio.destination);
      break;
    }
    case "brass": {
      const burst = pinkBurst(audio, t, 0.010);
      const bp = audio.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3100;
      bp.Q.value = 1.5;
      const env = decayGain(audio, t, 0.002, 0.010, 0.040);
      burst.connect(bp);
      bp.connect(env);
      env.connect(audio.destination);
      const a = audio.createOscillator();
      a.type = "sine";
      a.frequency.value = 1120;
      const ag = decayGain(audio, t, 0.003, 0.070, 0.045);
      a.connect(ag);
      ag.connect(audio.destination);
      a.start(t);
      a.stop(t + 0.09);
      const b = audio.createOscillator();
      b.type = "sine";
      b.frequency.value = 1715;
      const bg = decayGain(audio, t, 0.003, 0.045, 0.024);
      b.connect(bg);
      bg.connect(audio.destination);
      b.start(t);
      b.stop(t + 0.07);
      break;
    }
    case "telegraph": {
      playTelegraphClick(audio, t, 1.0);
      playTelegraphClick(audio, t + 0.038, 0.72);
      break;
    }
    case "terror8": {
      playTone(audio, t, 0.7, 330, 0.12, "sine");
      playTone(audio, t, 0.55, 330 * 2.02, 0.04, "sine");
      break;
    }
    case "terror12": {
      playTone(audio, t, 0.65, 246.94, 0.13, "sine");
      playTone(audio, t, 0.5, 246.94 * 2.02, 0.05, "sine");
      playTone(audio, t, 0.35, 246.94 * 3.01, 0.025, "triangle");
      playTone(audio, t + 0.36, 0.95, 185.0, 0.14, "sine");
      playTone(audio, t + 0.36, 0.75, 185.0 * 2.02, 0.055, "sine");
      playTone(audio, t + 0.36, 0.8, 92.5, 0.06, "sine");
      break;
    }
    case "dawn": {
      playTone(audio, t, 0.28, 293.66, 0.1, "sine");
      playTone(audio, t + 0.12, 0.28, 349.23, 0.1, "sine");
      playTone(audio, t + 0.24, 0.32, 440, 0.1, "sine");
      break;
    }
    case "dusk": {
      playTone(audio, t, 0.28, 440, 0.1, "sine");
      playTone(audio, t + 0.12, 0.28, 349.23, 0.1, "sine");
      playTone(audio, t + 0.24, 0.32, 293.66, 0.1, "sine");
      break;
    }
    case "night": {
      playNoise(audio, t, 0.8, 0.08, 220, 0.7, "lowpass");
      playTone(audio, t, 0.8, 73, 0.08, "sine");
      break;
    }
    case "heir": {
      playTone(audio, t + 0.5, 1.2, 147, 0.12, "sine");
      playTone(audio, t + 0.5, 0.9, 147 * 2.01, 0.04, "sine");
      break;
    }
    case "ward": {
      playNoise(audio, t, 0.16, 0.11, 1950, 1.3, "bandpass");
      playTone(audio, t + 0.04, 0.38, 440, 0.1, "triangle");
      playTone(audio, t + 0.06, 0.34, 659.25, 0.08, "sine");
      break;
    }
    case "breach": {
      playTone(audio, t, 0.48, 84, 0.15, "sine", (osc) => {
        osc.frequency.setValueAtTime(84, t);
        osc.frequency.exponentialRampToValueAtTime(46, t + 0.48);
      });
      playNoise(audio, t, 0.36, 0.1, 260, 0.7, "lowpass");
      break;
    }
    case "veiled": {
      playTone(audio, t, 1.1, 146.83, 0.1, "sine", (_osc, g) => {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.1, t + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      });
      playTone(audio, t, 1.1, 220, 0.08, "sine");
      playTone(audio, t, 1.1, 293.66, 0.07, "sine");
      break;
    }
    case "face": {
      const bus = audio.createGain();
      connectDryWet(audio, bus, 0.85, 0.15);
      playChimeNote(audio, bus, t, 659.25, 0.042, 0.15, 0.19);
      playChimeNote(audio, bus, t + 0.055, 987.77, 0.030, 0.15, 0.19);
      break;
    }
  }
}

type PianoEvent = {
  beat: number;
  midi: number;
  dur: number;
  vel: number;
  evenOnly?: boolean;
  highOnly?: boolean;
};

type ViolinEvent = {
  beat: number;
  midi: number;
  dur: number;
  vel: number;
  slideTo?: number;
  highOnly?: boolean;
};

interface ScoreConfig {
  beatSec: number;
  beatSecHigh?: number;
  loopBeats: number;
  cutoffScale: number;
  reverbWet: number;
  events: readonly PianoEvent[];
}

const TITLE_PIANO_SCORE: readonly PianoEvent[] = [
  { beat: 0.0, midi: 38, dur: 3.8, vel: 0.48 }, { beat: 0.0, midi: 45, dur: 3.4, vel: 0.36 },
  { beat: 0.5, midi: 69, dur: 2.6, vel: 0.54 },
  { beat: 1.75, midi: 65, dur: 2.2, vel: 0.46 },
  { beat: 2.75, midi: 64, dur: 2.0, vel: 0.42 },
  { beat: 3.6, midi: 62, dur: 2.8, vel: 0.44 },
  { beat: 4.2, midi: 38, dur: 3.6, vel: 0.44 }, { beat: 4.2, midi: 45, dur: 3.2, vel: 0.34 },
  { beat: 4.8, midi: 69, dur: 2.4, vel: 0.50 },
  { beat: 5.9, midi: 73, dur: 2.8, vel: 0.52 },
  { beat: 5.95, midi: 85, dur: 3.2, vel: 0.24, evenOnly: true },
  { beat: 7.0, midi: 34, dur: 3.0, vel: 0.45 }, { beat: 7.0, midi: 41, dur: 2.8, vel: 0.34 }, { beat: 7.0, midi: 70, dur: 2.2, vel: 0.46 },
  { beat: 8.1, midi: 33, dur: 3.2, vel: 0.46 }, { beat: 8.1, midi: 43, dur: 2.8, vel: 0.34 }, { beat: 8.1, midi: 67, dur: 2.4, vel: 0.40 },
  { beat: 9.5, midi: 43, dur: 3.6, vel: 0.46 }, { beat: 9.5, midi: 50, dur: 3.2, vel: 0.34 }, { beat: 9.5, midi: 70, dur: 2.5, vel: 0.52 },
  { beat: 10.8, midi: 67, dur: 2.2, vel: 0.44 },
  { beat: 11.8, midi: 64, dur: 2.6, vel: 0.40 },
  { beat: 13.2, midi: 43, dur: 3.4, vel: 0.46 }, { beat: 13.2, midi: 51, dur: 3.2, vel: 0.36 },
  { beat: 13.8, midi: 75, dur: 2.6, vel: 0.54 },
  { beat: 15.0, midi: 74, dur: 2.0, vel: 0.46 },
  { beat: 15.9, midi: 37, dur: 3.2, vel: 0.44 }, { beat: 15.9, midi: 43, dur: 3.0, vel: 0.36 }, { beat: 15.9, midi: 73, dur: 2.6, vel: 0.48 },
  { beat: 17.2, midi: 38, dur: 3.8, vel: 0.48 }, { beat: 17.2, midi: 45, dur: 3.4, vel: 0.34 }, { beat: 17.2, midi: 69, dur: 3.0, vel: 0.42 },
  { beat: 19.2, midi: 41, dur: 3.4, vel: 0.46 }, { beat: 19.2, midi: 48, dur: 3.0, vel: 0.36 }, { beat: 19.2, midi: 69, dur: 2.4, vel: 0.50 },
  { beat: 20.3, midi: 72, dur: 2.2, vel: 0.48 },
  { beat: 21.3, midi: 76, dur: 2.6, vel: 0.46 },
  { beat: 22.6, midi: 42, dur: 3.2, vel: 0.46 }, { beat: 22.6, midi: 48, dur: 3.0, vel: 0.36 }, { beat: 22.6, midi: 75, dur: 2.5, vel: 0.52 },
  { beat: 23.9, midi: 74, dur: 2.2, vel: 0.44 },
  { beat: 25.0, midi: 43, dur: 3.2, vel: 0.44 }, { beat: 25.0, midi: 50, dur: 2.8, vel: 0.34 }, { beat: 25.0, midi: 70, dur: 2.4, vel: 0.46 },
  { beat: 26.2, midi: 45, dur: 3.4, vel: 0.46 }, { beat: 26.2, midi: 52, dur: 3.0, vel: 0.34 }, { beat: 26.2, midi: 67, dur: 2.2, vel: 0.40 },
  { beat: 27.3, midi: 61, dur: 2.8, vel: 0.38 },
  { beat: 28.8, midi: 38, dur: 4.5, vel: 0.48 }, { beat: 28.8, midi: 45, dur: 4.0, vel: 0.34 }, { beat: 28.8, midi: 64, dur: 2.4, vel: 0.42 },
  { beat: 30.0, midi: 65, dur: 2.2, vel: 0.46 },
  { beat: 31.0, midi: 69, dur: 2.4, vel: 0.44 },
  { beat: 31.05, midi: 81, dur: 3.4, vel: 0.22, evenOnly: true },
  { beat: 32.1, midi: 68, dur: 2.8, vel: 0.46 },
  { beat: 33.3, midi: 65, dur: 2.2, vel: 0.38 },
  { beat: 34.2, midi: 50, dur: 3.8, vel: 0.36 }, { beat: 34.2, midi: 57, dur: 3.8, vel: 0.32 }, { beat: 34.2, midi: 64, dur: 4.0, vel: 0.34 },
];

function playPianoNote(audio: AudioContext, bus: GainNode, midi: number, start: number, dur: number, vel: number, cutoffScale = 1.0) {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const lp = audio.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.7;
  const openHz = Math.min(2900, Math.max(500, Math.min(2400, Math.max(650, f * (2.4 + vel * 2.1))) * cutoffScale));
  const closeHz = Math.min(820, Math.max(200, Math.min(700, Math.max(260, f * 1.3)) * cutoffScale));
  lp.frequency.setValueAtTime(openHz, start);
  lp.frequency.exponentialRampToValueAtTime(closeHz, start + 0.55 + Math.min(0.4, dur * 0.1));
  lp.connect(bus);

  const attack = 0.010 + (1 - vel) * 0.006;
  const partials: readonly [OscillatorType, number, number, number][] = [
    ["triangle", f, 0.62 * vel, dur],
    ["sine", f * 1.0014, 0.38 * vel, dur],
    ["sine", f * 2, 0.28 * vel, dur / 1.4],
    ["sine", f * 3, 0.09 * vel, dur / 2.2],
  ];
  for (const [type, freq, pk, pDur] of partials) {
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const e = decayGain(audio, start, attack, pDur, pk);
    o.connect(e);
    e.connect(lp);
    o.start(start);
    o.stop(start + pDur + 0.08);
  }

  const thump = pinkBurst(audio, start, 0.024);
  const tLp = audio.createBiquadFilter();
  tLp.type = "lowpass";
  tLp.Q.value = 0.8;
  tLp.frequency.value = 320;
  const tEnv = decayGain(audio, start, 0.003, 0.022, 0.014 * vel);
  thump.connect(tLp);
  tLp.connect(tEnv);
  tEnv.connect(bus);
}

const DAY_PIANO_SCORE: readonly PianoEvent[] = [
  // Phrase 1: Gm -> Gm(maj7) -> EbMaj7 -> D7b9 (steady walking-cane pulse)
  { beat: 0.0, midi: 43, dur: 3.4, vel: 0.46 }, { beat: 0.0, midi: 50, dur: 3.0, vel: 0.34 },
  { beat: 0.5, midi: 70, dur: 2.2, vel: 0.50 },
  { beat: 1.5, midi: 69, dur: 2.0, vel: 0.44 },
  { beat: 2.5, midi: 67, dur: 2.2, vel: 0.42 },
  { beat: 3.5, midi: 66, dur: 2.6, vel: 0.46 },
  { beat: 4.0, midi: 39, dur: 3.4, vel: 0.45 }, { beat: 4.0, midi: 46, dur: 3.0, vel: 0.33 },
  { beat: 4.75, midi: 67, dur: 2.2, vel: 0.46 },
  { beat: 5.75, midi: 70, dur: 2.4, vel: 0.48 },
  { beat: 6.75, midi: 38, dur: 3.0, vel: 0.44 }, { beat: 6.75, midi: 48, dur: 2.6, vel: 0.32 }, { beat: 6.75, midi: 63, dur: 2.4, vel: 0.42 },

  // Phrase 2: Gm -> Ab/G (Neapolitan chill) -> F#dim7 -> Gm
  { beat: 8.5, midi: 43, dur: 3.2, vel: 0.45 }, { beat: 8.5, midi: 50, dur: 2.8, vel: 0.33 }, { beat: 8.5, midi: 62, dur: 2.2, vel: 0.42 },
  { beat: 9.75, midi: 67, dur: 2.2, vel: 0.46 },
  { beat: 10.75, midi: 70, dur: 2.4, vel: 0.48 },
  { beat: 11.75, midi: 43, dur: 3.2, vel: 0.46 }, { beat: 11.75, midi: 56, dur: 2.8, vel: 0.35 }, { beat: 11.75, midi: 72, dur: 2.4, vel: 0.50 },
  { beat: 12.85, midi: 70, dur: 2.0, vel: 0.44 },
  { beat: 13.75, midi: 68, dur: 2.2, vel: 0.42 },
  { beat: 14.5, midi: 42, dur: 3.0, vel: 0.44 }, { beat: 14.5, midi: 48, dur: 2.8, vel: 0.34 }, { beat: 14.5, midi: 63, dur: 2.6, vel: 0.46 },

  // Phrase 3: Cm9 -> Aø7 -> D7sus4 -> D7
  { beat: 16.5, midi: 36, dur: 3.6, vel: 0.46 }, { beat: 16.5, midi: 43, dur: 3.2, vel: 0.34 }, { beat: 16.5, midi: 62, dur: 2.4, vel: 0.42 },
  { beat: 17.5, midi: 63, dur: 2.2, vel: 0.46 },
  { beat: 18.6, midi: 67, dur: 2.6, vel: 0.48 },
  { beat: 18.65, midi: 79, dur: 3.0, vel: 0.22, evenOnly: true },
  { beat: 20.0, midi: 45, dur: 3.2, vel: 0.44 }, { beat: 20.0, midi: 51, dur: 2.8, vel: 0.34 }, { beat: 20.0, midi: 67, dur: 2.2, vel: 0.44 },
  { beat: 21.2, midi: 66, dur: 2.4, vel: 0.42 },
  { beat: 22.2, midi: 38, dur: 3.4, vel: 0.45 }, { beat: 22.2, midi: 45, dur: 3.0, vel: 0.33 }, { beat: 22.2, midi: 67, dur: 2.0, vel: 0.44 },
  { beat: 23.3, midi: 66, dur: 2.6, vel: 0.40 },

  // Phrase 4: Gm pedal with subtle C#5 tritone tension -> open breath
  { beat: 25.0, midi: 43, dur: 4.0, vel: 0.46 }, { beat: 25.0, midi: 50, dur: 3.6, vel: 0.34 }, { beat: 25.0, midi: 67, dur: 2.2, vel: 0.42 },
  { beat: 26.25, midi: 73, dur: 2.6, vel: 0.46 },
  { beat: 27.5, midi: 74, dur: 2.2, vel: 0.44 },
  { beat: 28.5, midi: 70, dur: 2.4, vel: 0.40 },
  { beat: 29.6, midi: 55, dur: 3.6, vel: 0.36 }, { beat: 29.6, midi: 62, dur: 3.6, vel: 0.32 }, { beat: 29.6, midi: 69, dur: 3.8, vel: 0.34 },
]

const NIGHT_PIANO_SCORE: readonly PianoEvent[] = [
  // Phrase 1: Hollow C2-G2 fifths + solitary B4 chill
  { beat: 0.0, midi: 36, dur: 4.6, vel: 0.42 }, { beat: 0.0, midi: 43, dur: 4.2, vel: 0.30 },
  { beat: 1.25, midi: 63, dur: 2.8, vel: 0.38 },
  { beat: 2.75, midi: 62, dur: 2.6, vel: 0.34 },
  { beat: 4.5, midi: 71, dur: 3.4, vel: 0.40 },
  { beat: 6.0, midi: 72, dur: 3.2, vel: 0.36 },

  // Phrase 2: DbMaj7/C Phrygian rub -> Gb2-C3 Locrian tritone
  { beat: 8.5, midi: 36, dur: 4.4, vel: 0.40 }, { beat: 8.5, midi: 49, dur: 4.0, vel: 0.32 },
  { beat: 9.8, midi: 65, dur: 2.6, vel: 0.38 },
  { beat: 11.2, midi: 63, dur: 2.8, vel: 0.34 },
  { beat: 13.0, midi: 42, dur: 4.0, vel: 0.40 }, { beat: 13.0, midi: 48, dur: 3.6, vel: 0.32 }, { beat: 13.0, midi: 66, dur: 3.2, vel: 0.42 },
  { beat: 14.8, midi: 65, dur: 2.8, vel: 0.36 },

  // Phrase 3: Fm6 -> Bdim7 -> fog silence
  { beat: 17.0, midi: 41, dur: 4.0, vel: 0.40 }, { beat: 17.0, midi: 48, dur: 3.6, vel: 0.30 }, { beat: 17.0, midi: 62, dur: 2.6, vel: 0.36 },
  { beat: 18.6, midi: 68, dur: 3.0, vel: 0.42 },
  { beat: 18.65, midi: 80, dur: 3.4, vel: 0.20, evenOnly: true },
  { beat: 20.1, midi: 67, dur: 2.8, vel: 0.36 },
  { beat: 21.5, midi: 35, dur: 3.8, vel: 0.38 }, { beat: 21.5, midi: 41, dur: 3.4, vel: 0.30 }, { beat: 21.5, midi: 68, dur: 2.8, vel: 0.38 },
  { beat: 23.0, midi: 67, dur: 3.0, vel: 0.32 },

  // Phrase 4: C2 pedal + Gb4 tritone sigh -> long dark room tail
  { beat: 25.5, midi: 36, dur: 5.0, vel: 0.42 },
  { beat: 26.5, midi: 67, dur: 2.4, vel: 0.36 },
  { beat: 27.6, midi: 66, dur: 3.0, vel: 0.38 },
  { beat: 29.0, midi: 48, dur: 4.2, vel: 0.32 }, { beat: 29.0, midi: 55, dur: 4.2, vel: 0.28 }, { beat: 29.0, midi: 63, dur: 4.0, vel: 0.30 },
]

const RAIN_DAY_PIANO_SCORE: readonly PianoEvent[] = [
  // Phrase 1: Em9 slow chords under delicate high raindrop ripples
  { beat: 0.0, midi: 40, dur: 3.8, vel: 0.44 }, { beat: 0.0, midi: 47, dur: 3.4, vel: 0.32 },
  { beat: 0.5, midi: 71, dur: 1.6, vel: 0.30 },
  { beat: 1.0, midi: 76, dur: 1.6, vel: 0.32 },
  { beat: 1.5, midi: 78, dur: 1.8, vel: 0.34 },
  { beat: 2.25, midi: 79, dur: 1.8, vel: 0.30 },
  { beat: 2.85, midi: 78, dur: 1.6, vel: 0.26 },
  { beat: 4.0, midi: 40, dur: 3.6, vel: 0.42 }, { beat: 4.0, midi: 52, dur: 3.2, vel: 0.30 },
  { beat: 4.5, midi: 76, dur: 1.6, vel: 0.32 },
  { beat: 5.1, midi: 74, dur: 1.6, vel: 0.30 },
  { beat: 5.75, midi: 71, dur: 1.8, vel: 0.28 },
  { beat: 6.5, midi: 66, dur: 2.2, vel: 0.34 },

  // Phrase 2: Cmaj7#11 -> F/E Phrygian sigh
  { beat: 8.0, midi: 36, dur: 3.8, vel: 0.44 }, { beat: 8.0, midi: 43, dur: 3.4, vel: 0.32 },
  { beat: 8.5, midi: 78, dur: 1.6, vel: 0.34 },
  { beat: 9.0, midi: 76, dur: 1.6, vel: 0.30 },
  { beat: 9.6, midi: 72, dur: 1.8, vel: 0.28 },
  { beat: 10.25, midi: 71, dur: 2.0, vel: 0.30 },
  { beat: 12.0, midi: 40, dur: 3.8, vel: 0.44 }, { beat: 12.0, midi: 53, dur: 3.4, vel: 0.34 },
  { beat: 12.6, midi: 69, dur: 1.8, vel: 0.32 },
  { beat: 13.25, midi: 72, dur: 1.8, vel: 0.34 },
  { beat: 14.0, midi: 71, dur: 2.2, vel: 0.32 },
  { beat: 14.75, midi: 65, dur: 2.2, vel: 0.28 },

  // Phrase 3: Am9 -> B7b9
  { beat: 16.5, midi: 45, dur: 3.6, vel: 0.44 }, { beat: 16.5, midi: 52, dur: 3.2, vel: 0.32 },
  { beat: 17.0, midi: 71, dur: 1.6, vel: 0.30 },
  { beat: 17.5, midi: 72, dur: 1.6, vel: 0.34 },
  { beat: 18.1, midi: 76, dur: 1.8, vel: 0.36 },
  { beat: 18.15, midi: 83, dur: 2.4, vel: 0.20, evenOnly: true },
  { beat: 19.0, midi: 75, dur: 2.0, vel: 0.34 },
  { beat: 20.5, midi: 35, dur: 3.6, vel: 0.44 }, { beat: 20.5, midi: 45, dur: 3.2, vel: 0.32 },
  { beat: 21.0, midi: 72, dur: 1.6, vel: 0.34 },
  { beat: 21.6, midi: 71, dur: 1.8, vel: 0.32 },
  { beat: 22.4, midi: 66, dur: 2.2, vel: 0.30 },
  { beat: 23.2, midi: 63, dur: 2.4, vel: 0.30 },

  // Phrase 4: Em9 fading patter -> damp parlor cadence
  { beat: 25.0, midi: 40, dur: 4.2, vel: 0.44 }, { beat: 25.0, midi: 47, dur: 3.8, vel: 0.32 },
  { beat: 25.6, midi: 79, dur: 1.6, vel: 0.30 },
  { beat: 26.2, midi: 78, dur: 1.6, vel: 0.28 },
  { beat: 27.0, midi: 71, dur: 1.8, vel: 0.26 },
  { beat: 28.0, midi: 66, dur: 2.2, vel: 0.28 },
  { beat: 29.2, midi: 52, dur: 3.6, vel: 0.34 }, { beat: 29.2, midi: 59, dur: 3.6, vel: 0.30 }, { beat: 29.2, midi: 66, dur: 3.8, vel: 0.30 },
]

const RAIN_NIGHT_PIANO_SCORE: readonly PianoEvent[] = [
  // Phrase 1: Deep F#m bass + glassy minor-2nd raindrop cluster (C#5-D5)
  { beat: 0.0, midi: 42, dur: 4.4, vel: 0.42 }, { beat: 0.0, midi: 49, dur: 4.0, vel: 0.30 },
  { beat: 0.9, midi: 73, dur: 2.2, vel: 0.32 },
  { beat: 1.5, midi: 74, dur: 2.4, vel: 0.34 },
  { beat: 2.4, midi: 69, dur: 2.6, vel: 0.30 },
  { beat: 4.8, midi: 78, dur: 2.4, vel: 0.28 },
  { beat: 5.5, midi: 76, dur: 2.6, vel: 0.26 },

  // Phrase 2: Dmaj7 -> Neapolitan G/F# glass chill
  { beat: 8.0, midi: 38, dur: 4.2, vel: 0.40 }, { beat: 8.0, midi: 45, dur: 3.8, vel: 0.30 },
  { beat: 8.8, midi: 78, dur: 2.0, vel: 0.34 },
  { beat: 9.6, midi: 76, dur: 2.2, vel: 0.30 },
  { beat: 10.6, midi: 73, dur: 2.6, vel: 0.30 },
  { beat: 12.8, midi: 42, dur: 4.2, vel: 0.42 }, { beat: 12.8, midi: 55, dur: 3.8, vel: 0.32 },
  { beat: 13.6, midi: 79, dur: 2.4, vel: 0.36 },
  { beat: 14.3, midi: 78, dur: 2.6, vel: 0.32 },

  // Phrase 3: Bm9 -> C#7b9
  { beat: 17.0, midi: 35, dur: 4.0, vel: 0.40 }, { beat: 17.0, midi: 42, dur: 3.6, vel: 0.30 },
  { beat: 17.8, midi: 73, dur: 2.2, vel: 0.32 },
  { beat: 18.5, midi: 74, dur: 2.4, vel: 0.34 },
  { beat: 18.55, midi: 85, dur: 3.0, vel: 0.18, evenOnly: true },
  { beat: 20.6, midi: 37, dur: 4.0, vel: 0.40 }, { beat: 20.6, midi: 44, dur: 3.6, vel: 0.30 },
  { beat: 21.4, midi: 74, dur: 2.0, vel: 0.34 },
  { beat: 22.2, midi: 73, dur: 2.2, vel: 0.32 },
  { beat: 23.2, midi: 71, dur: 2.6, vel: 0.28 },

  // Phrase 4: F#m pedal + eerie C5 tritone melt -> wet reverb tail
  { beat: 25.5, midi: 42, dur: 4.8, vel: 0.42 }, { beat: 25.5, midi: 49, dur: 4.4, vel: 0.30 },
  { beat: 26.4, midi: 72, dur: 2.6, vel: 0.34 },
  { beat: 27.6, midi: 71, dur: 2.4, vel: 0.30 },
  { beat: 28.6, midi: 54, dur: 4.2, vel: 0.32 }, { beat: 28.6, midi: 61, dur: 4.2, vel: 0.28 }, { beat: 28.6, midi: 69, dur: 4.0, vel: 0.28 },
]

const HIGH_TERROR_PIANO_SCORE: readonly PianoEvent[] = [
  // Bars 1-2: Restless off-kilter D2-A2-Eb2-A2 ostinato + minor-2nd stab (E4+F4)
  { beat: 0.0, midi: 38, dur: 2.2, vel: 0.54 }, { beat: 0.0, midi: 26, dur: 2.4, vel: 0.42, highOnly: true },
  { beat: 1.0, midi: 45, dur: 1.6, vel: 0.38 },
  { beat: 1.5, midi: 64, dur: 1.8, vel: 0.46 }, { beat: 1.5, midi: 65, dur: 1.8, vel: 0.48 },
  { beat: 2.5, midi: 39, dur: 2.0, vel: 0.52 },
  { beat: 3.5, midi: 45, dur: 1.6, vel: 0.38 },
  { beat: 4.0, midi: 69, dur: 1.8, vel: 0.50 },
  { beat: 5.0, midi: 38, dur: 2.2, vel: 0.54 }, { beat: 5.0, midi: 68, dur: 2.0, vel: 0.50 },
  { beat: 6.0, midi: 44, dur: 1.8, vel: 0.42 },
  { beat: 7.0, midi: 45, dur: 1.8, vel: 0.40 }, { beat: 7.0, midi: 69, dur: 1.6, vel: 0.46 },

  // Bars 3-4: G#dim7 / Eb/D lunge + chromatic A-Bb-C#5 chill
  { beat: 8.0, midi: 39, dur: 2.4, vel: 0.54 }, { beat: 8.0, midi: 27, dur: 2.4, vel: 0.40, highOnly: true },
  { beat: 9.0, midi: 46, dur: 1.6, vel: 0.40 }, { beat: 9.0, midi: 70, dur: 1.8, vel: 0.52 },
  { beat: 10.0, midi: 73, dur: 2.0, vel: 0.54 },
  { beat: 11.0, midi: 37, dur: 2.2, vel: 0.52 }, { beat: 11.0, midi: 43, dur: 1.8, vel: 0.40 },
  { beat: 12.0, midi: 70, dur: 1.6, vel: 0.48 },
  { beat: 12.75, midi: 69, dur: 1.6, vel: 0.46 },
  { beat: 13.5, midi: 38, dur: 2.4, vel: 0.54 }, { beat: 13.5, midi: 45, dur: 1.8, vel: 0.38 },
  { beat: 14.5, midi: 68, dur: 2.0, vel: 0.50 }, { beat: 14.5, midi: 69, dur: 2.0, vel: 0.44 },

  // Bars 5-6: A7b9 tightening vise -> restless cadence back to beat 0
  { beat: 16.0, midi: 33, dur: 2.4, vel: 0.54 }, { beat: 16.0, midi: 43, dur: 1.8, vel: 0.40 },
  { beat: 17.0, midi: 61, dur: 1.8, vel: 0.46 }, { beat: 17.0, midi: 70, dur: 1.8, vel: 0.50 },
  { beat: 18.0, midi: 40, dur: 1.6, vel: 0.40 },
  { beat: 18.75, midi: 69, dur: 1.6, vel: 0.48 },
  { beat: 19.5, midi: 38, dur: 2.4, vel: 0.54 }, { beat: 19.5, midi: 26, dur: 2.4, vel: 0.42, highOnly: true },
  { beat: 20.5, midi: 44, dur: 1.8, vel: 0.44 }, { beat: 20.5, midi: 65, dur: 1.8, vel: 0.46 },
  { beat: 21.5, midi: 45, dur: 1.8, vel: 0.42 }, { beat: 21.5, midi: 64, dur: 1.8, vel: 0.44 },
  { beat: 22.75, midi: 61, dur: 2.0, vel: 0.46 },
]

const HIGH_TERROR_VIOLIN_SCORE: readonly ViolinEvent[] = [
  // Creeping A4 -> Bb4 semitone swell behind the D2-Eb2 ostinato
  { beat: 1.5, midi: 69, slideTo: 70, dur: 5.2, vel: 0.58 },
  // Icy D5 -> C#5 descending whisper
  { beat: 8.0, midi: 74, slideTo: 73, dur: 4.8, vel: 0.54 },
  // Ghostly high G#5 tritone harmonic trembling over the D2 pedal
  { beat: 14.0, midi: 80, dur: 4.6, vel: 0.44 },
  // Added unsettling double-stop sigh when Terror >= 12 (Eb5 -> D5)
  { beat: 14.5, midi: 75, slideTo: 74, dur: 4.2, vel: 0.48, highOnly: true },
  // Low-register F4 -> E4 closing dread sigh before loop repeats
  { beat: 19.8, midi: 65, slideTo: 64, dur: 3.6, vel: 0.52 },
]

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function pinkNoiseBuffer(audio: AudioContext): AudioBuffer {
  return getPinkNoiseBuffer(audio);
}

function playViolinPhrase(
  audio: AudioContext,
  bus: GainNode,
  ev: ViolinEvent,
  start: number,
  intensity: number,
): void {
  const f0 = midiToHz(ev.midi);
  const dur = Math.max(1.2, ev.dur);
  const attack = Math.min(1.35, Math.max(0.85, dur * 0.24));
  const release = Math.min(1.2, Math.max(0.75, dur * 0.22));

  const oscA = audio.createOscillator();
  const oscB = audio.createOscillator();
  oscA.type = "sawtooth";
  oscB.type = "sawtooth";
  oscA.frequency.setValueAtTime(f0, start);
  oscB.frequency.setValueAtTime(f0, start);
  oscB.detune.setValueAtTime(3.8, start);

  const slideTo = ev.slideTo;
  if (typeof slideTo === "number") {
    const f1 = midiToHz(slideTo);
    const slideStart = start + dur * 0.35;
    const slideEnd = start + dur * 0.90;
    oscA.frequency.setValueAtTime(f0, slideStart);
    oscA.frequency.exponentialRampToValueAtTime(f1, slideEnd);
    oscB.frequency.setValueAtTime(f0, slideStart);
    oscB.frequency.exponentialRampToValueAtTime(f1, slideEnd);
  }

  const vib = audio.createOscillator();
  vib.type = "sine";
  vib.frequency.value = 5.1;
  const vibDepth = audio.createGain();
  vibDepth.gain.setValueAtTime(0.0001, start);
  vibDepth.gain.setValueAtTime(0.0001, start + 0.65);
  vibDepth.gain.linearRampToValueAtTime(7.5 + intensity * 2.5, start + 1.35);
  vib.connect(vibDepth);
  vibDepth.connect(oscA.detune);
  vibDepth.connect(oscB.detune);

  const rosin = audio.createBufferSource();
  rosin.buffer = pinkNoiseBuffer(audio);
  rosin.loop = true;
  const rosinBp = audio.createBiquadFilter();
  rosinBp.type = "bandpass";
  rosinBp.frequency.value = 2800;
  rosinBp.Q.value = 3.0;
  const rosinGain = audio.createGain();
  rosinGain.gain.value = 0.018 * ev.vel;
  rosin.connect(rosinBp);
  rosinBp.connect(rosinGain);

  const preFormant = audio.createGain();
  preFormant.gain.value = 0.5;
  oscA.connect(preFormant);
  oscB.connect(preFormant);
  rosinGain.connect(preFormant);

  const ceiling = audio.createBiquadFilter();
  ceiling.type = "lowpass";
  ceiling.frequency.value = 3800;
  ceiling.Q.value = 0.7;

  const presence = audio.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 2400;
  presence.Q.value = 1.1;
  presence.gain.value = highTerrorIntensity > 0 ? 2.5 : 0;

  const ponticello = 0.15 + intensity * 0.14 + (highTerrorIntensity > 0 ? 0.35 * (0.15 + intensity * 0.14) : 0);
  const formants: readonly [number, number, number][] = [
    [280, 1.6, 0.45],
    [520, 2.2, 0.40],
    [2450, 3.2, ponticello],
  ];
  for (const [freq, q, gVal] of formants) {
    const bp = audio.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = q;
    const fg = audio.createGain();
    fg.gain.value = gVal;
    preFormant.connect(bp);
    bp.connect(fg);
    fg.connect(presence);
  }
  presence.connect(ceiling);

  const env = audio.createGain();
  const peak = Math.min(0.85, ev.vel * (1 + intensity * 0.25));
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(peak, start + attack);
  env.gain.setValueAtTime(peak, Math.max(start + attack, start + dur - release));
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  ceiling.connect(env);
  env.connect(bus);

  const stopAt = start + dur + 0.08;
  oscA.start(start);
  oscB.start(start);
  vib.start(start);
  rosin.start(start);
  oscA.stop(stopAt);
  oscB.stop(stopAt);
  vib.stop(stopAt);
  rosin.stop(stopAt);
}

export type MusicMode =
  | "off"
  | "title"
  | "day"
  | "night"
  | "rain_day"
  | "rain_night"
  | "high_terror";

export interface MusicContext {
  screen: "title" | "setup" | "create" | "play" | "epilogue";
  phase?: "dawn" | "day" | "night" | "over";
  weatherId?: string;
  terror?: number;
  ducked?: boolean;
}

const TITLE_PIANO_NORMAL = 0.12;
const TITLE_PIANO_DUCKED = 0.075;
const PLAY_PIANO_NORMAL = 0.095;
const PLAY_PIANO_DUCKED = 0.060;

let musicCtx: MusicContext = { screen: "title" };
let highTerrorLatched = false;
let highTerrorIntensity = 0;
let activeMode: MusicMode = "off";
let musicDucked = false;

type MusicSlot = {
  mode: MusicMode;
  bus: GainNode;
  timer: ReturnType<typeof setTimeout> | null;
  disconnectTimer: ReturnType<typeof setTimeout> | null;
  loopStart: number;
  pass: number;
  nextIdx: number;
  cfg: ScoreConfig;
};

let pianoSlot: MusicSlot | null = null;
let violinBus: GainNode | null = null;
let violinTimer: ReturnType<typeof setTimeout> | null = null;
let violinDisconnectTimer: ReturnType<typeof setTimeout> | null = null;
let violinLoopStart = 0;
let violinPass = 0;
let violinNextIdx = 0;
let violinEnterTimer: ReturnType<typeof setTimeout> | null = null;

function scoreFor(mode: MusicMode): ScoreConfig | null {
  if (mode === "title") return { beatSec: 1.07, loopBeats: 36.5, cutoffScale: 1.0, reverbWet: 0.35, events: TITLE_PIANO_SCORE };
  if (mode === "day") return { beatSec: 0.96, loopBeats: 32.0, cutoffScale: 1.15, reverbWet: 0.32, events: DAY_PIANO_SCORE };
  if (mode === "night") return { beatSec: 1.25, loopBeats: 32.0, cutoffScale: 0.80, reverbWet: 0.40, events: NIGHT_PIANO_SCORE };
  if (mode === "rain_day") return { beatSec: 0.91, loopBeats: 32.0, cutoffScale: 1.05, reverbWet: 0.36, events: RAIN_DAY_PIANO_SCORE };
  if (mode === "rain_night") return { beatSec: 1.15, loopBeats: 32.0, cutoffScale: 0.85, reverbWet: 0.43, events: RAIN_NIGHT_PIANO_SCORE };
  if (mode === "high_terror") return { beatSec: 0.75, beatSecHigh: 0.68, loopBeats: 24.0, cutoffScale: 1.10, reverbWet: 0.38, events: HIGH_TERROR_PIANO_SCORE };
  return null;
}

function slotBeatSec(slot: MusicSlot): number {
  if (slot.mode === "high_terror" && (musicCtx.terror ?? 0) >= 12 && slot.cfg.beatSecHigh) return slot.cfg.beatSecHigh;
  return slot.cfg.beatSec;
}

function pianoTarget(mode: MusicMode, ducked: boolean): number {
  if (mode === "title") return ducked ? TITLE_PIANO_DUCKED : TITLE_PIANO_NORMAL;
  return ducked ? PLAY_PIANO_DUCKED : PLAY_PIANO_NORMAL;
}

function violinTarget(ducked: boolean, intensity: number): number {
  const base = ducked ? 0.032 : 0.052;
  return base * (1 + intensity * 0.25);
}

function fadeBus(bus: GainNode, fadeSec: number, disconnectTimer: { current: ReturnType<typeof setTimeout> | null }) {
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeSec));
    if (disconnectTimer.current) clearTimeout(disconnectTimer.current);
    disconnectTimer.current = setTimeout(() => {
      try { bus.disconnect(); } catch { /* already gone */ }
      disconnectTimer.current = null;
    }, Math.ceil(fadeSec * 1000) + 80);
  } catch { /* ignore */ }
}

function stopPianoSlot(fadeSec: number) {
  const slot = pianoSlot;
  pianoSlot = null;
  if (!slot) return;
  if (slot.timer) { clearTimeout(slot.timer); slot.timer = null; }
  const hold = { current: slot.disconnectTimer };
  fadeBus(slot.bus, fadeSec, hold);
  slot.disconnectTimer = hold.current;
}

function stopViolin(fadeSec: number) {
  if (violinEnterTimer) { clearTimeout(violinEnterTimer); violinEnterTimer = null; }
  if (violinTimer) { clearTimeout(violinTimer); violinTimer = null; }
  const bus = violinBus;
  violinBus = null;
  if (!bus) return;
  const hold = { current: violinDisconnectTimer };
  fadeBus(bus, fadeSec, hold);
  violinDisconnectTimer = hold.current;
}

function schedulePianoSlot() {
  const slot = pianoSlot;
  if (!slot || !prefs.sound || !prefs.music || !ctx || (typeof document !== "undefined" && document.hidden)) {
    if (slot) slot.timer = null;
    return;
  }
  const beatSec = slotBeatSec(slot);
  const horizon = ctx.currentTime + 0.35;
  const events = slot.cfg.events;
  const terror = musicCtx.terror ?? 0;
  while (slot.nextIdx < events.length && slot.loopStart + events[slot.nextIdx]!.beat * beatSec <= horizon) {
    const ev = events[slot.nextIdx]!;
    const skipEven = ev.evenOnly && slot.pass % 2 !== 1;
    const skipHigh = ev.highOnly && terror < 12;
    if (!skipEven && !skipHigh) {
      const start = Math.max(ctx.currentTime + 0.01, slot.loopStart + ev.beat * beatSec + (Math.random() - 0.5) * 0.055);
      const vel = Math.max(0.18, Math.min(0.72, ev.vel + (Math.random() - 0.5) * 0.05));
      playPianoNote(ctx, slot.bus, ev.midi, start, ev.dur, vel, slot.cfg.cutoffScale);
    }
    slot.nextIdx += 1;
    if (slot.nextIdx >= events.length) {
      slot.nextIdx = 0;
      slot.pass += 1;
      slot.loopStart += slot.cfg.loopBeats * beatSec;
    }
  }
  slot.timer = setTimeout(schedulePianoSlot, 180);
}

function startPianoSlot(mode: MusicMode, fadeInSec: number) {
  if (!prefs.sound || !prefs.music || !ctx || ctx.state !== "running" || (typeof document !== "undefined" && document.hidden)) return;
  const cfg = scoreFor(mode);
  if (!cfg) return;
  if (pianoSlot && pianoSlot.mode === mode && pianoSlot.timer) return;
  const bus = ctx.createGain();
  const now = ctx.currentTime;
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.exponentialRampToValueAtTime(pianoTarget(mode, musicDucked), now + Math.max(0.1, fadeInSec));
  connectDryWet(ctx, bus, 1 - cfg.reverbWet, cfg.reverbWet);
  pianoSlot = { mode, bus, timer: null, disconnectTimer: null, loopStart: now + 0.15, pass: 0, nextIdx: 0, cfg };
  schedulePianoSlot();
}

function scheduleViolin() {
  if (!violinBus || !prefs.sound || !prefs.music || !ctx || activeMode !== "high_terror" || (typeof document !== "undefined" && document.hidden)) {
    violinTimer = null;
    return;
  }
  const beatSec = (musicCtx.terror ?? 0) >= 12 ? 0.68 : 0.75;
  const horizon = ctx.currentTime + 0.35;
  const terror = musicCtx.terror ?? 0;
  while (violinNextIdx < HIGH_TERROR_VIOLIN_SCORE.length && violinLoopStart + HIGH_TERROR_VIOLIN_SCORE[violinNextIdx]!.beat * beatSec <= horizon) {
    const ev = HIGH_TERROR_VIOLIN_SCORE[violinNextIdx]!;
    if (!ev.highOnly || terror >= 12) {
      const start = Math.max(ctx.currentTime + 0.01, violinLoopStart + ev.beat * beatSec);
      playViolinPhrase(ctx, violinBus, ev, start, highTerrorIntensity);
    }
    violinNextIdx += 1;
    if (violinNextIdx >= HIGH_TERROR_VIOLIN_SCORE.length) {
      violinNextIdx = 0;
      violinPass += 1;
      violinLoopStart += 24.0 * beatSec;
    }
  }
  violinTimer = setTimeout(scheduleViolin, 180);
}

function startViolin(fadeInSec: number) {
  if (!prefs.sound || !prefs.music || !ctx || ctx.state !== "running" || (typeof document !== "undefined" && document.hidden)) return;
  if (violinBus && violinTimer) return;
  const bus = ctx.createGain();
  const now = ctx.currentTime;
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.exponentialRampToValueAtTime(violinTarget(musicDucked, highTerrorIntensity), now + Math.max(0.1, fadeInSec));
  connectDryWet(ctx, bus, 0.45, 0.55);
  violinBus = bus;
  violinLoopStart = now + 0.15;
  violinPass = 0;
  violinNextIdx = 0;
  scheduleViolin();
}

function resolveMusicMode(next: MusicContext): MusicMode {
  const screen = next.screen;
  const phase = next.phase;
  const terror = next.terror ?? 0;
  if (screen !== "play" || phase === "over") highTerrorLatched = false;
  if (screen === "play" && phase !== "over") {
    if (terror >= 8) highTerrorLatched = true;
    else if (terror <= 6) highTerrorLatched = false;
  }
  highTerrorIntensity = terror >= 12 ? Math.min(1, (terror - 11) / 3) : 0;
  if (screen === "title" || screen === "setup") return "title";
  if (screen === "epilogue" || phase === "over") return "off";
  if (screen === "create") return "title";
  if (screen === "play") {
    if (highTerrorLatched) return "high_terror";
    const weatherId = next.weatherId;
    const isRainy = weatherId === "rain" || weatherId === "drizzle" || weatherId === "storm";
    if (phase === "night") return isRainy ? "rain_night" : "night";
    return isRainy ? "rain_day" : "day";
  }
  return "off";
}

function applyMusicMode(fadeOut: number, fadeIn: number) {
  if (!prefs.sound || !prefs.music) {
    stopPianoSlot(fadeOut);
    stopViolin(fadeOut);
    activeMode = "off";
    return;
  }
  if (!unlocked || !ctx || ctx.state !== "running" || (typeof document !== "undefined" && document.hidden)) return;
  const mode = resolveMusicMode(musicCtx);
  if (mode === activeMode && pianoSlot && (mode !== "high_terror" || violinBus)) {
    if (pianoSlot) {
      const now = ctx.currentTime;
      pianoSlot.bus.gain.cancelScheduledValues(now);
      pianoSlot.bus.gain.setValueAtTime(Math.max(0.0001, pianoSlot.bus.gain.value), now);
      pianoSlot.bus.gain.exponentialRampToValueAtTime(pianoTarget(mode, musicDucked), now + (musicDucked ? 0.30 : 0.35));
    }
    if (violinBus) {
      const now = ctx.currentTime;
      violinBus.gain.cancelScheduledValues(now);
      violinBus.gain.setValueAtTime(Math.max(0.0001, violinBus.gain.value), now);
      violinBus.gain.exponentialRampToValueAtTime(violinTarget(musicDucked, highTerrorIntensity), now + (musicDucked ? 0.30 : 0.35));
    }
    return;
  }
  const leavingTerror = activeMode === "high_terror" && mode !== "high_terror";
  if (pianoSlot && pianoSlot.mode !== mode) stopPianoSlot(mode === "off" ? 2.0 : fadeOut);
  if (mode === "off") {
    stopViolin(2.0);
    activeMode = "off";
    return;
  }
  startPianoSlot(mode, fadeIn);
  if (mode === "high_terror") {
    if (!violinBus) {
      if (violinEnterTimer) clearTimeout(violinEnterTimer);
      violinEnterTimer = setTimeout(() => {
        violinEnterTimer = null;
        if (activeMode === "high_terror") startViolin(2.8);
      }, 1200);
    }
  } else if (leavingTerror || violinBus) {
    stopViolin(2.4);
  }
  activeMode = mode;
}

export function setMusicContext(next: MusicContext): void {
  musicCtx = { ...next };
  musicDucked = Boolean(next.ducked);
  const terror = next.terror ?? 0;
  highTerrorIntensity = terror >= 12 ? Math.min(1, (terror - 11) / 3) : 0;
  const fadeIn = next.screen === "title" || next.screen === "setup" || next.screen === "create" ? 1.2 : 1.8;
  applyMusicMode(2.0, fadeIn);
}

export function setTitleMusic(active: boolean): void {
  if (!active) {
    setMusicContext({ screen: "epilogue", phase: "over", ducked: false });
    return;
  }
  setMusicContext({ screen: "title", ducked: musicDucked });
}

export function setTitleMusicDucked(ducked: boolean): void {
  musicDucked = ducked;
  musicCtx = { ...musicCtx, ducked };
  applyMusicMode(0.30, 0.35);
}

function syncMusicFromPrefs(fadeSec: number) {
  if (!prefs.sound) {
    stopPianoSlot(0.15);
    stopViolin(0.15);
    activeMode = "off";
    return;
  }
  if (!prefs.music) {
    stopPianoSlot(0.45);
    stopViolin(0.45);
    activeMode = "off";
    return;
  }
  applyMusicMode(fadeSec, 0.9);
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
  param.linearRampToValueAtTime(value, now + 0.65);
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
    const dreadB = audio.createOscillator();
    dreadB.type = "triangle";
    dreadB.frequency.value = 82.4;
    const dreadBGain = audio.createGain();
    dreadBGain.gain.value = 0;
    dreadB.connect(dreadBGain);
    dreadBGain.connect(master);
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
    dreadB.start();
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
      const river = districtNow === "docks" || districtNow === "southwark";
      const bells = districtNow === "city" || districtNow === "whitechapel";
      const quiet = districtNow === "mayfair" || (districtNow !== "docks" && districtNow !== "southwark" && districtNow !== "city" && districtNow !== "whitechapel");
      rampParam(hornGain.gain, river ? 0.008 : 0, audio);
      rampParam(tideGain.gain, river ? 0.006 : 0, audio);
      rampParam(tideDepth.gain, river && !reducedMotion() ? 0.003 : 0, audio);
      rampParam(lampAGain.gain, bells ? 0.018 : quiet ? 0.004 : 0.006, audio);
      rampParam(lampBGain.gain, bells ? 0.012 : quiet ? 0.002 : 0.003, audio);
      rampParam(draftGain.gain, quiet ? 0.006 : 0.008, audio);
      if (terrorNow >= 12) {
        dreadLfo.frequency.value = 0.42;
        rampParam(dreadGain.gain, 0.028, audio);
        rampParam(dreadBGain.gain, 0.014, audio);
        rampParam(dreadDepth.gain, reducedMotion() ? 0 : 0.006, audio);
      } else if (terrorNow >= 8) {
        dreadLfo.frequency.value = 0.35;
        rampParam(dreadGain.gain, 0.018, audio);
        rampParam(dreadBGain.gain, 0.010, audio);
        rampParam(dreadDepth.gain, reducedMotion() ? 0 : 0.004, audio);
      } else {
        rampParam(dreadGain.gain, 0, audio);
        rampParam(dreadBGain.gain, 0, audio);
        rampParam(dreadDepth.gain, 0, audio);
      }
    };
    apply();
    ambience = {
      apply,
      stop: () => {
        const nodes: AudioNode[] = [src, rumbleSrc, tideSrc, rumbleLfo, tideLfo, horn, lampA, lampB, draft, dread, dreadB, dreadLfo, filter, weatherGain, rumbleFilter, rumbleGain, rumbleDepth, hornGain, tideFilter, tideGain, tideDepth, lampAGain, lampBGain, draftGain, dreadGain, dreadBGain, dreadDepth, master];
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
    if (typeof document !== "undefined" && document.hidden) {
      stopPianoSlot(0.15);
      stopViolin(0.15);
    } else if (prefs.sound && prefs.music && ctx && ctx.state === "running") applyMusicMode(0.15, 0.8);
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
    const startAll = () => {
      if (audio.state !== "running") return;
      syncAmbience();
      if (prefs.sound && prefs.music && typeof document !== "undefined" && !document.hidden) {
        applyMusicMode(0.15, 1.2);
      }
      emit();
    };
    if (audio.state === "running") {
      startAll();
    } else if (audio.state === "suspended") {
      void audio.resume().then(startAll).catch(() => {});
    }
  } catch {
    /* missing or throwing Web Audio stays silent */
  }
}

export function tryAutoplayAudio(): void {
  try {
    ensureLoaded();
    const audio = ensureCtx();
    if (!audio) return;
    const startAll = () => {
      if (audio.state !== "running") return;
      unlocked = true;
      syncAmbience();
      if (prefs.sound && prefs.music && typeof document !== "undefined" && !document.hidden) {
        applyMusicMode(0.15, 1.2);
      }
      emit();
    };
    if (audio.state === "running") startAll();
    else if (audio.state === "suspended") void audio.resume().then(startAll).catch(() => {});
  } catch {
    /* missing or throwing Web Audio stays silent */
  }
}

let runningBeforeGesture = false;
let gestureNoted = false;

export function audioWasRunningBeforeGesture(): boolean {
  try {
    if (!gestureNoted) return isAudioRunning();
    return runningBeforeGesture;
  } catch {
    return false;
  }
}

export function bindAudioUnlock() {
  if (unlockBound || typeof window === "undefined") return;
  unlockBound = true;
  const events = ["pointerdown", "click", "keydown", "touchstart"] as const;
  const detach = () => {
    for (const ev of events) window.removeEventListener(ev, onGesture, true);
  };
  const onGesture = (ev: Event) => {
    if (ev.type !== "click" || !gestureNoted) {
      runningBeforeGesture = !!ctx && ctx.state === "running";
      gestureNoted = true;
    }
    unlockAudio();
    if (ctx && ctx.state === "running") {
      detach();
    } else if (ctx && ctx.state === "suspended") {
      void ctx.resume().then(() => {
        if (ctx?.state === "running") detach();
      }).catch(() => {});
    }
  };
  try {
    for (const ev of events) window.addEventListener(ev, onGesture, { capture: true, passive: true });
    window.addEventListener("click", () => { gestureNoted = false; }, false);
    window.addEventListener("pointercancel", () => { gestureNoted = false; });
    document.addEventListener("visibilitychange", onVis);
  } catch {
    /* ignore */
  }
}

export function setAudioPrefs(p: Partial<AudioPrefs>): void {
  try {
    ensureLoaded();
    prefs = {
      sound: p.sound ?? prefs.sound,
      ambience: p.ambience ?? prefs.ambience,
      music: p.music ?? prefs.music,
    };
    writePrefs(prefs);
    syncAmbience();
    syncMusicFromPrefs(0.45);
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
    const gap = name === "page" ? 85 : 120;
    if (lastName === name && now - lastAt < gap) return;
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
