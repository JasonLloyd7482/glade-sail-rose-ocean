const KEY = "londonhorror.hints.v1";

export const HINTS = [
  {
    id: "hint-travel",
    text: "Travel: chain a route across the map. You land only at the last site, and each leg costs Hours.",
  },
  {
    id: "hint-roll",
    text: "Read the odds before you commit. You want the die low: your Score must beat the die plus Peril for a Full Success.",
  },
  {
    id: "hint-dusk",
    text: "At 2 Hours or fewer the lamplighters pass. Play carries on; pass the day when you choose. The first to pass takes the lamp tomorrow, and 1 shilling.",
  },
  {
    id: "hint-night",
    text: "Each night rolls a d20. Low rolls raise Terror or worsen your lodging; higher is quiet. Choose Sleep or a watch before the roll.",
  },
  {
    id: "hint-ward",
    text: "Wounds and frayed nerves end an investigator at 0. A Ward (1 Reagent, 1 hour) can hold a site against the night's Omen.",
  },
  { id: "hint-guided-day", text: "Guided First Day compass banner." },
] as const;

export type HintId = (typeof HINTS)[number]["id"];

const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* ignore */
    }
  }
}

function readDismissed(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeDismissed(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* blocked storage keeps the in-memory list */
  }
}

export function dismissedHints(): string[] {
  return readDismissed();
}

export function hintDismissed(id: string): boolean {
  return readDismissed().includes(id);
}

export function dismissHint(id: string) {
  const next = readDismissed();
  if (!next.includes(id)) next.push(id);
  writeDismissed(next);
  emit();
}

export function resetHints() {
  writeDismissed([]);
  emit();
}

export function subscribeHints(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function hintById(id: string) {
  return HINTS.find((h) => h.id === id) ?? null;
}

export function hintsSnapshot(): string {
  return readDismissed().join(",");
}
