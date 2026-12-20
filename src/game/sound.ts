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
const PREFS_KEY = KEY;
void PREFS_KEY;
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

interface PianoEvent {
  beat: number;
  midi: number;
  dur: number;
  vel: number;
  evenOnly?: boolean;
}

const BEAT_SEC = 1.07;
const LOOP_BEATS = 36.5;
const TITLE_PIANO_NORMAL = 0.12;
const TITLE_PIANO_DUCKED = 0.075;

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

function playPianoNote(audio: AudioContext, bus: GainNode, midi: number, start: number, dur: number, vel: number) {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const lp = audio.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.7;
  const openHz = Math.min(2400, Math.max(650, f * (2.4 + vel * 2.1)));
  const closeHz = Math.min(700, Math.max(260, f * 1.3));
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

let titleMusicWanted = false, titleMusicDucked = false;
let pianoMasterGain: GainNode | null = null;
let pianoTimer: ReturnType<typeof setTimeout> | null = null;
let pianoDisconnectTimer: ReturnType<typeof setTimeout> | null = null;
let pianoLoopStart = 0, pianoPass = 0, pianoNextIdx = 0;

const titlePianoTarget = () => (titleMusicDucked ? TITLE_PIANO_DUCKED : TITLE_PIANO_NORMAL);

function stopTitlePiano(fadeSec: number) {
  if (pianoTimer) { clearTimeout(pianoTimer); pianoTimer = null; }
  if (pianoDisconnectTimer) { clearTimeout(pianoDisconnectTimer); pianoDisconnectTimer = null; }
  const bus = pianoMasterGain;
  pianoMasterGain = null;
  if (!bus || !ctx) return;
  try {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeSec));
    pianoDisconnectTimer = setTimeout(() => { try { bus.disconnect(); } catch { /* already gone */ } pianoDisconnectTimer = null; }, Math.ceil(fadeSec * 1000) + 80);
  } catch { /* ignore */ }
}

function scheduleTitlePiano() {
  if (!titleMusicWanted || !prefs.sound || !ctx || !pianoMasterGain || (typeof document !== "undefined" && document.hidden)) { pianoTimer = null; return; }
  const horizon = ctx.currentTime + 0.35;
  while (pianoLoopStart + TITLE_PIANO_SCORE[pianoNextIdx]!.beat * BEAT_SEC <= horizon) {
    const ev = TITLE_PIANO_SCORE[pianoNextIdx]!;
    if (!ev.evenOnly || pianoPass % 2 === 1) {
      const start = Math.max(ctx.currentTime + 0.01, pianoLoopStart + ev.beat * BEAT_SEC + (Math.random() - 0.5) * 0.055);
      const vel = Math.max(0.18, Math.min(0.72, ev.vel + (Math.random() - 0.5) * 0.05));
      playPianoNote(ctx, pianoMasterGain, ev.midi, start, ev.dur, vel);
    }
    if (++pianoNextIdx >= TITLE_PIANO_SCORE.length) { pianoNextIdx = 0; pianoPass++; pianoLoopStart += LOOP_BEATS * BEAT_SEC; }
  }
  pianoTimer = setTimeout(scheduleTitlePiano, 180);
}

function startTitlePiano(fadeInSec: number) {
  if (!titleMusicWanted || !prefs.sound || !ctx || ctx.state !== "running" || (typeof document !== "undefined" && document.hidden)) return;
  if (pianoMasterGain && pianoTimer) return;
  if (pianoDisconnectTimer) { clearTimeout(pianoDisconnectTimer); pianoDisconnectTimer = null; }
  const bus = ctx.createGain(), now = ctx.currentTime;
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.exponentialRampToValueAtTime(titlePianoTarget(), now + Math.max(0.1, fadeInSec));
  connectDryWet(ctx, bus, 0.65, 0.35);
  pianoMasterGain = bus; pianoLoopStart = now + 0.15; pianoPass = 0; pianoNextIdx = 0;
  scheduleTitlePiano();
}

export function setTitleMusic(active: boolean): void {
  titleMusicWanted = active;
  if (!active) { stopTitlePiano(1.0); return; }
  if (ctx && ctx.state === "running" && prefs.sound) startTitlePiano(1.2);
}

export function setTitleMusicDucked(ducked: boolean): void {
  titleMusicDucked = ducked;
  if (!pianoMasterGain || !ctx) return;
  const now = ctx.currentTime;
  pianoMasterGain.gain.cancelScheduledValues(now);
  pianoMasterGain.gain.setValueAtTime(Math.max(0.0001, pianoMasterGain.gain.value), now);
  pianoMasterGain.gain.exponentialRampToValueAtTime(titlePianoTarget(), now + (ducked ? 0.30 : 0.35));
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
    if (typeof document !== "undefined" && document.hidden) stopTitlePiano(0.15);
    else if (titleMusicWanted && prefs.sound && ctx && ctx.state === "running") startTitlePiano(0.8);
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
    if (titleMusicWanted && prefs.sound && typeof document !== "undefined" && !document.hidden) startTitlePiano(1.2);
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
    if (!prefs.sound) stopTitlePiano(0.15);
    else if (titleMusicWanted) startTitlePiano(0.9);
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
