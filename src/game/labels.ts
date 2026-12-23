import type { Game, SkillId, Stat, SiteStateName, SiteType } from "./types";

export const WAVE_A_PLATE_ALT: Record<string, string> = {
  "ending-triumph": "Pale golden-sepia dawn breaks over St Paul's Cathedral and the Thames Embankment as river fog lifts and a warm brass lantern glows steadily on a stone parapet.",
  "ending-pyrrhic": "A rain-streaked Victorian study window overlooks foggy London rooftops at grey dawn, beside a blank open leather casebook, a smoking candle, and a dark-wax sealed letter.",
  "ending-breach": "A deserted 1856 London cobbled street is swallowed by a looming wall of ink-black fog between shuttered townhouses, every gaslamp dead save one pale distant light.",
  "ending-fallen": "An empty Victorian parlor armchair holds a draped dark wool greatcoat and bowler hat beside an extinguished brass lantern and a stopped open pocket watch.",
  "season-gasworks": "A soot-choked Whitechapel cobbled lane stretches into iron-grey dusk beneath a row of unlit Victorian gaslamps as a lone distant figure walks with a dim hand lantern.",
  "season-freeze": "Jagged slabs of dark ice lock the frozen Thames beneath the stone arches of London Bridge while motionless dark-coated Victorian figures stand far out on the ice facing the fog.",
  "season-parliament": "The gothic silhouette of the Houses of Parliament and Westminster Bridge rises from swirling Thames mist at dusk, every window pitch black save one pale candle in a high turret.",
  "chronicle-masthead": "A soot-ink Victorian woodcut engraving of the 1856 London skyline across the Thames, showing Westminster spires, stone bridge arches, sailing barges, and St Paul's dome.",
  gale: "A serene lady in a modest high-collared black lace mourning gown sits calmly in three-quarter profile, eyes lowered, beside a blank calling card in a candlelit salon, while the gilt mirror shows her seated in the same chair, gaunter and hollow-eyed, staring coldly out at the viewer with a faint, too-still smile.",
};

export const SEASON_PLATE_ID: Partial<Record<NonNullable<Game["season"]>, "season-gasworks" | "season-freeze" | "season-parliament" | "gale">> = {
  gas: "season-gasworks",
  freeze: "season-freeze",
  dissolution: "season-parliament",
  equinox: "gale",
  ninebells: "season-gasworks",
};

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
