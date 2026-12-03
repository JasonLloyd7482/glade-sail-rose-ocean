export function next(seed: number): { seed: number; value: number } {
  let t = (seed + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { seed: t >>> 0, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

export function int(seed: number, n: number): { seed: number; n: number } {
  if (n <= 1) return { seed, n: 0 };
  const r = next(seed);
  return { seed: r.seed, n: Math.floor(r.value * n) };
}

export function pick<T>(seed: number, arr: readonly T[]): { seed: number; item: T } {
  const r = int(seed, arr.length);
  return { seed: r.seed, item: arr[r.n]! };
}

export function shuffle<T>(seed: number, arr: readonly T[]): { seed: number; arr: T[] } {
  const a = arr.slice();
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    const r = int(s, i + 1);
    s = r.seed;
    const j = r.n;
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return { seed: s, arr: a };
}

export function d12(seed: number): { seed: number; n: number } {
  const r = int(seed, 12);
  return { seed: r.seed, n: r.n + 1 };
}

export function die(seed: number, faces: number): { seed: number; n: number } {
  const r = int(seed, faces);
  return { seed: r.seed, n: r.n + 1 };
}
