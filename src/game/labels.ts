import type { SkillId, Stat, SiteStateName, SiteType } from "./types";

export const STATS: Stat[] = ["STR", "CHA", "LOR", "PER", "INT", "WIL"];

export const STAT_NAME: Record<Stat, string> = {
  STR: "Strength",
  CHA: "Charm",
  LOR: "Lore",
  PER: "Perception",
  INT: "Intelligence",
  WIL: "Willpower",
};

export const SKILLS: { id: SkillId; name: string }[] = [
  { id: "ancient", name: "Ancient Languages" },
  { id: "deception", name: "Deception" },
  { id: "etiquette", name: "Etiquette" },
  { id: "firearms", name: "Firearms" },
  { id: "forensics", name: "Forensics" },
  { id: "intimidation", name: "Intimidation" },
  { id: "investigation", name: "Investigation" },
  { id: "medicine", name: "Medicine" },
  { id: "mesmerism", name: "Mesmerism" },
  { id: "navigation", name: "Navigation" },
  { id: "occult", name: "Occult Rituals" },
  { id: "seduction", name: "Seduction" },
  { id: "stealth", name: "Stealth" },
  { id: "streetwise", name: "Streetwise" },
  { id: "survival", name: "Survival & Tracking" },
];

export const SKILL_NAME: Record<SkillId, string> = Object.fromEntries(SKILLS.map((s) => [s.id, s.name])) as Record<
  SkillId,
  string
>;

export const STATE_LABEL: Record<SiteStateName, string> = {
  normal: "normal",
  tense: "tense",
  blighted: "blighted",
  infested: "infested",
  abandoned: "abandoned",
  corrupted: "corrupted",
  sanctified: "sanctified",
};

export const TYPE_LABEL: Record<SiteType, string> = {
  rookery: "Rookery",
  society: "Society",
  institution: "Institution",
  sacred: "Sacred",
  necropolis: "Necropolis",
  port: "Port",
  ruin: "Ruin",
  wilderness: "Wilderness",
};

export const LONDON = ["whitechapel", "mayfair", "city", "docks", "southwark"] as const;

export const REGIONS = [
  "europe",
  "asia",
  "africa",
  "north_america",
  "south_america",
  "oceania",
  "polar",
] as const;

export const AREA_NAME: Record<string, string> = {
  whitechapel: "Whitechapel",
  mayfair: "Mayfair & Belgravia",
  city: "The City",
  docks: "Docks & Limehouse",
  southwark: "Southwark & the Borough",
  europe: "Europe",
  asia: "Asia",
  africa: "Africa",
  north_america: "North America",
  south_america: "South America",
  oceania: "Oceania",
  polar: "The Polar Reaches",
};

export const AREA_ORDER = [...LONDON, ...REGIONS];

export function isLondon(area: string): boolean {
  return (LONDON as readonly string[]).includes(area);
}

export const EVIDENCE_NAME = { T: "Testimony", F: "Forensic", A: "Arcane", C: "Chart" } as const;
