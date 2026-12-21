import type { SiteStateName } from "./types";

/** Lamp colour for a site's state. Calm and Sanctified share warm gold. */
export type LampKind = "gold" | "gutter" | "cold" | "sick" | "out";

export const STREET: Record<string, string> = {
  whitechapel: "The courts off Flower-and-Dean stop where the lamps stop.",
  mayfair: "Belgravia's knockers are polished, and the pavements are swept before anyone is awake.",
  city: "Threadneedle Street walks as if the stones were taking notes.",
  docks: "Tar and tea and river mud, and the lamps lean out over the water.",
  southwark: "The Borough throws theatre-light onto graves that were never blessed.",
};

export const SITE_STREET: Record<string, string> = {
  "L-MB2": "The Carlton's steps are swept by a porter who knows every member, and several who only pretend.",
};

const EFFECT: Record<SiteStateName, string> = {
  normal: "Calm. No extra peril from the street.",
  tense: "Hostile encounters here are one harder.",
  blighted: "Tests are one harder.",
  infested: "Tests are one harder. A manifestation keeps this place.",
  abandoned: "The action is shut. Tests are one harder.",
  corrupted: "Corrupted costs 1 Sanity at night.",
  sanctified: "Sanctified cancels 1 Omen or Breach Terror.",
};

const AREA_EFFECT: Record<string, string> = {
  tense: "Hostile encounters in this district are one harder.",
  hopeful: "Market reagents cost 1s.",
  fearful: "Charm tests are two harder.",
  desperate: "Prices fall by 1s. Hostile encounters are one harder.",
  resilient: "Willpower is one stronger here.",
  apathetic: "Investigation and streetwise are two harder.",
  sanctified: "Sanctified cancels 1 Omen or Breach Terror.",
  corrupted: "Occult tests are two harder, and the night costs 1 Sanity.",
  paranoid: "A failed Charm test costs standing here.",
  grieving: "Sanity losses from encounters here are one worse.",
  defiant: "Intimidation and streetwise are one stronger.",
};

export function moodName(state: SiteStateName): string {
  if (state === "normal") return "Calm";
  return state.charAt(0).toUpperCase() + state.slice(1);
}

export function stateEffect(state: SiteStateName): string {
  return EFFECT[state];
}

export function lampOf(state: SiteStateName): LampKind {
  if (state === "corrupted" || state === "abandoned") return "out";
  if (state === "infested") return "sick";
  if (state === "blighted") return "cold";
  if (state === "tense") return "gutter";
  return "gold";
}

export function areaMoodName(mood: string): string {
  if (!mood) return "Tense";
  return mood.charAt(0).toUpperCase() + mood.slice(1).replaceAll("_", " ");
}

export function areaEffect(mood: string): string {
  return AREA_EFFECT[mood] ?? "The district keeps its mood, and nothing further is printed.";
}
