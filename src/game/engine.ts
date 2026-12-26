import { AREA_NAME, isLondon, LONDON, SKILL_NAME, SKILLS, STATE_LABEL, STAT_NAME, STATS } from "./labels";
import { CARD_BY_ID, COMMISSION_BY_ID, COMMISSIONS, ENCOUNTERS, IMP_BY_ID, IMPERATIVES, PRESSURES } from "./cards";
import { BACKSTORIES, COMP_BY_ID, COMPANIONS, PROF_BY_ID, PROFESSIONS, TRAITS, cabinetReady, callingArtFor, canTakeTrait, isCabinet, normalizePortraitVariant, pastEffect, trainOffer, traitHint, type CallingArtDef } from "./people";
import { die, d12, int, pick, shuffle } from "./rng";
import type {
  Approach,
  BlocTensionState,
  Category,
  Cost,
  Draft,
  Eff,
  Game,
  LondonAreaId,
  ManifestDef,
  Modal,
  NightCmd,
  Plan,
  PlanLeg,
  Player,
  Profession,
  RollCtx,
  RouteType,
  SiteStateName,
  SkillId,
  Stat,
  Toll,
  FaceId,
  FaceStance,
  EndTierId,
} from "./types";
import { encounterLine } from "./outcomes";
import { ANTAGONISTS, EDGES, HOLDINGS, ITEMS, MANIFESTS, RELICS, res, SITES, SITE_BY_ID, WEATHER } from "./world";
import { FACE_BY_ID, FACE_IDS, faceAtSite, faceChronicleRumour, initFaces } from "./faces";
import { CHRONICLE_ARTICLES, type ChronicleArticle } from "./chronicleArticles";
import { activeVeiledTruth, rollVeiledTruth, veiledTruthById, VEILED_TRUTHS } from "./veiled";
import { COUNTER_CABLE_SITES, OVERSEAS_OMENS } from "./overseas-omens";
import {
  debugTriggerUnsettlingEvent as debugTriggerUnsettlingEventFromEvents,
  isUnsettlingCardId,
  ledgerOf,
  maybeTriggerUnsettlingEvent,
  pickAntagonistTrace,
  recordUnsettlingResolution,
  rumourFromLedger,
  STREET_WITNESSES,
  unsettlingProse,
  witnessForArea,
} from "./events";
import { PORTRAIT_NAMES } from "./people";

const SAVE_NOTE = "lh";
void SAVE_NOTE;

const ORDER: SiteStateName[] = ["normal", "tense", "blighted", "infested", "corrupted"];
const HIDDEN: Record<string, string> = {
  whitechapel: "L-WCH",
  mayfair: "L-MBH",
  docks: "L-DLH",
  city: "L-TCH",
  southwark: "L-SBH",
};
const WALKS: [string, string, RouteType][] = [
  ["whitechapel", "city", "walk"],
  ["whitechapel", "docks", "walk"],
  ["city", "mayfair", "walk"],
  ["city", "southwark", "walk"],
  ["mayfair", "southwark", "walk"],
  ["docks", "southwark", "river"],
];
const ANT_SITE: Record<string, string> = {
  prophet: "L-DL3",
  gentleman: "L-MB1",
  lamplighter: "L-TC3",
  hierophant: "A6",
  erebus: "P1",
  doctor: "L-MB3",
  gale: "L-MB1",
};

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
const P = (g: Game) => g.players[g.active]!;
function byId(g: Game, id: string) {
  return g.players.find((p) => p.id === id)!;
}
const PASSIVE_LEADS = [
  ...PROFESSIONS.flatMap((prof) => [prof.rite.name, ...prof.passives.map((x) => x.name)]),
  "Material for the book",
  "The sealed letter",
]
  .filter((name, i, all) => !!name && all.indexOf(name) === i)
  .sort((a, b) => b.length - a.length);

function namesPassiveLead(text: string) {
  for (const name of PASSIVE_LEADS) {
    let from = 0;
    while (from < text.length) {
      const at = text.indexOf(name, from);
      if (at < 0) break;
      const beforeOk = at === 0 || /[^A-Za-z]/.test(text[at - 1] ?? "");
      const cut = text[at + name.length];
      const afterOk = cut === undefined || /[^A-Za-z]/.test(cut);
      if (beforeOk && afterOk) return true;
      from = at + name.length;
    }
  }
  return false;
}

function log(g: Game, text: string) {
  g.log.unshift({ day: g.day, text });
  if (g.log.length > 300) g.log.length = 300;
  const actor = g.players[g.active];
  if (!actor || !namesPassiveLead(text)) return;
  if (g.players.some((p) => text.startsWith(`${p.name} — `))) return;
  if (g.players.some((p) => p.id !== actor.id && (text.startsWith(`${p.name}:`) || text.startsWith(`${p.name} `)))) return;
  page(actor, g.day, text);
}
function page(p: Player, day: number, text: string) {
  p.journal.unshift({ day, text });
  if (p.journal.length > 4000) p.journal.length = 4000;
}
function journal(g: Game, p: Player, text: string) {
  page(p, g.day, text);
  log(g, `${p.name} — ${text}`);
}
function skillOf(p: Player, id: SkillId) {
  return p.skills[id] ?? 0;
}
function has(p: Player, id: string) {
  const prof = PROF_BY_ID[p.professionId];
  return prof?.passives.some((x) => x.id === id) || prof?.strength.id === id || p.traits.includes(id);
}
function hasTrait(p: Player, id: string) {
  return p.traits.includes(id);
}
function weak(p: Player, id: string) {
  return PROF_BY_ID[p.professionId]?.weakness.id === id;
}
function strong(p: Player, id: string) {
  return PROF_BY_ID[p.professionId]?.strength.id === id || p.traits.includes(id);
}
function siteOf(id: string) {
  return SITE_BY_ID[id]!;
}
function areaOf(siteId: string) {
  return siteOf(siteId).area;
}
function hoursMax(g: Game, p: Player) {
  let h = g.playerCount === 1 ? 7 : 6;
  if ((p.traits.includes("hour") || p.traits.includes("ur-hour") || p.traits.includes("ag-hour")) && (g.day === 1 || g.day === 4 || g.day === 7)) h += 1;
  return h;
}

const NEW_COMMS = new Set(["C18", "C19", "C20", "C21", "C22"]);

function weatherPaperLine(g: Game) {
  return `Weather: ${weatherName(g.weather.id)} (${g.weather.daysLeft} day${g.weather.daysLeft === 1 ? "" : "s"} left) — ${weatherRule(g.weather.id)}`;
}

export function pressureRumourLine(g: Game): string | null {
  const pr = g.pressures.find((x) => x.deadline > 0) ?? g.pressures[0];
  if (!pr) return null;
  const def = PRESSURES.find((x) => x.id === pr.id);
  const name = def?.name ?? "A crisis";
  const reward = (def?.reward || "the parish is begging for help").replace(/\.$/, "");
  return `Street Rumour (${AREA_NAME[pr.area] ?? pr.area}): "${name}" still festers — ${reward}.`;
}

function paperExtras(g: Game): string[] {
  const extra: string[] = [weatherPaperLine(g)];
  const rumour = pressureRumourLine(g);
  if (rumour) extra.push(rumour);
  const face = faceChronicleRumour(g);
  if (face) extra.push(face);
  const twist = g.veiledTruth?.revealed ? veiledTruthById(g.veiledTruth.id) : null;
  if (twist) extra.push(twist.headline, twist.vignette);
  const bloc = blocTensionPaperLine(g);
  if (bloc) extra.push(bloc);
  return extra;
}

function stampDawn(g: Game, lines: string[]) {
  for (const line of paperExtras(g)) {
    if (!lines.includes(line)) lines.push(line);
  }
  g.modal = { kind: "dawn", lines };
  g.dawnPaper = { day: g.day, lines: [...lines] };
  stampChronicleFillers(g);
}

function londonNeighbours(area: string): string[] {
  const out: string[] = [];
  for (const [a, b] of WALKS) {
    if (a === area && (LONDON as readonly string[]).includes(b) && !out.includes(b)) out.push(b);
    else if (b === area && (LONDON as readonly string[]).includes(a) && !out.includes(a)) out.push(a);
  }
  return out;
}

function worsenMood(mood: string | undefined): string | null {
  const cur = mood || "tense";
  if (!mood || cur === "hopeful" || cur === "resilient" || cur === "defiant" || cur === "tense") return "fearful";
  if (cur === "fearful") return "desperate";
  if (cur === "desperate") return "apathetic";
  return null;
}

function moodWord(mood: string) {
  return mood ? mood.charAt(0).toUpperCase() + mood.slice(1) : mood;
}

/** Dawn mood spread: at most one London neighbour, no RNG. Records mood-spread:<day> even when nothing moves. */
function spreadDistrictMoods(g: Game): string | null {
  if (g.day < 2) return null;
  const mark = `mood-spread:${g.day}`;
  if (g.flags.includes(mark)) return null;
  g.flags.push(mark);
  for (const source of LONDON) {
    if ((g.moods[source] ?? "tense") !== "desperate") continue;
    for (const neighbour of londonNeighbours(source)) {
      const next = worsenMood(g.moods[neighbour]);
      if (!next) continue;
      g.moods[neighbour] = next;
      return `The unease of ${AREA_NAME[source]} spreads: ${AREA_NAME[neighbour]} grows ${moodWord(next)}.`;
    }
  }
  return null;
}

function calendarSeasonOf(g: Game): "spring" | "summer" | "autumn" | "winter" {
  const s = g.season;
  if (s === "freeze" || s === "frost") return "winter";
  if (s === "banks" || s === "cordon" || s === "dissolution") return "spring";
  if (s === "comet" || s === "cholera") return "summer";
  return "autumn";
}

function chronicleWeatherOf(g: Game): "fog" | "rain" | "clear" | "cold" {
  const id = g.weather?.id;
  if (id === "fog" || id === "smog") return "fog";
  if (id === "rain" || id === "drizzle" || id === "storm") return "rain";
  if (id === "clear") return calendarSeasonOf(g) === "winter" ? "cold" : "clear";
  return "clear";
}

function chronicleTerrorBand(terror: number): "low" | "mid" | "high" {
  if (terror >= 10) return "high";
  if (terror >= 5) return "mid";
  return "low";
}

function chronicleEligible(article: ChronicleArticle, terror: number): boolean {
  if (article.terrorBand === "mid") return terror >= 5;
  if (article.terrorBand === "high") return terror >= 10;
  return true;
}

function pickChronicleFillers(g: Game, seen: string[]): { ids: string[]; cycled: boolean } {
  const n = 2 + ((g.day + (g.seed >>> 0)) % 2);
  const terror = g.terror ?? 0;
  const eligible = CHRONICLE_ARTICLES.filter((a) => chronicleEligible(a, terror));
  let pool = eligible.filter((a) => !seen.includes(a.id));
  let cycled = false;
  if (pool.length < n) {
    cycled = true;
    pool = eligible;
  }
  const weather = chronicleWeatherOf(g);
  const season = calendarSeasonOf(g);
  const band = chronicleTerrorBand(terror);
  const key = (g.seed ^ Math.imul(g.day, 2654435761)) >>> 0;
  const ranked = shuffle(key, pool).arr.slice().sort((a, b) => {
    const score = (article: ChronicleArticle) =>
      (article.weather === weather ? 2 : 0) +
      (article.season === season ? 2 : 0) +
      (article.terrorBand === band ? 1 : 0);
    return score(b) - score(a);
  });
  return { ids: ranked.slice(0, n).map((a) => a.id), cycled };
}

export function chronicleFillerIds(g: Game): string[] {
  if (g.chronicleFillers?.day === g.day && Array.isArray(g.chronicleFillers.ids)) return g.chronicleFillers.ids;
  return pickChronicleFillers(g, [...(g.seenChronicleIds ?? []), ...(g.chronicleFillers?.ids ?? [])]).ids;
}

export function stampChronicleFillers(g: Game): void {
  if (g.chronicleFillers?.day === g.day) return;
  const seen = [...(g.seenChronicleIds ?? [])];
  for (const id of g.chronicleFillers?.ids ?? []) {
    if (!seen.includes(id)) seen.push(id);
  }
  const picked = pickChronicleFillers(g, seen);
  if (picked.cycled) g.seenChronicleIds = [];
  else g.seenChronicleIds = seen;
  g.chronicleFillers = { day: g.day, ids: picked.ids };
  g.seenChronicleIds = [...(g.seenChronicleIds ?? []), ...picked.ids];
}

export function markSiteScar(g: Game, siteId: string, scar: "warded" | "breached" | "scarred") {
  if (!siteId) return;
  const box = g.siteScars ?? {};
  g.siteScars = box;
  const list = box[siteId] ?? [];
  if (!list.includes(scar)) list.push(scar);
  box[siteId] = list;
}

export const LONDON_DISTRICTS = ["mayfair", "city", "whitechapel", "southwark", "docks"] as const;
const WORSENED_STATES = new Set(["blighted", "infested", "corrupted"]);
const HEALTHY_STATES = new Set(["normal", "sanctified"]);

export function districtWorsenedCount(g: Game, area: string): number {
  return SITES.filter(
    (s) => s.area === area && (!s.hidden || g.hidden[s.id]) && WORSENED_STATES.has(g.sites[s.id]?.state ?? "normal"),
  ).length;
}

export function isDistrictLockedDown(g: Game, area: string): boolean {
  if (!LONDON_DISTRICTS.includes(area as (typeof LONDON_DISTRICTS)[number])) return false;
  return districtWorsenedCount(g, area) >= 3;
}

export function isDistrictLockdownRisk(g: Game, area: string): boolean {
  if (isDistrictLockedDown(g, area)) return false;
  return districtWorsenedCount(g, area) === 2;
}

function itemUses(p: Player, id: string): number {
  return p.items.find((i) => i.id === id)?.uses ?? 0;
}

export function activeSynergies(p: Player): string[] {
  const out: string[] = [];
  if (itemUses(p, "chalk") > 0 && itemUses(p, "holy") > 0) out.push("Chalk & Salt + Holy Water");
  if (p.relics.includes("mirror") && (itemUses(p, "salts") > 0 || p.flags.includes("salts"))) out.push("Dejima Bronze Mirror + Smelling Salts");
  if (itemUses(p, "cane") > 0 && itemUses(p, "pass") > 0) out.push("Sword-Cane + Hansom Pass");
  if (itemUses(p, "laudanum") > 0 && p.relics.length > 0) out.push("Laudanum Vial + Relic");
  return out;
}

function portraitDefaultName(professionId: string | null | undefined, variant?: number): string {
  if (!professionId) return "";
  const names = PORTRAIT_NAMES[professionId];
  const idx = Math.max(0, Math.min(2, (variant ?? 1) - 1));
  return names?.[idx] ?? PROF_BY_ID[professionId]?.sample ?? "";
}

function isKnownDefaultName(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return true;
  if (PROFESSIONS.some((p) => p.sample === trimmed)) return true;
  return Object.values(PORTRAIT_NAMES).some((triple) => triple.includes(trimmed));
}

function maybeChalkHolySynergy(g: Game, p: Player) {
  if (itemUses(p, "chalk") <= 0 && !p.flags.includes(`syn-chalk-holy:${g.day}`)) {
    /* chalk may already be spent this ward; still allow if holy remains and chalk was just used */
  }
  const hasChalk = itemUses(p, "chalk") > 0 || p.items.some((i) => i.id === "chalk");
  const hasHoly = itemUses(p, "holy") > 0;
  if (!hasHoly) return;
  if (!hasChalk && !p.flags.includes("chalk-warding")) return;
  const flag = `syn-chalk-holy:${g.day}`;
  if (p.flags.includes(flag)) return;
  if (itemUses(p, "holy") <= 0) return;
  p.flags.push(flag);
  heal(p, 0, 1);
  log(g, "Synergy — Chalk & Salt + Holy Water: +1 Sanity while Warding.");
}

export function debugTriggerUnsettlingEvent(g0: Game, eventId: string): Game {
  return debugTriggerUnsettlingEventFromEvents(g0, eventId);
}

function landScope(g: Game, p: Player): "street" | "district" | "transit" | "abroad" | "sea" | "night" {
  if (p.atSea) return "sea";
  const area = areaOf(p.site);
  if (!isLondon(area)) return "abroad";
  if (p.hours <= 2 || g.flags.includes("lamplit")) return "night";
  return "street";
}

function offerStreetWitness(g: Game, p: Player) {
  if (g.modal || g.pending || g.phase !== "day") return;
  const area = areaOf(p.site);
  if (!isLondon(area)) return;
  const wit = witnessForArea(area);
  if (!wit) return;
  const met = `witness-met:${wit.id}:act${g.act}`;
  if (p.flags.includes(met) || g.flags.includes(met)) return;
  g.flags.push(`witness-open:${wit.id}`);
}

export function hearWitness(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  const wit = STREET_WITNESSES.find((w) => w.id === id);
  if (!wit) return g0;
  if (p.shillings < 1 && !(g.witnessFlags?.[id])) return g0;
  const prior = g.witnessFlags?.[id];
  g.witnessFlags = { ...(g.witnessFlags ?? {}) };
  if (!prior) {
    loseMoney(p, 1);
    g.witnessFlags[id] = "helped";
    gainEv(g, p, "T", 1);
    log(g, `${p.name} hears ${wit.name} out. −1s. +1 Testimony.`);
  } else if (prior === "helped") {
    gainEv(g, p, "T", 1);
    log(g, `${wit.name} remembers the help. +1 Testimony.`);
  }
  g.flags = g.flags.filter((f) => f !== `witness-open:${id}`);
  g.flags.push(`witness-met:${id}:act${g.act}`);
  p.flags.push(`witness-met:${id}:act${g.act}`);
  return g;
}

export function brushWitness(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  const wit = STREET_WITNESSES.find((w) => w.id === id);
  if (!wit) return g0;
  g.witnessFlags = { ...(g.witnessFlags ?? {}) };
  if (!g.witnessFlags[id]) g.witnessFlags[id] = "brushed";
  g.flags = g.flags.filter((f) => f !== `witness-open:${id}`);
  g.flags.push(`witness-met:${id}:act${g.act}`);
  p.flags.push(`witness-met:${id}:act${g.act}`);
  log(g, `${p.name} brushes past ${wit.name}.`);
  return g;
}

export function dismissWitnessBeat(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  g.flags = g.flags.filter((f) => f !== `witness-open:${id}`);
  g.flags.push(`witness-met:${id}:act${g.act}`);
  p.flags.push(`witness-met:${id}:act${g.act}`);
  return g;
}

function issueTelegraphs(g: Game, lines: string[]) {
  for (const imp of g.imperatives) {
    if (imp.stage >= 4) continue;
    const step = imp.clock >= 5 ? 5 : imp.clock >= 3 ? 3 : 0;
    if (step !== 3 && step !== 5) continue;
    const flag = `telegraph:${imp.id}:${step}`;
    if (g.flags.includes(flag)) continue;
    if (g.antagonistTelegraph && !g.antagonistTelegraph.answered && g.day <= g.antagonistTelegraph.deadlineDay) continue;
    const london = SITES.filter((s) => isLondon(s.area) && (!s.hidden || g.hidden[s.id]));
    if (!london.length) continue;
    const site = london[(g.seed + imp.clock + g.day) % london.length]!;
    g.flags.push(flag);
    const headline = `The Covenant means to strike ${site.name} before Nightfall.`;
    g.antagonistTelegraph = {
      impId: imp.id,
      clockStep: step as 3 | 5,
      siteId: site.id,
      headline,
      issuedDay: g.day,
      deadlineDay: g.day,
    };
    const line = `TELEGRAPHED MOVE — ${headline} Disrupt Covenant Move (1h) at that site for +2 Deeds.`;
    lines.push(line);
    log(g, line);
  }
}

function resolveIgnoredTelegraph(g: Game) {
  const t = g.antagonistTelegraph;
  if (!t || t.answered) return;
  if (g.day < t.deadlineDay) return;
  const st = g.sites[t.siteId];
  const name = SITE_BY_ID[t.siteId]?.name ?? t.siteId;
  if (st?.state === "corrupted") {
    addTerror(g, 1, "The telegraphed Covenant move was ignored.");
    const line = `The Covenant move at ${name} was ignored. Terror +1.`;
    log(g, line);
    g.nightLog.push({ title: "Telegraphed Move", text: line });
  } else {
    const w = worsen(g, t.siteId, false, false, "scheme");
    const line = `The Covenant move at ${name} was ignored. ${w.text || `${name} worsens.`}`;
    log(g, line);
    g.nightLog.push({ title: "Telegraphed Move", text: line });
  }
  g.antagonistTelegraph = { ...t, answered: true };
}

export function disruptCovenantMove(g0: Game): Game {
  const g = clone(g0);
  const p = P(g);
  const t = g.antagonistTelegraph;
  if (!t || t.answered || p.site !== t.siteId || p.hours < 1) return g0;
  spendHours(g, p, 1);
  const deed = addDeeds(g, p, 2, "disrupting a Covenant move");
  g.antagonistTelegraph = { ...t, answered: true };
  const line = `${p.name} disrupts the Covenant move at ${SITE_BY_ID[t.siteId]?.name ?? t.siteId}. ${deed}.`;
  log(g, line);
  journal(g, p, line);
  g.notice = line;
  return g;
}

function markDistrictWorsened(g: Game, siteId: string) {
  const site = SITE_BY_ID[siteId];
  if (!site || !LONDON_DISTRICTS.includes(site.area as (typeof LONDON_DISTRICTS)[number])) return;
  const st = g.sites[siteId]?.state ?? "normal";
  if (st !== "normal" && st !== "sanctified") {
    const flag = `worsened:${g.act}:${site.area}`;
    if (!g.flags.includes(flag)) g.flags.push(flag);
  }
}

export type LivingScarKind =
  | "ward-active"
  | "omen-halo"
  | "horror-smudge"
  | "fallen-cross"
  | "banished"
  | "riot"
  | "warded"
  | "breached"
  | "scarred";

export function recordSiteScar(g: Game, siteId: string, kind: "banished" | "riot") {
  const flag = `scar:${siteId}:${kind}`;
  if (!g.flags.includes(flag)) g.flags.push(flag);
}

export function livingScarsForSite(g: Game, siteId: string): LivingScarKind[] {
  const out: LivingScarKind[] = [];
  const rt = g.sites[siteId];
  if (rt?.ward) out.push("ward-active");
  if (g.omenSite === siteId) out.push("omen-halo");
  if (rt?.manifestation) out.push("horror-smudge");
  if (g.players.some((pl) => !pl.alive && pl.site === siteId)) out.push("fallen-cross");
  if (g.flags.includes(`scar:${siteId}:banished`)) out.push("banished");
  if (g.flags.includes(`scar:${siteId}:riot`)) out.push("riot");
  for (const legacy of g.siteScars?.[siteId] ?? []) {
    if ((legacy === "warded" || legacy === "breached" || legacy === "scarred") && !out.includes(legacy)) {
      out.push(legacy);
    }
  }
  return out;
}

export function hasSetAsideEncounter(g: Game): boolean {
  return Boolean(encounterPending(g) || setAsideConfront(g));
}

function setAsideNotice(g: Game): Game {
  g.notice = "Finish the encounter first.";
  return g;
}

export function ensureFaces(g: Game) {
  if (!g.faces) g.faces = initFaces(g.seed);
  return g.faces;
}

function vtId(g: Game) {
  return activeVeiledTruth(g)?.id ?? "";
}

function veiledScenario(g: Game) {
  const pool = [g.heartId, g.globalId].filter((id) => id === "H1" || id === "H2" || id === "H3" || id === "H4" || id === "G1" || id === "G2" || id === "G3" || id === "G4");
  if (!pool.length) return "H1";
  const rolled = pick(g.seed, pool);
  g.seed = rolled.seed;
  return rolled.item;
}

function hasLamp(p: Player) {
  return p.items.some((i) => /lantern|lamp/i.test(i.id));
}

function stampWardPlacer(g: Game, siteId: string, playerId: string) {
  g.flags = g.flags.filter((f) => !f.startsWith(`ward-by:${siteId}:`));
  g.flags.push(`ward-by:${siteId}:${playerId}`);
}

function noteWardPlaced(g: Game, p: Player) {
  markSiteScar(g, p.site, "warded");
  stampWardPlacer(g, p.site, p.id);
  maybeChalkHolySynergy(g, p);
  const id = vtId(g);
  if (id === "H1-choir" && areaOf(p.site) === "docks") {
    addDeeds(g, p, 1, "The Bargemen's Choir");
    heal(p, 0, 1);
  }
  if (id === "H2-mirror" && g.omenSite === p.site && !g.flags.includes("vt-mirror-ward")) {
    g.flags.push("vt-mirror-ward");
    addTerror(g, -1, "The Looking-Glass Alibi.");
  }
  if (id === "H3-oil" && !p.flags.includes("vt-oil-rite")) {
    p.flags.push("vt-oil-rite");
    gainEv(g, p, "A", 1);
  }
  if (id === "G3-ward") heal(p, 1, 0, g.day);
  if (id === "H4-catalogue" && (p.site === "L-TC4" || p.site === "L-TC2")) {
    addDeeds(g, p, 1, "The Phantom Reader");
    heal(p, 0, 1);
  }
  if (p.traits.includes("vc-censer") && !p.flags.includes(`vc-censer:${g.act}`)) {
    p.flags.push(`vc-censer:${g.act}`);
    addDeeds(g, p, 1, "Consecrated Censer");
  }
  if (g.overseasOmen && g.overseasOmen.siteId === p.site) {
    settleOverseasOmen(g, p, "ward");
  }
}

export function maybeRevealVeiledTruth(g: Game) {
  if (!g.veiledTruth || g.veiledTruth.revealed) return;
  if (!(g.act >= 2 || g.terror >= 6)) return;
  const twist = veiledTruthById(g.veiledTruth.id);
  if (!twist) return;
  g.veiledTruth.revealed = true;
  g.veiledTruth.revealedDay = g.day;
  const line = `THE VEILED TRUTH — ${twist.name}: ${twist.vignette} (${twist.rule})`;
  log(g, line);
  for (const p of g.players) {
    if (!p.alive) continue;
    page(p, g.day, line);
  }
  g.notice = `The Veiled Truth: ${twist.name} — ${twist.rule}`;
  if (g.dawnPaper && g.dawnPaper.day === g.day) {
    const lines = [...g.dawnPaper.lines];
    if (!lines.includes(twist.headline)) lines.push(twist.headline);
    if (!lines.includes(twist.vignette)) lines.push(twist.vignette);
    g.dawnPaper = { day: g.day, lines };
    if (g.modal?.kind === "dawn") g.modal = { kind: "dawn", lines };
  }
}

function veiledAfterTest(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", notes: string[]) {
  const id = vtId(g);
  if (!approach.test) return;
  if (!id) {
    applyV1404AfterTest(g, p, approach, outcome, notes);
    return;
  }
  const site = siteOf(p.site);
  if (id === "H1-tide" && outcome === "full" && site.water) {
    gainEv(g, p, "C", 1);
    notes.push("+1 Chart");
  }
  if (id === "H2-guest" && outcome === "full" && site.area === "mayfair") {
    gainEv(g, p, "T", 1);
    notes.push("+1 Testimony");
  }
  if (id === "H2-names" && outcome === "failure" && (approach.test.stat === "LOR" || approach.test.skill === "investigation")) {
    hurt(g, p, 0, 1);
    notes.push("−1 Sanity");
  }
  if (id === "H3-steps" && outcome === "failure" && (site.type === "ruin" || site.type === "necropolis")) {
    hurt(g, p, 1, 0);
    notes.push("−1 Health");
  }
  if (id === "G1-glass" && outcome === "complicated" && g.terror >= 6) {
    hurt(g, p, 0, 1);
    notes.push("−1 Sanity");
  }
  if (id === "G3-cert" && outcome === "full" && approach.test.skill === "forensics" && site.type === "institution") {
    gainEv(g, p, "F", 1);
    notes.push("+1 Forensic");
  }
  if (id === "G3-ward" && outcome === "failure" && (approach.test.skill === "stealth" || approach.test.skill === "survival")) {
    hurt(g, p, 1, 0);
    notes.push("−1 Health");
  }
  if (id === "H1-crown" && outcome !== "failure" && g.modal?.kind === "roll" && g.modal.ctx.type === "confront") {
    p.shillings += 2;
    notes.push("+2s");
    notes.push(addStanding(g, p, areaOf(p.site), 1, true));
  }
  if (id === "H4-dome" && outcome === "full" && site.type === "institution") {
    gainEv(g, p, "A", 1);
    notes.push("+1 Arcane");
  }
  if (id === "H4-catalogue" && outcome === "failure" && g.terror >= 6 && (approach.test.stat === "INT" || approach.test.stat === "LOR")) {
    hurt(g, p, 0, 1);
    notes.push("−1 Sanity");
  }
  if (id === "H4-ticket" && outcome === "full" && (site.type === "society" || site.area === "city")) {
    p.shillings += 2;
    notes.push("+2s");
  }
  if (id === "G4-crate" && outcome === "full" && site.type === "port") {
    gainEv(g, p, "C", 1);
    notes.push("+1 Chart");
  }
  if (id === "G4-cuneiform" && outcome === "full" && (approach.test.skill === "ancient" || approach.test.skill === "forensics")) {
    gainEv(g, p, "T", 1);
    notes.push("+1 Testimony");
  }
  if (id === "G4-cuneiform" && outcome === "complicated" && g.terror >= 6) {
    hurt(g, p, 0, 1);
    notes.push("−1 Sanity");
  }
  applyV1404AfterTest(g, p, approach, outcome, notes);
}

function markWardFlag(p: Player) {
  if (p.site === "L-WC3" && !p.flags.includes("c18-ward")) p.flags.push("c18-ward");
}

function markMayfairBanish(p: Player) {
  if (areaOf(p.site) === "mayfair" && !p.flags.includes("c21-banish")) p.flags.push("c21-banish");
}

function markPacket(p: Player, id: string | null) {
  if (id !== "C20") return;
  if (siteOf(p.site).telegraph && !p.flags.includes("c20-packet")) p.flags.push("c20-packet");
}

function quietCityAllowed(g: Game) {
  if (g.terror >= 10) return false;
  return !g.nightLog.some((e) => e.title === "The world moves" || e.title === "Tonight's Omen" || e.title === "Turn the Omen" || e.title === "Stand the Watch" || /horror|bloc|district/i.test(e.title));
}
/** Paid Hours for a daytime action. Travel never uses this. */
export function paidHours(g: Game, base: number, p: Player = P(g)) {
  if (g.phase !== "day" || base < 2 || p.flags.includes("first-long-used")) return base;
  return Math.max(1, base - 1);
}
function takeHours(g: Game, p: Player, base: number, skipOrders = false) {
  let need = base;
  const firstActDay = g.day === 1 || g.day === 4 || g.day === 7;
  if (!skipOrders && p.traits.includes("of-orders") && firstActDay && !p.flags.includes(`of-orders:${g.act}`)) {
    need += 1;
    p.flags.push(`of-orders:${g.act}`);
    log(g, "Waiting for Orders: +1 Hour.");
  }
  const paid = paidHours(g, need, p);
  if (paid < need && !p.flags.includes("first-long-used")) p.flags.push("first-long-used");
  spendHours(g, p, paid, true);
  return paid;
}
const TERM_LINES: Record<string, string> = {
  taint: "Taint is personal corruption from dark bargains or failed rites: each point costs 1 deed at the end, and reaching 3, 6, or 9 raises Terror.",
  peril: "Peril is everything working against you on a test — it adds to the die roll you must beat.",
  reagents: "Reagents are ritual stock bought at Market: spend 1 to Ward, 2 to Cleanse, or 3 (with 1 Arcane Evidence) for a Great Cleansing.",
  natural12: "A natural 12 means the die itself shows 12 before bonuses or Peril — it always fails, and at Terror 10 or more (or under a weakness) it lets the city slip.",
  bond: "Bond measures how far your companion trusts you, from 0 to 3 — at 0, they will not keep watch with you.",
  nightodds: "Each Night rolls a d20: 1–3 raises Terror, 4 worsens your lodging (4–5 at Terror 8+), and higher is quiet; after three quiet rolls in a row, Paranoia makes you roll two and keep the lower.",
};
function noteTerm(g: Game, p: Player | undefined, id: string) {
  const line = TERM_LINES[id];
  if (!line || !p || g.flags.includes(`seen-term:${id}`)) return;
  g.flags.push(`seen-term:${id}`);
  page(p, g.day, line);
  g.notice = line;
}
function termNotice(notice: string | null | undefined) {
  return !!notice && Object.values(TERM_LINES).includes(notice);
}
export function day1GoalOpen(g: Game) {
  return g.day === 1 && !g.flags.includes("day1-goal-done");
}
export function todayLead(g: Game): { heading: string; line: string } | null {
  const flag = g.flags.find((f) => f.startsWith("lead:"));
  if (!flag) return null;
  const [, siteId, kind] = flag.split(":");
  const name = siteId && SITE_BY_ID[siteId] ? SITE_BY_ID[siteId].name : "";
  if (!name) return null;
  const prefix = kind === "commission" ? "Urgent business:" : kind === "horror" ? "Sighted before dawn:" : "Word on the street:";
  return { heading: "TODAY'S LEAD", line: `${prefix} ${name}` };
}
function leadSiteId(g: Game) {
  const flag = g.flags.find((f) => f.startsWith("lead:"));
  return flag?.split(":")[1] ?? "";
}
function visibleLondon(g: Game) {
  return SITES.filter((s) => isLondon(s.area) && !(s.hidden && !g.hidden[s.id]) && g.sites[s.id]);
}
function assignTodayLead(g: Game) {
  g.flags = g.flags.filter((f) => !f.startsWith("lead:"));
  const here = P(g)?.site ?? "";
  const all = visibleLondon(g);
  const pool = all.length > 1 ? all.filter((s) => s.id !== here) : all;
  if (!pool.length) return;
  const ids = new Set(pool.map((s) => s.id));
  const commissions = [...g.players.flatMap((p) => p.commissions), ...g.rows.commissions];
  const commissionSites = [...new Set(commissions.flatMap((id) => (COMMISSION_BY_ID[id]?.deliver ?? []).filter((site) => ids.has(site) && isLondon(siteOf(site).area))))];
  const horrorSites = pool.filter((s) => g.sites[s.id]?.manifestation).map((s) => s.id);
  const blightSites = pool.filter((s) => {
    const st = g.sites[s.id]?.state;
    return st === "blighted" || st === "infested" || s.id === g.omenSite;
  }).map((s) => s.id);
  const tier = commissionSites.length ? { kind: "commission", sites: commissionSites } : horrorSites.length ? { kind: "horror", sites: horrorSites } : blightSites.length ? { kind: "blight", sites: blightSites } : { kind: "site", sites: pool.map((s) => s.id) };
  const ordered = [...tier.sites].sort();
  const salt = (Math.imul(g.day, 0x85ebca6b) ^ g.seed ^ 0xc2b2ae35) >>> 0;
  const siteId = ordered.length === 1 ? ordered[0]! : pick(salt || 1, ordered).item;
  g.flags.push(`lead:${siteId}:${tier.kind}`);
}
const QUIET_COIN = [
  "A forgotten shilling glints in the gutter beside a coal-chute. (+1s)",
  "A cabman hands back a shilling too many and whips his horse into the mist. (+1s)",
  "You turn up a tarnished shilling wedged between the paving-stones. (+1s)",
];
const QUIET_SANITY = [
  "Warm bread-steam drifts from a bakehouse grate, and for a moment the city feels ordinary again. (+1 Sanity)",
  "A church bell strikes the hour cleanly, and your pulse steadies. (+1 Sanity)",
  "A pocket of clear sky opens above the rooftops; you catch your breath and walk on. (+1 Sanity)",
];
const QUIET_NEXT = [
  "Two watchmen mutter by a gas-lamp that the river ran backward at low tide. (+1 on your next test today)",
  "A newsboy cries an extra about a house with no doors, then vanishes down an alley. (+1 on your next test today)",
];
const QUIET_PLAIN = [
  "Two watchmen mutter by a gas-lamp that the river ran backward at low tide.",
  "A newsboy cries an extra about a house with no doors, then vanishes down an alley.",
];
function quietTravelFind(g: Game) {
  const p = P(g);
  if (!p?.flags.includes("quiet-trip")) return;
  p.flags = p.flags.filter((f) => f !== "quiet-trip");
  const plain = () => {
    const r = int(g.seed, QUIET_PLAIN.length);
    g.seed = r.seed;
    log(g, QUIET_PLAIN[r.n]!);
  };
  if (p.flags.includes("quiet-find-used")) {
    plain();
    return;
  }
  const hit = die(g.seed, 2);
  g.seed = hit.seed;
  if (hit.n !== 1) {
    plain();
    return;
  }
  p.flags.push("quiet-find-used");
  const kind = int(g.seed, 3);
  g.seed = kind.seed;
  if (kind.n === 2) {
    const line = int(g.seed, QUIET_NEXT.length);
    g.seed = line.seed;
    p.flags.push("quiet-next");
    log(g, QUIET_NEXT[line.n]!);
    return;
  }
  if (kind.n === 1 && p.sanity < p.maxSanity) {
    const line = int(g.seed, QUIET_SANITY.length);
    g.seed = line.seed;
    heal(p, 0, 1);
    log(g, QUIET_SANITY[line.n]!);
    return;
  }
  const line = int(g.seed, QUIET_COIN.length);
  g.seed = line.seed;
  p.shillings += 1;
  log(g, QUIET_COIN[line.n]!);
}
function evOf(type: string): "T" | "F" | "A" | "C" {
  if (type === "rookery" || type === "society") return "T";
  if (type === "sacred" || type === "ruin") return "A";
  if (type === "port" || type === "wilderness") return "C";
  return "F";
}
/** Keep watch only. The named site wins; every other site uses the type default. Brave-the-dark stays on evOf. */
const WATCH_EV: Record<string, "T" | "F" | "A" | "C"> = {
  "L-WC2": "F",
  "L-TC4": "A",
  "L-DL1": "C",
  "L-TC1": "T",
  "L-DL4": "C",
  "L-WC3": "A",
  "L-MB3": "F",
  "L-SB4": "T",
  "L-TC3": "A",
  "L-SB3": "T",
  "L-MB2": "T",
  "L-WCH": "A",
};
function watchEv(siteId: string): "T" | "F" | "A" | "C" {
  return WATCH_EV[siteId] ?? evOf(siteOf(siteId).type);
}
function afterDark(p: Player) {
  return p.hours <= 2;
}
/** Daytime crowd. Abandoned, Infested, and Corrupted never count. Lodging uses this, not the night. */
export function crowdByDay(populous?: boolean, state?: string) {
  return !!populous && state !== "abandoned" && state !== "infested" && state !== "corrupted";
}
/** Crowded for Isolation and the mark. Read from the hours in hand; nothing is stored. */
export function crowdNow(site: { populous?: boolean; emptiesAfterDark?: boolean }, state: string | undefined, hours: number) {
  if (!crowdByDay(site.populous, state)) return false;
  if (site.emptiesAfterDark && hours <= 2) return false;
  return true;
}
/** Moon beside Crowded. Stays after the word hides, and hides with Abandoned, Infested, or Corrupted. */
export function moonMark(site: { populous?: boolean; emptiesAfterDark?: boolean }, state: string | undefined) {
  return !!site.emptiesAfterDark && crowdByDay(site.populous, state);
}
export const EMPTY_STREET = "The crowd has gone home. The street is empty now.";
function duskAt(g: Game) {
  return g.season === "gas" ? 3 : 2;
}
function noteLamp(g: Game, p: Player, before: number) {
  if (g.phase !== "day" || g.flags.includes("lamplit")) return;
  const at = duskAt(g);
  if (before > at && p.hours <= at) {
    g.flags.push("lamplit");
    log(g, "The lamplighters pass along the cobbles — London is After Dark.");
  }
}
function spendHours(g: Game, p: Player, n: number, skipOrders = false) {
  let need = n;
  const firstActDay = g.day === 1 || g.day === 4 || g.day === 7;
  if (!skipOrders && p.traits.includes("of-orders") && firstActDay && !p.flags.includes(`of-orders:${g.act}`)) {
    need += 1;
    p.flags.push(`of-orders:${g.act}`);
    log(g, "Waiting for Orders: +1 Hour.");
  }
  const before = p.hours;
  p.hours = Math.max(0, before - need);
  noteLamp(g, p, before);
}
function carryLimit(p: Player) {
  const mule = p.traits.includes("sm-mule") || p.traits.includes("cp-mule") || p.traits.includes("ap-mule") || p.traits.includes("sc-salts") || p.traits.includes("oc-satchel") || p.traits.includes("ur-pockets") || p.traits.includes("of-quarter") || p.traits.includes("aq-curator") || p.traits.includes("sg-cache") || p.traits.includes("br-clerk") || p.traits.includes("ar-valet");
  if (p.traits.includes("nv-clumsy") && !mule) return 3;
  return mule ? 5 : 4;
}
function carryCap(p: Player): number {
  return carryLimit(p);
}
function markInfamy(g: Game, p: Player, area: string) {
  const box = g.infamy[area] ?? {};
  g.infamy[area] = box;
  const before = box[p.id] ?? 0;
  if (before < 1) {
    box[p.id] = 1;
    noteInfamyGain(g, p, area);
  }
}
function applyV1404StartTraits(g: Game, p: Player) {
  if (p.traits.includes("oc-satchel")) p.reagents = Math.min(6, p.reagents + 1);
  if (p.traits.includes("oc-taint")) p.taint += 1;
  if (p.traits.includes("oc-frail")) {
    p.maxHealth = Math.max(4, p.maxHealth - 1);
    p.health = Math.min(p.health, p.maxHealth);
  }
  if (p.traits.includes("sc-censure")) markInfamy(g, p, "city");
  if (p.traits.includes("hs-gossip")) markInfamy(g, p, "mayfair");
  if (p.traits.includes("vc-scandal")) markInfamy(g, p, "whitechapel");
  if (p.traits.includes("oc-watch")) markInfamy(g, p, "southwark");
  if (p.traits.includes("ur-beadle")) markInfamy(g, p, "docks");
  if (p.traits.includes("rp-persona")) markInfamy(g, p, "mayfair");
  applyV1406StartTraits(g, p);
}
function applyV1406StartTraits(g: Game, p: Player) {
  if (p.traits.includes("dl-scandal")) markInfamy(g, p, "mayfair");
  if (p.traits.includes("nv-galley")) p.shillings += 3;
  if (p.traits.includes("nv-bad-reviews")) {
    const box = g.standing.city ?? {};
    g.standing.city = box;
    box[p.id] = Math.max(0, (box[p.id] ?? 0) - 1);
    markInfamy(g, p, "city");
  }
  if (p.traits.includes("br-enemies")) markInfamy(g, p, "city");
  if (p.traits.includes("sr-jealousy")) markInfamy(g, p, "southwark");
  if (p.traits.includes("ar-name")) markInfamy(g, p, "mayfair");
  if (hasTrait(p, "of-pension")) p.shillings = Math.max(1, p.shillings - 1);
  if (hasTrait(p, "nv-publisher")) p.shillings = Math.max(1, p.shillings - 1);
  if (hasTrait(p, "ap-vial")) p.reagents += 1;
  if (hasTrait(p, "ag-watchers")) markInfamy(g, p, "mayfair");
  if (hasTrait(p, "sg-excise2")) markInfamy(g, p, "docks");
  if (hasTrait(p, "rp-editor")) markInfamy(g, p, "city");
  if (hasTrait(p, "sr-stalker")) markInfamy(g, p, "southwark");
  if (hasTrait(p, "ar-bailiff")) markInfamy(g, p, "mayfair");
  if (p.traits.includes("sr-locket")) {
    const salts = p.items.find((i) => i.id === "salts");
    if (salts) salts.uses = Math.max(salts.uses, 3);
  }
}
function artUsed(p: Player, day: number) {
  return p.flags.includes(`art-used:${day}`);
}
function artBuff(p: Player, calling: string, day: number) {
  return p.flags.includes(`art-buff:${calling}:${day}`);
}
function consumeArtBuff(p: Player, calling: string, day: number) {
  p.flags = p.flags.filter((f) => f !== `art-buff:${calling}:${day}`);
}
function stampHeal(p: Player, day: number) {
  p.flags = p.flags.filter((f) => !f.startsWith("healed-today:"));
  p.flags.push(`healed-today:${day}`);
}
function applyV1404AfterTest(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", notes: string[]) {
  const site = siteOf(p.site);
  if (p.traits.includes("vc-alms") && outcome === "full" && site.type === "sacred" && g.modal?.kind === "roll" && g.modal.category === "friendly") {
    const before = p.sanity;
    heal(p, 0, 1);
    if (p.sanity > before) notes.push("+1 Sanity");
  }
  if (p.traits.includes("vc-confess") && outcome === "full" && (approach.test?.skill === "investigation" || approach.test?.skill === "etiquette") && !p.flags.includes(`vc-confess:${g.day}`)) {
    p.flags.push(`vc-confess:${g.day}`);
    gainEv(g, p, "T", 1);
    notes.push("+1 Testimony");
  }
  if (p.traits.includes("vc-doubt") && outcome === "failure" && g.terror >= 10 && !p.flags.includes(`vc-doubt:${g.day}`)) {
    p.flags.push(`vc-doubt:${g.day}`);
    const before = p.sanity;
    hurt(g, p, 0, 1);
    if (p.sanity < before) notes.push("−1 Sanity");
  }
  if (p.traits.includes("ur-pockets") && outcome === "full" && (approach.test?.skill === "stealth" || approach.test?.skill === "streetwise") && !p.flags.includes(`ur-pockets:${g.day}`)) {
    p.flags.push(`ur-pockets:${g.day}`);
    p.shillings += 1;
    notes.push("+1s");
  }
}
function settleOverseasOmen(g: Game, p: Player, how: "person" | "cable" | "ward") {
  if (!g.overseasOmen) return;
  if (how === "cable") addDeeds(g, p, 1, "Counter-Cable");
  else {
    addDeeds(g, p, 2, "Overseas Omen answered");
    gainEv(g, p, "C", 1);
  }
  if (vtId(g) === "G4-customs") {
    p.shillings += 2;
    addDeeds(g, p, 1, "Quarantine Bribes");
  }
  g.overseasOmen = null;
}
function maybeAssignOverseasOmen(g: Game, lines: string[]) {
  if (g.overseasOmen || g.day < 2) return;
  if (!(g.terror >= 4 || g.act >= 2 || g.day >= 3)) return;
  const history = g.overseasOmenHistory ?? [];
  const unseen = OVERSEAS_OMENS.filter((o) => !history.includes(o.id));
  if (!unseen.length) return;
  const forced = g.day >= 4 && history.length === 0;
  if (!forced) {
    const salt = (Math.imul(g.day, 0x27d4eb2d) ^ g.seed ^ 0x165667b1) >>> 0;
    if (int(salt || 1, 100).n >= 35) return;
  }
  const pickSalt = (Math.imul(g.day, 0x9e3779b1) ^ g.seed ^ 0x85ebca6b) >>> 0;
  const chosen = pick(pickSalt || 1, unseen).item;
  g.overseasOmen = { id: chosen.id, siteId: chosen.siteId, title: chosen.title, reason: chosen.reason, headline: chosen.headline, issuedDay: g.day, deadlineDay: g.day + 2 };
  g.overseasOmenHistory = [...history, chosen.id];
  const siteName = SITE_BY_ID[chosen.siteId]?.name ?? chosen.siteId;
  lines.push(chosen.headline);
  lines.push(`Overseas Omen — ${siteName}: ${chosen.reason} Answer by Night ${g.day + 2} or ${siteName} worsens and Terror rises.`);
}
function escalateOverseasOmen(g: Game) {
  const oo = g.overseasOmen;
  if (!oo || g.day < oo.deadlineDay) return;
  const siteName = SITE_BY_ID[oo.siteId]?.name ?? oo.siteId;
  const w = worsen(g, oo.siteId, false, false, "omen");
  addTerror(g, 1, "Unanswered Overseas Omen.");
  g.nightLog.push({ title: "Overseas Omen", text: `Overseas Omen Unanswered: ${siteName} worsens and dread reaches London (+1 Terror).${w.text ? ` ${w.text}` : ""}` });
  g.overseasOmen = null;
}
function calamitySite(g: Game, impId: string, fallback: string) {
  if (impId === "H4") {
    if (g.sites["L-TC4"]) return "L-TC4";
    const inst = SITES.find((s) => isLondon(s.area) && s.type === "institution" && g.sites[s.id]);
    return inst?.id ?? fallback;
  }
  if (impId === "G4") {
    if (g.sites["L-DL1"]) return "L-DL1";
    if (g.sites["E10"]) return "E10";
    const port = SITES.find((s) => s.type === "port" && g.sites[s.id]);
    return port?.id ?? fallback;
  }
  return fallback;
}
function epilogueTail(g: Game, defeat: boolean) {
  const bits: string[] = [];
  const ids = new Set([g.heartId, g.globalId, ...g.imperatives.map((i) => i.id)]);
  if (ids.has("H4")) {
    bits.push(defeat
      ? "The iron dome closes over Bloomsbury like a bell-jar. By winter, half of London is speaking in citations from a volume nobody remembers opening."
      : "When the Round Room finally opens to the public in 1857, seat G-14 is bolted shut with brass screws. No reader asks why, and the catalogue keeps only the books that men actually wrote.");
  }
  if (ids.has("G4")) {
    bits.push(defeat
      ? "Every dock ledger from Gravesend to Constantinople begins listing cargo in wedged Assyrian clay. The empire still ships its goods; it simply no longer remembers who owns the harbour."
      : "The forty-second tablet is catalogued as ballast and sunk beyond the Goodwin Sands. In the quiet basement of Great Russell Street, the other forty-one go cold at last.");
  }
  return bits.join(" ");
}
export function callingArtState(g: Game, p: Player): { def: CallingArtDef; ready: boolean; spent: boolean; reason: string } | null {
  const def = callingArtFor(p.professionId);
  if (!def) return null;
  const spent = artUsed(p, g.day);
  if (spent) return { def, ready: false, spent: true, reason: "Spent today" };
  const site = siteOf(p.site);
  if (def.callingId === "scholar") {
    const place = site.type === "institution" || site.type === "ruin";
    const have = p.evidence.C >= 1 || p.evidence.T >= 1;
    if (!place) return { def, ready: false, spent: false, reason: "Needs an Institution or Ruin" };
    if (!have) return { def, ready: false, spent: false, reason: "Needs 1 Chart or Testimony" };
    return { def, ready: true, spent: false, reason: "Ready (0h)" };
  }
  if (def.callingId === "inspector") {
    const ok = isLondon(site.area) && (site.type === "institution" || site.type === "society" || site.type === "rookery");
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Needs a London Institution, Society, or Rookery" };
  }
  if (def.callingId === "surgeon") {
    return p.health < p.maxHealth ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Needs a wound" };
  }
  if (def.callingId === "vicar") {
    const ok = site.type === "sacred" || p.hours <= 2;
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Needs a Sacred site or Dusk" };
  }
  if (def.callingId === "occultist") return { def, ready: true, spent: false, reason: "Ready (0h)" };
  if (def.callingId === "urchin") {
    return isLondon(site.area) ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Needs London" };
  }
  if (def.callingId === "reporter") {
    return p.evidence.T >= 1 ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Needs 1 Testimony" };
  }
  if (def.callingId === "officer") {
    return { def, ready: true, spent: false, reason: "Ready (0h)" };
  }
  if (def.callingId === "medium") {
    return p.sanity >= 2
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs ≥2 Sanity" };
  }
  if (def.callingId === "antiquarian") {
    const ok = site.type === "institution" || site.type === "ruin" || !!site.market || p.relics.length > 0;
    return ok
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs an Institution, Ruin, Market, or Relic" };
  }
  if (def.callingId === "apothecary") {
    const ok = p.reagents >= 1 || p.shillings >= 1;
    return ok
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs 1 Reagent or 1s" };
  }
  if (def.callingId === "agent") {
    return isLondon(site.area)
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs London" };
  }
  if (def.callingId === "keeper") {
    return { def, ready: true, spent: false, reason: "Ready (0h)" };
  }
  if (def.callingId === "smuggler") {
    const ok = site.type === "port" || site.area === "docks" || site.area === "southwark" || p.shillings >= 1;
    return ok
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs a Port, Docks, Southwark, or 1s" };
  }
  if (def.callingId === "darling") {
    const ok = site.type === "society" || areaOf(p.site) === "mayfair";
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Stand at a Society site or in Mayfair." };
  }
  if (def.callingId === "novelist") {
    return p.evidence.T > 0 || p.sanity > 1
      ? { def, ready: true, spent: false, reason: "Ready (0h)" }
      : { def, ready: false, spent: false, reason: "Needs 1 Testimony or Sanity above 1." };
  }
  if (def.callingId === "barrister") {
    const ok = site.type === "institution" || site.type === "society" || areaOf(p.site) === "city";
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Stand at an Institution, Society site, or Temple." };
  }
  if (def.callingId === "siren") {
    const ok = site.type === "society" || site.type === "rookery" || areaOf(p.site) === "southwark";
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Stand at a Society site, Rookery, or Southwark." };
  }
  if (def.callingId === "strongman") return { def, ready: true, spent: false, reason: "Ready anywhere (0h)." };
  if (def.callingId === "captain") {
    const ok = site.type === "port" || areaOf(p.site) === "docks" || !isLondon(site.area);
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Stand at a Port, Docks, or Overseas site." };
  }
  if (def.callingId === "aristocrat") {
    const ok = isLondon(site.area) && (site.type === "society" || !!site.market || areaOf(p.site) === "mayfair");
    return ok ? { def, ready: true, spent: false, reason: "Ready (0h)" } : { def, ready: false, spent: false, reason: "Stand at a London Society site, Market, or Mayfair." };
  }
  return { def, ready: false, spent: false, reason: "Not ready" };
}
export function useCallingArt(g0: Game): Game {
  return vpCall(g0, () => useCallingArtNow(g0));
}
function useCallingArtNow(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  if (g.phase !== "day" || g.result) return g0;
  const p = P(g);
  const state = callingArtState(g, p);
  const artFlag = state?.def.id;
  if (!state || !state.ready || !artFlag || p.flags.includes(artFlag)) return g0;
  const def = state.def;
  p.flags.push(artFlag);
  p.flags.push(`art-used:${g.day}`);
  if (def.callingId === "scholar") {
    if (p.evidence.C >= 1) gainEv(g, p, "C", -1);
    else gainEv(g, p, "T", -1);
    gainEv(g, p, "A", 1);
    p.flags.push(`art-buff:scholar:${g.day}`);
    g.notice = "Marginalia Cross-Reference. +1 Arcane, and +1 to the next Lore or Ancient test today.";
  } else if (def.callingId === "inspector") {
    p.flags.push(`art-buff:inspector:${g.day}`);
    g.notice = "Warrant of Entry. −1 Peril and up to 2s waived on the next test today.";
  } else if (def.callingId === "surgeon") {
    const was = p.health;
    heal(p, 2, 0, g.day);
    if (was <= 2) heal(p, 0, 1);
    g.notice = was <= 2 ? "Field Triage. +2 Health and +1 Sanity." : "Field Triage. +2 Health.";
  } else if (def.callingId === "vicar") {
    heal(p, 0, 1);
    p.flags.push(`art-buff:vicar:${g.day}`);
    g.notice = "Vesper Benediction. +1 Sanity, and +2 to tonight's Night Roll.";
  } else if (def.callingId === "occultist") {
    if (p.reagents >= 1) { p.reagents -= 1; noteReagentSpent(g, p); }
    else addTaint(g, p, 1);
    p.flags.push(`art-buff:occultist:${g.day}`);
    g.notice = "Chalk Reckoning. Advantage on the next Occult, Ancient, Ward, or Banish test today.";
  } else if (def.callingId === "urchin") {
    p.flags.push(`art-buff:urchin:${g.day}`);
    g.notice = "Alleyway Shortcut. The next London travel costs 0 Hours and 0s.";
  } else if (def.callingId === "reporter") {
    gainEv(g, p, "T", -1);
    p.shillings += 2;
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const inf = box[p.id] ?? 0;
    if (inf > 0) {
      box[p.id] = inf - 1;
      g.notice = "Stop the Press. +2s, and 1 Infamy struck here.";
    } else if (!p.flags.includes(`art-vp:reporter:${g.act}`)) {
      p.flags.push(`art-vp:reporter:${g.act}`);
      addDeeds(g, p, 1, "Stop the Press");
      g.notice = "Stop the Press. +2s and +1 Deeds.";
    } else g.notice = "Stop the Press. +2s.";
  } else if (def.callingId === "officer") {
    p.flags.push(`art-buff:officer:${g.day}`);
    p.flags.push(`art-guard:officer:${g.day}`);
    g.notice = "Close Ranks. +1 to the next Confrontation, Force, or Hazard test today, and −1 Health loss on the next wound.";
  } else if (def.callingId === "medium") {
    const site = siteOf(p.site);
    const arcanePlace = site.type === "sacred" || site.type === "necropolis" || site.type === "ruin";
    gainEv(g, p, arcanePlace ? "A" : "T", 1);
    p.flags.push(`art-buff:medium:${g.day}`);
    if (g.terror >= 10) addTaint(g, p, 1);
    g.notice = arcanePlace
      ? (g.terror >= 10 ? "Part the Veil. +1 Arcane, +1 to next Mesmerism/Occult test, and +1 Taint." : "Part the Veil. +1 Arcane, and +1 to the next Mesmerism or Occult test today.")
      : (g.terror >= 10 ? "Part the Veil. +1 Testimony, +1 to next Mesmerism/Occult test, and +1 Taint." : "Part the Veil. +1 Testimony, and +1 to the next Mesmerism or Occult test today.");
  } else if (def.callingId === "antiquarian") {
    const site = siteOf(p.site);
    const relicOrRuin = site.type === "ruin" || p.relics.length > 0;
    if (relicOrRuin) gainEv(g, p, "A", 1);
    else p.shillings += 2;
    p.flags.push(`art-buff:antiquarian:${g.day}`);
    g.notice = relicOrRuin
      ? "Provenance Ledger. +1 Arcane, and +1 to the next Investigation or Ancient test today."
      : "Provenance Ledger. +2s, and +1 to the next Investigation or Ancient test today.";
  } else if (def.callingId === "apothecary") {
    if (p.reagents >= 1) p.reagents -= 1;
    else p.shillings = Math.max(0, p.shillings - 1);
    heal(p, 1, 1, g.day);
    p.flags.push(`art-dose:apothecary:${g.day}`);
    p.flags.push(`art-buff:apothecary:${g.day}`);
    g.notice = "Bitter Draught. +1 Health, +1 Sanity, daily dose satisfied, and +1 to the next Medicine or Willpower test today.";
  } else if (def.callingId === "agent") {
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const inf = box[p.id] ?? 0;
    if (inf > 0) {
      box[p.id] = inf - 1;
      gainEv(g, p, "F", 1);
      g.notice = "Dead Drop. 1 Infamy struck, +1 Forensic, and −1 Peril on the next Investigation, Stealth, or Shadowing test today.";
    } else {
      gainEv(g, p, "C", 1);
      g.notice = "Dead Drop. +1 Chart, and −1 Peril on the next Investigation, Stealth, or Shadowing test today.";
    }
    p.flags.push(`art-buff:agent:${g.day}`);
  } else if (def.callingId === "keeper") {
    heal(p, 0, 1);
    p.flags.push(`art-buff:keeper:${g.day}`);
    g.notice = "Iron Keys & Quiet Voice. +1 Sanity, and +2 (ignoring Sanity impairment) on the next Intimidation, Mesmerism, or Calm test today.";
  } else if (def.callingId === "smuggler") {
    p.shillings += 2;
    p.flags.push(`art-buff:smuggler:${g.day}`);
    g.notice = "False Manifest. +2s, and −2s (min 0s) with Excise waived on your next Market purchase or water fare today.";
  } else if (def.callingId === "darling") {
    const stand = g.standing.mayfair?.[p.id] ?? 0;
    const gain = stand >= 2 ? 2 : 1;
    p.shillings += gain;
    p.flags.push("art-darling-plus");
    g.notice = `The Calling Card. +${gain}s, and +1 to the next Charm or Etiquette test today.`;
  } else if (def.callingId === "novelist") {
    if (p.evidence.T > 0) gainEv(g, p, "T", -1);
    else hurt(g, p, 0, 1);
    gainEv(g, p, "A", 1);
    p.flags.push("art-novelist-plus");
    g.notice = "Ink & Candlelight. +1 Arcane, and +1 to the next Occult or Investigation test today.";
  } else if (def.callingId === "barrister") {
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const inf = box[p.id] ?? 0;
    if (inf > 0) {
      box[p.id] = inf - 1;
      g.notice = "Point of Order. 1 Infamy struck here, and +1 to the next Deception or Investigation test today.";
    } else {
      gainEv(g, p, "T", 1);
      g.notice = "Point of Order. +1 Testimony, and +1 to the next Deception or Investigation test today.";
    }
    p.flags.push("art-barrister-plus");
  } else if (def.callingId === "siren") {
    heal(p, 0, 1);
    p.flags.push("art-siren-plus");
    g.notice = "Hold the Room. +1 Sanity, and +1 to the next Charm, Seduction, or Deception test today.";
  } else if (def.callingId === "strongman") {
    p.flags.push("art-strongman-brace");
    p.flags.push("art-strongman-plus");
    g.notice = "Heave the Chain. The next 1 Health loss today is prevented, and +1 to the next Strength, Force, or Confrontation test today.";
  } else if (def.callingId === "captain") {
    if (p.evidence.C >= 0) gainEv(g, p, "C", 1);
    p.flags.push("art-captain-leg");
    p.flags.push("art-captain-plus");
    g.notice = "Dead Reckoning. +1 Chart, 1 Hour off the next travel leg, and +1 to the next Navigation or Survival test today.";
  } else if (def.callingId === "aristocrat") {
    const stand = g.standing.mayfair?.[p.id] ?? 0;
    const gain = stand >= 2 ? 3 : 2;
    p.shillings += gain;
    p.flags.push("art-aristocrat-credit");
    g.notice = `Family Credit. +${gain}s, and −1s on the next Market or Hire cost today.`;
  }
  log(g, g.notice ?? def.name);
  page(p, g.day, g.notice ?? def.name);
  syncDeedMilestones(g);
  return g;
}
export function debugResetCallingArt(g0: Game): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  p.flags = p.flags.filter((f) => f !== `art-used:${g.day}` && !f.startsWith("art-buff:") && !f.startsWith("art-guard:") && !f.startsWith("art-dose:") && !f.startsWith("art-darling") && !f.startsWith("art-novelist") && !f.startsWith("art-barrister") && !f.startsWith("art-siren") && !f.startsWith("art-strongman") && !f.startsWith("art-captain") && !f.startsWith("art-aristocrat") && f !== "art-darling" && f !== "art-novelist" && f !== "art-barrister" && f !== "art-siren" && f !== "art-strongman" && f !== "art-captain" && f !== "art-aristocrat");
  return g;
}
export function answerOverseasOmenInPerson(g0: Game): Game {
  return vpCall(g0, () => answerOverseasOmenInPersonNow(g0));
}
function answerOverseasOmenInPersonNow(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const oo = g.overseasOmen;
  if (!oo || p.site !== oo.siteId || p.hours < 1) return g0;
  spendHours(g, p, 1);
  settleOverseasOmen(g, p, "person");
  const line = `I answer the Overseas Omen at ${siteOf(oo.siteId).name}. +2 Deeds, +1 Chart.`;
  journal(g, p, line);
  g.notice = line;
  return endAction(g);
}
export function dispatchOverseasCounterCable(g0: Game): Game {
  return vpCall(g0, () => dispatchOverseasCounterCableNow(g0));
}
function dispatchOverseasCounterCableNow(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const oo = g.overseasOmen;
  const cost = p.traits.includes("rp-wire") ? 0 : 1;
  if (!oo || !COUNTER_CABLE_SITES.has(p.site) || p.hours < 1 || p.evidence.C < 1 || p.shillings < cost) return g0;
  spendHours(g, p, 1);
  gainEv(g, p, "C", -1);
  if (cost) loseMoney(p, cost);
  settleOverseasOmen(g, p, "cable");
  const line = `I dispatch a Counter-Cable for the Overseas Omen. +1 Deeds.`;
  journal(g, p, line);
  g.notice = line;
  return endAction(g);
}
export function debugTriggerOverseasOmen(g0: Game): Game {
  const g = clone(g0);
  if (g.overseasOmen) return g;
  const history = g.overseasOmenHistory ?? [];
  const unseen = OVERSEAS_OMENS.filter((o) => !history.includes(o.id));
  const chosen = unseen[0] ?? OVERSEAS_OMENS[0]!;
  g.overseasOmen = { id: chosen.id, siteId: chosen.siteId, title: chosen.title, reason: chosen.reason, headline: chosen.headline, issuedDay: g.day, deadlineDay: g.day + 2 };
  g.overseasOmenHistory = history.includes(chosen.id) ? history : [...history, chosen.id];
  return g;
}
function siteStateOf(g: Game, p: Player) {
  return g.sites[p.site]?.state ?? "normal";
}
function confrontish(opt?: { confront?: boolean; force?: boolean }) {
  return !!opt?.confront || !!opt?.force;
}
function reflectionHere(siteId: string): boolean {
  const s = siteOf(siteId);
  if (s.type === "port") return true;
  const blob = `${s.name} ${s.actionName}`.toLowerCase();
  return blob.includes("foreshore") || blob.includes("cistern") || blob.includes("salon");
}
function knownToPeelers(g: Game, p: Player) {
  if (!p.traits.includes("sm-peelers")) return;
  const box = g.infamy.whitechapel ?? {};
  g.infamy.whitechapel = box;
  if ((box[p.id] ?? 0) < 1) box[p.id] = 1;
  journal(g, p, "Known to the Peelers: Whitechapel. Start with 1 Infamy in Whitechapel.");
}
function isolated(g: Game, p: Player) {
  const s = siteOf(p.site);
  const st = g.sites[p.site]?.state;
  if (crowdNow(s, st, p.hours)) return false;
  if (p.companion) return false;
  if (g.players.some((o) => o.alive && o.id !== p.id && o.site === p.site && !o.atSea)) return false;
  if (has(p, "never_isolated_wc") && s.area === "whitechapel") return false;
  if (strong(p, "s_polar") && s.area === "polar") return false;
  return true;
}
function safeHere(g: Game, p: Player) {
  if (p.atSea) return true;
  const st = g.sites[p.site]?.state;
  const s = siteOf(p.site);
  if (s.id === "L-WC1") return true;
  if (st === "sanctified") return true;
  if (p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site || (h === "agency" && s.area !== "whitechapel" && !isLondon(s.area) && s.holding)))
    return true;
  if (p.flags.includes("anchor")) return true;
  if (s.type === "ruin") return false;
  if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return true;
  const free = skillOf(p, "streetwise") >= 4 && (s.type === "rookery" || s.type === "port");
  if (s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted" && (free || p.shillings >= 1 || s.id === "L-WC1")) return true;
  return false;
}

const DIST_STD: Record<string, string> = {
  whitechapel: "The rookery alleys go quiet before midnight; even the rats keep to the walls.",
  mayfair: "Behind drawn silk curtains, candles burn all night for guests who never leave.",
  docks: "The Thames tide turns an hour early, slapping black water against the pilings.",
  city: "Gas-lamps gutter along Threadneedle Street while the counting-houses tick in the dark.",
  southwark: "Laughter drifts from the closed music hall long after the doors are bolted.",
};
const DIST_HIGH: Record<string, string> = {
  whitechapel: "A parish bell tolls thirteen times over Spitalfields, and no hand is on the rope.",
  mayfair: "Every parlour mirror in Belgravia fogs from the inside at once.",
  docks: "Fog-horns answer from ships that are not moored in the pool.",
  city: "The paving-stones around London Stone grow warm enough to melt the frost.",
  southwark: "The earth in Cross Bones shifts as if something beneath the yard turned over.",
};

function noteChron(g: Game, p: Player, choice: string) {
  if (g.flags.some((f) => f.startsWith(`chron:${g.day}|`))) return;
  g.flags.push(`chron:${g.day}|${p.site}|${choice}`);
}

function blessChalk(g: Game, p: Player): string[] {
  const rt = g.sites[p.site];
  if (!rt) return [];
  if (rt.ward || p.reagents < 1) {
    gainEv(g, p, "A", 1);
    p.xp += 1;
    return ["+1 Arcane", "+1 XP"];
  }
  p.reagents -= 1;
  badBatch(g, p);
  if (strong(p, "s_reagent_heal")) heal(p, 1, 0, g.day);
  rt.ward = true;
  markWardFlag(p);
  noteWardPlaced(g, p);
  if (has(p, "ward_sanity")) heal(p, 0, 1);
  const pr = g.pressures.find((x) => x.id === "P6" && x.site === p.site);
  if (pr) resolvePressure(g, p, pr.uid, true);
  return ["Spent 1 Reagent on the Ward."];
}

function worsenedIn(g: Game, area: string, kinds: SiteStateName[]) {
  return SITES.filter((s) => s.area === area && !s.hidden && kinds.includes(g.sites[s.id]?.state ?? "normal")).length;
}

function districtNight(g: Game) {
  for (const p of g.players) {
    if (!p.alive || p.heir || p.atSea) continue;
    const area = areaOf(p.site);
    if (!isLondon(area)) continue;
    const worsened = worsenedIn(g, area, ["tense", "blighted", "infested", "corrupted"]);
    if (g.terror < 5 && worsened < 2) continue;
    const highGate = g.terror >= 10 && worsenedIn(g, area, ["blighted", "infested"]) >= 2;
    const safe = safeHere(g, p);
    if (area === "mayfair" && safe && p.companion && !highGate) continue;
    let note = "";
    if (area === "mayfair") {
      if (p.shillings > 0) {
        loseMoney(p, 1);
        note = "−1s";
      } else {
        addStanding(g, p, "mayfair", -1, true);
        note = "−1 Standing in Mayfair & Belgravia";
      }
    } else if (area === "city") {
      if (!p.flags.includes("dist-market")) p.flags.push("dist-market");
      note = "First Market purchase tomorrow: +1s";
    } else if (area === "southwark") {
      if (!p.flags.includes("dist-walk")) p.flags.push("dist-walk");
      note = "First Walk out of Southwark tomorrow: +1 Hour";
    } else if (area === "whitechapel") {
      if (safe) {
        if (!p.flags.includes("dist-peril:whitechapel")) p.flags.push("dist-peril:whitechapel");
        note = "First Whitechapel test tomorrow: +1 Peril";
      } else {
        hurt(g, p, 0, 1);
        note = "−1 Sanity";
      }
    } else if (area === "docks") {
      if (safe) {
        if (!p.flags.includes("dist-peril:docks")) p.flags.push("dist-peril:docks");
        note = "First Docks test tomorrow: +1 Peril";
      } else {
        hurt(g, p, 1, 0);
        note = "−1 Health";
      }
    }
    if (!note) continue;
    const line = g.terror >= 10 ? DIST_HIGH[area] : DIST_STD[area];
    const text = `${line} ${note}`;
    g.nightLog.push({ title: "The world moves", text });
    log(g, text);
    if (highGate && !g.flags.includes(`dist-warn:${area}`)) g.flags.push(`dist-warn:${area}`);
  }
}

function c5Offer(siteId: string, approachId: string, outcome: "full" | "complicated" | "failure") {
  if (siteId === "L-DL1" && approachId === "A") return true;
  if (siteId === "L-DL2" && approachId === "A") return true;
  if (siteId === "N1" && approachId === "A") return true;
  if (siteId === "S1" && approachId === "A") return true;
  if (siteId === "O1" && approachId === "A") return true;
  if (siteId === "L-WC1" && approachId === "A") return true;
  if (siteId === "L-SB1" && approachId === "B" && outcome === "full") return true;
  return false;
}

function c5Cost(siteId: string) {
  if (siteId === "L-DL1" || siteId === "L-WC1") return "Cost: −1 Sanity";
  if (siteId === "L-DL2") return "Cost: +1 Taint";
  if (siteId === "N1") return "Cost: +1 Infamy";
  if (siteId === "S1" || siteId === "L-SB1") return "Cost: −1 Hour";
  if (siteId === "O1") return "Cost: −1 Health";
  return "Cost: −1 Sanity";
}

function openC5(g: Game, p: Player, approachId: string, outcome: "full" | "complicated" | "failure") {
  const approach = siteOf(p.site).approaches.find((a) => a.id === approachId);
  g.flags = g.flags.filter((f) => !f.startsWith("c5:"));
  g.flags.push(`c5:${p.site}|${approachId}|${outcome}`);
  g.modal = {
    kind: "fork",
    title: approach?.label ?? siteOf(p.site).actionName,
    text: approach?.label ?? siteOf(p.site).actionName,
    options: [
      { id: "c5-safe", label: "Play it safe", detail: "Safe", pills: ["Safe"] },
      { id: "c5-bold", label: "Press your luck", detail: c5Cost(p.site), pills: ["Bold", c5Cost(p.site)] },
    ],
  };
}

function settleC5(g: Game, bold: boolean): Game {
  const p = P(g);
  const flag = g.flags.find((f) => f.startsWith("c5:"));
  if (!flag) return g;
  const [siteId, approachId] = flag.slice("c5:".length).split("|");
  g.flags = g.flags.filter((f) => f !== flag);
  const approach = siteOf(siteId).approaches.find((a) => a.id === approachId);
  if (!approach) {
    g.modal = null;
    return endAction(g);
  }
  const notes = applyEffs(g, p, approach.full);
  if (bold) {
    if (siteId === "L-DL1" || siteId === "S1") notes.push(...applyEffs(g, p, [res({ C: 1 })]));
    else if (siteId === "L-DL2" || siteId === "L-WC1") notes.push(...applyEffs(g, p, [res({ T: 1 })]));
    else if (siteId === "N1") notes.push(...applyEffs(g, p, [res({ s: 2 })]));
    else if (siteId === "O1") notes.push(...applyEffs(g, p, [res({ xp: 1 })]));
    else if (siteId === "L-SB1") {
      const key = evOf(siteOf(siteId).type);
      gainEv(g, p, key, 1);
      notes.push(`+1 ${key === "T" ? "Testimony" : key === "F" ? "Forensic" : key === "A" ? "Arcane" : "Chart"}`);
    }
    if (siteId === "L-DL1" || siteId === "L-WC1") notes.push(...applyEffs(g, p, [res({ sanity: -1 })]));
    else if (siteId === "L-DL2") notes.push(...applyEffs(g, p, [res({ taint: 1 })]));
    else if (siteId === "N1") notes.push(...applyEffs(g, p, [{ op: "infamy", n: 1 }]));
    else if (siteId === "S1" || siteId === "L-SB1") notes.push(...applyEffs(g, p, [res({ hours: -1 })]));
    else if (siteId === "O1") notes.push(...applyEffs(g, p, [res({ health: -1 })]));
  }
  log(g, `${approach.label}: ${notes.join("; ")}`);
  g.modal = null;
  if (p.health <= 0 || p.sanity <= 0) {
    g.modal = { kind: "final" };
    return g;
  }
  return endAction(g);
}

function settleReward(g: Game, id: string): Game {
  const p = P(g);
  const flag = g.flags.find((f) => f.startsWith("reward-comm:"));
  const cid = flag?.slice("reward-comm:".length);
  const c = cid ? COMMISSION_BY_ID[cid] : undefined;
  if (!c) return g;
  g.flags = g.flags.filter((f) => f !== flag);
  let reward = "";
  if (id === "reward-deeds") {
    const extra = g.season === "dissolution" ? 1 : 0;
    const n = (isLondon(areaOf(p.site)) ? 4 : 6) + extra;
    reward = addDeeds(g, p, n, "Take the deeds");
    g.notice = extra ? `${c.name}: Take the deeds, +${n} Deeds (+1 Parliament Dissolution).` : `${c.name}: Take the deeds, +${n} Deeds.`;
  } else if (id === "reward-favour") {
    addStanding(g, p, areaOf(p.site), 2, true);
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const before = box[p.id] ?? 0;
    if (before > 0) box[p.id] = before - 1;
    p.shillings += 2;
    reward = "Take their favour (+2 Standing, +2s)";
    g.notice = `${c.name}: Take their favour, +2 Standing, +2s.`;
  } else {
    const relicId = drawRelic(g, p);
    reward = addDeeds(g, p, 1, "Claim the relic");
    const relicName = relicId ? RELICS.find((r) => r.id === relicId)?.name : "";
    g.notice = relicName ? `${c.name}: Claim the relic, ${relicName}, +1 Deeds.` : `${c.name}: Claim the relic, +1 Deeds.`;
  }
  log(g, `Delivered: ${c.name}. ${reward}`);
  journal(g, p, `Delivered: ${c.name}.`);
  g.modal = null;
  syncDeedMilestones(g);
  if (cid === "C21" && offerFinalStand(g)) return g;
  return endAction(g);
}
/** Free bed earned by Streetwise 4 at a Port or Rookery, and not by any earlier free roof. */
function streetwiseLodge(g: Game, p: Player): boolean {
  if (p.atSea || p.flags.includes("anchor")) return false;
  const s = siteOf(p.site);
  const st = g.sites[p.site]?.state;
  if (st === "sanctified") return false;
  if (p.holdings.length && p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site)) return false;
  if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return false;
  if (s.id === "L-WC1") return false;
  return skillOf(p, "streetwise") >= 4 && (s.type === "rookery" || s.type === "port");
}
function payLodging(g: Game, p: Player): number {
  const s = siteOf(p.site);
  const st = g.sites[p.site]?.state;
  if (p.atSea || st === "sanctified" || p.flags.includes("anchor")) return 0;
  if (p.holdings.length && p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site)) return 0;
  if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return 0;
  if (s.id === "L-WC1") return 0;
  if (p.traits.includes("ag-bolthole") && isLondon(s.area) && (s.type === "rookery" || s.type === "port") && !p.flags.includes(`ag-bolthole:${g.act}`)) {
    p.flags.push(`ag-bolthole:${g.act}`);
    return 0;
  }
  if (streetwiseLodge(g, p)) return 0;
  if (s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted") {
    let due = 1;
    if (p.traits.includes("sm-wharf") && areaOf(p.site) === "docks") due = 0;
    if (hasTrait(p, "hs-smell") && areaOf(p.site) === "mayfair") due += 1;
    if (hasTrait(p, "br-templedues") && (areaOf(p.site) === "city" || areaOf(p.site) === "mayfair")) due += 1;
    if (hasTrait(p, "kp-keyring") && s.type === "society") due += 1;
    if (due) loseMoney(p, due);
    return due;
  }
  return 0;
}

export function professionXp(prof: Profession) {
  const net = STATS.reduce((n, k) => n + prof.stats[k] - 5, 0);
  const sk = Object.values(prof.skills).reduce((a, b) => a + (b ?? 0), 0);
  const inc = prof.income === 4 ? 2 : prof.income === 2 ? -2 : 0;
  const raw = Math.max(0, (13 - (2 * net + sk + inc)) * 2);
  if (raw === 0) return 2;
  return raw;
}

export type DreadBand = "low" | "mid" | "high";

export function dreadBand(terror: number): DreadBand {
  if (terror >= 8) return "high";
  if (terror >= 4) return "mid";
  return "low";
}

/** Morning Chronicle mood. Dry, then uneasy, then quiet dread. */
export function chronicleMood(terror: number): string {
  const band = dreadBand(terror);
  if (band === "high") return "The light fails. London does not speak. It only closes in.";
  if (band === "mid") return "The lamps hesitate. The paper is damp. Do not linger.";
  return "The streets are observed in the ordinary way. The ink is dry, and the lamps burn steady.";
}

/** Dusk transition. Not a telegram heading. */
export function duskFrame(terror: number): string {
  const band = dreadBand(terror);
  if (band === "high") return "Dusk. One lamp left. The city is quiet, and very close.";
  if (band === "mid") return "Dusk comes too fast. The lamps waver. Keep moving.";
  return "Dusk settles in the ordinary way. The lamps are lit, and the city keeps its distance.";
}

/** Street flavor, keeping the district's own sentence and adding the terror tone. */
export function streetFrame(base: string, terror: number): string {
  const band = dreadBand(terror);
  const tail =
    band === "high"
      ? "The street has gone quiet. It is closing in."
      : band === "mid"
        ? "The street will not hold still."
        : "The note is dry. The street keeps its usual face.";
  return base ? `${base} ${tail}` : tail;
}

const HEARTS = ["H1", "H2", "H3", "H4"] as const;
const GLOBALS = ["G1", "G2", "G3", "G4"] as const;

function pickScenario(seed: number, ids: readonly string[], avoid?: string) {
  const pool = avoid ? ids.filter((id) => id !== avoid) : [...ids];
  const use = pool.length ? pool : [...ids];
  return pick(seed, use);
}

/** Random Heart, Doom Abroad, or both. Skips the last played id when another remains. */
export function rollScenarios(seed: number, heart: string, global: string, last?: { heartId?: string; globalId?: string }) {
  let s = seed || 1;
  let heartId = heart;
  let globalId = global;
  if (heart === "random") {
    const rolled = pickScenario(s, HEARTS, last?.heartId);
    s = rolled.seed;
    heartId = rolled.item;
  }
  if (global === "random") {
    const rolled = pickScenario(s, GLOBALS, last?.globalId);
    s = rolled.seed;
    globalId = rolled.item;
  }
  return { seed: s, heartId, globalId };
}

/** Dawn 1 and THE WORLD. Names the scenarios. Adds no penalty. */
export function worldLine(g: Game): string {
  const heart = IMP_BY_ID[g.heartId];
  const abroad = IMP_BY_ID[g.globalId];
  const h = heart ? `${heart.name}. ${heart.epithet}` : "A heart in London.";
  const a = abroad ? `${abroad.name}. ${abroad.epithet}` : "A doom abroad.";
  return `THE WORLD. ${h} ${a}`;
}

export function newGame(playerCount: 1 | 2 | 3 | 4, heartId: string, globalId: string, seed: number): Game {
  const g = fresh(seed);
  g.playerCount = playerCount;
  g.heartId = heartId;
  g.globalId = globalId;
  drawBlocTension(g);
  return beginCreation(g);
}

export function fresh(seed = (Date.now() ^ 0x9e3779b9) >>> 0): Game {
  return {
    version: 1,
    displayVersion: "1.419",
    seed: seed || 1,
    screen: "setup",
    playerCount: 1,
    heartId: "H1",
    globalId: "G1",
    createIndex: 0,
    draft: null,
    day: 1,
    act: 1,
    phase: "dawn",
    terror: 0,
    firstPlayer: 0,
    active: 0,
    weather: { id: "fog", daysLeft: 3 },
    sites: {},
    hidden: {},
    moods: {},
    standing: {},
    infamy: {},
    imperatives: [],
    pressures: [],
    antagonists: [],
    decks: {},
    discards: {},
    omen: [],
    omenDiscard: [],
    rows: { market: [], commissions: [], companions: [] },
    commissionDeck: [],
    itemDeck: [],
    relicDeck: [],
    contactDeck: 8,
    players: [],
    log: [],
    notice: null,
    shownTerror: 0,
    shownClocks: {},
    modal: null,
    pending: null,
    nightQ: [],
    nightLog: [],
    breathing: false,
    quietStreak: 0,
    seenToday: {},
    docksBend: false,
    cityIgnore: false,
    breachLock: false,
    breached: [],
    holdingSites: {},
    seenCards: [],
    result: null,
    flags: [],
  };
}

export function patch(g: Game, partial: Partial<Game>): Game {
  return { ...clone(g), ...partial };
}

const CALLING_PASTS: Record<string, string[]> = {
  scholar: ["disgraced", "missionary"],
  inspector: ["in-clerk", "in-sergeant", "chainman", "sv-disgraced"],
  surgeon: ["hs-dresser", "hs-pump", "widowed", "missionary"],
  vicar: ["missionary", "widowed"],
  occultist: ["mesmer", "disgraced"],
  urchin: ["ur-mudlark", "ur-runaway", "ur-foundling", "ur-scholar"],
  reporter: ["disgraced", "peer"],
  officer: ["of-quarter", "of-topo", "of-widowed", "sv-disgraced"],
  medium: ["mesmer", "widowed"],
  antiquarian: ["peer", "missionary"],
  apothecary: ["ap-porter", "ap-hedge", "missionary", "ur-foundling"],
  agent: ["ag-runner", "ag-lloyd", "ur-foundling", "ag-mesmer"],
  keeper: ["kp-hanwell", "kp-clerk", "of-widowed", "sv-disgraced"],
  smuggler: ["sg-wherry", "sg-tally", "missionary", "ur-scholar"],
  darling: ["dl-banker", "dl-aunt", "dl-mission", "gamekeeper"],
  novelist: ["widowed", "mesmer"],
  barrister: ["peer", "disgraced"],
  siren: ["peer", "rookery"],
  strongman: ["sm-lighter", "sm-prize", "sm-orphan", "chainman"],
  captain: ["cp-prize", "cp-mate", "widowed", "peer"],
  aristocrat: ["peer", "widowed"],
};

function blankDraft(g: Game): Draft {
  let seed = g.seed;
  const backs = shuffle(seed, BACKSTORIES.map((b) => b.id));
  seed = backs.seed;
  const boons = TRAITS.filter((t) => t.kind === "boon" && !t.calling).map((t) => t.id);
  const banes = TRAITS.filter((t) => t.kind !== "boon" && !t.calling).map((t) => t.id);
  const b1 = pick(seed, boons);
  seed = b1.seed;
  const b2 = pick(seed, banes);
  seed = b2.seed;
  const rest = TRAITS.map((t) => t.id).filter((id) => !TRAITS.find((t) => t.id === id)?.calling && id !== b1.item && id !== b2.item);
  const b3 = pick(seed, rest);
  seed = b3.seed;
  g.seed = seed;
  const prof = PROFESSIONS[0]!;
  const dealt = [b1.item, b2.item, b3.item];
  return {
    step: "calling",
    name: "",
    professionId: null,
    portraitVariant: 1,
    backOptions: [backs.arr[0]!, backs.arr[1]!],
    backId: null,
    traitOptions: dealt,
    dealt,
    traitIds: [],
    added: {},
    xp: professionXp(prof),
    xpSpent: 0,
  };
}

export function beginCreation(g0: Game): Game {
  const g = clone(g0);
  g.screen = "create";
  g.createIndex = 0;
  g.draft = blankDraft(g);
  g.draft.xp = 0;
  return g;
}

export function draftName(g0: Game, name: string): Game {
  const g = clone(g0);
  if (g.draft) g.draft.name = name.slice(0, 32);
  return g;
}
/** The Past choices and trait list a new investigator of this calling is offered. */
function applyCallingSheet(d: Draft, id: string) {
  const pasts = CALLING_PASTS[id] ?? ["widowed", "veteran"];
  d.backOptions = [...pasts];
  if (d.backId && !pasts.includes(d.backId)) d.backId = null;
  if (isCabinet(id)) {
    d.traitOptions = TRAITS.filter((t) => t.calling === id).map((t) => t.id);
    d.traitIds = d.traitIds.filter((t) => d.traitOptions.includes(t) && canTakeTrait(id, d.traitIds.filter((x) => x !== t), t));
    if (!d.traitIds.length) {
      const picks: Record<string, string[]> = {
        novelist: ["nv-galley", "nv-inkstained"],
        barrister: ["br-brief", "br-paperwork"],
        siren: ["sr-stage", "sr-limelight"],
        aristocrat: ["ar-signet", "ar-name"],
      };
      const next = picks[id];
      if (next) d.traitIds = next.filter((t) => d.traitOptions.includes(t));
    }
  } else {
    const dealt = (d.dealt ?? d.traitOptions).filter((t) => !TRAITS.find((x) => x.id === t)?.calling);
    d.traitOptions = dealt;
    d.traitIds = d.traitIds.filter((t) => dealt.includes(t));
  }
}

/** Deeds the successor actually receives. A loss is carried as none. */
export function deedPhrase(vp: number): string {
  const n = Math.max(0, vp);
  if (n <= 0) return "no deeds";
  if (n === 1) return "1 deed";
  return `${n} deeds`;
}

export function shillingPhrase(n: number): string {
  if (n <= 0) return "no shillings";
  if (n === 1) return "1 shilling";
  return `${n} shillings`;
}

export function vaultPhrase(banked: number): string {
  if (banked <= 0) return "";
  if (banked === 1) return ", and 1 shilling in the vault";
  return `, and ${banked} shillings in the vault`;
}

/** Purse the successor inherits, including vault money. Never the calling's starting purse. */
export function inheritedPurse(fallen: { shillings: number; banked: number }): string {
  return `${shillingPhrase(fallen.shillings)}${vaultPhrase(fallen.banked)}`;
}

export function inheritLine(fallen: { vp: number; shillings: number; banked: number }): string {
  return `You inherit ${deedPhrase(fallen.vp)} and ${inheritedPurse(fallen)}.`;
}

/** A successor is owed when a fallen investigator is marked heir and is not alive. */
export function successorOwed(g: Game): Player | undefined {
  return g.players.find((p) => p.heir && !p.alive);
}

/** The two callings offered for this successor, in shown order. Missing, doubled, or malformed offers are ignored. */
export function heirOffers(g: { flags?: string[] } | null | undefined): [string, string] | null {
  if (!g?.flags?.includes("heir")) return null;
  const hits = g.flags.filter((f) => f.startsWith("heir-offer:"));
  if (hits.length !== 1) return null;
  const parts = hits[0]!.slice("heir-offer:".length).split(":");
  if (parts.length !== 2) return null;
  const [a, b] = parts;
  if (!a || !b || a === b || !PROF_BY_ID[a] || !PROF_BY_ID[b]) return null;
  return [a, b];
}

export function normalizeDraftStep(d: Draft): "calling" | "past" | "temper" | "train" | "confirm" {
  if (d.step === "name") return d.professionId ? "past" : "calling";
  return d.step;
}

export function draftProf(g0: Game, id: string): Game {
  const offers = heirOffers(g0);
  if (offers && (!id || !offers.includes(id))) return g0;
  const g = clone(g0);
  const d = g.draft;
  if (!d) return g;
  if (!id) {
    const sample = d.professionId ? PROF_BY_ID[d.professionId]?.sample ?? "" : "";
    if (!d.name.trim() || d.name.trim() === sample) d.name = "";
    d.professionId = null;
    d.portraitVariant = 1;
    d.backId = null;
    d.hint = undefined;
    return g;
  }
  if (g.players.some((p) => p.professionId === id)) return g;
  const prevSample = d.professionId ? PROF_BY_ID[d.professionId]?.sample ?? "" : "";
  const switching = d.professionId !== id;
  d.professionId = id;
  d.portraitVariant = switching ? 1 : normalizePortraitVariant(id, d.portraitVariant);
  d.hint = undefined;
  const prof = PROF_BY_ID[id]!;
  applyCallingSheet(d, id);
  const kept = d.name.trim();
  if (!kept || isKnownDefaultName(kept) || kept === prevSample) d.name = portraitDefaultName(id, d.portraitVariant);
  if (switching) {
    d.added = {};
    d.xpSpent = 0;
    d.xp = professionXp(prof);
    d.traitIds = d.traitIds.filter((t) => d.traitOptions.includes(t));
    return g;
  }
  const spent = Object.entries(d.added).reduce((n, [k, v]) => {
    const base = prof.skills[k as SkillId] ?? 0;
    let cost = 0;
    for (let i = 1; i <= (v ?? 0); i++) cost += base + i;
    return n + cost;
  }, 0);
  d.xp = professionXp(prof);
  d.xpSpent = Math.min(spent, d.xp);
  if (d.xpSpent > d.xp) d.added = {};
  return g;
}
export function draftPortrait(g0: Game, variant: 1 | 2 | 3): Game {
  const g = clone(g0);
  if (!g.draft) return g;
  g.draft.portraitVariant = normalizePortraitVariant(g.draft.professionId, variant);
  const kept = g.draft.name.trim();
  if (!kept || isKnownDefaultName(kept)) g.draft.name = portraitDefaultName(g.draft.professionId, g.draft.portraitVariant);
  return g;
}
export function draftBack(g0: Game, id: string): Game {
  const g = clone(g0);
  if (g.draft) g.draft.backId = id;
  return g;
}
export function draftTrait(g0: Game, id: string): Game {
  const g = clone(g0);
  const d = g.draft;
  if (!d) return g;
  if (!canTakeTrait(d.professionId, d.traitIds, id)) {
    const hint = traitHint(d.professionId, d.traitIds, id);
    d.hint = hint || undefined;
    return g;
  }
  d.hint = undefined;
  if (d.traitIds.includes(id)) d.traitIds = d.traitIds.filter((t) => t !== id);
  else d.traitIds = [...d.traitIds, id];
  return g;
}
export function draftStep(g0: Game, step: Draft["step"]): Game {
  const g = clone(g0);
  if (!g.draft) return g;
  const next = step === "name" ? normalizeDraftStep({ ...g.draft, step }) : step;
  if (!g.draft.professionId && next !== "calling") {
    g.draft.step = "calling";
    return g;
  }
  if (!g.draft.backId && (next === "temper" || next === "train" || next === "confirm")) {
    g.draft.step = g.draft.professionId ? "past" : "calling";
    return g;
  }
  if (g.draft.step !== next) g.draft.hint = undefined;
  g.draft.step = next;
  return g;
}
export function draftClearTrain(g0: Game): Game {
  const g = clone(g0);
  if (!g.draft) return g;
  g.draft.added = {};
  g.draft.xpSpent = 0;
  return g;
}

/** Calling level, plus and minus the Past, plus training bought on this draft. */
export function draftBuiltSkill(professionId: string | null | undefined, backId: string | null | undefined, added: Partial<Record<SkillId, number>> | undefined, id: SkillId): number {
  const prof = professionId ? PROF_BY_ID[professionId] : undefined;
  const back = BACKSTORIES.find((b) => b.id === backId);
  let n = (prof?.skills[id] ?? 0) + (added?.[id] ?? 0);
  if (back?.skill?.id === id) n += back.skill.n;
  for (const s of back?.skills ?? []) if (s.id === id) n += s.n;
  return Math.max(0, n);
}

export function draftAddSkill(g0: Game, id: SkillId): Game {
  const g = clone(g0);
  const d = g.draft;
  if (!d?.professionId) return g;
  const granted = BACKSTORIES.find((b) => b.id === d.backId)?.skill?.id;
  if (id === granted) return g;
  const level = draftBuiltSkill(d.professionId, d.backId, d.added, id);
  if (level >= 10) return g;
  const offer = trainOffer(d.professionId, d.traitIds, id, level);
  if (d.xpSpent + offer.cost > d.xp) return g;
  d.added[id] = (d.added[id] ?? 0) + 1;
  d.xpSpent += offer.cost;
  return g;
}

function emptyUsed(): Player["used"] {
  return { site: false, siteIds: [], decline: false, reroll: false, substitute: false, primary: false, confidence: false, rite: false, occultClue: false, soak: false, dose: false, healTax: false, sureArcane: false };
}
function isSureArcane(siteId: string, approachId: string) {
  return approachId === "A" && (siteId === "L-TC2" || siteId === "L-TC4");
}
const SURE_ARCANE = "You've already found your sure Arcane today.";
function loanBlock(g: Game) {
  const owed = P(g).loan;
  return `One loan at a time. Repay the ${owed}s first.`;
}
function siteUsedToday(p: Player): boolean {
  const ids = p.used.siteIds ?? (p.used.site ? [p.site] : []);
  return ids.includes(p.site);
}
function markSiteUsed(p: Player) {
  const ids = p.used.siteIds ?? [];
  if (!ids.includes(p.site)) ids.push(p.site);
  p.used.siteIds = ids;
  p.used.site = false;
}

function makePlayer(g: Game, d: Draft, index: number): Player {
  const prof = PROF_BY_ID[d.professionId!]!;
  const back = BACKSTORIES.find((b) => b.id === d.backId)!;
  const stats: Player["stats"] = { ...prof.stats };
  for (const k of STATS) stats[k] = clamp(stats[k] + (back.mods[k] ?? 0), 1, 10);
  const skills: Player["skills"] = { ...prof.skills };
  for (const [k, v] of Object.entries(d.added)) skills[k as SkillId] = (skills[k as SkillId] ?? 0) + (v ?? 0);
  const skillPen: Partial<Record<SkillId, number>> = {};
  const shift = (id: SkillId, n: number) => {
    const next = (skills[id] ?? 0) + n;
    if (next > 0) skills[id] = Math.min(10, next);
    else delete skills[id];
    if (next < 0) skillPen[id] = (skillPen[id] ?? 0) + -next;
  };
  if (back.skill) shift(back.skill.id, back.skill.n);
  for (const s of back.skills ?? []) shift(s.id, s.n);
  let maxHealth = clamp(6 + stats.STR, 1, 15);
  let maxSanity = clamp(6 + stats.WIL + (back.sanityMax ?? 0), 1, 15);
  if (d.traitIds.includes("older")) maxHealth = Math.max(1, maxHealth - 1);
  const items: Player["items"] = [];
  if (back.item) {
    const def = ITEMS.find((i) => i.id === back.item);
    if (def) items.push({ id: def.id, uses: def.uses });
  }
  if (prof.id === "surgeon" && !items.some((i) => i.id === "kit")) {
    const kit = ITEMS.find((i) => i.id === "kit");
    if (kit) items.push({ id: kit.id, uses: kit.uses });
  }
  if (prof.id === "inspector" && !items.some((i) => i.id === "pass")) {
    const pass = ITEMS.find((i) => i.id === "pass");
    if (pass) items.push({ id: pass.id, uses: pass.uses });
  }
  if ((prof.id === "darling" || prof.id === "barrister") && !items.some((i) => i.id === "letter")) {
    const letter = ITEMS.find((i) => i.id === "letter");
    if (letter) items.push({ id: letter.id, uses: letter.uses });
  }
  if (prof.id === "barrister" && back.id === "peer" && !items.some((i) => i.id === "pass")) {
    const pass = ITEMS.find((i) => i.id === "pass");
    if (pass) items.push({ id: pass.id, uses: pass.uses });
  }
  if ((prof.id === "apothecary" || prof.id === "novelist") && !items.some((i) => i.id === "laudanum")) {
    const vial = ITEMS.find((i) => i.id === "laudanum");
    if (vial) items.push({ id: vial.id, uses: vial.uses });
  }
  if (prof.id === "captain" && !items.some((i) => i.id === "compass")) {
    const compass = ITEMS.find((i) => i.id === "compass");
    if (compass) items.push({ id: compass.id, uses: compass.uses });
  }
  if (prof.id === "smuggler" && !items.some((i) => i.id === "brandy")) {
    const brandy = ITEMS.find((i) => i.id === "brandy");
    if (brandy) items.push({ id: brandy.id, uses: brandy.uses });
  }
  if ((prof.id === "medium" || prof.id === "siren") && !items.some((i) => i.id === "salts")) {
    const salts = ITEMS.find((i) => i.id === "salts");
    if (salts) items.push({ id: salts.id, uses: salts.uses });
  }
  if (prof.id === "vicar" && !items.some((i) => i.id === "holy")) {
    const water = ITEMS.find((i) => i.id === "holy");
    if (water) items.push({ id: water.id, uses: water.uses });
  }
  if ((prof.id === "reporter" || prof.id === "antiquarian") && !items.some((i) => i.id === "lantern")) {
    const lantern = ITEMS.find((i) => i.id === "lantern");
    if (lantern) items.push({ id: lantern.id, uses: lantern.uses });
  }
  if (prof.id === "aristocrat" && !items.some((i) => i.id === "cane")) {
    const cane = ITEMS.find((i) => i.id === "cane");
    if (cane) items.push({ id: cane.id, uses: cane.uses });
  }
  if (prof.id === "occultist" && !items.some((i) => i.id === "chalk")) {
    const chalk = ITEMS.find((i) => i.id === "chalk");
    if (chalk) items.push({ id: chalk.id, uses: chalk.uses });
  }
  const made: Player = {
    id: `p${index + 1}`,
    name: d.name.trim() || prof.sample,
    professionId: prof.id,
    portraitVariant: normalizePortraitVariant(d.professionId, d.portraitVariant),
    site: prof.start,
    stats,
    skills,
    health: maxHealth,
    maxHealth,
    sanity: maxSanity,
    maxSanity,
    hours: 0,
    xp: d.xp - d.xpSpent,
    taint: 0,
    shillings: prof.purse + (back.purse ?? 0),
    banked: 0,
    loan: 0,
    vp: 0,
    personalVp: 0,
    evidence: { T: back.clue === "T" ? 1 : 0, F: back.clue === "F" ? 1 : 0, A: (back.clue === "A" ? 1 : 0) + (prof.id === "scholar" ? 1 : 0), C: back.clue === "C" ? 1 : 0 },
    reagents: prof.id === "apothecary" || prof.id === "occultist" ? 2 : 0,
    items,
    relics: [],
    holdings: [],
    contacts: 0,
    companion: null,
    traits: d.traitIds.slice(),
    pastId: d.backId ?? undefined,
    ...(Object.keys(skillPen).length ? { skillPen } : {}),
    revealed: false,
    personalStage: 0,
    commissions: [],
    perks: [],
    passed: false,
    alive: true,
    heir: false,
    lastTest: null,
    used: emptyUsed(),
    visited: [prof.start],
    portRegions: [],
    chartRegions: [],
    necroT: [],
    societyCities: [],
    londonBanished: 0,
    flags: [],
    journal: [],
    atSea: false,
  };
  journal(g, made, `${back.name}. ${pastEffect(back)}.`);
  applyV1404StartTraits(g, made);
  return made;
}

export function finishDraft(g0: Game): Game {
  const g = clone(g0);
  const d = g.draft as (Draft & { traits?: string[]; pastId?: string | null }) | null;
  if (d) {
    if (Array.isArray(d.traits) && d.traits.length) d.traitIds = [...d.traits];
    if (d.pastId) d.backId = d.pastId;
  }
  return confirmInvestigator(g);
}

export function confirmInvestigator(g0: Game): Game {
  const g = clone(g0);
  const heir = g.flags.includes("heir");
  if (!heir && g.players.length >= g.playerCount && g.players.length > 0) {
    if (Object.keys(g.sites).length === 0) return boot(g);
    g.screen = "play";
    g.draft = null;
    if (!g.modal && g.phase === "dawn") stampDawn(g, ["The lamp is lit. The day can begin."]);
    return g;
  }
  const d = g.draft;
  if (!d?.professionId || !d.backId) return g;
  if (isCabinet(d.professionId)) {
    if (!cabinetReady(d.professionId, d.traitIds)) return g;
  } else {
    if (d.traitIds.length !== 2) return g;
    const boon = d.traitIds.some((id) => TRAITS.find((t) => t.id === id)?.kind === "boon");
    const shade = d.traitIds.some((id) => TRAITS.find((t) => t.id === id)?.kind !== "boon");
    if (!boon || !shade) return g;
  }
  if (g.flags.includes("heir") && g.players.some((pl) => pl.heir && !pl.alive)) return finishHeir(g, d);
  g.flags = g.flags.filter((f) => f !== "heir");
  g.players.push(makePlayer(g, d, g.players.length));
  if (g.players.length < g.playerCount) {
    g.createIndex = g.players.length;
    g.draft = blankDraft(g);
    g.draft.step = "calling";
    return g;
  }
  return boot(g);
}

const CORDON_DAWN = "The Fever Cordon. By order of the Board of Health, the river police have closed Docks & Limehouse until the fever passes. No one is to cross the cordon on foot without good cause.";
const BANKS_DAWN = "A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?";
const FROST_DAWN = "The Great Frost holds the river: walking across the Thames between Southwark and the north bank costs 1 extra Hour (a hansom cab gets through). Clear & Cold lingers 1 extra day, and your first Mudlarking success at the Thames Foreshore yields 1 extra Reagent.";
const GAS_DAWN = "The Gasworks Strike dims London early: the Lamplighter's Call sounds at 3 Hours left (first to pass takes 2s), and after Dusk Stealth and Perception tests in Whitechapel or Southwark take +1 Peril unless you carry a lamp.";
const SPRING_LINE = "Spring, 1856. The fog is already practicing.";
const CORDON_LINE = "April, 1856. The Fever Cordon is in force. The river police have closed Docks & Limehouse until the fever passes.";
const BANKS_LINE = "March, 1856. A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened.";
const FROST_LINE = "February, 1856. The Great Frost of Candlemas. Ice-floes grind against London Bridge, and the river-mist freezes on every coat-collar.";
const GAS_LINE = "November, 1856. The Gasworks Strike. Stokers along the Lea and Bankside have banked the retorts; half the street-lamps burn no brighter than a match.";
const CHOLERA_LINE = "Season: The Cholera Fog. Broad Street pumps are chained; Rest at Rookery or Port sites restores 1 fewer Health, while Medicine tests at Institutions gain +1.";
const COMET_LINE = "Season: The Comet of '56. A pale tail hangs over Greenwich; Occult and Ritual tests gain +1, but every Night Roll d20 suffers −1.";
const CHOLERA_OPEN = "August, 1856. The Cholera Fog. Broad Street pumps are chained, and the parish water tastes of lime and fear.";
const COMET_OPEN = "June, 1856. The Comet of '56. A pale tail hangs over Greenwich, and the night sky will not stay quiet.";
const FREEZE_LINE = "Season: The Thames Freeze. Icebound ferries add +1 Hour to River legs, but frozen crossings open a 1h, 0s foot crossing between Thames Foreshore and Southwark or Docks & Limehouse. Cold Clarity grants +1 on your first Investigation test each Day.";
const DISSOLUTION_LINE = "Season: The Parliament Dissolution. Society and Institution sites begin the run Tense (+1 Peril on Hostile cards there). In return, election patronage pays +2s whenever you gain Standing in Mayfair or The City, and choosing the Deeds reward on a completed Commission pays +1 extra Deeds.";
const FREEZE_OPEN = "January, 1856. The Thames Freeze. The river has locked from London Bridge to Wapping, and the pack-ice makes every ferry crawl.";
const DISSOLUTION_OPEN = "May, 1856. The Parliament Dissolution. Writs are out across Westminster, and every parlour is taut as wire.";
const EQUINOX_OPEN = "September, 1856. The Equinox Gale drives the Thames tide over the stairs at Wapping, and every chimney-pot in Southwark rattles like bone.";
const NINEBELLS_OPEN = "October, 1856. The Fog of Nine Bells. Nine parish belfries struck together at dusk though no ringer held a rope, and the mist has not lifted since.";
const OPENING_LINES = [SPRING_LINE, CORDON_LINE, BANKS_LINE, FROST_LINE, GAS_LINE, CHOLERA_OPEN, COMET_OPEN, FREEZE_OPEN, DISSOLUTION_OPEN, EQUINOX_OPEN, NINEBELLS_OPEN];

function openingLine(g: Game) {
  if (g.season === "cordon") return CORDON_LINE;
  if (g.season === "banks") return BANKS_LINE;
  if (g.season === "frost") return FROST_LINE;
  if (g.season === "gas") return GAS_LINE;
  if (g.season === "cholera") return CHOLERA_OPEN;
  if (g.season === "comet") return COMET_OPEN;
  if (g.season === "freeze") return FREEZE_OPEN;
  if (g.season === "dissolution") return DISSOLUTION_OPEN;
  if (g.season === "equinox") return EQUINOX_OPEN;
  if (g.season === "ninebells") return NINEBELLS_OPEN;
  return SPRING_LINE;
}
function syncOpeningLine(g: Game) {
  const next = openingLine(g);
  for (const entry of g.log) {
    if (entry.day === 1 && OPENING_LINES.includes(entry.text)) entry.text = next;
  }
}

export type FightStance = "press" | "hold" | "give-ground";

const FIGHT_TELLS: Record<string, [string, string]> = {
  chuckling: [
    "It scrapes wet fingernails along the brick arch and giggles from two shadows at once — a lunge is coming.",
    "Its jaw hangs too wide for a throat; it is coiling to pounce the instant your lantern dips.",
  ],
  wraith: [
    "Gaslight gutters blue across its jaw; the fog thickens around your boots to deaden your step.",
    "A cold draught pulls straight at your coat-buttons — it means to pass right through your chest.",
  ],
  cultists: [
    "Two hooded men flank toward the alley mouth while a third raises a curved dock-knife.",
    "They mutter in unison and tighten their circle, watching your free hand for iron or pistol.",
  ],
  mourners: [
    "Black crape veils lift in windless air; three pale heads tilt together toward your pulse.",
    "A dry weeping rises behind your collar — they are crowding close enough to steal your breath.",
  ],
  herald: [
    "Brine drips from its rusted crown as it raises a barnacled staff; the cobbles groan beneath its tide.",
    "Its drowned eyes fix on yours and the air turns salt-heavy — a crushing sweep is building.",
  ],
  sailors: [
    "Rime-crusted hands level boarding-hooks in dead silence, marching in lockstep out of the mist.",
    "Frost blooms along their oilskins as they lower their shoulders for a disciplined shipboard charge.",
  ],
};

export function fightTellFor(manifestId: string, round = 1): string {
  const pair = FIGHT_TELLS[manifestId];
  if (!pair) {
    return "The horror shifts its weight in the gaslight, measuring the distance between you and the nearest doorway.";
  }
  return pair[Math.abs(round) % 2 === 0 ? 1 : 0]!;
}

export const BLOC_TENSIONS: readonly Omit<BlocTensionState, "active">[] = [
  {
    id: "mayfair-whitechapel",
    a: "mayfair",
    b: "whitechapel",
    label: "Mayfair Parlours vs Whitechapel Parishes",
    rumour: "Belgravia drawing-rooms have barred East End relief wagons at Temple Bar.",
  },
  {
    id: "city-docks",
    a: "city",
    b: "docks",
    label: "The City Guilds vs Docks & Limehouse",
    rumour: "Exchange underwriters are refusing bills of lading signed below Wapping.",
  },
  {
    id: "southwark-mayfair",
    a: "southwark",
    b: "mayfair",
    label: "Southwark Ranks vs Mayfair Society",
    rumour: "Borough magistrates and Belgravia clubs are trading sealed writs behind closed doors.",
  },
  {
    id: "whitechapel-docks",
    a: "whitechapel",
    b: "docks",
    label: "Whitechapel Watch vs Limehouse Quays",
    rumour: "Parish constables and Thames watermen have ceased sharing watch-lanterns along the Pool.",
  },
];

function drawBlocTension(g: Game) {
  const rolled = pick(g.seed || 1, BLOC_TENSIONS);
  g.seed = rolled.seed;
  g.blocTension = { ...rolled.item, active: true };
}

export function blocTensionPaperLine(g: Game): string | null {
  const bt = g.blocTension;
  if (!bt?.active) return null;
  const heartName = IMP_BY_ID[g.heartId]?.name ?? "London's unrest";
  const globalName = IMP_BY_ID[g.globalId]?.name ?? "trouble abroad";
  return `BLOC TENSION — ${bt.label}: ${bt.rumour} (Whispers link ${heartName} with ${globalName}; gaining Standing in ${AREA_NAME[bt.a] ?? bt.a} cools ${AREA_NAME[bt.b] ?? bt.b} by 1 Standing, and vice versa.)`;
}

export function debugCycleBlocTension(g0: Game): Game {
  const g = clone(g0);
  const idx = BLOC_TENSIONS.findIndex((x) => x.id === g.blocTension?.id);
  const next = BLOC_TENSIONS[(idx + 1) % BLOC_TENSIONS.length]!;
  g.blocTension = { ...next, active: true };
  log(g, `Debug: Bloc Tension set to ${next.label}.`);
  return g;
}

export function seasonCard(season: Game["season"]) {
  if (season === "cordon") {
    return {
      name: "Season: The Fever Cordon",
      month: "April 1856",
      rule: "The river is under quarantine. Walking into Docks & Limehouse costs 1 extra Hour (still only 1 in fog or rain). A hansom cab gets through. The Limehouse Opium Den starts Abandoned, so its doors are shut.",
      dawn: CORDON_DAWN,
      stamp: "The Fever Cordon",
      state: "Abandoned",
      stateRule: "Abandoned: the doors are shut. No crowd gathers here.",
    };
  }
  if (season === "banks") {
    return {
      name: "Season: A Run on the Banks",
      month: "March 1856",
      rule: "The City is Fearful. The Bank will lend you 9s, which you repay as 12s. A loan left unpaid costs 6 Deeds.",
      dawn: BANKS_DAWN,
      stamp: "A Run on the Banks",
      state: "Fearful",
      stateRule: "Fearful: +2 Peril on Charm tests. Investigate draws 2, keeps 1.",
    };
  }
  if (season === "frost") {
    return {
      name: "Season: The Great Frost of Candlemas",
      month: "February 1856",
      rule: "Walking across the Thames (Southwark ↔ north bank) costs 1 extra Hour; a hansom cab passes normally. Clear & Cold lasts 1 extra day. First Mudlarking success at The Thames Foreshore grants +1 Reagent.",
      dawn: FROST_DAWN,
      stamp: "The Great Frost",
      state: "Frozen",
      stateRule: "Frozen Thames: +1 Hour on foot across the river. Hansom cabs unaffected.",
    };
  }
  if (season === "gas") {
    return {
      name: "Season: The Gasworks Strike",
      month: "November 1856",
      rule: "Lamplighter's Call arrives at 3 Hours left, and the first to pass takes 2s instead of 1s. After Dusk, Stealth and Perception tests in Whitechapel or Southwark take +1 Peril unless you carry a lantern/lamp.",
      dawn: GAS_DAWN,
      stamp: "The Gasworks Strike",
      state: "Dimmed",
      stateRule: "Dimmed streets: Dusk begins at 3 Hours left; first to pass takes 2s.",
    };
  }
  if (season === "cholera") {
    return {
      name: "Season: The Cholera Fog",
      month: "August 1856",
      rule: "Rest at Rookeries/Ports heals 1 fewer Health (min 1); Medicine tests at Institutions gain +1.",
      dawn: CHOLERA_LINE,
      stamp: "The Cholera Fog",
      state: "Foul",
      stateRule: "Foul water: Rest at Rookeries and Ports restores 1 fewer Health.",
    };
  }
  if (season === "comet") {
    return {
      name: "Season: The Comet of '56",
      month: "June 1856",
      rule: "Occult and Ritual tests gain +1; every Night Roll d20 suffers −1.",
      dawn: COMET_LINE,
      stamp: "The Comet of '56",
      state: "Pale",
      stateRule: "Pale tail: Occult and Ritual tests +1; Night Roll −1.",
    };
  }
  if (season === "freeze") {
    return {
      name: "Season: The Thames Freeze",
      month: "January 1856",
      rule: "Icebound ferries add +1 Hour to River legs, but frozen crossings open a 1h, 0s foot crossing between Thames Foreshore and Southwark or Docks & Limehouse. Cold Clarity grants +1 on your first Investigation test each Day.",
      dawn: "The Thames has locked from London Bridge to Wapping. Ferries crawl through pack-ice, yet bold feet cross the foreshore — and the frost sharpens every eye.",
      stamp: "The Thames Freeze",
      state: "Icebound",
      stateRule: "Icebound Thames: River +1h; Foreshore ↔ Southwark/Docks foot crossing 1h, 0s; first Investigation each Day +1.",
    };
  }
  if (season === "dissolution") {
    return {
      name: "Season: The Parliament Dissolution",
      month: "May 1856",
      rule: "Society and Institution sites begin the run Tense (+1 Peril on Hostile cards there). In return, election patronage pays +2s whenever you gain Standing in Mayfair or The City, and choosing the Deeds reward on a completed Commission pays +1 extra Deeds (+5 London / +7 overseas).",
      dawn: "Writs are out across Westminster and the clubs are packed with nervous men. Every parlour is taut as wire, yet patrons are spending freely.",
      stamp: "The Parliament Dissolution",
      state: "Dissolved",
      stateRule: "Dissolved Parliament: Society & Institution sites start Tense (+1 Peril on Hostile cards); Standing in Mayfair/City pays +2s; Commission Deeds pick +1 Deeds.",
    };
  }
  if (season === "equinox") {
    return {
      name: "Season: The Equinox Gale",
      month: "September 1856",
      rule: "Equinox Gale: Travel between river districts (Docks & Limehouse, Southwark) costs +1 Hour on foot unless riding a cab; Ward and Cleanse tests at Port sites gain +1.",
      dawn: "The Equinox Gale howls off the estuary: river-district walks cost +1 Hour (cabs ignore), while Ward & Cleanse at Port sites gain +1.",
      stamp: "The Equinox Gale",
      state: "Gale",
      stateRule: "Equinox Gale: river-district walks +1 Hour; Ward & Cleanse at Port sites +1.",
    };
  }
  if (season === "ninebells") {
    return {
      name: "Season: The Fog of Nine Bells",
      month: "October 1856",
      rule: "Fog of Nine Bells: Thick Fog lingers +1 day when rolled; Willpower and Occult tests at Sacred sites gain +1, but failing a Night Roll adds +1 extra Terror once per Act.",
      dawn: "The Fog of Nine Bells hangs over the spires: Thick Fog lasts +1 day, Sacred-site Willpower/Occult tests gain +1, and the first failed Night Roll each Act adds +1 Terror.",
      stamp: "The Fog of Nine Bells",
      state: "Nine Bells",
      stateRule: "Fog of Nine Bells: Thick Fog +1 day; Sacred Willpower/Occult +1; first failed Night Roll each Act +1 Terror.",
    };
  }
  return null;
}

export function seasonStamp(season: Game["season"]) {
  return seasonCard(season)?.stamp ?? "";
}

function pushSeasonDawn(g: Game, lines: string[]) {
  if (g.day !== 1) return;
  const line = seasonCard(g.season)?.dawn;
  if (line && !lines.includes(line)) lines.push(line);
}

function someoneStartsAt(g: Game, siteId: string) {
  return g.players.some((p) => PROF_BY_ID[p.professionId]?.start === siteId);
}

function applyCordon(g: Game) {
  if (someoneStartsAt(g, "L-DL2")) return;
  const den = g.sites["L-DL2"];
  if (!den || den.state !== "tense") return;
  den.state = "abandoned";
  if (!g.flags.includes("season-setup:cordon")) g.flags.push("season-setup:cordon");
}

function undoCordon(g: Game) {
  if (!g.flags.includes("season-setup:cordon")) return;
  const den = g.sites["L-DL2"];
  if (den?.state === "abandoned") den.state = "tense";
  g.flags = g.flags.filter((f) => f !== "season-setup:cordon");
}

function applyBanks(g: Game) {
  if (g.moods.city !== "tense") return;
  g.moods.city = "fearful";
  if (!g.flags.includes("season-setup:banks")) g.flags.push("season-setup:banks");
}

function undoBanks(g: Game) {
  if (!g.flags.includes("season-setup:banks")) return;
  if (g.moods.city === "fearful") g.moods.city = "tense";
  g.flags = g.flags.filter((f) => f !== "season-setup:banks");
}

function applyDissolutionStart(g: Game) {
  if (g.season !== "dissolution" || g.flags.includes("dissolution-init")) return;
  g.flags.push("dissolution-init");
  for (const s of SITES) {
    if (!LONDON_DISTRICTS.includes(s.area as (typeof LONDON_DISTRICTS)[number])) continue;
    if (s.hidden && !g.hidden[s.id]) continue;
    if (s.type === "society" || s.type === "institution") {
      if (g.sites[s.id] && g.sites[s.id]!.state === "normal") {
        g.sites[s.id]!.state = "tense";
        markDistrictWorsened(g, s.id);
      }
    }
  }
}

function assignSeason(g: Game, season?: Game["season"]) {
  if (g.season === "cordon") undoCordon(g);
  else if (g.season === "banks") undoBanks(g);
  if (season === "cordon") {
    g.season = "cordon";
    applyCordon(g);
  } else if (season === "banks") {
    g.season = "banks";
    applyBanks(g);
  } else if (season === "frost" || season === "gas" || season === "cholera" || season === "comet" || season === "freeze" || season === "dissolution" || season === "equinox" || season === "ninebells") {
    g.season = season;
  } else delete g.season;
  if (g.season === "dissolution") applyDissolutionStart(g);
  syncOpeningLine(g);
}

function drawSeason(g: Game) {
  const seasons = ["cordon", "banks", "frost", "gas", "cholera", "comet", "freeze", "dissolution", "equinox", "ninebells"] as const;
  const rolled = pick(g.seed, seasons);
  g.seed = rolled.seed;
  assignSeason(g, rolled.item);
}

function fillPreviewDraft(g: Game) {
  const d = g.draft;
  if (!d) return;
  const taken = new Set(g.players.map((p) => p.professionId));
  if (!d.professionId || !PROF_BY_ID[d.professionId]) {
    d.professionId = PROFESSIONS.find((p) => !taken.has(p.id))?.id ?? PROFESSIONS[0]!.id;
  }
  if (!d.backId || !BACKSTORIES.some((b) => b.id === d.backId)) {
    d.backId = d.backOptions[0] ?? BACKSTORIES[0]!.id;
  }
}

export function previewSeason(g: Game): Game["season"] {
  if (g.flags.includes("heir") || g.season) return g.season;
  if (Object.keys(g.sites ?? {}).length > 0) return g.season;
  const c = clone(g);
  while (c.players.length < c.playerCount) {
    if (!c.draft) c.draft = blankDraft(c);
    fillPreviewDraft(c);
    if (!c.draft?.professionId || !c.draft.backId) break;
    c.players.push(makePlayer(c, c.draft, c.players.length));
    if (c.players.length < c.playerCount) {
      c.createIndex = c.players.length;
      c.draft = blankDraft(c);
      c.draft.step = "calling";
    }
  }
  if (c.players.length < 1) return undefined;
  boot(c);
  return c.season;
}

function freshLoanTerms(g: Game) {
  return g.season === "banks" ? { gain: 9, owed: 12, due: 6 } : { gain: 6, owed: 8, due: 4 };
}
function loanTerms(g: Game) {
  const stamped = g.modal?.kind === "roll" ? g.modal.loanOffer : undefined;
  return stamped ?? freshLoanTerms(g);
}
function grantLoan(g: Game, p: Player): string[] {
  if (p.loan !== 0) return [];
  const t = loanTerms(g);
  p.shillings += t.gain;
  p.floated = (p.floated ?? 0) + t.gain;
  p.loan = t.owed;
  p.loanDue = t.due;
  return t.owed === 12 ? ["A loan of 9s. Twelve are owed."] : ["A loan of 6s. Eight are owed."];
}

const CONTENT_CARDS = new Set(["dl4", "dl5", "dl6", "dls1", "dls2", "dls3", "dls4", "dls5", "dls6", "xn1", "xn2", "xn3", "xn4", "xn5", "xn6"]);
const CONTENT_PRESSURES = new Set(["P13", "P14", "P15", "P16", "P17"]);
const PRESSURE_SITE: Record<string, string> = { P13: "L-TC1", P14: "L-DL1", P15: "L-TC2", P16: "L-WC1", P17: "L-DL3" };

function boot(g: Game): Game {
  if (!g.flags.includes("content-1371")) g.flags.push("content-1371");
  for (const s of SITES) {
    g.sites[s.id] = { state: s.start, ward: false, echo: false, manifestation: null, slots: [] };
    if (s.hidden) g.hidden[s.id] = false;
  }
  for (const a of Object.keys(AREA_NAME)) {
    g.moods[a] = "tense";
    g.standing[a] = {};
    g.infamy[a] = {};
  }
  g.moods.mayfair = "hopeful";
  g.moods.whitechapel = "fearful";
  const visible = SITES.filter((s) => !s.hidden).map((s) => s.id);
  const omen = shuffle(g.seed, visible);
  g.seed = omen.seed;
  g.omen = omen.arr;
  for (let i = 0; i < 3; i++) {
    const id = g.omen.shift();
    if (!id) break;
    worsen(g, id, true, true);
    g.omenDiscard.unshift(id);
  }
  const w = pick(g.seed, WEATHER);
  g.seed = w.seed;
  g.weather = { id: w.item.id, daysLeft: w.item.days };
  const rolledTruth = rollVeiledTruth(veiledScenario(g), g.seed);
  g.seed = rolledTruth.seed;
  g.veiledTruth = { id: rolledTruth.id, revealed: false };
  const areas = ["whitechapel", "mayfair", "city", "docks", "southwark", "europe", "asia", "africa", "north_america", "south_america", "oceania", "polar", "street"];
  const buckets: Record<string, string[]> = {};
  for (const a of areas) buckets[a] = [];
  const packed = g.flags.includes("content-1371");
  for (const card of ENCOUNTERS) {
    if (packed && card.id === "dl1") continue;
    if (!packed && CONTENT_CARDS.has(card.id)) continue;
    const key = card.site ?? card.area;
    (buckets[key] ??= []).push(card.id);
  }
  for (const [key, ids] of Object.entries(buckets)) {
    const cards = shuffle(g.seed, ids);
    g.seed = cards.seed;
    g.decks[key] = key !== "street" && cards.arr.length > 12 ? cards.arr.slice(0, 12) : cards.arr;
    g.discards[key] = [];
  }
  const items = shuffle(g.seed, ITEMS.flatMap((i) => (i.id === "compass" ? [i.id] : [i.id, i.id])));
  g.seed = items.seed;
  g.itemDeck = items.arr;
  g.rows.market = take(g, g.itemDeck, 4);
  tidyMarket(g, true);
  const comm = shuffle(g.seed, COMMISSIONS.map((c) => c.id).filter((id) => packed || !NEW_COMMS.has(id)));
  g.seed = comm.seed;
  g.commissionDeck = packed && comm.arr.length > 12 ? comm.arr.slice(0, 12) : comm.arr;
  g.rows.commissions = take(g, g.commissionDeck, g.playerCount === 4 ? 4 : 3);
  const comps = shuffle(g.seed, COMPANIONS.map((c) => c.id));
  g.seed = comps.seed;
  g.relicDeck = shuffle(g.seed, RELICS.map((r) => r.id)).arr;
  g.seed = g.seed;
  const compDeck = comps.arr;
  g.rows.companions = compDeck.splice(0, g.playerCount === 4 ? 4 : 3);
  g.decks.companions = compDeck;
  if (g.playerCount === 1 && g.players[0] && g.rows.companions[0]) {
    const id = g.rows.companions.shift()!;
    g.players[0].companion = { id, bond: 1, emotion: "calm" };
    noteTerm(g, g.players[0], "bond");
    journal(g, g.players[0], `${COMP_BY_ID[id]?.name ?? "Someone"} takes the other chair. Bond is already a little more than nothing.`);
  }
  g.imperatives = [
    { id: g.heartId, stage: 0, parts: [], clock: 0, seals: {} },
    { id: g.globalId, stage: 0, parts: [], clock: 0, seals: {} },
  ];
  for (const imp of g.imperatives) {
    const def = IMP_BY_ID[imp.id]!;
    g.antagonists.push({ id: def.antagonist, site: ANT_SITE[def.antagonist] ?? "L-DL3", progress: 0, gone: 0 });
  }
  refillPressures(g);
  const opening = take(g, g.commissionDeck, 2);
  g.modal = { kind: "opening", options: [opening[0] ?? "C4", opening[1] ?? "C8"] };
  g.screen = "play";
  g.phase = "dawn";
  log(g, SPRING_LINE);
  for (const pl of g.players) knownToPeelers(g, pl);
  drawSeason(g);
  if (g.season === "frost" && g.weather.id === "clear") g.weather.daysLeft += 1;
  if (g.season === "ninebells" && g.weather.id === "fog") g.weather.daysLeft += 1;
  if (!g.blocTension?.active) drawBlocTension(g);
  return g;
}

function take(g: Game, deck: string[], n: number) {
  const out: string[] = [];
  for (let i = 0; i < n && deck.length; i++) out.push(deck.shift()!);
  void g;
  return out;
}

function loseMoney(p: Player, n: number) {
  const spend = Math.min(p.shillings, Math.max(0, n));
  const fromFloat = Math.min(p.floated ?? 0, spend);
  if (fromFloat) p.floated = (p.floated ?? 0) - fromFloat;
  p.shillings = Math.max(0, p.shillings - n);
}
function caseSets(p: Player) {
  const charts = p.evidence.C + (p.relics.includes("quipu") ? 1 : 0);
  return Math.min(p.evidence.T, p.evidence.F, p.evidence.A, charts);
}
function setsAfterCost(p: Player, c?: Cost) {
  if (!c) return caseSets(p);
  let t = p.evidence.T - (c.T ?? 0);
  let f = p.evidence.F - (c.F ?? 0);
  let a = p.evidence.A - (c.A ?? 0);
  let chartsNeed = c.C ?? 0;
  if (p.companion?.id === "dutt" && chartsNeed > 0) chartsNeed -= 1;
  if (p.relics.includes("franklin") && chartsNeed > 0) chartsNeed = Math.max(0, chartsNeed - 2);
  const charts = Math.max(0, p.evidence.C - chartsNeed) + (p.relics.includes("quipu") ? 1 : 0);
  return Math.min(Math.max(0, t), Math.max(0, f), Math.max(0, a), charts);
}
function breaksCasebook(p: Player, c?: Cost) {
  if (!c || !((c.T ?? 0) || (c.F ?? 0) || (c.A ?? 0) || (c.C ?? 0))) return false;
  return caseSets(p) > 0 && setsAfterCost(p, c) < caseSets(p);
}
const CASE_WARN = "Spending this breaks your complete Casebook set (−3 Deeds).";
function evidenceKind(key: "T" | "F" | "A" | "C") {
  if (key === "T") return "Testimony";
  if (key === "F") return "Forensic";
  if (key === "A") return "Arcane";
  return "Chart";
}
function gainEv(g: Game, p: Player, key: "T" | "F" | "A" | "C", n: number) {
  const beforeSets = caseSets(p);
  if (n >= 0) {
    p.evidence[key] += n;
    if (key === "C" && n > 0) {
      const area = areaOf(p.site);
      const region = isLondon(area) ? "london" : area;
      if (!p.chartRegions.includes(region)) p.chartRegions.push(region);
    }
    if (key === "T" && n > 0) {
      const s = siteOf(p.site);
      if (s.type === "necropolis" && !p.necroT.includes(s.id)) p.necroT.push(s.id);
      if (s.type === "society" && !p.societyCities.includes(s.city)) p.societyCities.push(s.city);
      if (s.type === "society" && !p.flags.includes(`society-site:${s.id}`)) p.flags.push(`society-site:${s.id}`);
      if (p.traits.includes("dead") && s.type === "necropolis") {
        /* already the bonus added by caller if needed */
      }
      if (weak(p, "w_testimony_sanity") && !p.flags.includes("t-tax")) {
        p.flags.push("t-tax");
        const before = p.sanity;
        hurt(g, p, 0, 1);
        if (p.sanity !== before) log(g, `${p.name}'s first Testimony today costs −${before - p.sanity} Sanity. Now ${p.sanity}/${p.maxSanity}.`);
      }
      if (p.traits.includes("sc-index") && siteOf(p.site).type === "institution" && !p.flags.includes(`sc-index:${g.day}`)) {
        p.flags.push(`sc-index:${g.day}`);
        p.shillings += 1;
        log(g, `${p.name}: Cross-Referenced Index. +1s. Purse ${p.shillings}s.`);
      }
    }
    if (key === "A" && n > 0 && p.traits.includes("sc-margins") && g.terror >= 8 && !p.flags.includes(`sc-margins:${g.day}`)) {
      p.flags.push(`sc-margins:${g.day}`);
      hurt(g, p, 0, 1);
      log(g, `${p.name}: The Margins Answer Back. −1 Sanity.`);
    }
    const gained = caseSets(p) - beforeSets;
    for (let i = 0; i < gained; i++) noteCause(p, "casebooks", 3, "+3 Deeds: your Casebook set is complete");
    if (n > 0 && g.day === 1 && p.alive && !g.flags.includes("day1-goal-done")) {
      g.flags.push("day1-goal-done");
      p.xp += 1;
      log(g, "First lead in hand. London has noticed you now.");
    }
  } else {
    p.evidence[key] = Math.max(0, p.evidence[key] + n);
    const lost = beforeSets - caseSets(p);
    if (lost > 0) {
      const kind = evidenceKind(key);
      for (let i = 0; i < lost; i++) {
        noteCause(p, "casebooks", -3, "−3 Deeds: your Casebook set is no longer complete");
        log(g, `You spent the last ${kind}, and the Casebook fell open. A complete set is worth more than any single answer: −3 Deeds.`);
      }
    }
  }
}
function inspectorWaive(p: Player, day: number, cost?: Cost) {
  if (!cost?.s || !artBuff(p, "inspector", day)) return cost;
  return { ...cost, s: Math.max(0, cost.s - 2) };
}
function canPay(p: Player, c?: Cost) {
  if (!c) return true;
  if ((c.s ?? 0) > p.shillings) return false;
  if ((c.T ?? 0) > p.evidence.T) return false;
  if ((c.F ?? 0) > p.evidence.F) return false;
  if ((c.A ?? 0) > p.evidence.A) return false;
  if ((c.C ?? 0) > chartHave(p)) return false;
  if ((c.R ?? 0) > p.reagents) return false;
  return true;
}
function chartHave(p: Player) {
  return p.evidence.C + (p.relics.includes("franklin") ? 2 : 0) + (p.companion?.id === "dutt" ? 1 : 0);
}
function describePaid(c?: Cost): string {
  if (!c) return "";
  const bits: string[] = [];
  if (c.s) bits.push(`${c.s}s`);
  if (c.T) bits.push(`${c.T} Testimony`);
  if (c.F) bits.push(`${c.F} Forensic`);
  if (c.A) bits.push(`${c.A} Arcane`);
  if (c.C) bits.push(`${c.C} Chart`);
  if (c.R) bits.push(`${c.R} Reagent${c.R === 1 ? "" : "s"}`);
  return bits.join(" and ");
}
function shelterHere(p: Player) {
  const type = siteOf(p.site).type;
  return type === "institution" || type === "society" || type === "sacred";
}
function extendedFallout(g: Game, p: Player, hours: number): string[] {
  if (hours < 2 || g.phase !== "day") return [];
  const notes: string[] = [];
  if (g.weather.id === "storm") {
    const r = die(g.seed, 6);
    g.seed = r.seed;
    notes.push(`Storm: d6 → ${r.n}`);
    if (r.n === 1) {
      const rose = addTerror(g, 1, "Lightning Storm.");
      if (rose) notes.push(rose);
    }
  }
  if (g.weather.id === "smog" && !shelterHere(p)) {
    const before = p.health;
    hurt(g, p, 1, 0);
    const lost = before - p.health;
    notes.push(lost > 0 ? `Smog: −${lost} Health.` : "Smog: −1 Health.");
  }
  return notes;
}
function spillExtended(g: Game, p: Player, hours: number): string[] {
  const notes = extendedFallout(g, p, hours);
  for (const n of notes) {
    if (/^Terror \d+ →/.test(n) || /^Terror holds at/.test(n)) continue;
    log(g, n);
  }
  return notes;
}
export function extendedRisk(g: Game, hours: number): string {
  if (hours < 2 || g.phase !== "day") return "";
  const p = P(g);
  if (!p) return "";
  const bits: string[] = [];
  if (g.weather.id === "storm") bits.push("Storm: 1 in 6 Terror +1");
  if (g.weather.id === "smog" && !shelterHere(p)) bits.push("Smog: −1 Health outside shelter");
  return bits.length ? ` ${bits.join(". ")}.` : "";
}
function badBatch(g: Game, p: Player) {
  if (!p.traits.includes("ap-batch")) return;
  const r = die(g.seed, 6);
  g.seed = r.seed;
  const hit = g.terror >= 10 ? r.n <= 3 : r.n <= 2;
  if (!hit) return;
  hurt(g, p, 0, 1);
  log(g, "A Bad Batch −1 S");
}
function payToll(g: Game, p: Player, toll: Toll): string[] {
  const notes: string[] = [];
  if (toll.hours) {
    const paid = takeHours(g, p, toll.hours);
    toll.hours = paid;
    notes.push(`−${paid} hour${paid === 1 ? "" : "s"}`);
    log(g, `${p.name} spends ${paid} hour${paid === 1 ? "" : "s"}. Hours left ${p.hours}.`);
    if (g.modal?.kind === "roll" && g.modal.ctx.type === "site" && waitingRoomHour(p, siteOf(p.site))) log(g, "Waiting Room Full +1 Hr");
  }
  if (toll.shillings) {
    loseMoney(p, toll.shillings);
    notes.push(`−${toll.shillings}s`);
    log(g, `${p.name} spends ${toll.shillings}s. Purse ${p.shillings}s.`);
  }
  if (toll.reagents) {
    p.reagents = Math.max(0, p.reagents - toll.reagents);
    const word = toll.reagents === 1 ? "Reagent" : "Reagents";
    notes.push(`−${toll.reagents} ${word}`);
    if (g.modal?.kind === "roll" && g.modal.ctx.type === "ritual") badBatch(g, p);
    if (strong(p, "s_reagent_heal")) {
      const before = p.health;
      heal(p, 1, 0, g.day);
      if (p.health > before) notes.push(`+${p.health - before} Health`);
    }
  }
  if (toll.arcane) {
    gainEv(g, p, "A", -toll.arcane);
    notes.push(`−${toll.arcane} Arcane`);
    log(g, `${p.name} spends ${toll.arcane} Arcane. Arcane now ${p.evidence.A}.`);
  }
  if (toll.spend) {
    pay(g, p, toll.spend);
    const desc = describePaid(toll.spend);
    if (desc) {
      notes.push(`spends ${desc}`);
      log(g, `${p.name} spends ${desc}.`);
    }
  }
  if (toll.log) log(g, toll.log);
  if ((toll.hours ?? 0) >= 2) notes.push(...extendedFallout(g, p, toll.hours ?? 0));

  return notes;
}
function tollAffordable(p: Player, toll: Toll, g?: Game) {
  const need = g && toll.hours ? paidHours(g, toll.hours, p) : (toll.hours ?? 0);
  if (need > p.hours) return false;
  if ((toll.shillings ?? 0) > p.shillings) return false;
  if ((toll.reagents ?? 0) > p.reagents) return false;
  if ((toll.arcane ?? 0) > p.evidence.A) return false;
  if (toll.spend && !canPay(p, toll.spend)) return false;
  return true;
}
function pay(g: Game, p: Player, c?: Cost) {
  if (!c) return;
  if (c.s) loseMoney(p, c.s);
  if (c.T) gainEv(g, p, "T", -c.T);
  if (c.F) gainEv(g, p, "F", -c.F);
  if (c.A) gainEv(g, p, "A", -c.A);
  if (c.C) {
    let need = c.C;
    if (p.companion?.id === "dutt" && need > 0) need -= 1;
    if (p.relics.includes("franklin") && need > 0) need = Math.max(0, need - 2);
    gainEv(g, p, "C", -need);
  }
  if (c.R) p.reagents = Math.max(0, p.reagents - c.R);
  if (c.health) hurt(g, p, c.health, 0);
  if (c.sanity) hurt(g, p, 0, c.sanity);
}
function hurt(g: Game, p: Player, health: number, sanity: number, flat = false) {
  if (health > 0) {
    let h = health;
    if ((has(p, "soak") || p.companion?.id === "rook") && !p.used.soak && h > 0) {
      const cut = Math.min(2, h);
      h -= cut;
      p.used.soak = true;
      const line = has(p, "soak")
        ? `The body shrugs off ${cut} Health. Once today.`
        : `Mr. Bartholomew Rook takes ${cut} of the Health. Once today.`;
      log(g, line);
    }
    if (p.relics.includes("canopic") && !p.flags.includes("canopic-used") && h > 0) {
      const ignored = h;
      p.flags.push("canopic-used");
      h = 0;
      const line = `The Canopic Jar ignores ${ignored} Health. Once per Act.`;
      log(g, line);
      journal(g, p, line);
    }
    if (h > 0 && p.flags.includes(`art-guard:officer:${g.day}`)) {
      h = Math.max(0, h - 1);
      p.flags = p.flags.filter((f) => f !== `art-guard:officer:${g.day}`);
      log(g, "Close Ranks: 1 Health loss ignored.");
    }
    if (h > 0 && p.flags.includes("art-strongman-brace")) {
      h = Math.max(0, h - 1);
      p.flags = p.flags.filter((f) => f !== "art-strongman-brace");
      log(g, "Heave the Chain: 1 Health loss ignored.");
    }
    p.health = clamp(p.health - h, 0, p.maxHealth);
  }
  if (sanity > 0) {
    let s = sanity;
    if (!flat && isolated(g, p)) s += 1;
    const before = p.sanity;
    const after = clamp(before - s, 0, p.maxSanity);
    const lost = before - after;
    if (p.flags.includes("salts") && lost >= 1 && lost <= 2) {
      p.flags = p.flags.filter((f) => f !== "salts");
      log(g, `Smelling Salts: ${lost} Sanity loss prevented.`);
    } else {
      let remain = lost;
      if (remain > 0 && p.traits.includes("ar-bloodline") && g.terror >= 8 && !p.flags.includes("ar-blood-day")) {
        p.flags.push("ar-blood-day");
        remain = Math.max(0, remain - 1);
        log(g, "Old Blood, Cold Nerve: 1 Terror Sanity loss ignored.");
      }
      if (remain > 0 && p.traits.includes("sm-brace") && (g.modal?.kind === "roll" && (g.modal.ctx.type === "confront" || g.modal.ctx.type === "horror" || g.modal.ctx.type === "antagonist")) && !p.flags.includes("sm-brace-day")) {
        p.flags.push("sm-brace-day");
        remain = Math.max(0, remain - 1);
        log(g, "Shoulder to the Door: 1 Confrontation Sanity loss ignored.");
      }
      p.sanity = clamp(before - remain, 0, p.maxSanity);
    }
    if (p.sanity <= 5) p.revealed = true;
    if (p.sanity <= 3) p.flags.push("phobia");
  }
  if (health < 0) p.health = clamp(p.health - health, 0, p.maxHealth);
  if (sanity < 0) p.sanity = clamp(p.sanity - sanity, 0, p.maxSanity);
}
function heal(p: Player, health = 0, sanity = 0, day?: number) {
  if (health > 0) {
    const before = p.health;
    p.health = clamp(p.health + health, 0, p.maxHealth);
    if (day && p.health > before) stampHeal(p, day);
  }
  if (sanity > 0) p.sanity = clamp(p.sanity + sanity, 0, p.maxSanity);
  if (p.sanity >= 7) p.flags = p.flags.filter((f) => f !== "phobia");
}
function addTaint(g: Game, p: Player, n: number) {
  const before = p.taint;
  p.taint += n;
  if (n > 0 && p.taint > before) noteTerm(g, p, "taint");
  if (weak(p, "w_taint_sanity")) hurt(g, p, 0, n);
  for (const mark of [3, 6, 9]) if (before < mark && p.taint >= mark) addTerror(g, 1, `${p.name} has gone too far into the stain.`);
}
function blockedCount(g: Game) {
  const key = g.flags.find((f) => f.startsWith("terror-blocked:"));
  return key ? Number(key.slice("terror-blocked:".length)) || 0 : 0;
}
function addBlocked(g: Game, n: number) {
  if (n <= 0) return;
  const next = blockedCount(g) + n;
  g.flags = g.flags.filter((f) => !f.startsWith("terror-blocked:"));
  g.flags.push(`terror-blocked:${next}`);
}
function capSentence(g: Game) {
  const n = blockedCount(g);
  return n > 0 ? `The night's Terror was capped at +4 (${n} extra blocked).` : "The night's Terror was capped at +4.";
}
function rewriteCap(g: Game) {
  const sentence = capSentence(g);
  const re = /The night's Terror was capped at \+4(?: \(\d+ extra blocked\))?\./g;
  for (const entry of g.nightLog) entry.text = entry.text.replace(re, sentence);
  for (const entry of g.log) entry.text = entry.text.replace(re, sentence);
}
function addTerror(g: Game, n: number, why: string): string {
  if (n === 0) return "";
  const prev = g.terror;
  let delta = n;
  let clipped = false;
  if (g.phase === "night" && n > 0) {
    if (prev >= 15) return "";
    if (g.flags.includes("hold-said")) {
      addBlocked(g, n);
      rewriteCap(g);
      return "";
    }
    const base = g.nightBase ?? prev;
    const cap = Math.min(15, base + 4);
    const room = Math.max(0, cap - prev);
    if (room <= 0) {
      addBlocked(g, n);
      const held = sayHold(g, why);
      rewriteCap(g);
      return held;
    }
    if (delta > room) {
      addBlocked(g, delta - room);
      delta = room;
      clipped = true;
    }
  }
  if (delta === 0) return "";
  g.terror = clamp(prev + delta, 0, 15);
  maybeRevealVeiledTruth(g);
  const actual = g.terror - prev;
  if (actual === 0) {
    if (g.phase === "night" && n > 0 && prev < 15) return sayHold(g, why);
    return "";
  }
  let line = `Terror ${prev} → ${g.terror} (${actual > 0 ? "+" : "−"}${Math.abs(actual)}). ${why}`;
  if (clipped) {
    if (!g.flags.includes("cap-noted")) {
      g.flags.push("cap-noted");
      line = `${line} ${capSentence(g)}`;
    }
    rewriteCap(g);
  }
  log(g, line);
  if (g.phase === "day" && !termNotice(g.notice)) g.notice = line;
  if (prev < 5 && g.terror >= 5) {
    for (const s of SITES) if (s.type === "institution" && g.sites[s.id]?.state === "normal") g.sites[s.id]!.state = "tense";
    if (!g.flags.includes("city-noticed")) {
      g.flags.push("city-noticed");
      const line =
        g.terror === 5
          ? "The city notices. Terror has reached 5. Every quiet institution goes tense."
          : "The city notices. Every quiet institution goes tense.";
      log(g, line);
      if (g.phase === "night") g.flags.push("city-notice-pending");
      else if (!termNotice(g.notice)) g.notice = line;
    }
  }
  if ((prev < 8 && g.terror >= 8) || (prev < 12 && g.terror >= 12)) {
    for (const p of g.players) if (p.companion) stepEmotion(p, -1, g);
  }
  if (g.terror >= 15) {
    if (!g.flags.some((f) => f.startsWith("doom:"))) g.flags.push(`doom:${why}`);
  } else g.flags = g.flags.filter((f) => !f.startsWith("doom:"));
  return line;
}
function sayHold(g: Game, why: string): string {
  const reason = cleanRise(why);
  if (g.flags.includes("hold-said")) {
    if (reason) log(g, reason);
    return "";
  }
  g.flags.push("hold-said");
  const cap = g.flags.includes("cap-noted") ? "" : capSentence(g);
  if (cap) g.flags.push("cap-noted");
  const line = `Terror holds at the night's limit. ${cap} ${reason}`.replace(/\s{2,}/g, " ").trim();
  log(g, line);
  return line;
}
function clockSnap(g: Game): Record<string, number> {
  const clocks: Record<string, number> = {};
  for (const imp of g.imperatives) clocks[imp.id] = imp.clock;
  return clocks;
}
function cleanRise(why: string) {
  return why
    .replace(/Terror rises, and /g, "")
    .replace(/Terror rises\./g, "")
    .replace(/Terror rises/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+\./g, ".")
    .trim();
}
function withMoves(g: Game, beforeTerror: number, beforeClocks: Record<string, number>, text: string): string {
  let out = text.trim();
  const holds = /Terror holds at/.test(out);
  if (!holds && g.terror !== beforeTerror && !/Terror \d+ → \d+/.test(out)) {
    const logged = [...g.log].reverse().find((l) => new RegExp(`Terror ${beforeTerror} → ${g.terror} \\(`).test(l.text));
    if (logged) out = `${out}${out ? " " : ""}${logged.text}`;
    else {
      const delta = g.terror - beforeTerror;
      const sign = delta > 0 ? "+" : "−";
      out = `${out}${out ? " " : ""}Terror ${beforeTerror} → ${g.terror} (${sign}${Math.abs(delta)}).`;
    }
  }
  if (/does not ease|already at rest|sleeps safe/.test(out)) return out.replace(/\s{2,}/g, " ").trim();
  if (/\/6 →/.test(out)) return out.replace(/\s{2,}/g, " ").trim();
  for (const imp of g.imperatives) {
    const prev = beforeClocks[imp.id];
    if (prev === undefined || prev === imp.clock) continue;
    const arrow = `${prev}/6 → ${imp.clock}/6`;
    if (out.includes(arrow)) continue;
    const name = IMP_BY_ID[imp.id]?.name ?? "A doom";
    out = `${out}${out ? " " : ""}${name} ${arrow}.`;
  }
  return out.replace(/\s{2,}/g, " ").trim();
}
const BREACH_PROMPT = "A breach. Choose a connected site to worsen.";
function breachSites(g: Game, from: string): { sites: string[]; marks: Record<string, string> } {
  const origin = siteOf(from);
  const marks: Record<string, string> = {};
  const picks: string[] = [];
  const push = (id: string, mark?: string) => {
    if (!id || id === from || picks.includes(id) || picks.length >= 4) return;
    const s = siteOf(id);
    if (s.hidden && !g.hidden[id]) return;
    if (!mark && g.sites[id]?.state === "corrupted") return;
    if (mark) marks[id] = mark;
    picks.push(id);
  };
  const local = SITES.filter((s) => {
    if (s.hidden && !g.hidden[s.id]) return false;
    if (isLondon(origin.area)) return s.area === origin.area;
    return s.city === origin.city;
  });
  for (const s of local) push(s.id);
  if (picks.length < 2 && isLondon(origin.area)) {
    for (const [a, b] of WALKS) {
      const dest = origin.area === a ? b : origin.area === b ? a : null;
      if (!dest || !isLondon(dest)) continue;
      for (const s of SITES) if (s.area === dest) push(s.id);
    }
  }
  if (picks.length < 2 && !isLondon(origin.area)) {
    for (const e of EDGES) {
      const touch = siteOf(e.a).city === origin.city || siteOf(e.b).city === origin.city;
      if (!touch) continue;
      if (e.type !== "rail" && e.type !== "expedition" && e.type !== "street") continue;
      const other = siteOf(e.a).city === origin.city ? e.b : e.a;
      const there = siteOf(other);
      if (isLondon(there.area) || there.city === origin.city) continue;
      const reason = e.type === "rail" ? "the rail" : e.type === "expedition" ? "the expedition road" : "the street between them";
      push(other, reason);
      if (picks.length >= 2) break;
    }
  }
  if (picks.length < 2) {
    for (const s of local) {
      if (g.sites[s.id]?.state !== "corrupted") continue;
      push(s.id, "+1 Terror, no spread");
      if (picks.length >= 2) break;
    }
  }
  const corruptedOnly = picks.length > 0 && picks.every((id) => g.sites[id]?.state === "corrupted");
  if (picks.length < 2 || corruptedOnly) return { sites: [], marks: {} };
  return { sites: picks.slice(0, 4), marks };
}
function queueBreach(g: Game, from?: string, why?: string) {
  const origin = from || "";
  if (!origin) return;
  g.breached ??= [];
  const rt = g.sites[origin];
  const cause = why || "The corruption will not stay put.";
  let cmd: NightCmd;
  if (rt?.ward) {
    rt.ward = false;
    cmd = { t: "choice", prompt: "", sites: [], from: origin, why: cause, closed: "ward" };
  } else {
    if (g.breached.includes(origin)) return;
    g.breached.push(origin);
    markSiteScar(g, origin, "breached");
    const { sites, marks } = breachSites(g, origin);
    if (sites.length < 2) cmd = { t: "choice", prompt: BREACH_PROMPT, sites: [], from: origin, why: cause, closed: "nowhere" };
    else cmd = { t: "choice", prompt: BREACH_PROMPT, sites, from: origin, why: cause, marks };
  }
  const ant = g.nightQ.findIndex((c) => c.t === "antagonists");
  if (ant >= 0) {
    let at = ant + 1;
    while (at < g.nightQ.length && g.nightQ[at]?.t === "choice") at += 1;
    g.nightQ.splice(at, 0, cmd);
  } else {
    let at = 0;
    while (at < g.nightQ.length && g.nightQ[at]?.t === "choice") at += 1;
    g.nightQ.splice(at, 0, cmd);
  }
}
function queueBreaches(g: Game, items: { from: string; why: string }[]) {
  for (const item of items) queueBreach(g, item.from, item.why);
}
function sealNight(g: Game, terrorBefore: number, clocksBefore: Record<string, number>, logBefore: number) {
  for (let i = logBefore; i < g.nightLog.length; i++) {
    const entry = g.nightLog[i]!;
    entry.text = withMoves(g, terrorBefore, clocksBefore, entry.text);
  }
  if (g.flags.includes("city-notice-pending")) {
    g.flags = g.flags.filter((f) => f !== "city-notice-pending");
    const line =
      g.terror === 5
        ? "The city notices. Terror has reached 5. Every quiet institution goes tense."
        : "The city notices. Every quiet institution goes tense.";
    g.nightLog.push({ title: "The city notices", text: line });
  }
  settleQuiet(g);
  const terrorMoved = g.terror !== (g.nightBase ?? g.terror) || g.nightLog.some((l) => /Terror \d+ → \d+/.test(l.text));
  const breached = g.nightLog.some((l) => l.title === "Breach" || l.title === "Ward" || /Breach at /.test(l.text)) || (g.breached?.length ?? 0) > 0;
  if (terrorMoved || breached) {
    for (const entry of g.nightLog) {
      if (!/A quiet night/.test(entry.text)) continue;
      entry.text = entry.text
        .replace(/this night is not quiet is not a safe one\.?/gi, "this night is not a quiet one.")
        .replace(/A quiet night is not a safe one\./g, "The roll was high. This night is not a quiet one.")
        .replace(/A quiet night\./g, "The roll was high.")
        .replace(/\s{2,}/g, " ")
        .trim();
    }
  }
}
function settleQuiet(g: Game) {
  const changed = g.terror !== (g.nightBase ?? g.terror) || !quietCityAllowed(g);
  if (!changed) return;
  for (const entry of g.nightLog) {
    if (!/The city is quiet/.test(entry.text)) continue;
    const next = entry.text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
    entry.text = next || (entry.title === "Pressures" ? "Nothing is due." : entry.title === "Antagonists" ? "No one moves." : next);
  }
}
function doomNow(g: Game): Game | null {
  if (g.result) return g;
  if (g.terror < 15 && !g.flags.some((f) => f.startsWith("doom:"))) return null;
  settleQuiet(g);
  g.nightQ = [];
  const steps = terrorChronicle(g);
  const why = doomWhy(g);
  const fallen = checkFallenLine(g);
  if (fallen) return fallen;
  return finishWithTier(g, "london-goes-dark", ["Terror reached 15. London is lost.", steps, why].filter(Boolean).join(" "));
}
function terrorChronicle(g: Game): string {
  const bits: string[] = [];
  for (const entry of g.nightLog) {
    const found = entry.text.match(/Terror \d+ → \d+ \([+−]\d+\)/g) ?? [];
    for (const bit of found) if (!bits.includes(bit)) bits.push(bit.endsWith(".") ? bit : `${bit}.`);
    if (/Terror holds at the night's limit/.test(entry.text) && !bits.some((b) => b.includes("night's limit"))) bits.push("Terror holds at the night's limit.");
  }
  return bits.join(" ");
}
function doomWhy(g: Game): string | null {
  const flag = g.flags.find((f) => f.startsWith("doom:"));
  return flag ? flag.slice(5) : null;
}
function omenRate(g: Game) {
  let rate = g.terror >= 13 ? 4 : g.terror >= 10 ? 3 : g.terror >= 5 ? 2 : 1;
  if (g.day <= 5) rate = Math.max(rate, 2);
  if (g.day >= 7 && g.day <= 8) rate = Math.max(1, rate - 1);
  return rate;
}
type VpLine = { playerId: string; key: string; n: number; text: string };
type VpFrame = { base: Record<string, Record<string, number>>; lines: VpLine[]; notice: string | null };
const vpStack: VpFrame[] = [];
const pendingMilestoneNotices: string[] = [];

function flushMilestoneNotices(g: Game): void {
  if (!pendingMilestoneNotices.length) return;
  const fresh = pendingMilestoneNotices.splice(0).join("\n");
  const current = g.notice ?? "";
  if (current.includes(fresh)) return;
  // A stale earlier milestone toast still on screen is replaced by the new one(s).
  const staleMilestoneOnly = current
    .split("\n")
    .filter(Boolean)
    .every((line) => line.startsWith("Milestone reached — "));
  if (!current || staleMilestoneOnly) g.notice = fresh;
  else g.notice = `${fresh}\n${current}`;
}

function vpKey(label: string) {
  if (label.startsWith("Deeds")) return "deeds";
  if (label.startsWith("Personal")) return "personal";
  if (label.startsWith("Seal")) return "seals";
  if (label.startsWith("Casebooks")) return "casebooks";
  if (label.startsWith("Cabinet")) return "cabinet";
  if (label.startsWith("Holdings")) return "holdings";
  if (label.startsWith("A lifelong") || label.startsWith("A friend")) return "bond";
  if (label.startsWith("Contacts")) return "contacts";
  if (label.startsWith("Shillings")) return "shillings";
  if (label.startsWith("Unpaid")) return "loan";
  if (label.startsWith("Survivor")) return "survivor";
  if (label.startsWith("Still standing")) return "standing";
  if (label.startsWith("Taint")) return "taint";
  if (label.startsWith("Infamy")) return "infamy";
  if (label.startsWith("Unfinished")) return "commissions";
  if (label.startsWith("The veil")) return "veil";
  return label;
}
function vpParts(g: Game, id: string) {
  const p = g.players.find((x) => x.id === id);
  if (!p) return {};
  const rows = scorePlayer(g, p, !!g.result?.defeat, !!g.result && !g.result.defeat);
  const out: Record<string, number> = {};
  for (const row of rows) {
    const key = vpKey(row.label);
    out[key] = (out[key] ?? 0) + row.vp;
  }
  return out;
}
function noteCause(p: Player, key: string, n: number, text: string) {
  const frame = vpStack[vpStack.length - 1];
  if (!frame || !n) return;
  frame.lines.push({ playerId: p.id, key, n, text });
}
function noteAside(p: Player, text: string) {
  const frame = vpStack[vpStack.length - 1];
  if (!frame || !text) return;
  frame.lines.push({ playerId: p.id, key: "aside", n: 0, text });
}
function autoCause(key: string, delta: number) {
  const n = Math.abs(delta);
  const sign = delta > 0 ? "+" : "−";
  if (key === "shillings") return `${sign}${n} Deeds: shillings`;
  const name: Record<string, string> = {
    survivor: "Survivor",
    standing: "Still standing",
    infamy: "Infamy",
    taint: "Taint",
    veil: "The veil holds",
    personal: "Personal imperative",
    cabinet: "Cabinet of curiosities",
    holdings: "Holdings",
    bond: "a bond",
    contacts: "Contacts",
    loan: "an unpaid loan",
    commissions: "unfinished commissions",
    deeds: "Deeds already counted",
    casebooks: "Casebooks",
    seals: "Seals",
  };
  return `${sign}${n} Deeds: ${name[key] ?? key}`;
}
function enterVp(g: Game) {
  const base: Record<string, Record<string, number>> = {};
  for (const p of g.players) base[p.id] = vpParts(g, p.id);
  vpStack.push({ base, lines: [], notice: g.notice ?? null });
}
function leaveVp(g: Game): Game {
  const frame = vpStack.pop();
  if (!frame) return g;
  const blocks: string[] = [];
  for (const p of g.players) {
    const base = frame.base[p.id] ?? {};
    const now = vpParts(g, p.id);
    const keys = new Set([...Object.keys(base), ...Object.keys(now)]);
    const mine = frame.lines.filter((l) => l.playerId === p.id);
    const explained: Record<string, number> = {};
    for (const line of mine) explained[line.key] = (explained[line.key] ?? 0) + line.n;
    const keep = new Set<string>();
    const auto: string[] = [];
    for (const key of keys) {
      const delta = (now[key] ?? 0) - (base[key] ?? 0);
      if (!delta) continue;
      const told = explained[key] ?? 0;
      if (told === delta) keep.add(key);
      else if (told) {
        keep.add(key);
        const rest = delta - told;
        if (rest) auto.push(autoCause(key, rest));
      } else auto.push(autoCause(key, delta));
    }
    const texts = mine.filter((l) => l.key === "aside" || keep.has(l.key)).map((l) => l.text);
    texts.push(...auto.filter(Boolean));
    const oldTotal = Object.values(base).reduce((n, v) => n + v, 0);
    const newTotal = Object.values(now).reduce((n, v) => n + v, 0);
    if (oldTotal === newTotal || !texts.length) continue;
    texts.push(`Deeds ${oldTotal} → ${newTotal}`);
    for (const line of texts) log(g, line);
    blocks.push(texts.join("\n"));
  }
  if (!blocks.length) {
    if (!vpStack.length) flushMilestoneNotices(g);
    return g;
  }
  const block = blocks.join("\n");
  const start = frame.notice;
  const current = g.notice;
  let added = "";
  if (current && current !== start) {
    if (start && current.startsWith(start)) added = current.slice(start.length).replace(/^\n/, "");
    else added = current;
  }
  const priorVp = !!start && start.split("\n").some((line) => /^(?:VP|Deeds) \d+ → \d+$/.test(line.trim()));
  const head = start && !priorVp ? `${start}\n` : "";
  const tail = added ? `\n${added}` : "";
  g.notice = `${head}${block}${tail}`.replace(/\n{2,}/g, "\n");
  if (!vpStack.length) flushMilestoneNotices(g);
  return g;
}
function watch(g0: Game, fn: () => Game): Game {
  enterVp(g0);
  try {
    return leaveVp(fn());
  } catch (err) {
    vpStack.pop();
    throw err;
  }
}
function vpCall(g0: Game, fn: () => Game): Game {
  if (vpStack.length) return fn();
  return watch(g0, fn);
}
function grantDeeds(g: Game, p: Player, parts: { n: number; line: string }[]): string {
  const lines: string[] = [];
  for (const part of parts) {
    if (part.n) p.vp += part.n;
    if (!part.line) continue;
    lines.push(part.line);
    if (part.n) noteCause(p, "deeds", part.n, part.line);
    else if (/Seal/.test(part.line)) noteCause(p, "seals", 1, part.line);
  }
  return lines.join(". ");
}
function addDeeds(g: Game, p: Player, n: number, why: string): string {
  if (!n) return "";
  const line = n > 0 ? `+${n} Deeds: ${why}` : `−${Math.abs(n)} Deeds: ${why}`;
  return grantDeeds(g, p, [{ n, line }]);
}
function captureBoard(g: Game) {
  g.shownTerror = g.terror;
  const clocks: Record<string, number> = {};
  for (const imp of g.imperatives) clocks[imp.id] = imp.clock;
  g.shownClocks = clocks;
}
function stepEmotion(p: Player, dir: number, g?: Game) {
  if (!p.companion) return;
  const order = ["hopeful", "calm", "anxious", "fearful", "desperate", "broken"] as const;
  let i = order.indexOf(p.companion.emotion);
  if (i < 0) i = 1;
  const before = i;
  i = clamp(i - dir, 0, order.length - 1);
  p.companion.emotion = order[i]!;
  if (g && dir < 0 && i > before && p.traits.includes("md-grief")) {
    hurt(g, p, 0, 1);
    log(g, "Others' Grief: −1 Sanity.");
  }
}
function standingResult(g: Game, p: Player, area: string, n: number): string {
  const name = AREA_NAME[area] ?? area;
  if (n > 0 && p.taint >= 6 && g.moods[area] === "sanctified") return `Standing in ${name} does not rise. Taint and a sanctified mood refuse it.`;
  const before = g.standing[area]?.[p.id] ?? 0;
  const hold = holdingDisc(p, area) ? 1 : 0;
  if (n > 0) {
    const after = Math.min(Math.max(0, 3 - hold), before + n);
    if (after === before) return `Standing in ${name} is already at its cap.`;
    return `Standing in ${name} ${before} → ${after}.`;
  }
  if (before + n >= 0) return `Standing in ${name} ${before} → ${before + n}.`;
  const infBefore = g.infamy[area]?.[p.id] ?? 0;
  const infAfter = Math.min(3, infBefore + 1);
  if (infAfter === infBefore) return `Standing in ${name} is at the floor (${before}). Infamy in ${name} is already at its cap.`;
  return `Standing in ${name} is at the floor (${before}). The loss becomes +1 Infamy in ${name} (${infBefore} → ${infAfter}).`;
}
function appendHarbour(g: Game, line: string) {
  const entry = [...g.nightLog].reverse().find((e) => /^Act \d+ ends$/.test(e.title));
  if (entry) entry.text = `${entry.text} ${line}`;
  else g.nightLog.push({ title: "Harbour Dues", text: line });
  log(g, line);
}
function novelMaterial(g: Game, p: Player) {
  if (!strong(p, "s_journal_xp") || p.flags.includes("novel-xp")) return;
  p.flags.push("novel-xp");
  p.xp += 1;
  log(g, "Material for the book: +1 XP.");
}
function addStanding(g: Game, p: Player, area: string, n: number, silent = false, skipRipple = false): string {
  const text = standingResult(g, p, area, n);
  if (n > 0 && p.taint >= 6 && g.moods[area] === "sanctified") {
    if (!silent) log(g, `${p.name}: ${text}`);
    return text;
  }
  const box = g.standing[area] ?? {};
  g.standing[area] = box;
  const hold = holdingDisc(p, area) ? 1 : 0;
  const before = box[p.id] ?? 0;
  if (n > 0) box[p.id] = Math.min(Math.max(0, 3 - hold), before + n);
  else if (before + n >= 0) box[p.id] = before + n;
  else {
    box[p.id] = 0;
    const inf = g.infamy[area] ?? {};
    g.infamy[area] = inf;
    const infBefore = inf[p.id] ?? 0;
    inf[p.id] = Math.min(3, infBefore + 1);
    if ((inf[p.id] ?? 0) > infBefore) noteInfamyGain(g, p, area);
  }
  if (!silent && text) log(g, `${p.name}: ${text}`);
  if (n > 0 && (box[p.id] ?? 0) > before) novelMaterial(g, p);
  if (n > 0 && area === "mayfair" && (box[p.id] ?? 0) > before && p.traits.includes("ar-patron")) {
    p.shillings += 1;
    log(g, "Club Committee: +1s for Mayfair Standing.");
  }
  if (g.season === "dissolution" && n > 0 && (area === "mayfair" || area === "city") && (box[p.id] ?? 0) > before) {
    p.shillings += 2;
    log(g, "Election patronage (+2s).");
  }
  if (n > 0 && !skipRipple && g.blocTension?.active && (area === g.blocTension.a || area === g.blocTension.b)) {
    const rival = area === g.blocTension.a ? g.blocTension.b : g.blocTension.a;
    const rivalBox = g.standing[rival] ?? {};
    g.standing[rival] = rivalBox;
    const beforeRival = rivalBox[p.id] ?? 0;
    if (beforeRival > 0) {
      rivalBox[p.id] = Math.max(0, beforeRival - 1);
      log(g, `Bloc Tension: favouring ${AREA_NAME[area] ?? area} cooled your standing in ${AREA_NAME[rival] ?? rival} (−1 Standing).`);
    } else if (!p.flags.includes(`bloc-note:${g.day}`)) {
      p.flags.push(`bloc-note:${g.day}`);
      log(g, `Bloc Tension: ${AREA_NAME[rival] ?? rival} noted your favour in ${AREA_NAME[area] ?? area}.`);
    }
  }
  return text;
}

function noteInfamyGain(g: Game, p: Player, area: string) {
  if (p.traits.includes("sg-watch") && (area === "docks" || area === "southwark") && p.shillings > 0) {
    loseMoney(p, 1);
    log(g, "River Police Warrant: −1s in bribes.");
  }
}
function holdingDisc(p: Player, area: string) {
  return p.holdings.some((id) => {
    const h = HOLDINGS.find((x) => x.id === id);
    if (!h) return false;
    if (h.site === "*") return false;
    return siteOf(h.site).area === area;
  });
}
function netDiscs(g: Game, p: Player, area: string) {
  return (g.standing[area]?.[p.id] ?? 0) + (holdingDisc(p, area) ? 1 : 0) - (g.infamy[area]?.[p.id] ?? 0);
}

function links(g: Game, from: string): { to: string; type: RouteType }[] {
  const s = siteOf(from);
  const out: { to: string; type: RouteType }[] = [];
  if (isLondon(s.area)) {
    for (const o of SITES) {
      if (o.area === s.area && o.id !== from && (!o.hidden || g.hidden[o.id])) out.push({ to: o.id, type: "street" });
    }
    for (const [a, b, type] of WALKS) {
      const dest = s.area === a ? b : s.area === b ? a : null;
      if (!dest) continue;
      for (const o of SITES) if (o.area === dest && (!o.hidden || g.hidden[o.id])) out.push({ to: o.id, type });
    }
    if (g.season === "freeze") {
      if (from === "L-DL3") {
        out.push({ to: "L-SB1", type: "walk" });
        out.push({ to: "L-DL1", type: "walk" });
      } else if (from === "L-SB1" || from === "L-DL1") {
        out.push({ to: "L-DL3", type: "walk" });
      }
    }
  }
  if (from === "E3") out.push({ to: "E4", type: "street" });
  if (from === "E4") out.push({ to: "E3", type: "street" });
  for (const e of EDGES) {
    if (e.type === "walk" || e.type === "river" || e.type === "street") continue;
    const other = e.a === from ? e.b : e.b === from ? e.a : null;
    if (other) out.push({ to: other, type: e.type });
  }
  const seen = new Set<string>();
  return out.filter((l) => {
    const k = l.to + l.type;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function riverToll(g: Game, p: Player, already: boolean): number {
  if (already || !p.traits.includes("sg-excise") || p.flags.includes("excise-cut")) return 0;
  return g.terror >= 10 ? 2 : 1;
}
function legCost(g: Game, p: Player, type: RouteType, cab: boolean, from = "", to = "", payCordon = false): { h: number; fare: number; hazard: boolean } {
  const w = g.weather.id;
  let h = 1;
  let fare = 0;
  if (type === "street") h = 1;
  else if (type === "walk") {
    h = cab ? 1 : 2;
    fare = cab ? 1 : 0;
    if (!cab && (p.traits.includes("dl-delicate") || p.traits.includes("cp-delicate"))) h += 1;
    const insideWhitechapel = !!from && !!to && areaOf(from) === "whitechapel" && areaOf(to) === "whitechapel";
    const weatherHour = !cab && (w === "rain" || w === "fog") && !has(p, "weather_hours") && !p.traits.includes("sm-iron") && !(vtId(g) === "H3-steps" && insideWhitechapel);
    const cordonHour = payCordon && !cab && g.season === "cordon" && !!from && !!to && areaOf(from) !== "docks" && areaOf(to) === "docks";
    const frostHour = !cab && g.season === "frost" && !!from && !!to && ((areaOf(from) === "southwark" && ["whitechapel", "mayfair", "docks", "city"].includes(areaOf(to))) || (areaOf(to) === "southwark" && ["whitechapel", "mayfair", "docks", "city"].includes(areaOf(from))));
    const equinoxHour = !cab && g.season === "equinox" && !!from && !!to && ((areaOf(from) === "docks" || areaOf(from) === "southwark" || areaOf(to) === "docks" || areaOf(to) === "southwark") && areaOf(from) !== areaOf(to));
    const roofFree = !cab && hasTrait(p, "ur-roof") && !p.flags.includes(`ur-roof:${g.act}`) && !!from && !!to && ((areaOf(from) === "whitechapel" && areaOf(to) === "southwark") || (areaOf(from) === "southwark" && areaOf(to) === "whitechapel"));
    const fogboat = !cab && hasTrait(p, "sg-fogboat") && (w === "fog" || w === "smog") && !p.flags.includes(`sg-fogboat:${g.act}`);
    const cabtail = cab && hasTrait(p, "ag-cabtail") && p.flags.includes(`moved-today:${g.day}`) && !p.flags.includes(`ag-cabtail:${g.day}`);
    const frozenCrossing = !cab && g.season === "freeze" && !!from && !!to && ((from === "L-DL3" && (to === "L-SB1" || to === "L-DL1")) || (to === "L-DL3" && (from === "L-SB1" || from === "L-DL1")));
    if (frozenCrossing) {
      h = 1;
      fare = 0;
    } else if (fogboat && weatherHour) {
      /* Blind-Fog Rowing ignores the weather hour */
    } else if (weatherHour || cordonHour || frostHour || equinoxHour) h += 1;
    if (roofFree) h = 0;
    if (cabtail) h = 0;
    if (!cab && from && to && areaOf(from) !== areaOf(to) && (isDistrictLockedDown(g, areaOf(from)) || isDistrictLockedDown(g, areaOf(to)))) h += 1;
    if (!cab && p.flags.includes("dist-walk") && from && to && areaOf(from) === "southwark" && areaOf(to) !== "southwark") h += 1;
    if (!cab && p.traits.includes("br-gout") && from && to && isLondon(areaOf(from)) && isLondon(areaOf(to)) && areaOf(from) !== areaOf(to)) h += 1;
    h = Math.min(4, h);
    if (cab && p.items.some((i) => i.id === "pass" && i.uses > 0)) fare = 0;
  } else if (type === "river") {
    h = 1;
    fare = 1;
    if (g.season === "freeze") h += 1;
  } else if (type === "rail") {
    h = 2;
    fare = 1;
  } else if (type === "packet") {
    h = 2;
    fare = 2;
  } else if (type === "steam") {
    h = 3;
    fare = 3;
  } else if (type === "expedition") {
    h = 3;
    fare = 2;
  }
  if (["rail", "packet", "steam"].includes(type) && skillOf(p, "navigation") >= 4) h = Math.max(1, h - 1);
  if ((has(p, "river_free") || p.companion?.id === "abel") && (type === "river" || type === "packet")) {
    fare = 0;
    h = Math.max(1, h - 1);
  }
  if (has(p, "steam_cut") && type === "steam") {
    h = Math.max(1, h - 1);
    fare = Math.max(0, fare - 1);
  }
  if (p.holdings.includes("shipping") && type === "steam") fare = Math.max(0, fare - 2);
  if (p.perks.includes("C7") && type === "steam") fare = Math.max(0, fare - 1);
  if (p.perks.includes("C3") && type === "expedition" && (siteOf(p.site).area === "polar" || type)) {
    /* applied when destination polar in confirm */
  }
  if (p.flags.includes("tide") && (type === "steam" || type === "packet")) {
    fare = 0;
    h = Math.max(1, h - 1);
  }
  if (p.flags.includes("cheap_ticket") && (type === "rail" || type === "packet")) fare = Math.max(0, fare - 1);
  if (w === "drizzle" && type === "expedition") {
    /* peril later */
  }
  if (vtId(g) === "G4-customs" && to && !isLondon(areaOf(to)) && siteOf(to).type === "port") fare += 1;
  if (hasTrait(p, "sm-barge") && from && areaOf(from) === "docks" && (type === "river" || (type === "walk" && cab))) fare += 1;
  if (hasTrait(p, "cp-manifest") && to && !isLondon(areaOf(to))) fare += 1;
  return { h, fare, hazard: type === "expedition" };
}

export function travelLabel(hours: number, legs: { type: string; from?: string; to?: string }[], weatherId: string, traits: string[], cab = false, season?: string): string {
  const walking = legs.some((l) => l.type === "walk") && !cab;
  const dest = legs.length ? legs[legs.length - 1]?.to : "";
  const fromOutside = legs.some((l) => !!l.from && areaOf(l.from) !== "docks");
  const cordon = walking && season === "cordon" && !!dest && areaOf(dest) === "docks" && fromOutside;
  const frost = walking && season === "frost" && legs.some((l) => !!l.from && !!l.to && ((areaOf(l.from) === "southwark" && ["whitechapel", "mayfair", "docks", "city"].includes(areaOf(l.to))) || (areaOf(l.to) === "southwark" && ["whitechapel", "mayfair", "docks", "city"].includes(areaOf(l.from)))));
  const weather = walking && (weatherId === "rain" || weatherId === "fog") && !traits.includes("weather_hours");
  const tags: string[] = [];
  if (cordon && weather) tags.push("+1 Hr: weather or cordon (only 1)");
  else if (cordon) tags.push("+1 Hr: the cordon");
  else if (frost) tags.push("+1 Hr: the frost");
  else if (walking && weatherId === "rain" && !traits.includes("weather_hours")) tags.push("+1 HR RAIN");
  else if (walking && weatherId === "fog" && !traits.includes("weather_hours")) tags.push("+1 HR FOG");
  if (walking && (traits.includes("dl-delicate") || traits.includes("cp-delicate"))) tags.push("DELICATE");
  if (season === "freeze" && legs.some((l) => l.type === "river")) tags.push("Icebound Thames +1h");
  if (season === "freeze" && legs.some((l) => !!l.from && !!l.to && ((l.from === "L-DL3" && (l.to === "L-SB1" || l.to === "L-DL1")) || (l.to === "L-DL3" && (l.from === "L-SB1" || l.from === "L-DL1"))))) tags.push("Frozen crossing (1h, 0s)");
  return `TRAVEL · ${hours}H${tags.length ? ` · ${tags.join(" · ")}` : ""}`;
}

export function travelLabelFor(g: Game, hours: number, legs: { type: string; from?: string; to?: string }[], cab = false): string {
  const base = travelLabel(hours, legs, g.weather.id, P(g)?.traits ?? [], cab, g.season);
  const walking = legs.some((l) => l.type === "walk") && !cab;
  const locked = walking && legs.some((l) => !!l.from && !!l.to && areaOf(l.from) !== areaOf(l.to) && (isDistrictLockedDown(g, areaOf(l.from)) || isDistrictLockedDown(g, areaOf(l.to))));
  return locked ? `${base} · (Lockdown +1h)` : base;
}

function applyDestinationCordon(g: Game, p: Player, plan: Plan, cab: boolean): Plan {
  if (cab || g.season !== "cordon" || areaOf(plan.site) !== "docks") return plan;
  if (!plan.legs.some((l) => l.type === "walk")) return plan;
  if (!plan.legs.some((l) => areaOf(l.from) !== "docks")) return plan;
  const w = g.weather.id;
  const weatherPaid = (w === "rain" || w === "fog") && !has(p, "weather_hours");
  if (weatherPaid) return plan;
  let idx = plan.legs.findIndex((l) => l.type === "walk" && areaOf(l.from) !== "docks" && areaOf(l.to) === "docks" && l.hours < 4);
  if (idx < 0) idx = plan.legs.findIndex((l) => l.type === "walk" && l.hours < 4);
  if (idx < 0) return plan;
  const legs = plan.legs.map((l, i) => (i === idx ? { ...l, hours: l.hours + 1 } : l));
  return { ...plan, hours: plan.hours + 1, legs };
}

export function plans(g: Game, cab: boolean): Plan[] {
  const p = P(g);
  if (!p?.alive) return [];
  const passBest = new Map<string, Plan>();
  const stopBest = new Map<string, Plan>();
  type Node = Plan;
  const q: Node[] = [{ site: p.site, hours: 0, fare: 0, legs: [] }];
  passBest.set(p.site, q[0]!);
  while (q.length) {
    q.sort((a, b) => a.hours - b.hours || a.fare - b.fare);
    const cur = q.shift()!;
    for (const link of links(g, cur.site)) {
      const cost = legCost(g, p, link.type, cab && link.type === "walk", cur.site, link.to, false);
      const toll = link.type === "river" ? riverToll(g, p, cur.legs.some((l) => l.type === "river")) : 0;
      const hours = cur.hours + cost.h + toll;
      const fare = cur.fare + cost.fare;
      if (hours > p.hours || fare > p.shillings) continue;
      const plan: Plan = {
        site: link.to,
        hours,
        fare,
        legs: [...cur.legs, { from: cur.site, to: link.to, type: link.type, hours: cost.h + toll, fare: cost.fare, hazard: cost.hazard }],
      };
      const shown = applyDestinationCordon(g, p, plan, cab);
      if (shown.hours <= p.hours && shown.fare <= p.shillings) {
        const prevStop = stopBest.get(shown.site);
        if (!prevStop || shown.hours < prevStop.hours || (shown.hours === prevStop.hours && shown.fare < prevStop.fare)) stopBest.set(shown.site, shown);
      }
      const prev = passBest.get(link.to);
      if (prev && (prev.hours < hours || (prev.hours === hours && prev.fare <= fare))) continue;
      passBest.set(link.to, plan);
      q.push(plan);
    }
  }
  const day = [...stopBest.values()].filter((pl) => pl.site !== p.site && pl.legs.length);
  const night: Plan[] = [];
  if (p.hours >= 1) {
    for (const link of links(g, p.site)) {
      if (!["steam", "packet", "expedition"].includes(link.type)) continue;
      const cost = legCost(g, p, link.type, false, p.site, link.to);
      if (cost.h <= p.hours) continue;
      if (cost.fare > p.shillings) continue;
      night.push({
        site: link.to,
        hours: p.hours,
        fare: cost.fare,
        overnight: true,
        legs: [{ from: p.site, to: link.to, type: link.type, hours: cost.h, fare: cost.fare, hazard: cost.hazard }],
      });
    }
  }
  return [...day, ...night].sort((a, b) => a.hours - b.hours);
}

export function confirmTravel(g0: Game, siteId: string, cab: boolean, stopShort: boolean, overnight = false): Game {
  return vpCall(g0, () => confirmTravelNow(g0, siteId, cab, stopShort, overnight));
}
function confirmTravelNow(g0: Game, siteId: string, cab: boolean, stopShort: boolean, overnight = false): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const plan = plans(g, cab).find((pl) => pl.site === siteId && !!pl.overnight === overnight);
  if (!plan) return g0;
  let use = plan;
  if (stopShort && p.traits.includes("cold") && use.legs.length > 1 && g.sites[use.site]?.manifestation) {
    const last = use.legs[use.legs.length - 1]!;
    use = {
      site: last.from,
      hours: use.hours - last.hours,
      fare: use.fare - last.fare,
      legs: use.legs.slice(0, -1),
      overnight: false,
    };
  }
  const onFoot = cab ? plans(g, false).find((pl) => pl.site === use.site && !!pl.overnight === !!use.overnight) : undefined;
  let hoursSpent = use.hours;
  let fareSpent = use.fare;
  if (p.traits.includes("kp-locks") && p.flags.includes(`night-fail:${g.day - 1}`) && !p.flags.includes(`kp-locks:${g.day}`)) {
    hoursSpent += 1;
    p.flags.push(`kp-locks:${g.day}`);
    log(g, "Checks Every Bolt Twice: +1 Hour.");
  }
  if (artBuff(p, "smuggler", g.day) && use.legs.some((l) => l.type === "river" || l.type === "packet")) {
    fareSpent = Math.max(0, fareSpent - 2);
    consumeArtBuff(p, "smuggler", g.day);
    log(g, "False Manifest. This water fare costs 2s less.");
  }
  if (p.flags.includes("crouch-ride") && use.legs.length) {
    const cut = Math.min(hoursSpent, use.legs[0]!.hours || 1);
    hoursSpent = Math.max(0, hoursSpent - cut);
    p.flags = p.flags.filter((f) => f !== "crouch-ride");
  }
  if (artBuff(p, "urchin", g.day) && isLondon(siteOf(use.site).area)) {
    hoursSpent = Math.max(0, hoursSpent - 1);
    fareSpent = 0;
    consumeArtBuff(p, "urchin", g.day);
    log(g, "Alleyway Shortcut. This London travel costs 0 Hours and 0s.");
  } else if (p.traits.includes("rp-cab") && isLondon(siteOf(use.site).area) && fareSpent > 0 && !p.flags.includes(`rp-cab:${g.day}`)) {
    p.flags.push(`rp-cab:${g.day}`);
    fareSpent = 0;
    log(g, "Expense Account. This London travel leg costs 0s.");
  }
  if (cab && isLondon(siteOf(use.site).area) && fareSpent > 0 && p.traits.includes("dl-coach") && !p.flags.includes("dl-coach-used")) {
    p.flags.push("dl-coach-used");
    fareSpent = 0;
    log(g, "Private Brougham. This London cab is free.");
  }
  if (cab && isLondon(siteOf(use.site).area) && fareSpent > 0 && p.traits.includes("ar-valet") && !p.flags.includes("ar-valet-day")) {
    p.flags.push("ar-valet-day");
    fareSpent = 0;
    log(g, "Discreet Valet. This London cab is free.");
  }
  if (p.flags.includes("art-captain-leg") && hoursSpent > 0) {
    hoursSpent = Math.max(0, hoursSpent - 1);
    p.flags = p.flags.filter((f) => f !== "art-captain-leg");
    log(g, "Dead Reckoning. This travel leg costs 1 Hour less.");
  }
  spendHours(g, p, hoursSpent, true);
  loseMoney(p, fareSpent);
  if (!cab && p.flags.includes("dist-walk") && use.legs.some((l) => l.type === "walk") && areaOf(p.site) === "southwark" && areaOf(use.site) !== "southwark") {
    p.flags = p.flags.filter((f) => f !== "dist-walk");
  }
  if (cab) {
    const changed = !onFoot || onFoot.hours !== use.hours || onFoot.fare !== use.fare;
    const covered = use.legs.some((l) => l.type === "walk" && l.fare === 0);
    if (changed && covered) {
      const pass = p.items.find((i) => i.id === "pass" && i.uses > 0);
      if (pass) {
        pass.uses -= 1;
        log(g, `Hansom Pass: the cab is free (${pass.uses} left).`);
      }
    }
  }
  if (p.flags.includes("tide")) p.flags = p.flags.filter((f) => f !== "tide");
  if (p.flags.includes("cheap_ticket")) p.flags = p.flags.filter((f) => f !== "cheap_ticket");
  if (areaOf(p.site) !== areaOf(use.site) && !p.flags.includes(`moved-today:${g.day}`)) p.flags.push(`moved-today:${g.day}`);
  if (!cab && hasTrait(p, "ur-roof") && !p.flags.includes(`ur-roof:${g.act}`) && ((areaOf(p.site) === "whitechapel" && areaOf(use.site) === "southwark") || (areaOf(p.site) === "southwark" && areaOf(use.site) === "whitechapel"))) {
    p.flags.push(`ur-roof:${g.act}`);
  }
  if (!cab && hasTrait(p, "sg-fogboat") && (g.weather.id === "fog" || g.weather.id === "smog") && !p.flags.includes(`sg-fogboat:${g.act}`)) {
    p.flags.push(`sg-fogboat:${g.act}`);
  }
  if (cab && hasTrait(p, "ag-cabtail") && p.flags.includes(`moved-today:${g.day}`) && !p.flags.includes(`ag-cabtail:${g.day}`)) {
    p.flags.push(`ag-cabtail:${g.day}`);
  }
  if (!cab && hasTrait(p, "dl-heels") && (g.weather.id === "rain" || g.weather.id === "fog") && p.shillings >= 2 && !p.flags.includes(`dl-heels:${g.day}`)) {
    p.flags.push(`dl-heels:${g.day}`);
    loseMoney(p, 1);
    log(g, "Silk Slippers on Cobbles: −1s.");
  }
  p.site = use.site;
  if (cab && g.sites[use.site]?.manifestation && itemUses(p, "cane") > 0 && itemUses(p, "pass") > 0) {
    p.flags.push(`syn-cab-cane:${g.day}:${use.site}`);
  }
  if (!p.visited.includes(use.site)) p.visited.push(use.site);
  const dest = siteOf(use.site);
  const fareBit = fareSpent ? `, −${fareSpent} shilling${fareSpent === 1 ? "" : "s"}` : "";
  log(g, `${p.name} travels to ${dest.name}: −${hoursSpent} hour${hoursSpent === 1 ? "" : "s"}${fareBit}.`);
  const waiveExcise = artBuff(p, "smuggler", g.day);
  const toll = use.legs.some((l) => l.type === "river") ? (waiveExcise ? 0 : riverToll(g, p, false)) : 0;
  if (waiveExcise && use.legs.some((l) => l.type === "river")) consumeArtBuff(p, "smuggler", g.day);
  if (toll) {
    log(g, toll === 2 ? "Excise Cutter +2 Hr" : "Excise Cutter +1 Hr");
    p.flags.push("excise-cut");
  }
  if (!cab && p.traits.includes("dl-delicate") && use.legs.some((l) => l.type === "walk")) {
    journal(g, p, "Delicate Constitution. Walks cost +1 Hour unless you take a cab.");
  }
  if (!cab && g.weather.id === "rain" && use.legs.some((l) => l.type === "walk")) {
    journal(g, p, "Driving Rain. Walks cost +1 Hour.");
  }
  if (!cab && g.weather.id === "fog" && use.legs.some((l) => l.type === "walk")) {
    journal(g, p, "Thick Fog. Walks cost +1 Hour.");
  }
  if (dest.gateway) {
    const region = isLondon(dest.area) ? "london" : dest.area;
    if (!p.portRegions.includes(region)) p.portRegions.push(region);
  }
  g.modal = null;
  if (!use.overnight && use.hours >= 1) p.flags.push("quiet-trip");
  if (use.overnight) {
    p.atSea = true;
    p.hours = 0;
    p.flags.push("arriving");
    journal(g, p, `I take the long way toward ${dest.name}. The night will spend itself without me.`);
    return endAction(g);
  }
  const hazards = use.legs.filter((l) => l.hazard);
  if (hazards.length && !strong(p, "s_hazard_pass") && skillOf(p, "survival") < 4) {
    p.flags = p.flags.filter((f) => f !== "quiet-trip");
    g.flags.push(`hazards:${hazards.length}`);
    return openHazard(g);
  }
  return land(g);
}

function openHazard(g: Game): Game {
  const approaches: Approach[] = [
    apx("A", "Read the country", "PER", "survival", g.weather.id === "drizzle" ? 2 : 0),
    apx("B", "Trust the instruments", "INT", "navigation", 0),
    apx("C", "Force a way through", "STR", "survival", 0),
  ];
  g.modal = {
    kind: "roll",
    title: "Expedition hazard",
    flavor: "The road is not a road. Something in the weather knows your name.",
    approaches,
    ctx: { type: "hazard" },
  };
  return g;
}
function apx(id: string, label: string, stat: Stat, skill: SkillId | undefined, diff: 0 | 2 | 3): Approach {
  return {
    id,
    label,
    test: { stat, ...(skill ? { skill } : {}), diff },
    full: [],
    complicated: [res({ health: -1 })],
    failure: [res({ health: -2 })],
  };
}

function dressApproaches(g: Game, approaches: Approach[], category?: Category): Approach[] {
  const p = g.players[g.active];
  if (!p) return approaches;
  const guns = skillOf(p, "firearms") >= 4;
  const mask = skillOf(p, "deception") >= 4 && !p.used.substitute;
  const ids = new Set(approaches.map((a) => a.id));
  const out = [...approaches];
  for (const a of approaches) {
    const test = a.test;
    if (!test || a.id.endsWith("-firearms") || a.id.endsWith("-deception")) continue;
    if (guns && category === "hostile" && test.skill === "intimidation") {
      const id = `${a.id}-firearms`;
      if (!ids.has(id)) {
        ids.add(id);
        out.push({ ...a, id, label: `${a.label} · Firearms`, test: { ...test, skill: "firearms" } });
      }
    }
    if (mask && test.stat === "CHA" && (test.skill === "etiquette" || test.skill === "streetwise")) {
      const id = `${a.id}-deception`;
      if (!ids.has(id)) {
        ids.add(id);
        out.push({ ...a, id, label: `${a.label} · Deception`, test: { ...test, skill: "deception" } });
      }
    }
  }
  return out.map((a) => {
    if (p.traits.includes("of-retreat") && (a.id === "evade" || a.id.startsWith("evade-"))) return { ...a, blocked: "Never Retreat" };
    return a;
  });
}

export function rollApproaches(g: Game): Approach[] {
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return [];
  return dressApproaches(g, modal.approaches, modal.category);
}

function land(g: Game): Game {
  const p = P(g);
  const st = g.sites[p.site]!;
  if (p.traits.includes("sg-cache") && siteOf(p.site).type === "port" && !p.flags.includes(`sg-cache:${g.act}`)) {
    p.flags.push(`sg-cache:${g.act}`);
    p.shillings += 2;
    log(g, "Dry Cache Under the Pier: +2s.");
  }
  applyPart3Land(g, p);
  const seen = g.seenToday[p.id] ?? [];
  if (st.manifestation) {
    p.flags = p.flags.filter((f) => f !== "quiet-trip");
    p.flags.push("free-fight");
    return openHorror(g);
  }
  if (st.state === "sanctified") {
    journal(g, p, `${siteOf(p.site).name} is sanctified. Nothing comes to the door.`);
    quietTravelFind(g);
    return endAction(g);
  }
  if (seen.includes(p.site)) {
    journal(g, p, "I have already been met here today.");
    quietTravelFind(g);
    return endAction(g);
  }
  g.seenToday[p.id] = [...seen, p.site];
  if (maybeTriggerUnsettlingEvent(g, landScope(g, p))) return g;
  const landed = openEncounter(g, "land");
  if (!landed.modal) offerStreetWitness(landed, P(landed));
  return landed;
}

function alreadySeen(g: Game, id: string): boolean {
  g.seenCards ??= [];
  if (g.seenCards.includes(id)) return true;
  const title = CARD_BY_ID[id]?.title;
  if (!title) return false;
  return g.seenCards.some((seen) => seen !== id && CARD_BY_ID[seen]?.title === title);
}

function pullDeck(g: Game, key: string): string | null {
  g.seenCards ??= [];
  const deck = (g.decks[key] ??= []);
  const tried = new Set<string>();
  let reshuffled = false;
  for (let spins = 0; spins < 64; spins++) {
    if (!deck.length) {
      const disc = g.discards[key] ?? [];
      if (!disc.length || reshuffled) return null;
      const back = shuffle(g.seed, [...disc]);
      g.seed = back.seed;
      deck.push(...back.arr);
      g.discards[key] = [];
      reshuffled = true;
    }
    const id = deck.shift();
    if (!id) return null;
    if (tried.has(id)) {
      g.discards[key] = [id, ...(g.discards[key] ?? [])];
      continue;
    }
    tried.add(id);
    if (!CARD_BY_ID[id]) continue;
    if (alreadySeen(g, id)) {
      g.discards[key] = [id, ...(g.discards[key] ?? [])];
      continue;
    }
    g.discards[key] = [id, ...(g.discards[key] ?? [])];
    return id;
  }
  return null;
}

function takeEncounter(g: Game, siteId: string): { id: string; elsewhere: boolean } | null {
  for (let guard = 0; guard < 24; guard++) {
    const id = pullDeck(g, siteId);
    if (!id) return null;
    const card = CARD_BY_ID[id];
    if (!card || card.site !== siteId) {
      if (card?.site && card.site !== siteId) {
        g.discards[siteId] = (g.discards[siteId] ?? []).filter((x) => x !== id);
        g.decks[card.site] = [...(g.decks[card.site] ?? []), id];
      }
      continue;
    }
    return { id, elsewhere: false };
  }
  return null;
}

function isHoldMind(cardId?: string) {
  if (!cardId) return false;
  const card = CARD_BY_ID[cardId];
  return !!card && card.site === "L-DL3" && card.title === "Hold your mind";
}
const HOLD_B_ODDS = "No roll. Costs 1 Sanity. No reward.";
const HOLD_LOOKED = "Hold your mind — Looked away. −1 Sanity.";
export function holdMindOption(cardId: string | undefined, approach: { id: string; label: string }): { name: string; line: string } | null {
  if (!isHoldMind(cardId)) return null;
  if (approach.id === "A") return { name: "Hold your mind", line: approach.label };
  if (approach.id === "B") return { name: "Look away and wade on", line: approach.label };
  return null;
}

function openEncounter(g: Game, _why: string, toll?: Toll): Game {
  const p = P(g);
  const drawn = takeEncounter(g, p.site);
  if (!drawn || !CARD_BY_ID[drawn.id]) {
    journal(g, p, "Nothing new stirs here today.");
    quietTravelFind(g);
    g.modal = null;
    return endAction(g);
  }
  p.flags = p.flags.filter((f) => f !== "quiet-trip");
  const card = CARD_BY_ID[drawn.id]!;
  let flavor = drawn.elsewhere && card.elsewhere ? card.elsewhere : card.flavor;
  g.seenCards ??= [];
  if (!g.seenCards.includes(card.id)) g.seenCards.push(card.id);
  p.flags = p.flags.filter((f) => f !== "tide-live");
  if (isHoldMind(card.id)) {
    const again = p.flags.includes("tide-voice");
    if (again) {
      p.flags.push("tide-live");
      flavor = `${flavor} You know that voice now.`;
    } else p.flags.push("tide-voice");
  }
  g.modal = {
    kind: "roll",
    title: card.title,
    flavor,
    category: card.category,
    approaches: card.approaches,
    cardId: card.id,
    ctx: { type: "encounter" },
    ...(toll ? { toll } : {}),
  };
  return g;
}

function openHorror(g: Game): Game {
  const p = P(g);
  const man = manifest(g);
  const horror = man?.horror ?? 0;
  const mid = Math.ceil(horror / 2);
  const hold = {
    ...apx("A", "Hold your mind", "WIL", undefined, 0),
    stakeText: {
      full: "It does not get in.",
      complicated: `−1 Health, and −${mid} Sanity.`,
      failure: `−2 Health, and −${horror} Sanity.`,
    },
  };
  const approaches = [hold];
  if (p.traits.includes("sm-jaw") && !p.flags.includes("jaw-used")) {
    approaches.push({
      ...hold,
      id: "jaw",
      label: "Lantern-Jawed Calm · Strength alone. Still a roll. It cannot become an automatic Full Success.",
      test: { stat: "STR", diff: 0 },
    });
  }
  g.modal = {
    kind: "roll",
    title: man?.name ?? "A presence",
    flavor: man?.text ?? "It is already looking.",
    category: "hostile",
    approaches,
    ctx: { type: "horror" },
  };
  return g;
}
function manifest(g: Game): ManifestDef | null {
  const id = g.sites[P(g).site]?.manifestation?.id;
  return MANIFESTS.find((m) => m.id === id) ?? null;
}

export function openConfront(g: Game, toll?: Toll): Game {
  const p = P(g);
  const man = manifest(g);
  const free = p.flags.includes("free-fight");
  const hours = free ? 0 : (toll?.hours ?? 1);
  const costBit = hours === 0 ? "no hour" : `${hours} hour${hours === 1 ? "" : "s"}`;
  const tag = (label: string) => `${label} · ${costBit}`;
  const stake = (id: string) => (man ? confrontStake(g, p, man, id) : { full: "Nothing here has a face.", complicated: "Nothing here has a face.", failure: "Nothing here has a face." });
  const approaches: Approach[] = [
    {
      id: "force",
      label: tag("Force it back"),
      test: { stat: "STR", skill: skillOf(p, "firearms") >= skillOf(p, "intimidation") ? "firearms" : "intimidation", diff: 0 },
      full: [],
      complicated: [],
      failure: [],
      stakeText: stake("force"),
    },
    { id: "ward", label: tag("Ward it"), test: { stat: "WIL", skill: "occult", diff: 0 }, full: [], complicated: [], failure: [], stakeText: stake("ward") },
    { id: "evade", label: tag("Evade"), test: { stat: "PER", skill: "stealth", diff: 0 }, full: [], complicated: [], failure: [], stakeText: stake("evade") },
  ];
  if (man?.human) approaches.splice(2, 0, { id: "unmask", label: tag("Unmask"), test: { stat: "INT", skill: "forensics", diff: 0 }, full: [], complicated: [], failure: [], stakeText: stake("unmask") });
  const shown = p.traits.includes("sm-tread") ? approaches.filter((a) => a.id !== "evade") : approaches;
  if (p.traits.includes("of-retreat")) {
    for (const a of shown) if (a.id === "evade") a.blocked = "Never Retreat";
  }
  const charge = hours > 0 ? { ...(toll ?? {}), hours } : undefined;
  g.modal = {
    kind: "roll",
    title: man?.name ?? "Confrontation",
    flavor: man ? "Choose how you meet it." : "Nothing here has a face to confront.",
    category: "hostile",
    approaches: shown,
    ctx: { type: "confront", key: "force" },
    ...(charge ? { toll: charge } : {}),
  };
  return g;
}

function confrontStake(g: Game, p: Player, man: ManifestDef, id: string) {
  const already = g.sites[p.site]?.manifestation?.hits ?? 0;
  const tough = man.id === "wraith" && g.weather.id === "fog" ? man.tough + 1 : man.tough;
  const forensic = !!(man.human && strong(p, "s_human_f"));
  const extra = id === "force" && (skillOf(p, "firearms") >= 4 || has(p, "confront_hit") || p.companion?.id === "pryce") && !p.flags.includes("fought");
  const failSan = weak(p, "w_confront_fail") ? 1 : 0;
  const fail = `No hit. −${man.harm} Health${failSan ? ` and −${failSan} Sanity` : ""}. It remains.`;
  const end = (hits: number, asFull = false) => {
    if (man.id === "wraith") {
      if (asFull && hits > 0) return ` It is banished: +${man.trophy} deeds${forensic ? ", +1 Forensic" : ""}.`;
      return " It remains. Only a full success banishes the Fog-Wraith.";
    }
    if (already + hits >= tough) return ` It is banished: +${man.trophy} deeds${forensic ? ", +1 Forensic" : ""}.`;
    if (!hits) return " It remains.";
    return ` It remains.`;
  };
  if (id === "evade") {
    const nxt = links(g, p.site)[0];
    const slip = nxt ? `You slip away to ${siteOf(nxt.to).name}. No harm.` : "There is nowhere to slip. You stay, and it does not strike.";
    return { full: slip, complicated: slip, failure: fail };
  }
  const hitWord = (n: number) => (n === 0 ? "No hit" : `${n} hit${n === 1 ? "" : "s"}`);
  const fullHits = 1 + (extra ? 1 : 0);
  const midHits = man.veil && id === "force" ? 0 : 1;
  const midHarm = Math.max(0, man.harm - 1);
  const harmBit = midHarm ? ` −${midHarm} Health.` : " No harm.";
  if (id === "force" && man.veil) {
    return {
      full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
      complicated: `No hit. Against a spirit, complicated Force does not land. A ward still would.${harmBit}${end(0)}`,
      failure: fail,
    };
  }
  if (man.veil && id !== "evade") {
    return {
      full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
      complicated: `${hitWord(midHits)}. A ward still lands on a complicated success, where Force would not.${harmBit}${end(midHits)}`,
      failure: fail,
    };
  }
  return {
    full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
    complicated: `${hitWord(midHits)}.${harmBit}${end(midHits)}`,
    failure: fail,
  };
}

function judgeFace(score: number, peril: number, face: number): "full" | "complicated" | "failure" {
  const total = face + peril;
  let outcome: "full" | "complicated" | "failure" = score > total ? "full" : score === total || score === total - 1 ? "complicated" : "failure";
  if (face === 1 && outcome === "failure") outcome = "complicated";
  if (face === 12) outcome = "failure";
  return outcome;
}

function strainTextOf(why: "" | "skill" | "stat" | "both") {
  if (why === "skill") return "Strain −2: same skill as your last test";
  if (why === "stat") return "Strain −2: same stat as your last test";
  if (why === "both") return "Strain −2: same stat and skill as your last test";
  return "";
}

export function faceMemoryOf(p: Player, faceId: string): "warm" | "cold" | null {
  if (p.flags.includes(`face-mem:${faceId}:warm`)) return "warm";
  if (p.flags.includes(`face-mem:${faceId}:cold`)) return "cold";
  return null;
}

function setFaceMemory(p: Player, faceId: string, mem: "warm" | "cold") {
  p.flags = p.flags.filter((f) => f !== `face-mem:${faceId}:warm` && f !== `face-mem:${faceId}:cold`);
  p.flags.push(`face-mem:${faceId}:${mem}`);
}

function preparedSkillOf(p: Player): SkillId | null {
  const flag = p.flags.find((f) => f.startsWith("prepared:"));
  const id = flag?.slice("prepared:".length) as SkillId | undefined;
  return id && SKILL_NAME[id] ? id : null;
}

function spendPrepared(p: Player, approach: Approach | undefined) {
  const skill = approach?.test?.skill;
  if (skill && p.flags.includes(`prepared:${skill}`)) p.flags = p.flags.filter((f) => f !== `prepared:${skill}`);
}

function spendCabCane(g: Game, p: Player, ctx: RollCtx, approach: Approach | undefined) {
  if (!approach?.test) return;
  if (ctx.type !== "confront" && ctx.type !== "horror") return;
  const cabCane = p.flags.find((f) => f.startsWith(`syn-cab-cane:${g.day}:${p.site}`));
  if (cabCane) p.flags = p.flags.filter((f) => f !== cabCane);
}

function spendColdClarity(g: Game, p: Player, approach: Approach | undefined) {
  if (g.season === "freeze" && approach?.test?.skill === "investigation" && !p.flags.includes(`freeze-clarity:${g.day}`)) {
    p.flags.push(`freeze-clarity:${g.day}`);
  }
}

function spendCastRollFlags(g: Game, p: Player, modal: { ctx: RollCtx }, approach: Approach | undefined) {
  if (!approach?.test) return;
  const test = approach.test;
  if (leadSiteId(g) === p.site && !p.flags.includes("lead-used")) p.flags.push("lead-used");
  if (p.flags.includes("quiet-next")) p.flags = p.flags.filter((f) => f !== "quiet-next");
  const perilHere = p.flags.find((f) => f.startsWith("dist-peril:"));
  if (perilHere && areaOf(p.site) === perilHere.slice("dist-peril:".length)) p.flags = p.flags.filter((f) => f !== perilHere);
  if (p.flags.includes("advantage")) p.flags = p.flags.filter((f) => f !== "advantage");
  if (p.flags.includes("disadvantage")) p.flags = p.flags.filter((f) => f !== "disadvantage");
  if (artBuff(p, "scholar", g.day) && (test.stat === "LOR" || test.skill === "ancient")) consumeArtBuff(p, "scholar", g.day);
  if (artBuff(p, "occultist", g.day) && (test.skill === "occult" || test.skill === "ancient" || approach.id === "ward" || approach.id === "banish" || modal.ctx.type === "ritual")) consumeArtBuff(p, "occultist", g.day);
  if (artBuff(p, "inspector", g.day) && !(approach.cost?.s)) consumeArtBuff(p, "inspector", g.day);
  if (artBuff(p, "officer", g.day) && (modal.ctx.type === "confront" || approach.id === "force" || modal.ctx.type === "hazard")) consumeArtBuff(p, "officer", g.day);
  if (artBuff(p, "medium", g.day) && (test.skill === "mesmerism" || test.skill === "occult")) consumeArtBuff(p, "medium", g.day);
  if (artBuff(p, "antiquarian", g.day) && (test.skill === "investigation" || test.skill === "ancient")) consumeArtBuff(p, "antiquarian", g.day);
  if (artBuff(p, "apothecary", g.day) && (test.skill === "medicine" || test.stat === "WIL")) consumeArtBuff(p, "apothecary", g.day);
  if (artBuff(p, "agent", g.day) && (test.skill === "investigation" || test.skill === "stealth")) consumeArtBuff(p, "agent", g.day);
  if (artBuff(p, "keeper", g.day) && (test.skill === "intimidation" || test.skill === "mesmerism" || modal.ctx.type === "calm")) consumeArtBuff(p, "keeper", g.day);
  consumePart3ArtPlus(p, test.stat, test.skill, modal.ctx, approach);
  if (p.traits.includes("of-quarter") && test.skill === "survival" && (modal.ctx.type === "hazard" || modal.ctx.type === "encounter") && !p.flags.includes(`of-quarter:${g.act}`)) p.flags.push(`of-quarter:${g.act}`);
  consumeV1412RollFlags(g, p, test.stat, test.skill, modal.ctx);
  if (p.traits.includes("md-trance") && p.flags.includes(`night-fail:${g.day - 1}`) && !p.flags.includes(`md-trance-done:${g.day}`)) p.flags.push(`md-trance-done:${g.day}`);
  if (p.flags.includes("brandy-1")) p.flags = p.flags.filter((f) => f !== "brandy-1");
  const omenReady = `watch-omen-ready:${p.site}:${g.day}`;
  if (p.flags.includes(omenReady)) p.flags = p.flags.filter((f) => f !== omenReady);
  if (approach.id === "jaw" && !p.flags.includes("jaw-used")) p.flags.push("jaw-used");
}

function spendAcceptedRoll(g: Game, p: Player, modal: { ctx: RollCtx }, approach: Approach | undefined) {
  spendPrepared(p, approach);
  spendCabCane(g, p, modal.ctx, approach);
  spendColdClarity(g, p, approach);
  spendCastRollFlags(g, p, modal, approach);
}

function prepareTest(g: Game, approach: Approach, lead: boolean, ctx: RollCtx, category?: Category, stance: FightStance = "hold") {
  const p = P(g);
  let adv = false;
  let dis = false;
  if (p.flags.includes("advantage")) adv = true;
  if (p.flags.includes("disadvantage")) dis = true;
  if (ctx.type === "hazard" && (has(p, "hazard_adv") || p.relics.includes("compass_ice"))) adv = true;
  if (ctx.type === "horror" && (strong(p, "s_horror_adv") || p.traits.includes("older"))) adv = true;
  if (lead && p.companion && p.companion.bond >= 3 && !p.used.reroll) adv = true;
  if (artBuff(p, "occultist", g.day) && approach.test && (approach.test.skill === "occult" || approach.test.skill === "ancient" || approach.id === "ward" || approach.id === "banish" || ctx.type === "ritual")) adv = true;
  if (adv && dis) {
    adv = false;
    dis = false;
  }
  const test = approach.test;
  if (!test) {
    return { tested: false as const, score: 0, forYou: [] as string[], against: [] as string[], peril: 0, perilLines: [] as string[], penalties: [] as string[], adv, dis, strain: false, strainWhy: "" as const, strainText: "" };
  }
  const broken = explainScore(g, p, test.stat, test.skill, { lead, force: approach.id === "force", ward: approach.id === "ward", hazard: ctx.type === "hazard", human: humanFaced(g, ctx), encounter: ctx.type === "encounter", confront: ctx.type === "confront" || ctx.type === "antagonist", cleanse: ctx.type === "ritual" && ctx.ritual === "cleanse", horror: ctx.type === "horror", friendly: category === "friendly", hire: false, imp: ctx.type === "imp", calm: ctx.type === "calm", ritual: ctx.type === "ritual", face: ctx.type === "face", evade: approach.id === "evade", search: ctx.type === "site", omen: approach.id === "ward" || g.omenSite === p.site, event: !!(ctx as { unsettlingId?: string }).unsettlingId || ctx.type === "encounter", breach: (ctx.type === "confront" || ctx.type === "horror") && !!manifest(g) });
  const peri = explainPeril(g, p, test.diff, {
    category,
    stat: test.stat,
    skill: test.skill,
    threat: ctx.type === "confront" || ctx.type === "horror" ? (manifest(g)?.threat ?? 0) : 0,
    hazard: ctx.type === "hazard",
    force: approach.id === "force",
    action: ctx.type,
    hush: g.modal?.kind === "roll" && isHoldMind(g.modal.cardId) && approach.id === "A",
    ward: approach.id === "ward",
  });
  const penalties = broken.lines.filter((l) => /−\d/.test(l));
  const prev = p.lastTest;
  const repeats = !!prev && (prev.stat === test.stat || (!!test.skill && prev.skill === test.skill));
  const strain = !p.flags.includes("rerolling") && repeats;
  let strainWhy: "" | "skill" | "stat" | "both" = "";
  if (strain && prev) {
    const sameStat = prev.stat === test.stat;
    const sameSkill = !!test.skill && prev.skill === test.skill;
    strainWhy = sameStat && sameSkill ? "both" : sameSkill ? "skill" : "stat";
  }
  const strainText = strainTextOf(strainWhy);
  let score = strain ? broken.score - 2 : broken.score;
  const forYou = broken.lines.filter((l) => !/−\d/.test(l));
  if (leadSiteId(g) === p.site && !p.flags.includes("lead-used")) {
    score += 1;
    forYou.push("TODAY'S LEAD +1");
  }
  if (deedPressureBonus(g, p, ctx)) {
    score += 1;
    forYou.push("Whispers in the Vestry +1");
  }
  if (p.flags.includes("deed-tier:3") && ctx.type === "imp" && ctx.stageIndex >= 3) {
    score += 1;
    forYou.push("London Wakes +1");
  }
  if (p.flags.includes("quiet-next")) {
    score += 1;
    forYou.push("Street rumour: +1");
  }
  const cabCane = p.flags.find((f) => f.startsWith(`syn-cab-cane:${g.day}:${p.site}`));
  if (cabCane && (ctx.type === "confront" || ctx.type === "horror")) {
    score += 1;
    forYou.push("Sword-Cane + Hansom Pass +1");
  }
  if (test.skill && p.flags.includes(`prepared:${test.skill}`)) {
    score += 1;
    forYou.push(`Prepared: ${SKILL_NAME[test.skill]} +1`);
  }
  const perilArea = p.flags.find((f) => f.startsWith("dist-peril:"))?.slice("dist-peril:".length);
  if (perilArea && areaOf(p.site) === perilArea) {
    peri.total += 1;
    peri.lines.push(perilArea === "docks" ? "Night in the Docks: +1 Peril" : "Night in Whitechapel: +1 Peril");
  }
  const against = [...penalties];
  if (strain) against.push(strainText);
  against.push(...peri.lines);
  if (ctx.type === "confront" && approach.test && approach.id !== "evade") {
    if (stance === "press") {
      score += 1;
      forYou.push("Stance: Press (+1)");
    } else if (stance === "give-ground") {
      score -= 1;
      against.push("Stance: Give Ground (−1)");
    }
  }
  if (ctx.type === "face" && faceMemoryOf(p, ctx.faceId) === "cold") {
    const line = `${FACE_BY_ID[ctx.faceId].short} remembers how you pressed: −1`;
    score -= 1;
    against.push(line);
  }
  if (g.modal?.kind === "roll" && isHoldMind(g.modal.cardId) && approach.id === "A" && p.flags.includes("tide-live")) {
    forYou.push("You know that voice now.");
    return { tested: true as const, score: score + 1, forYou, against, peril: peri.total, perilLines: peri.lines, penalties, adv, dis, strain, strainWhy, strainText };
  }
  return { tested: true as const, score, forYou, against, peril: peri.total, perilLines: peri.lines, penalties, adv, dis, strain, strainWhy, strainText };
}

function namedWeatherMood(lines: string[]) {
  return lines.filter((l) => /^(Fog|Rain|Clear & Cold|Tense|Desperate|Fearful|Apathetic|Corrupted|Isolation|Isolated|Blighted)(?::| )/.test(l));
}
function bareStat(line: string) {
  return /^(STR|PER|INT|WIL|CHA|LOR) \d+$/.test(line);
}
function previewBasis(g: Game, approach: Approach, modal: { ctx: RollCtx }): Game {
  const basis = clone(g);
  if (approach.test && g.terror >= 12 && modal.ctx.type === "imp" && modal.ctx.stageIndex === 3) {
    hurt(basis, P(basis), 0, 2);
  }
  return basis;
}

function countOutcomes(score: number, peril: number, adv: boolean, dis: boolean) {
  let full = 0;
  let complicated = 0;
  let failure = 0;
  const add = (face: number) => {
    const outcome = judgeFace(score, peril, face);
    if (outcome === "full") full += 1;
    else if (outcome === "complicated") complicated += 1;
    else failure += 1;
  };
  const two = adv || dis;
  if (two) {
    for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) add(adv ? Math.min(a, b) : Math.max(a, b));
  } else {
    for (let face = 1; face <= 12; face++) add(face);
  }
  return { full, complicated, failure, two };
}

function shownOutOf12(counts: { full: number; complicated: number; failure: number }, two: boolean) {
  if (!two) return { full: counts.full, complicated: counts.complicated, failure: counts.failure };
  const shown = {
    full: Math.round((counts.full / 144) * 12),
    complicated: Math.round((counts.complicated / 144) * 12),
    failure: Math.round((counts.failure / 144) * 12),
  };
  const sum = shown.full + shown.complicated + shown.failure;
  if (sum !== 12) {
    const keys = (["full", "complicated", "failure"] as const).slice().sort((a, b) => shown[b] - shown[a]);
    shown[keys[0]!] += 12 - sum;
  }
  return shown;
}

function oddsLine(shown: { full: number; complicated: number; failure: number }) {
  return `Full Success ${shown.full} in 12, Complicated ${shown.complicated} in 12, Fail ${shown.failure} in 12.`;
}

export function previewRoll(g: Game, approachId: string, lead: boolean, stance: FightStance = "hold"): { odds: string; forYou: string[]; against: string[]; tested: boolean } {
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return { odds: "", forYou: [], against: [], tested: false };
  const approach = dressApproaches(g, modal.approaches, modal.category).find((a) => a.id === approachId);
  if (!approach) return { odds: "", forYou: [], against: [], tested: false };
  const basis = previewBasis(g, approach, modal);
  const prep = prepareTest(basis, approach, lead, modal.ctx, modal.category, stance);
  const hold = isHoldMind(modal.cardId);
  if (!prep.tested) {
    if (hold && approach.id === "B") return { odds: HOLD_B_ODDS, forYou: [], against: [], tested: false };
    return { odds: "No roll. It succeeds.", forYou: [], against: [], tested: false };
  }
  const counts = countOutcomes(prep.score, prep.peril, prep.adv, prep.dis);
  const shown = shownOutOf12(counts, counts.two);
  const named = hold && approach.id === "A"
    ? [...prep.forYou.filter((l) => !bareStat(l)), ...prep.against].map((l) => l.replace(/\.+$/, ""))
    : namedWeatherMood([...prep.forYou, ...prep.against]);
  const odds = oddsLine(shown);
  return { odds: named.length ? `${odds} ${named.join(". ")}.` : odds, forYou: prep.forYou, against: prep.against, tested: true };
}

export function rollAnatomy(
  g: Game,
  approachId: string,
  lead: boolean,
  stance: FightStance = "hold",
): { score: number; peril: number; bands: { full: number[]; complicated: number[]; failure: number[] }; adv: boolean; dis: boolean } | null {
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return null;
  const approach = dressApproaches(g, modal.approaches, modal.category).find((a) => a.id === approachId);
  if (!approach) return null;
  const basis = previewBasis(g, approach, modal);
  const prep = prepareTest(basis, approach, lead, modal.ctx, modal.category, stance);
  if (!prep.tested) return null;
  const bands = { full: [] as number[], complicated: [] as number[], failure: [] as number[] };
  if (!prep.adv && !prep.dis) {
    for (let face = 1; face <= 12; face++) bands[judgeFace(prep.score, prep.peril, face)].push(face);
  }
  return { score: prep.score, peril: prep.peril, bands, adv: prep.adv, dis: prep.dis };
}

const PHEN_TAIL = "Full Success: +3 Deeds, a Seal, and a look at what comes next. Complicated: +2 Deeds and −1 Health, no Seal. Either one answers it. Fail: −2 Health, and it stays.";
const PHEN_LAST = "This stakes your last Arcane: a Full or Complicated result breaks your complete Casebook set (−3 Deeds).";
const PHEN_SOME = "This stakes 1 Arcane, spent only on a Full or Complicated result.";
const PHEN_WARN = "A Full or Complicated result spends your last Arcane and breaks your complete Casebook set (−3 Deeds). A Fail keeps both, but costs 2 Health.";
function isPhenomenon(modal: { kind?: string; title?: string; ctx?: { type?: string } } | null | undefined) {
  return !!modal && modal.kind === "roll" && modal.ctx?.type === "pressure" && modal.title === "A Strange Phenomenon";
}
export function phenomenonCopy(g: Game, approachId: string): { odds: string; stake: string; warn: string } | null {
  const modal = g.modal;
  if (!isPhenomenon(modal) || modal?.kind !== "roll") return null;
  const base = previewRoll(g, approachId, false);
  if (!base.odds) return null;
  const last = breaksCasebook(P(g), { A: 1 });
  return {
    odds: `Odds: ${base.odds.replace(/\.$/, "")}. ${PHEN_TAIL}`,
    stake: last ? PHEN_LAST : PHEN_SOME,
    warn: last ? PHEN_WARN : "",
  };
}
type ForcedTier = "full" | "complicated" | "failure";
let armedRoll: ForcedTier | null = null;
let armedNightFace: number | null = null;
export function debugNextRoll(which: ForcedTier | null) {
  armedRoll = which;
  return armedRoll;
}
export function nextRollArmed() {
  return armedRoll;
}
/** The next Night Roll's raw d20, before the watch's +2 or −2. One use, then it clears. A reload clears it because it is not saved. */
export function debugNightFace(n: number | null) {
  if (n === null || !Number.isFinite(n)) {
    armedNightFace = null;
    return null;
  }
  const face = Math.floor(n);
  if (face < 1 || face > 20) return armedNightFace;
  armedNightFace = face;
  return armedNightFace;
}
export function nightFaceArmed() {
  return armedNightFace;
}
function takeNightFace() {
  const face = armedNightFace;
  armedNightFace = null;
  return face;
}
function takeNextRoll() {
  const which = armedRoll;
  armedRoll = null;
  return which;
}
function faceForOutcome(score: number, peril: number, want: ForcedTier) {
  for (let face = 1; face <= 12; face++) if (judgeFace(score, peril, face) === want) return face;
  return want === "failure" ? 12 : 1;
}

export function cast(g0: Game, approachId: string, lead: boolean, stance: FightStance = "hold"): Game {
  const g = clone(g0);
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return g0;
  const p = P(g);
  modal.approaches = dressApproaches(g, modal.approaches, modal.category);
  const approach = modal.approaches.find((a) => a.id === approachId);
  if (!approach || approach.blocked) return g0;
  if (approach.id.endsWith("-deception")) p.used.substitute = true;
  if (!canPay(p, inspectorWaive(p, g.day, approach.cost))) return g0;
  if (isPhenomenon(modal) && !g.flags.includes("phen-go") && breaksCasebook(p, { A: 1 })) {
    if (setAsideConfront(g)) return g0;
    modal.picked = approachId;
    g.pending = modal;
    g.modal = {
      kind: "fork",
      title: "A Strange Phenomenon",
      text: PHEN_WARN,
      options: [
        { id: lead ? "phen-roll:1" : "phen-roll", label: "Roll", detail: approach.label },
        { id: "phen-back", label: "Back out", detail: "No roll. Nothing is spent." },
      ],
    };
    return g;
  }
  if (g.flags.includes("phen-go")) g.flags = g.flags.filter((f) => f !== "phen-go");
  if (modal.ctx.type === "confront" && !modal.tollPaid) {
    if (p.flags.includes("free-fight")) p.flags = p.flags.filter((f) => f !== "free-fight");
    else {
      const hours = modal.toll?.hours ?? 1;
      if (hours > 0) {
        const paid = paidHours(g, hours, p);
        if (p.hours < paid) return g0;
        takeHours(g, p, hours, true);
        log(g, `${p.name} spends ${paid} hour${paid === 1 ? "" : "s"}. Hours left ${p.hours}.`);
      }
    }
    modal.tollPaid = true;
  }
  if (approach.test && g.terror >= 12 && modal.ctx.type === "imp" && modal.ctx.stageIndex === 3) hurt(g, p, 0, 2);
  modal.stance = stance;
  const prep = prepareTest(g, approach, lead, modal.ctx, modal.category, stance);
  if (prep.tested && approach.test) {
    const test = approach.test;
    if (p.flags.includes("rerolling")) p.flags = p.flags.filter((f) => f !== "rerolling");
    const forced = takeNextRoll();
    let seed = g.seed;
    const dice: number[] = [];
    let face = 1;
    if (forced) {
      face = faceForOutcome(prep.score, prep.peril, forced);
      dice.push(face);
    } else {
      const a = d12(seed);
      seed = a.seed;
      dice.push(a.n);
      face = a.n;
      if (prep.adv || prep.dis) {
        const b = d12(seed);
        seed = b.seed;
        dice.push(b.n);
        face = prep.adv ? Math.min(a.n, b.n) : Math.max(a.n, b.n);
      }
      g.seed = seed;
    }
    let outcome = judgeFace(prep.score, prep.peril, face);
    if (forced && outcome !== forced) outcome = forced;
    if (face === 12) noteTerm(g, p, "natural12");
    p.lastTest = { stat: test.stat, ...(test.skill ? { skill: test.skill } : {}), action: modal.ctx.type };
    const word = outcome === "full" ? "Full Success" : outcome === "complicated" ? "Complicated" : "Fail";
    const kept = prep.adv ? ("lower" as const) : prep.dis ? ("higher" as const) : undefined;
    const dieFace = dice.length > 1 ? `d12 ${prep.adv ? "advantage, keep lower" : "disadvantage, keep higher"}: ${dice[0]} and ${dice[1]} → ${face}.` : `d12 → ${face}.`;
    const named = namedWeatherMood([...prep.forYou, ...prep.against]);
    const dieBit = named.length ? `${dieFace} ${named.join(". ")}.` : dieFace;
    const sum = prep.forYou.filter((l) => !/does not stack|add at most/.test(l)).join(" + ");
    const penMath = prep.penalties
      .map((l) => {
        const n = l.match(/−(\d+)/);
        return n ? `− ${n[1]}` : "";
      })
      .filter(Boolean)
      .join(" ");
    const left = [sum, penMath, prep.strain ? "− 2" : ""].filter(Boolean).join(" ");
    const strainBit = prep.strain ? ` ${prep.strainText}.` : "";
    const penBit = prep.penalties.length ? ` ${prep.penalties.join(". ")}.` : "";
    const extra = `${penBit}${strainBit}`.trim();
    const score = prep.score;
    const peril = prep.peril;
    const core = peril
      ? `${dieBit} ${left} = Score ${score} vs Target ${face + peril} (die ${face} + Peril ${peril}): ${word}`
      : `${dieBit} ${left} = Score ${score} vs Target ${face} (die ${face}): ${word}`;
    modal.view = {
      approachId,
      die: face,
      dice,
      peril,
      score,
      total: face + peril,
      outcome,
      ...(kept ? { kept } : {}),
      perilLines: prep.perilLines,
      againstLines: prep.against,
      scoreLines: prep.forYou,
      notes: [],
      formula: extra ? `${core}. ${extra}` : core,
    };
    if (face === 12 && (g.terror >= 10 || weak(p, "w_natural12"))) {
      modal.view.glitch = g.terror >= 10 ? "A natural 12 at Terror 10 or more. The city slips." : "Your weakness: a natural 12 lets the city slip, even below Terror 10.";
    }
  } else {
    const looked = isHoldMind(modal.cardId) && approach.id === "B";
    modal.view = {
      approachId,
      die: 0,
      dice: [],
      peril: 0,
      score: 0,
      total: 0,
      outcome: "full",
      perilLines: [],
      againstLines: [],
      scoreLines: looked ? [] : ["No test. The cost is the whole of it."],
      notes: [],
      formula: looked ? HOLD_B_ODDS : "No roll. The cost is the whole of it.",
    };
  }
  modal.picked = approachId;
  if (lead && (p.companion?.bond ?? 0) >= 3) p.used.reroll = true;
  return g;
}

export function rerollReady(g: Game): boolean {
  const modal = g.modal;
  const p = g.players[g.active];
  if (!p || !modal || modal.kind !== "roll" || !modal.view || modal.view.outcome !== "failure" || p.used.reroll) return false;
  const approach = modal.approaches.find((a) => a.id === modal.view!.approachId);
  return !!rerollSource(g, p, approach, modal.ctx);
}

function rerollSource(g: Game, p: Player, approach: Approach | undefined, ctx: RollCtx): "friend" | "dock" | "collar" | "penny" | "scutari" | "honey" | "bedside" | "logbook" | "patter" | "alleys" | "ironwill" | "casefile" | "scalpel" | "pulpit" | "hag" | "bluff" | "echo" | "provenance" | "laudanum" | "voice" | null {
  const skill = approach?.test?.skill;
  const stat = approach?.test?.stat;
  const type = siteOf(p.site).type;
  if (p.traits.includes("in-collar") && !p.flags.includes("collar-used") && stat === "STR" && humanFaced(g, ctx)) return "collar";
  if (p.traits.includes("ur-penny") && !p.flags.includes("penny-used") && skill === "occult" && (type === "rookery" || type === "necropolis")) return "penny";
  if (p.traits.includes("of-nights") && !p.flags.includes("scutari-used") && skill === "medicine") return "scutari";
  if (p.traits.includes("ag-honey") && !p.flags.includes("honey-used") && (skill === "seduction" || skill === "streetwise")) return "honey";
  if (p.traits.includes("hs-bed") && !p.flags.includes("bedside-used") && (skill === "etiquette" || skill === "seduction")) return "bedside";
  if (p.traits.includes("cp-log") && !p.flags.includes("logbook-used") && stat === "INT" && skill === "investigation") return "logbook";
  if (p.traits.includes("sg-patter") && !p.flags.includes("patter-used") && stat === "CHA" && skill === "deception") return "patter";
  if (p.traits.includes("ap-name") && !p.flags.includes("alleys-used") && stat === "CHA" && skill === "streetwise") return "alleys";
  if (p.traits.includes("sc-ironwill") && !p.flags.includes("ironwill-used") && stat === "WIL") return "ironwill";
  if (p.traits.includes("in-casefile") && !p.flags.includes("casefile-used") && (stat === "INT" || skill === "forensics")) return "casefile";
  if (p.traits.includes("hs-scalpel") && !p.flags.includes("scalpel-used") && (stat === "PER" || skill === "forensics")) return "scalpel";
  if (p.traits.includes("vc-pulpit") && !p.flags.includes("pulpit-used") && (stat === "CHA" || skill === "etiquette")) return "pulpit";
  if (p.traits.includes("oc-hag") && !p.flags.includes("hag-used") && (stat === "PER" || skill === "stealth")) return "hag";
  if (p.traits.includes("rp-bluff") && !p.flags.includes("bluff-used") && (skill === "deception" || skill === "streetwise")) return "bluff";
  if (p.traits.includes("sm-dock") && !p.flags.includes("dock-rep") && (skill === "streetwise" || skill === "navigation")) return "dock";
  if (p.traits.includes("md-echo") && !p.flags.includes(`reroll:md-echo:${g.day}`) && stat === "LOR" && (type === "sacred" || type === "necropolis")) return "echo";
  if (p.traits.includes("aq-provenance") && !p.flags.includes(`reroll:aq-provenance:${g.day}`) && (skill === "forensics" || skill === "investigation") && (type === "institution" || type === "ruin")) return "provenance";
  if (p.traits.includes("ap-laudanum") && !p.flags.includes(`reroll:ap-laudanum:${g.day}`) && stat === "WIL" && (ctx.type === "horror" || ctx.type === "confront")) return "laudanum";
  if (p.traits.includes("kp-voice") && !p.flags.includes(`reroll:kp-voice:${g.day}`) && (skill === "mesmerism" || ctx.type === "calm")) return "voice";
  if (p.companion && p.companion.bond >= 2) return "friend";
  return null;
}

export function reroll(g0: Game): Game {
  const g = clone(g0);
  const modal = g.modal;
  const p = P(g);
  if (!modal || modal.kind !== "roll" || !modal.view || modal.view.outcome !== "failure") return g0;
  const approach = modal.approaches.find((a) => a.id === modal.view!.approachId);
  const source = rerollSource(g, p, approach, modal.ctx);
  if (p.used.reroll || !source) return g0;
  p.used.reroll = true;
  if (source === "dock") p.flags.push("dock-rep");
  if (source === "collar") {
    p.flags.push("collar-used");
    log(g, `${p.name}: Collar and Cuffs. A failed Strength test against a human is rolled again.`);
  }
  if (source === "penny") {
    p.flags.push("penny-used");
    log(g, `${p.name}: Penny-Dreadful Charms. A failed Occult Rituals test is rolled again.`);
  }
  if (source === "scutari") {
    p.flags.push("scutari-used");
    log(g, `${p.name}: Scutari Nights. A failed Medicine test is rolled again.`);
  }
  if (source === "honey") {
    p.flags.push("honey-used");
    log(g, `${p.name}: Honey and Gin. A failed Seduction or Streetwise test is rolled again.`);
  }
  if (source === "bedside") {
    p.flags.push("bedside-used");
    log(g, "Bedside Manner: reroll");
  }
  if (source === "logbook") {
    p.flags.push("logbook-used");
    log(g, "Log-Book Habit: reroll");
  }
  if (source === "patter") {
    p.flags.push("patter-used");
    log(g, "Smuggler's Patter: reroll");
  }
  if (source === "alleys") {
    p.flags.push("alleys-used");
    log(g, "A Good Name: reroll");
  }
  if (source === "ironwill") {
    p.flags.push("ironwill-used");
    log(g, `${p.name}: Stoic Latinist. A failed Willpower test is rolled again.`);
  }
  if (source === "casefile") {
    p.flags.push("casefile-used");
    log(g, `${p.name}: Cold-Case Memory. A failed Forensics or Intelligence test is rolled again.`);
  }
  if (source === "scalpel") {
    p.flags.push("scalpel-used");
    log(g, `${p.name}: Anatomical Precision. A failed Perception or Forensics test is rolled again.`);
  }
  if (source === "pulpit") {
    p.flags.push("pulpit-used");
    log(g, `${p.name}: Voice from the Pulpit. A failed Charm or Etiquette test is rolled again.`);
  }
  if (source === "hag") {
    p.flags.push("hag-used");
    log(g, `${p.name}: Warm Hag-Stone. A failed Perception or Stealth test is rolled again.`);
  }
  if (source === "bluff") {
    p.flags.push("bluff-used");
    log(g, `${p.name}: Front-Page Bluff. A failed Deception or Streetwise test is rolled again.`);
  }
  if (source === "echo") {
    p.flags.push(`reroll:md-echo:${g.day}`);
    log(g, "Lingering Echo: reroll");
  }
  if (source === "provenance") {
    p.flags.push(`reroll:aq-provenance:${g.day}`);
    log(g, "Sharp Provenance: reroll");
  }
  if (source === "laudanum") {
    p.flags.push(`reroll:ap-laudanum:${g.day}`);
    log(g, "Measured Tincture: reroll");
  }
  if (source === "voice") {
    p.flags.push(`reroll:kp-voice:${g.day}`);
    log(g, "The Matron's Cadence: reroll");
  }
  p.flags.push("rerolling");
  modal.view = undefined;
  modal.picked = undefined;
  return cast(g, g0.modal && g0.modal.kind === "roll" ? (g0.modal.picked ?? modal.approaches[0]!.id) : modal.approaches[0]!.id, false);
}

function humanFaced(g: Game, ctx: RollCtx): boolean {
  if (ctx.type === "antagonist") return true;
  if (ctx.type === "confront" || ctx.type === "horror") {
    const id = g.sites[P(g).site]?.manifestation?.id;
    return !!MANIFESTS.find((m) => m.id === id)?.human;
  }
  return false;
}

function applyHoldMind(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure"): { notes: string[]; prose: string } {
  if (!approach.test) {
    const before = p.sanity;
    p.sanity = clamp(p.sanity - 1, 0, p.maxSanity);
    const lost = before - p.sanity;
    p.flags = p.flags.filter((f) => f !== "tide-live");
    return {
      notes: [lost ? "−1 Sanity" : "Sanity does not fall."],
      prose: "You look away and wade on. It costs you a little, and nothing more.",
    };
  }
  if (outcome === "full") {
    p.xp += 1;
    const beforeR = p.reagents;
    p.reagents = clamp(p.reagents + 1, 0, 6);
    p.flags = p.flags.filter((f) => f !== "tide-live");
    const notes = [p.reagents > beforeR ? "+1 Reagent" : "Reagents are already full.", "+1 XP"];
    return { notes, prose: "The mud gives something up." };
  }
  if (outcome === "complicated") {
    const before = p.sanity;
    hurt(g, p, 0, 1);
    const lost = before - p.sanity;
    p.flags = p.flags.filter((f) => f !== "tide-live");
    const note = lost > 1 ? `−${lost} Sanity (card −1, −1 more for being alone)` : lost ? `−${lost} Sanity` : "Sanity does not fall.";
    return {
      notes: [note],
      prose: "The voice gets a finger in the door, and no more.",
    };
  }
  const iso = isolated(g, p);
  return {
    notes: [`Lose 2, split between Health and Sanity.${iso ? " Isolation adds 1 Sanity." : ""}`],
    prose: "The tide still has your name.",
  };
}

function phenomenonLook(g: Game, p: Player): string {
  const imp = g.imperatives[0];
  const def = imp ? IMP_BY_ID[imp.id] : undefined;
  const nxt = def?.stages[Math.min((def?.stages.length ?? 1) - 1, (imp?.stage ?? 0) + 1)];
  return `Next of ${def?.name ?? "the doom"}: ${nxt?.title ?? "the last page"}.`;
}
function applyPhenomenon(g: Game, p: Player, outcome: "full" | "complicated" | "failure", pr: Game["pressures"][number]): { notes: string[]; prose: string } {
  if (outcome === "failure") {
    hurt(g, p, 2, 0);
    return { notes: ["−2 Health"], prose: "Fail: it keeps its teeth. −2 Health. Your Arcane stays in the bag." };
  }
  gainEv(g, p, "A", -1);
  if (outcome === "complicated") {
    hurt(g, p, 1, 0);
    addDeeds(g, p, 2, "A Strange Phenomenon is answered.");
    const stood = addStanding(g, p, pr.area, 1).replace(/\.$/, "");
    if (stood.startsWith("Standing in ")) noteAside(p, stood);
    journal(g, p, "A Strange Phenomenon: answered, not cleanly. −1 Arcane, −1 Health, +2 Deeds, +1 Standing. No Seal.");
    g.pressures = g.pressures.filter((x) => x.uid !== pr.uid);
    noteReliefUsed(g, "P8");
    return {
      notes: ["−1 Health", "−1 Arcane"],
      prose: "Complicated: it gives way, but not cleanly. Answered, but no Seal. −1 Health. 1 Arcane spent.",
    };
  }
  addDeeds(g, p, 3, "A Strange Phenomenon is answered.");
  addStanding(g, p, pr.area, 1);
  const imp = g.imperatives[0];
  const look = phenomenonLook(g, p);
  if (imp) {
    imp.seals[p.id] = (imp.seals[p.id] ?? 0) + 1;
    const thread = IMP_BY_ID[imp.id]?.name ?? "the thread";
    noteCause(p, "seals", 1, `+1 Deeds: a Seal on ${thread}`);
  }
  journal(g, p, `A Strange Phenomenon is answered. ${look}`);
  g.pressures = g.pressures.filter((x) => x.uid !== pr.uid);
  noteReliefUsed(g, "P8");
  return { notes: ["−1 Arcane", look], prose: `Full: it is answered. +3 Deeds, a Seal, and a look at what comes next. ${look}` };
}

function medicineHealLine(p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", day?: number): string | null {
  if (outcome !== "full" || approach.test?.skill !== "medicine" || !has(p, "medicine_heal")) return null;
  if (p.health >= p.maxHealth) return null;
  heal(p, 1, 0, day);
  return "Do No Harm, Mostly: +1 Health.";
}

function passiveName(p: Player, id: string): string | null {
  return PROF_BY_ID[p.professionId]?.passives.find((x) => x.id === id)?.name ?? null;
}

/** One extra evidence after a full success. The line uses the Calling's printed passive name. */
function evidencePassiveLines(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure"): string[] {
  if (outcome !== "full" || !approach.test) return [];
  const lines: string[] = [];
  if (approach.test.skill === "investigation" && has(p, "investigation_plus")) {
    const name = passiveName(p, "investigation_plus");
    if (name) {
      const key = evOf(siteOf(p.site).type);
      gainEv(g, p, key, 1);
      lines.push(`${name}: +1 ${evidenceKind(key)} Evidence.`);
    }
  }
  if (approach.test.skill === "forensics" && has(p, "forensics_plus")) {
    const name = passiveName(p, "forensics_plus");
    if (name) {
      gainEv(g, p, "F", 1);
      lines.push(`${name}: +1 Forensic Evidence.`);
    }
  }
  if (approach.test.skill === "ancient" && has(p, "ancient_clue")) {
    const name = passiveName(p, "ancient_clue");
    if (name) {
      gainEv(g, p, "A", 1);
      lines.push(`${name}: +1 Arcane Evidence.`);
    }
  }
  if (approach.test.skill === "occult" && (has(p, "s_occult_A") || has(p, "occult_clue")) && !p.flags.includes("occult-a")) {
    p.flags.push("occult-a");
    gainEv(g, p, "A", 1);
    lines.push(has(p, "occult_clue") ? "Names in the Ash: +1 Arcane Evidence." : "The sealed letter: +1 Arcane Evidence.");
  }
  return lines;
}

/** Standing and a Friendly shilling. A test keeps at most one bonus Standing from every source. */
function socialLines(
  g: Game,
  p: Player,
  approach: Approach,
  outcome: "full" | "complicated" | "failure",
  ctx: RollCtx,
  cardId: string | undefined,
  stoodArea: string,
  standingBefore: number,
): string[] {
  const lines: string[] = [];
  if (outcome === "full" && approach.test?.stat === "CHA" && siteOf(p.site).type === "society" && has(p, "society_standing")) {
    const name = passiveName(p, "society_standing");
    const area = areaOf(p.site);
    const gained = (g.standing[area]?.[p.id] ?? 0) - (area === stoodArea ? standingBefore : 0);
    if (name && gained <= 0) {
      const before = g.standing[area]?.[p.id] ?? 0;
      addStanding(g, p, area, 1, true);
      const after = g.standing[area]?.[p.id] ?? 0;
      if (after > before) lines.push(`${name}: +1 Standing in ${AREA_NAME[area] ?? area}.`);
    }
  }
  if (outcome === "full" && ctx.type === "encounter" && has(p, "friendly_coin")) {
    const name = passiveName(p, "friendly_coin");
    if (name && cardId && CARD_BY_ID[cardId]?.category === "friendly") {
      p.shillings += 1;
      lines.push(`${name}: +1s.`);
    }
  }
  return lines;
}

function applyOutcome(
  g: Game,
  p: Player,
  approach: Approach,
  outcome: "full" | "complicated" | "failure",
  ctx: RollCtx,
  cardId: string | undefined,
): { notes: string[]; prose: string } {
  const notes: string[] = [];
  let prose = "";
  const stoodArea = areaOf(p.site);
  const standingBefore = g.standing[stoodArea]?.[p.id] ?? 0;
  const mend = () => medicineHealLine(p, approach, outcome, g.day);
  const glean = () => evidencePassiveLines(g, p, approach, outcome);
  const social = () => socialLines(g, p, approach, outcome, ctx, cardId, stoodArea, standingBefore);
  if (ctx.type === "encounter" && ctx.unsettlingId) {
    const raw = outcome === "full" ? approach.full : outcome === "complicated" ? approach.complicated : approach.failure;
    const effs = raw.map((e) => {
      if (e.op !== "res") return e;
      const health = e.health != null && e.health < 0 ? Math.max(e.health, -2) : e.health;
      const sanity = e.sanity != null && e.sanity < 0 ? Math.max(e.sanity, -2) : e.sanity;
      return { ...e, health, sanity };
    });
    notes.push(...applyEffs(g, p, effs));
    prose = unsettlingProse(ctx.unsettlingId, approach.id, outcome);
    return { notes, prose };
  }
  if (cardId && isHoldMind(cardId) && ctx.type === "encounter") {
    const held = applyHoldMind(g, p, approach, outcome);
    const line = mend();
    if (line) held.notes.push(line);
    held.notes.push(...glean(), ...social());
    return held;
  }
  if (ctx.type === "pressure") {
    const phen = g.pressures.find((item) => item.uid === ctx.uid);
    if (phen?.id === "P8") {
      const answered = applyPhenomenon(g, p, outcome, phen);
      const line = mend();
      if (line) answered.notes.push(line);
      answered.notes.push(...glean(), ...social());
      return answered;
    }
  }
  if (ctx.type === "confront") {
    const settled = settleConfront(g, outcome, approach.id, g.modal?.kind === "roll" ? g.modal.stance : "hold");
    notes.push(...settled.notes);
    prose = settled.prose;
  } else {
    const effs = outcome === "full" ? approach.full : outcome === "complicated" ? approach.complicated : approach.failure;
    notes.push(...applyEffs(g, p, effs));
    if (ctx.type === "horror") {
      const man = manifest(g);
      const bite = man && outcome === "failure" ? man.horror : man && outcome === "complicated" ? Math.ceil(man.horror / 2) : 0;
      if (bite) {
        const before = p.sanity;
        let loss = bite;
        if (hasTrait(p, "kp-warder") && g.terror >= 8 && !p.flags.includes(`kp-warder:${g.act}`)) {
          p.flags.push(`kp-warder:${g.act}`);
          loss = Math.max(0, loss - 1);
        }
        hurt(g, p, 0, loss);
        const lost = before - p.sanity;
        if (lost) {
          const alone = lost > bite ? ` (the card lists −${bite}; being alone adds ${lost - bite})` : "";
          notes.push(`−${lost} Sanity${alone} (now ${p.sanity}/${p.maxSanity})`);
        }
      } else if (outcome === "full") notes.push("It does not get in.");
    }
    prose = cardId ? encounterLine(cardId, approach.id, outcome, ctx.type === "encounter" && afterDark(p)) : actProse(approach.label, outcome, siteOf(p.site).name, ctx.type);
    if (ctx.type === "site" && p.site === "L-WC3" && approach.id === "B") {
      const blessed = blessChalk(g, p);
      notes.push(...blessed);
    }
  }
  let bonusXp = 0;
  if (approach.test && outcome === "full" && ["encounter", "confront", "imp", "personal", "antagonist"].includes(ctx.type)) {
    p.xp += 1;
    bonusXp = 1;
  }
  let masteryNote = "";
  if (approach.test?.skill && outcome === "full" && skillOf(p, approach.test.skill) >= 3) {
    const mark = `mastery:${approach.test.skill}:${g.day}`;
    if (!p.flags.includes(mark)) {
      p.flags.push(mark);
      p.xp += 1;
      masteryNote = "Mastery: +1 XP.";
    }
  }
  if (ctx.type === "encounter" && outcome === "full") {
    const key = evOf(siteOf(p.site).type);
    gainEv(g, p, key, 1);
    notes.push(`+1 ${key === "T" ? "Testimony" : key === "F" ? "Forensic" : key === "A" ? "Arcane" : "Chart"} from the place itself`);
    if (p.traits.includes("dead") && siteOf(p.site).type === "necropolis") {
      gainEv(g, p, "T", 1);
      notes.push("+1 Testimony from the dead");
      if (g.terror >= 8) {
        const before = p.sanity;
        hurt(g, p, 0, 1);
        const lost = before - p.sanity;
        if (lost) notes.push(`−${lost} Sanity`);
      }
    }
  }
  if (approach.test?.skill === "occult" && outcome !== "failure" && g.terror >= 10) {
    addTaint(g, p, 1);
    notes.push("+1 Taint");
  }
  if (approach.test?.skill === "occult" && outcome === "full" && g.terror >= 8 && weak(p, "w_occult_sanity")) {
    const before = p.sanity;
    hurt(g, p, 0, 1);
    const lost = before - p.sanity;
    if (lost) notes.push(`−${lost} Sanity`);
  }
  if (outcome === "failure" && approach.test?.stat === "CHA" && weak(p, "w_hostile_infamy")) {
    notes.push(addStanding(g, p, areaOf(p.site), -1, true));
  }
  if (outcome === "failure" && approach.test?.stat === "CHA" && p.traits.includes("dl-press") && !p.flags.includes("press-used")) {
    p.flags.push("press-used");
    notes.push(`Followed by the Press. ${addStanding(g, p, areaOf(p.site), -1, true)}`);
  }
  if (outcome === "failure" && approach.test && skillOf(p, "forensics") >= 4 && !p.flags.includes("forensic-clue") && humanFaced(g, ctx)) {
    p.flags.push("forensic-clue");
    gainEv(g, p, "F", 1);
    notes.push("Forensics: +1 Forensic clue.");
  }
  if (outcome === "failure" && approach.test?.skill === "deception" && weak(p, "w_law")) {
    notes.push(addStanding(g, p, areaOf(p.site), -1, true));
  }
  if (outcome === "complicated" && approach.test?.stat === "CHA" && weak(p, "w_cha_complicated")) {
    loseMoney(p, 1);
    notes.push("−1s");
  }
  if (approach.test?.skill === "firearms") {
    const gun = p.items.find((i) => i.id === "revolver" && i.uses > 0);
    if (gun) {
      gun.uses -= 1;
      if (gun.uses <= 0) p.items = p.items.filter((i) => i !== gun);
      if (outcome === "failure" && g.terror >= 10) {
        const before = p.sanity;
        hurt(g, p, 0, 1);
        if (p.sanity !== before) notes.push(`−${before - p.sanity} Sanity`);
      }
    }
  }
  if (ctx.type === "pressure") {
    const pr = g.pressures.find((item) => item.uid === ctx.uid);
    const who = PRESSURES.find((x) => x.id === pr?.id)?.name ?? "The crisis";
    if (outcome !== "failure") {
      const rose = resolvePressure(g, p, ctx.uid, true);
      if (rose) notes.push(rose);
    }
    prose = outcome === "failure" ? `${approach.label}. ${who} keeps its teeth.` : outcome === "complicated" ? `${approach.label}. ${who} gives way, but not cleanly.` : `${approach.label}. ${who} is answered.`;
  }
  if (ctx.type === "ritual") {
    if (outcome === "failure") {
      const bite = ctx.ritual === "great" ? 3 : 2;
      const before = p.sanity;
      const alone = isolated(g, p) ? 1 : 0;
      hurt(g, p, 0, Math.max(0, bite - alone));
      const lost = before - p.sanity;
      if (lost) notes.push(`−${lost} Sanity`);
      if (ctx.ritual === "great" || weak(p, "w_ritual_taint")) {
        addTaint(g, p, 1);
        notes.push("+1 Taint. The rite failed.");
      } else notes.push("The rite failed. The reagents are already spent.");
    } else notes.push(...settleRitual(g, p, ctx.ritual, outcome));
    const place = siteOf(p.site).name;
    prose = outcome === "failure" ? `${approach.label}. ${place} refuses the rite.` : ctx.ritual === "cleanse" ? `${approach.label}. ${place} is pushed back.` : `${approach.label}. ${place} is made sacred.`;
  }
  const healed = mend();
  if (healed) notes.push(healed);
  notes.push(...glean(), ...social());
  if (!notes.length && ctx.type !== "confront") notes.push(actProse(approach.label, outcome, siteOf(p.site).name, ctx.type));
  braveTheDark(g, p, ctx, outcome, notes);
  const folded = foldXp(notes, bonusXp);
  if (masteryNote) folded.push(masteryNote);
  if (cardId?.startsWith("xn")) {
    const beat =
      outcome === "full"
        ? ({
            xn1: { A: "The lid splits along the salt, and the oilcloth inside has kept its chart dry.", B: "The seal is Admiralty wax, broken once and pressed again by a hand that knew the stamp." },
            xn2: { A: "The shot cracks down the Rookery, and the thing with too many elbows folds back into the fog it came from.", B: "The shutters hold, and the watchman finds his breath and tells you which way the thing went." },
            xn3: { A: "Warmth comes back to her hands, and with it a whispered account of the cart's last stop.", B: "Under her nails is river-silt and a grey fibre no London mill would spin." },
            xn4: { A: "He speaks softly behind his glove, and names the supplier of the pale vial before the song ends.", B: "The scent is laudanum, cut with something sweet and cold that no chemist sells." },
            xn5: { A: "The chalk is ground bone, and the print beside it has too many joints to belong to any lodger here.", B: "You hold the corner until the footsteps fade, and the chalk marks are left for you to read." },
            xn6: { A: "The blinds lift an inch, and a voice you have heard in the Salon trades a confidence for your courtesy.", B: "The door gives, and the seat is empty, but a folded chart and a warm coin remain." },
          } as Record<string, { A: string; B: string }>)[cardId]?.[approach.id === "B" ? "B" : "A"]
        : "";
    if (beat) prose = beat;
    else {
      prose = folded.filter(Boolean).join(". ");
      if (prose && !/[.!?]$/.test(prose)) prose += ".";
    }
  }
  return { notes: folded, prose };
}

const BRAVE_TOAST = "+1 Evidence: you braved the dark";
function braveTheDark(g: Game, p: Player, ctx: RollCtx, outcome: "full" | "complicated" | "failure", notes: string[]) {
  if (outcome !== "full") return;
  if (ctx.type !== "site" && ctx.type !== "discovery") return;
  if (!isolated(g, p) || !afterDark(p)) return;
  if (p.flags.includes("braved-dark")) return;
  if (notes.some((n) => /Isolated/i.test(n) && /\+\d+\s+(Testimony|Forensic|Arcane|Chart)/.test(n))) return;
  const key = evOf(siteOf(p.site).type);
  const kind = key === "T" ? "Testimony" : key === "F" ? "Forensic" : key === "A" ? "Arcane" : "Chart";
  p.flags.push("braved-dark");
  gainEv(g, p, key, 1);
  notes.push(`+1 ${kind} Evidence. You braved the dark, and it gave something up.`);
  g.notice = BRAVE_TOAST;
}

function foldXp(notes: string[], extra: number): string[] {
  let xp = extra;
  const xpRe = /(?:,\s*)?\+(\d+) XP(?=,|$)/g;
  const cleaned: string[] = [];
  for (const note of notes) {
    let hit = false;
    const next = note.replace(xpRe, (_m, d: string) => {
      xp += Number(d);
      hit = true;
      return "";
    });
    const tidy = next.replace(/^[,\s]+|[,\s]+$/g, "").replace(/,\s*,/g, ", ").replace(/\s{2,}/g, " ").trim();
    if (tidy) cleaned.push(tidy);
    else if (!hit) cleaned.push(note);
  }
  if (xp > 0) cleaned.push(`+${xp} XP`);
  return cleaned;
}

export function presentLetter(g0: Game): Game {
  return vpCall(g0, () => presentLetterNow(g0));
}
function presentLetterNow(g0: Game): Game {
  const modal = g0.modal;
  if (!modal || modal.kind !== "roll" || !modal.view || modal.view.settled) return g0;
  const who = P(g0);
  if (modal.view.outcome !== "complicated" || siteOf(who.site).type !== "society") return g0;
  if (!who.items.some((i) => i.id === "letter" && i.uses > 0)) return g0;
  const g = clone(g0);
  const p = P(g);
  const open = g.modal;
  if (!open || open.kind !== "roll" || !open.view) return g0;
  const idx = p.items.findIndex((i) => i.id === "letter" && i.uses > 0);
  const item = p.items[idx];
  if (!item) return g0;
  item.uses -= 1;
  if (item.uses <= 0) p.items.splice(idx, 1);
  p.flags = p.flags.filter((f) => f !== "letter");
  open.view.outcome = "full";
  log(g, "Letter of Introduction: the complicated success becomes a full success.");
  return acceptNow(g);
}

export function accept(g0: Game): Game {
  return vpCall(g0, () => acceptNow(g0));
}
function acceptNow(g0: Game): Game {
  const g = clone(g0);
  const modal = g.modal;
  if (!modal || modal.kind !== "roll" || !modal.view) return g0;
  const p = P(g);
  modal.approaches = dressApproaches(g, modal.approaches, modal.category);
  const approach = modal.approaches.find((a) => a.id === modal.view!.approachId)!;
  let outcome = modal.view.outcome;
  if (p.flags.includes("deed-tier:1") && !p.flags.includes(`deed-act-bonus:${g.act}`) && deedPressureOrCommission(g, p, modal.ctx)) {
    p.flags.push(`deed-act-bonus:${g.act}`);
  }
  const holdsLetter = p.items.some((i) => i.id === "letter" && i.uses > 0);
  if (!holdsLetter && p.flags.includes("letter") && outcome === "complicated" && siteOf(p.site).type === "society") {
    p.flags = p.flags.filter((f) => f !== "letter");
    outcome = "full";
    modal.view.outcome = "full";
  }
  const notes = [...modal.view.notes];
  const echoed = new Set<string>();
  if (isHoldMind(modal.cardId) && modal.ctx.type === "encounter" && approach.id === "A" && outcome === "failure") {
    const iso = isolated(g, p);
    spendAcceptedRoll(g, p, modal, approach);
    g.modal = {
      kind: "fork",
      title: "Hold your mind",
      text: "Lose 2, split between Health and Sanity.",
      options: [
        { id: "hold-2h", label: "2 Health", detail: "No Sanity." },
        { id: "hold-1h1s", label: "1 Health and 1 Sanity", detail: iso ? "Isolation adds 1 Sanity." : "That is the whole of it." },
        { id: "hold-2s", label: "2 Sanity", detail: iso ? "Isolation adds 1 Sanity." : "That is the whole of it." },
      ],
    };
    return g;
  }
  if (!g.flags.includes("case-go")) {
    const bill: Cost = {};
    const addBill = (c?: Cost) => {
      if (!c) return;
      if (c.T) bill.T = (bill.T ?? 0) + c.T;
      if (c.F) bill.F = (bill.F ?? 0) + c.F;
      if (c.A) bill.A = (bill.A ?? 0) + c.A;
      if (c.C) bill.C = (bill.C ?? 0) + c.C;
    };
    addBill(approach.cost);
    if (modal.toll && !modal.tollPaid) {
      if (modal.toll.arcane) bill.A = (bill.A ?? 0) + modal.toll.arcane;
      addBill(modal.toll.spend);
    }
    if (breaksCasebook(p, bill)) {
      if (setAsideConfront(g)) return g0;
      g.pending = modal;
      g.modal = {
        kind: "fork",
        title: "Casebook",
        text: CASE_WARN,
        options: [
          { id: "case-spend", label: "Spend it", detail: "The set breaks. −3 Deeds." },
          { id: "case-back", label: "Back out", detail: "Keep the set. The choice is still open." },
        ],
      };
      return g;
    }
  } else g.flags = g.flags.filter((f) => f !== "case-go");
  if (modal.toll && !modal.tollPaid) {
    if (!tollAffordable(p, modal.toll, g)) return g0;
    const paidNotes = payToll(g, p, modal.toll);
    modal.tollPaid = true;
    for (const n of paidNotes) {
      const already =
        /^−\d+ hours?$/.test(n) ||
        /^−\d+s$/.test(n) ||
        /^−\d+ Arcane$/.test(n) ||
        n.startsWith("spends ") ||
        (!!modal.toll?.log && /Reagent/.test(n));
      if (already) echoed.add(n);
      else notes.push(n);
    }
    if (modal.ctx.type === "site") {
      markSiteUsed(p);
      const rt = g.sites[p.site];
      if (rt && !rt.slots.includes(p.id)) rt.slots.push(p.id);
    }
  }
  let cost = inspectorWaive(p, g.day, approach.cost);
  if (artBuff(p, "inspector", g.day) && (approach.cost?.s ?? 0) > 0) {
    consumeArtBuff(p, "inspector", g.day);
    notes.push("Warrant of Entry waives up to 2s.");
  }
  if (p.traits.includes("ar-signet") && (cost?.s ?? 0) > 0 && !p.flags.includes("ar-signet-day")) {
    const cut = Math.min(2, cost!.s ?? 0);
    cost = { ...cost, s: Math.max(0, (cost!.s ?? 0) - cut) };
    p.flags.push("ar-signet-day");
    notes.push(`Signet of the House waives ${cut}s.`);
  }
  const clears = [...approach.full, ...approach.complicated, ...approach.failure].some((e) => e.op === "clearInfamy");
  if (clears && (cost?.s ?? 0) > 0) {
    const inf = g.infamy[areaOf(p.site)]?.[p.id] ?? 0;
    if (inf <= 0) {
      cost = { ...cost, s: 0 };
      notes.push("Infamy here is already clear. Public penance costs nothing.");
    } else if (p.traits.includes("br-bail")) {
      cost = { ...cost, s: Math.max(1, (cost?.s ?? 0) - 1) };
      notes.push("Bail & Recognizance: clearing Infamy costs 1s less.");
    }
  }
  const paid = costPaidSentence(cost);
  if (paid) notes.push(paid);
  pay(g, p, cost);
  spendAcceptedRoll(g, p, modal, approach);
  if (modal.ctx.type === "site" && c5Offer(p.site, approach.id, outcome)) {
    noteChron(g, p, approach.label);
    openC5(g, p, approach.id, outcome);
    return g;
  }
  const beforePurse = p.shillings;
  const chartsBefore = p.evidence.C;
  const produced = applyOutcome(g, p, approach, outcome, modal.ctx, modal.cardId);
  if (modal.category === "friendly" && modal.ctx.type === "encounter" && outcome === "full" && p.traits.includes("ap-tick") && !p.flags.includes("tick-used")) {
    p.flags.push("tick-used");
    if (p.shillings > beforePurse) loseMoney(p, 1);
    log(g, "Sells on Tick −1s");
  }
  notes.push(...produced.notes);
  veiledAfterTest(g, p, approach, outcome, notes);
  if (vtId(g) === "G1-chart" && p.evidence.C > chartsBefore) {
    p.xp += 1;
    notes.push("+1 XP");
  }
  if (g.season === "frost" && p.site === "L-DL3" && outcome === "full" && !g.flags.includes("frost-foreshore")) {
    g.flags.push("frost-foreshore");
    p.reagents += 1;
    notes.push("The Great Frost: +1 Reagent freed from the shore-ice.");
  }
  applyBatch2AfterTest(g, p, approach, outcome, modal.ctx, notes);
  applyPart3AfterTest(g, p, approach, outcome, modal.ctx, notes);
  consumeLastLead(g, p, approach, modal.ctx, notes);
  if (modal.ctx.type === "face") settleFaceFail(g, p, modal.ctx.faceId, outcome, notes);
  if (modal.ctx.type === "site" && isSureArcane(p.site, approach.id)) p.used.sureArcane = true;
  if (modal.ctx.type === "ritual" && modal.ctx.ritual === "cleanse" && outcome !== "failure" && !g.flags.includes(`cleansed:${p.site}:${g.day}`)) {
    g.flags.push(`cleansed:${p.site}:${g.day}`);
  }
  if (modal.view.glitch) {
    if (p.relics.includes("mirror") && !p.flags.includes("mirror-used")) {
      p.flags.push("mirror-used");
      notes.push("The bronze mirror takes the slip.");
      if (itemUses(p, "salts") > 0 || p.flags.includes("salts")) {
        p.evidence.A += 1;
        if (!p.flags.includes("salts") && itemUses(p, "salts") > 0) p.flags.push("salts");
        notes.push("Synergy — Dejima Bronze Mirror + Smelling Salts: +1 Arcane and Salts stay readied.");
      }
    } else notes.push(...glitch(g, p));
  }
  modal.view.notes = notes;
  modal.view.prose = produced.prose;
  if (modal.ctx.type === "encounter" && !modal.ctx.unsettlingId) {
    const costed = outcome === "failure" || (outcome === "complicated" && notes.some((n) => /−\d+ (Sanity|Health)/.test(n)));
    if (costed) {
      const closers = [
        "You keep the clue, though you are not certain what it cost you to look.",
        "The door shuts behind you, leaving the harder question unanswered.",
        "You walk away with what you came for — and the sense that something walked with you.",
        "The street gives up its secret, but it will want its price before dawn.",
      ];
      const pickCloser = int(g.seed, closers.length);
      g.seed = pickCloser.seed;
      modal.view.prose = `${produced.prose} ${closers[pickCloser.n]}`;
    }
  }
  if (modal.ctx.type === "encounter" && modal.ctx.unsettlingId) {
    recordUnsettlingResolution(g, modal.ctx.unsettlingId, modal.view.prose);
  }
  modal.view.settled = true;
  const lookedAway = isHoldMind(modal.cardId) && approach.id === "B" && !approach.test;
  if (lookedAway) {
    page(p, g.day, HOLD_LOOKED);
    log(g, HOLD_LOOKED);
  } else {
    const word = outcome === "full" ? "Full Success" : outcome === "complicated" ? "Complicated" : "Fail";
    const tail = notes.filter((n) => /Standing|Infamy|deeds/.test(n));
    const head = notes.filter((n) => !/Standing|Infamy|deeds/.test(n));
    for (const n of head) {
      if (/^Terror \d+ →/.test(n) || /^Terror holds at/.test(n)) continue;
      if (echoed.has(n)) continue;
      log(g, `${p.name}: ${n}`);
    }
    for (const n of tail) log(g, `${p.name}: ${n}`);
    log(g, `${modal.title} — ${word}. ${modal.view.prose}`);
    if (modal.ctx.type === "encounter") page(p, g.day, `${modal.title}. ${modal.view.prose}`);
  }
  if (modal.ctx.type === "encounter" || modal.ctx.type === "confront" || modal.ctx.type === "pressure" || (modal.ctx.type === "site" && modal.approaches.length > 1)) {
    noteChron(g, p, approach.label);
  }
  if (p.health <= 0 || p.sanity <= 0) {
    g.modal = { kind: "final" };
    return g;
  }
  syncDeedMilestones(g);
  return g;
}

export function carryOn(g0: Game): Game {
  return vpCall(g0, () => carryOnNow(g0));
}
function carryOnNow(g0: Game): Game {
  const g = clone(g0);
  const modal = g.modal;
  if (!modal || modal.kind !== "roll" || !modal.view?.settled) return g0;
  return follow(g, modal.ctx, modal.view.outcome, modal.view.approachId);
}

function glitch(g: Game, p: Player): string[] {
  const r = int(g.seed, 4);
  g.seed = r.seed;
  if (r.n === 0) {
    p.flags.push("disadvantage");
    return ["The city slips: your next test is disadvantaged."];
  }
  if (r.n === 1) {
    hurt(g, p, 0, 2);
    return ["The city slips: the fog speaks your name. −2 Sanity."];
  }
  if (r.n === 2) {
    addStanding(g, p, areaOf(p.site), -1);
    return ["The city slips: this place forgets you. −1 Standing."];
  }
  const imp = g.imperatives[0];
  const def = imp ? IMP_BY_ID[imp.id] : undefined;
  const title = def?.stages[Math.min(def.stages.length - 1, imp!.stage + 1)]?.title;
  return [`The city slips: a locked page opens. Next of ${def?.name ?? "the doom"}: ${title ?? "the end"}.`];
}

function follow(g: Game, ctx: RollCtx, outcome: "full" | "complicated" | "failure", approachId: string): Game {
  const p = P(g);
  g.pending = null;
  const success = outcome !== "failure";
  if (ctx.type === "horror") {
    if (outcome === "failure") {
      p.flags = p.flags.filter((f) => f !== "free-fight");
      g.modal = null;
      return endAction(g);
    }
    return openConfront(g);
  }
  if (ctx.type === "confront") {
    g.modal = null;
    if (p.health <= 0 || p.sanity <= 0) {
      g.modal = { kind: "final" };
      return g;
    }
    return endAction(g);
  }
  if (ctx.type === "hazard") {
    const left = g.flags.find((f) => f.startsWith("hazards:"));
    const n = left ? Number(left.split(":")[1]) - 1 : 0;
    g.flags = g.flags.filter((f) => !f.startsWith("hazards:"));
    if (n > 0) {
      g.flags.push(`hazards:${n}`);
      return openHazard(g);
    }
    return land(g);
  }
  if (ctx.type === "encounter") {
    g.modal = null;
    offerStreetWitness(g, p);
    return endAction(g);
  }
  if (ctx.type === "site") {
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "ritual") {
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "imp") {
    if (success) completeImp(g, p, ctx.impId, ctx.partId, ctx.stageVp, ctx.stageIndex);
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "personal") {
    if (success) {
      p.personalVp += ctx.stageVp;
      p.personalStage += 1;
      journal(g, p, `My private thread advances. The tally stays in the lining of my coat.`);
      if (p.personalStage >= 3) p.revealed = true;
    }
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "pressure") {
    if (success) resolvePressure(g, p, ctx.uid, true);
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "discovery") {
    if (success) {
      g.hidden[ctx.hiddenId] = true;
      addDeeds(g, p, 2, `${siteOf(ctx.hiddenId).name} is found.`);
      if (vtId(g) === "H3-steps") addDeeds(g, p, 2, "The Seventh Landing");
      const s = siteOf(ctx.hiddenId);
      gainEv(g, p, evOf(s.type), 1);
      if (outcome === "complicated") hurt(g, p, 0, 1);
      journal(g, p, `${s.name} is on the map now. I wish I were happier to see it.`);
      g.omen.push(ctx.hiddenId);
    }
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "antagonist") {
    if (success) {
      const ant = g.antagonists.find((a) => a.id === ctx.antId);
      if (ant) {
        const steps = p.traits.includes("faces") && !p.flags.includes("faces-used") ? 2 : 1;
        if (p.traits.includes("faces")) p.flags.push("faces-used");
        advanceExpose(g, p, ant, steps);
      }
    }
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "shadow") {
    p.flags.push("shadow-used");
    if (success) {
      gainEv(g, p, "T", 1);
      log(g, `${p.name} keeps to the wall. +1 Testimony.`);
      let spotted = false;
      if (p.traits.includes("ag-shadow")) {
        const r = die(g.seed, 6);
        g.seed = r.seed;
        if (r.n <= 2) {
          spotted = true;
          log(g, "Shadowed in Turn.");
        }
      }
      if (!spotted) {
        const ant = g.antagonists.find((a) => a.id === ctx.antId);
        if (ant && ant.gone === 0) advanceExpose(g, p, ant, 1);
      }
    }
    g.modal = null;
    return endAction(g);
  }
  if (ctx.type === "face") {
    return settleFaceRead(g, ctx.faceId, outcome);
  }
  if (ctx.type === "calm") {
    p.flags.push("calm-used");
    if (!success) {
      g.modal = null;
      return endAction(g);
    }
    const options: { id: string; label: string; detail: string }[] = [];
    if (p.companion) {
      const name = COMP_BY_ID[p.companion.id]?.name ?? "Companion";
      options.push({ id: "calm-comp", label: `Steady ${name}`, detail: "Their spirit lifts one step." });
    }
    options.push({ id: "calm-self", label: "Quiet your own mind", detail: "+2 Sanity." });
    for (const o of g.players) {
      if (!o.alive || o.id === p.id || o.site !== p.site || o.atSea) continue;
      options.push({ id: `calm-player:${o.id}`, label: `Quiet ${o.name}`, detail: "+2 Sanity." });
    }
    g.modal = { kind: "fork", title: "Calm the Raving", text: "The voice holds. Choose who it reaches.", options };
    return g;
  }
  g.modal = null;
  return endAction(g);
}

function advanceExpose(g: Game, p: Player, ant: Game["antagonists"][number], steps: number) {
  ant.progress += steps;
  if (ant.progress >= 2) {
    const def = ANTAGONISTS.find((a) => a.id === ant.id)!;
    addDeeds(g, p, def.vp, `${def.name} leaves the board.`);
    ant.gone = 3;
    ant.progress = 0;
    journal(g, p, `${def.name} leaves the board. Not forever.`);
  } else journal(g, p, "A blow lands. It will take another.");
}

function applyBatch2AfterTest(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", ctx: RollCtx, notes: string[]) {
  if (outcome === "failure" && p.traits.includes("aq-obsessed") && approach.test?.stat === "LOR" && !p.flags.includes(`aq-obsessed:${g.act}`)) {
    p.flags.push(`aq-obsessed:${g.act}`);
    p.hours = Math.max(0, p.hours - 1);
    notes.push("Lost in the Footnotes: −1 Hour.");
    log(g, "Lost in the Footnotes: −1 Hour.");
  }
  if (outcome === "failure" && p.traits.includes("ap-rumour") && isLondon(areaOf(p.site)) && (approach.test?.skill === "deception" || approach.test?.skill === "streetwise")) {
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const before = box[p.id] ?? 0;
    box[p.id] = Math.min(3, before + 1);
    if ((box[p.id] ?? 0) > before) noteInfamyGain(g, p, area);
    notes.push("Whispers at the Dispensary: +1 Infamy.");
    log(g, "Whispers at the Dispensary: +1 Infamy.");
  }
  applyV1412FullSuccess(g, p, approach, outcome, ctx, notes);
  if (p.traits.includes("md-veil") && siteOf(p.site).type === "society" && !p.flags.includes("face-peeked") && outcome !== "failure") {
    p.flags.push("face-peeked");
    gainEv(g, p, "T", 1);
    notes.push("A Familiar Knock: +1 Testimony.");
  }
}

function settleConfront(g: Game, outcome: "full" | "complicated" | "failure", approachId: string, stance: FightStance = "hold"): { prose: string; notes: string[] } {
  const p = P(g);
  const stood = p.site;
  const st = g.sites[stood]!;
  const man = manifest(g);
  if (!man || !st.manifestation) return { prose: "Nothing here has a face left.", notes: [] };
  if (!londonSiteId(stood)) seenHorror(g);
  const notes: string[] = [];
  if (approachId === "evade" && outcome !== "failure") {
    const nxt = links(g, p.site)[0];
    if (nxt) {
      p.site = nxt.to;
      notes.push(`Now at ${siteOf(p.site).name}`);
    } else notes.push("Nowhere to slip. You stay, unharmed.");
    page(p, g.day, "I leave it holding the street.");
    if (p.traits.includes("nv-obsession")) {
      hurt(g, p, 0, 1);
      notes.push("Must See the Ending: −1 Sanity.");
      journal(g, p, "Must See the Ending. Evading costs 1 Sanity.");
    }
    if (p.traits.includes("ar-pride")) {
      const area = areaOf(stood);
      const stand = g.standing[area]?.[p.id] ?? 0;
      if (stand > 0) {
        addStanding(g, p, area, -1, true);
        notes.push("Will Not Run: −1 Standing.");
      }
    }
    if (p.traits.includes("sr-understudy") && !p.flags.includes("sr-change-act")) p.flags.push("sr-change-act");
    if (hasTrait(p, "sr-wing") && (areaOf(stood) === "southwark" || areaOf(stood) === "mayfair") && !p.flags.includes(`sr-wing:${g.act}`)) {
      p.flags.push(`sr-wing:${g.act}`);
      p.hours += 1;
      notes.push("Stage-Door Exit: +1 Hour.");
    }
    const where = siteOf(p.site).name;
    return { prose: nxt ? `You leave it holding the street, and come out at ${where}.` : "There is nowhere to slip. It does not strike.", notes };
  }
  let hits = 0;
  if (outcome === "full" || outcome === "complicated") hits = 1;
  if (man.veil && approachId === "force" && outcome === "complicated") hits = 0;
  if (outcome === "full" && approachId === "force" && (skillOf(p, "firearms") >= 4 || has(p, "confront_hit") || p.companion?.id === "pryce") && !p.flags.includes("fought")) hits += 1;
  if (stance === "give-ground" && outcome === "complicated" && approachId !== "evade") hits = 0;
  p.flags.push("fought");
  if (outcome === "failure") {
    const beforeH = p.health;
    const beforeS = p.sanity;
    let harm = man.harm;
    let sanityLoss = weak(p, "w_confront_fail") ? 1 : 0;
    if (stance === "give-ground") {
      if (man.harm > 0) harm = Math.max(0, harm - 1);
      else sanityLoss = Math.max(0, sanityLoss - 1);
    }
    hurt(g, p, harm, sanityLoss);
    if (stance === "press") {
      if (man.harm > 0) {
        hurt(g, p, 1, 0);
        notes.push("Press overextension: −1 Health");
      } else {
        hurt(g, p, 0, 1);
        notes.push("Press overextension: −1 Sanity");
      }
    }
    if (stance === "give-ground") notes.push("Give Ground: −1 less harm taken");
    if (p.health !== beforeH) notes.push(`−${beforeH - p.health} Health (now ${p.health}/${p.maxHealth})`);
    if (p.sanity !== beforeS) notes.push(`−${beforeS - p.sanity} Sanity (now ${p.sanity}/${p.maxSanity})`);
  } else if (outcome === "complicated") {
    if (stance === "give-ground") {
      notes.push("Give Ground: slipped clear of the counter-blow (no bonus hit)");
    } else {
      const beforeH = p.health;
      hurt(g, p, Math.max(0, man.harm - 1), 0);
      if (p.health !== beforeH) notes.push(`−${beforeH - p.health} Health (now ${p.health}/${p.maxHealth})`);
    }
  }
  st.manifestation.hits += hits;
  if (approachId !== "evade") {
    if (man.veil && approachId === "force" && outcome === "complicated") {
      notes.push("Against a spirit, complicated Force does not land. A ward still would.");
    } else if (man.veil && outcome === "complicated") {
      notes.push("A ward still lands on a complicated success, where Force would not.");
    }
    notes.push(hits ? `${hits} hit${hits === 1 ? "" : "s"}` : "No hit");
  }
  const tough = man.id === "wraith" && g.weather.id === "fog" ? man.tough + 1 : man.tough;
  const banished = man.id === "wraith" ? outcome === "full" && hits > 0 : st.manifestation.hits >= tough;
  if (banished) {
    notes.push(addDeeds(g, p, man.trophy, `${man.name} is banished`));
    if (isLondon(areaOf(p.site))) p.londonBanished += 1;
    if (areaOf(p.site) === "docks" && !p.flags.includes("docks-banish")) p.flags.push("docks-banish");
    markMayfairBanish(p);
    if (man.human && strong(p, "s_human_f")) {
      gainEv(g, p, "F", 1);
      notes.push("+1 Forensic");
    }
    page(p, g.day, `${man.name} is banished. The street pretends not to have seen it.`);
    if (p.traits.includes("kp-case") && !p.flags.includes("casebook-used")) {
      p.flags.push("casebook-used");
      gainEv(g, p, "F", 1);
      notes.push("Casebook of the Mad. +1 Forensic.");
    }
    const prose = `${man.name} is banished.`;
    st.manifestation = null;
    if (isLondon(areaOf(p.site))) recordSiteScar(g, p.site, "banished");
    const pres = g.pressures.find((pr) => pr.id === "P12" && pr.site === p.site);
    if (pres) resolvePressure(g, p, pres.uid, true);
    return { prose, notes };
  }
  if (!hits) return { prose: "The blow does not land. It is still here.", notes };
  const landed = hits === 1 ? "1 hit landed." : `${hits} hits landed.`;
  if (man.id === "wraith") return { prose: `${landed} Only a full success banishes the Fog-Wraith.`, notes };
  const left = tough - st.manifestation.hits;
  return { prose: `${landed} It is still here (${left} more to banish).`, notes };
}

function completeImp(g: Game, p: Player, impId: string, partId: string | undefined, _vp: number, stageIndex: number) {
  const rt = g.imperatives.find((i) => i.id === impId);
  const def = IMP_BY_ID[impId];
  if (!rt || !def) return;
  const stage = def.stages[rt.stage];
  if (!stage) return;
  if (partId && stage.parts) {
    if (!rt.parts.includes(partId)) rt.parts.push(partId);
    journal(g, p, `${stage.parts.find((x) => x.id === partId)?.label ?? "A part"} is done.`);
    if (rt.parts.length < stage.parts.length) return;
  }
  const clockFrom = rt.clock;
  const thread = def.name;
  grantDeeds(g, p, [
    ...(stage.vp ? [{ n: stage.vp, line: `+${stage.vp} Deeds: ${stage.title}` }] : []),
    { n: 0, line: `+1 Deeds: a Seal on ${thread}` },
  ]);
  rt.seals[p.id] = (rt.seals[p.id] ?? 0) + 1;
  addStanding(g, p, areaOf(p.site), 1);
  rt.clock = 0;
  g.breathing = true;
  const clockLine = `${thread} clock ${clockFrom}/6 → 0/6: you finished its ${stage.title}`;
  const half = `Even a stage half-won still counts. The ${thread}'s clock falls back to nothing, and for one night London holds its breath.`;
  log(g, clockLine);
  log(g, half);
  g.flags.push(`dawn-line:${clockLine}`);
  g.flags.push(`dawn-line:${half}`);
  const extra = `${clockLine}\nBreathing Room: no Night Roll tonight`;
  g.notice = g.notice ? `${g.notice}\n${extra}` : extra;
  if (stageIndex === 2) addTerror(g, -1, "A turning point is refused its meal.");
  if (stageIndex === 3) addTerror(g, -2, "A reckoning shuts a door.");
  rt.parts = [];
  rt.stage += 1;
  journal(g, p, `${def.name}: ${stage.title} is finished.`);
  if (rt.stage >= 4) log(g, `${def.name} is resolved.`);
}

function resolvePressure(g: Game, p: Player, uid: string, ok: boolean, skipDraw = false): string {
  const pr = g.pressures.find((x) => x.uid === uid);
  if (!pr) return "";
  let rose = "";
  if (ok) {
    const pname = PRESSURES.find((x) => x.id === pr.id)?.name ?? "The crisis";
    if (CONTENT_PRESSURES.has(pr.id)) {
      if (pr.id === "P16") rose = addTerror(g, -1, `${pname} is answered.`);
      else addDeeds(g, p, pr.id === "P17" ? 2 : 3, `${pname} is answered.`);
      journal(g, p, `${pname} is answered at ${siteOf(pr.site).name}.`);
      g.pressures = g.pressures.filter((x) => x.uid !== uid);
      return rose;
    }
    const vp = pr.id === "P12" ? 4 : pr.id === "P3" ? 2 : 3;
    addDeeds(g, p, vp, `${pname} is answered.`);
    addStanding(g, p, pr.area, 1);
    if (vtId(g) === "G2-orders") {
      addStanding(g, p, pr.area, 1);
      addDeeds(g, p, 1, "The Countermanded Signal");
    }
    if (pr.id === "P1") g.moods[pr.area] = g.moods[pr.area] === "desperate" || g.moods[pr.area] === "grieving" ? "resilient" : "hopeful";
    if (pr.id === "P3" && !skipDraw) drawRelic(g, p);
    if (pr.id === "P12") {
      const item = ITEMS.find((i) => i.id === "chalk")!;
      p.items.push({ id: item.id, uses: item.uses });
    }
    if (pr.id === "P2" && p.companion) {
      const beforeBond = p.companion.bond;
      p.companion.bond = Math.min(3, p.companion.bond + 1);
      if (p.companion.bond > beforeBond) novelMaterial(g, p);
    }
    if (pr.id === "P8") {
      const imp = g.imperatives[0];
      if (imp) {
        imp.seals[p.id] = (imp.seals[p.id] ?? 0) + 1;
        const thread = IMP_BY_ID[imp.id]?.name ?? "the thread";
        noteCause(p, "seals", 1, `+1 Deeds: a Seal on ${thread}`);
      }
    }
    const stood = siteOf(p.site).name;
    const posted = siteOf(pr.site).name;
    const where = stood === posted ? stood : `${stood} (posted at ${posted})`;
    rose = addTerror(g, -1, `${pname} is answered at ${where}.`);
    journal(g, p, `${pname} is answered at ${where}.`);
    noteReliefUsed(g, pr.id);
  }
  g.pressures = g.pressures.filter((x) => x.uid !== uid);
  return rose;
}

function giveRelic(g: Game, p: Player, id: string) {
  if (!id || p.relics.includes(id)) return;
  p.relics.push(id);
  const relic = RELICS.find((r) => r.id === id);
  if (!relic) return;
  journal(g, p, `I take ${relic.name}.`);
  log(g, `${p.name} takes ${relic.name}.`);
  if (relic.whispering && g.terror >= 8) addTaint(g, p, 1);
  if (relic.whispering && weak(p, "w_relic_sanity")) hurt(g, p, 0, 1);
  if (p.traits.includes("aq-cursed")) {
    const r = die(g.seed, 6);
    g.seed = r.seed;
    if (r.n <= 2) {
      addTaint(g, p, 1);
      log(g, "Handles Without Gloves: +1 Taint.");
    }
  }
}
function drawRelic(g: Game, p: Player) {
  const id = g.relicDeck.shift();
  if (!id) {
    if (strong(p, "s_relic_keep")) p.xp += 2;
    else log(g, "The cabinet is bare.");
    return "";
  }
  giveRelic(g, p, id);
  return id;
}

function applyEffs(g: Game, p: Player, effs: Eff[]): string[] {
  const notes: string[] = [];
  for (const e of effs) {
    if (e.op === "res") {
      if (e.s) {
        if (e.s > 0) p.shillings += e.s;
        else loseMoney(p, -e.s);
      }
      if (e.T) gainEv(g, p, "T", e.T);
      if (e.F) gainEv(g, p, "F", e.F);
      if (e.A) gainEv(g, p, "A", e.A);
      if (e.C) gainEv(g, p, "C", e.C);
      if (e.R) p.reagents = clamp(p.reagents + e.R, 0, 6);
      if (e.health) {
        const beforeH = p.health;
        if (e.health > 0) {
          heal(p, e.health, 0);
          if (weak(p, "w_heal_sanity") && !p.used.healTax) {
            p.used.healTax = true;
            const beforeS = p.sanity;
            hurt(g, p, 0, 1);
            const lost = beforeS - p.sanity;
            notes.push(lost ? `−${lost} Sanity (The First Kindness): the first healing of the day` : "The first healing of the day costs no further Sanity.");
          }
        } else hurt(g, p, -e.health, 0);
        const delta = p.health - beforeH;
        if (delta > 0) notes.push(`+${delta} Health`);
        else if (delta < 0) notes.push(`−${-delta} Health`);
        else notes.push(e.health > 0 ? "Health is already full." : "No Health is lost.");
      }
      const saltsReady = (e.sanity ?? 0) < 0 && p.flags.includes("salts");
      let sanityNote = "";
      if (e.sanity) {
        const beforeS = p.sanity;
        if (e.sanity > 0) heal(p, 0, e.sanity);
        else hurt(g, p, 0, -e.sanity, !!e.flat);
        const delta = p.sanity - beforeS;
        const saltsTookIt = saltsReady && !p.flags.includes("salts");
        if (delta > 0) sanityNote = `+${delta} Sanity`;
        else if (saltsTookIt) sanityNote = "";
        else if (delta < 0) {
          const asked = -e.sanity;
          const alone = asked > 0 && -delta > asked ? ` (the card lists −${asked}; being alone adds ${-delta - asked})` : "";
          sanityNote = `−${-delta} Sanity${alone}`;
        } else sanityNote = e.sanity > 0 ? "Sanity is already full." : "Sanity does not fall.";
      }
      if (e.xp) p.xp += e.xp;
      if (e.vp) notes.push(addDeeds(g, p, e.vp, "the card"));
      if (e.pvp) p.personalVp += e.pvp;
      if (e.taint) addTaint(g, p, e.taint);
      if (e.hours) {
        if (e.hours < 0) spendHours(g, p, -e.hours);
        else p.hours += e.hours;
      }
      const names: Record<string, string> = {
        s: "shillings",
        T: "Testimony",
        F: "Forensic",
        A: "Arcane",
        C: "Chart",
        R: "Reagents",
        health: "Health",
        sanity: "Sanity",
        xp: "XP",
        vp: "deeds",
        pvp: "personal Deeds",
        taint: "Taint",
        hours: "Hours",
      };
      const bits = Object.entries(e)
        .filter(([k, v]) => k !== "op" && k !== "vp" && k !== "sanity" && k !== "health" && typeof v === "number" && v)
        .map(([k, v]) => {
          const n = v as number;
          return `${n > 0 ? "+" : "−"}${Math.abs(n)} ${names[k] ?? k}`;
        });
      if (sanityNote) notes.push(sanityNote);
      if (bits.length) notes.push(bits.join(", "));
    } else if (e.op === "standing") {
      notes.push(addStanding(g, p, areaOf(p.site), e.n, true));
    } else if (e.op === "infamy") {
      const area = areaOf(p.site);
      const name = AREA_NAME[area] ?? area;
      const before = g.infamy[area]?.[p.id] ?? 0;
      g.infamy[area]![p.id] = Math.min(3, before + e.n);
      const after = g.infamy[area]?.[p.id] ?? before;
      const roll = g.modal?.kind === "roll" ? g.modal : null;
      const failedDeception = roll?.view?.outcome === "failure" && roll.approaches.find((a) => a.id === roll.view!.approachId)?.test?.skill === "deception";
      if (after > before && p.traits.includes("nv-pseudonym") && !p.flags.includes("nv-pseudonym-act") && failedDeception) {
        g.infamy[area]![p.id] = before;
        p.flags.push("nv-pseudonym-act");
        notes.push("Nom de Plume: failed Deception does not raise Infamy.");
      } else {
        if (after > before) noteInfamyGain(g, p, area);
        notes.push(after === before ? `Infamy in ${name} is already at its cap.` : `+${after - before} Infamy in ${name} (${before} → ${after}).`);
      }
    } else if (e.op === "site") {
      if (e.steps > 0) {
        const w = worsen(g, p.site, false, false);
        if (w.text) notes.push(w.text);
      } else notes.push(improve(g, p.site));
    } else if (e.op === "terror") {
      addTerror(g, e.n, "The card insists.");
      notes.push(`${e.n > 0 ? "+" : "−"}${Math.abs(e.n)} Terror`);
    } else if (e.op === "relic") {
      drawRelic(g, p);
      notes.push("a relic");
    } else if (e.op === "item") {
      const def = ITEMS.find((i) => i.id === e.id);
      if (def && p.items.filter((i) => !i.legacy).length < carryLimit(p)) {
        p.items.push({ id: def.id, uses: e.uses ?? def.uses });
        notes.push(def.name);
      } else notes.push("No room for another item.");
    } else if (e.op === "contact") {
      if (p.contacts < 3) {
        p.contacts += 1;
        novelMaterial(g, p);
        notes.push("A contact remains.");
      }
    } else if (e.op === "commission") notes.push(giveCommission(g, p) ?? "No commission remains.");
    else if (e.op === "mood") {
      g.moods[areaOf(p.site)] = e.id;
      notes.push("The district's mood shifts.");
    } else if (e.op === "bond" && p.companion) {
      const beforeBond = p.companion.bond;
      p.companion.bond = clamp(p.companion.bond + e.n, 0, 3);
      if (p.companion.bond > beforeBond) novelMaterial(g, p);
      notes.push(`Bond ${e.n > 0 ? "+" : ""}${e.n}`);
    } else if (e.op === "clock") {
      const imp = [...g.imperatives].sort((a, b) => b.clock - a.clock)[0];
      if (imp && imp.stage < 4) {
        imp.clock += e.n;
        notes.push(`A doom clock ${e.n > 0 ? "+" : ""}${e.n}`);
      }
    } else if (e.op === "journal") journal(g, p, e.text);
    else if (e.op === "loan") {
      notes.push(...grantLoan(g, p));
    } else if (e.op === "flag") {
      if (e.id === "deposit") {
        const moved = Math.min(p.floated ?? 0, p.shillings);
        if (moved) {
          p.loanVault = (p.loanVault ?? 0) + moved;
          p.floated = (p.floated ?? 0) - moved;
        }
        p.banked += p.shillings;
        p.shillings = 0;
        notes.push("The vault takes your purse.");
      } else if (e.id === "loan") {
        notes.push(...grantLoan(g, p));
      } else if (e.id === "repay-loan") {
        p.loan = 0;
        p.loanDue = 0;
        notes.push("The loan is repaid.");
      } else if (e.id === "studied") {
        if (p.relics.length && !p.flags.includes("studied")) {
          p.xp += 2;
          p.flags.push("studied");
          notes.push("+2 XP from the relic.");
        }
      } else p.flags.push(e.id);
    } else if (e.op === "healMax") {
      if (e.which === "health") p.health = p.maxHealth;
      else p.sanity = p.maxSanity;
      notes.push(e.which === "health" ? "Health restored in full" : "Sanity restored in full");
    } else if (e.op === "clearInfamy") {
      const area = areaOf(p.site);
      const name = AREA_NAME[area] ?? area;
      const box = g.infamy[area] ?? {};
      g.infamy[area] = box;
      const before = box[p.id] ?? 0;
      const after = Math.max(0, before - 1);
      box[p.id] = after;
      notes.push(after === before ? `Infamy in ${name} is already clear.` : `Infamy in ${name} ${before} → ${after}. A name is struck.`);
    } else if (e.op === "discover") {
      const hid = HIDDEN[areaOf(p.site)];
      if (hid) g.hidden[hid] = true;
    }
  }
  return notes;
}

function actProse(label: string, outcome: "full" | "complicated" | "failure", place: string, kind: string) {
  const what = kind === "horror" || kind === "confront" ? "The thing" : place;
  if (outcome === "full") return `${label}. ${what} yields.`;
  if (outcome === "complicated") return `${label}. ${what} yields in part.`;
  return `${label}. ${what} refuses. The loss is written down.`;
}
function settleRitual(g: Game, p: Player, kind: "cleanse" | "great", outcome: "full" | "complicated" | "failure"): string[] {
  const notes: string[] = [];
  const place = siteOf(p.site).name;
  if (kind === "cleanse") {
    const note = improve(g, p.site);
    notes.push(note);
    log(g, note);
    if (outcome === "full") notes.push(addDeeds(g, p, 1, "The cleansing is a full success."));
    if (strong(p, "s_cleanse_san")) {
      const before = p.sanity;
      heal(p, 0, 2);
      const gained = p.sanity - before;
      notes.push(gained > 0 ? `+${gained} Sanity (now ${p.sanity}/${p.maxSanity}).` : "Sanity is already full.");
    }
    const rose = addTerror(g, -1, `${place} is pushed back.`);
    if (rose) notes.push(rose);
    else notes.push(`Terror ${g.terror} does not fall further.`);
    notes.push(`${place} is cleansed.`);
  } else {
    g.sites[p.site]!.state = "sanctified";
    g.sites[p.site]!.manifestation = null;
    notes.push(addDeeds(g, p, 3, `${place} is sanctified.`));
    notes.push(addStanding(g, p, areaOf(p.site), 1));
    p.flags.push("sanctifier");
    p.flags.push("great-sacred");
    log(g, `${place} is sanctified.`);
    notes.push(`${place} is sanctified.`);
    refreshMood(g, areaOf(p.site));
  }
  return notes.filter(Boolean);
}

function giveCommission(g: Game, p: Player) {
  if (p.commissions.length >= 2) return "Your hand is full of unfinished promises.";
  const id = g.commissionDeck.shift();
  if (!id) return undefined;
  p.commissions.push(id);
  return `Commission: ${COMMISSION_BY_ID[id]?.name ?? id}.`;
}

function terrorRose(g: Game): boolean {
  for (const entry of g.nightLog) {
    if (/Terror holds at the night's limit/.test(entry.text)) return true;
    const re = /Terror (\d+) → (\d+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(entry.text))) {
      if (Number(m[2]) > Number(m[1])) return true;
    }
  }
  return false;
}

function siteChangeLine(name: string, parts: { text: string; stepped?: string }[]): string {
  const steps = parts.map((p) => p.stepped).filter((s): s is string => !!s);
  const extras = parts.filter((p) => p.text && !p.stepped).map((p) => p.text);
  let stepLine = "";
  if (steps.length === 1) {
    const only = parts.find((p) => p.stepped);
    stepLine = only?.text || `${name} is now ${steps[0]}.`;
  } else if (steps.length >= 2) {
    const last = steps[steps.length - 1]!;
    stepLine = `${name} is now ${last}.`;
  }
  return [...extras, stepLine].filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
}

function worsen(g: Game, id: string, omen: boolean, seeding: boolean, source: "omen" | "calamity" | "scheme" | "event" | "crisis" | "lodging" = "omen"): { text: string; spread?: string[]; stepped?: string } {
  const rt = g.sites[id];
  const def = siteOf(id);
  if (!rt) return { text: "" };
  if (rt.ward) {
    rt.ward = false;
    if (omen && source === "omen" && !seeding) {
      const flag = `omen-held:${id}`;
      if (!g.flags.includes(flag)) g.flags.push(flag);
    }
    const text = `${def.name} was warded. The salt holds. The ward is spent.`;
    log(g, text);
    return { text };
  }
  if (omen && source === "omen" && !seeding && g.flags.includes(`omen-held:${id}`)) return { text: "" };
  if (omen && def.area === "mayfair" && g.terror < 8 && rt.state === "tense") return { text: `${def.name} is looked away from. Mayfair insists.` };
  if (omen && def.area === "city" && rt.state === "tense" && !g.cityIgnore) {
    g.cityIgnore = true;
    return { text: `The City keeps its face. ${def.name} ignores the Act's first omen.` };
  }
  if (omen && def.area === "docks" && rt.state === "blighted" && !g.docksBend) {
    g.docksBend = true;
  }
  if (rt.state === "sanctified") {
    rt.state = "tense";
    markDistrictWorsened(g, id);
    return { text: `${def.name} falls from sanctity into tension.`, stepped: STATE_LABEL.tense };
  }
  if (rt.state === "abandoned") {
    rt.state = "infested";
    spawn(g, id);
    return { text: `${def.name} is reclaimed.`, stepped: STATE_LABEL.infested };
  }
  if (rt.state === "corrupted") {
    if (seeding || g.breachLock) return { text: "The breach does not chain." };
    return { text: "", spread: [id] };
  }
  let steps = 1;
  if (vtId(g) === "G2-orders" && omen && source === "omen" && !seeding && rt.state === "tense") steps = 2;
  for (let i = 0; i < steps; i++) {
    if (rt.state === "corrupted") break;
    const idx = Math.max(0, ORDER.indexOf(rt.state));
    rt.state = ORDER[Math.min(ORDER.length - 1, idx + 1)]!;
    if (rt.state === "infested") spawn(g, id);
  }
  markDistrictWorsened(g, id);
  if (rt.state === "infested" || rt.state === "corrupted") markSiteScar(g, id, "breached");
  if (omen && def.area === "southwark") {
    if (g.moods.southwark === "hopeful") g.moods.southwark = "fearful";
  }
  refreshMood(g, def.area);
  const word = STATE_LABEL[rt.state];
  return { text: `${def.name} is now ${word}.`, stepped: word };
}

function strikeBreach(g: Game, id: string): string {
  const rt = g.sites[id];
  const def = siteOf(id);
  if (!rt) return "";
  if (rt.ward) {
    rt.ward = false;
    const line = `${def.name} was warded. The salt holds. The breach stops. The ward is spent.`;
    log(g, line);
    return line;
  }
  const before = rt.state;
  if (before === "corrupted") {
    return `The breach stops at ${def.name}. It takes no further step, and the corruption does not chain.`;
  }
  let after: SiteStateName = before;
  if (before === "sanctified") after = "normal";
  else if (before === "abandoned") after = "infested";
  else {
    const idx = Math.max(0, ORDER.indexOf(before));
    after = ORDER[Math.min(ORDER.length - 1, idx + 1)]!;
  }
  rt.state = after;
  markDistrictWorsened(g, id);
  if (after === "infested") spawn(g, id);
  if (after === "infested" || after === "corrupted") markSiteScar(g, id, "breached");
  refreshMood(g, def.area);
  return `The breach worsens ${def.name} by one step: ${STATE_LABEL[before]} → ${STATE_LABEL[after]}.`;
}

function improve(g: Game, id: string) {
  const rt = g.sites[id]!;
  if (rt.state === "sanctified" || rt.state === "normal") return `${siteOf(id).name} cannot be made cleaner.`;
  if (rt.state === "corrupted") rt.state = "infested";
  else if (rt.state === "infested") {
    rt.state = "blighted";
    rt.manifestation = null;
  } else if (rt.state === "abandoned") rt.state = "tense";
  else if (rt.state === "blighted") rt.state = "tense";
  else if (rt.state === "tense") rt.state = "normal";
  refreshMood(g, areaOf(id));
  return `${siteOf(id).name} improves to ${STATE_LABEL[rt.state]}.`;
}

function seenHorror(g: Game) {
  if (!g.flags.includes("horror-seen")) g.flags.push("horror-seen");
}
/** London map sites use ids beginning L-. Every other id is a world site. */
function londonSiteId(id: string) {
  return id.startsWith("L-");
}
/**
 * A horror on a London site counts. A horror on a world site counts only when a living
 * investigator is standing there as it appears. The flag is never cleared.
 */
function markHorror(g: Game, id: string) {
  if (!londonSiteId(id) && !investigatorStands(g, id)) return;
  seenHorror(g);
}
function spawn(g: Game, id: string) {
  const rt = g.sites[id];
  if (!rt || rt.manifestation) return;
  const pool = MANIFESTS.filter((m) => (g.act >= 2 ? true : m.act === 1));
  const prefer = siteOf(id).water && g.act >= 2 ? pool.find((m) => m.id === "herald") : siteOf(id).area === "polar" && g.act >= 2 ? pool.find((m) => m.id === "sailors") : undefined;
  const r = pick(g.seed, pool);
  g.seed = r.seed;
  const man = prefer ?? r.item;
  rt.manifestation = { id: man.id, hits: 0 };
  markHorror(g, id);
}
function siteOnBoard(g: Game, id: string) {
  const def = SITE_BY_ID[id];
  if (!def || !g.sites[id]) return false;
  if (def.hidden && !g.hidden[id]) return false;
  return true;
}
function investigatorStands(g: Game, id: string) {
  return g.players.some((p) => p.alive && !p.atSea && p.site === id);
}
/** Mayfair, the City's first omen, and a site already held this night would not worsen. A ward is not one of these: the Omen still falls there and spends it. */
function omenWouldSpare(g: Game, id: string) {
  const rt = g.sites[id];
  const def = SITE_BY_ID[id];
  if (!rt || !def) return true;
  if (g.flags.includes(`omen-held:${id}`)) return true;
  if (def.area === "mayfair" && g.terror < 8 && rt.state === "tense") return true;
  if (def.area === "city" && rt.state === "tense" && !g.cityIgnore) return true;
  return false;
}
/** Day 4 or later, no horror seen, and no London site holding a horror. A world horror does not block it. */
function guaranteeDue(g: Game) {
  if (g.day < 4) return false;
  if (g.flags.includes("horror-seen")) return false;
  return !SITES.some((s) => londonSiteId(s.id) && !!g.sites[s.id]?.manifestation);
}
/** The dawn pick never takes a world site, a hidden site, a site someone is standing on, or a site already warded. It spends nothing. */
function guaranteeBlocked(g: Game, id: string) {
  if (!londonSiteId(id)) return true;
  if (!siteOnBoard(g, id)) return true;
  const rt = g.sites[id];
  if (!rt) return true;
  if (investigatorStands(g, id)) return true;
  if (rt.ward) return true;
  return false;
}
function blightedEligible(g: Game, id: string) {
  const rt = g.sites[id];
  if (!rt || rt.state !== "blighted") return false;
  if (guaranteeBlocked(g, id)) return false;
  if (omenWouldSpare(g, id)) return false;
  return true;
}
function infestedEligible(g: Game, id: string) {
  const rt = g.sites[id];
  if (!rt || rt.state !== "infested" || rt.manifestation) return false;
  if (guaranteeBlocked(g, id)) return false;
  return true;
}
/**
 * After the morning draw. Keeps an eligible Blighted London site, otherwise the first
 * eligible Blighted London site, otherwise an empty Infested London site. At most one site.
 */
function applyDawnGuarantee(g: Game) {
  if (!guaranteeDue(g)) return;
  const drawn = g.omenSite ?? "";
  if (blightedEligible(g, drawn)) return;
  const blighted = SITES.find((s) => blightedEligible(g, s.id));
  if (blighted) {
    g.omenSite = blighted.id;
    return;
  }
  if (infestedEligible(g, drawn)) return;
  const infested = SITES.find((s) => infestedEligible(g, s.id));
  if (infested) g.omenSite = infested.id;
}
function chosenLine(g: Game) {
  if (!guaranteeDue(g)) return "";
  const id = g.omenSite ?? "";
  const name = id && SITE_BY_ID[id] ? SITE_BY_ID[id].name : "";
  if (!name) return "";
  if (blightedEligible(g, id)) return ` The Omen has chosen ${name}, and it will not be refused.`;
  if (SITES.some((s) => blightedEligible(g, s.id))) return "";
  if (infestedEligible(g, id)) return ` The Omen has chosen ${name}, and it will not be refused.`;
  return "";
}
/**
 * Night of a dawn that named an empty Infested London site, while the guarantee still holds.
 * Seats a horror with the same draw a site uses when it turns Infested, and replaces Tonight's Omen.
 * A ward on that site is left for Tonight's Omen, which spends it and lets the guarantee wait.
 */
function keepOmenWord(g: Game): boolean {
  if (!guaranteeDue(g)) return false;
  const id = g.omenSite ?? "";
  if (!londonSiteId(id) || !siteOnBoard(g, id)) return false;
  const rt = g.sites[id];
  if (!rt || rt.state !== "infested" || rt.manifestation) return false;
  if (rt.ward) return false;
  spawn(g, id);
  if (!rt.manifestation) return false;
  const text = `The Omen keeps its word: a horror settles at ${siteOf(id).name}.`;
  g.nightLog.push({ title: "Tonight's Omen", text });
  log(g, text);
  return true;
}

function refreshMood(g: Game, area: string) {
  const sites = SITES.filter((s) => s.area === area && (!s.hidden || g.hidden[s.id]));
  const sanc = sites.filter((s) => g.sites[s.id]?.state === "sanctified").length;
  const cor = sites.filter((s) => g.sites[s.id]?.state === "corrupted").length;
  if (sanc >= 2) {
    if (g.moods[area] !== "sanctified") {
      const rose = addTerror(g, -1, `${AREA_NAME[area]} finds a sanctified mood.`);
      if (rose && g.phase === "night") {
        const last = g.nightLog[g.nightLog.length - 1];
        if (last && !last.text.includes(rose)) last.text = `${last.text} ${rose}`.replace(/\s{2,}/g, " ").trim();
      }
    }
    g.moods[area] = "sanctified";
  } else if (g.terror >= 12 && cor >= 2) g.moods[area] = "corrupted";
}

function batch2TraitScoreMods(
  g: Game,
  p: Player,
  stat: Stat,
  skill: SkillId | undefined,
  opts: {
    force?: boolean;
    ward?: boolean;
    hazard?: boolean;
    human?: boolean;
    encounter?: boolean;
    confront?: boolean;
    horror?: boolean;
    friendly?: boolean;
    hire?: boolean;
    imp?: boolean;
    calm?: boolean;
  },
  forYou: string[],
  against: string[],
): number {
  const site = siteOf(p.site);
  const siteState = g.sites[p.site]?.state ?? site.start;
  let delta = 0;
  const plus = (label: string, n = 1) => { delta += n; forYou.push(`${label} (+${n})`); };
  const minus = (label: string, n = 1) => { delta -= n; against.push(`${label} (−${n})`); };

  if (hasTrait(p, "of-mess") && skill === "etiquette" && (site.type === "society" || site.type === "institution")) plus("Mess-Table Etiquette");
  if (hasTrait(p, "of-sentry") && stat === "PER" && opts.encounter && (p.hours <= 2 || g.weather.id === "fog")) plus("Sentry's Ear");
  if (hasTrait(p, "of-quarter") && skill === "survival" && (opts.hazard || opts.encounter) && !p.flags.includes(`of-quarter:${g.act}`)) plus("Quartermaster's Kit");
  if (hasTrait(p, "of-stiff") && stat === "CHA" && opts.friendly && site.type === "rookery") minus("Stiff Collar, Cold Parlor");
  if (hasTrait(p, "of-bullet") && stat === "STR" && opts.force && (g.weather.id === "rain" || g.weather.id === "storm")) minus("Old Ball in the Shoulder");

  if (hasTrait(p, "md-parlour") && stat === "CHA" && site.type === "society") plus("Parlour Presence");
  if (hasTrait(p, "md-table") && skill === "occult" && stat === "LOR") plus("The Turning Table");
  if (hasTrait(p, "md-hush") && skill === "etiquette" && opts.human) plus("Hushed Drawing-Room");
  if (hasTrait(p, "md-whisper") && skill === "ancient" && (site.type === "necropolis" || site.type === "sacred")) plus("Whispers from the Graves");
  if (hasTrait(p, "md-silver") && skill === "seduction" && opts.friendly) plus("Silver-Tongued Séance");
  if (hasTrait(p, "md-frail") && stat === "STR" && (opts.confront || opts.force)) minus("Frail Vessel");
  if (hasTrait(p, "md-cold") && skill === "stealth" && (site.type === "rookery" || site.type === "port")) minus("Cold Drafts Follow Her");
  if (hasTrait(p, "md-charlatan") && skill === "investigation" && site.type === "institution") minus("Branded a Charlatan");
  if (hasTrait(p, "md-trance") && stat === "PER" && p.flags.includes(`night-fail:${g.day - 1}`) && !p.flags.includes(`md-trance-done:${g.day}`)) minus("Too Deep in Trance");

  if (hasTrait(p, "aq-loupe") && stat === "PER" && (site.type === "ruin" || skill === "forensics" || p.relics.length > 0)) plus("Jeweller's Loupe");
  if (hasTrait(p, "aq-auction") && skill === "etiquette" && (site.type === "society" || !!site.market)) plus("Auction-House Nod");
  if (hasTrait(p, "aq-catalog") && skill === "investigation" && (site.type === "institution" || site.type === "ruin")) plus("Cross-Referenced Index");
  if (hasTrait(p, "aq-sigil") && skill === "occult" && (site.type === "necropolis" || site.type === "ruin")) plus("Rubbings from the Crypt");
  if (hasTrait(p, "aq-charts") && skill === "navigation" && (!isLondon(site.area) || opts.hazard)) plus("Old Portolan Charts");
  if (hasTrait(p, "aq-dusty") && stat === "STR" && (opts.confront || opts.hazard)) minus("Dust in the Lungs");
  if (hasTrait(p, "aq-pedantic") && stat === "CHA" && opts.friendly && site.type !== "institution") minus("Pedantic Bore");
  if (hasTrait(p, "aq-nearsight") && skill === "firearms" && (g.weather.id === "fog" || g.weather.id === "rain")) minus("Spectacles Fogged");
  if (hasTrait(p, "aq-obsessed") && skill === "stealth") minus("Lost in the Footnotes");

  if (hasTrait(p, "ap-mortar") && skill === "forensics") plus("Steady Mortar Hand");
  if (hasTrait(p, "ap-night") && skill === "stealth" && (site.type === "rookery" || site.type === "port")) plus("Night-Bell Discretion");
  if (hasTrait(p, "ap-fumes") && skill === "etiquette" && site.type === "society") minus("Stained Fingers, Sharp Fumes");
  if (hasTrait(p, "ap-cough") && stat === "STR" && (g.weather.id === "smog" || g.weather.id === "fog")) minus("Sulphur Cough");

  if (hasTrait(p, "ag-coat") && skill === "stealth" && isLondon(site.area)) plus("Reversible Coat");
  if (hasTrait(p, "ag-cipher") && stat === "INT" && (skill === "forensics" || opts.imp)) plus("Cipher Notebook");
  if (hasTrait(p, "ag-bolthole") && skill === "deception" && opts.human) plus("Bolthole Key");
  if (hasTrait(p, "ag-cynic") && skill === "occult" && site.type === "sacred") minus("Trusts No Priest");
  if (hasTrait(p, "ag-cold") && stat === "CHA" && opts.hire) minus("Too Long on the Watch");

  if (hasTrait(p, "kp-keys") && stat === "PER" && (site.type === "institution" || siteState === "abandoned")) plus("Heavy Ring of Keys");
  if (hasTrait(p, "kp-dose") && skill === "medicine") plus("Ward Sedative");
  if (hasTrait(p, "kp-stiff") && skill === "etiquette" && site.type === "society") minus("Institutional Manner");
  if (hasTrait(p, "kp-lantern") && skill === "stealth" && isLondon(site.area)) minus("Heavy Boots on Cobbles");

  if (hasTrait(p, "sg-lantern") && skill === "stealth" && (site.type === "port" || site.area === "docks")) plus("Shuttered River-Lantern");
  if (hasTrait(p, "sg-brace") && stat === "STR" && opts.confront && (site.type === "port" || site.type === "rookery")) plus("Belaying Pin");
  if (hasTrait(p, "sg-parlour") && skill === "etiquette" && site.type === "society") minus("Salt on the Boots");
  if (hasTrait(p, "sg-superstition") && stat === "WIL" && (opts.confront || opts.horror) && !!site.water && !!manifest(g)?.veil) minus("River Superstition");

  return delta;
}

function explainScore(g: Game, p: Player, stat: Stat, skill?: SkillId, opt?: { lead?: boolean; force?: boolean; ward?: boolean; hazard?: boolean; human?: boolean; encounter?: boolean; confront?: boolean; cleanse?: boolean; horror?: boolean; friendly?: boolean; hire?: boolean; imp?: boolean; calm?: boolean; ritual?: boolean; face?: boolean; evade?: boolean; search?: boolean; omen?: boolean; event?: boolean; breach?: boolean }) {
  const lines: string[] = [];
  let score = p.stats[stat];
  lines.push(`${stat} ${score}`);
  if (skill) {
    let v = skillOf(p, skill);
    if (opt?.lead && p.companion && p.companion.id && COMP_BY_ID[p.companion.id]?.skill === skill) v = Math.max(v, p.companion ? COMP_BY_ID[p.companion.id]!.skillValue : v);
    score += v;
    lines.push(`${SKILL_NAME[skill]} +${v}`);
    const pen = p.skillPen?.[skill] ?? 0;
    if (pen > 0) {
      score -= pen;
      const past = BACKSTORIES.find((b) => b.id === p.pastId)?.name ?? "The past";
      lines.push(`${past} −${pen}`);
    }
  }
  const area = areaOf(p.site);
  const type = siteOf(p.site).type;
  if (area === "whitechapel" && (skill === "streetwise" || skill === "intimidation")) {
    score += 1;
    lines.push("Whitechapel +1");
  }
  if (area === "docks" && (skill === "navigation" || skill === "survival")) {
    score += 1;
    lines.push("The docks +1");
  }
  if (area === "city" && (stat === "LOR" || skill === "investigation" || skill === "forensics" || skill === "deception")) {
    score += 1;
    lines.push("The City +1");
  }
  if (area === "southwark" && (skill === "mesmerism" || skill === "seduction")) {
    score += 1;
    lines.push("Southwark +1");
  }
  if (has(p, "lore_ruin") && type === "ruin" && stat === "LOR") {
    score += 1;
    lines.push("Ruin lore +1");
  }
  if (skill === "investigation" && (p.traits.includes("lies") || skillOf(p, "investigation") >= 0 && false)) score += p.traits.includes("lies") ? 1 : 0;
  if (p.traits.includes("lies") && skill === "investigation") {
    score += 1;
    lines.push("Taste lies +1");
  }
  if (p.traits.includes("owl") && stat === "PER" && afterDark(p)) {
    score += 1;
    lines.push("Night owl +1");
  }
  const traitPlus: string[] = [];
  if (p.traits.includes("sm-river") && skill === "navigation" && (area === "docks" || area === "southwark")) traitPlus.push("River-Strong +1");
  if (p.traits.includes("sm-owl") && stat === "PER" && afterDark(p) && !p.traits.includes("owl")) traitPlus.push("Night Owl +1");
  if (p.traits.includes("dl-hounds") && skill && !isLondon(area) && (skill === "firearms" || skill === "survival")) traitPlus.push("Riding to Hounds +1");
  if (p.traits.includes("dl-latin") && skill === "ancient" && (type === "society" || type === "institution")) traitPlus.push("Finishing-School Latin +1");
  if (p.traits.includes("in-surgeon") && skill === "forensics" && (type === "institution" || type === "necropolis")) traitPlus.push("Police Surgeon's Friend +1");
  if (p.traits.includes("in-cult") && skill === "occult" && opt?.human) traitPlus.push("Cult Files +1");
  if (p.traits.includes("ur-cat") && skill === "survival" && stat === "STR") traitPlus.push("Climbs Like a Cat +1");
  if (p.traits.includes("ur-alley") && skill === "navigation" && isLondon(area)) traitPlus.push("Knows Every Alley +1");
  if (p.traits.includes("ur-lies") && skill === "investigation" && opt?.human) traitPlus.push("Can Taste Lies +1");
  if (p.traits.includes("of-ground") && skill === "navigation" && !isLondon(area) && !opt?.hazard) traitPlus.push("Read the Ground +1");
  if (p.traits.includes("of-tatar") && skill === "ancient" && (type === "ruin" || type === "sacred")) traitPlus.push("The Tatar Inscriptions +1");
  if (p.traits.includes("ag-plaster") && skill === "forensics" && opt?.human) traitPlus.push("Plaster Casts +1");
  if (p.traits.includes("ag-pistol") && skill === "firearms") traitPlus.push("Pocket Pistol +1");
  if (p.traits.includes("kp-hold") && skill === "intimidation" && opt?.human) traitPlus.push("A Keeper's Hold +1");
  if (p.traits.includes("kp-scribble") && skill === "ancient" && type === "institution") traitPlus.push("The Patients' Scribblings +1");
  if (p.traits.includes("kp-lies") && skill === "investigation" && opt?.human) traitPlus.push("Can Taste Lies +1");
  if (p.traits.includes("hs-saw") && skill === "intimidation" && stat === "STR") traitPlus.push("FOR YOU · Bone-Saw +1");
  if (p.traits.includes("hs-lesson") && skill === "occult" && opt?.cleanse) traitPlus.push("FOR YOU · The Dead-House Lesson +1");
  if (p.traits.includes("cp-gun") && skill === "firearms" && opt?.confront) traitPlus.push("FOR YOU · Gun-Deck Drill +1");
  if (p.traits.includes("cp-pidgin") && skill === "ancient" && (type === "port" || type === "ruin")) traitPlus.push("FOR YOU · Pidgin and Pitch +1");
  if (p.traits.includes("sg-wherry") && skill === "survival" && stat === "STR") traitPlus.push("FOR YOU · The Wherry's Back +1");
  if (p.traits.includes("sg-tide") && skill === "navigation" && stat === "INT") traitPlus.push("FOR YOU · Tide-Tables by Heart +1");
  if (p.traits.includes("ap-latin") && skill === "occult" && stat === "LOR") traitPlus.push("FOR YOU · Apothecary's Latin +1");
  if (p.traits.includes("ap-grip") && skill === "survival" && (type === "necropolis" || type === "wilderness")) traitPlus.push("FOR YOU · Gatherer's Grip +1");
  if (p.traits.includes("sc-folio") && skill === "occult" && (type === "institution" || type === "ruin")) traitPlus.push("Annotated Folio +1");
  if (p.traits.includes("sc-don") && skill === "etiquette" && (type === "society" || type === "institution")) traitPlus.push("Senior Common Room +1");
  if (p.traits.includes("sc-lamp") && stat === "PER" && afterDark(p)) traitPlus.push("Midnight Oil +1");
  if (p.traits.includes("sc-corresp") && skill === "navigation" && !isLondon(area)) traitPlus.push("Continental Correspondent +1");
  if (p.traits.includes("in-beat") && skill === "streetwise" && (area === "whitechapel" || area === "southwark")) traitPlus.push("Old Beat Copper +1");
  if (p.traits.includes("in-whistle") && skill === "intimidation" && opt?.human) traitPlus.push("Peeler's Whistle +1");
  if (p.traits.includes("hs-ether") && skill === "forensics" && (type === "institution" || type === "necropolis")) traitPlus.push("Ether & Sponge +1");
  if (p.traits.includes("hs-bedside") && stat === "CHA" && type === "institution") traitPlus.push("Bedside Composure +1");
  if (p.traits.includes("vc-parish") && skill === "etiquette" && (type === "sacred" || area === "whitechapel")) traitPlus.push("Parish Shepherd +1");
  if (p.traits.includes("vc-latin") && skill === "ancient") traitPlus.push("Seminary Greek & Latin +1");
  if (p.traits.includes("vc-vigil") && stat === "PER" && afterDark(p)) traitPlus.push("Night-Watch Prayer +1");
  if (p.traits.includes("oc-sigil") && skill === "ancient" && (type === "ruin" || type === "necropolis")) traitPlus.push("Chalk-Smudged Fingers +1");
  if (p.traits.includes("oc-omen") && stat === "PER" && (siteStateOf(g, p) === "blighted" || siteStateOf(g, p) === "infested")) traitPlus.push("Crows on the Sill +1");
  if (p.traits.includes("oc-shadow") && skill === "stealth") traitPlus.push("Back-Door Conjurer +1");
  if (p.traits.includes("oc-barter") && skill === "streetwise" && (area === "southwark" || area === "docks")) traitPlus.push("Cunning-Folk Barter +1");
  if (p.traits.includes("ur-gutter") && skill === "stealth" && isLondon(area) && afterDark(p)) traitPlus.push("Gutter-Swift +1");
  if (p.traits.includes("ur-blarney") && skill === "deception" && (type === "society" || type === "institution" || type === "rookery")) traitPlus.push("Cheeky Blarney +1");
  if (p.traits.includes("rp-shorthand") && skill === "investigation" && (type === "society" || type === "institution")) traitPlus.push("Pitman Shorthand +1");
  if (p.traits.includes("rp-presspass") && skill === "etiquette" && (type === "institution" || type === "port")) traitPlus.push("Press Gallery Pass +1");
  if (p.traits.includes("rp-nose") && stat === "PER" && opt?.encounter) traitPlus.push("Nose for Trouble +1");
  if (artBuff(p, "scholar", g.day) && (stat === "LOR" || skill === "ancient")) traitPlus.push("Marginalia Cross-Reference +1");
  if (traitPlus.length) {
    score += 1;
    lines.push(traitPlus[0]!);
    if (traitPlus.length > 1) lines.push(`Traits add at most +1. Kept ${traitPlus[0]}. Set aside ${traitPlus.slice(1).join(", ")}.`);
  }
  if (strong(p, "s_street") && skill === "streetwise" && isLondon(area)) {
    score += 1;
    lines.push("Street-born +1");
  }
  if (strong(p, "s_force") && opt?.force) {
    score += 1;
    lines.push("Force +1");
  }
  const chaFlat: { n: number; label: string }[] = [];
  if (stat === "CHA") {
    if ((strong(p, "s_society_cha") || (skillOf(p, "etiquette") >= 4 && !strong(p, "s_society_cha"))) && type === "society") {
      const bonus = strong(p, "s_society_cha") ? 1 : 2;
      chaFlat.push({ n: bonus, label: `Society +${bonus}` });
    }
    if (p.holdings.includes("club") && type === "society") chaFlat.push({ n: 1, label: "Club +1" });
    if (p.companion?.id === "fane" && area === "mayfair") chaFlat.push({ n: 2, label: "Fane +2" });
    if (p.companion?.id === "delphine" && type === "society") chaFlat.push({ n: 1, label: "Delphine +1" });
    if (chaFlat.length) {
      const best = chaFlat.reduce((a, b) => (b.n > a.n ? b : a));
      score += best.n;
      lines.push(best.label);
      if (chaFlat.length > 1) {
        const aside = chaFlat.filter((c) => c !== best).map((c) => c.label);
        lines.push(`Charm does not stack. Kept ${best.label}. Set aside ${aside.join(", ")}.`);
      }
    }
  }
  if (p.companion?.id === "quill") {
    score += stat === "LOR" ? 1 : 0;
    if (stat === "LOR") lines.push("Quill +1 Lore");
  }
  if (p.companion?.id === "delphine" && type === "society" && stat !== "CHA") {
    score += 1;
    lines.push("Delphine +1");
  }
  if (p.relics.includes("lamassu") && skill === "ancient") {
    score += 1;
    lines.push("Lamassu +1");
  }
  if (p.relics.includes("mortsafe") && type === "necropolis") {
    score += 1;
    lines.push("Mortsafe +1");
  }
  if (opt?.hazard && p.items.some((i) => i.id === "compass")) {
    score += 2;
    lines.push("Compass +2");
  }
  if (skill === "firearms" && p.items.some((i) => i.id === "revolver" && i.uses > 0)) {
    score += 2;
    lines.push("Revolver +2");
  }
  if (opt?.force && p.items.some((i) => i.id === "cane")) {
    score += 1;
    lines.push("Sword-Cane +1");
  }
  if (skill === "investigation" && afterDark(p) && p.items.some((i) => i.id === "lantern")) {
    score += 1;
    lines.push("Bull's-Eye Lantern +1");
  }
  if (opt?.ward && p.flags.includes("holy")) {
    score += 2;
    lines.push("Holy Water +2");
  }
  if (stat === "WIL" && p.flags.includes("dose")) {
    score += 2;
    lines.push("The dose +2");
  }
  if (p.flags.includes("brandy-1")) {
    score -= 1;
    lines.push("Ship's Brandy: −1");
  }
  if (has(p, "wil_institution") && type === "institution" && stat === "WIL") {
    score += 1;
    lines.push("The ward +1");
  }
  if (g.moods[area] === "resilient" && stat === "WIL") {
    score += 1;
    lines.push("Resilient +1");
  }
  if (strong(p, "s_taint_power") && p.taint >= 3 && skill === "occult") {
    score += 1;
    lines.push("Stain +1");
  }
  const impairedMind = p.traits.includes("steady") || strong(p, "s_medicine");
  if (p.health <= 5 && (stat === "STR" || stat === "PER")) {
    const pen = p.health <= 3 ? 2 : 1;
    score -= pen;
    lines.push(`Wounded −${pen}`);
  }
  const keeperCalm = artBuff(p, "keeper", g.day) && (skill === "intimidation" || skill === "mesmerism" || !!opt?.calm);
  if (p.sanity <= 5 && (stat === "INT" || stat === "WIL" || stat === "LOR") && !(impairedMind && skill === "medicine") && !keeperCalm) {
    const pen = p.sanity <= 3 ? 2 : 1;
    score -= pen;
    lines.push(`Shaken −${pen}`);
  }
  if (weak(p, "w_no_dose") && stat === "WIL" && !p.flags.includes("dosed-today") && !p.used.dose && !p.flags.includes(`art-dose:apothecary:${g.day}`)) {
    score -= 1;
    lines.push("Undosed −1 (The sealed letter)");
  }
  if (weak(p, "w_isolated_cha") && isolated(g, p) && stat === "CHA") {
    score -= 1;
    lines.push("Isolated −1");
  }
  if (p.traits.includes("mirror") && siteOf(p.site).water && stat === "WIL") {
    score -= 1;
    lines.push("Reflection −1");
  }
  if (p.traits.includes("dl-mirror") && stat === "WIL" && reflectionHere(p.site)) {
    score -= 1;
    lines.push("Cannot Stand Their Own Reflection −1");
  }
  if (p.traits.includes("sm-read") && skill === "ancient") {
    score -= 1;
    lines.push("Can't Read Well −1");
  }
  if (stat === "WIL" && g.weather.id === "storm" && (p.traits.includes("shock") || p.traits.includes("of-shock"))) {
    score -= 1;
    lines.push(p.traits.includes("of-shock") ? "Shell-Shock −1" : "Shell-shock −1");
  }
  if (p.traits.includes("in-tunnel") && stat === "PER" && !isLondon(area)) {
    score -= 1;
    lines.push("Tunnel Vision −1");
  }
  if (p.traits.includes("ur-jumps") && skill === "stealth" && afterDark(p)) {
    score -= 1;
    lines.push("Jumps at Shadows −1");
  }
  if (p.traits.includes("ag-keyholes") && skill === "investigation" && opt?.encounter && type === "society") {
    score -= 1;
    lines.push("Seen at Too Many Keyholes −1");
  }
  if (p.traits.includes("kp-quiet") && stat === "WIL" && g.sites[p.site]?.state === "abandoned") {
    score -= 1;
    lines.push("The Quiet Ward −1");
  }
  if (p.traits.includes("hs-nerves") && skill === "medicine" && type === "institution") {
    score -= 1;
    lines.push("AGAINST YOU · Operating-Theatre Nerves −1");
  }
  if (p.traits.includes("cp-legs") && stat === "PER" && (type === "society" || type === "institution")) {
    score -= 1;
    lines.push("AGAINST YOU · Sea-Legs on Land −1");
  }
  if (p.traits.includes("sg-customs") && skill === "stealth" && type === "port") {
    score -= 1;
    lines.push("AGAINST YOU · Customs Men Know That Face −1");
  }
  if (p.traits.includes("ap-unlicensed") && skill === "medicine" && (type === "institution" || type === "society")) {
    score -= 1;
    lines.push("AGAINST YOU · Unlicensed −1");
  }
  if (p.traits.includes("sc-fragile") && stat === "STR" && confrontish(opt)) {
    score -= 1;
    lines.push("Library-Pale −1");
  }
  if (p.traits.includes("sc-absent") && stat === "PER" && (type === "rookery" || type === "port")) {
    score -= 1;
    lines.push("Absent-Minded −1");
  }
  if (p.traits.includes("sc-dust") && skill === "stealth" && (p.site === "L-DL3" || type === "ruin" || type === "necropolis")) {
    score -= 1;
    lines.push("Asthmatic Cough −1");
  }
  if (p.traits.includes("sc-pedantic") && stat === "CHA" && (type === "rookery" || type === "port")) {
    score -= 1;
    lines.push("Pedantic Manner −1");
  }
  if (p.traits.includes("in-bottle") && stat === "WIL" && g.terror >= 8 && opt?.horror) {
    score -= 1;
    lines.push("Desk-Drawer Gin −1");
  }
  if (p.traits.includes("in-press") && stat === "CHA" && type === "society") {
    score -= 1;
    lines.push("Hounded by Fleet Street −1");
  }
  if (p.traits.includes("hs-tremor") && stat === "STR" && confrontish(opt)) {
    score -= 1;
    lines.push("Post-Mortem Tremor −1");
  }
  if (p.traits.includes("hs-laud") && stat === "WIL" && !p.flags.includes(`healed-today:${g.day}`) && !p.flags.includes(`laudanum:${g.day}`) && !p.flags.includes("dosed-today")) {
    score -= 1;
    lines.push("Self-Prescribed Tincture −1");
  }
  if (p.traits.includes("vc-guilt") && stat === "CHA" && type === "society") {
    score -= 1;
    lines.push("Unforgiven Sermon −1");
  }
  if (p.traits.includes("vc-frail") && stat === "STR") {
    score -= 1;
    lines.push("Fasting-Thin −1");
  }
  if (p.traits.includes("vc-rookery") && skill === "stealth" && (type === "rookery" || type === "port")) {
    score -= 1;
    lines.push("Marked Collar −1");
  }
  if (p.traits.includes("oc-parlour") && stat === "CHA" && (type === "society" || type === "sacred")) {
    score -= 1;
    lines.push("Smells of Brimstone −1");
  }
  if (p.traits.includes("oc-gaunt") && stat === "STR" && confrontish(opt)) {
    score -= 1;
    lines.push("Hollow-Ribbed −1");
  }
  if (p.traits.includes("oc-church") && skill === "etiquette" && type === "sacred") {
    score -= 1;
    lines.push("Uneasy Under Steeples −1");
  }
  if (p.traits.includes("ur-letters") && skill === "ancient") {
    score -= 1;
    lines.push("Rough Letters −1");
  }
  if (p.traits.includes("ur-hungry") && stat === "STR" && p.health <= 3) {
    score -= 1;
    lines.push("Empty Belly −1");
  }
  if (p.traits.includes("rp-deadline") && stat === "STR" && confrontish(opt)) {
    score -= 1;
    lines.push("Inky Fingers, Soft Hands −1");
  }
  if (p.traits.includes("rp-cynic") && skill === "occult") {
    score -= 1;
    lines.push("Fleet Street Cynic −1");
  }
  if (p.traits.includes("rp-loud") && skill === "stealth" && (type === "society" || type === "institution")) {
    score -= 1;
    lines.push("Never Drops the Notebook −1");
  }
  if (p.traits.includes("rp-nerves") && stat === "WIL" && g.terror >= 8 && opt?.horror) {
    score -= 1;
    lines.push("Coffee & Proof-Sheets −1");
  }
  if (g.weather.id === "fog" && stat === "PER") {
    score -= 1;
    lines.push("Fog: −1 PER");
  }
  if (g.weather.id === "fog" && (skill === "stealth" || opt?.evade)) {
    score += 1;
    lines.push("Thick Fog +1");
  }
  if (g.weather.id === "rain" && (skill === "investigation" || skill === "survival")) {
    score -= 1;
    lines.push("Rain: −1");
  }
  if (g.weather.id === "rain" && opt?.cleanse) {
    score += 1;
    lines.push("Driving Rain +1");
  }
  const twist = vtId(g);
  if (twist === "G1-glass" && skill === "occult" && p.sanity >= 4) {
    score += 1;
    lines.push("The Smoked Lenses +1");
  }
  if (twist === "G1-glass" && stat === "LOR" && p.sanity >= 4) {
    score += 1;
    lines.push("The Smoked Lenses +1");
  }
  if (twist === "G2-log" && type === "institution" && (skill === "forensics" || skill === "navigation")) {
    score += 1;
    lines.push("The Frozen Inkwell +1");
  }
  if (twist === "G3-cert" && type === "institution" && skill === "forensics") {
    score += 1;
    lines.push("The Twin Certificates +1");
  }
  const batchFor: string[] = [];
  const batchAgainst: string[] = [];
  score += batch2TraitScoreMods(g, p, stat, skill, opt ?? {}, batchFor, batchAgainst);
  lines.push(...batchFor, ...batchAgainst);
  const part3For: string[] = [];
  const part3Against: string[] = [];
  score += part3TraitScoreMods(g, p, stat, skill, opt ?? {}, part3For, part3Against);
  lines.push(...part3For, ...part3Against);
  const v1412For: string[] = [];
  const v1412Against: string[] = [];
  score += v1412TraitScoreMods(g, p, stat, skill, { ...(opt ?? {}), search: (opt as { search?: boolean } | undefined)?.search, omen: (opt as { omen?: boolean } | undefined)?.omen, event: (opt as { event?: boolean } | undefined)?.event, breach: (opt as { breach?: boolean } | undefined)?.breach }, v1412For, v1412Against);
  lines.push(...v1412For, ...v1412Against);
  if (g.lastLead && !g.lastLead.consumed && p.site === g.lastLead.siteId && (skill === "investigation" || opt?.confront || opt?.horror)) {
    score += 1;
    lines.push(`Last Lead (${g.lastLead.fallenName}) +1`);
  }
  if (artBuff(p, "officer", g.day) && (opt?.confront || opt?.force || opt?.hazard)) {
    score += 1;
    lines.push("Close Ranks +1");
  }
  if (artBuff(p, "medium", g.day) && (skill === "mesmerism" || skill === "occult")) {
    score += 1;
    lines.push("Part the Veil +1");
  }
  if (artBuff(p, "antiquarian", g.day) && (skill === "investigation" || skill === "ancient")) {
    score += 1;
    lines.push("Provenance Ledger +1");
  }
  if (artBuff(p, "apothecary", g.day) && (skill === "medicine" || stat === "WIL")) {
    score += 1;
    lines.push("Bitter Draught +1");
  }
  if (keeperCalm) {
    score += 2;
    lines.push("Iron Keys & Quiet Voice +2");
  }
  if (g.season === "cholera" && skill === "medicine" && type === "institution") {
    score += 1;
    lines.push("The Cholera Fog: Institution Medicine (+1)");
  }
  if (g.season === "comet" && (skill === "occult" || opt?.cleanse || opt?.ward || opt?.ritual)) {
    score += 1;
    lines.push("The Comet of '56 (+1)");
  }
  const omenReady = `watch-omen-ready:${p.site}:${g.day}`;
  if (p.flags.includes(omenReady)) {
    score += 1;
    lines.push("Omen Watch +1");
  }
  if (g.season === "freeze" && skill === "investigation" && !p.flags.includes(`freeze-clarity:${g.day}`)) {
    score += 1;
    lines.push("Cold Clarity +1");
  }
  return { score, lines };
}

function explainPeril(g: Game, p: Player, diff: 0 | 2 | 3, opt: { category?: Category; stat?: Stat; skill?: SkillId; threat?: number; hazard?: boolean; force?: boolean; action?: string; hush?: boolean; ward?: boolean }) {
  const lines: string[] = [];
  let total = 0;
  const st = g.sites[p.site]?.state ?? "normal";
  const add = (n: number, label: string) => {
    if (!n) return;
    total += n;
    const named = /[+−]\d/.test(label);
    lines.push(named ? label : `${label} ${n > 0 ? "+" : ""}${n}`);
  };
  if (st === "blighted") add(1, "Blighted: +1 Peril");
  if (st === "infested" || st === "abandoned") add(1, st);
  if (st === "corrupted") add(2, "corrupted");
  if (st === "sanctified") add(-1, "sanctified");
  if (g.terror >= 12) add(2, "Terror");
  else if (g.terror >= 8) add(1, "Terror");
  const site = siteOf(p.site);
  const twist = vtId(g);
  if (twist === "H1-tide" && site.water) add(1, "The False Low Tide (+1 Peril)");
  if (twist === "H2-guest" && opt.stat === "CHA" && site.area === "mayfair") add(1, "The Extra Place-Setting (+1 Peril)");
  if (twist === "H3-oil" && opt.stat === "PER" && g.flags.includes("lamplit")) add(1, "The Sour Tallow (+1 Peril after Dusk)");
  if (twist === "G1-chart" && (site.type === "port" || !isLondon(site.area))) add(1, "The Drifting Meridian (+1 Peril)");
  if (twist === "G2-log" && (site.type === "wilderness" || site.type === "port")) add(1, "The Frozen Inkwell (+1 Peril)");
  if (twist === "G3-cert" && opt.stat === "CHA" && (site.area === "whitechapel" || site.area === "city")) add(1, "The Twin Certificates (+1 Peril)");
  if (twist === "H4-dome" && site.type === "institution") add(1, "The Iron Whisper +1 Peril");
  if (twist === "G4-crate" && site.type === "port") add(1, "The Second Manifest +1 Peril");
  if (artBuff(p, "inspector", g.day)) add(-1, "Warrant of Entry −1 Peril");
  if (artBuff(p, "agent", g.day) && (opt.skill === "investigation" || opt.skill === "stealth" || opt.action === "shadow")) add(-1, "Dead Drop −1 Peril");
  if (p.traits.includes("dl-gossip") && (opt.skill === "stealth" || opt.action === "evade")) add(1, "Too Well Known +1 Peril");
  if (g.season === "gas" && g.flags.includes("lamplit") && (site.area === "whitechapel" || site.area === "southwark") && (opt.skill === "stealth" || opt.stat === "PER") && !hasLamp(p)) {
    add(1, "The Gasworks Strike (+1 Peril after Dusk)");
  }
  if (g.season === "dissolution" && (site.type === "society" || site.type === "institution") && st === "tense" && opt.category === "hostile") {
    add(1, "Parliament Dissolution +1 Peril");
  }
  if (opt.action === "face") add(1, "Reading a Familiar Face (+1 Peril)");
  if (diff === 2) add(2, "Challenging");
  if (diff === 3) add(3, "Very challenging");
  const iso = isolated(g, p);
  if (iso && afterDark(p)) add(1, "Isolated after dark, +1 Peril");
  else if (iso && g.weather.id === "clear") add(1, "Isolated in the cold, +1 Peril");
  if (opt.threat) add(opt.threat, "Threat");
  const mood = g.moods[areaOf(p.site)];
  if (!opt.hush && opt.category === "hostile" && (st === "tense" || mood === "tense")) {
    if (g.weather.id === "fog" && opt.ward) lines.push("Thick Fog masks the ward");
    else add(1, "Tense: +1 Peril");
  }
  if (opt.ward && g.weather.id === "fog" && (st === "tense" || mood === "tense") && opt.category !== "hostile") {
    lines.push("Thick Fog masks the ward");
  }
  if (opt.category === "hostile" && mood === "desperate") add(1, "Desperate: +1 Peril");
  if (mood === "fearful" && opt.stat === "CHA") add(2, "Fearful: +2 Peril");
  if (mood === "apathetic" && (opt.skill === "investigation" || opt.skill === "streetwise")) add(2, "Apathetic: +2 Peril");
  if (mood === "corrupted" && opt.skill === "occult") add(2, "Corrupted: +2 Peril");
  if (!opt.hush && g.antagonists.some((a) => a.gone === 0 && a.site === p.site)) add(1, "Foe present");
  if (!opt.hush && p.traits.includes("dreams") && g.heartId === "H1") add(1, "The drowning dream");
  return { total: Math.max(0, total), lines };
}

function endAction(g: Game): Game {
  const down = g.players.find((p) => p.alive && (p.health <= 0 || p.sanity <= 0));
  if (down && g.modal?.kind !== "final") {
    g.active = g.players.indexOf(down);
    g.modal = { kind: "final" };
    return g;
  }
  if (g.result) return g;
  const ended = doomNow(g);
  if (ended) return ended;
  syncDeedMilestones(g);
  noteCabinetDay(g);
  const nxt = nextAlive(g, g.active);
  if (nxt === null) return dusk(g);
  g.active = nxt;
  const p = P(g);
  if (p.flags.includes("arriving") && !p.atSea) {
    /* resolved at dawn */
  }
  return g;
}

function noteCabinetDay(g: Game) {
  const p = g.players[g.active];
  if (!p?.alive) return;
  if (p.traits.includes("dl-diary") && !p.flags.includes("diary-used") && siteOf(p.site).type === "society") {
    p.flags.push("diary-used");
    gainEv(g, p, "F", 1);
    journal(g, p, "Diary of Every Ball. Once an Act, at a Society site, gain 1 Forensic clue.");
  }
  if (p.traits.includes("dl-season") && (g.day === 1 || g.day === 4 || g.day === 7) && !p.flags.includes("season-checked")) {
    p.flags.push("season-checked");
    if (siteOf(p.site).type !== "society") {
      const note = addStanding(g, p, "mayfair", -1, true);
      journal(g, p, `The Season's Calendar. The first action was not at a Society site. ${note}`);
    }
  }
  if (p.traits.includes("ur-work") && !p.flags.includes("work-smell") && siteOf(p.site).type === "institution") {
    p.flags.push("work-smell");
    const before = p.sanity;
    hurt(g, p, 0, 1);
    const lost = before - p.sanity;
    journal(g, p, lost ? `The Workhouse Smell. The first action at an Institution loses ${lost} Sanity.` : "The Workhouse Smell. Sanity does not fall further.");
  }
  if (p.traits.includes("kp-bethlem") && (g.day === 1 || g.day === 4 || g.day === 7) && !p.flags.includes("bethlem-checked")) {
    p.flags.push("bethlem-checked");
    if (siteOf(p.site).type !== "institution") {
      const note = addStanding(g, p, "southwark", -1, true);
      journal(g, p, `Bound to Bethlem. The first action was not at an Institution. ${note}`);
    }
  }
}

function nextAlive(g: Game, from: number): number | null {
  const n = g.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    const p = g.players[i]!;
    if (p.alive && !p.passed) return i;
  }
  return null;
}

function rewardOmenWard(g: Game, siteId: string): string {
  const guard = `omen-warded:${g.day}:${siteId}`;
  const siteName = SITE_BY_ID[siteId]?.name ?? siteId;
  if (g.flags.includes(guard)) {
    return `The chalk ward at ${siteName} held against tonight's Omen.`;
  }
  g.flags.push(guard);
  const placerFlag = g.flags.find((f) => f.startsWith(`ward-by:${siteId}:`));
  const placerId = placerFlag ? placerFlag.split(":")[2] : "";
  const recipient =
    g.players.find((pl) => pl.alive && pl.id === placerId) ??
    g.players.find((pl) => pl.alive && pl.site === siteId) ??
    g.players[g.active] ??
    g.players.find((pl) => pl.alive);
  if (recipient && recipient.alive) {
    recipient.vp += 2;
    recipient.xp += 1;
  }
  g.flags = g.flags.filter((f) => !f.startsWith(`ward-by:${siteId}:`));
  const line = `The chalk ward at ${siteName} turned the Omen aside (+2 Deeds, +1 XP).`;
  g.nightLog.push({ title: "Turn the Omen", text: line });
  syncDeedMilestones(g);
  return line;
}

function markOmenWatch(g: Game, p: Player) {
  if (!g.omenSite || p.site !== g.omenSite || g.sites[p.site]?.ward) return;
  const f = `watch-omen:${p.site}:${g.day}`;
  if (!p.flags.includes(f)) p.flags.push(f);
  if (!g.flags.includes(f)) g.flags.push(f);
}

function resolveOmenWatch(g: Game, quietNight: boolean): boolean {
  const id = g.omenSite ?? "";
  if (!id || !g.flags.includes(`watch-omen:${id}:${g.day}`)) return false;
  const watchers = g.players.filter((pl) => pl.alive && pl.flags.includes(`watch-omen:${id}:${g.day}`));
  for (const w of watchers) {
    const nextReady = `watch-omen-ready:${id}:${g.day + 1}`;
    if (!w.flags.includes(nextReady)) w.flags.push(nextReady);
  }
  if (!quietNight) return false;
  const names = watchers.map((w) => w.name).join(" and ") || "The watch";
  const line = `${names} stood the watch at ${SITE_BY_ID[id]?.name ?? id} through a quiet night; the Omen found no purchase.`;
  g.nightLog.push({ title: "Stand the Watch", text: line });
  log(g, line);
  return true;
}

function watchShift(g: Game) {
  let n = 0;
  for (const p of g.players) {
    if (!p.alive) continue;
    if (p.flags.includes("night-kept")) n += 2;
    if (p.flags.includes("night-alone")) n -= 2;
  }
  return n;
}
function nightFaceKind(face: number, high: boolean, falseSafety: boolean): "quiet" | "worsen" | "terror" {
  const safe = falseSafety && (face === 3 || face === 4);
  if (face <= 2 || (face === 3 && !safe)) return "terror";
  if (!safe && (high ? face === 4 || face === 5 : face === 4)) return "worsen";
  return "quiet";
}
function nightShiftFor(g: Game, p: Player, choice: "sleep" | "alone" | "together") {
  let n = 0;
  for (const o of g.players) {
    if (!o.alive) continue;
    if (o.id === p.id) {
      if (choice === "together") n += 2;
      if (choice === "alone") n -= 2;
    } else {
      if (o.flags.includes("night-kept")) n += 2;
      if (o.flags.includes("night-alone")) n -= 2;
    }
  }
  return n;
}
export function nightCountLine(g: Game, p: Player, choice: "sleep" | "alone" | "together") {
  const high = (g.nightBase ?? g.terror) >= 8;
  const falseSafety = g.players.some((pl) => pl.alive && pl.companion && pl.companion.bond >= 3 && safeHere(g, pl));
  const shift = nightShiftFor(g, p, choice);
  const paranoia = g.quietStreak >= 3;
  let quiet = 0;
  let worsen = 0;
  let terror = 0;
  const count = (raw: number) => {
    const kind = nightFaceKind(clamp(raw + shift, 1, 20), high, falseSafety);
    if (kind === "quiet") quiet += 1;
    else if (kind === "worsen") worsen += 1;
    else terror += 1;
  };
  if (paranoia) {
    for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) count(Math.min(a, b));
  } else {
    for (let face = 1; face <= 20; face++) count(face);
  }
  const out = paranoia ? 400 : 20;
  return `Quiet ${quiet} in ${out}, site worsens ${worsen} in ${out}, Terror ${terror} in ${out}.`;
}
function nightOdds(high: boolean, together: boolean) {
  void high;
  void together;
  return "";
}
function nightThreshold(g: Game) {
  void g;
  return "";
}
const WATCH_TRUST = "They don't trust you enough yet to share the watch. Earn their trust with Shared confidence, once an Act: 1 Hour at Safe lodging, a Sanctified site, or a busy place.";
const EXPOSED_WATCH = "No rest, but no shelter either: Exposed lodging still takes its toll tonight.";
const ANCHOR_NIGHT = "Safe Anchorage: you ride at anchor. No Night Roll tonight.";
const ANCHOR_WATCH = "There is no Night Roll tonight. You ride at anchor, so there is no watch to keep.";
function nightAnchored(g: Game) {
  return g.players.some((pl) => pl.alive && pl.flags.includes("anchor"));
}
function nightChoice(g: Game, p: Player): Modal {
  noteTerm(g, p, "nightodds");
  const high = (g.nightBase ?? g.terror) >= 8;
  void high;
  const options: { id: string; label: string; detail: string; blocked?: string }[] = [];
  const kind = evidenceKind(watchEv(p.site));
  const exposed = safeHere(g, p) ? "" : ` ${EXPOSED_WATCH}`;
  const anchored = nightAnchored(g);
  if (anchored && p.companion) {
    options.push({
      id: "watch-together",
      label: "Keep watch together",
      detail: `No rest. −1 Bond, +1 ${kind} Evidence, +2 on the roll.${exposed}`,
      blocked: ANCHOR_WATCH,
    });
  } else if (p.companion) {
    const together = {
      id: "watch-together",
      label: "Keep watch together",
      detail: `No rest. −1 Bond, +1 ${kind} Evidence, +2 on the roll. ${nightCountLine(g, p, "together")}${exposed}${p.site === g.omenSite && !g.sites[p.site]?.ward ? " Standing watch on the Omen site: +1 on your first test here tomorrow, and holds the site if the Night Roll is Quiet." : ""}`,
    };
    options.push(
      p.companion.bond > 0
        ? together
        : { ...together, detail: `No rest. −1 Bond, +1 ${kind} Evidence, +2 on the roll. ${nightCountLine(g, p, "together")}${exposed}`, blocked: WATCH_TRUST },
    );
  }
  const omenWatchNote = p.site === g.omenSite && !g.sites[p.site]?.ward
    ? " Standing watch on the Omen site: +1 on your first test here tomorrow, and holds the site if the Night Roll is Quiet."
    : "";
  options.push({
    id: "watch-alone",
    label: "Keep watch alone",
    detail: anchored ? `No rest. +1 ${kind} Evidence, −2 on the roll.${exposed}` : `No rest. +1 ${kind} Evidence, −2 on the roll. ${nightCountLine(g, p, "alone")}${exposed}${omenWatchNote}`,
    ...(anchored ? { blocked: ANCHOR_WATCH } : {}),
  });
  options.push({
    id: "watch-sleep",
    label: "Sleep",
    detail: anchored ? "You rest as usual. Safe Anchorage: you ride at anchor. No Night Roll tonight." : `You rest as usual. ${nightCountLine(g, p, "sleep")}`,
  });
  return { kind: "fork", title: "Night", text: anchored ? "No Night Roll tonight." : nightThreshold(g), options };
}
function refreshOpenNight(g: Game) {
  if (g.modal?.kind !== "fork" || g.modal.title !== "Night") return;
  const p = g.players[g.active];
  if (!p?.alive) return;
  g.modal = nightChoice(g, p);
}
function grantWatchEvidence(g: Game, p: Player) {
  const key = watchEv(p.site);
  gainEv(g, p, key, 1);
  log(g, `${p.name} keeps watch. +1 ${evidenceKind(key)} Evidence.`);
}
function chooseWatch(g: Game, id: string): Game {
  const p = P(g);
  if (p.flags.includes("night-watch")) return g;
  if (nightAnchored(g) && id !== "watch-sleep") return g;
  if (id === "watch-together") {
    if (!p.companion || p.companion.bond <= 0) return g;
    p.companion.bond -= 1;
    p.flags.push("night-watch", "night-kept");
    grantWatchEvidence(g, p);
  } else if (id === "watch-alone") {
    p.flags.push("night-watch", "night-alone");
    grantWatchEvidence(g, p);
    markOmenWatch(g, p);
  } else {
    p.flags.push("night-watch");
  }
  if (id === "watch-together") markOmenWatch(g, p);
  g.modal = null;
  return advanceNight(g);
}
function dusk(g: Game): Game {
  if (g.notice === BRAVE_TOAST) g.notice = null;
  for (const pl of g.players) {
    if (!pl.alive) continue;
    if (pl.traits.includes("sr-curtain") && pl.evidence.T <= 0) {
      hurt(g, pl, 0, 1);
      log(g, `${pl.name}: Waiting for Applause. Ending the day with 0 Testimony costs 1 Sanity.`);
    }
  }
  if (g.day < 9 && g.imperatives.every((i) => i.stage >= 4)) return finishWithTier(g, resolveEndingTier(g, "case-closed"));
  const duskP = g.players.find((pl) => pl.alive && pl.hours <= 2) ?? P(g);
  if (duskP && maybeTriggerUnsettlingEvent(g, "night")) {
    g.flags.push("dusk-event");
    return g;
  }
  resolveIgnoredTelegraph(g);
  captureBoard(g);
  g.phase = "night";
  g.nightBase = g.terror;
  g.nightLog = [];
  for (const p of g.players) p.flags = p.flags.filter((f) => f !== "night-watch" && f !== "night-kept" && f !== "night-alone" && f !== "quiet-next");
  g.nightQ = [
    ...(g.breathing ? [] : [{ t: "watch" as const }]),
    { t: "lodging" },
    { t: "omen-named" },
    { t: "nightroll" },
    { t: "event" },
    { t: "omen" },
    { t: "omen" },
    { t: "omen" },
    { t: "omen" },
    { t: "clocks" },
    { t: "deadlines" },
    { t: "antagonists" },
    { t: "corrupt" },
  ];
  if (g.day === 3 || g.day === 6 || g.day === 9) g.nightQ.push({ t: "act" });
  if (g.day >= 9 || isForcedReckoningNight(g)) g.nightQ.push({ t: "ninth" });
  g.nightQ.push({ t: "done" });
  g.modal = { kind: "night" };
  g.breached = [];
  g.flags = g.flags.filter((f) => f !== "hold-said" && f !== "telegram-ready" && f !== "cap-noted" && f !== "terror-clipped" && !f.startsWith("terror-blocked:") && !f.startsWith("omen-held:"));
  return advanceNight(g);
}

function riverCalls(g: Game, p: Player): string | null {
  if (p.atSea || !p.traits.includes("sm-rivercall")) return null;
  const s = siteOf(p.site);
  if (s.type !== "port" && !s.name.toLowerCase().includes("foreshore")) return null;
  const r = die(g.seed, 6);
  g.seed = r.seed;
  const bite = r.n <= 3 ? (g.terror >= 10 ? 2 : 1) : 0;
  if (!bite) return `The River Calls. A d6 shows ${r.n}. The river is quiet.`;
  const before = p.sanity;
  hurt(g, p, 0, bite);
  const lost = before - p.sanity;
  return lost ? `The River Calls. A d6 shows ${r.n}. −${lost} Sanity.` : `The River Calls. A d6 shows ${r.n}. Sanity does not fall further.`;
}

function settleDoss(g: Game, pl: Player, choice: "coin" | "none" | number): string {
  if (choice === "coin" && pl.shillings >= 1) {
    loseMoney(pl, 1);
    return `Doss-House Thief. ${pl.name} loses 1s. Purse ${pl.shillings}s.`;
  }
  if (typeof choice === "number") {
    const item = pl.items[choice];
    if (item) {
      const name = ITEMS.find((i) => i.id === item.id)?.name ?? "an item";
      pl.items = pl.items.filter((_, i) => i !== choice);
      return `Doss-House Thief. ${pl.name} loses ${name}.`;
    }
  }
  return `Doss-House Thief. ${pl.name} has nothing left to lose.`;
}

export function advanceNight(g0: Game, depth = 0): Game {
  return vpCall(g0, () => advanceNightNow(g0, depth));
}
function advanceNightNow(g0: Game, depth = 0): Game {
  const g = clone(g0);
  if (g.modal?.kind === "choice" || g.modal?.kind === "fork" || g.modal?.kind === "final") return g;
  if (g.flags.includes("telegram-ready") && !g.nightQ.some((c) => c.t === "choice")) return g;
  if (g.phase === "night" && g.nightBase === undefined) g.nightBase = g.terror;
  if (depth === 0) g.nightCut = g.nightLog.length;
  const snapT = g.terror;
  const snapC = clockSnap(g);
  const snapL = g.nightLog.length;
  const cmd = g.nightQ.shift();
  if (!cmd) return g;
  if (cmd.t === "watch") {
    if (!g.breathing) {
      const next = g.players.find((pl) => pl.alive && !pl.flags.includes("night-watch"));
      if (next) {
        g.active = g.players.indexOf(next);
        g.nightQ.unshift({ t: "watch" });
        g.modal = nightChoice(g, next);
        return g;
      }
    }
  } else if (cmd.t === "lodging") {
    const lines: string[] = [];
    const mend: string[] = [];
    const doss: string[] = [];
    for (const p of g.players.filter((p) => p.alive)) {
      const keeping = p.flags.includes("night-kept") || p.flags.includes("night-alone");
      const safe = safeHere(g, p);
      if (safe && keeping && !p.atSea) {
        lines.push(`${p.name} keeps watch at ${siteOf(p.site).name}. No rest. The night's tax does not land.`);
      } else if (safe) {
        const paid = payLodging(g, p);
        let rent = "";
        if (paid === 0 && streetwiseLodge(g, p) && p.traits.includes("sg-rent") && !p.flags.includes("quay-rent")) {
          loseMoney(p, 1);
          p.flags.push("quay-rent");
          rent = " Rent for the Quay −1s.";
        }
        const bed = paid ? ` Pays ${paid}s for the bed.` : ` The bed costs nothing.${rent}`;
        const stName = g.sites[p.site]?.state;
        const wounded = stName === "blighted" || stName === "infested" || stName === "abandoned" || stName === "corrupted";
        if (!p.atSea) {
          const hurtBed = p.health < p.maxHealth || p.sanity < p.maxSanity;
          if (hurtBed) mend.push(p.id);
          if (wounded && stName) {
            lines.push(`${p.name} has shelter at ${siteOf(p.site).name}. The board marks it ${STATE_LABEL[stName]}. The night's tax does not land.${bed}${hurtBed ? " A recovery is offered." : " Nothing is left to mend."}`);
          } else if (hurtBed) lines.push(`${p.name} sleeps safe from the night's tax.${bed} A recovery is offered.`);
          else lines.push(`${p.name} sleeps safe from the night's tax.${bed} Nothing is left to mend.`);
          if (hasTrait(p, "kp-echoes") && siteOf(p.site).type === "necropolis" && p.reagents === 0) {
          hurt(g, p, 0, 1);
          lines.push(`${p.name}: Bedlam Echoes. Ending the day at a Necropolis costs 1 Sanity.`);
        }
        if (hasTrait(p, "md-shiver") && siteOf(p.site).type === "necropolis" && !p.flags.includes(`reagent-spent:${g.day}`)) {
          hurt(g, p, 0, 1);
          lines.push(`${p.name}: Chill of the Dead. Ending the day at a Necropolis costs 1 Sanity.`);
        }
        if (p.traits.includes("ar-portrait") && areaOf(p.site) === "mayfair" && g.terror >= 8) {
            hurt(g, p, 0, 1);
            lines.push(`${p.name}: The Watching Ancestor. Safe lodging in Mayfair still costs 1 Sanity.`);
          }
        } else lines.push(`${p.name} is at sea. Safe, and unrested.`);
      } else {
        const beforeH = p.health;
        const beforeS = p.sanity;
        hurt(g, p, isolated(g, p) ? 1 : 0, (g.weather.id === "drizzle" ? 2 : 1) + (p.traits.includes("nv-insomnia") ? 1 : 0));
        if (hasTrait(p, "ur-boots") && (g.weather.id === "clear" || g.season === "frost" || g.season === "freeze")) {
          hurt(g, p, 1, 0);
          lines.push(`${p.name}: Thin-Soled Boots. Ending the night outdoors costs 1 extra Health.`);
        }
        if (hasTrait(p, "kp-echoes") && siteOf(p.site).type === "necropolis" && p.reagents === 0) {
          hurt(g, p, 0, 1);
          lines.push(`${p.name}: Bedlam Echoes. Ending the day at a Necropolis costs 1 Sanity.`);
        }
        if (hasTrait(p, "md-shiver") && siteOf(p.site).type === "necropolis" && !p.flags.includes(`reagent-spent:${g.day}`)) {
          hurt(g, p, 0, 1);
          lines.push(`${p.name}: Chill of the Dead. Ending the day at a Necropolis costs 1 Sanity.`);
        }
        if (p.traits.includes("nv-insomnia")) log(g, `${p.name}: The Unfinished Chapter. Exposed sleep costs 1 extra Sanity.`);
        const tax = [`−${beforeS - p.sanity} Sanity`];
        if (beforeH !== p.health) tax.unshift(`−${beforeH - p.health} Health`);
        const warn = beforeS <= 5 ? ` Sanity was already ${beforeS} before the tax.` : "";
        const drizzle = g.weather.id === "drizzle" ? " Light Drizzle." : "";
        lines.push(`${p.name} is exposed at ${siteOf(p.site).name}. The night takes a tax (${tax.join(", ")}).${warn}${drizzle}`);
        if (p.traits.includes("marked") || p.traits.includes("in-marked") || p.traits.includes("of-marked") || p.traits.includes("ag-marked") || p.traits.includes("hs-marked") || p.traits.includes("cp-marked") || p.traits.includes("sg-marked") || p.traits.includes("ap-marked") || p.traits.includes("md-marked") || p.traits.includes("aq-marked")) {
          const r = die(g.seed, 6);
          g.seed = r.seed;
          if (r.n <= 2) {
            spawnNamed(g, p.site, "wraith");
            const cabinet = p.traits.includes("in-marked") || p.traits.includes("of-marked") || p.traits.includes("ag-marked") || p.traits.includes("hs-marked") || p.traits.includes("cp-marked") || p.traits.includes("sg-marked") || p.traits.includes("ap-marked") || p.traits.includes("md-marked") || p.traits.includes("aq-marked");
            lines.push(cabinet ? `Marked by the Fog. A d6 shows ${r.n}. A Fog-Wraith appears at ${siteOf(p.site).name}.` : "The fog raises a wraith where they slept.");
          }
        }
      }
      if (!keeping && !p.atSea && p.traits.includes("ur-doss") && p.site === "L-WC1") {
        const r = die(g.seed, 6);
        g.seed = r.seed;
        if (r.n <= 2) doss.push(p.id);
      }
      const called = riverCalls(g, p);
      if (called) lines.push(called);
    }
    g.nightLog.push({ title: "Lodging", text: lines.join(" ") });
    if (lines.length) log(g, `Night lodging. ${lines.join(" ")}`);
    for (const id of mend.reverse()) g.nightQ.unshift({ t: "mend", playerId: id });
    for (const id of doss.reverse()) g.nightQ.unshift({ t: "doss", playerId: id });
  } else if (cmd.t === "mend") {
    const pl = g.players.find((p) => p.id === cmd.playerId);
    if (pl) {
      const options: { id: string; label: string; detail: string }[] = [];
      if (pl.health < pl.maxHealth) {
        options.push({ id: "lodge-health", label: "Mend 1 Health", detail: `Health becomes ${Math.min(pl.maxHealth, pl.health + 1)}/${pl.maxHealth}.` });
      }
      if (pl.sanity < pl.maxSanity) {
        options.push({ id: "lodge-sanity", label: "Quiet 1 Sanity", detail: `Sanity becomes ${Math.min(pl.maxSanity, pl.sanity + 1)}/${pl.maxSanity}.` });
      }
      if (!options.length) {
        g.nightLog.push({ title: "Safe lodging", text: `${pl.name} slept safe and is already whole. Nothing is mended.` });
      } else {
        g.flags.push(`lodge:${pl.id}`);
        g.modal = {
          kind: "fork",
          title: "Safe lodging",
          text: `${pl.name} slept safe. Recover what is not already full. Health ${pl.health}/${pl.maxHealth}. Sanity ${pl.sanity}/${pl.maxSanity}.`,
          options,
        };
        return g;
      }
    }
  } else if (cmd.t === "doss") {
    const pl = g.players.find((p) => p.id === cmd.playerId);
    if (pl?.alive) {
      const coin = pl.shillings >= 1;
      const choices = pl.items.map((it, i) => ({ i, name: ITEMS.find((x) => x.id === it.id)?.name ?? "an item" }));
      if ((coin && choices.length) || choices.length > 1) {
        g.flags.push(`doss:${pl.id}`);
        g.modal = {
          kind: "fork",
          title: "Doss-House Thief",
          text: `${pl.name} lodged at the Rookery. Lose 1s or one chosen item.`,
          options: [
            ...(coin ? [{ id: "doss-coin", label: "Lose 1s", detail: `Purse becomes ${pl.shillings - 1}s.` }] : []),
            ...choices.map((c) => ({ id: `doss-item:${c.i}`, label: `Lose ${c.name}`, detail: "The thief takes this from the pockets." })),
          ],
        };
        return g;
      }
      const line = settleDoss(g, pl, coin ? "coin" : choices.length === 1 ? choices[0]!.i : "none");
      g.nightLog.push({ title: "Doss-House Thief", text: line });
      log(g, line);
    }
  } else if (cmd.t === "nightroll") {
    const anchored = nightAnchored(g);
    if (anchored) g.nightLog.push({ title: "Safe Anchorage", text: "You rode at anchor. The night did not roll its die." });
    if (g.breathing) {
      g.nightLog.push({ title: "Breathing room", text: "A stage was finished today. The night does not roll its die." });
    } else if (!anchored) {
      let seed = g.seed;
      let face: number;
      let other: number | null = null;
      let firstDie = 0;
      let paranoia = false;
      const forced = takeNightFace();
      if (forced !== null) {
        face = forced;
      } else {
        const a = die(seed, 20);
        seed = a.seed;
        face = a.n;
        firstDie = a.n;
        paranoia = g.quietStreak >= 3;
        if (paranoia) {
          const b = die(seed, 20);
          seed = b.seed;
          other = b.n;
          face = Math.min(a.n, b.n);
        }
        g.seed = seed;
      }
      const rawFace = face;
      const delta = watchShift(g);
      face = clamp(rawFace + delta, 1, 20);
      const vicarBless = g.players.find((pl) => pl.alive && artBuff(pl, "vicar", g.day));
      if (vicarBless) {
        face = Math.min(20, face + 2);
        consumeArtBuff(vicarBless, "vicar", g.day);
        g.nightLog.push({ title: "Night roll", text: `Vesper Benediction. +2 to tonight's Night Roll, now ${face}.` });
      }
      if (vtId(g) === "G1-beacon") face = Math.max(1, face - 1);
      if (g.season === "comet") {
        face = Math.max(1, face - 1);
        g.nightLog.push({ title: "Night roll", text: "The Comet of '56 (−1)" });
      }
      if (g.terror >= 9 && g.players.some((pl) => pl.alive && pl.traits.includes("cp-ghostcrew"))) {
        face = Math.max(1, face - 1);
        g.nightLog.push({ title: "Night roll", text: "The Watch Below (−1)" });
      }
      const rollBit = paranoia
        ? `Night Roll (Paranoia, 2d20 keep lower): ${firstDie} and ${other} → ${rawFace}.`
        : `Night Roll: d20 → ${rawFace}.`;
      const watchBit = delta ? ` The watch moves the face to ${face}.` : "";
      const bond3 = g.players.some((p) => p.alive && p.companion && p.companion.bond >= 3 && safeHere(g, p));
      const highNight = (g.nightBase ?? g.terror) >= 8;
      const falseSafety = bond3 && (face === 3 || face === 4);
      const terror = face <= 2;
      const dream = face === 3 && !falseSafety;
      const shift = !falseSafety && (highNight ? face === 4 || face === 5 : face === 4);
      if (bond3 && face <= 2) for (const p of g.players) if ((p.companion?.bond ?? 0) === 3) stepEmotion(p, -1, g);
      if (terror || dream) {
        for (const p of g.players) if (p.alive && !p.flags.includes(`night-fail:${g.day}`)) p.flags.push(`night-fail:${g.day}`);
      }
      let rose = "";
      if (terror) {
        rose = addTerror(g, 1, "Something watched you sleep.");
        if (g.season === "ninebells" && !g.flags.includes(`ninebells-fail:${g.act}`)) {
          g.flags.push(`ninebells-fail:${g.act}`);
          rose = `${rose} ${addTerror(g, 1, "The Fog of Nine Bells.")}`.trim();
        }
        g.quietStreak = 0;
        for (const p of g.players) if (p.traits.includes("dreams") && face <= 5) hurt(g, p, 0, 1);
      } else if (!dream) g.quietStreak += 1;
      if (dream) {
        rose = addTerror(g, 1, "Dream Vision.");
        g.quietStreak = 0;
      }
      if (shift) {
        const sites = g.players.filter((p) => p.alive).map((p) => p.site);
        const r = pick(g.seed, sites);
        g.seed = r.seed;
        const before = g.sites[r.item]?.state;
        const w = worsen(g, r.item, true, false, "lodging");
        const after = g.sites[r.item]?.state;
        if (/blighted|infested|corrupted|abandoned/i.test(w.text)) {
          for (const entry of g.nightLog) {
            if (/sleeps safe/.test(entry.text)) entry.text = entry.text.replace(/sleeps safe from the night's tax/g, "has shelter, though the ground will not stay quiet");
          }
        }
        const changed = before !== after || (w.spread?.length ?? 0) > 0;
        const result = /ward/i.test(w.text)
          ? w.text
          : changed
            ? w.text
              ? `A lodging site worsens. ${w.text}`
              : "A lodging site worsens."
            : w.text || "A lodging site worsens.";
        g.nightLog.push({ title: "Night roll", text: `${rollBit}${watchBit} ${result}`.replace(/\s{2,}/g, " ").trim() });
        if (w.spread?.length) queueBreach(g, r.item, "The safe place shifted onto corrupted ground.");
      } else if (terror || dream) {
        const voice: string[] = [];
        for (const pl of g.players) {
          if (!pl.alive || !pl.traits.includes("hs-voice")) continue;
          hurt(g, pl, 0, 1);
          voice.push("The Patient's Voice −1 S");
          log(g, "The Patient's Voice −1 S");
        }
        const result = rose || (dream ? "Terror rises by 1. Dream Vision." : "Terror rises by 1.");
        g.nightLog.push({ title: "Night roll", text: `${rollBit}${watchBit} ${result}${voice.length ? ` ${voice.join(" ")}` : ""}`.replace(/\s{2,}/g, " ").trim() });
      } else {
        g.nightLog.push({ title: "Night roll", text: `${rollBit}${watchBit} The roll was high. The city hates that this is comforting.` });
      }
      if (vtId(g) === "H1-choir" && face >= 1 && face <= 4) {
        for (const pl of g.players) {
          if (!pl.alive || areaOf(pl.site) !== "docks") continue;
          hurt(g, pl, 0, 1);
          g.nightLog.push({ title: "Night roll", text: `${pl.name} hears the Bargemen's Choir. −1 Sanity.` });
        }
      }
      if (vtId(g) === "G3-tonic" && (terror || dream) && face >= 1 && face <= 5) {
        for (const pl of g.players) {
          if (!pl.alive) continue;
          pl.xp += 1;
        }
        g.nightLog.push({ title: "Night roll", text: "The Apothecary's Batch: +1 XP to each living investigator." });
      }
      if (g.terror >= 10) {
        const walked: string[] = [];
        for (const p of g.players) {
          if (!p.alive || !(p.traits.includes("sleep") || p.traits.includes("in-sleep") || p.traits.includes("ur-sleep") || p.traits.includes("kp-sleep"))) continue;
          const r = die(g.seed, 6);
          g.seed = r.seed;
          if (r.n !== 1) continue;
          const opts = [...new Set(links(g, p.site).map((l) => l.to))];
          if (!opts.length) continue;
          const dest = pick(g.seed, opts);
          g.seed = dest.seed;
          const from = siteOf(p.site).name;
          p.site = dest.item;
          walked.push(`Sleepwalker. A d6 shows 1. ${p.name} walks from ${from} to ${siteOf(dest.item).name}. No encounter. The lodging already taken stays.`);
        }
        if (walked.length) {
          const text = walked.join(" ");
          g.nightLog.push({ title: "Sleepwalker", text });
          log(g, text);
        }
      }
      for (const pl of g.players) {
        if (!pl.alive) continue;
        const low = face >= 1 && face <= 5;
        const fog = face >= 1 && face <= 4 && isLondon(areaOf(pl.site));
        if ((pl.traits.includes("sc-sleepless") || pl.traits.includes("vc-nightmare") || pl.traits.includes("rp-haunted")) && low) {
          hurt(g, pl, 0, 1);
          g.nightLog.push({ title: "Night roll", text: `${pl.name} loses 1 Sanity to the night.` });
        }
        if (pl.traits.includes("oc-fog") && fog) {
          hurt(g, pl, 0, 1);
          g.nightLog.push({ title: "Night roll", text: `${pl.name}: Marked by the Fog. −1 Sanity.` });
        }
      }
    }
  } else if (cmd.t === "event") {
    const r = die(g.seed, 20);
    g.seed = r.seed;
    const text = nightEvent(g, r.n);
    if (text) g.nightLog.push({ title: "The world moves", text });
    districtNight(g);
  } else if (cmd.t === "omen-named") {
    escalateOverseasOmen(g);
    if (!keepOmenWord(g)) {
      const id = g.omenSite;
      if (!id || !g.sites[id]) {
        g.nightLog.push({ title: "Tonight's Omen", text: "Tonight's Omen finds no site left to name." });
      } else {
        const name = siteOf(id).name;
        const warded = !!g.sites[id].ward;
        if (warded) {
          worsen(g, id, true, false);
          const held = rewardOmenWard(g, id);
          g.nightLog.push({ title: "Tonight's Omen", text: `${name} was warded. Tonight's Omen is stopped. The salt holds. The ward is spent.` });
          g.notice = held;
          for (const pl of g.players) if (pl.alive) journal(g, pl, held);
          markSiteScar(g, id, "warded");
        } else {
          const quietNight = !g.nightLog.some((l) => /Terror rises|Dream Vision|site worsens|lodging site worsens/i.test(l.text));
          if (resolveOmenWatch(g, quietNight)) {
            /* Watch held the Omen through a quiet night. */
          } else {
            const w = worsen(g, id, true, false);
            const kept = `The Omen kept its word at ${name}. The street darkened before the watch could reach it.`;
            const text = w.text ? `Tonight's Omen falls on ${name}. ${w.text} ${kept}` : `Tonight's Omen falls on ${name}. ${kept}`;
            g.nightLog.push({ title: "Tonight's Omen", text: text.replace(/\s{2,}/g, " ").trim() });
            for (const pl of g.players) if (pl.alive) journal(g, pl, kept);
            markSiteScar(g, id, "scarred");
            if (vtId(g) === "H2-mirror") addTerror(g, 1, "The Looking-Glass Alibi.");
            if (w.spread?.length) queueBreach(g, id, "Tonight's Omen opened it.");
          }
        }
      }
    }
  } else if (cmd.t === "omen") {
    const rate = omenRate(g);
    const index = g.nightLog.filter((l) => l.title.startsWith("Omen")).length;
    if (index >= rate) {
      /* The band has taken its share. This slot is not a card. */
    } else {
      let card = g.omen.shift();
      if (!card) {
        const back = shuffle(g.seed, g.omenDiscard);
        g.seed = back.seed;
        g.omen = back.arr;
        g.omenDiscard = [];
        card = g.omen.shift();
      }
      if (card) {
        g.omenDiscard.unshift(card);
        const w = worsen(g, card, true, false);
        if (w.text) g.nightLog.push({ title: `Omen ${index + 1}`, text: w.text });
        if (w.spread?.length) queueBreach(g, card, "An omen opened it.");
      }
    }
  } else if (cmd.t === "clocks") {
    const lines: string[] = [];
    const breaches: { from: string; why: string }[] = [];
    let calamityUsed = false;
    for (const imp of g.imperatives) {
      if (imp.stage >= 4) continue;
      const step = g.terror >= 10 && (g.day < 7 || g.day > 8) ? 2 : 1;
      const before = imp.clock;
      const def = IMP_BY_ID[imp.id]!;
      if (before + step >= 6) {
        if (calamityUsed) {
          const heldAt = Math.min(5, before);
          if (before !== heldAt) {
            imp.clock = heldAt;
            const line = `${def.name} ${before}/6 → ${imp.clock}/6. A second calamity will not share this night. It waits at the brink.`;
            lines.push(line);
            log(g, line);
          } else {
            const line = `${def.name} stays at ${imp.clock}/6. A second calamity will not share this night.`;
            lines.push(line);
            log(g, line);
          }
          continue;
        }
        calamityUsed = true;
        const cf = `calamity-hit:${imp.id}`;
        if (!g.flags.includes(cf)) g.flags.push(cf);
        const rose = addTerror(g, 2, `${def.name}: calamity.`);
        imp.clock = 3;
        const ant = g.antagonists.find((a) => a.id === def.antagonist);
        let extra = "";
        const target = calamitySite(g, def.id, ant?.site ?? "");
        if (target) {
          const w = worsen(g, target, false, false, "calamity");
          extra = w.text ? ` ${w.text}` : "";
          if (w.spread?.length) breaches.push({ from: target, why: "A calamity opened it." });
        }
        const named = target ? siteOf(target).name : ant ? siteOf(ant.site).name : "";
        const flavor = (/holds at/.test(rose) ? "" : cleanRise(def.calamity)).replace(/a foreshore site/gi, named || "the foreshore");
        const jumped = Math.max(0, 6 - before);
        const fill = before >= 6 ? `${def.name} is already at 6/6.` : `${def.name} ${before}/6 → 6/6 (+${jumped}).`;
        const clockLine = `${fill} Calamity. The clock fills, then is set to 3/6. Extra pips are lost.`;
        log(g, clockLine);
        const line = [clockLine, flavor, rose, extra].filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
        lines.push(line);
      } else {
        imp.clock = before + step;
        const line = `${def.name} ${before}/6 → ${imp.clock}/6. The clock advances ${step === 1 ? "one pip" : "two pips"} because Terror is ${g.terror}.`;
        lines.push(line);
        log(g, line);
      }
    }
    queueBreaches(g, breaches);
    g.nightLog.push({ title: "Clocks", text: lines.join(" ") || "No doom is ticking." });
  } else if (cmd.t === "deadlines") {
    const lines: string[] = [];
    for (const pr of [...g.pressures]) {
      pr.deadline -= 1;
      const name = PRESSURES.find((p) => p.id === pr.id)?.name ?? "A pressure";
      const where = siteOf(pr.site).name;
      if (pr.deadline <= 0) {
        const extra = ignorePressure(g, pr.uid);
        lines.push(extra ? `${name} at ${where} expires: ${extra}` : `${name} at ${where} expires.`);
        noteReliefUsed(g, pr.id);
      } else {
        lines.push(`${name} at ${where}. ${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left.`);
        if (pr.id === "P2" && pr.deadline === 1) {
          const who = g.players.filter((p) => p.companion).map((p) => COMP_BY_ID[p.companion!.id]?.name ?? "Your companion");
          const names = who.length ? who.join(" and ") : "Your companion";
          lines.push(`${names} will leave if Someone You Care About is not answered. One night remains. They go because the crisis was ignored, not because you sent them away.`);
        }
      }
    }
    const body = lines.join(" ");
    g.nightLog.push({ title: "Pressures", text: body || "Nothing is due." });
  } else if (cmd.t === "antagonists") {
    const lines: string[] = [];
    const breaches: { from: string; why: string }[] = [];
    for (const ant of g.antagonists) {
      if (ant.gone > 0) {
        ant.gone -= 1;
        if (ant.gone === 0) lines.push(`${ANTAGONISTS.find((a) => a.id === ant.id)?.name} returns.`);
        continue;
      }
      const r = die(g.seed, 6);
      g.seed = r.seed;
      const scheme = g.playerCount === 1 ? r.n <= 4 : r.n <= 3;
      const def = ANTAGONISTS.find((a) => a.id === ant.id)!;
      if (scheme) {
        if (def.scheme === "worsen") {
          const place = siteOf(ant.site).name;
          const before = g.sites[ant.site]?.state;
          const w = worsen(g, ant.site, false, false, "scheme");
          const after = g.sites[ant.site]?.state;
          if (w.spread?.length && !/ward/i.test(w.text)) breaches.push({ from: ant.site, why: "A foe opened it." });
          if (before && after && before !== after) {
            const verb = after === "blighted" ? "blights" : after === "infested" ? "infests" : after === "corrupted" ? "corrupts" : after === "tense" ? "strains" : "worsens";
            lines.push(`${def.name} ${verb} ${place}, which is now ${STATE_LABEL[after]}.`);
          } else if (/ward/i.test(w.text)) {
            lines.push(`${def.name} strikes at ${place}. ${w.text}`);
          } else if (w.spread?.length) {
            lines.push(`${def.name} strikes at ${place}. The corruption looks for a new door.`);
          } else {
            lines.push(w.text ? `${def.name} schemes at ${place}. ${w.text}` : `${def.name} schemes at ${place}.`);
          }
        } else if (def.scheme === "sanity") {
          const hits: string[] = [];
          for (const pl of g.players) {
            if (!pl.alive || areaOf(pl.site) !== areaOf(ant.site)) continue;
            const before = pl.sanity;
            hurt(g, pl, 0, 1);
            const lost = before - pl.sanity;
            hits.push(lost ? `${pl.name} −${lost} Sanity (now ${pl.sanity}/${pl.maxSanity})` : `${pl.name} loses no Sanity`);
          }
          lines.push(hits.length ? `${def.name} drains the district's nerve. ${hits.join(". ")}.` : `${def.name} drains the district's nerve. No one is in ${AREA_NAME[areaOf(ant.site)] ?? "that district"} to feel it. Sanity −0.`);
        } else if (def.scheme === "cult") {
          spawnNamed(g, ant.site, "cultists");
          lines.push(`${def.name} seats a cult at ${siteOf(ant.site).name}.`);
        } else {
          const hits: string[] = [];
          for (const pl of g.players) {
            if (!pl.alive || pl.site !== ant.site) continue;
            const before = pl.health;
            hurt(g, pl, 2, 0);
            const lost = before - pl.health;
            hits.push(lost ? `${pl.name} −${lost} Health (now ${pl.health}/${pl.maxHealth})` : `${pl.name} loses no Health`);
          }
          lines.push(hits.length ? `${def.name} practices. ${hits.join(". ")}.` : `${def.name} practices at ${siteOf(ant.site).name}. No one is there to be cut. Health −0.`);
        }
      } else {
        const top = g.omenDiscard[0];
        if (top) ant.site = top;
        lines.push(`${def.name} moves${top ? ` toward ${siteOf(top).name}` : ""}.`);
      }
    }
    queueBreaches(g, breaches);
    const mover = g.antagonists.find((a) => a.gone === 0);
    if (mover && !g.flags.includes(`trace-act:${g.act}`)) {
      const text = pickAntagonistTrace(g.seed, g.act);
      g.flags.push(`trace-act:${g.act}`);
      g.antagonistTrace = { act: g.act, siteId: mover.site, text };
      lines.push(text);
    }
    const body = lines.join(" ");
    g.nightLog.push({ title: "Antagonists", text: body || "No one moves." });
  } else if (cmd.t === "corrupt") {
    const bits: string[] = [];
    for (const pl of g.players) {
      if (!pl.alive || g.sites[pl.site]?.state !== "corrupted") continue;
      const before = pl.sanity;
      hurt(g, pl, 0, 1);
      const lost = before - pl.sanity;
      const line = lost
        ? `${pl.name} on corrupted ground at ${siteOf(pl.site).name}: −${lost} Sanity. Now ${pl.sanity}/${pl.maxSanity}.`
        : `${pl.name} on corrupted ground at ${siteOf(pl.site).name} loses no further Sanity.`;
      bits.push(line);
      log(g, line);
    }
    if (!bits.length) {
      /* A quiet night is not a corrupted one. No card. */
    } else {
      g.nightLog.push({ title: "Corrupted night", text: bits.join(" ") });
    }
  } else if (cmd.t === "act") {
    const lines = scoreAct(g);
    const back = shuffle(g.seed, g.omenDiscard);
    g.seed = back.seed;
    g.omen = [...back.arr, ...g.omen];
    g.omenDiscard = [];
    const majority = "Majority means the most standing in a district, once holdings are added and infamy is taken away. A tie shares the lesser prize. No standing means no majority.";
    const bills: string[] = [];
    for (const pl of g.players) {
      if (pl.alive && pl.traits.includes("aq-hoarder")) {
      if (pl.shillings >= 1) {
        loseMoney(pl, 1);
        bills.push(`Cannot Part with a Curio. ${pl.name} pays 1s for storage. Purse ${pl.shillings}s.`);
      } else {
        const note = addStanding(g, pl, "city", -1, true);
        bills.push(`Cannot Part with a Curio. ${pl.name} cannot pay 1s. ${note}`);
      }
    }
    if (!pl.alive || !pl.traits.includes("of-half")) continue;
      if (pl.shillings >= 1) {
        loseMoney(pl, 1);
        bills.push(`Half-Pay and Mess Bills. ${pl.name} pays 1s. Purse ${pl.shillings}s.`);
      } else {
        const note = addStanding(g, pl, "mayfair", -1, true);
        bills.push(`Half-Pay and Mess Bills. ${pl.name} cannot pay 1s. ${note}`);
      }
    }
    const harbourWait: string[] = [];
    for (const pl of g.players) {
      if (!pl.alive || !pl.traits.includes("cp-harbour")) continue;
      const due = g.terror >= 10 ? 3 : 2;
      if (pl.shillings < due) {
        const note = addStanding(g, pl, "docks", -1, true);
        bills.push(`Harbour Dues. You haven't enough to pay ${due}s in harbour dues. You lose 1 Standing in Docks & Limehouse. ${note}`);
      } else harbourWait.push(pl.id);
    }
    for (const pl of g.players) {
      if (!pl.alive) continue;
      if (pl.traits.includes("br-billable")) {
        if (pl.shillings >= 2) {
          loseMoney(pl, 2);
          bills.push(`Chambers Overhead. ${pl.name} pays 2s. Purse ${pl.shillings}s.`);
        } else {
          const note = addStanding(g, pl, "city", -1, true);
          bills.push(`Chambers Overhead. ${pl.name} cannot pay 2s. ${note}`);
        }
      }
    }
    for (const line of bills) log(g, line);
    g.nightLog.push({ title: `Act ${g.act} ends`, text: `${majority} ${lines.join(" ") || "No district has a majority."}${bills.length ? ` ${bills.join(" ")}` : ""}` });
    for (const id of harbourWait.reverse()) g.nightQ.unshift({ t: "harbour", playerId: id });
  } else if (cmd.t === "harbour") {
    const pl = g.players.find((p) => p.id === cmd.playerId && p.alive && p.traits.includes("cp-harbour"));
    if (pl) {
      const due = g.terror >= 10 ? 3 : 2;
      if (pl.shillings < due) {
        const note = addStanding(g, pl, "docks", -1, true);
        appendHarbour(g, `Harbour Dues. You haven't enough to pay ${due}s in harbour dues. You lose 1 Standing in Docks & Limehouse. ${note}`);
      } else {
        g.modal = {
          kind: "fork",
          title: "Harbour Dues",
          text: `Harbour Dues. Pay ${due}s, or lose 1 Standing in Docks & Limehouse.`,
          options: [
            { id: `harbour-pay:${pl.id}:${due}`, label: `Pay ${due}s`, detail: `Purse becomes ${pl.shillings - due}s.` },
            { id: `harbour-refuse:${pl.id}:${due}`, label: "Refuse: lose 1 Standing in Docks & Limehouse.", detail: "Standing in Docks & Limehouse falls by 1." },
          ],
        };
        return g;
      }
    }
  } else if (cmd.t === "ninth") {
    const unresolved = g.imperatives.filter((i) => i.stage < 4).length;
    const rose = unresolved ? addTerror(g, unresolved * 3, "Unresolved dooms present their bill.") : "";
    g.nightLog.push({ title: "The ninth night", text: unresolved ? `${unresolved} doom${unresolved > 1 ? "s" : ""} unpaid. ${rose}` : "Both dooms are quiet. Morning will be a reckoning of a gentler kind." });
  } else if (cmd.t === "done") {
    const rose = g.terror > (g.nightBase ?? g.terror) || terrorRose(g);
    for (const entry of g.nightLog) {
      if (!/The city is quiet/.test(entry.text)) continue;
      if (rose || !quietCityAllowed(g)) entry.text = entry.text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
    }
    if (!rose && quietCityAllowed(g) && !g.nightLog.some((l) => /The city is quiet\./.test(l.text))) {
      g.nightLog.push({ title: "The city", text: "The city is quiet." });
    }
    sealNight(g, snapT, snapC, snapL);
    const ended = doomNow(g);
    if (ended) return ended;
    if (offerFinalStand(g)) return g;
    return readyTelegram(g);
  } else if (cmd.t === "choice") {
    const name = cmd.from ? siteOf(cmd.from).name : "the corruption";
    const why = cmd.why || "The corruption will not stay put.";
    if (cmd.closed === "ward") {
      const logged = [...g.log].reverse().find((l) => /Terror \d+ → \d+/.test(l.text) && l.day === g.day);
      const rose = logged && g.terror !== snapT ? logged.text : "";
      const line = `${name} was warded. The salt holds. The ward is spent. The breach does not open.${rose ? ` ${rose}` : ""}`;
      g.nightLog.push({ title: "Ward", text: line });
      if (!rose) log(g, line);
    } else if (!cmd.seen) {
      if (cmd.closed === "nowhere" || cmd.sites.length < 2) {
        const rose = addTerror(g, 1, `Breach at ${name}. ${why} Nowhere connected can take the spread.`);
        const line = rose || `Breach at ${name}. ${why}`;
        g.nightLog.push({ title: "Breach", text: line });
        if (!rose) log(g, line);
      } else {
        const rose = addTerror(g, 1, `Breach at ${name}. ${why}`);
        const line = rose || `Breach at ${name}. ${why}`;
        g.nightLog.push({ title: "Breach", text: line });
        if (!rose) log(g, line);
        if (g.terror < 15) g.nightQ.unshift({ ...cmd, seen: true });
      }
    } else if (g.terror >= 15) {
      /* The line that reached 15 already ends the night. */
    } else {
      g.nightQ.unshift(cmd);
      g.modal = { kind: "choice", title: "Breach", text: cmd.prompt, sites: cmd.sites, marks: cmd.marks };
      return g;
    }
  }
  sealNight(g, snapT, snapC, snapL);
  const ended = doomNow(g);
  if (ended) return ended;
  if (g.players.some((p) => p.alive && (p.health <= 0 || p.sanity <= 0))) {
    const down = g.players.find((p) => p.alive && (p.health <= 0 || p.sanity <= 0))!;
    g.active = g.players.indexOf(down);
    g.modal = { kind: "final" };
    return g;
  }
  if (g.result) {
    g.modal = null;
    return g;
  }
  if (g.flags.includes("telegram-ready")) return g;
  if (g.nightQ.length > 0 && depth < 48) return advanceNight(g, depth + 1);
  return g;
}

export function chooseSpread(g0: Game, siteId: string): Game {
  const g = clone(g0);
  const cmd = g.nightQ[0];
  if (!cmd || cmd.t !== "choice") return g0;
  g.nightQ.shift();
  g.breachLock = true;
  const marked = cmd.marks?.[siteId] === "+1 Terror, no spread" || g.sites[siteId]?.state === "corrupted";
  const text = marked
    ? `No spread: +1 Terror, no spread. The breach stops at ${siteOf(siteId).name}. It takes no further step, and the corruption does not chain.`
    : strikeBreach(g, siteId);
  g.breachLock = false;
  g.nightLog.push({ title: "Spread", text });
  g.modal = { kind: "night" };
  return advanceNight(g);
}

export function readAndRise(g0: Game): Game {
  const g = clone(g0);
  if (g.phase !== "night" || g.result) return g0;
  if (g.modal?.kind === "choice" || g.modal?.kind === "fork" || g.modal?.kind === "final") return g0;
  if (!g.flags.includes("telegram-ready")) return g0;
  if (g.nightQ.some((c) => c.t === "choice")) return g0;
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  const dead = successorOwed(g);
  if (dead) return openSuccessor(g, dead);
  return finishNight(g);
}

export type TelegramLine = { heading: string; text: string };

function splitSentences(text: string): string[] {
  const held = text.replace(/\b(?:St|No|Nos|Mr|Mrs|Ms|Dr|Prof|Jr|Sr|Capt|Rev|Hon|Mt|Ft|Ltd|Sgt|Col|Gen|Lt)\./g, (m) => `${m.slice(0, -1)}\u0001`);
  return held
    .split(/(?<=\.)\s+/)
    .map((s) => s.replace(/\u0001/g, ".").trim())
    .filter(Boolean);
}

function telegramHeading(title: string, bit: string): string {
  if (/^night roll$/i.test(title) || title === "Breathing room") return "Night Roll";
  if (title === "Tonight's Omen") return / is now /.test(bit) ? "Site Changes" : "Omens";
  if (title === "Breach" || title === "Spread" || title === "Ward") return "Breaches";
  if (title === "Clocks" && /calamity/i.test(bit)) return "Calamities";
  if (/^Omen/.test(title)) return / is now /.test(bit) ? "Site Changes" : "Omens";
  if (title === "Lodging" || title === "Safe lodging") return "Lodging";
  if (title === "The city" || /^The city is quiet/.test(bit)) return "The city";
  if (/ is now /.test(bit)) return "Site Changes";
  return title;
}

function splitStates(phrase: string): string[] {
  return phrase
    .replace(/\.$/, "")
    .split(/\s*,\s*and\s*|\s+and\s+|\s*,\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSiteNow(text: string): { prefix: string; name: string; phrase: string } | null {
  const idx = text.lastIndexOf(" is now ");
  if (idx < 0 || !text.trim().endsWith(".")) return null;
  const phrase = text.slice(idx + " is now ".length).replace(/\.$/, "").trim();
  const left = text.slice(0, idx);
  const dot = left.lastIndexOf(". ");
  const prefix = dot >= 0 ? left.slice(0, dot + 1).trim() : "";
  const name = (dot >= 0 ? left.slice(dot + 2) : left).trim();
  if (!name || !/^[A-Z]/.test(name) || name.length > 80) return null;
  if (/^(Terror|Night|Calamity|Extra)\b/.test(name)) return null;
  return { prefix, name, phrase };
}

export function nightTelegram(g: Game): TelegramLine[] {
  const rose = g.terror > (g.nightBase ?? g.terror) || terrorRose(g);
  const lines: TelegramLine[] = [];
  for (const entry of g.nightLog) {
    if (entry.title === "Dawn waits") continue;
    let text = entry.text.replace(/\s{2,}/g, " ").trim();
    if (!text) continue;
    if (rose || !quietCityAllowed(g)) text = text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
    if (!text) continue;
    if (/^The city is quiet\.?$/.test(text)) {
      if (quietCityAllowed(g) && !rose) lines.push({ heading: "The city", text: "The city is quiet." });
      continue;
    }
    const bits = splitSentences(text);
    const night = /^night roll$/i.test(entry.title);
    const face = text.match(/→\s*(\d+)\./)?.[1] ?? "";
    for (let i = 0; i < bits.length; i++) {
      const raw = bits[i]!.trim();
      const bit = rose || !quietCityAllowed(g) ? raw.replace(/\s*The city is quiet\.?/g, "").trim() : raw;
      if (!bit || /^The city is quiet\.?$/.test(bit)) {
        if (!rose && quietCityAllowed(g) && /^The city is quiet\.?$/.test(raw)) lines.push({ heading: "The city", text: "The city is quiet." });
        continue;
      }
      const tm = bit.match(/^Terror (\d+) → (\d+) \(([+−])(\d+)\)\.?\s*(.*)$/);
      if (tm) {
        const sign = tm[3]!;
        const n = tm[4]!;
        let why = (tm[5] ?? "").replace(/\.$/, "").trim();
        let dream = /Dream Vision/.test(why);
        if (!why) {
          const nxt = bits[i + 1]?.trim() ?? "";
          if (night && /^(Something watched you sleep|Dream Vision)\.?$/.test(nxt)) {
            dream = /Dream Vision/.test(nxt);
            why = "roll";
            i += 1;
          } else if (!night) {
            const rest: string[] = [];
            let j = i + 1;
            while (j < bits.length) {
              const step = bits[j]!.trim();
              if (/^Terror \d+ →/.test(step) || /^Terror holds/.test(step) || / is now /.test(step)) break;
              rest.push(step.replace(/\.$/, ""));
              j += 1;
            }
            if (rest.length) {
              why = rest.join(". ");
              i = j - 1;
            }
          }
        }
        const shown = night && (why === "roll" || /Something watched you sleep|Dream Vision/.test(why) || !why)
          ? `${sign}${n} Terror — Night Roll (${face})`
          : why && why !== "roll"
            ? `${sign}${n} Terror — ${why.replace(/\.$/, "").trim()}`
            : `${sign}${n} Terror`;
        const heading = night
          ? "Night Roll"
          : entry.title === "Breach" || entry.title === "Ward"
            ? "Breaches"
            : /calamity/i.test(why) || /calamity/i.test(shown)
              ? "Calamities"
              : telegramHeading(entry.title, shown);
        lines.push({ heading, text: shown.replace(/\s{2,}/g, " ").trim() });
        if (dream) lines.push({ heading: "Night Roll", text: "Dream Vision." });
        continue;
      }
      if (/^Terror holds at the night's limit/.test(bit)) {
        const sentence = bit.endsWith(".") ? bit : `${bit}.`;
        lines.push({ heading: telegramHeading(entry.title, sentence), text: sentence });
        continue;
      }
      const sentence = bit.endsWith(".") ? bit : `${bit}.`;
      lines.push({ heading: telegramHeading(entry.title, sentence), text: sentence });
    }
  }
  const seen = new Map<string, number>();
  const merged: TelegramLine[] = [];
  for (const line of lines) {
    if (line.text === "The city is quiet.") continue;
    const site = parseSiteNow(line.text);
    if (!site) {
      merged.push(line);
      continue;
    }
    const states = splitStates(site.phrase);
    const prev = seen.get(site.name);
    const written = (prefix: string, phrase: string) => {
      const body = `${site.name} is now ${phrase}.`;
      return prefix ? `${prefix} ${body}` : body;
    };
    const end = states[states.length - 1] ?? "";
    if (prev === undefined) {
      seen.set(site.name, merged.length);
      merged.push({ heading: site.prefix ? line.heading : "Site Changes", text: written(site.prefix, end) });
    } else {
      const old = merged[prev]!;
      const oldSite = parseSiteNow(old.text);
      merged[prev] = { heading: old.heading, text: written(oldSite?.prefix ?? "", end) };
    }
  }
  const sealed = g.flags.includes("telegram-ready") || g.nightLog.some((l) => /The city is quiet\./.test(l.text));
  if (!rose && sealed && quietCityAllowed(g)) merged.push({ heading: "The city", text: "The city is quiet." });
  const apart = (t: string) => /^[+−]\d+ Terror\b/.test(t) || t === "Dream Vision." || t === "The city is quiet." || / is now /.test(t) || /^Terror holds/.test(t) || /no spread/i.test(t);
  const joined: TelegramLine[] = [];
  for (const line of merged) {
    if (!line.text.trim()) continue;
    const prev = joined[joined.length - 1];
    if (prev && prev.heading === line.heading && !apart(prev.text) && !apart(line.text)) {
      prev.text = `${prev.text.replace(/\s+$/, "")} ${line.text}`.replace(/\s{2,}/g, " ").trim();
    } else joined.push({ ...line });
  }
  const band = (line: TelegramLine) => {
    if (line.text === "The city is quiet.") return 8;
    if (/ is now /.test(line.text) || line.heading === "Site Changes") return 3;
    if (line.heading === "Lodging" || line.heading === "Safe lodging") return 0;
    if (line.heading === "Night Roll") return 1;
    if (line.heading === "Omens") return 2;
    if (line.heading === "Breaches") return 5;
    if (line.heading === "Calamities") return 6;
    if (line.heading === "The city") return 7;
    return 4;
  };
  const ordered = joined
    .map((line, i) => ({ line, i, b: band(line) }))
    .sort((a, b) => a.b - b.b || a.i - b.i)
    .map(({ line }) => {
      if (line.text === "The city is quiet.") return { heading: "The city", text: "The city is quiet." };
      if (/ is now /.test(line.text) || line.heading === "Site Changes") return { heading: "Site Changes", text: line.text };
      return line;
    });
  const lost = g.players.filter((p) => p.heir && !p.alive);
  const closer = hasLondonWoken(g)
    ? "The gas-lamps burn higher tonight; from Whitehall to the river, London is no longer watching alone."
    : g.terror >= 10
      ? "London no longer pretends to sleep; the streets are waiting for what comes next."
      : g.terror >= 5
        ? "The fog sits heavier on the eaves, and the city has begun to listen."
        : "The gas-lamps still hold the dark back, for tonight.";
  const ended = [...ordered, { heading: "The city", text: closer }];
  const seenTelegram = new Set<string>();
  const dedupedTelegram = ended.filter((line) => {
    const key = `${line.heading.trim()}\n${line.text.trim()}`;
    if (seenTelegram.has(key)) return false;
    seenTelegram.add(key);
    return true;
  });
  if (!lost.length) return dedupedTelegram;
  const names = lost.map((p) => p.name).join(", ");
  const text = lost
    .map((p) => (p.atSea ? `Fell at sea on Night ${g.day}.` : `Fell at ${siteOf(p.site).name} on Night ${g.day}.`))
    .join(" ");
  return [{ heading: `LOST TONIGHT: ${names}`, text }, ...dedupedTelegram];
}

export function debugJump(g0: Game, day: number, phase: "dawn" | "day" | "night"): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  const d = Math.max(1, Math.min(9, Math.floor(Number(day)) || 1));
  g.day = d;
  g.act = d <= 3 ? 1 : d <= 6 ? 2 : 3;
  maybeRevealVeiledTruth(g);
  g.phase = phase;
  g.modal = null;
  g.nightQ = [];
  g.notice = null;
  g.flags = g.flags.filter((f) => f !== "telegram-ready" && f !== "hold-said" && f !== "cap-noted" && f !== "terror-clipped" && !f.startsWith("terror-blocked:") && !f.startsWith("doom:"));
  for (const p of g.players) {
    if (!p.alive) continue;
    p.passed = false;
    p.hours = hoursMax(g, p);
  }
  clearDaySpent(g);
  if (phase === "dawn") {
    assignOmen(g);
    const spread = spreadDistrictMoods(g);
    const lines = ["The Morning Chronicle.", rumourLine(g.day), `Terror stands at ${g.terror}.`];
    if (spread) lines.push(spread);
    maybeAssignOverseasOmen(g, lines);
    const lead = todayLead(g);
    if (lead) lines.push(lead.heading, lead.line);
    const grace = grantGrace(g);
    if (grace) lines.push(grace);
    lines.push(...paperCrises(g));
    lines.push(omenPaper(g));
    lines.push(`Day ${g.day}. ${g.act === 1 ? "Subtle dread" : g.act === 2 ? "The city has noticed" : "Reality is fraying"}.`);
    lines.push(chronicleMood(g.terror));
    if (g.day === 1) lines.push(worldLine(g));
    pushSeasonDawn(g, lines);
    stampDawn(g, lines);
  }
  if (phase === "night") {
    g.nightBase = g.terror;
    g.nightLog = [{ title: "The city", text: "The city is quiet." }];
    g.flags.push("telegram-ready");
    g.modal = { kind: "night" };
  }
  if (phase === "day" || phase === "night") stampChronicleFillers(g);
  return g;
}

export function debugVitals(g0: Game, patch: { health?: number; sanity?: number; shillings?: number; hours?: number; terror?: number }): Game {
  return vpCall(g0, () => debugVitalsNow(g0, patch));
}
function debugVitalsNow(g0: Game, patch: { health?: number; sanity?: number; shillings?: number; hours?: number; terror?: number }): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  if (patch.health !== undefined) p.health = clamp(Math.floor(patch.health), 0, p.maxHealth);
  if (patch.sanity !== undefined) p.sanity = clamp(Math.floor(patch.sanity), 0, p.maxSanity);
  if (patch.shillings !== undefined) p.shillings = Math.max(0, Math.floor(patch.shillings));
  if (patch.hours !== undefined) p.hours = Math.max(0, Math.floor(patch.hours));
  if (patch.terror !== undefined) {
    g.terror = clamp(Math.floor(patch.terror), 0, 15);
    g.shownTerror = g.terror;
    if (g.terror >= 15) {
      if (!g.flags.some((f) => f.startsWith("doom:"))) g.flags.push("doom:The tester set Terror to 15.");
    } else g.flags = g.flags.filter((f) => !f.startsWith("doom:"));
  }
  return g;
}

export function debugHoursZero(g0: Game): Game {
  return debugVitals(g0, { hours: 0 });
}

export function debugTriggerNight(g0: Game): Game {
  let g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  g.phase = "day";
  g.modal = null;
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  for (const p of g.players) if (p.alive) p.passed = false;
  let guard = 0;
  while (g.phase === "day" && !g.result && guard < 8) {
    const p = g.players[g.active];
    if (!p || !p.alive || p.passed) break;
    p.hours = 0;
    g.modal = null;
    const next = doAction(g, "pass");
    if (next === g) break;
    g = next;
    guard += 1;
    if (g.modal) break;
  }
  return g;
}

export function debugSite(g0: Game, siteId: string, state: string): Game {
  const g = clone(g0);
  const rt = g.sites[siteId];
  if (!rt) return g0;
  const map: Record<string, SiteStateName> = {
    calm: "normal",
    normal: "normal",
    tense: "tense",
    blighted: "blighted",
    infested: "infested",
    corrupted: "corrupted",
  };
  const next = map[state.toLowerCase()];
  if (!next) return g0;
  rt.state = next;
  if (next !== "infested" && next !== "corrupted") rt.manifestation = null;
  return g;
}

export function debugMove(g0: Game, siteId: string): Game {
  const g = clone(g0);
  if (!g.sites[siteId]) return g0;
  const p = g.players[g.active];
  if (!p) return g0;
  p.site = siteId;
  p.atSea = false;
  if (!p.visited.includes(siteId)) p.visited.push(siteId);
  return g;
}

export function debugScore(g0: Game, vp: number): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p || !Number.isFinite(vp)) return g0;
  const n = Math.max(0, Math.floor(vp));
  p.vp = n;
  g.flags = g.flags.filter((f) => !f.startsWith(`debug-score:${p.id}:`));
  g.flags.push(`debug-score:${p.id}:${n}`);
  return g;
}

export function debugCompanion(g0: Game, id: string | null): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  if (!id) {
    p.companion = null;
    refreshOpenNight(g);
    return g;
  }
  if (!COMP_BY_ID[id]) return g0;
  p.companion = { id, bond: 1, emotion: "calm" };
  refreshOpenNight(g);
  return g;
}

/** Sets Bond only. The companion, and their mood, stay. */
export function debugBond(g0: Game, bond: number): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p?.companion || !Number.isFinite(bond)) return g0;
  p.companion.bond = clamp(Math.floor(bond), 0, 3);
  refreshOpenNight(g);
  return g;
}

export function debugWeather(g0: Game, id: string): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length) return g0;
  const def = WEATHER.find((w) => w.id === id);
  if (!def) return g0;
  g.weather = { id: def.id, daysLeft: def.days };
  return g;
}

export function debugSeason(g0: Game, id: string): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length) return g0;
  const next = id === "cordon" || id === "banks" || id === "frost" || id === "gas" || id === "cholera" || id === "comet" || id === "freeze" || id === "dissolution" || id === "equinox" || id === "ninebells" ? id : undefined;
  assignSeason(g, next);
  if (g.modal?.kind === "dawn") {
    const lines = g.modal.lines.filter((l) => l !== CORDON_DAWN && l !== BANKS_DAWN && l !== FROST_DAWN && l !== GAS_DAWN && l !== CHOLERA_LINE && l !== COMET_LINE && l !== FREEZE_LINE && l !== DISSOLUTION_LINE && l !== "The Equinox Gale howls off the estuary: river-district walks cost +1 Hour (cabs ignore), while Ward & Cleanse at Port sites gain +1." && l !== "The Fog of Nine Bells hangs over the spires: Thick Fog lasts +1 day, Sacred-site Willpower/Occult tests gain +1, and the first failed Night Roll each Act adds +1 Terror.");
    pushSeasonDawn(g, lines);
    g.modal = { ...g.modal, lines };
    if (g.dawnPaper && g.dawnPaper.day === g.day) g.dawnPaper = { day: g.day, lines: [...lines] };
  }
  return g;
}

export function debugPinTrait(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  const trait = TRAITS.find((t) => t.id === id);
  if (!p || !trait || (!isCabinet(trait.calling) && trait.id !== "dl-delicate")) return g0;
  if (p.traits.includes(id)) p.traits = p.traits.filter((t) => t !== id);
  else p.traits = [...p.traits, id];
  return g;
}

/** Sets the four Evidence counts. No toast, no flag, no clock, no event, and no pending card. */
export function debugEvidence(g0: Game, counts: { T: number; F: number; A: number; C: number }): Game {
  const g = clone(g0);
  if (g.screen !== "play" || g.result || !g.players.length) return g0;
  const p = g.players[g.active];
  if (!p) return g0;
  const next = { T: counts.T, F: counts.F, A: counts.A, C: counts.C };
  for (const key of ["T", "F", "A", "C"] as const) {
    if (!Number.isFinite(next[key])) return g0;
  }
  for (const key of ["T", "F", "A", "C"] as const) p.evidence[key] = clamp(Math.floor(next[key]), 0, 9);
  return g;
}

/** Sets Standing and Infamy in the district the investigator is standing in. Writes no debug flag. */
export function debugStanding(g0: Game, standing: number, infamy: number): Game;
export function debugStanding(g0: Game, area: string, delta: number): Game;
export function debugStanding(g0: Game, standingOrArea: number | string, infamyOrDelta: number): Game {
  if (typeof standingOrArea === "string") {
    return vpCall(g0, () => {
      const g = clone(g0);
      const p = g.players[g.active];
      if (!p) return g0;
      addStanding(g, p, standingOrArea, infamyOrDelta);
      return g;
    });
  }
  return vpCall(g0, () => debugStandingNow(g0, standingOrArea, infamyOrDelta));
}
function debugStandingNow(g0: Game, standing: number, infamy: number): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p || !Number.isFinite(standing) || !Number.isFinite(infamy)) return g0;
  const area = areaOf(p.site);
  const boxS = g.standing[area] ?? {};
  g.standing[area] = boxS;
  boxS[p.id] = clamp(Math.floor(standing), 0, 3);
  const boxI = g.infamy[area] ?? {};
  g.infamy[area] = boxI;
  boxI[p.id] = clamp(Math.floor(infamy), 0, 3);
  return g;
}

const UNKNOWN_CARD = "lh-unknown-card";
const DOCKS_CHANGED = "The docks have changed since you last walked them. A fresh card is drawn.";

function cardDeckKey(key: string) {
  return key !== "companions";
}

function scrubCardPiles(g: Game) {
  for (const pile of [g.decks, g.discards]) {
    if (!pile) continue;
    for (const key of Object.keys(pile)) {
      if (!cardDeckKey(key)) continue;
      const list = pile[key];
      if (!Array.isArray(list)) continue;
      pile[key] = list.filter((id) => !!CARD_BY_ID[id]);
    }
  }
}

function openCardId(modal: Game["modal"]): string | undefined {
  if (!modal || modal.kind !== "roll") return undefined;
  return modal.cardId;
}

/** Drop unknown card ids. If one is open, close it, say so, and draw again from the same deck. */
export const DAMAGED_SAVE_NOTE = "Your save had been damaged. It has been saved again from this game.";
export function withDamagedSaveNote(g0: Game): Game {
  const g = clone(g0);
  log(g, DAMAGED_SAVE_NOTE);
  return g;
}

const OLD_DEFAULTS: { professionId: string; from: string; to: string }[] = [
  { professionId: "smuggler", from: "Sal" + " Hughes", to: "Mrs. Nell Tarrant" },
  { professionId: "apothecary", from: "Solomon" + " Gedge", to: "Mr. Cornelius Wren" },
  { professionId: "captain", from: "Captain Silas " + "Dunmore", to: "Captain Josiah Keel" },
];

/** The name a slot list, a restored tab, or Continue should show. Does not write the save. */
export function shownName(professionId: string, name: string): string {
  const row = OLD_DEFAULTS.find((r) => r.professionId === professionId && r.from === name);
  return row ? row.to : name;
}

/** Rename an exact old default. A typed name is left alone. Running it again changes nothing. */
export function renameDefaults(g: Game): Game {
  for (const pl of g.players ?? []) pl.name = shownName(pl.professionId, pl.name);
  return g;
}

export const SMUGGLER_DRAFT_RETIRED = "The Smuggler you were making can no longer be finished. Start a new investigator from the beginning.";
export const APOTHECARY_DRAFT_RETIRED = "The Apothecary you were making can no longer be finished. Start a new investigator from the beginning.";

/** An unfinished Smuggler draft from before v1.332. A finished game is not one of these. */
export function retiredSmugglerDraft(g: { screen?: string; displayVersion?: string; draft?: { professionId?: string | null } | null } | null | undefined): boolean {
  if (!g?.draft || g.draft.professionId !== "smuggler") return false;
  if (g.screen === "play" || g.screen === "epilogue") return false;
  const v = g.displayVersion ?? "";
  return v === "1." + "331" || v === "1." + "330" || v === "1." + "329" || v === "1." + "328" || v === "1." + "327" || v === "1." + "326" || v === "";
}

/** An unfinished Apothecary draft from before v1.334. A finished game is not one of these. */
export function retiredApothecaryDraft(g: { screen?: string; displayVersion?: string; draft?: { professionId?: string | null } | null } | null | undefined): boolean {
  if (!g?.draft || g.draft.professionId !== "apothecary") return false;
  if (g.screen === "play" || g.screen === "epilogue") return false;
  const v = g.displayVersion ?? "";
  return v === "1." + "333" || v === "1." + "332" || v === "1." + "331" || v === "1." + "330" || v === "1." + "329" || v === "1." + "328" || v === "1." + "327" || v === "1." + "326" || v === "";
}

function bareNightTelegram(g: Game): boolean {
  if (g.modal?.kind !== "night") return false;
  if (nightTelegram(g).length > 0) return false;
  const paused = g.nightQ.some((c) => c.t === "choice");
  const ready = g.flags.includes("telegram-ready") && !paused;
  return !ready && !paused;
}
function nightChoiceStillWaiting(g: Game): Player | undefined {
  if (g.phase !== "night" || !g.nightQ.some((c) => c.t === "watch")) return undefined;
  const current = g.players[g.active];
  if (current?.alive && !current.flags.includes("night-watch")) return current;
  return g.players.find((pl) => pl.alive && !pl.flags.includes("night-watch"));
}
function reopenBareNight(g: Game) {
  if (!bareNightTelegram(g)) return;
  const who = nightChoiceStillWaiting(g);
  if (who) g.modal = nightChoice(g, who);
}
export function repairEmptyNight(g0: Game): Game {
  if (!bareNightTelegram(g0)) return g0;
  const g = clone(g0);
  reopenBareNight(g);
  return g.modal === g0.modal ? g0 : g;
}
function sameIds(a: string[] | undefined, b: string[]) {
  if (!a || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** A successor draft saved before its calling's own Pasts and traits were applied. Picked traits that are no longer offered are dropped. */
export function repairSuccessorDraft(g: Game): Game {
  const d = g.draft;
  if (d) d.portraitVariant = normalizePortraitVariant(d.professionId, d.portraitVariant);
  const id = d?.professionId;
  if (!d || !id || !g.flags.includes("heir")) return g;
  const pasts = [...(CALLING_PASTS[id] ?? ["widowed", "veteran"])];
  const traits = isCabinet(id)
    ? TRAITS.filter((t) => t.calling === id).map((t) => t.id)
    : (d.dealt ?? d.traitOptions ?? []).filter((t) => !TRAITS.find((x) => x.id === t)?.calling);
  if (sameIds(d.backOptions, pasts) && sameIds(d.traitOptions, traits)) return g;
  d.backOptions = d.backOptions ?? [];
  d.traitOptions = d.traitOptions ?? [];
  d.traitIds = d.traitIds ?? [];
  applyCallingSheet(d, id);
  return g;
}

/** Repair a waiting creation draft in place. Never deletes the draft, name, or chosen Portrait. */
export function repairCreationDraft(g: Game): Game {
  const d = g.draft;
  if (!d) return g;
  d.added = d.added ?? {};
  d.traitIds = d.traitIds ?? [];
  d.traitOptions = d.traitOptions ?? [];
  d.backOptions = d.backOptions ?? [];
  if (d.professionId && !PROF_BY_ID[d.professionId]) {
    d.professionId = null;
    d.backId = null;
    d.step = "calling";
  }
  if (d.professionId && PROF_BY_ID[d.professionId]) {
    applyCallingSheet(d, d.professionId);
    if (d.backId && (!d.backOptions.includes(d.backId) || !BACKSTORIES.some((b) => b.id === d.backId))) d.backId = null;
    d.traitIds = d.traitIds.filter((t) => d.traitOptions.includes(t));
    const cleaned: Partial<Record<SkillId, number>> = {};
    for (const [skill, n] of Object.entries(d.added)) {
      if (typeof n === "number" && Number.isInteger(n) && n > 0) cleaned[skill as SkillId] = n;
    }
    d.added = cleaned;
    if (!Number.isFinite(d.xp) || d.xp < 0) d.xp = professionXp(PROF_BY_ID[d.professionId]!);
    d.xpSpent = Math.max(0, Math.min(Number.isFinite(d.xpSpent) ? d.xpSpent : 0, d.xp));
  }
  if (d.step === "name") d.step = normalizeDraftStep(d);
  if (!d.professionId && d.step !== "calling") d.step = "calling";
  else if (!d.backId && (d.step === "temper" || d.step === "train" || d.step === "confirm")) d.step = d.professionId ? "past" : "calling";
  return g;
}

export function repairLoaded(g0: Game): Game {
  const g = clone(g0);
  repairSuccessorDraft(g);
  if (g.draft) repairCreationDraft(g);
  syncDeedMilestones(g, { quietLegacy: true });
  if (g.overseasOmen === undefined) g.overseasOmen = null;
  if (!g.overseasOmenHistory) g.overseasOmenHistory = [];
  if (g.lastLead === undefined) g.lastLead = undefined;
  if (g.eventLedger === undefined) g.eventLedger = undefined;
  if (g.witnessFlags === undefined) g.witnessFlags = undefined;
  if (g.antagonistTelegraph === undefined) g.antagonistTelegraph = undefined;
  if (g.antagonistTrace === undefined) g.antagonistTrace = undefined;
  if (g.draft) {
    g.draft.portraitVariant = normalizePortraitVariant(g.draft.professionId, g.draft.portraitVariant);
    if (g.draft.step === "name") g.draft.step = normalizeDraftStep(g.draft);
  }
  for (const pl of g.players) {
    if (pl.loan > 0 && !((pl.loanDue ?? 0) > 0)) pl.loanDue = 4;
  }
  renameDefaults(g);
  const offer = g.modal;
  if (offer?.kind === "roll" && !offer.loanOffer && offer.approaches.some((a) => !a.blocked && a.full.some((e) => e.op === "loan"))) {
    offer.loanOffer = freshLoanTerms(g);
  }
  scrubCardPiles(g);
  reopenBareNight(g);
  const open = openCardId(g.modal) ?? (g.pending ? openCardId(g.pending) : undefined);
  const unsettlingOpen =
    (g.modal?.kind === "roll" && g.modal.ctx.type === "encounter" && !!g.modal.ctx.unsettlingId) ||
    (g.pending?.kind === "roll" && g.pending.ctx.type === "encounter" && !!g.pending.ctx.unsettlingId) ||
    isUnsettlingCardId(open);
  if (unsettlingOpen) return g;
  if (!open || CARD_BY_ID[open]) return g;
  g.modal = null;
  if (g.pending && openCardId(g.pending) === open) g.pending = null;
  log(g, DOCKS_CHANGED);
  const p = g.players[g.active];
  if (!p) return g;
  const seen = g.seenToday[p.id];
  if (seen) g.seenToday[p.id] = seen.filter((id) => id !== p.site);
  const drawn = pullDeck(g, p.site);
  if (!drawn || !CARD_BY_ID[drawn]) {
    journal(g, p, "Nothing new stirs here today.");
    return g;
  }
  const card = CARD_BY_ID[drawn]!;
  g.seenCards ??= [];
  if (!g.seenCards.includes(card.id)) g.seenCards.push(card.id);
  g.modal = {
    kind: "roll",
    title: card.title,
    flavor: card.flavor,
    category: card.category,
    approaches: card.approaches,
    cardId: card.id,
    ctx: { type: "encounter" },
  };
  return g;
}

export function debugAddUnknownCard(g0: Game): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  const key = p.site;
  g.decks[key] = [UNKNOWN_CARD, ...(g.decks[key] ?? [])];
  g.discards[key] = [UNKNOWN_CARD, ...(g.discards[key] ?? [])];
  return g;
}

export function debugOpenUnknownCard(g0: Game): Game {
  const g = clone(g0);
  if (!g.players.length) return g0;
  g.modal = {
    kind: "roll",
    title: "A card from another year",
    flavor: "",
    approaches: [],
    cardId: UNKNOWN_CARD,
    ctx: { type: "encounter" },
  };
  return g;
}

export function debugEmptyDeck(g0: Game): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  g.decks[p.site] = [];
  return g;
}

export function debugFillLog(g0: Game): Game {
  const g = clone(g0);
  g.log = [];
  for (let i = 1; i <= 310; i++) log(g, `Log line ${i}`);
  return g;
}

/** Restore today's hidden-place Search and this site's encounter deck. Does not touch Evidence, the daily bonus, or a pending card. */
export function debugRearm(g0: Game): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  if (g.pending) {
    g.notice = "Finish the encounter first.";
    return g;
  }
  const p = g.players[g.active];
  if (!p) return g0;
  const hid = HIDDEN[areaOf(p.site)];
  if (hid) g.hidden[hid] = false;
  const key = p.site;
  const back = [...(g.discards[key] ?? []), ...(g.decks[key] ?? [])];
  const shuffled = shuffle(g.seed, back);
  g.seed = shuffled.seed;
  g.decks[key] = shuffled.arr;
  g.discards[key] = [];
  g.seenCards = (g.seenCards ?? []).filter((id) => CARD_BY_ID[id]?.site !== key);
  const seen = g.seenToday[p.id];
  if (seen) g.seenToday[p.id] = seen.filter((id) => id !== key);
  return g;
}

/** Seat one named horror, with no hits, on the investigator's site. An open encounter is left alone. */
export function debugSpawnHorror(g0: Game, id: string, horrorId?: string): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  const siteId = horrorId ? id : undefined;
  const hid = horrorId ?? id;
  if (!MANIFESTS.some((m) => m.id === hid)) return g0;
  const held = waitingCard(g.pending);
  const showing = waitingCard(g.modal);
  if (held || showing) {
    g.notice = "Finish the encounter first.";
    return g;
  }
  const p = g.players[g.active];
  if (!p) return g0;
  const where = siteId && g.sites[siteId] ? siteId : p.site;
  spawnNamed(g, where, hid, true);
  const rt = g.sites[where];
  if (rt?.manifestation?.id === hid) rt.state = "infested";
  return g;
}

/** Add one item already in the game. A full pack is left as it is. */
export function debugGiveItem(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  const relic = RELICS.find((r) => r.id === id);
  if (p && relic) {
    if (!p.relics.includes(relic.id)) p.relics.push(relic.id);
    return g;
  }
  const def = ITEMS.find((i) => i.id === id);
  if (!p || !def) return g0;
  if (p.items.filter((i) => !i.legacy).length >= carryLimit(p)) {
    g.notice = "Pack full.";
    return g;
  }
  p.items.push({ id: def.id, uses: def.uses });
  if (g.notice === "Pack full.") g.notice = null;
  return g;
}

/** Open an encounter or antagonist card that is already in the game. */
export function debugDrawEncounter(g0: Game, id: string): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  const card = CARD_BY_ID[id];
  if (card) {
    g.seenCards ??= [];
    if (!g.seenCards.includes(card.id)) g.seenCards.push(card.id);
    g.modal = {
      kind: "roll",
      title: card.title,
      flavor: card.flavor,
      category: card.category,
      approaches: card.approaches,
      cardId: card.id,
      ctx: { type: "encounter" },
    };
    return g;
  }
  const def = ANTAGONISTS.find((a) => a.id === id);
  if (!def) return g0;
  const alt = def.alt ?? { stat: def.test.stat === "WIL" ? ("INT" as const) : ("WIL" as const), skill: def.test.stat === "WIL" ? ("investigation" as const) : ("occult" as const), diff: def.test.diff };
  g.modal = {
    kind: "roll",
    title: def.name,
    flavor: def.text,
    approaches: [
      { id: "A", label: testName(def.test), test: def.test, full: [], complicated: [], failure: [] },
      { id: "B", label: testName(alt), test: alt, full: [], complicated: [], failure: [] },
    ],
    ctx: { type: "antagonist", antId: def.id },
  };
  return g;
}

/** Clear today's braved-the-dark limit for the investigator at the table. */
export function debugResetBonus(g0: Game): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  p.flags = p.flags.filter((f) => f !== "braved-dark");
  return g;
}

/** End as a Veil Holds win from the points already on the sheet. No skipped days or night events. */
export function debugEndVoyage(g0: Game): Game {
  return vpCall(g0, () => debugEndVoyageNow(g0));
}
function debugEndVoyageNow(g0: Game): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  g.notice = null;
  const ended = finishWithTier(g, resolveEndingTier(g, "case-closed"));
  if (ended.result) ended.result.veil = true;
  return ended;
}

function spawnNamed(g: Game, siteId: string, id: string, force = false) {
  const rt = g.sites[siteId];
  if (!rt) return;
  if (rt.manifestation && !force) return;
  rt.manifestation = { id, hits: 0 };
  if (rt.state === "normal" || rt.state === "tense" || rt.state === "blighted") rt.state = "infested";
  markHorror(g, siteId);
}

function nightEvent(g: Game, face: number) {
  if (face <= 3) {
    const held = (siteId: string) => g.flags.includes(`omen-held:${siteId}`);
    if (g.omen.some((siteId) => !held(siteId))) {
      while (g.omen[0] && held(g.omen[0])) {
        const skipped = g.omen.shift()!;
        g.omenDiscard.unshift(skipped);
      }
    }
    const id = g.omen[0];
    if (id && !held(id)) {
      g.omen.shift();
      g.omenDiscard.unshift(id);
      const w = worsen(g, id, true, false, "event");
      if (w.spread?.length) queueBreach(g, id, "The night's event opened it.");
      if (!w.text) return "";
      const place = siteOf(id).name;
      return w.text.includes(place) ? w.text : `${place}. ${w.text}`;
    }
    if (id && held(id)) return "";
  }
  if (face <= 6) {
    const names: string[] = [];
    for (const pl of g.players) {
      if (!pl.alive) continue;
      gainEv(g, pl, "T", 1);
      names.push(`${pl.name} +1 Testimony (now ${pl.evidence.T})`);
    }
    const text = names.length ? `A rumour reaches everyone. ${names.join("; ")}.` : "A rumour, and no one left to hear it.";
    log(g, text);
    return text;
  }
  if (face <= 9) {
    const first = g.players.find((pl) => pl.alive);
    if (!first) return "A minor ugliness in an alley. No one is left to find the coin.";
    first.shillings += 1;
    const text = `${first.name} finds a shilling in a bad place. +1s. Purse ${first.shillings}s.`;
    log(g, text);
    return text;
  }
  if (face <= 11) {
    const id = g.omen[0] ?? g.omenDiscard[0] ?? g.players.find((pl) => pl.alive)?.site ?? "L-WC1";
    const name = siteOf(id).name;
    const rose = addTerror(g, 1, `Something terrible happened at ${name}: a killing the papers will not print.`);
    return rose || `Something terrible happened at ${name}: a killing the papers will not print.`;
  }
  if (face <= 15) {
    const skipped: string[] = [];
    const limit = g.itemDeck.length;
    let spun = 0;
    while (g.itemDeck.length && spun < limit) {
      const item = g.itemDeck.shift()!;
      spun += 1;
      if (g.rows.market.includes(item)) skipped.push(item);
      else {
        g.rows.market.push(item);
        break;
      }
    }
    g.itemDeck.push(...skipped);
    return "A thing surfaces in the market, waiting for a buyer.";
  }
  if (face <= 17) {
    const imp = [...g.imperatives].sort((a, b) => b.clock - a.clock)[0];
    if (!imp || imp.stage >= 4) return "No doom is ticking, so no clock eases.";
    const before = imp.clock;
    imp.clock = Math.max(0, imp.clock - 1);
    const def = IMP_BY_ID[imp.id];
    if (imp.clock < before) {
      const line = `${def?.name ?? "A doom"} eases. Clock ${before}/6 → ${imp.clock}/6. The night's event rolls it back.`;
      log(g, line);
      return line;
    }
    return `${def?.name ?? "A doom"} is already at rest. The clock does not ease.`;
  }
  if (face === 19) {
    for (const p of g.players) p.hours = Math.max(0, p.hours);
    g.flags.push("lose-hour");
    return "Clocks run backward. Everyone will wake with one fewer Hour.";
  }
  const rose = addTerror(g, g.terror >= 8 ? 1 : 0, "A major encounter.");
  const site = g.omenDiscard[0] ?? g.players[0]?.site ?? "L-WC1";
  spawn(g, site);
  return rose ? `A horror takes ${siteOf(site).name}. ${rose}` : `A horror takes ${siteOf(site).name}.`;
}

function ignorePressure(g: Game, uid: string): string {
  const pr = g.pressures.find((p) => p.uid === uid);
  if (!pr) return "";
  const bits: string[] = [];
  if (pr.id === "P1") {
    const m = g.moods[pr.area];
    g.moods[pr.area] = m === "fearful" ? "desperate" : m === "desperate" ? "apathetic" : "fearful";
    bits.push(addTerror(g, 1, "A riot is nobody's problem until it is everyone's."));
    recordSiteScar(g, pr.site, "riot");
  } else if (pr.id === "P6") {
    const name = siteOf(pr.site).name;
    const a = worsen(g, pr.site, false, false, "crisis");
    const b = worsen(g, pr.site, false, false, "crisis");
    const text = siteChangeLine(name, [a, b]);
    if (text) bits.push(text);
    if (a.spread?.length) queueBreach(g, pr.site, "An expired crisis opened it.");
    if (b.spread?.length) queueBreach(g, pr.site, "An expired crisis opened it.");
  } else if (pr.id === "P8") {
    const sites = SITES.filter((s) => s.area === pr.area && !s.hidden).slice(0, 2);
    for (const s of sites) {
      const w = worsen(g, s.id, false, false, "crisis");
      if (w.text) bits.push(w.text);
      if (w.spread?.length) queueBreach(g, s.id, "An expired crisis opened it.");
    }
  } else if (pr.id === "P12") bits.push(addTerror(g, 1, "The fog hunted, and was not answered."));
  else if (pr.id === "P13" || pr.id === "P17") bits.push(addTerror(g, 1, `${PRESSURES.find((x) => x.id === pr.id)?.name ?? "The crisis"} went unanswered.`));
  else if (pr.id === "P14" || pr.id === "P15" || pr.id === "P16") {
    const w = worsen(g, pr.site, false, false, "crisis");
    if (w.text) bits.push(w.text);
    if (w.spread?.length) queueBreach(g, pr.site, "An expired crisis opened it.");
  } else if (pr.id === "P2") {
    for (const p of g.players) {
      if (!p.companion) continue;
      const name = COMP_BY_ID[p.companion.id]?.name ?? "A companion";
      const rose = p.companion.bond >= 2 ? addTerror(g, 1, `${name} is gone.`) : "";
      journal(g, p, `${name} is gone by morning. No one saw the leaving.`);
      bits.push(`${name} leaves ${p.name}. Someone You Care About went unanswered, so they do not stay. ${rose ? rose : "The bond was not deep enough to feed Terror."}`);
      p.companion = null;
    }
  }
  g.pressures = g.pressures.filter((p) => p.uid !== uid);
  return bits.filter(Boolean).join(" ");
}

function scoreAct(g: Game) {
  const lines: string[] = [];
  for (const area of Object.keys(AREA_NAME)) {
    if (g.moods[area] === "corrupted") continue;
    const ranked = g.players
      .filter((p) => p.alive)
      .map((p) => ({ p, n: netDiscs(g, p, area) }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n);
    if (!ranked.length) continue;
    const london = isLondon(area);
    const first = london ? 4 : 3;
    const second = london ? 2 : 1;
    if (g.playerCount === 1) {
      const n = ranked[0]!.n;
      const vp = n >= 2 ? first : second;
      lines.push(addDeeds(g, ranked[0]!.p, vp, `Holds ${AREA_NAME[area]} at the end of the act.`));
    } else {
      const top = ranked[0]!.n;
      const tied = ranked.filter((r) => r.n === top);
      if (tied.length > 1) {
        for (const t of tied) lines.push(addDeeds(g, t.p, second, `Shares ${AREA_NAME[area]} at the end of the act.`));
      } else {
        lines.push(addDeeds(g, ranked[0]!.p, first, `Holds ${AREA_NAME[area]} at the end of the act.`));
        const rest = ranked.filter((r) => r.n < top && r.n === ranked[1]?.n);
        if (ranked[1] && rest.length === 1) lines.push(addDeeds(g, ranked[1].p, second, `Stands second in ${AREA_NAME[area]}.`));
      }
    }
  }
  for (const p of g.players) if (weak(p, "w_mayfair") && netDiscs(g, p, "mayfair") <= 0) lines.push(addDeeds(g, p, -1, "Mayfair has none of your name, and the weakness collects."));
  for (const p of g.players) if (strong(p, "s_bank_vp") && p.banked - (p.loanVault ?? 0) >= 10) lines.push(addDeeds(g, p, 1, "The banked purse pays a deed."));
  return lines;
}

function finishNight(g: Game): Game {
  if (g.notice === BRAVE_TOAST) g.notice = null;
  if (g.result) return g;
  for (const pl of g.players) {
    for (const entry of g.nightLog) page(pl, g.day, `${entry.title}. ${entry.text}`);
  }
  const why = doomWhy(g);
  if (why || g.terror >= 15) {
    const steps = terrorChronicle(g);
    return finishWithTier(g, "london-goes-dark", ["Terror reached 15. London is lost.", steps, why].filter(Boolean).join(" "));
  }
  if (g.day >= 9 || isForcedReckoningNight(g)) {
    const fallen = checkFallenLine(g);
    if (fallen) return fallen;
    if (g.imperatives.every((i) => i.stage >= 4)) return finishWithTier(g, resolveEndingTier(g, "case-closed"));
    return finishWithTier(g, resolveEndingTier(g, "reckoning"));
  }
  g.day += 1;
  g.act = g.day <= 3 ? 1 : g.day <= 6 ? 2 : 3;
  maybeRevealVeiledTruth(g);
  g.phase = "dawn";
  const lines = applyDawn(g).filter((l) => l !== BRAVE_TOAST && !/you braved the dark/i.test(l));
  const later = doomWhy(g);
  if (later || g.terror >= 15) {
    const steps = terrorChronicle(g);
    return finishWithTier(g, "london-goes-dark", ["Terror reached 15. London is lost.", steps, later].filter(Boolean).join(" "));
  }
  stampDawn(g, lines);
  const fallen = checkFallenLine(g);
  if (fallen) return fallen;
  syncDeedMilestones(g);
  return g;
}

function rumourLine(day: number) {
  const lines = [
    "Fog lies on the river, and the City clocks are a minute slow.",
    "A clerk swears the fog answered when he coughed.",
    "The lamps along the Embankment were lit at noon. No one will say who ordered it.",
    "The institutions have begun to lock their doors before dusk.",
    "Witnesses on the bridges will not look at the water.",
    "The hospitals are writing names for people who have not yet arrived.",
    "The river answered a bell that no church rang.",
    "Maps of the City no longer agree which streets are still there.",
    "The obituary column is longer than the news, and some of those names are still walking.",
  ];
  return `Rumour: ${lines[Math.max(0, Math.min(lines.length - 1, day - 1))]!}`;
}
function answerOf(id: string) {
  if (id === "P1") return "Answer: spend the hour in that district, and Terror steps back. Reward: 3 Deeds.";
  if (id === "P3") return "Answer: pay 4s. Reward: a relic and 2 Deeds.";
  if (id === "P6") return "Answer: ward or cleanse this site. Reward: 3 Deeds.";
  if (id === "P8") return "Answer: investigate here. A full success and 1 Arcane will do. Reward: 3 Deeds and a Seal.";
  if (id === "P12") return "Answer: banish the Fog-Wraith. Reward: 4 Deeds and a pouch of Chalk & Salt.";
  if (id === "P2") return "Answer: Strength or stealth, challenging. Reward: 3 Deeds. Bond rises if they are yours.";
  const def = PRESSURES.find((p) => p.id === id);
  return def ? `Answer: ${def.text} Reward: ${def.reward}` : "Answer it before the nights run out.";
}
function paperCrises(g: Game): string[] {
  const out: string[] = [];
  for (const pr of g.pressures) {
    if (pr.deadline <= 0) continue;
    const name = PRESSURES.find((p) => p.id === pr.id)?.name ?? "A crisis";
    const where = siteOf(pr.site).name;
    const nights = `${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left`;
    out.push(`${name} can be answered at ${where}. ${nights}. ${answerOf(pr.id)}`);
  }
  if (!out.length) out.push("No crisis is posted this morning.");
  return out;
}
function omenCandidates(g: Game): string[] {
  return SITES.filter((s) => {
    if (!isLondon(s.area)) return false;
    if (s.hidden && !g.hidden[s.id]) return false;
    const st = g.sites[s.id]?.state;
    if (!st || st === "corrupted") return false;
    if (s.area === "mayfair" && g.terror < 8 && st === "tense") return false;
    if (s.area === "city" && st === "tense" && !g.cityIgnore) return false;
    return true;
  }).map((s) => s.id);
}
function assignOmen(g: Game) {
  // Last night's hold is dropped at dusk, before Tonight's Omen. It does not protect a site named this morning.
  g.flags = g.flags.filter((f) => !f.startsWith("omen-held:"));
  const pool = omenCandidates(g);
  const fallback = SITES.filter((s) => isLondon(s.area) && !(s.hidden && !g.hidden[s.id])).map((s) => s.id);
  const choices = pool.length ? pool : fallback;
  if (!choices.length) g.omenSite = "L-WC1";
  else {
    const salt = (Math.imul(g.day, 0x9e3779b1) ^ g.seed ^ 0x85ebca6b) >>> 0;
    const r = pick(salt || 1, choices);
    g.omenSite = r.item;
  }
  applyDawnGuarantee(g);
}
function omenPaper(g: Game) {
  const id = g.omenSite;
  const name = id && SITE_BY_ID[id] ? SITE_BY_ID[id].name : "a London site";
  const chosen = chosenLine(g);
  if (id && g.sites[id]?.ward) return `Tonight's Omen: ${name} was warded. It will not worsen tonight.${chosen}`;
  return `Tonight's Omen: ${name} will worsen tonight unless it is warded.${chosen}`;
}
function grantGrace(g: Game): string | null {
  if (g.day !== 4 && g.day !== 7) return null;
  const low = [...g.players].sort((a, b) => a.vp + a.personalVp - (b.vp + b.personalVp))[0];
  if (!low) return null;
  const flag = `grace-${g.day}`;
  if (!g.flags.includes(flag)) {
    g.flags.push(flag);
    low.shillings += 2;
    low.xp += 1;
    const grace = `Underdog's grace finds ${low.name}. +2s, +1 XP. Purse ${low.shillings}s. XP ${low.xp}.`;
    log(g, grace);
    return grace;
  }
  return `Underdog's grace finds ${low.name}. +2s, +1 XP. Purse ${low.shillings}s. XP ${low.xp}.`;
}
function lingerLine(id: string) {
  if (id === "fog") return "The fog does not lift.";
  if (id === "rain") return "The rain does not let up.";
  if (id === "clear") return "The cold does not break.";
  if (id === "storm") return "The storm does not pass.";
  if (id === "smog") return "The smog does not thin.";
  if (id === "drizzle") return "The drizzle does not end.";
  return "The weather holds.";
}
const DAY_FLAGS = ["t-tax", "fought", "free-fight", "advantage", "disadvantage", "dose", "dosed-today", "holy", "letter", "arriving", "forensic-clue", "braved-dark", "night-watch", "night-kept", "night-alone", "occult-a", "novel-xp", "mirror-used", "lead-used", "first-long-used", "quiet-find-used", "quiet-next", "quiet-trip", "dist-market", "dist-walk", "dl-coach-used", "nv-proof-day", "nv-pen-day", "br-subpoena-day", "sr-encore-day", "sm-brace-day", "ar-signet-day", "ar-valet-day", "ar-blood-day", "art-darling", "art-novelist", "art-barrister", "art-siren", "art-strongman", "art-captain", "art-aristocrat", "art-darling-plus", "art-novelist-plus", "art-barrister-plus", "art-siren-plus", "art-strongman-brace", "art-strongman-plus", "art-captain-leg", "art-captain-plus", "art-aristocrat-credit"];
const USED_FLAGS = ["jaw-used", "dock-rep", "season-checked", "bethlem-checked", "collar-used", "penny-used", "scutari-used", "honey-used", "bedside-used", "logbook-used", "patter-used", "alleys-used", "ironwill-used", "casefile-used", "scalpel-used", "pulpit-used", "hag-used", "bluff-used", "tick-used", "shadow-used", "calm-used", "work-smell"];
const ACT_FLAGS = ["press-used", "diary-used", "face-peeked", "casebook-used", "excise-cut", "quay-rent", "dl-patron-act", "nv-pseudonym-act", "nv-corr-act", "nv-draft-act", "sr-change-act", "cp-sextant-act", "ar-estate-act"];
function clearDaySpent(g: Game) {
  if (g.day === 4 || g.day === 7) {
    for (const p of g.players) {
      p.used.primary = false;
      p.used.confidence = false;
      p.used.rite = false;
    }
  }
  for (const p of g.players) {
    if (!p.alive || p.heir) continue;
    p.used = { ...emptyUsed(), primary: p.used.primary, confidence: p.used.confidence, rite: p.used.rite };
    p.lastTest = null;
    const actDay = g.day === 1 || g.day === 4 || g.day === 7;
    p.flags = p.flags.filter((f) => !DAY_FLAGS.includes(f) && !USED_FLAGS.includes(f) && !f.startsWith("dist-peril:") && !f.startsWith("curio-bought-") && !f.startsWith("art-used:") && !f.startsWith("mastery:") && !f.startsWith("prepared:") && !f.startsWith("prepare-used:") && !(actDay && ACT_FLAGS.includes(f)));
    if (p.flags.includes("anchor")) p.flags = p.flags.filter((f) => f !== "anchor");
    g.seenToday[p.id] = [];
    for (const s of Object.values(g.sites)) s.slots = [];
  }
  g.flags = g.flags.filter((f) => f !== "lose-hour" && f !== "lamplit");
}
function applyDawn(g: Game): string[] {
  const spread = spreadDistrictMoods(g);
  const lines: string[] = [`Terror stands at ${g.terror}.`];
  if (spread) lines.push(spread);
  if (g.day > 1) {
    g.weather.daysLeft -= 1;
    if (g.weather.daysLeft <= 0) {
      const w = pick(g.seed, WEATHER);
      g.seed = w.seed;
      const same = w.item.id === g.weather.id;
      g.weather = { id: w.item.id, daysLeft: w.item.days };
      if (g.season === "frost" && g.weather.id === "clear") g.weather.daysLeft += 1;
      if (g.season === "ninebells" && g.weather.id === "fog") g.weather.daysLeft += 1;
      lines.push(same ? lingerLine(w.item.id) : `The weather turns: ${w.item.name}.`);
    }
  }
  maybeRevealVeiledTruth(g);
  if (g.day === 4 || g.day === 7) {
    g.docksBend = false;
    g.cityIgnore = false;
    for (const p of g.players) p.flags = p.flags.filter((f) => f !== "canopic-used" && f !== "faces-used");
    const low = [...g.players].sort((a, b) => a.vp + a.personalVp - (b.vp + b.personalVp))[0];
    if (low) {
      const grace = grantGrace(g);
      if (grace) {
        lines.push(grace);
      }
    }
  }
  for (const imp of g.imperatives) {
    if (g.day >= 5 && g.terror >= 8 && imp.stage === 0) {
      const before = imp.clock;
      imp.stage = 1;
      imp.clock = 3;
      const name = IMP_BY_ID[imp.id]?.name ?? "A doom";
      const moved = before === 3 ? " The clock was already at 3, so no pip is shown as moving." : ` Clock ${before}/6 → 3/6.`;
      const drop =
        before > 3
          ? " The drop is the skipped stage: the clock is placed where the next stage begins, not ticked backward."
          : before < 3
            ? " The unfinished stage is passed over, and the clock is placed at 3."
            : "";
      const line = `${name} moves on without you. Day ${g.day} and Terror ${g.terror} are high enough to skip the first stage.${moved}${drop}`;
      lines.push(line);
      log(g, line);
    }
  }
  for (const p of g.players) {
    if (!p.alive) continue;
    if (p.heir) continue;
    let income: number = PROF_BY_ID[p.professionId]?.income ?? 0;
    if (p.perks.includes("C1")) income += 1;
    income += p.contacts;
    for (const id of p.holdings) {
      const h = HOLDINGS.find((x) => x.id === id);
      if (!h) continue;
      const site = h.site === "*" ? p.site : h.site;
      const st = g.sites[site]?.state;
      if (st === "infested" || st === "abandoned" || st === "corrupted") continue;
      income += h.income;
      if (id === "bank") income += Math.min(3, Math.floor(p.banked / 5));
    }
    let debtBit = "";
    if (p.traits.includes("dl-debts") && netDiscs(g, p, "mayfair") < 3) {
      income -= 1;
      debtBit = " Debts of the Season. Income −1 until Mayfair Standing is 3.";
    }
    if (p.traits.includes("in-grudge") || p.traits.includes("vc-vow") || p.traits.includes("rp-docked")) {
      income = Math.max(1, income - 1);
      debtBit += " Dawn income is 1s lower.";
    }
    if (p.traits.includes("br-brief") && (g.standing.city?.[p.id] ?? 0) >= 1) {
      income += 1;
      debtBit += " Retainer Fee +1s.";
    }
    if (income >= 0) p.shillings += income;
    else loseMoney(p, -income);
    lines.push(`${p.name} draws ${income}s.${debtBit}`);
    log(g, `${p.name} draws ${income}s. Purse ${p.shillings}s.${debtBit}`);
    if (p.traits.includes("nv-deadline") && (g.day === 3 || g.day === 6) && p.evidence.T <= 0 && p.shillings > 0) {
      loseMoney(p, 1);
      const dead = `${p.name}: Serial Deadline. Pays 1s to the publisher. Purse ${p.shillings}s.`;
      lines.push(dead);
      log(g, dead);
    }
    if (p.traits.includes("ar-creditors") && p.shillings >= 8) {
      loseMoney(p, 1);
      const cred = `${p.name}: Creditors at the Door. Pays 1s. Purse ${p.shillings}s.`;
      lines.push(cred);
      log(g, cred);
    }
    if (p.traits.includes("nv-galley") && (g.day === 4 || g.day === 7)) {
      p.shillings += 1;
      const adv = `${p.name}: Publisher's Advance. +1s. Purse ${p.shillings}s.`;
      lines.push(adv);
      log(g, adv);
    }
    p.hours = hoursMax(g, p);
    if (g.flags.includes("lose-hour")) p.hours = Math.max(1, p.hours - 1);
    lines.push(`${p.name} has ${p.hours} hours left of ${hoursMax(g, p)}.`);
    log(g, `${p.name} has ${p.hours} hours left of ${hoursMax(g, p)}.`);
    if (p.traits.includes("ur-hour") || p.traits.includes("ag-hour")) {
      if (g.day === 1 || g.day === 4 || g.day === 7) {
        const named = `${p.name}: Always Knows the Hour. +1 Hour on the first day of the Act.`;
        lines.push(named);
        log(g, named);
      }
    }
    if (hasTrait(p, "in-ledger") && g.terror >= 8 && p.shillings > 0) {
      loseMoney(p, 1);
      const ledgerLine = `${p.name}: Missing Evidence Ledger. Pays 1s to private informants. Purse ${p.shillings}s.`;
      lines.push(ledgerLine);
      log(g, ledgerLine);
    }
    if ((g.day === 4 || g.day === 7) && hasTrait(p, "vc-tithe") && p.shillings >= 3) {
      loseMoney(p, 1);
      const tithe = `${p.name}: Empty Poor-Box. Gives 1s to the parish. Purse ${p.shillings}s.`;
      lines.push(tithe);
      log(g, tithe);
    }
    if (p.traits.includes("in-widow") && (g.day === 1 || g.day === 4 || g.day === 7)) {
      let pension: string;
      if (p.shillings >= 1) {
        loseMoney(p, 1);
        pension = `${p.name}: The Widow's Pension. Pays 1s. Purse ${p.shillings}s.`;
      } else {
        const before = p.sanity;
        hurt(g, p, 0, 1);
        const lost = before - p.sanity;
        pension = lost ? `${p.name}: The Widow's Pension. Cannot pay 1s. −${lost} Sanity.` : `${p.name}: The Widow's Pension. Cannot pay 1s. Sanity does not fall further.`;
      }
      lines.push(pension);
      log(g, pension);
    }
    p.passed = false;
    if (weak(p, "w_purse") && p.shillings > 6) {
      loseMoney(p, 1);
      const debt = `${p.name} pays an old debt. −1s. Purse ${p.shillings}s.`;
      lines.push(debt);
      log(g, debt);
    }
    if (strong(p, "s_purse") && p.shillings < 3) {
      p.shillings += 1;
      const gift = `${p.name}'s old account pays. +1s. Purse ${p.shillings}s.`;
      lines.push(gift);
      log(g, gift);
    }
    if (strong(p, "s_t_vp") && p.evidence.T >= 4 && !p.flags.includes("t-vp")) {
      p.flags.push("t-vp");
      gainEv(g, p, "T", -1);
      const deed = addDeeds(g, p, 1, "a deed bought with Testimony");
      const line = `${p.name}: ${deed}. Testimony ${p.evidence.T}.`;
      lines.push(line);
    }
    if (p.atSea) {
      p.atSea = false;
      lines.push(`${p.name} makes landfall at ${siteOf(p.site).name}.`);
    }
  }
  clearDaySpent(g);
  g.breathing = false;
  g.active = g.firstPlayer;
  refillRows(g);
  refillPressures(g);
  const relief = ensureRelief(g);
  lines.push(relief);
  log(g, relief);
  for (const pr of g.pressures) {
    if (pr.deadline <= 0) continue;
    const name = PRESSURES.find((p) => p.id === pr.id)?.name ?? "A crisis";
    const where = siteOf(pr.site).name;
    if (relief.includes(name) && relief.includes(where)) continue;
    const live = `${name} is on the map at ${where}. ${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left. ${answerOf(pr.id)}`;
    lines.push(live);
    log(g, live);
  }
  const stall = ensureMarket(g);
  if (stall) {
    lines.push(stall);
    log(g, stall);
  }
  const loved = g.pressures.find((p) => p.id === "P2" && p.deadline > 0);
  if (loved) {
    const who = g.players.filter((p) => p.companion).map((p) => COMP_BY_ID[p.companion!.id]?.name ?? "Your companion");
    const names = who.length ? who.join(" and ") : "Your companion";
    const warn = `${names} may leave. Someone You Care About is at ${siteOf(loved.site).name}, with ${loved.deadline} night${loved.deadline === 1 ? "" : "s"} left. If it is ignored, they go because the crisis was not answered.`;
    lines.push(warn);
    log(g, warn);
  }
  for (const imp of g.imperatives) {
    if (imp.stage >= 4) continue;
    const line = `${IMP_BY_ID[imp.id]?.name ?? "A doom"} clock stands at ${imp.clock}/6.`;
    lines.push(line);
    log(g, line);
  }
  lines.push(`Day ${g.day}. ${g.act === 1 ? "Subtle dread" : g.act === 2 ? "The city has noticed" : "Reality is fraying"}.`);
  lines.push(chronicleMood(g.terror));
  if (g.day === 1) {
    lines.push(worldLine(g));
    pushSeasonDawn(g, lines);
  }
  assignOmen(g);
  maybeAssignOverseasOmen(g, lines);
  assignTodayLead(g);
  lines.push(omenPaper(g));
  const lead = todayLead(g);
  if (lead) {
    lines.push(lead.heading);
    lines.push(lead.line);
  }
  const chronicled = g.flags.filter((f) => f.startsWith("dawn-line:")).map((f) => f.slice("dawn-line:".length));
  g.flags = g.flags.filter((f) => !f.startsWith("dawn-line:"));
  for (const line of chronicled) lines.push(line);
  const warns = g.flags.filter((f) => f.startsWith("dist-warn:"));
  g.flags = g.flags.filter((f) => !f.startsWith("dist-warn:"));
  for (const flag of warns) {
    const area = flag.slice("dist-warn:".length);
    const high = DIST_HIGH[area];
    if (high) lines.push(high);
  }
  evaluateDistrictTippingPoints(g, lines);
  syncDeedMilestones(g, { dawnLines: lines });
  checkForcedReckoningDawn(g, lines);
  if (hasLondonWoken(g)) lines.push("LONDON WAKES — Citizens keep their own lamps trimmed; the watch is no longer yours alone.");
  pruneWatchFlags(g);
  const whisper = cityWhisper(g);
  if (whisper) lines.push(`CITY WHISPERS — ${whisper}`);
  issueTelegraphs(g, lines);
  const rumour = rumourFromLedger(g);
  if (rumour) lines.push(rumour.includes("CITY RUMOUR") ? rumour : `CITY RUMOUR — ${rumour}`);
  lines.unshift(rumourLine(g.day));
  lines.unshift("The Morning Chronicle.");
  return lines;
}

function evaluateDistrictTippingPoints(g: Game, dawnLines: string[]) {
  for (const area of LONDON_DISTRICTS) {
    const visible = SITES.filter((s) => s.area === area && (!s.hidden || g.hidden[s.id]));
    if (!visible.length) continue;
    const worsenedFlag = `worsened:${g.act}:${area}`;
    const heldFlag = `held:${g.act}:${area}`;
    const allHealthy = visible.every((s) => HEALTHY_STATES.has(g.sites[s.id]?.state ?? "normal"));
    if (g.flags.includes(worsenedFlag) && !g.flags.includes(heldFlag) && allHealthy) {
      g.flags.push(heldFlag);
      for (const pl of g.players) {
        if (!pl.alive) continue;
        addStanding(g, pl, area, 1);
        pl.vp += 2;
      }
      const line = `District Held: ${AREA_NAME[area]} stands clear once more (+1 Standing in ${AREA_NAME[area]}, +2 Deeds).`;
      dawnLines.push(line);
      log(g, line);
    }
    const locked = isDistrictLockedDown(g, area);
    const lockFlag = `lockdown:${area}`;
    if (locked && !g.flags.includes(lockFlag)) {
      g.flags.push(lockFlag);
      const line = `District Lockdown: ${AREA_NAME[area]} is cordoned off — Walks cost +1 Hour and Market goods +1s until a site is steadied.`;
      dawnLines.push(line);
      log(g, line);
    } else if (!locked && g.flags.includes(lockFlag)) {
      g.flags = g.flags.filter((f) => f !== lockFlag);
      const line = `Cordons lifted in ${AREA_NAME[area]} — street traffic resumes.`;
      dawnLines.push(line);
      log(g, line);
    }
  }
  syncDeedMilestones(g, { dawnLines });
}

function pruneWatchFlags(g: Game) {
  for (const p of g.players) {
    p.flags = p.flags.filter((f) => {
      if (f.startsWith("watch-omen:") && !f.endsWith(`:${g.day}`) && !f.endsWith(`:${g.day - 1}`)) return false;
      if (f.startsWith("watch-omen-ready:") && !f.endsWith(`:${g.day}`)) return false;
      return true;
    });
  }
  g.flags = g.flags.filter((f) => !f.startsWith("watch-omen:") || f.endsWith(`:${g.day}`) || f.endsWith(`:${g.day - 1}`));
}

const RELIEF_IDS = ["P1", "P8", "P6", "P3"];
function spentRelief(g: Game) {
  return new Set(g.flags.filter((f) => f.startsWith("relief-spent:")).map((f) => f.slice("relief-spent:".length)));
}
function noteReliefUsed(g: Game, id: string) {
  if (!RELIEF_IDS.includes(id)) return;
  const flag = `relief-spent:${id}`;
  if (!g.flags.includes(flag)) g.flags.push(flag);
  if (RELIEF_IDS.every((x) => g.flags.includes(`relief-spent:${x}`))) g.flags = g.flags.filter((f) => !f.startsWith("relief-spent:"));
}
function reliefSite(g: Game) {
  const player = g.players.find((p) => p.alive && !p.heir) ?? g.players[0];
  if (player && isLondon(areaOf(player.site))) return player.site;
  return SITES.find((s) => s.area === "whitechapel" && !s.hidden)?.id ?? "L-WC1";
}
function ensureRelief(g: Game): string {
  g.pressures = g.pressures.filter((p) => p.deadline > 0);
  const spent = spentRelief(g);
  let id = RELIEF_IDS[(Math.max(1, g.day) - 1) % RELIEF_IDS.length]!;
  if (spent.has(id)) id = RELIEF_IDS.find((x) => !spent.has(x)) ?? id;
  let pr = g.pressures.find((p) => p.id === id);
  if (!pr) {
    const def = PRESSURES.find((p) => p.id === id);
    const site = placePressure(g, id);
    const base = def?.deadline ?? 3;
    pr = { uid: `${id}-${g.day}-relief`, id, site, area: areaOf(site), deadline: g.day <= 1 ? Math.max(2, base - 1) : base };
    g.pressures.push(pr);
  }
  const name = PRESSURES.find((p) => p.id === pr.id)?.name ?? "A crisis";
  const where = siteOf(pr.site).name;
  return `${name} can be answered at ${where}. ${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left. ${answerOf(pr.id)}`;
}

function tidyMarket(g: Game, pinAmulet: boolean) {
  const owned = g.players.some((p) => p.items.some((i) => i.id === "amulet"));
  if (owned) {
    pinAmulet = false;
    g.rows.market = g.rows.market.filter((id) => id !== "amulet");
    g.itemDeck = g.itemDeck.filter((id) => id !== "amulet");
  }
  const deck = g.itemDeck;
  const kept: string[] = [];
  const seen = new Set<string>();
  for (const id of g.rows.market) {
    if (!id || seen.has(id)) deck.push(id);
    else {
      seen.add(id);
      kept.push(id);
    }
  }
  const skipped: string[] = [];
  const limit = deck.length;
  let spun = 0;
  while (kept.length < 4 && deck.length && spun < limit) {
    const id = deck.shift()!;
    spun += 1;
    if (seen.has(id)) skipped.push(id);
    else {
      seen.add(id);
      kept.push(id);
    }
  }
  deck.push(...skipped);
  if (pinAmulet && !seen.has("amulet")) {
    const at = deck.indexOf("amulet");
    if (at >= 0) {
      deck.splice(at, 1);
      if (kept.length >= 4) {
        const dropped = kept.pop()!;
        seen.delete(dropped);
        deck.push(dropped);
      }
      kept.unshift("amulet");
      seen.add("amulet");
    }
  }
  g.rows.market = kept.slice(0, 4);
  for (const extra of kept.slice(4)) deck.push(extra);
}

function refillRows(g: Game) {
  if (g.rows.market.length) g.itemDeck.push(g.rows.market.shift()!);
  tidyMarket(g, true);
  const crow = g.playerCount === 4 ? 4 : 3;
  if (g.rows.commissions.length) g.commissionDeck.push(g.rows.commissions.shift()!);
  while (g.rows.commissions.length < (g.day === 1 ? crow : 3) && g.commissionDeck.length) g.rows.commissions.push(g.commissionDeck.shift()!);
  const comp = (g.decks.companions ??= []);
  if (g.rows.companions.length) comp.push(g.rows.companions.shift()!);
  while (g.rows.companions.length < crow && comp.length) g.rows.companions.push(comp.shift()!);
}

function refillPressures(g: Game) {
  const limit = g.playerCount >= 4 ? 4 : g.playerCount === 3 ? 3 : 2;
  const have = new Set(g.pressures.map((p) => p.id));
  const spent = spentRelief(g);
  const packed = g.flags.includes("content-1371");
  const pool = PRESSURES.filter((p) => !have.has(p.id) && !spent.has(p.id) && (p.id !== "P2" || g.players.some((pl) => pl.companion)) && (packed || !CONTENT_PRESSURES.has(p.id)));
  while (g.pressures.length < limit && pool.length) {
    const r = pick(g.seed, pool);
    g.seed = r.seed;
    const def = r.item;
    pool.splice(pool.indexOf(def), 1);
    const site = placePressure(g, def.id);
    const sooner = g.day <= 1 ? Math.max(2, def.deadline - 1) : def.deadline;
    g.pressures.push({ uid: `${def.id}-${g.day}-${g.pressures.length}`, id: def.id, site, area: areaOf(site), deadline: sooner });
    if (def.id === "P12") spawnNamed(g, site, "wraith", true);
  }
}
function reachableSites(g: Game): string[] {
  const player = g.players.find((p) => p.alive && !p.heir) ?? g.players[0];
  const origin = player?.site ?? "L-WC1";
  const area = areaOf(origin);
  const areas = new Set<string>([area]);
  if (isLondon(area)) {
    for (const [a, b] of WALKS) {
      if (a === area) areas.add(b);
      if (b === area) areas.add(a);
    }
  }
  const pool = SITES.filter((s) => areas.has(s.area) && !s.hidden).map((s) => s.id);
  return pool.length ? pool : [origin];
}
function ensureMarket(g: Game): string {
  const reach = new Set(reachableSites(g));
  const markets = SITES.filter((s) => s.market && !s.hidden);
  const tradable = (id: string) => {
    const st = g.sites[id]?.state;
    return st === "normal" || st === "tense" || st === "sanctified" || st === "blighted";
  };
  if (markets.some((s) => reach.has(s.id) && tradable(s.id))) return "";
  const fallback = markets.find((s) => reach.has(s.id)) ?? markets.find((s) => isLondon(s.area));
  if (!fallback) return "";
  const rt = g.sites[fallback.id];
  if (!rt) return "";
  const before = rt.state;
  if (before === "tense") return `${fallback.name} keeps a stall open, so reagents can still be bought.`;
  rt.state = "tense";
  return `${fallback.name} eases from ${STATE_LABEL[before]} to tense: a stall stays open there, so reagents can still be bought.`;
}
function placePressure(g: Game, id: string) {
  const pool = reachableSites(g);
  if (id === "P1") return pool.find((site) => areaOf(site) === "whitechapel") ?? SITES.find((s) => s.area === "whitechapel" && !s.hidden)?.id ?? pool[0]!;
  if (id === "P3") return pool.includes("L-DL1") ? "L-DL1" : pool[0]!;
  if (PRESSURE_SITE[id]) return PRESSURE_SITE[id]!;
  const r = pick(g.seed, pool);
  g.seed = r.seed;
  return r.item;
}

export function dismissDawn(g0: Game): Game {
  return vpCall(g0, () => dismissDawnNow(g0));
}
function dismissDawnNow(g0: Game): Game {
  const g = clone(g0);
  g.notice = null;
  g.phase = "day";
  g.modal = null;
  const dawnP = P(g);
  if (dawnP && g.day >= 2 && maybeTriggerUnsettlingEvent(g, landScope(g, dawnP))) return g;
  const p = g.players.find((pl) => pl.flags.includes("arriving"));
  if (p) {
    g.active = g.players.indexOf(p);
    p.flags = p.flags.filter((f) => f !== "arriving");
    p.atSea = false;
    if (weak(p, "w_voyage_sanity")) {
      const before = p.sanity;
      hurt(g, p, 0, 1);
      log(g, `${p.name} comes ashore. −${before - p.sanity} Sanity. Now ${p.sanity}/${p.maxSanity}.`);
    }
    return land(g);
  }
  g.active = g.firstPlayer;
  captureBoard(g);
  return g;
}

export function keepCommission(g0: Game, id: string | null): Game {
  const g = clone(g0);
  const p = g.players[g.players.length - 1];
  if (id && p && p.commissions.length < 2) {
    p.commissions.push(id);
    markPacket(p, id);
  }
  const lines = applyDawn(g);
  stampDawn(g, lines);
  g.phase = "dawn";
  return g;
}

export function doAction(g0: Game, id: string): Game {
  return vpCall(g0, () => doActionNow(g0, id));
}
function doActionNow(g0: Game, id: string): Game {
  if (id === "return") return resumeEncounter(g0);
  const g = clone(g0);
  if (g.phase !== "day" || g.result) return g0;
  if (hasSetAsideEncounter(g) && id !== "sheet" && id !== "journal" && id !== "case" && id !== "help" && id !== "paper") {
    g.notice = "Finish the encounter first.";
    return g;
  }
  if (g.modal && !["help", "sheet", "journal", "case", "paper"].includes(g.modal.kind)) return g0;
  if (id === "face") return openFaceNow(g);
  const p = P(g);
  if (!p.alive || p.passed) return g0;
  if (id === "pass" || (id === "travel" && p.hours < 1)) {
    if (!g.players.some((o) => o.alive && o.passed)) {
      const lampCoin = g.season === "gas" ? 2 : 1;
      p.shillings += lampCoin;
      g.firstPlayer = g.active;
      log(g, `${p.name} passes first and takes the lamp. +${lampCoin}s. Purse ${p.shillings}s.`);
      if (vtId(g) === "H3-wick") heal(p, 0, 1);
    } else log(g, `${p.name} passes.`);
    if (vtId(g) === "H3-wick" && p.hours <= 0) hurt(g, p, 0, 1);
    p.passed = true;
    g.modal = null;
    return endAction(g);
  }
  if (id === "disrupt-covenant") return disruptCovenantMove(g);
  if (id === "travel") {
    g.modal = { kind: "travel" };
    return g;
  }
  if (id === "rest") {
    g.modal = { kind: "rest" };
    return g;
  }
  if (id === "prepare") {
    if (p.hours < 1 || p.flags.includes(`prepare-used:${g.day}`) || preparedSkillOf(p)) return g0;
    g.modal = { kind: "prepare" };
    return g;
  }
  if (id === "exchange") {
    if (!exchangeOpen(g, p)) return g0;
    g.modal = { kind: "exchange" };
    return g;
  }
  if (id === "market") {
    if (!siteOf(p.site).market || p.hours < 1) return g0;
    p.flags = p.flags.filter((f) => f !== "market-paid");
    if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") {
      log(g, `${p.name}: In Debt: Docks & Limehouse. Market prices are +1s here.`);
    }
    if (p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) {
      if (areaOf(p.site) === "whitechapel") log(g, `${p.name}: In Debt: Whitechapel. Market prices are +1s here.`);
    }
    if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") {
      log(g, `${p.name}: In Debt: Southwark. Market prices are +1s here.`);
    }
    if (p.traits.includes("sg-debt") && areaOf(p.site) === "southwark" && siteOf(p.site).market) {
      log(g, "In Debt +1s");
    }
    if (p.traits.includes("ap-debt") && areaOf(p.site) === "docks" && siteOf(p.site).market) {
      log(g, "In Debt +1s");
    }
    tidyMarket(g, true);
    g.modal = { kind: "market" };
    return g;
  }
  if (id === "train") {
    if (siteOf(p.site).type !== "institution" || p.hours < paidHours(g, 2, p) || p.xp <= 0) return g0;
    p.flags = p.flags.filter((f) => f !== "train-paid");
    g.modal = { kind: "train" };
    return g;
  }
  if (id === "ritual") {
    noteTerm(g, p, "reagents");
    g.modal = { kind: "ritual" };
    return g;
  }
  if (id === "contracts") {
    g.modal = { kind: "contracts" };
    return g;
  }
  if (id === "hire") {
    g.modal = { kind: "hire" };
    return g;
  }
  if (id === "holding") {
    g.modal = { kind: "holding" };
    return g;
  }
  if (id === "site") return beginSite(g);
  if (id === "investigate") return beginInvestigate(g);
  if (id === "personal") return beginPersonal(g);
  if (id === "imp") return beginImp(g);
  if (id === "pressure" || id.startsWith("pressure:")) return beginPressure(g, id.startsWith("pressure:") ? id.slice("pressure:".length) : undefined);
  if (id === "confront") {
    const free = p.flags.includes("free-fight");
    if (!free && p.hours < 1) return g0;
    if (!g.sites[p.site]?.manifestation) return g0;
    return openConfront(g);
  }
  if (id === "expose") return beginExpose(g);
  if (id === "shadow") return beginShadow(g);
  if (id === "calm") return beginCalm(g);
  if (id === "confidence") return confidence(g);
  if (id === "rite") return useRite(g);
  if (id === "sheet") {
    if (p.companion) noteTerm(g, p, "bond");
    g.modal = { kind: "sheet" };
    return g;
  }
  if (id === "journal") {
    g.modal = { kind: "journal" };
    return g;
  }
  if (id === "case") {
    g.modal = { kind: "case" };
    return g;
  }
  if (id === "help") {
    g.modal = { kind: "help" };
    return g;
  }
  if (id === "peek") return peekSecret(g);
  return g;
}

function institutionHeals(s: { type: string; approaches: { full: { op: string; health?: number; which?: string }[] }[] }) {
  return s.type === "institution" && s.approaches.some((a) => a.full.some((e) => (e.op === "res" && (e.health ?? 0) > 0) || (e.op === "healMax" && e.which === "health")));
}
function waitingRoomHour(p: Player, s: { type: string; approaches: { full: { op: string; health?: number; which?: string }[] }[] }) {
  return p.traits.includes("hs-wait") && institutionHeals(s) ? 1 : 0;
}
function beginSite(g: Game): Game {
  const p = P(g);
  const s = siteOf(p.site);
  const rt = g.sites[p.site]!;
  if (rt.state === "abandoned") return g;
  let cost = s.actionHours + waitingRoomHour(p, s);
  if (rt.slots.length >= s.slots) cost += 1;
  if (siteUsedToday(p) || p.hours < paidHours(g, cost, p)) return g;
  if (hasTrait(p, "sc-specs") && (g.weather.id === "rain" || g.weather.id === "fog") && p.shillings >= 2 && !p.flags.includes(`sc-specs:${g.day}`)) {
    p.flags.push(`sc-specs:${g.day}`);
    loseMoney(p, 1);
    log(g, `${p.name}: Misted Spectacles. First Search of the day costs 1s for dry lamp-wick.`);
  }
  let approaches = s.approaches.map((a) => ({ ...a }));
  if (p.site === "L-TC1" && p.loan > 0) {
    approaches = [
      ...approaches,
      { id: "repay", label: "Repay the loan", cost: { s: p.loan }, full: [{ op: "flag", id: "repay-loan" }], complicated: [], failure: [] },
    ];
  }
  const flavor = g.season === "banks" && p.site === "L-TC1" ? "Deposit purse into the vault, or take a loan of 9s to be repaid as 12s." : s.actionText;
  const inf = g.infamy[areaOf(p.site)]?.[p.id] ?? 0;
  if (inf <= 0) {
    approaches = approaches.map((a) => {
      const clears = [...a.full, ...a.complicated, ...a.failure].some((e) => e.op === "clearInfamy");
      if (!clears) return a;
      return { ...a, label: a.label.replace(/\s*\(\d+s\)/g, ""), cost: undefined };
    });
  }
  approaches = approaches.map((a) => {
    if (p.loan > 0 && a.full.some((e) => e.op === "loan")) return { ...a, blocked: loanBlock(g) };
    if (p.used.sureArcane && isSureArcane(p.site, a.id)) return { ...a, blocked: SURE_ARCANE };
    return a;
  });
  const loanOpen = approaches.some((a) => a.full.some((e) => e.op === "loan") && !a.blocked);
  const immediate = approaches.length === 1 && !approaches[0]?.test && !approaches[0]?.blocked;
  if (!immediate) {
    g.modal = {
      kind: "roll",
      title: s.actionName,
      flavor,
      approaches,
      ctx: { type: "site" },
      toll: { hours: cost },
      ...(loanOpen ? { loanOffer: freshLoanTerms(g) } : {}),
    };
    return g;
  }
  const paid = takeHours(g, p, cost);
  markSiteUsed(p);
  if (!rt.slots.includes(p.id)) rt.slots.push(p.id);
  log(g, `${p.name} spends ${paid} hour${paid === 1 ? "" : "s"} on ${s.actionName}. Hours left ${p.hours}.`);
  if (waitingRoomHour(p, s)) log(g, "Waiting Room Full +1 Hr");
  const approach = approaches[0]!;
  if (c5Offer(p.site, approach.id, "full")) {
    spillExtended(g, p, paid);
    openC5(g, p, approach.id, "full");
    return g;
  }
  const notes = applyEffs(g, p, approach.full);
  if (approach.cost) {
    pay(g, p, approach.cost);
    if (approach.cost.s) notes.unshift(`−${approach.cost.s}s`);
  }
  log(g, `${s.actionName}: ${notes.join("; ") || s.actionText}`);
  journal(g, p, s.actionText);
  spillExtended(g, p, paid);
  return endAction(g);
}

function beginInvestigate(g: Game): Game {
  const p = P(g);
  if (p.hours < paidHours(g, 2, p)) return g;
  const area = areaOf(p.site);
  const hid = HIDDEN[area];
  if (hid && !g.hidden[hid]) {
    g.modal = {
      kind: "fork",
      title: "Investigate",
      text: "The district is keeping a door. You may follow the living case, or look for what is hidden.",
      options: [
        { id: "case", label: "Follow the case", detail: `${paidHours(g, 2, p)}h — Draw an encounter. A full success also yields evidence.${extendedRisk(g, paidHours(g, 2, p))}` },
        { id: "discover", label: "Search for the hidden place", detail: `${paidHours(g, 2, p)}h — A method, then a test. Success puts a new site on the map.${extendedRisk(g, paidHours(g, 2, p))}` },
      ],
    };
    return g;
  }
  const paid = takeHours(g, p, 2);
  log(g, `${p.name} investigates. −${paid} hour${paid === 1 ? "" : "s"}. Hours left ${p.hours}.`);
  spillExtended(g, p, paid);
  return openEncounter(g, "investigate");
}

function remembersFace(p: Player) {
  return p.traits.includes("dl-face") || p.traits.includes("in-face") || p.traits.includes("of-face") || p.traits.includes("ag-face") || p.traits.includes("hs-face") || p.traits.includes("sg-face") || p.traits.includes("md-veil");
}
function peekSecret(g: Game): Game {
  const p = P(g);
  if (!remembersFace(p) || p.flags.includes("face-peeked")) return g;
  if (p.traits.includes("md-veil") && siteOf(p.site).type === "society" && !g.antagonists.some((a) => a.gone === 0) && !p.companion) {
    p.flags.push("face-peeked");
    gainEv(g, p, "T", 1);
    const line = "A Familiar Knock: +1 Testimony.";
    journal(g, p, line);
    g.notice = line;
    return g;
  }
  const options: { id: string; label: string; detail: string }[] = [];
  for (const ant of g.antagonists) {
    if (ant.gone !== 0) continue;
    const def = ANTAGONISTS.find((a) => a.id === ant.id);
    if (!def) continue;
    options.push({ id: `peek-ant:${ant.id}`, label: def.name, detail: "Their secret, once an Act." });
  }
  if (p.companion) {
    const c = COMP_BY_ID[p.companion.id];
    options.push({ id: "peek-comp", label: c?.name ?? "Companion", detail: "Their secret, once an Act." });
  }
  if (!options.length) return g;
  if (options.length === 1) return grantPeek(g, options[0]!.id);
  g.modal = {
    kind: "fork",
    title: "Never Forgets a Face",
    text: "Once an Act, look at one secret. It costs no hour.",
    options,
  };
  return g;
}
function grantPeek(g: Game, which: string): Game {
  const p = P(g);
  if (!remembersFace(p) || p.flags.includes("face-peeked")) return g;
  let line = "";
  if (which === "peek-comp" && p.companion) {
    const c = COMP_BY_ID[p.companion.id];
    line = `Never Forgets a Face. ${c?.name ?? "The companion"}: ${c?.agenda ?? "a secret"}.`;
  } else if (which.startsWith("peek-ant:")) {
    const def = ANTAGONISTS.find((a) => a.id === which.slice("peek-ant:".length));
    if (!def) return g;
    line = `Never Forgets a Face. ${def.name}: ${def.text}`;
  } else return g;
  p.flags.push("face-peeked");
  if (p.traits.includes("md-veil") && siteOf(p.site).type === "society") {
    gainEv(g, p, "T", 1);
    line = `${line} A Familiar Knock: +1 Testimony.`;
  }
  journal(g, p, line);
  g.notice = line;
  g.modal = null;
  return g;
}

function backOutSpend(g: Game): Game {
  const delivering = g.flags.some((f) => f.startsWith("deliver-id:"));
  g.flags = g.flags.filter((f) => f !== "case-go" && !f.startsWith("deliver-id:"));
  if (delivering) {
    g.modal = { kind: "contracts" };
    return g;
  }
  const roll = g.pending;
  g.pending = null;
  if (roll?.kind === "roll") {
    g.modal = { ...roll, view: undefined, picked: undefined };
    return g;
  }
  g.modal = null;
  return g;
}
function settleHoldSplit(g: Game, id: string): Game {
  const p = P(g);
  const health = id === "hold-2h" ? 2 : id === "hold-1h1s" ? 1 : 0;
  const cardSanity = id === "hold-2s" ? 2 : id === "hold-1h1s" ? 1 : 0;
  const beforeH = p.health;
  const beforeS = p.sanity;
  if (health) hurt(g, p, health, 0);
  if (cardSanity) hurt(g, p, 0, cardSanity);
  const lostH = beforeH - p.health;
  const lostS = beforeS - p.sanity;
  const bits: string[] = [];
  if (lostH) bits.push(`−${lostH} Health`);
  if (lostS) bits.push(lostS > cardSanity ? `−${lostS} Sanity (card −${cardSanity}, −1 more for being alone)` : `−${lostS} Sanity`);
  const line = bits.join(", ") || "No Health or Sanity is lost.";
  log(g, `${p.name}: ${line}`);
  journal(g, p, `Hold your mind. ${line}`);
  p.flags = p.flags.filter((f) => f !== "tide-live");
  g.modal = null;
  if (p.health <= 0 || p.sanity <= 0) {
    g.modal = { kind: "final" };
    return g;
  }
  return endAction(g);
}

export function fork(g0: Game, id: string): Game {
  return vpCall(g0, () => forkNow(g0, id));
}
function forkNow(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  if (g.modal?.kind !== "fork") return g0;
  const picked = g.modal.options.find((o) => o.id === id);
  if (picked?.blocked) return g0;
  if (id === "watch-sleep" || id === "watch-alone" || id === "watch-together") return chooseWatch(g, id);
  if (id.startsWith("face-")) return settleFaceFork(g, id);
  if (id === "case-back") return backOutSpend(g);
  if (id === "phen-back") {
    const roll = g.pending;
    g.pending = null;
    g.flags = g.flags.filter((f) => f !== "phen-go");
    if (roll?.kind === "roll") g.modal = { ...roll, view: undefined, picked: undefined };
    else g.modal = null;
    return g;
  }
  if (id === "phen-roll" || id.startsWith("phen-roll:")) {
    const roll = g.pending;
    g.pending = null;
    if (!roll || roll.kind !== "roll") return g;
    g.flags.push("phen-go");
    g.modal = { ...roll, view: undefined };
    return cast(g, roll.picked ?? roll.approaches[0]!.id, id.endsWith(":1"));
  }
  if (id === "case-spend") {
    g.flags.push("case-go");
    const roll = g.pending;
    g.pending = null;
    if (!roll || roll.kind !== "roll") return g;
    g.modal = roll;
    return accept(g);
  }
  if (id === "case-deliver") {
    const flag = g.flags.find((f) => f.startsWith("deliver-id:"));
    const cid = flag?.slice("deliver-id:".length);
    g.flags = g.flags.filter((f) => !f.startsWith("deliver-id:"));
    g.flags.push("case-go");
    if (!cid) return g;
    return deliver(g, cid);
  }
  if (id === "hold-2h" || id === "hold-1h1s" || id === "hold-2s") return settleHoldSplit(g, id);
  if (id.startsWith("peek-")) return grantPeek(g, id);
  if (id === "calm-comp" || id === "calm-self" || id.startsWith("calm-player:")) return finishCalm(g, id);
  if (id.startsWith("harbour-pay:") || id.startsWith("harbour-refuse:")) {
    const pay = id.startsWith("harbour-pay:");
    const bits = id.split(":");
    const pid = bits[1] ?? "";
    const due = Number(bits[2] ?? 0);
    const pl = g.players.find((x) => x.id === pid);
    if (pl && due > 0) {
      let line: string;
      if (pay && pl.shillings >= due) {
        loseMoney(pl, due);
        line = `Harbour Dues. ${pl.name} pays ${due}s. Purse ${pl.shillings}s.`;
      } else if (pay) {
        const note = addStanding(g, pl, "docks", -1, true);
        line = `Harbour Dues. You haven't enough to pay ${due}s in harbour dues. You lose 1 Standing in Docks & Limehouse. ${note}`;
      } else {
        const note = addStanding(g, pl, "docks", -1, true);
        line = `Harbour Dues. ${pl.name} does not pay ${due}s. ${note}`;
      }
      appendHarbour(g, line);
    }
    g.modal = { kind: "night" };
    return advanceNight(g);
  }
  if (id === "lodge-health" || id === "lodge-sanity") {
    const flag = g.flags.find((f) => f.startsWith("lodge:"));
    const pid = flag?.slice(6);
    g.flags = g.flags.filter((f) => !f.startsWith("lodge:"));
    const pl = g.players.find((x) => x.id === pid);
    if (pl) {
      const before = id === "lodge-health" ? pl.health : pl.sanity;
      if (id === "lodge-health") heal(pl, 1, 0, g.day);
      else heal(pl, 0, 1);
      const after = id === "lodge-health" ? pl.health : pl.sanity;
      const line = after > before
        ? id === "lodge-health"
          ? `${pl.name} mends 1 Health. Now ${pl.health}/${pl.maxHealth}.`
          : `${pl.name} recovers 1 Sanity. Now ${pl.sanity}/${pl.maxSanity}.`
        : `${pl.name} was already whole. Lodging changes nothing.`;
      g.nightCut = g.nightLog.length;
      g.nightLog.push({ title: "Lodging", text: line });
      log(g, line);
    }
    g.modal = { kind: "night" };
    return advanceNight(g);
  }
  if (id === "doss-coin" || id.startsWith("doss-item:")) {
    const flag = g.flags.find((f) => f.startsWith("doss:"));
    const pid = flag?.slice(5);
    g.flags = g.flags.filter((f) => !f.startsWith("doss:"));
    const pl = g.players.find((x) => x.id === pid);
    if (pl) {
      const choice = id === "doss-coin" ? "coin" : Number(id.slice("doss-item:".length));
      const line = settleDoss(g, pl, choice);
      g.nightCut = g.nightLog.length;
      g.nightLog.push({ title: "Doss-House Thief", text: line });
      log(g, line);
    }
    g.modal = { kind: "night" };
    return advanceNight(g);
  }
  if (id === "case") {
    if (p.hours < paidHours(g, 2, p)) return g0;
    const paid = takeHours(g, p, 2);
    log(g, `${p.name} investigates. −${paid} hour${paid === 1 ? "" : "s"}. Hours left ${p.hours}.`);
    spillExtended(g, p, paid);
    return openEncounter(g, "investigate");
  }
  if (id === "discover") {
    if (p.hours < paidHours(g, 2, p)) return g0;
    const paid = takeHours(g, p, 2);
    log(g, `${p.name} searches for a hidden door. −${paid} hour${paid === 1 ? "" : "s"}. Hours left ${p.hours}.`);
    spillExtended(g, p, paid);
    const hid = HIDDEN[areaOf(p.site)];
    if (!hid) return g0;
    const methods: Approach[] = [
      apx("A", "Overhear a tavern", "CHA", "streetwise", 0),
      apx("B", "Read an impossible detail", "PER", undefined, 0),
    ];
    const r = int(g.seed, 4);
    g.seed = r.seed;
    const pairs: Approach[][] = [
      [apx("A", "Overhear the rumour", "CHA", "streetwise", 0), apx("B", "Piece the rumour together", "INT", "investigation", 0)],
      [apx("A", "Spot the impossible detail", "PER", undefined, 0), apx("B", "Name it from lore", "LOR", undefined, 0)],
      [apx("A", "Translate the mark", "LOR", "ancient", 0), apx("B", "Treat it as a rite", "WIL", "occult", 0)],
      [apx("A", "Follow the trail", "PER", "survival", 0), apx("B", "Ask a local to trust you", "CHA", "etiquette", 0)],
    ];
    g.modal = { kind: "roll", title: "Discovery", flavor: "The district gives up a method, not a welcome.", approaches: pairs[r.n] ?? methods, ctx: { type: "discovery", hiddenId: hid } };
    return g;
  }
  if (id.startsWith("press:")) {
    const uid = id.slice("press:".length);
    const pr = g.pressures.find((x) => x.uid === uid);
    const pname = PRESSURES.find((x) => x.id === pr?.id)?.name ?? "The crisis";
    if (!pr || !CONTENT_PRESSURES.has(pr.id) || p.hours < 1) return g0;
    spendHours(g, p, 1);
    log(g, `${p.name} spends 1 hour answering ${pname}. Hours left ${p.hours}.`);
    noteChron(g, p, pname);
    resolvePressure(g, p, pr.uid, true);
    g.modal = null;
    return endAction(g);
  }
  if (id === "c5-safe" || id === "c5-bold") return settleC5(g, id === "c5-bold");
  if (id === "reward-deeds" || id === "reward-favour" || id === "reward-relic") return settleReward(g, id);
  if (id.startsWith("riot:")) {
    const uid = id.slice("riot:".length);
    const pr = g.pressures.find((x) => x.uid === uid);
    const pname = PRESSURES.find((x) => x.id === pr?.id)?.name ?? "Riot at the Brink";
    if (!pr || pr.id !== "P1" || p.hours < 1) return g0;
    spendHours(g, p, 1);
    log(g, `${p.name} spends 1 hour answering ${pname}. Hours left ${p.hours}.`);
    resolvePressure(g, p, pr.uid, true);
    g.modal = null;
    return endAction(g);
  }
  if (id.startsWith("rare:")) {
    const uid = id.slice("rare:".length);
    const pr = g.pressures.find((x) => x.uid === uid);
    const pname = PRESSURES.find((x) => x.id === pr?.id)?.name ?? "A Rare Opportunity";
    if (!pr || pr.id !== "P3" || p.hours < 1 || p.shillings < 4) return g0;
    loseMoney(p, 4);
    spendHours(g, p, 1);
    log(g, `${p.name} spends 4s and 1 hour on ${pname}. Purse ${p.shillings}s. Hours left ${p.hours}.`);
    resolvePressure(g, p, pr.uid, true);
    g.modal = null;
    return endAction(g);
  }
  if (id.startsWith("brick:")) {
    const siteId = id.slice("brick:".length);
    if (SITE_BY_ID[siteId]) {
      p.site = siteId;
      log(g, `${p.name} steps between the bricks to ${siteOf(siteId).name}. No fare. No encounter.`);
    }
    g.modal = null;
    return endAction(g);
  }
  return g;
}

function beginPersonal(g: Game): Game {
  const p = P(g);
  const prof = PROF_BY_ID[p.professionId]!;
  const stage = prof.personal.stages[p.personalStage];
  if (!stage || p.hours < paidHours(g, stage.hours, p)) return g;
  if (stage.sites.length && !stage.sites.includes(p.site)) return g;
  if (!canPay(p, stage.spend)) return g;
  g.modal = {
    kind: "roll",
    title: stage.title,
    flavor: stage.prose,
    approaches: stage.approaches,
    ctx: { type: "personal", stageVp: stage.vp },
    toll: { hours: stage.hours, ...(stage.spend ? { spend: stage.spend } : {}) },
  };
  return g;
}

function hourTag(approaches: Approach[], hours: number): Approach[] {
  const bit = `${hours} hour${hours === 1 ? "" : "s"}`;
  return approaches.map((a) => (a.label.includes(bit) ? a : { ...a, label: `${a.label} · ${bit}` }));
}
function nextImpOffer(g: Game, p: Player): {
  hours: number;
  title: string;
  flavor: string;
  approaches: Approach[];
  ctx: Extract<RollCtx, { type: "imp" }>;
  toll: Toll;
} | null {
  for (const rt of g.imperatives) {
    const def = IMP_BY_ID[rt.id];
    const stage = def?.stages[rt.stage];
    if (!def || !stage) continue;
    if (stage.parts) {
      for (const part of stage.parts) {
        if (rt.parts.includes(part.id)) continue;
        if (!part.sites.includes(p.site)) continue;
        if (p.hours < paidHours(g, part.hours, p) || !canPay(p, part.spend)) continue;
        return {
          hours: part.hours,
          title: part.label,
          flavor: part.prose,
          approaches: hourTag(part.approaches, paidHours(g, part.hours, p)),
          ctx: { type: "imp", impId: rt.id, partId: part.id, stageVp: stage.vp, stageIndex: rt.stage },
          toll: { hours: part.hours, ...(part.spend ? { spend: part.spend } : {}) },
        };
      }
    } else if (stage.sites.includes(p.site) && p.hours >= paidHours(g, stage.hours, p) && canPay(p, stage.spend)) {
      return {
        hours: stage.hours,
        title: `${def.name}: ${stage.title}`,
        flavor: stage.prose,
        approaches: hourTag(stage.approaches, paidHours(g, stage.hours, p)),
        ctx: { type: "imp", impId: rt.id, stageVp: stage.vp, stageIndex: rt.stage },
        toll: { hours: stage.hours, ...(stage.spend ? { spend: stage.spend } : {}) },
      };
    }
  }
  return null;
}
function beginImp(g: Game): Game {
  const offer = nextImpOffer(g, P(g));
  if (!offer) return g;
  g.modal = {
    kind: "roll",
    title: offer.title,
    flavor: offer.flavor,
    approaches: offer.approaches,
    ctx: offer.ctx,
    toll: offer.toll,
  };
  return g;
}

function canAnswer(g: Game, p: Player, pr: Game["pressures"][number]) {
  if (pr.deadline <= 0) return false;
  const here = pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site;
  if (!here || p.hours < 1) return false;
  if (pr.id === "P12") return true;
  if (pr.id === "P3") return p.shillings >= 4;
  if (pr.id === "P6") return !!g.sites[p.site]?.ward;
  if (pr.id === "P8") return p.evidence.A >= 1;
  return true;
}
function offeredCrisis(g: Game, p: Player) {
  const here = g.pressures.filter((pr) => {
    if (pr.deadline <= 0) return false;
    if (pr.id === "P1") return areaOf(p.site) === pr.area;
    return pr.site === p.site;
  });
  return here.find((pr) => canAnswer(g, p, pr)) ?? here[0] ?? null;
}
function beginPressure(g: Game, uid?: string): Game {
  const p = P(g);
  const pr = uid ? g.pressures.find((x) => x.uid === uid) ?? null : offeredCrisis(g, p);
  if (!pr || pr.deadline <= 0) return g;
  const pname = PRESSURES.find((x) => x.id === pr.id)?.name ?? "The crisis";
  if (pr.id === "P12") {
    if (pr.site !== p.site || p.hours < 1) return g;
    const here = g.sites[p.site]?.manifestation;
    if (!here || here.id !== "wraith") spawnNamed(g, p.site, "wraith", true);
    return openConfront(g, { hours: 1 });
  }
  if (!canAnswer(g, p, pr)) return g;
  if (pr.id === "P1") {
    g.modal = {
      kind: "fork",
      title: pname,
      text: `${PRESSURES.find((x) => x.id === pr.id)?.text ?? "The street is already choosing a side."} Close this and nothing is spent.`,
      options: [{ id: `riot:${pr.uid}`, label: "Answer the riot", detail: "1 hour, paid when you confirm." }],
    };
    return g;
  }
  if (pr.id === "P3") {
    g.modal = {
      kind: "fork",
      title: pname,
      text: `${PRESSURES.find((x) => x.id === pr.id)?.text ?? "A relic can be bought before the tide."} Close this and nothing is spent.`,
      options: [{ id: `rare:${pr.uid}`, label: "Take the relic", detail: "4s and 1 hour, paid when you confirm." }],
    };
    return g;
  }
  if (pr.id === "P6") {
    spendHours(g, p, 1);
    log(g, `${p.name} spends 1 hour answering ${pname}. Hours left ${p.hours}.`);
    resolvePressure(g, p, pr.uid, true);
    return endAction(g);
  }
  if (CONTENT_PRESSURES.has(pr.id)) {
    g.modal = {
      kind: "fork",
      title: pname,
      text: `${PRESSURES.find((x) => x.id === pr.id)?.text ?? ""} Close this and nothing is spent.`,
      options: [{ id: `press:${pr.uid}`, label: pname, detail: "1 hour, paid when you confirm." }],
    };
    return g;
  }
  const approaches =
    pr.id === "P2"
      ? [apx("A", "Force a way", "STR", "firearms", 2), apx("B", "Slip in", "PER", "stealth", 2)]
      : [apx("A", "Investigate the phenomenon", "INT", "investigation", 0), apx("B", "Name it", "LOR", "occult", 0)];
  g.modal = {
    kind: "roll",
    title: pname,
    flavor: PRESSURES.find((x) => x.id === pr.id)?.text ?? "",
    approaches,
    ctx: { type: "pressure", uid: pr.uid },
    toll: { hours: 1 },
  };
  return g;
}

function testName(t: { stat: Stat; skill?: SkillId }) {
  return t.skill ? `${STAT_NAME[t.stat]} + ${SKILL_NAME[t.skill]}` : STAT_NAME[t.stat];
}

function beginShadow(g: Game): Game {
  const p = P(g);
  if (p.professionId !== "agent" || p.flags.includes("shadow-used")) return g;
  const ant = g.antagonists.find((a) => a.gone === 0 && a.site === p.site);
  if (!ant) return g;
  g.modal = {
    kind: "roll",
    title: "Shadowing",
    flavor: "You keep to the wall and learn where he goes. It costs no hour.",
    approaches: [apx("A", "Keep to the wall", "PER", "stealth", 0)],
    ctx: { type: "shadow", antId: ant.id },
  };
  return g;
}

function beginCalm(g: Game): Game {
  const p = P(g);
  if (p.professionId !== "keeper" || p.flags.includes("calm-used")) return g;
  g.modal = {
    kind: "roll",
    title: "Calm the Raving",
    flavor: "A quiet voice, and the ward goes still. It costs no hour.",
    approaches: [apx("A", "Speak low", "WIL", undefined, 0)],
    ctx: { type: "calm" },
  };
  return g;
}

function finishCalm(g: Game, choice: string): Game {
  const p = P(g);
  const bits: string[] = [];
  if (choice === "calm-comp" && p.companion) {
    stepEmotion(p, 1);
    const name = COMP_BY_ID[p.companion.id]?.name ?? "The companion";
    bits.push(`${name} is steadier.`);
  } else if (choice === "calm-self" || choice.startsWith("calm-player:")) {
    const who = choice === "calm-self" ? p : g.players.find((x) => x.id === choice.slice("calm-player:".length));
    if (who?.traits.includes("ag-private")) bits.push("Keeps His Nightmares Private.");
    else if (who) {
      const before = who.sanity;
      heal(who, 0, 2);
      const got = who.sanity - before;
      bits.push(got ? `+${got} Sanity` : "Sanity is already full.");
    }
  }
  if (p.traits.includes("kp-home")) {
    const before = p.sanity;
    hurt(g, p, 0, 1);
    const lost = before - p.sanity;
    bits.push(lost ? `Carries the Madness Home. −${lost} Sanity` : "Carries the Madness Home. Sanity does not fall further.");
  }
  log(g, `${p.name} uses Calm the Raving. ${bits.join(" ")}`);
  g.modal = null;
  return endAction(g);
}

function beginExpose(g: Game): Game {
  const p = P(g);
  const ant = g.antagonists.find((a) => a.gone === 0 && a.site === p.site);
  if (!ant || p.hours < paidHours(g, 2, p)) return g;
  const def = ANTAGONISTS.find((a) => a.id === ant.id)!;
  const alt = def.alt ?? { stat: def.test.stat === "WIL" ? ("INT" as const) : ("WIL" as const), skill: def.test.stat === "WIL" ? ("investigation" as const) : ("occult" as const), diff: def.test.diff };
  g.modal = {
    kind: "roll",
    title: `Expose ${def.name}`,
    flavor: def.text,
    approaches: [
      { id: "A", label: testName(def.test), test: def.test, full: [], complicated: [], failure: [] },
      { id: "B", label: testName(alt), test: alt, full: [], complicated: [], failure: [] },
    ],
    ctx: { type: "antagonist", antId: ant.id },
    toll: { hours: 2 },
  };
  return g;
}

function confidence(g: Game): Game {
  const p = P(g);
  if (!p.companion || p.used.confidence || p.hours < 1 || p.companion.bond >= 3) return g;
  const safe = safeHere(g, p) || g.sites[p.site]?.state === "sanctified" || siteOf(p.site).populous === true;
  if (!safe) return g;
  spendHours(g, p, 1);
  p.used.confidence = true;
  p.companion.bond += 1;
  novelMaterial(g, p);
  if (strong(p, "s_bond_up")) stepEmotion(p, 1);
  const name = COMP_BY_ID[p.companion.id]?.name ?? "My companion";
  log(g, `${p.name} spends 1 hour in shared confidence with ${name}. Hours left ${p.hours}. Bond is now ${p.companion.bond}.`);
  journal(g, p, `${name} and I spend an hour not lying to each other.`);
  return endAction(g);
}

function useRite(g: Game): Game {
  const p = P(g);
  const rite = PROF_BY_ID[p.professionId]?.rite;
  if (!rite || p.used.rite) return g;
  const paper = rite.id === "warrant" && p.traits.includes("in-paper");
  const need = paper ? 2 : 1;
  const paidNeed = paidHours(g, need, p);
  if (p.hours < paidNeed) return g;
  p.used.rite = true;
  const paid = takeHours(g, p, need);
  log(g, paper ? `${p.name} spends ${paid} hour${paid === 1 ? "" : "s"} on ${rite.name}. Paper Trail. Using the Warrant Card costs +1 Hour. Hours left ${p.hours}.` : `${p.name} spends 1 hour on ${rite.name}. Hours left ${p.hours}.`);
  const id = rite.id;
  const s = siteOf(p.site);
  let extra = "";
  if (id === "mercy" && s.type === "institution") {
    heal(p, 4, 0, g.day);
    if (g.terror >= 10) hurt(g, p, 0, 1);
  } else if (id === "warrant") {
    gainEv(g, p, "F", 1);
    p.flags.push("warrant");
  } else if (id === "bricks") {
    const others = SITES.filter((x) => x.area === s.area && x.id !== p.site && (!x.hidden || g.hidden[x.id]));
    if (others.length) {
      journal(g, p, `I use ${rite.name}. ${rite.text}`);
      g.modal = {
        kind: "fork",
        title: "Between the Bricks",
        text: "Choose the door. The alleys take you there. No fare. No encounter.",
        options: others.map((site) => ({ id: `brick:${site.id}`, label: site.name, detail: "A step between the bricks. No fare. No encounter." })),
      };
      return g;
    }
  } else if (id === "bell") {
    if (s.type === "sacred") improve(g, p.site);
    else {
      g.sites[p.site]!.ward = true;
      markWardFlag(p);
      noteWardPlaced(g, p);
    }
  } else if (id === "ash") {
    g.sites[p.site]!.ward = true;
    markWardFlag(p);
    noteWardPlaced(g, p);
    gainEv(g, p, "A", 1);
    if (g.terror >= 10) addTaint(g, p, 1);
  } else if (id === "line") {
    const man = g.sites[p.site]!.manifestation;
    if (man) man.hits += 2;
    else {
      addStanding(g, p, s.area, 1);
      addDeeds(g, p, 1, `${rite.name} pays a deed.`);
    }
    if (p.traits.includes("of-men")) {
      hurt(g, p, 0, 1);
      extra = " The Men He Lost. Using The Command loses 1 Sanity.";
    }
  } else if (id === "tide") p.flags.push("tide");
  else if (id === "room") {
    if (g.moods[s.area] !== "corrupted" && g.moods[s.area] !== "sanctified") g.moods[s.area] = "hopeful";
    if (g.terror >= 10) hurt(g, p, 0, 1);
  } else if (id === "headline") {
    gainEv(g, p, "T", 2);
    addStanding(g, p, s.area, -1);
  } else if (id === "catalogue") {
    gainEv(g, p, "A", 1);
    if (s.type === "ruin") drawRelic(g, p);
  } else if (id === "vial") {
    p.reagents = clamp(p.reagents + 2, 0, 6);
    hurt(g, p, 0, 1);
    p.flags.push("dosed-today");
  } else if (id === "casefile") {
    const imp = g.imperatives[0];
    const def = imp ? IMP_BY_ID[imp.id] : undefined;
    const nxt = def?.stages[Math.min((def?.stages.length ?? 1) - 1, (imp?.stage ?? 0) + 1)];
    journal(g, p, `A file opens on ${def?.name ?? "a doom"}: ${nxt?.title ?? "the last page"}.`);
  } else if (id === "keys" && s.type === "institution") {
    heal(p, 0, 3);
    if (g.terror >= 10) hurt(g, p, 1, 0);
  } else if (id === "chapter") {
    gainEv(g, p, "A", 1);
    gainEv(g, p, "T", 1);
    if (g.terror >= 10) hurt(g, p, 0, 1);
  } else if (id === "gavel") {
    const area = s.area;
    const name = AREA_NAME[area] ?? area;
    const before = g.infamy[area]?.[p.id] ?? 0;
    if (before > 0) {
      g.infamy[area]![p.id] = before - 1;
      log(g, `${p.name}: Infamy in ${name} ${before} → ${before - 1}. ${rite.name} strikes a name.`);
    } else addStanding(g, p, area, 1);
  } else if (id === "anchor") p.flags.push("anchor");
  else if (id === "portrait" || id === "handshake") {
    p.shillings += 2;
    if (id === "portrait") addStanding(g, p, s.area, 1);
    if (id === "handshake") giveCommission(g, p);
    if (g.terror >= 8 && id === "portrait") hurt(g, p, 0, 1);
  } else if (id === "prayer") {
    heal(p, 0, 2);
    g.sites[p.site]!.ward = true;
    markWardFlag(p);
    noteWardPlaced(g, p);
    if (g.terror >= 10) hurt(g, p, 0, 1);
    if (p.traits.includes("md-open") && g.terror >= 8) {
      addTaint(g, p, 1);
      extra = " Leaves the Door Ajar: +1 Taint.";
      log(g, "Leaves the Door Ajar: +1 Taint.");
    }
  } else if (id === "brawn") {
    heal(p, 3, 0, g.day);
    addStanding(g, p, s.area, 1);
  } else if (id === "logbook") gainEv(g, p, "C", 2);
  journal(g, p, `I use ${rite.name}. ${rite.text}${extra}`);
  return endAction(g);
}

export function rest(g0: Game, which: "health" | "sanity"): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const chambers = p.traits.includes("br-chambers") && areaOf(p.site) === "city";
  if (!chambers && p.hours < paidHours(g, 2, p)) return g0;
  const beforeH = p.health;
  const beforeS = p.sanity;
  const paid = chambers ? 0 : takeHours(g, p, 2);
  let n = 2;
  if (chambers && which === "sanity") n += 1;
  if (g.sites[p.site]?.state === "sanctified" || p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site)) n += 1;
  if (has(p, "rest_plus") || skillOf(p, "medicine") >= 4) n += 1;
  if (which === "sanity" && has(p, "rest_sanity")) n += 1;
  if (p.companion?.id === "margaret") n += 2;
  if (which === "health" && vtId(g) === "G2-ration") n += 1;
  if (which === "sanity" && vtId(g) === "G3-tonic") n += 1;
  if (which === "health" && hasTrait(p, "hs-suture") && !p.flags.includes(`hs-suture:${g.act}`)) {
    p.flags.push(`hs-suture:${g.act}`);
    n += 1;
  }
  if (which === "health" && hasTrait(p, "sg-saltburn") && (g.weather.id === "clear" || g.season === "frost" || g.season === "freeze")) n = Math.max(0, n - 1);
  if (which === "sanity" && hasTrait(p, "in-desk") && g.terror >= 10 && safeHere(g, p)) n = Math.max(0, n - 1);
  if (which === "sanity" && hasTrait(p, "nv-lamp") && p.hours <= 2) n = Math.max(0, n - 1);
  let scurvy = false;
  let kitNote = "";
  if (which === "health") {
    const kit = p.items.find((i) => i.id === "kit" && i.uses > 0);
    if (kit) {
      const room = Math.max(0, p.maxHealth - p.health);
      const plain = p.traits.includes("cp-scurvy") && n > 1 ? n - 1 : n;
      const boostedRaw = n + 2;
      const boosted = p.traits.includes("cp-scurvy") && boostedRaw > 1 ? boostedRaw - 1 : boostedRaw;
      const extra = Math.min(room, boosted) - Math.min(room, plain);
      if (extra > 0) {
        n += 2;
        kit.uses -= 1;
        if (kit.uses <= 0) p.items = p.items.filter((i) => i !== kit);
        kitNote = `Surgeon's Kit: +${extra} Health.`;
      }
    }
    if (p.traits.includes("cp-scurvy") && n > 1) {
      n -= 1;
      scurvy = true;
    }
    const restSite = siteOf(p.site);
    if (g.season === "cholera" && (restSite.type === "rookery" || restSite.type === "port") && n > 1) {
      n -= 1;
      log(g, "The Cholera Fog: foul water near the pumps (−1 Health restored).");
    }
    if (p.traits.includes("cp-frostbite") && (g.weather.id === "clear" || areaOf(p.site) === "polar") && n > 1) n -= 1;
    if (p.traits.includes("ar-laudanum") && n > 1) {
      if (p.shillings >= 1) {
        loseMoney(p, 1);
        log(g, "Parlor Laudanum: 1 extra shilling keeps the full Rest.");
      } else n -= 1;
    }
    heal(p, n, 0);
    if (p.health > beforeH) p.flags.push(`healed-today:${g.day}`);
  } else heal(p, 0, n);
  const gained: string[] = [`−${paid} hour${paid === 1 ? "" : "s"}`];
  if (p.health > beforeH) gained.push(`+${p.health - beforeH} Health`);
  if (p.sanity > beforeS) gained.push(`+${p.sanity - beforeS} Sanity`);
  if (p.health === beforeH && which === "health") gained.push("Health already whole");
  if (p.sanity === beforeS && which === "sanity") gained.push("Sanity already whole");
  log(g, `${p.name} rests. ${gained.join(", ")}. Health ${p.health}/${p.maxHealth}. Sanity ${p.sanity}/${p.maxSanity}.${kitNote ? ` ${kitNote}` : ""}`);
  if (scurvy) log(g, "Scurvy Gums −1");
  journal(g, p, which === "health" ? "I give the body two hours it was owed." : "I sit two hours, until the noise is merely noise.");
  spillExtended(g, p, paid);
  g.modal = null;
  return endAction(g);
}

export function train(g0: Game, kind: "skill" | "primary", id: string): Game {
  const g = clone(g0);
  const p = P(g);
  if (p.hours < paidHours(g, 2, p) && !p.flags.includes("train-paid")) return g0;
  if (!p.flags.includes("train-paid")) {
    const paid = takeHours(g, p, 2);
    p.flags.push("train-paid");
    log(g, `${p.name} spends ${paid} hour${paid === 1 ? "" : "s"} training. Hours left ${p.hours}.`);
    spillExtended(g, p, paid);
  }
  if (kind === "skill") {
    const skill = id as SkillId;
    const next = skillOf(p, skill) + 1;
    const offer = trainOffer(p.professionId, p.traits, skill, skillOf(p, skill), p.site);
    if (next > 10 || p.xp < offer.cost) return g0;
    p.xp -= offer.cost;
    p.skills[skill] = next;
    const bits = [`${p.name} trains ${SKILL_NAME[skill]} to ${next}.`];
    if (offer.named) bits.push("Quick Study.");
    if (offer.bethlem) bits.push("Bethlem.");
    if ((offer.named || offer.bethlem) && offer.cost < next) bits.push(`The cost is ${offer.cost} XP, not ${next}.`);
    log(g, bits.join(" "));
    return g;
  }
  const stat = id as Stat;
  if (p.used.primary || p.xp < 5 || p.shillings < 2 || p.stats[stat] >= 10) return g0;
  p.used.primary = true;
  p.xp -= 5;
  loseMoney(p, 2);
  p.stats[stat] += 1;
  log(g, `${p.name}'s ${stat} rises to ${p.stats[stat]}.`);
  return g;
}

export function finishTrain(g0: Game): Game {
  const g = clone(g0);
  g.modal = null;
  return endAction(g);
}

export function itemPrice(g: Game, id: string): number {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) return 0;
  const p = P(g);
  let cost = item.cost;
  if (g.moods[areaOf(p.site)] === "desperate") cost = Math.max(1, cost - 1);
  if (netDiscs(g, p, areaOf(p.site)) >= 3) cost = Math.max(1, cost - 1);
  if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") cost += 1;
  if ((p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) && areaOf(p.site) === "whitechapel") cost += 1;
  if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("hs-debt") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("sg-debt") && areaOf(p.site) === "southwark" && siteOf(p.site).market) cost += 1;
  if (p.traits.includes("ap-debt") && areaOf(p.site) === "docks" && siteOf(p.site).market) cost += 1;
  if (p.flags.includes("dist-market")) cost += 1;
  if (vtId(g) === "H1-crown") cost += 1;
  if (p.traits.includes("sc-debt") && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("vc-bishop") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("oc-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("rp-libel") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("md-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("aq-debt") && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("ag-burn") && (g.infamy[areaOf(p.site)]?.[p.id] ?? 0) >= 2) cost += 1;
  if (p.traits.includes("aq-curator") && !p.flags.includes(`aq-cur-disc:${g.act}`)) cost = Math.max(1, cost - 1);
  if (artBuff(p, "smuggler", g.day)) cost = Math.max(0, cost - 2);
  if (vtId(g) === "H4-ticket" && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("br-enemies") && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("sr-debt") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("cp-locker") && siteOf(p.site).type === "port") cost = Math.max(1, cost - 1);
  if (p.flags.includes("art-aristocrat-credit")) cost = Math.max(0, cost - 1);
  if (isDistrictLockedDown(g, areaOf(p.site))) cost += 1;
  if (p.flags.includes("deed-tier:2")) cost = Math.max(1, cost - 1);
  if (hasTrait(p, "ur-parlour") && areaOf(p.site) === "mayfair") cost += 1;
  if (hasTrait(p, "kp-keyring") && siteOf(p.site).type === "society") cost += 1;
  if (hasTrait(p, "hs-board") && areaOf(p.site) === "city") cost += 1;
  if (hasTrait(p, "aq-bidder") && areaOf(p.site) === "city") cost += 1;
  return cost;
}

export function reagentCost(g: Game): number {
  const p = P(g);
  let cost = 2;
  if (p.site === "L-DL1" || has(p, "reagent_cheap") || p.companion?.id === "gammage" || g.moods[areaOf(p.site)] === "hopeful") cost = 1;
  if (p.relics.includes("retort")) cost = Math.max(1, cost - 1);
  if (vtId(g) === "G2-ration") cost += 1;
  if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") cost += 1;
  if ((p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) && areaOf(p.site) === "whitechapel") cost += 1;
  if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("hs-debt") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("sg-debt") && areaOf(p.site) === "southwark" && siteOf(p.site).market) cost += 1;
  if (p.traits.includes("ap-debt") && areaOf(p.site) === "docks" && siteOf(p.site).market) cost += 1;
  if (p.flags.includes("dist-market")) cost += 1;
  if (p.traits.includes("oc-herbs")) cost = Math.max(1, cost - 1);
  if (p.traits.includes("sc-salts") && siteOf(p.site).type === "institution") cost = Math.max(1, cost - 1);
  if (p.traits.includes("sc-debt") && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("vc-bishop") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("oc-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("rp-libel") && areaOf(p.site) === "mayfair") cost += 1;
  if (p.traits.includes("md-debt") && areaOf(p.site) === "southwark") cost += 1;
  if (p.traits.includes("aq-debt") && areaOf(p.site) === "city") cost += 1;
  if (p.traits.includes("ag-burn") && (g.infamy[areaOf(p.site)]?.[p.id] ?? 0) >= 2) cost += 1;
  if (vtId(g) === "H4-ticket" && areaOf(p.site) === "city") cost += 1;
  if (isDistrictLockedDown(g, areaOf(p.site))) cost += 1;
  if (hasTrait(p, "hs-board") && areaOf(p.site) === "city") cost += 1;
  if (hasTrait(p, "kp-keyring") && siteOf(p.site).type === "society") cost += 1;
  if (hasTrait(p, "aq-bidder") && areaOf(p.site) === "city") cost += 1;
  return cost;
}

/** The reagent price as the market prints it. */
export function reagentReading(g: Game): string {
  const p = P(g);
  const cost = reagentCost(g);
  if (has(p, "reagent_cheap") && p.traits.includes("ap-debt") && areaOf(p.site) === "docks" && siteOf(p.site).market) {
    return `${cost}s · Back Shelf 1s · In Debt +1s`;
  }
  return `${cost}s`;
}

export function describeEffs(effs: Eff[]): string {
  if (!effs.length) return "";
  const names: Record<string, string> = {
    s: "shillings",
    T: "Testimony",
    F: "Forensic",
    A: "Arcane",
    C: "Chart",
    R: "Reagents",
    health: "Health",
    sanity: "Sanity",
    xp: "XP",
    vp: "Deeds",
    pvp: "personal Deeds",
    taint: "Taint",
    hours: "Hours",
  };
  const bits: string[] = [];
  for (const e of effs) {
    if (e.op === "res") {
      for (const [k, v] of Object.entries(e)) {
        if (k === "op" || typeof v !== "number" || !v) continue;
        bits.push(`${v > 0 ? "+" : "−"}${Math.abs(v)} ${names[k] ?? k}`);
      }
    } else if (e.op === "standing") bits.push(`${e.n >= 0 ? "+" : "−"}${Math.abs(e.n)} Standing`);
    else if (e.op === "infamy") bits.push(`+${e.n} Infamy`);
    else if (e.op === "site") bits.push(e.steps > 0 ? "the site worsens" : "the site improves");
    else if (e.op === "terror") bits.push(`${e.n > 0 ? "+" : ""}${e.n} Terror`);
    else if (e.op === "relic") bits.push("a relic");
    else if (e.op === "item") bits.push("an item");
    else if (e.op === "contact") bits.push("a contact");
    else if (e.op === "commission") bits.push("a commission");
    else if (e.op === "bond") bits.push(`Bond ${e.n > 0 ? "+" : ""}${e.n}`);
    else if (e.op === "clock") bits.push(`a doom clock ${e.n > 0 ? "+" : ""}${e.n}`);
    else if (e.op === "healMax") bits.push(e.which === "health" ? "Health restored in full" : "Sanity restored in full");
    else if (e.op === "loan") bits.push("a loan of 6s, 8s owed");
    else if (e.op === "clearInfamy") bits.push("Infamy reduced");
    else if (e.op === "discover") bits.push("a hidden place");
    else if (e.op === "journal") bits.push("a line in the journal");
    else if (e.op === "flag") bits.push("a mark on the case");
    else if (e.op === "mood") bits.push("the district's mood shifts");
  }
  return bits.join(", ");
}

function costPaidSentence(c?: Cost) {
  if (!c) return "";
  const paid = Object.entries(c)
    .filter(([, v]) => typeof v === "number" && (v as number) > 0)
    .map(([k, v]) => `−${v} ${k === "s" ? "shillings" : k}`);
  return paid.length ? `${paid.join(", ")} paid` : "";
}

function netPurseSentence(a: Approach, outcome: "full" | "complicated" | "failure") {
  const cost = a.cost?.s ?? 0;
  if (!cost) return "";
  const effs = outcome === "full" ? a.full : outcome === "complicated" ? a.complicated : a.failure;
  let gain = 0;
  for (const e of effs) if (e.op === "res" && e.s && e.s > 0) gain += e.s;
  if (!gain) return "";
  const net = gain - cost;
  const sign = net > 0 ? "+" : net < 0 ? "−" : "";
  return `The +${gain} shillings follows the ${cost}s cost, so the purse changes by ${sign}${Math.abs(net)}s.`;
}

function stakeConsequence(g: Game, p: Player, a: Approach, outcome: "full" | "complicated" | "failure"): string {
  const roll = g.modal?.kind === "roll" ? g.modal : null;
  const ctx: RollCtx = roll?.ctx ?? { type: "site" };
  const cardId = roll?.cardId;
  let use = outcome;
  let preface = "";
  if (outcome === "complicated" && p.flags.includes("letter") && siteOf(p.site).type === "society") {
    use = "full";
    preface = "A letter in hand turns Complicated into Full Success. ";
  }
  const g2 = clone(g);
  const pl = g2.players.find((x) => x.id === p.id) ?? g2.players[g2.active];
  if (!pl) return `${preface}${actProse(a.label, outcome, siteOf(p.site).name, ctx.type)}`;
  const produced = applyOutcome(g2, pl, a, use, ctx, cardId);
  const bits = [...produced.notes].filter((n) => !/you braved the dark/i.test(n));
  const net = netPurseSentence(a, use);
  if (net) bits.push(net);
  let body = bits.filter(Boolean).reduce((acc, bit) => {
    if (!acc) return bit;
    return /[.!?]$/.test(acc) ? `${acc} ${bit}` : `${acc}. ${bit}`;
  }, "");
  if (!body) body = actProse(a.label, outcome, siteOf(p.site).name, ctx.type);
  if (use === "full" && a.test?.skill && skillOf(p, a.test.skill) >= 3 && !p.flags.includes(`mastery:${a.test.skill}:${g.day}`)) {
    body = body.replace(/\.?\s*Mastery: \+1 XP\.?$/, "").replace(/\.$/, "");
    body = body ? `${body}, Mastery: +1 XP` : "Mastery: +1 XP";
  }
  return `${preface}${body}`;
}

export function listedStakes(g: Game, p: Player, a: Approach): string {
  if (a.full.some((e) => e.op === "loan")) {
    if (a.blocked) return "";
    const t = loanTerms(g);
    return `Repay ${t.owed}s or lose ${t.due} Deeds`;
  }
  const roll = g.modal?.kind === "roll" ? g.modal : null;
  if (roll && isPhenomenon(roll)) return "";
  const cardId = roll?.cardId;
  const one = (label: string, outcome: "full" | "complicated" | "failure") => `${label}: ${stakeConsequence(g, p, a, outcome)}`;
  const sentence = (s: string) => (s.trim().endsWith(".") ? s.trim() : `${s.trim()}.`);
  const cost = costPaidSentence(a.cost);
  const costBit = cost ? ` Cost either way: ${cost}.` : "";
  if (!a.test) {
    if (cardId && isHoldMind(cardId) && a.id === "B") return "";
    if (a.stakeText?.full) return `${sentence(a.stakeText.full)}${costBit}`;
    const full = one("Full Success", "full");
    return `${sentence(full)}${costBit}`;
  }
  return `${sentence(one("Full Success", "full"))} ${sentence(one("Complicated", "complicated"))} ${sentence(one("Fail", "failure"))}${costBit}`;
}

function cardTestLine(a: Approach) {
  if (!a.test) return a.cost ? "No test" : "No test";
  const skill = a.test.skill ? ` + ${SKILL_NAME[a.test.skill]}` : "";
  return `${a.test.stat}${skill}`;
}

export function rollCard(g: Game, approachId: string, lead: boolean, stance: FightStance = "hold"): {
  tested: boolean;
  testLine: string;
  score: number;
  peril: number;
  helps: string[];
  lowersScore: string[];
  raisesPeril: string[];
  strain: boolean;
  strainText: string;
  adv: boolean;
  dis: boolean;
  counts: { full: number; complicated: number; failure: number };
  shown: { full: number; complicated: number; failure: number };
  rows: { outcome: "full" | "complicated" | "failure"; label: string; consequence: string }[];
  costLine: string;
} | null {
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return null;
  const approach = dressApproaches(g, modal.approaches, modal.category).find((a) => a.id === approachId);
  if (!approach) return null;
  const basis = previewBasis(g, approach, modal);
  const prep = prepareTest(basis, approach, lead, modal.ctx, modal.category, stance);
  if (!prep.tested) return null;
  const countsRaw = countOutcomes(prep.score, prep.peril, prep.adv, prep.dis);
  const counts = { full: countsRaw.full, complicated: countsRaw.complicated, failure: countsRaw.failure };
  const shown = shownOutOf12(counts, countsRaw.two);
  const lowersScore = [...prep.penalties];
  if (prep.strain) lowersScore.push(prep.strainText);
  if (modal.ctx.type === "confront" && approach.test && approach.id !== "evade" && stance === "give-ground") {
    lowersScore.push("Stance: Give Ground (−1)");
  }
  if (modal.ctx.type === "face" && faceMemoryOf(P(basis), modal.ctx.faceId) === "cold") {
    lowersScore.push(`${FACE_BY_ID[modal.ctx.faceId].short} remembers how you pressed: −1`);
  }
  const p = P(g);
  const labels = { full: "Full Success", complicated: "Complicated", failure: "Fail" } as const;
  const phenLine = (outcome: "full" | "complicated" | "failure") => {
    let text =
      outcome === "full"
        ? "+3 Deeds, a Seal, and a look at what comes next."
        : outcome === "complicated"
          ? "+2 Deeds and −1 Health, no Seal. Either one answers it."
          : "−2 Health, and it stays.";
    if (outcome === "full" && approach.test?.skill && skillOf(p, approach.test.skill) >= 3 && !p.flags.includes(`mastery:${approach.test.skill}:${g.day}`)) {
      text = `${text.replace(/\.$/, "")}, Mastery: +1 XP`;
    }
    return text;
  };
  const rows = (["full", "complicated", "failure"] as const).map((outcome) => ({
    outcome,
    label: labels[outcome],
    consequence: isPhenomenon(modal) ? phenLine(outcome) : stakeConsequence(g, p, approach, outcome),
  }));
  const cost = costPaidSentence(approach.cost);
  return {
    tested: true,
    testLine: cardTestLine(approach),
    score: prep.score,
    peril: prep.peril,
    helps: prep.forYou,
    lowersScore,
    raisesPeril: prep.perilLines,
    strain: prep.strain,
    strainText: prep.strainText,
    adv: prep.adv,
    dis: prep.dis,
    counts,
    shown,
    rows,
    costLine: cost ? `Cost either way: ${cost}.` : "",
  };
}

export function buy(g0: Game, index: number): Game {
  return vpCall(g0, () => buyNow(g0, index));
}
function buyNow(g0: Game, index: number): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const id = g.rows.market[index];
  if (!id) return g0;
  const item = ITEMS.find((i) => i.id === id)!;
  const cost = itemPrice(g, id);
  if (p.shillings < cost || p.items.filter((i) => !i.legacy).length >= carryLimit(p)) return g0;
  if (!payMarketHour(g, p)) return g0;
  loseMoney(p, cost);
  if (p.traits.includes("aq-curator") && !p.flags.includes(`aq-cur-disc:${g.act}`)) p.flags.push(`aq-cur-disc:${g.act}`);
  if (artBuff(p, "smuggler", g.day)) consumeArtBuff(p, "smuggler", g.day);
  if (p.flags.includes("art-aristocrat-credit")) p.flags = p.flags.filter((f) => f !== "art-aristocrat-credit");
  if (p.flags.includes("dist-market")) p.flags = p.flags.filter((f) => f !== "dist-market");
  g.rows.market.splice(index, 1);
  tidyMarket(g, false);
  p.items.push({ id, uses: item.uses });
  if (id === "amulet") tidyMarket(g, false);
  log(g, `${p.name} buys ${item.name} for ${cost}s. Purse ${p.shillings}s.`);
  return g;
}
function payMarketHour(g: Game, p: Player): boolean {
  if (p.flags.includes("market-paid")) return true;
  if (p.hours < 1) return false;
  spendHours(g, p, 1);
  p.flags.push("market-paid");
  log(g, `${p.name} spends 1 hour at the market. Hours left ${p.hours}.`);
  return true;
}
export function buyReagent(g0: Game): Game {
  return vpCall(g0, () => buyReagentNow(g0));
}
function buyReagentNow(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  if (p.reagents >= 6) return g0;
  const cost = reagentCost(g);
  if (p.shillings < cost) return g0;
  if (!payMarketHour(g, p)) return g0;
  loseMoney(p, cost);
  if (p.flags.includes("dist-market")) p.flags = p.flags.filter((f) => f !== "dist-market");
  p.reagents += 1;
  log(g, `${p.name} buys a reagent for ${cost}s. Purse ${p.shillings}s. Reagents ${p.reagents}.`);
  return g;
}
export function sellItem(g0: Game, index: number): Game {
  return vpCall(g0, () => sellItemNow(g0, index));
}
function sellItemNow(g0: Game, index: number): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = P(g);
  const item = p.items[index];
  if (!item) return g0;
  if (!payMarketHour(g, p)) return g0;
  const def = ITEMS.find((i) => i.id === item.id);
  const gain = Math.floor((def?.cost ?? 2) / 2);
  p.shillings += gain;
  p.items.splice(index, 1);
  log(g, `${p.name} sells ${def?.name ?? item.id} for ${gain}s. Purse ${p.shillings}s.`);
  return g;
}
export function useItem(g0: Game, index: number): Game {
  const g = clone(g0);
  const p = P(g);
  const item = p.items[index];
  if (!item || item.uses <= 0) return g0;
  const id = item.id;
  if (id === "laudanum" || id === "opium") {
    p.flags.push("dose");
    p.flags.push("dosed-today");
    p.flags.push(`laudanum:${g.day}`);
    p.used.dose = true;
    const laudRelic = id === "laudanum" && p.relics.length > 0 && !p.flags.includes(`syn-laud-relic:act${g.act}`);
    if (laudRelic) {
      p.flags.push(`syn-laud-relic:act${g.act}`);
      log(g, "Synergy — Laudanum Vial + Relic: steadied with 0 Sanity loss.");
    } else hurt(g, p, 0, 1);
    if (id === "opium" && g.terror >= 10) addTaint(g, p, 1);
    item.uses -= 1;
  } else if (id === "salts") {
    if (p.flags.includes("salts")) {
      log(g, "Your Smelling Salts are already in hand. No use spent.");
      return g;
    }
    p.flags.push("salts");
    item.uses -= 1;
  } else if (id === "brandy") {
    const before = p.sanity;
    heal(p, 0, 2);
    p.flags.push("brandy-1");
    item.uses -= 1;
    const gained = p.sanity - before;
    log(g, `${p.name} uses ${ITEMS.find((i) => i.id === id)?.name ?? id}. ${gained > 0 ? `+${gained} Sanity (now ${p.sanity}/${p.maxSanity}). ` : "Sanity is already full. "}Your next test is at −1.`);
    if (item.uses <= 0) p.items.splice(index, 1);
    return g;
  } else if (id === "chalk") {
    g.sites[p.site]!.ward = true;
    markWardFlag(p);
    p.flags.push("chalk-warding");
    noteWardPlaced(g, p);
    p.flags = p.flags.filter((f) => f !== "chalk-warding");
    item.uses -= 1;
  } else if (id === "holy") {
    p.flags.push("holy");
    item.uses -= 1;
  } else return g0;
  if (item.uses <= 0) p.items.splice(index, 1);
  const name = ITEMS.find((i) => i.id === id)?.name ?? id;
  const note =
    id === "laudanum" || id === "opium"
      ? `−1 Sanity (now ${p.sanity}/${p.maxSanity}). The dose steadies the will.`
      : id === "chalk"
          ? `${siteOf(p.site).name} is warded.`
          : id === "holy"
            ? "Holy water is ready for a ward."
            : "Smelling Salts are ready.";
  if ((id === "laudanum" || id === "opium") && p.flags.includes(`syn-laud-relic:act${g.act}`) && id === "laudanum") {
    log(g, `${p.name} uses ${name}. The dose steadies the will.`);
    return g;
  }
  log(g, `${p.name} uses ${name}. ${note}`);
  return g;
}

export function ritualQuote(g: Game, kind: "ward" | "cleanse" | "great"): { hours: number; reagent: number } {
  const p = P(g);
  const s = siteOf(p.site);
  const hours = kind === "ward" ? 1 : 3;
  if (kind === "great") return { hours, reagent: 3 };
  let reagent = kind === "ward" ? 1 : 2;
  if (s.type === "sacred" && g.sites[p.site]?.state !== "corrupted") reagent -= 1;
  if (has(p, "ritual_reagent") || p.companion?.id === "septimus" || p.perks.includes("C6")) reagent -= 1;
  return { hours, reagent: Math.max(1, reagent) };
}

export function performRitual(g0: Game, kind: "ward" | "cleanse" | "great"): Game {
  const g = clone(g0);
  const p = P(g);
  const quote = ritualQuote(g, kind);
  if (p.hours < paidHours(g, quote.hours, p) || p.reagents < quote.reagent) return g0;
  if (p.traits.includes("sm-superstitious")) hurt(g, p, 0, 1);
  if (kind === "great" && p.evidence.A < 1) return g0;
  if (kind === "great" && !["infested", "corrupted"].includes(g.sites[p.site]?.state ?? "")) return g0;
  const st = g.sites[p.site]?.state ?? "normal";
  if (kind === "cleanse" && (st === "normal" || st === "sanctified")) return g0;
  if (kind === "cleanse" && g.flags.includes(`cleansed:${p.site}:${g.day}`)) return g0;
  if (vtId(g) === "H3-oil" && !p.flags.includes("vt-oil-rite")) {
    p.flags.push("vt-oil-rite");
    gainEv(g, p, "A", 1);
  }
  if (kind === "ward") {
    const paid = takeHours(g, p, quote.hours);
    p.reagents -= quote.reagent;
    noteReagentSpent(g, p);
    badBatch(g, p);
    log(g, `${p.name} spends ${paid} hour on the Ward. Hours left ${p.hours}.`);
    if (strong(p, "s_reagent_heal")) heal(p, 1, 0, g.day);
    g.sites[p.site]!.ward = true;
    markWardFlag(p);
    noteWardPlaced(g, p);
    if (has(p, "ward_sanity")) heal(p, 0, 1);
    const pr = g.pressures.find((x) => x.id === "P6" && x.site === p.site);
    if (pr) resolvePressure(g, p, pr.uid, true);
    journal(g, p, "I salt the threshold.");
    const word = quote.reagent === 1 ? "Reagent" : "Reagents";
    log(g, `Spent ${quote.reagent} ${word} on the Ward.`);
    g.modal = null;
    return endAction(g);
  }
  const great = kind === "great";
  const word = quote.reagent === 1 ? "Reagent" : "Reagents";
  g.modal = {
    kind: "roll",
    title: great ? "Great Cleansing" : "Cleanse",
    flavor: great ? "Make a wound into a sanctuary." : "Push the site back one step.",
    approaches: great
      ? [apx("A", "Speak the rite", "WIL", "occult", 3)]
      : [apx("A", "Speak the rite", "WIL", "occult", 0), apx("B", "Lean on lore", "LOR", "occult", 0)],
    ctx: { type: "ritual", ritual: great ? "great" : "cleanse" },
    toll: {
      hours: quote.hours,
      reagents: quote.reagent,
      ...(great ? { arcane: 1 } : {}),
      log: great ? "Spent 3 Reagents and 1 Arcane on the Great Cleansing." : `Spent ${quote.reagent} ${word} on the Cleanse.`,
    },
  };
  return g;
}

export function hire(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  const c = COMP_BY_ID[id];
  let hireCost = c ? c.hire + (p.traits.includes("ag-cold") ? 1 : 0) : 0;
  if (c && p.traits.includes("nv-salon-reader") && siteOf(p.site).type === "institution") hireCost = Math.max(1, hireCost - 1);
  if (c && p.traits.includes("sr-patronage")) hireCost = Math.max(1, hireCost - 1);
  if (c && p.traits.includes("ar-snub")) hireCost += 1;
  if (c && p.flags.includes("art-aristocrat-credit")) hireCost = Math.max(0, hireCost - 1);
  if (!c || p.hours < 1 || p.shillings < hireCost) return g0;
  if (p.companion) return g0;
  const s = siteOf(p.site);
  const ok = c.home === p.site || (isLondon(s.area) && (s.type === "society" || s.type === "rookery" || s.type === "port"));
  if (!ok) return g0;
  spendHours(g, p, 1);
  loseMoney(p, hireCost);
  if (p.flags.includes("art-aristocrat-credit")) p.flags = p.flags.filter((f) => f !== "art-aristocrat-credit");
  if (p.traits.includes("ag-cold")) log(g, "Too Long on the Watch: hiring costs 1s more.");
  const role = PROF_BY_ID[p.professionId]?.role;
  const bond = has(p, "seduction_bond") || role === c.role ? 1 : 0;
  p.companion = { id, bond, emotion: "calm" };
  noteTerm(g, p, "bond");
  g.rows.companions = g.rows.companions.filter((x) => x !== id);
  log(g, `${p.name} hires ${c.name}. −1 hour, −${c.hire}s. Hours left ${p.hours}. Purse ${p.shillings}s.`);
  journal(g, p, `${c.name} walks with me now.`);
  g.modal = null;
  return endAction(g);
}
export function dismissCompanion(g0: Game): Game {
  const g = clone(g0);
  const p = P(g);
  if (!p.companion) return g0;
  const deck = (g.decks.companions ??= []);
  const name = COMP_BY_ID[p.companion.id]?.name ?? "them";
  deck.push(p.companion.id);
  p.companion = null;
  g.notice = `${name} leaves. You sent them away.`;
  journal(g, p, `I send ${name} away.`);
  refreshOpenNight(g);
  return g;
}

export function dismissNotice(g0: Game): Game {
  const g = clone(g0);
  g.notice = null;
  return g;
}

export function buyHolding(g0: Game, id: string): Game {
  return vpCall(g0, () => buyHoldingNow(g0, id));
}
function buyHoldingNow(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  const h = HOLDINGS.find((x) => x.id === id);
  if (!h || p.hours < 1 || p.holdings.length >= 3 || p.shillings < h.cost) return g0;
  const s = siteOf(p.site);
  if (h.site !== "*" && h.site !== p.site) return g0;
  if (h.site === "*" && (isLondon(s.area) || !s.holding || !s.gateway)) return g0;
  if (!s.holding && h.site !== "*") return g0;
  if (g.holdingSites[p.site]) return g0;
  spendHours(g, p, 1);
  loseMoney(p, h.cost);
  p.holdings.push(h.id);
  g.holdingSites[p.site] = p.id;
  journal(g, p, `${h.name} is mine.`);
  g.modal = null;
  return endAction(g);
}

export function takeContract(g0: Game, index: number): Game {
  const g = clone(g0);
  const p = P(g);
  const s = siteOf(p.site);
  if (!(s.type === "society" || s.telegraph)) return g0;
  if (p.commissions.length >= 2 || p.hours < 1) return g0;
  const id = g.rows.commissions[index];
  if (!id) return g0;
  spendHours(g, p, 1);
  g.rows.commissions.splice(index, 1);
  if (g.commissionDeck.length) g.rows.commissions.push(g.commissionDeck.shift()!);
  p.commissions.push(id);
  markPacket(p, id);
  g.modal = null;
  return endAction(g);
}

export function deliver(g0: Game, id: string): Game {
  return vpCall(g0, () => deliverNow(g0, id));
}
function deliverNow(g0: Game, id: string): Game {
  const g = clone(g0);
  const p = P(g);
  if (!commissionReady(g, p, id) || p.hours < 1) return g0;
  const c = COMMISSION_BY_ID[id]!;
  const bill: Cost = id === "C1" ? { C: 2, A: 1 } : id === "C3" ? { C: 1 } : id === "C6" ? { A: 1 } : id === "C9" ? { C: 3 } : id === "C13" ? { C: 2 } : id === "C14" ? { F: 1 } : id === "C15" ? { A: 1 } : id === "C19" ? { F: 2 } : id === "C22" ? { T: 2, s: 3 } : {};
  if (!g.flags.includes("case-go") && breaksCasebook(p, bill)) {
    g.flags.push(`deliver-id:${id}`);
    g.modal = {
      kind: "fork",
      title: "Casebook",
      text: CASE_WARN,
      options: [
        { id: "case-deliver", label: "Spend it", detail: "The set breaks. −3 Deeds." },
        { id: "case-back", label: "Back out", detail: "Keep the set." },
      ],
    };
    return g;
  }
  g.flags = g.flags.filter((f) => f !== "case-go");
  spendHours(g, p, 1);
  if (id === "C1") {
    pay(g, p, { C: 2, A: 1 });
  } else if (id === "C3") pay(g, p, { C: 1 });
  else if (id === "C6") pay(g, p, { A: 1 });
  else if (id === "C9") pay(g, p, { C: 3 });
  else if (id === "C13") pay(g, p, { C: 2 });
  else if (id === "C14") pay(g, p, { F: 1 });
  else if (id === "C15") pay(g, p, { A: 1 });
  else if (id === "C19") pay(g, p, { F: 2 });
  else if (id === "C22") pay(g, p, { T: 2, s: 3 });
  else if (id === "C21") hurt(g, p, 0, 1);
  p.commissions = p.commissions.filter((x) => x !== id);
  const overseas = !isLondon(areaOf(p.site));
  g.flags = g.flags.filter((f) => !f.startsWith("reward-comm:"));
  if (vtId(g) === "H2-names" && (areaOf(p.site) === "mayfair" || areaOf(p.site) === "city")) addStanding(g, p, areaOf(p.site), 1);
  if (vtId(g) === "G1-beacon") addDeeds(g, p, 1, "The False Lighthouses");
  if (p.traits.includes("rp-scoop") && !p.flags.includes(`rp-scoop:${g.act}`)) {
    p.flags.push(`rp-scoop:${g.act}`);
    addDeeds(g, p, 1, "Exclusive Byline");
  }
  g.flags.push(`reward-comm:${id}`);
  g.modal = {
    kind: "fork",
    title: c.name,
    text: c.text,
    options: [
      { id: "reward-deeds", label: "Take the deeds", detail: g.season === "dissolution" ? (overseas ? "+7 Deeds (+1 Parliament Dissolution)" : "+5 Deeds (+1 Parliament Dissolution)") : overseas ? "+6 Deeds" : "+4 Deeds" },
      { id: "reward-favour", label: "Take their favour (+2 Standing, +2s)", detail: "+2 Standing here, clears 1 Infamy here, +2s" },
      { id: "reward-relic", label: "Claim the relic", detail: "1 Relic, +1 Deeds" },
    ],
  };
  return g;
}

function commissionReady(g: Game, p: Player, id: string) {
  const c = COMMISSION_BY_ID[id];
  if (!c || !c.deliver.includes(p.site) || !p.commissions.includes(id)) return false;
  if (id === "C1") return p.visited.includes("F5") && canPay(p, { C: 2, A: 1 });
  if (id === "C3") return p.visited.includes("P1") && canPay(p, { C: 1 });
  if (id === "C4") return p.londonBanished >= 2;
  if (id === "C6") return p.flags.includes("great-sacred") && canPay(p, { A: 1 });
  if (id === "C7") return p.portRegions.filter((r) => r !== "london").length >= 4;
  if (id === "C8") return p.necroT.length >= 2;
  if (id === "C9") return canPay(p, { C: 3 }) && p.chartRegions.length >= 2;
  if (id === "C12") return p.societyCities.length >= 2;
  if (id === "C13") return p.chartRegions.filter((r) => r !== "london").length >= 2 && canPay(p, { C: 2 });
  if (id === "C14") return p.evidence.F >= 1;
  if (id === "C15") return p.evidence.A >= 1;
  if (id === "C16") return p.flags.includes("docks-banish");
  if (id === "C17") return p.flags.filter((f) => f.startsWith("society-site:")).length >= 2;
  if (id === "C18") return p.flags.includes("c18-ward");
  if (id === "C19") return canPay(p, { F: 2 });
  if (id === "C20") return p.flags.includes("c20-packet");
  if (id === "C21") return p.flags.includes("c21-banish");
  if (id === "C22") return canPay(p, { T: 2, s: 3 });
  return false;
}

function waitingCard(m: Game["modal"] | Game["pending"]): boolean {
  if (!m || m.kind !== "roll") return false;
  const t = m.ctx.type;
  return t === "encounter" || t === "discovery" || t === "confront" || t === "horror";
}

function setAsideConfront(g: Game): boolean {
  const m = g.pending;
  return !!m && m.kind === "roll" && (m.ctx.type === "confront" || m.ctx.type === "horror");
}

export function parkEncounter(g0: Game): Game {
  const g = clone(g0);
  const m = g.modal;
  if (!waitingCard(m)) return g0;
  if (g.pending) return g0;
  g.pending = m;
  g.modal = null;
  g.notice = "Finish the encounter first.";
  return g;
}

export function resumeEncounter(g0: Game): Game {
  const g = clone(g0);
  const held = g.pending;
  if (!held || !waitingCard(held)) return g0;
  if (g.modal && !["help", "sheet", "journal", "case", "paper"].includes(g.modal.kind)) return g0;
  g.modal = held;
  g.pending = null;
  return g;
}

function encounterPending(g: Game) {
  return waitingCard(g.pending);
}

export function dismissChooser(g0: Game): Game {
  const g = clone(g0);
  const m = g.modal;
  if (!m) return g;
  if (m.kind === "choice") {
    let cut = Math.max(0, g.nightLog.length - 1);
    for (let i = g.nightLog.length - 1; i >= 0; i--) {
      if (g.nightLog[i]!.title === "Breach" || g.nightLog[i]!.title === "Ward") {
        cut = i;
        break;
      }
    }
    g.nightCut = cut;
    g.modal = { kind: "night" };
    return g;
  }
  if (m.kind === "fork") {
    if (m.options.some((o) => o.id === "case-spend" || o.id === "case-back" || o.id === "case-deliver")) return backOutSpend(g);
    const lodging = m.title === "Safe lodging" || m.options.some((o) => o.id === "lodge-health" || o.id === "lodge-sanity");
    if (lodging || m.title === "Night") return g0;
    if (m.options.some((o) => o.id === "c5-safe" || o.id === "reward-deeds" || o.id.startsWith("press:"))) return g0;
    g.modal = g.phase === "night" ? { kind: "night" } : null;
    return g;
  }
  if (m.kind === "opening") return keepCommission(g0, null);
  if (m.kind === "roll" && !m.view) {
    const locked = m.ctx.type === "encounter" || m.ctx.type === "confront" || m.ctx.type === "horror" || m.ctx.type === "discovery";
    if (locked) return g0;
    g.modal = null;
    return g;
  }
  return g0;
}

export function closeModal(g0: Game): Game {
  const g = clone(g0);
  if (!g.modal) return g;
  if (["roll", "night", "dawn", "final", "opening", "choice", "heir", "fork"].includes(g.modal.kind)) return g0;
  const kind = g.modal.kind;
  g.modal = null;
  if (kind === "market") {
    const paid = P(g).flags.includes("market-paid");
    P(g).flags = P(g).flags.filter((f) => f !== "market-paid");
    if (paid) return endAction(g);
    return g;
  }
  if (kind === "train") {
    const paid = P(g).flags.includes("train-paid");
    P(g).flags = P(g).flags.filter((f) => f !== "train-paid");
    if (paid) return endAction(g);
    return g;
  }
  return g;
}

export function decline(g0: Game): Game {
  const g = clone(g0);
  const p = P(g);
  const modal = g.modal;
  if (!modal || modal.kind !== "roll" || modal.ctx.type !== "encounter" || modal.view) return g0;
  if (p.used.decline) return g0;
  if (skillOf(p, "stealth") < 4) return g0;
  p.used.decline = true;
  journal(g, p, "I decline the meeting. The street allows it, once.");
  g.modal = null;
  g.pending = null;
  return endAction(g);
}

function downedInvestigator(g: Game): Player | undefined {
  return g.players.find((p) => p.alive && (p.health <= 0 || p.sanity <= 0));
}
function offerFinalStand(g: Game): boolean {
  const down = downedInvestigator(g);
  if (!down) return false;
  g.active = g.players.indexOf(down);
  g.modal = { kind: "final" };
  return true;
}
export interface InheritanceLedger {
  fallenName: string;
  fallenCalling: string;
  finalSite: string;
  finalSiteId: string;
  epitaph: string;
  purseText: string;
  deedsText: string;
  evidence: { T: number; F: number; A: number; C: number };
  evidenceTotal: number;
  companionName: string | null;
  heirloomId: string | null;
  heirloomName: string | null;
}

/** Deterministic always-valid successor picker: 2 distinct Callings, never the fallen Calling. */
export function successorCandidates(g: Game, dead: Player): [string, string] {
  const livingIds = new Set(g.players.filter((pl) => pl.alive && pl.id !== dead.id).map((pl) => pl.professionId));
  let pool = PROFESSIONS.filter((pr) => pr.id !== dead.professionId && !livingIds.has(pr.id)).map((pr) => pr.id);
  if (pool.length < 2) {
    pool = PROFESSIONS.filter((pr) => pr.id !== dead.professionId).map((pr) => pr.id);
  }
  const rolled = shuffle(g.seed || 1, pool);
  g.seed = rolled.seed;
  const a = rolled.arr[0] ?? PROFESSIONS.find((pr) => pr.id !== dead.professionId)?.id ?? "scholar";
  const b = rolled.arr.find((id) => id !== a) ?? PROFESSIONS.find((pr) => pr.id !== dead.professionId && pr.id !== a)?.id ?? "inspector";
  return [a, b];
}

export function inheritanceSummary(dead: Player): InheritanceLedger {
  const prof = PROF_BY_ID[dead.professionId];
  const siteName = SITE_BY_ID[dead.site]?.name ?? dead.site;
  const epitaph =
    dead.taint >= 10
      ? "Claimed by the London dark — the parish register marks the body unrecovered."
      : dead.sanity <= 0
      ? "Lost to the fog of the mind — committed behind Bethlem's iron doors before dawn."
      : "Broken in body — a brass tag at the dead-house and a sealed coat returned by cab.";
  const evidence = {
    T: Math.ceil((dead.evidence.T ?? 0) / 2),
    F: Math.ceil((dead.evidence.F ?? 0) / 2),
    A: Math.ceil((dead.evidence.A ?? 0) / 2),
    C: Math.ceil((dead.evidence.C ?? 0) / 2),
  };
  const evidenceTotal = evidence.T + evidence.F + evidence.A + evidence.C;
  const companionName = dead.companion ? (COMP_BY_ID[dead.companion.id]?.name ?? null) : null;
  const heirloomId =
    dead.relics.find((rid) => !relicDef(rid)?.whispering) ??
    dead.relics[0] ??
    null;
  const heirloomName = heirloomId ? (relicDef(heirloomId)?.name ?? null) : null;
  return {
    fallenName: dead.name,
    fallenCalling: prof?.name ?? dead.professionId,
    finalSite: siteName,
    finalSiteId: dead.site,
    epitaph,
    purseText: inheritedPurse(dead),
    deedsText: deedPhrase(dead.vp),
    evidence,
    evidenceTotal,
    companionName,
    heirloomId,
    heirloomName,
  };
}

export function debugTriggerInheritance(g0: Game): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  p.health = 0;
  p.alive = false;
  p.heir = true;
  return openSuccessor(g, p);
}

function openSuccessor(g: Game, dead: Player): Game {
  const [a, b] = successorCandidates(g, dead);
  g.flags = g.flags.filter((f) => !f.startsWith("heir-offer:"));
  g.flags.push(`heir-offer:${a}:${b}`);
  g.active = g.players.indexOf(dead);
  g.lastLead = { siteId: dead.site, fallenName: dead.name, consumed: false };
  g.modal = { kind: "heir", options: [a, b] };
  return g;
}
function readyTelegram(g: Game): Game {
  if (!g.flags.includes("telegram-ready")) g.flags.push("telegram-ready");
  g.modal = { kind: "night" };
  return g;
}

export function finalStand(g0: Game, choice: string): Game {
  return vpCall(g0, () => finalStandNow(g0, choice));
}
function finalStandNow(g0: Game, choice: string): Game {
  const g = clone(g0);
  const p = P(g);
  const parts: { n: number; line: string }[] = [];
  if (choice === "truth") {
    gainEv(g, p, "T", 1);
    parts.push({ n: 2, line: "+2 Deeds: Speak a truth, while there is still a voice to speak it." });
  } else if (choice === "horror" && g.sites[p.site]?.manifestation) {
    const man = manifest(g);
    const trophy = man?.trophy ?? 2;
    g.sites[p.site]!.manifestation = null;
    if (isLondon(areaOf(p.site))) p.londonBanished += 1;
    if (areaOf(p.site) === "docks" && !p.flags.includes("docks-banish")) p.flags.push("docks-banish");
    markMayfairBanish(p);
    parts.push({ n: trophy, line: `+${trophy} Deeds: ${man?.name ?? "The horror"} is banished with the last of the strength.` });
  } else if (choice === "thread") {
    const prof = PROF_BY_ID[p.professionId]!;
    const stage = prof.personal.stages[p.personalStage];
    if (stage && p.personalStage === 2) {
      p.personalVp += stage.vp;
      p.personalStage += 1;
      p.revealed = true;
    }
  }
  parts.push({ n: -5, line: "−5 Deeds: the final stand" });
  grantDeeds(g, p, parts);
  addTerror(g, 1, `${p.name} is lost.`);
  markSiteScar(g, p.site, "scarred");
  journal(g, p, p.health <= 0 ? "The body finishes its argument." : "The mind leaves the room and does not come back.");
  if (g.terror >= 15 || g.flags.some((f) => f.startsWith("doom:"))) {
    p.alive = false;
    p.passed = true;
    const ended = doomNow(g);
    if (ended) return ended;
  }
  if (p.companion && p.companion.bond < 3) {
    const name = COMP_BY_ID[p.companion.id]?.name ?? "The companion";
    journal(g, p, `${name} does not stay for what comes next.`);
    g.notice = `${name} leaves. ${p.name} is lost, and they will not stay.`;
    p.companion = null;
  } else if (p.companion) p.companion.bond = 1;
  p.alive = false;
  p.heir = true;
  p.passed = true;
  if (g.result) return g;
  const fallen = checkFallenLine(g);
  if (fallen) return fallen;
  if (g.phase === "night") {
    if (offerFinalStand(g)) return g;
    if (!g.nightQ.length) return readyTelegram(g);
    g.modal = { kind: "night" };
    return advanceNight(g);
  }
  return openSuccessor(g, p);
}

export function chooseHeir(g0: Game, profId: string): Game {
  const g = clone(g0);
  const dead = g.players.find((p) => p.heir && !p.alive);
  if (!dead) return g0;
  g.flags.push("heir");
  g.createIndex = g.players.indexOf(dead);
  const d = blankDraft(g);
  d.professionId = profId;
  d.name = PROF_BY_ID[profId]?.sample ?? "Successor";
  d.xp = professionXp(PROF_BY_ID[profId]!);
  applyCallingSheet(d, profId);
  d.step = "name";
  g.draft = d;
  g.screen = "create";
  g.modal = null;
  return g;
}

function finishHeir(g: Game, d: Draft): Game {
  const dead = g.players[g.createIndex];
  if (!dead) return g;
  const neu = makePlayer(g, d, g.createIndex);
  neu.vp = Math.max(0, dead.vp);
  neu.personalVp = 0;
  neu.shillings = dead.shillings;
  neu.banked = dead.banked;
  neu.loan = dead.loan;
  neu.loanDue = dead.loanDue;
  neu.floated = dead.floated;
  neu.loanVault = dead.loanVault;
  const ledger = inheritanceSummary(dead);
  neu.relics = ledger.heirloomId ? [...new Set([...(neu.relics ?? []), ledger.heirloomId])] : [...(neu.relics ?? [])];
  neu.holdings = dead.holdings;
  neu.contacts = dead.contacts;
  neu.perks = dead.perks;
  neu.londonBanished = dead.londonBanished;
  neu.evidence = {
    T: (neu.evidence.T ?? 0) + ledger.evidence.T,
    F: (neu.evidence.F ?? 0) + ledger.evidence.F,
    A: (neu.evidence.A ?? 0) + ledger.evidence.A,
    C: (neu.evidence.C ?? 0) + ledger.evidence.C,
  };
  neu.companion = dead.companion;
  neu.visited = [neu.site, ...dead.visited.filter((s) => s !== neu.site)];
  neu.portRegions = dead.portRegions;
  neu.chartRegions = dead.chartRegions;
  for (const flag of ["deed-tier:1", "deed-tier:2", "deed-tier:3", `deed-called:act${g.act}`, `deed-act-bonus:${g.act}`]) {
    if (dead.flags.includes(flag) && !neu.flags.includes(flag)) neu.flags.push(flag);
  }
  g.players[g.createIndex] = neu;
  g.flags = g.flags.filter((f) => f !== "heir" && !f.startsWith("heir-offer:"));
  g.screen = "play";
  g.draft = null;
  const exposed = new RegExp(`${dead.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} is exposed\\. The night takes a tax \\([^)]*\\)\\.?\\s*`, "g");
  g.log = g.log
    .map((l) => ({ ...l, text: l.text.replace(exposed, "") }))
    .filter((l) => l.text.trim().length > 0);
  g.nightLog = g.nightLog.map((l) => ({ ...l, text: l.text.replace(exposed, "").trim() }));
  journal(g, neu, `I take up what ${dead.name} could not finish. The purse comes with me (${neu.shillings}s${neu.banked ? `, and ${neu.banked}s in the vault` : ""}). The deeds come with me (${neu.vp}).`);
  log(g, `Inheritance Telegram answered: ${neu.name} takes up ${dead.name}'s coat with ${ledger.purseText}.`);
  knownToPeelers(g, neu);
  const nextDead = successorOwed(g);
  if (nextDead) return openSuccessor(g, nextDead);
  if (g.phase === "night") {
    if (g.terror >= 15 || g.flags.some((f) => f.startsWith("doom:"))) {
      const ended = doomNow(g);
      if (ended) return ended;
    }
    g.nightCut = g.nightLog.length;
    if (!g.nightQ.length) {
      g.modal = null;
      return finishNight(g);
    }
    g.modal = { kind: "night" };
    return advanceNight(g);
  }
  g.modal = null;
  return g;
}

export function reveal(g0: Game): Game {
  const g = clone(g0);
  const p = P(g);
  if (p.revealed || g.phase !== "day") return g0;
  p.revealed = true;
  const before = p.sanity;
  hurt(g, p, 0, 1);
  journal(g, p, `I open the sealed letter. −${before - p.sanity} Sanity. Now ${p.sanity}/${p.maxSanity}. I should have waited.`);
  return g;
}

function deedPressureOrCommission(g: Game, p: Player, ctx: RollCtx): boolean {
  if (ctx.type === "pressure") return true;
  const modal = g.modal;
  return ctx.type === "encounter" && modal?.kind === "roll" && Boolean(modal.cardId && p.commissions.includes(modal.cardId));
}

function deedPressureBonus(g: Game, p: Player, ctx: RollCtx): boolean {
  return p.flags.includes("deed-tier:1") && !p.flags.includes(`deed-act-bonus:${g.act}`) && deedPressureOrCommission(g, p, ctx);
}

export interface DeedThresholdSet {
  personal: readonly [10, 20, 30];
  survivalTable: number;
  trueVictoryTable: number;
  scale: number;
}

export function deedThresholds(seatCount: number): DeedThresholdSet {
  const n = Math.max(1, Math.min(4, Math.floor(seatCount || 1)));
  const scale = n === 1 ? 1.0 : n === 2 ? 1.65 : n === 3 ? 2.25 : 2.8;
  return {
    personal: [10, 20, 30] as const,
    survivalTable: Math.round(20 * scale),
    trueVictoryTable: Math.round(30 * scale),
    scale,
  };
}

export function tableDeeds(g: Game): number {
  return g.players.reduce((sum, pl) => {
    if (!pl.alive && !pl.heir) return sum;
    return sum + Math.max(0, pl.vp);
  }, 0);
}

export function unlockedDeedTiers(p: Pick<Player, "flags">): [boolean, boolean, boolean] {
  return [
    p.flags.includes("deed-tier:1"),
    p.flags.includes("deed-tier:2"),
    p.flags.includes("deed-tier:3"),
  ];
}

export function hasLondonWoken(g: Game): boolean {
  return g.players.some((pl) => pl.alive && pl.flags.includes("deed-tier:3"));
}

export const DEED_MILESTONES = [
  {
    tier: 1 as const,
    threshold: 10,
    flag: "deed-tier:1",
    beatFlag: "deed-beat:1",
    name: "Whispers in the Vestry",
    perk: "+1 Hour today · +1 on your first Pressure or Commission test each Act",
    chronicle:
      "An unnamed correspondent's notes reached Scotland Yard before dawn; the inspector on duty did not throw them in the fire.",
  },
  {
    tier: 2 as const,
    threshold: 20,
    flag: "deed-tier:2",
    beatFlag: "deed-beat:2",
    name: "The City Takes Notice",
    perk: "Terror −1 & +2s now · District Market goods −1s (min 1s) all run",
    chronicle:
      "Watchmen along the Thames have begun carrying chalk in their pockets without asking why.",
  },
  {
    tier: 3 as const,
    threshold: 30,
    flag: "deed-tier:3",
    beatFlag: "deed-beat:3",
    name: "London Wakes",
    perk: "Terror −1 now · +1 on all Stage 4 Reckoning tests · Defiant Dawn & Night tone",
    chronicle:
      "Lights burned all night in Whitehall, St Paul's, and the Observatory — the city is no longer leaving the watch to one pair of eyes.",
  },
] as const;

export function syncDeedMilestones(
  g: Game,
  opts?: { quietLegacy?: boolean; dawnLines?: string[] },
): void {
  const quiet = Boolean(opts?.quietLegacy);
  for (const pl of g.players) {
    if (!pl.alive) continue;
    for (const m of DEED_MILESTONES) {
      if (pl.vp < m.threshold || pl.flags.includes(m.flag)) continue;
      pl.flags.push(m.flag);
      if (quiet) {
        if (!g.flags.includes(m.beatFlag)) g.flags.push(m.beatFlag);
        continue;
      }
      if (m.tier === 1) {
        pl.hours += 1;
      } else if (m.tier === 2) {
        g.terror = Math.max(0, g.terror - 1);
        pl.shillings += 2;
      } else if (m.tier === 3) {
        g.terror = Math.max(0, g.terror - 1);
      }
      if (!g.flags.includes(m.beatFlag)) {
        g.flags.push(m.beatFlag);
        if (opts?.dawnLines) {
          opts.dawnLines.push(`FRONT PAGE — ${m.chronicle}`);
        } else if (g.dawnPaper && g.dawnPaper.day === g.day) {
          g.dawnPaper.lines.push(`FRONT PAGE — ${m.chronicle}`);
        }
      }
      const msg = `Milestone reached — ${m.name} (${m.threshold} Deeds): ${m.perk}.`;
      if (!g.log.some((entry) => entry.text.includes(msg))) log(g, `${pl.name}: ${msg}`);
      journal(g, pl, msg);
      pendingMilestoneNotices.push(msg);
    }
  }
  if (!vpStack.length) flushMilestoneNotices(g);
}

export type CallDeedMode = "terror" | "hours" | "roll";

export function canCallDeed(g: Game, p = P(g)): { ok: boolean; reason?: string } {
  if (!p || !p.alive) return { ok: false, reason: "Investigator is not active." };
  if (g.phase === "over" || g.result) return { ok: false, reason: "The run has ended." };
  if (p.flags.includes(`deed-called:act${g.act}`)) return { ok: false, reason: `Already called in a Deed during Act ${g.act}.` };
  if (p.vp < 3) return { ok: false, reason: `Needs 3 Deeds (you have ${p.vp}).` };
  return { ok: true };
}

export function callDeed(g0: Game, mode: CallDeedMode): Game {
  const g = clone(g0);
  const p = P(g);
  if (!canCallDeed(g, p).ok) return g0;
  if (mode === "terror") {
    if (g.phase !== "day" || g.terror <= 0) return g0;
  } else if (mode === "hours") {
    if (g.phase !== "day") return g0;
  } else if (mode === "roll") {
    const m = g.modal;
    if (!m || m.kind !== "roll" || !m.view || m.view.settled || (m.view.outcome !== "complicated" && m.view.outcome !== "failure")) return g0;
  } else {
    return g0;
  }
  p.vp = Math.max(0, p.vp - 3);
  p.flags.push(`deed-called:act${g.act}`);
  if (mode === "terror") {
    const before = g.terror;
    g.terror = Math.max(0, g.terror - 1);
    const line = `Called in a Deed (−3 Deeds): Terror ${before} → ${g.terror}. Unlocked milestones remain active.`;
    log(g, line);
    journal(g, p, line);
    g.notice = line;
    return g;
  }
  if (mode === "hours") {
    p.hours += 2;
    const line = `Called in a Deed (−3 Deeds): +2 Hours (now ${p.hours}h). Unlocked milestones remain active.`;
    log(g, line);
    journal(g, p, line);
    g.notice = line;
    return g;
  }
  const modal = g.modal;
  if (!modal || modal.kind !== "roll" || !modal.view) return g0;
  if (modal.view.outcome === "complicated") {
    modal.view.outcome = "full";
    modal.view.notes = [...modal.view.notes, "Called in a Deed (−3 Deeds): Complicated elevated to Full Success. Unlocked milestones remain active."];
    if (modal.view.formula) modal.view.formula = modal.view.formula.replace(/Complicated Success/g, "Full Success").replace(/Complicated/g, "Full Success");
    modal.view.prose = "The complicated success is called in as a full success.";
    log(g, `${p.name}: Called in a Deed (−3 Deeds): Complicated elevated to Full Success. Unlocked milestones remain active.`);
    journal(g, p, "Called in a Deed (−3 Deeds): Complicated elevated to Full Success. Unlocked milestones remain active.");
    return g;
  }
  const picked = modal.picked ?? modal.view.approachId;
  const stance = modal.stance ?? "hold";
  p.flags.push("rerolling");
  modal.view = undefined;
  modal.picked = undefined;
  const next = cast(g, picked, false, stance);
  if (next.modal?.kind === "roll" && next.modal.view) {
    next.modal.view.notes = [...(next.modal.view.notes ?? []), "Called in a Deed (−3 Deeds): Fail rerolled. Unlocked milestones remain active."];
  }
  log(next, `${p.name}: Called in a Deed (−3 Deeds): Fail rerolled. Unlocked milestones remain active.`);
  journal(next, P(next), "Called in a Deed (−3 Deeds): Fail rerolled. Unlocked milestones remain active.");
  return next;
}

export function isForcedReckoningNight(g: Game): boolean {
  return g.flags.includes(`forced-reckoning-day:${g.day}`);
}

export function checkForcedReckoningDawn(g: Game, dawnLines: string[]): void {
  if (g.day >= 9 || g.flags.includes("forced-reckoning")) return;
  const lockedCount = LONDON_DISTRICTS.filter((a) => isDistrictLockedDown(g, a)).length;
  const bothCalamities =
    g.imperatives.length > 0 &&
    g.imperatives.every((imp) => g.flags.includes(`calamity-hit:${imp.id}`));
  if (lockedCount < 3 && !bothCalamities) return;
  g.flags.push("forced-reckoning");
  g.flags.push(`forced-reckoning-day:${g.day}`);
  const line =
    lockedCount >= 3
      ? "FINAL RECKONING — Three quarters of London stand in Lockdown. Tonight is the last night to close the Case."
      : "FINAL RECKONING — Both dooms have struck Calamity. Tonight is the last night to close the Case.";
  dawnLines.unshift(line);
  log(g, line);
}

const ENDING_META: Record<
  EndTierId,
  {
    defeat: boolean;
    kicker: string;
    title: string;
    plateId: "ending-triumph" | "ending-pyrrhic" | "ending-breach" | "ending-fallen";
    prose: string;
    tagline: string;
  }
> = {
  "lantern-held": {
    defeat: false,
    kicker: "TRUE VICTORY",
    title: "The Lantern Held",
    plateId: "ending-triumph",
    prose:
      "Both dooms are answered, the record is sealed, and dawn breaks clean over St Paul's. London remembers who kept the watch.",
    tagline: "London rallied in time; the veil holds.",
  },
  "fog-remembers": {
    defeat: false,
    kicker: "HARD-WON VICTORY",
    title: "The Fog Remembers",
    plateId: "ending-pyrrhic",
    prose:
      "The case is closed and the veil holds, though the city paid dearly for the night's work. Some doors stay latched only by habit.",
    tagline: "The case is closed, but London paid dearly for it.",
  },
  "quiet-survival": {
    defeat: false,
    kicker: "PYRRHIC SURVIVAL",
    title: "A Quiet Survival",
    plateId: "ending-pyrrhic",
    prose:
      "You lived to see the morning, and your deeds kept the worst at bay — yet the case remains unclosed, and London pays the bill in silence.",
    tagline: "You lived to see the morning, but the case remains unclosed.",
  },
  "london-goes-dark": {
    defeat: true,
    kicker: "THE STARS ARE RIGHT",
    title: "London Goes Dark",
    plateId: "ending-breach",
    prose:
      "Terror reached 15. Every gaslamp from Whitechapel to Westminster gutters out at once, and the fog comes indoors.",
    tagline: "Terror reached its height, and the fog came indoors.",
  },
  "lamp-passes": {
    defeat: true,
    kicker: "THE LINE ENDS",
    title: "The Lamp Passes to No One",
    plateId: "ending-fallen",
    prose:
      "The coat hangs cold over the chair, the pocket watch has stopped, and no hand reaches for the brass lantern.",
    tagline: "No hand reached for the brass lantern.",
  },
  "unproven-case": {
    defeat: true,
    kicker: "RECKONING UNANSWERED",
    title: "The Unproven Case",
    plateId: "ending-breach",
    prose:
      "The final nightfall closed before the case could be proved. With too few deeds to rally the city, the dark claims the streets unopposed.",
    tagline: "Nightfall came before the case could be proved.",
  },
};

export const ENDING_TAGLINES: Record<EndTierId, string> = {
  "lantern-held": ENDING_META["lantern-held"].tagline,
  "fog-remembers": ENDING_META["fog-remembers"].tagline,
  "quiet-survival": ENDING_META["quiet-survival"].tagline,
  "london-goes-dark": ENDING_META["london-goes-dark"].tagline,
  "lamp-passes": ENDING_META["lamp-passes"].tagline,
  "unproven-case": ENDING_META["unproven-case"].tagline,
};

function crownChronicler(
  g: Game,
  scores: { playerId: string; total: number }[],
): string | undefined {
  if (g.playerCount < 2 || !scores.length) return undefined;
  const totalStanding = (pid: string) =>
    LONDON_DISTRICTS.reduce((sum, area) => sum + (g.standing[area]?.[pid] ?? 0), 0);
  const ranked = scores
    .map((s, idx) => {
      const pl = g.players.find((x) => x.id === s.playerId);
      return {
        playerId: s.playerId,
        total: s.total,
        taint: pl?.taint ?? 99,
        standing: totalStanding(s.playerId),
        idx,
      };
    })
    .sort(
      (a, b) =>
        b.total - a.total ||
        a.taint - b.taint ||
        b.standing - a.standing ||
        a.idx - b.idx,
    );
  return ranked[0]?.playerId;
}

export function resolveEndingTier(
  g: Game,
  trigger: "case-closed" | "reckoning" | "terror" | "fallen",
): EndTierId {
  if (trigger === "terror") return "london-goes-dark";
  if (trigger === "fallen") return "lamp-passes";
  const td = tableDeeds(g);
  const { survivalTable, trueVictoryTable } = deedThresholds(g.playerCount);
  if (trigger === "case-closed") {
    return td >= trueVictoryTable && g.terror < 12 ? "lantern-held" : "fog-remembers";
  }
  return td >= survivalTable ? "quiet-survival" : "unproven-case";
}

export function finishWithTier(g: Game, tier: EndTierId, extraReason?: string): Game {
  if (g.result) return g;
  const meta = ENDING_META[tier];
  const defeat = meta.defeat;
  const scores = g.players.map((p) => {
    const rows = scorePlayer(g, p, defeat, true);
    const total = rows.reduce((n, r) => n + r.vp, 0);
    return { playerId: p.id, rows, total, rank: rankOf(total, defeat, g.playerCount === 1) };
  });
  const tail = epilogueTail(g, defeat);
  const reasonParts = [meta.prose, extraReason, tail].filter((x): x is string => Boolean(x && x.trim()));
  const endFlag = `end-tier:${tier}`;
  if (!g.flags.includes(endFlag)) g.flags.push(endFlag);
  g.result = {
    defeat,
    veil: !defeat && g.imperatives.length > 0 && g.imperatives.every((i) => i.stage >= 4),
    reason: reasonParts.join(" "),
    scores,
    tier,
    title: meta.title,
    kicker: meta.kicker,
    plateId: meta.plateId,
    tagline: meta.tagline,
    crownPlayerId: defeat ? undefined : crownChronicler(g, scores),
  };
  g.phase = "over";
  g.screen = "epilogue";
  g.modal = null;
  return g;
}

export function checkFallenLine(g: Game): Game | null {
  if (g.players.length > 0 && g.players.every((pl) => !pl.alive) && !successorOwed(g)) {
    return finishWithTier(g, "lamp-passes", "Every lamp in the line has gone out. No successor stepped forward to take up the coat.");
  }
  return null;
}

export function endingForecast(g: Game): string {
  const td = tableDeeds(g);
  const { survivalTable, trueVictoryTable } = deedThresholds(g.playerCount);
  const caseClosed = g.imperatives.every((i) => i.stage >= 4);
  void caseClosed;
  if (g.terror >= 12) {
    return `Forecast: Terror is ${g.terror}/15 — closing the case brings The Fog Remembers; drop Terror below 12 and hold ${trueVictoryTable}+ Deeds for The Lantern Held.`;
  }
  if (td >= trueVictoryTable) {
    return `Forecast: At ${td}/${trueVictoryTable} Deeds (Terror ${g.terror}/15), closing the case secures The Lantern Held (True Victory).`;
  }
  if (td >= survivalTable) {
    const need = trueVictoryTable - td;
    return `Forecast: At ${td}/${trueVictoryTable} Deeds, closing the case brings The Fog Remembers (${need} more Deed${need === 1 ? "" : "s"} secures The Lantern Held); surviving to Nightfall brings A Quiet Survival.`;
  }
  const needSurv = survivalTable - td;
  return `Forecast: At ${td}/${survivalTable} Deeds, Nightfall without closing the case brings The Unproven Case — earn ${needSurv} more Deed${needSurv === 1 ? "" : "s"} or close the case.`;
}

export function debugAddDeeds(g0: Game, n: number): Game {
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  p.vp += Math.floor(n);
  syncDeedMilestones(g);
  return g;
}

export function debugSetTerror(g0: Game, n: number): Game {
  const g = clone(g0);
  g.terror = clamp(Math.floor(n), 0, 15);
  g.shownTerror = g.terror;
  return g;
}

export function debugPreviewEnding(g0: Game, plate: "triumph" | "pyrrhic" | "breach" | "fallen" | "fog" | "unproven"): Game {
  const g = clone(g0);
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  const tier: EndTierId =
    plate === "triumph"
      ? "lantern-held"
      : plate === "pyrrhic"
        ? "quiet-survival"
        : plate === "breach"
          ? "london-goes-dark"
          : plate === "fallen"
            ? "lamp-passes"
            : plate === "fog"
              ? "fog-remembers"
              : "unproven-case";
  return finishWithTier(g, tier);
}

function finish(g: Game, defeat: boolean, reason: string): Game {
  if (defeat) return finishWithTier(g, "london-goes-dark", reason);
  if (g.imperatives.every((i) => i.stage >= 4)) return finishWithTier(g, resolveEndingTier(g, "case-closed"), reason);
  return finishWithTier(g, resolveEndingTier(g, "reckoning"), reason);
}

function forcedScore(g: Game, id: string) {
  const hit = g.flags.find((f) => f.startsWith(`debug-score:${id}:`));
  if (!hit) return null;
  const n = Number(hit.slice(`debug-score:${id}:`.length));
  return Number.isFinite(n) ? n : null;
}
function scorePlayer(g: Game, p: Player, defeat: boolean, final = false) {
  const forced = forcedScore(g, p.id);
  if (forced != null) {
    const rows: { label: string; vp: number }[] = [];
    const add = (label: string, vp: number) => {
      if (vp) rows.push({ label, vp });
    };
    add("Deeds already counted", p.vp);
    const inf = Object.values(g.infamy).reduce((n, box) => n + (box[p.id] ?? 0), 0);
    add("Infamy costs −" + inf + " Deeds", -inf);
    const doomsAnswered = g.imperatives.length > 0 && g.imperatives.every((i) => i.stage >= 4);
    if (doomsAnswered || (final && !defeat && g.terror < 15)) add("The veil holds", g.playerCount === 1 ? 5 : 3);
    return rows;
  }
  const rows: { label: string; vp: number }[] = [];
  const add = (label: string, vp: number) => {
    if (vp) rows.push({ label, vp });
  };
  add("Deeds already counted", p.vp);
  add("Personal imperative", p.personalVp);
  if (!defeat && g.playerCount === 1) {
    const seals = g.imperatives.reduce((n, i) => n + (i.seals[p.id] ?? 0), 0);
    add("Seals", Math.min(8, seals));
  } else {
    for (const imp of g.imperatives) {
      if (imp.stage < 4) continue;
      const list = Object.entries(imp.seals).sort((a, b) => b[1] - a[1]);
      if (list[0]?.[0] === p.id) add(`Seals — ${IMP_BY_ID[imp.id]?.name}`, list.filter((x) => x[1] === list[0]![1]).length > 1 ? 2 : 5);
      else if (list[1]?.[0] === p.id) add(`Seals, second`, 2);
    }
  }
  const sets = Math.min(p.evidence.T, p.evidence.F, p.evidence.A, p.evidence.C + (p.relics.includes("quipu") ? 1 : 0));
  add("Casebooks", sets * 3);
  const regions = new Set(p.relics.map((id) => RELICS.find((r) => r.id === id)?.region).filter(Boolean));
  const cabinet = [0, 1, 3, 6, 10, 15, 20][Math.min(6, regions.size)] ?? 0;
  add("Cabinet of curiosities", cabinet);
  const hold = p.holdings.filter((id) => {
    const h = HOLDINGS.find((x) => x.id === id);
    if (!h || h.site === "*") return true;
    return g.sites[h.site]?.state !== "corrupted";
  }).length;
  add("Holdings", hold * 2);
  if ((p.companion?.bond ?? 0) === 3) add("A lifelong bond", 3);
  else if ((p.companion?.bond ?? 0) === 2) add("A friend", 1);
  add("Contacts", p.contacts);
  add("Shillings", Math.floor((p.shillings + p.banked) / 5));
  if (final && p.loan) {
    const due = (p.loanDue ?? 0) > 0 ? (p.loanDue as number) : 4;
    add(due === 6 ? "Unpaid loan −6" : "Unpaid loan −4", -due);
  }
  const sum = p.health + p.sanity;
  if (p.alive && sum >= 20) add("Survivor", 3);
  else if (p.alive && sum >= 12) add("Still standing", 1);
  add("Taint", -p.taint);
  const inf = Object.values(g.infamy).reduce((n, box) => n + (box[p.id] ?? 0), 0);
  add("Infamy costs −" + inf + " Deeds", -inf);
  add("Unfinished commissions", -2 * p.commissions.length);
  const doomsAnswered = g.imperatives.length > 0 && g.imperatives.every((i) => i.stage >= 4);
  if (doomsAnswered || (final && !defeat && g.terror < 15)) add("The veil holds", g.playerCount === 1 ? 5 : 3);
  return rows;
}
export function loanPending(p: { loan: number; loanDue?: number }) {
  if (!p.loan) return "";
  const due = (p.loanDue ?? 0) > 0 ? (p.loanDue as number) : 4;
  return `Loan owed ${p.loan}s · −${due} Deeds at the end if unpaid`;
}
export function victoryLedger(g: Game, playerId?: string) {
  const p = (playerId ? g.players.find((x) => x.id === playerId) : undefined) ?? g.players[g.active] ?? g.players[0];
  if (!p) return { rows: [] as { label: string; vp: number }[], total: 0 };
  const rows = scorePlayer(g, p, !!g.result?.defeat, !!g.result && !g.result.defeat);
  return { rows, total: rows.reduce((n, r) => n + r.vp, 0) };
}
function rankOf(total: number, defeat: boolean, solo: boolean) {
  if (defeat) return "Lost with the city";
  if (!solo) return total >= 0 ? "Remembered" : "Forgotten";
  if (total >= 80) return "Legend of the Veil";
  if (total >= 60) return "Lantern-Bearer";
  if (total >= 40) return "Steadfast";
  return "Survivor";
}

function societyStanding(p: Player) {
  if (p.professionId === "barrister") return "Learned Counsel";
  if (p.professionId === "darling") return "The Room Agrees";
  if (p.professionId === "siren") return "Encore";
  return "";
}
function actionHint(g: Game, p: Player, id: string) {
  const site = siteOf(p.site);
  const novelOpen = p.professionId === "novelist" && !p.flags.includes("novel-xp");
  if (novelOpen && id === "confidence") return "Triggers Material for the book";
  if (novelOpen && id === "site" && site.type === "society") return "Triggers Material for the book";
  if (id === "ritual" && p.professionId === "occultist") return "Chalk Enough: 1 Reagent";
  if (id === "ritual" && p.professionId === "vicar") return "Bell and Book: costs less";
  if (id === "rest" && (p.professionId === "surgeon" || p.professionId === "medium" || p.professionId === "keeper" || p.professionId === "apothecary")) return "Fits your Calling (+1)";
  if ((id === "investigate") && p.professionId === "inspector") return "Extra Evidence on Full";
  if (id === "confront" && (p.professionId === "officer" || p.professionId === "strongman")) return "Your Calling's strength";
  if (id === "confront" && p.professionId === "inspector" && humanFaced(g, { type: "confront", key: "" })) return "Your Calling's strength";
  if (id === "site" && site.type === "society" && societyStanding(p)) return `Triggers ${societyStanding(p)}`;
  if (id === "travel" && p.professionId === "smuggler" && plans(g, false).some((pl) => pl.legs.some((l) => l.type === "river" || l.type === "packet"))) return "Free with Known to the Watermen";
  return "";
}
export function approachHint(g: Game, approach: Approach) {
  const p = P(g);
  const skill = approach.test?.skill;
  if (!skill) return "";
  if ((p.professionId === "occultist" || p.professionId === "scholar") && (skill === "occult" || skill === "ancient") && !p.flags.includes("occult-a")) return "Extra Evidence on Full";
  if (p.professionId === "surgeon" && skill === "medicine") return "Triggers Do No Harm, Mostly";
  return "";
}
export function sheetHooks(p: Player): { name: string; spent: boolean }[] {
  const hooks: { name: string; spent: boolean }[] = [];
  if (p.professionId === "occultist" || p.professionId === "scholar") hooks.push({ name: "Names in the Ash", spent: p.flags.includes("occult-a") });
  if (p.professionId === "novelist") hooks.push({ name: "Material for the book", spent: p.flags.includes("novel-xp") });
  if (p.relics.includes("mirror")) hooks.push({ name: "Dejima Bronze Mirror", spent: p.flags.includes("mirror-used") });
  if (p.professionId === "strongman") hooks.push({ name: "I'll Take That", spent: !!p.used.soak });
  return hooks;
}

export function openPaper(g0: Game): Game {
  const g = clone(g0);
  if (g.modal || g.phase !== "day") return g0;
  if (g.chronicleFillers?.day !== g.day) stampChronicleFillers(g);
  g.modal = { kind: "paper" };
  return g;
}

export function closePaper(g0: Game): Game {
  const g = clone(g0);
  if (g.modal?.kind !== "paper") return g0;
  g.modal = null;
  return g;
}

export function lampSites(g: Game): string[] {
  const p = g.players[g.active];
  if (!p || g.phase !== "day" || p.hours < 1 || p.atSea || p.passed) return [];
  return [...new Set(links(g, p.site).map((l) => l.to).filter((id) => isLondon(siteOf(id).area)))];
}

function faceRec(g: Game, id: FaceId) {
  return ensureFaces(g).byId[id]!;
}

function faceFavourFree(rec: { stance: FaceStance; uncovered: boolean; resolved: boolean }) {
  return rec.stance === "steadfast" && rec.uncovered && rec.resolved;
}

function openFaceNow(g: Game): Game {
  const p = P(g);
  const def = faceAtSite(p.site);
  if (!def || p.hours < 1) return g;
  const rec = faceRec(g, def.id);
  if (rec.closed) return g;
  rec.visits += 1;
  g.modal = { kind: "face", faceId: def.id };
  return g;
}

export function closeFace(g0: Game): Game {
  const g = clone(g0);
  if (g.modal?.kind !== "face") return g0;
  g.modal = null;
  return g;
}

export function faceFavour(g0: Game, which?: "sell" | "buy"): Game {
  return vpCall(g0, () => faceFavourNow(g0, which));
}
function faceFavourNow(g0: Game, which?: "sell" | "buy"): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const modal = g.modal;
  if (!modal || modal.kind !== "face") return g0;
  const p = P(g);
  const def = FACE_BY_ID[modal.faceId];
  const rec = faceRec(g, modal.faceId);
  if (!def || rec.closed || rec.lastUsedDay === g.day || p.hours < 1) return g0;
  const cheap = faceFavourFree(rec);
  const mem = faceMemoryOf(p, def.id);
  const regard = mem === "warm" ? ` ${def.short} remembers your kindness.` : mem === "cold" ? ` ${def.short} remembers how you pressed.` : "";
  if (def.id === "crouch") {
    if (!cheap && p.shillings < 1) return g0;
    takeHours(g, p, 1);
    if (!cheap) loseMoney(p, 1);
    const testimony = mem === "warm" ? 2 : mem === "cold" ? 0 : 1;
    if (testimony) gainEv(g, p, "T", testimony);
    if (!p.flags.includes("crouch-ride")) p.flags.push("crouch-ride");
    rec.lastUsedDay = g.day;
    const gain = testimony ? ` +${testimony} Testimony.` : "";
    journal(g, p, `Barnaby Crouch takes the shortcut.${gain} The next Travel leg today costs no Hours.${regard}`);
    g.modal = null;
    return endAction(g);
  }
  if (def.id === "finch") {
    if (!cheap && p.shillings < 1) return g0;
    takeHours(g, p, 1);
    if (!cheap) loseMoney(p, 1);
    const sanity = mem === "warm" ? 3 : mem === "cold" ? 1 : 2;
    heal(p, 0, sanity);
    const before = g.standing.mayfair?.[p.id] ?? 0;
    addStanding(g, p, "mayfair", 1);
    const after = g.standing.mayfair?.[p.id] ?? 0;
    if (after <= before) gainEv(g, p, "T", 1);
    rec.lastUsedDay = g.day;
    journal(g, p, after > before ? `Nellie Finch's posy steadies the nerves. +${sanity} Sanity, +1 Standing in Mayfair & Belgravia.${regard}` : `Nellie Finch's posy steadies the nerves. +${sanity} Sanity, +1 Testimony.${regard}`);
    g.modal = null;
    return endAction(g);
  }
  if (def.id === "holt") {
    takeHours(g, p, 1);
    const base = cheap ? 2 : 1;
    const sanity = Math.max(0, mem === "warm" ? base + 1 : mem === "cold" ? base - 1 : base);
    if (sanity) heal(p, 0, sanity);
    p.reagents += 1;
    rec.lastUsedDay = g.day;
    journal(g, p, `Reverend Holt blesses the chalk. +${sanity} Sanity, +1 Reagent.${regard}`);
    g.modal = null;
    return endAction(g);
  }
  if (which === "sell") {
    const keys = (["T", "F", "C"] as const).filter((k) => (k === "C" ? chartHave(p) : p.evidence[k]) > 0);
    if (!keys.length) return g0;
    const pickKey = keys.sort((a, b) => (b === "C" ? chartHave(p) : p.evidence[b]) - (a === "C" ? chartHave(p) : p.evidence[a]))[0]!;
    takeHours(g, p, 1);
    gainEv(g, p, pickKey, -1);
    const pay = (cheap ? 4 : 3) + (mem === "warm" ? 1 : mem === "cold" ? -1 : 0);
    p.shillings += pay;
    p.reagents += 1;
    rec.lastUsedDay = g.day;
    journal(g, p, `Gideon Brass buys a spare lead. +${pay}s, +1 Reagent.${regard}`);
    g.modal = null;
    return endAction(g);
  }
  if (which === "buy") {
    const cost = cheap ? 1 : 2;
    if (p.shillings < cost) return g0;
    takeHours(g, p, 1);
    loseMoney(p, cost);
    gainEv(g, p, "A", 1);
    const xp = mem === "warm" ? 2 : mem === "cold" ? 0 : 1;
    if (xp) p.xp += xp;
    rec.lastUsedDay = g.day;
    const xpBit = xp ? `, +${xp} XP` : "";
    journal(g, p, `Gideon Brass sells a pawned curiosity. −${cost}s, +1 Arcane${xpBit}.${regard}`);
    g.modal = null;
    return endAction(g);
  }
  return g0;
}

export function faceRead(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const modal = g.modal;
  if (!modal || modal.kind !== "face") return g0;
  const p = P(g);
  const def = FACE_BY_ID[modal.faceId];
  const rec = faceRec(g, modal.faceId);
  if (!def || rec.resolved || rec.closed || p.hours < 1) return g0;
  g.modal = {
    kind: "roll",
    title: `Read ${def.short}`,
    flavor: "Watch the hands, the tray, the ledger. The manner tells more than the greeting.",
    approaches: [
      { id: "A", label: "Read the street in them", test: { stat: "PER", skill: "investigation", diff: 0 }, full: [], complicated: [], failure: [], stakeText: { full: "The stance is uncovered.", complicated: "The stance is uncovered.", failure: "The manner stays closed." } },
      { id: "B", label: "Draw them out in talk", test: { stat: "CHA", skill: "etiquette", diff: 0 }, full: [], complicated: [], failure: [], stakeText: { full: "The stance is uncovered.", complicated: "The stance is uncovered.", failure: "The manner stays closed." } },
    ],
    ctx: { type: "face", faceId: def.id },
    toll: { hours: 1 },
  };
  return g;
}

function settleFaceFail(g: Game, p: Player, faceId: FaceId, outcome: "full" | "complicated" | "failure", notes: string[]) {
  if (outcome !== "failure") return;
  const rec = faceRec(g, faceId);
  if (rec.stance !== "compromised" || g.flags.includes(`face-burn:${faceId}`)) return;
  g.flags.push(`face-burn:${faceId}`);
  setFaceMemory(p, faceId, "cold");
  hurt(g, p, 0, 1);
  addTerror(g, 1, "Something behind their eyes noticed you looking.");
  notes.push("Something behind their eyes noticed you looking. −1 Sanity, +1 Terror.");
}

function settleFaceRead(g: Game, faceId: FaceId, outcome: "full" | "complicated" | "failure"): Game {
  const p = P(g);
  const def = FACE_BY_ID[faceId];
  const rec = faceRec(g, faceId);
  if (!def) {
    g.modal = null;
    return endAction(g);
  }
  if (outcome === "failure") {
    g.modal = null;
    return endAction(g);
  }
  rec.uncovered = true;
  journal(g, p, `${def.short} is ${rec.stance}.`);
  if (rec.stance === "steadfast") {
    rec.resolved = true;
    setFaceMemory(p, faceId, "warm");
    addStanding(g, p, def.area, 1);
    addDeeds(g, p, 1, `${def.short} is Steadfast`);
    g.notice = `${def.short} is Steadfast. +1 Standing, +1 Deeds, and their favour now comes cheaper.`;
    g.modal = null;
    return endAction(g);
  }
  if (rec.stance === "desperate") {
    g.modal = {
      kind: "fork",
      title: `${def.name} — Desperate`,
      text: "The debt is written on them. You can settle it, or press for what they know.",
      options: [
        { id: "face-settle", label: "Settle their debt (2s)", detail: "+2 Deeds, +1 Standing here, +1 Testimony.", blocked: p.shillings < 2 ? "Needs 2s." : undefined },
        { id: "face-press", label: "Press them for what they know", detail: "+2 Evidence, +1 Deeds, −1 Standing here." },
      ],
    };
    g.flags = g.flags.filter((f) => !f.startsWith("face-open:"));
    g.flags.push(`face-open:${faceId}`);
    return g;
  }
  g.modal = {
    kind: "fork",
    title: `${def.name} — Compromised`,
    text: "Something has a hold on them. Break it, or expose them to the parish.",
    options: [
      { id: "face-break", label: "Break the hold (1 Reagent)", detail: "Terror −1, +3 Deeds.", blocked: p.reagents < 1 ? "Needs 1 Reagent." : undefined },
      { id: "face-expose", label: "Expose them to the parish", detail: "+2 Deeds, +1 Standing here. Their favour closes." },
    ],
  };
  g.flags = g.flags.filter((f) => !f.startsWith("face-open:"));
  g.flags.push(`face-open:${faceId}`);
  return g;
}

function settleFaceFork(g: Game, id: string): Game {
  const p = P(g);
  const flag = g.flags.find((f) => f.startsWith("face-open:"));
  const faceId = (flag?.slice("face-open:".length) ?? "") as FaceId;
  const def = FACE_BY_ID[faceId];
  if (!def) {
    g.modal = null;
    return endAction(g);
  }
  const rec = faceRec(g, faceId);
  g.flags = g.flags.filter((f) => !f.startsWith("face-open:"));
  if (id === "face-settle") {
    if (p.shillings < 2) return g;
    loseMoney(p, 2);
    rec.stance = "steadfast";
    rec.resolved = true;
    addDeeds(g, p, 2, `${def.short}'s debt is settled`);
    addStanding(g, p, def.area, 1);
    gainEv(g, p, "T", 1);
    journal(g, p, `${def.short}'s debt is settled. They stand easier.`);
    setFaceMemory(p, faceId, "warm");
  } else if (id === "face-press") {
    rec.resolved = true;
    if (faceId === "crouch") {
      gainEv(g, p, "T", 1);
      gainEv(g, p, "C", 1);
    } else if (faceId === "finch") gainEv(g, p, "T", 2);
    else if (faceId === "holt") {
      gainEv(g, p, "A", 1);
      gainEv(g, p, "F", 1);
    } else {
      gainEv(g, p, "C", 1);
      gainEv(g, p, "A", 1);
    }
    addDeeds(g, p, 1, `${def.short} is pressed`);
    addStanding(g, p, def.area, -1);
    journal(g, p, `${def.short} gives up what they know, and likes you less for asking.`);
    setFaceMemory(p, faceId, "cold");
  } else if (id === "face-break") {
    if (p.reagents < 1) return g;
    p.reagents -= 1;
    noteReagentSpent(g, p);
    rec.stance = "steadfast";
    rec.resolved = true;
    addTerror(g, -1, "The hold is broken.");
    addDeeds(g, p, 3, `${def.short} is freed`);
    journal(g, p, `${def.short} is free of the hold. The parish can breathe.`);
    setFaceMemory(p, faceId, "warm");
  } else if (id === "face-expose") {
    rec.resolved = true;
    rec.closed = true;
    addDeeds(g, p, 2, `${def.short} is exposed`);
    addStanding(g, p, def.area, 1);
    journal(g, p, `${def.short} is exposed to the parish. Their door stays shut.`);
    setFaceMemory(p, faceId, "cold");
  } else return g;
  g.modal = null;
  return endAction(g);
}

export function debugJumpFace(g0: Game, faceId: string): Game {
  const g = clone(g0);
  const def = FACE_BY_ID[faceId as FaceId];
  if (!def || g.screen !== "play") return g0;
  ensureFaces(g);
  const p = g.players[g.active];
  if (!p) return g0;
  p.site = def.site;
  p.atSea = false;
  if (!p.visited.includes(def.site)) p.visited.push(def.site);
  g.phase = "day";
  g.modal = null;
  return g;
}

export function debugResetFaceCooldown(g0: Game): Game {
  const g = clone(g0);
  if (!g.faces) return g;
  for (const id of FACE_IDS) g.faces.byId[id]!.lastUsedDay = 0;
  return g;
}

export function debugTriggerVeiled(g0: Game): Game {
  const g = clone(g0);
  if (!g.veiledTruth) {
    const rolled = rollVeiledTruth(veiledScenario(g), g.seed);
    g.seed = rolled.seed;
    g.veiledTruth = { id: rolled.id, revealed: false };
  }
  g.veiledTruth.revealed = false;
  g.act = g.act < 2 ? 2 : g.act;
  maybeRevealVeiledTruth(g);
  return g;
}

export function debugCycleVeiled(g0: Game): Game {
  const g = clone(g0);
  const current = veiledTruthById(g.veiledTruth?.id);
  const key = (current?.scenarioId ?? g.heartId) as keyof typeof VEILED_TRUTHS;
  const list = VEILED_TRUTHS[key] ?? VEILED_TRUTHS.H1;
  const at = Math.max(0, list.findIndex((t) => t.id === g.veiledTruth?.id));
  const next = list[(at + 1) % list.length]!;
  g.veiledTruth = { id: next.id, revealed: g.veiledTruth?.revealed ?? false, revealedDay: g.veiledTruth?.revealedDay };
  return g;
}

export function notePreviewTerms(g0: Game): Game {
  const g = clone(g0);
  const modal = g.modal;
  const p = g.players[g.active];
  if (!modal || modal.kind !== "roll" || !p || g.flags.includes("seen-term:peril")) return g0;
  const lists = modal.approaches.some((a) => {
    if (!a.test) return false;
    const prep = prepareTest(g, a, false, modal.ctx, modal.category);
    return prep.tested && prep.perilLines.length > 0;
  });
  if (!lists) return g0;
  noteTerm(g, p, "peril");
  return g;
}
export function actions(g: Game): { id: string; label: string; detail: string; enabled: boolean; hint?: string }[] {
  if (g.phase !== "day" || !g.players.length) return [];
  const p = P(g);
  const s = siteOf(p.site);
  const st = g.sites[p.site];
  const list: { id: string; label: string; detail: string; enabled: boolean; hint?: string }[] = [];
  const add = (id: string, label: string, detail: string, enabled: boolean) => {
    const hint = enabled ? actionHint(g, p, id) : "";
    list.push(hint ? { id, label, detail, enabled, hint } : { id, label, detail, enabled });
  };
  const crowd = (st?.slots.length ?? 0) >= s.slots;
  const wait = waitingRoomHour(p, s);
  const siteBase = s.actionHours + (crowd ? 1 : 0) + wait;
  const siteHours = paidHours(g, siteBase, p);
  const exposedSleep = !safeHere(g, p);
  const passDetail = `${tonightOdds(g, p)} The first to pass takes the lamp and ${g.season === "gas" ? "2s" : "1s"}.`;
  const siteOn = !siteUsedToday(p) && p.hours >= siteHours && st?.state !== "abandoned";
  const bankText = g.season === "banks" && p.site === "L-TC1" ? "Deposit purse into the vault, or take a loan of 9s to be repaid as 12s." : s.actionText;
  const loanLocked = siteUsedToday(p) && p.loan > 0 && s.approaches.some((a) => a.full.some((e) => e.op === "loan"));
  const siteDetail = loanLocked
    ? loanBlock(g)
    : siteOn
    ? `${siteHours}h — ${bankText}${crowd ? " The space is crowded, so this costs one hour more." : ""}${wait ? " Waiting Room Full +1 Hr." : ""}${siteHours >= 2 ? extendedRisk(g, siteHours) : ""}`
    : st?.state === "abandoned"
      ? "abandoned"
      : siteUsedToday(p)
        ? "already used today"
        : `needs ${siteHours} hour${siteHours === 1 ? "" : "s"}`;
  add("travel", p.hours >= 1 ? "Travel" : "Pass the day", p.hours >= 1 ? "Chain a route. You land once, and the street notices." : exposedSleep ? `No hours left. You would sleep exposed at ${s.name}.` : "No hours left. This passes the day.", true);
  if (g.antagonistTelegraph && !g.antagonistTelegraph.answered && g.antagonistTelegraph.siteId === p.site) {
    add("disrupt-covenant", "Disrupt Covenant Move (1h)", p.hours >= 1 ? "1h — answer the telegraphed move for +2 Deeds." : "Needs 1 hour.", p.hours >= 1);
  }
  add("site", s.actionName, siteDetail, siteOn);
  const inv = paidHours(g, 2, p);
  add("investigate", "Investigate", p.hours >= inv ? `${inv}h — another encounter, or a hidden door.${extendedRisk(g, inv)}` : "Needs 2 hours.", p.hours >= inv);
  const waiting = preparedSkillOf(p);
  const prepareUsed = p.flags.includes(`prepare-used:${g.day}`);
  const prepareDetail = waiting
    ? `Prepared: ${SKILL_NAME[waiting]} +1 on your next ${SKILL_NAME[waiting]} test.`
    : prepareUsed
      ? "Once a day, already used."
      : "1h — once a day. Your next test of one Skill gets +1.";
  add("prepare", "Prepare (1h)", prepareDetail, !waiting && !prepareUsed && p.hours >= 1);
  if ((s.type === "society" || s.type === "institution") && !p.atSea) {
    const used = p.flags.includes(`evidence-trade:act${g.act}`);
    const canGive = (["T", "F", "A", "C"] as const).some((k) => p.evidence[k] >= 2);
    const exchangeDetail = used
      ? "Once an Act, already used."
      : !canGive
        ? "You need 2 Evidence of one kind."
        : "Once an Act — trade 2 Evidence of one kind for 1 of another kind.";
    add("exchange", "Exchange Evidence", exchangeDetail, !used && canGive && p.alive && !p.passed && !hasSetAsideEncounter(g));
  }
  add("rest", "Rest", p.hours >= inv ? `${inv}h — recover health or sanity.${extendedRisk(g, inv)}` : "needs 2 hours", p.hours >= inv);
  const marketWhy = !s.market
    ? "No stall at this place."
    : p.hours < 1
      ? "No hours left. Pass the day."
      : st?.state === "tense"
        ? "The stall is still open while the street is tense. The first purchase spends 1 hour, then the listed prices."
        : "The first purchase spends 1 hour. Buy and sell at the listed prices.";
  add("market", "Market", marketWhy, !!s.market && p.hours >= 1);
  const trainOn = s.type === "institution" && p.hours >= inv && p.xp > 0;
  const trainDetail = s.type !== "institution" ? "needs an institution" : p.hours < inv ? `needs ${inv} hours` : p.xp <= 0 ? "needs XP" : `${inv} hours, spend XP.${extendedRisk(g, inv)}`;
  add("train", "Train", trainDetail, trainOn);
  const rite = ritualDetail(g, p);
  const cleanseOpen = !!st && !["normal", "sanctified", "abandoned"].includes(st.state) && !g.flags.includes(`cleansed:${p.site}:${g.day}`);
  const cleanseHours = paidHours(g, 3, p);
  const riteRisk = cleanseOpen && rite.enabled ? extendedRisk(g, cleanseHours) : "";
  const riteCost = cleanseOpen && rite.enabled ? `${cleanseHours}h — ` : "";
  const riteText = `${riteCost}${riteRisk ? `${rite.detail.replace(/\.$/, "")}.${riteRisk}` : rite.detail}`;
  add("ritual", "Ritual", riteText, rite.enabled);
  const atDesk = s.type === "society" || !!s.telegraph;
  const contractOn = p.hours >= 1 && (atDesk || p.commissions.length > 0);
  const contractDetail = p.hours < 1 ? "needs 1 hour" : !atDesk && !p.commissions.length ? "needs a society or a telegraph" : "Take or deliver a commission. 1 hour.";
  add("contracts", "Contracts", contractDetail, contractOn);
  const thread = personalWhy(g, p);
  add("personal", "Personal thread", thread.detail, thread.enabled);
  const doom = doomWhyAction(g, p);
  add("imp", "Doom", doom.detail, doom.enabled);
  const live = g.pressures.filter((pr) => pr.deadline > 0);
  const hereOf = (pr: (typeof live)[number]) => (pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site);
  if (!live.length) add("pressure", "Answer a crisis", "No crisis is waiting.", false);
  else {
    const ordered = [...live].sort((a, b) => {
      const ah = hereOf(a) ? 0 : 1;
      const bh = hereOf(b) ? 0 : 1;
      if (ah !== bh) return ah - bh;
      if (a.id === "P1" && b.id !== "P1") return -1;
      if (b.id === "P1" && a.id !== "P1") return 1;
      return 0;
    });
    ordered.forEach((pr, i) => {
      const line = crisisLine(g, p, pr);
      const name = PRESSURES.find((x) => x.id === pr.id)?.name ?? "A crisis";
      const label = pr.id === "P12" ? "Answer: banish the Fog-Wraith" : `Answer ${name}`;
      add(i === 0 ? "pressure" : `pressure:${pr.uid}`, label, line.detail, line.enabled);
    });
  }
  const freeFight = p.flags.includes("free-fight");
  const confrontWhy = !st?.manifestation
    ? "Nothing here has a face to confront."
    : freeFight
      ? "No hour. The meeting already opened the fight."
      : p.hours < 1
        ? "Confronting it takes 1 hour. You have none left."
        : "Spend an hour against the horror here.";
  add("confront", "Confront", confrontWhy, !!st?.manifestation && (p.hours >= 1 || freeFight));
  const foeHere = g.antagonists.some((a) => a.gone === 0 && a.site === p.site);
  const exposeDetail = !foeHere ? "no foe is here" : p.hours < inv ? `needs ${inv} hours` : `${inv}h — two successes drive a foe off.${extendedRisk(g, inv)}`;
  add("expose", "Expose", exposeDetail, foeHere && p.hours >= inv);
  if (p.professionId === "agent") {
    const used = p.flags.includes("shadow-used");
    const why = used ? "Once a day, already used." : !foeHere ? "No foe is here to shadow." : "No hour. Perception and Stealth. A success is Testimony and one step of Expose.";
    add("shadow", "Shadowing", why, !used && foeHere);
  }
  if (p.professionId === "keeper") {
    const used = p.flags.includes("calm-used");
    const why = used ? "Once a day, already used." : "No hour. Willpower. Steady a companion, or quiet a mind on this site.";
    add("calm", "Calm the Raving", why, !used);
  }
  const hireOn = p.hours >= 1 && !p.companion;
  const hireDetail = p.companion ? "already have a companion" : p.hours < 1 ? "needs 1 hour" : "1 hour, from the row or their home.";
  add("hire", "Hire", hireDetail, hireOn);
  const holdOn = p.hours >= 1 && !!s.holding && p.holdings.length < 3 && !g.holdingSites[p.site];
  const holdDetail = !s.holding ? "nothing here to acquire" : p.holdings.length >= 3 ? "already hold three" : g.holdingSites[p.site] ? "already acquired here" : p.hours < 1 ? "needs 1 hour" : "1 hour, the listed price.";
  add("holding", "Acquire a holding", holdDetail, holdOn);
  const faceHere = faceAtSite(p.site);
  if (faceHere) {
    const rec = g.faces?.byId[faceHere.id];
    if (!rec?.closed) add("face", `Visit ${faceHere.name}`, "1h · Familiar Face", p.hours >= 1);
  }
  const riteDef = PROF_BY_ID[p.professionId]?.rite;
  const riteName = riteDef?.name ?? "Rite";
  const paper = !!riteDef && riteDef.id === "warrant" && p.traits.includes("in-paper");
  const riteHours = paidHours(g, paper ? 2 : 1, p);
  const riteOn = !p.used.rite && p.hours >= riteHours;
  const anchorUsed = !!riteDef && riteDef.id === "anchor" && p.used.rite;
  const riteDetail = anchorUsed ? "" : p.used.rite ? "once per Act, done" : p.hours < riteHours ? (paper ? `needs ${riteHours} hours` : "needs 1 hour") : paper ? `${riteHours} hour${riteHours === 1 ? "" : "s"}. Paper Trail. Using the Warrant Card costs +1 Hour.` : "1 hour, once an Act.";
  add("rite", anchorUsed ? "Used this Act" : riteName, riteDetail, riteOn);
  const conf = confidenceWhy(g, p);
  add("confidence", "Shared confidence", conf.detail, conf.enabled);
  if (p.hours >= 1) add("pass", "Pass the day", passDetail, true);
  if (remembersFace(p)) {
    const secrets = g.antagonists.some((a) => a.gone === 0) || !!p.companion;
    const societyKnock = p.traits.includes("md-veil") && s.type === "society";
    const ready = !p.flags.includes("face-peeked") && (secrets || societyKnock);
    const why = p.flags.includes("face-peeked") ? "Once an Act, already used." : ready ? "Once an Act. Peek a secret. No hour." : "No secret is in reach.";
    add("peek", p.traits.includes("md-veil") ? "A Familiar Knock" : "Never Forgets a Face", why, ready);
  }
  if (hasSetAsideEncounter(g)) {
    list.unshift({ id: "return", label: "Return to encounter", detail: "The card is still waiting.", enabled: true });
    for (const a of list) {
      if (a.id === "return") continue;
      a.enabled = false;
      a.detail = "Finish the encounter first.";
      delete a.hint;
    }
  }
  return list;
}
function tonightOdds(g: Game, p: Player): string {
  const name = siteOf(p.site).name;
  const bed = safeHere(g, p) ? `Safe lodging at ${name}.` : `Exposed lodging at ${name}. The night will tax it.`;
  const id = g.omenSite;
  let omen = "Tonight's Omen has not been set.";
  if (id && SITE_BY_ID[id]) {
    const omenName = SITE_BY_ID[id].name;
    omen = g.sites[id]?.ward
      ? `Tonight's Omen on ${omenName} is warded and will not worsen.`
      : `Tonight's Omen will worsen ${omenName} unless it is warded.`;
  }
  if (nightAnchored(g)) return `${bed} ${omen}`;
  const roll =
    g.quietStreak >= 3
      ? "Night-roll risk: Paranoia, two dice, keep the lower. A low face raises Terror. Paranoia ends when a Night Roll raises Terror."
      : `Night-roll risk: one die. A low face raises Terror. Night Rolls in a row without Terror rising: ${g.quietStreak} of 3. At 3, Paranoia starts.`;
  return `${bed} ${omen} ${roll}`;
}
function ritualDetail(g: Game, p: Player): { detail: string; enabled: boolean } {
  const st = g.sites[p.site]?.state;
  if (p.atSea) return { detail: "A rite cannot be worked at sea.", enabled: false };
  if (p.hours < 1) return { detail: "A rite needs at least 1 hour.", enabled: false };
  if (p.reagents < 1) return { detail: "needs 1 Reagent", enabled: false };
  if (st === "abandoned") return { detail: "An abandoned site will not hold a rite.", enabled: false };
  const cleanse = ritualQuote(g, "cleanse");
  const needs = g.sites[p.site]?.state === "normal" || g.sites[p.site]?.state === "sanctified";
  if (needs) return { detail: "You can ward. Nothing here needs cleansing.", enabled: true };
  if (g.flags.includes(`cleansed:${p.site}:${g.day}`)) return { detail: "You can ward. This place was already cleansed today.", enabled: true };
  if (p.reagents < cleanse.reagent) return { detail: `You can ward. A cleansing, which pushes Terror back, needs ${cleanse.reagent} reagents. You have ${p.reagents}.`, enabled: true };
  return { detail: "Ward, cleanse, or consecrate. A cleansing here pushes Terror back.", enabled: true };
}
function crisisLine(g: Game, p: Player, only?: Game["pressures"][number]): { detail: string; enabled: boolean } {
  const pr = only ?? offeredCrisis(g, p);
  if (!pr) return { detail: "No crisis is waiting.", enabled: false };
  const name = PRESSURES.find((x) => x.id === pr.id)?.name ?? "A crisis";
  const where = siteOf(pr.site).name;
  const nights = `${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left`;
  const here = pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site;
  if (!here) return { detail: `${name} can be answered at ${where}. ${nights}.`, enabled: false };
  if (canAnswer(g, p, pr)) {
    const reach = pr.id === "P1" ? `anywhere in ${AREA_NAME[pr.area] ?? "the district"}, offered at ${where}` : where;
    const cost = pr.id === "P3" ? "4s and 1 hour" : pr.id === "P8" ? "1 Arcane and 1 hour" : "1 hour";
    return { detail: `Answer ${name} at ${reach}. ${cost}. ${nights}.`, enabled: true };
  }
  if (p.hours < 1) return { detail: `${name} at ${where} needs 1 hour. ${nights}.`, enabled: false };
  if (pr.id === "P3") return { detail: `${name} at ${where} needs 4 shillings. ${nights}.`, enabled: false };
  if (pr.id === "P6") return { detail: `${name} at ${where} needs a ward on this site first. ${nights}.`, enabled: false };
  if (pr.id === "P8") return { detail: `${name} at ${where} needs 1 Arcane evidence. ${nights}.`, enabled: false };
  if (pr.id === "P12") return { detail: `Banish the Fog-Wraith at ${where}. ${nights}.`, enabled: false };
  return { detail: `${name} is at ${where}. ${nights}.`, enabled: false };
}
function personalWhy(g: Game, p: Player): { detail: string; enabled: boolean } {
  const stage = PROF_BY_ID[p.professionId]?.personal.stages[p.personalStage];
  if (!stage) return { detail: "the thread is finished", enabled: false };
  if (stage.sites.length && !stage.sites.includes(p.site)) {
    const names = stage.sites.map((id) => siteOf(id).name).join(" or ");
    return { detail: `needs ${names}`, enabled: false };
  }
  const hourWord = (n: number) => `${n} hour${n === 1 ? "" : "s"}`;
  if (p.hours < paidHours(g, stage.hours, p)) return { detail: `needs ${hourWord(paidHours(g, stage.hours, p))}`, enabled: false };
  if (!canPay(p, stage.spend)) return { detail: `needs ${describePaid(stage.spend) || "its cost"}`, enabled: false };
  const cost = describePaid(stage.spend);
  const hours = paidHours(g, stage.hours, p);
  return { detail: cost ? `${stage.title}. ${hourWord(hours)}, ${cost}.` : `${stage.title}. ${hourWord(hours)}.`, enabled: true };
}
function doomWhyAction(g: Game, p: Player): { detail: string; enabled: boolean } {
  const offer = nextImpOffer(g, p);
  if (offer) {
    const h = paidHours(g, offer.hours, p);
    return { detail: `Spend ${h} hour${h === 1 ? "" : "s"}. Advance a world imperative.`, enabled: true };
  }
  let needsHours = 0;
  let needsPay = "";
  let sawPlace = false;
  for (const rt of g.imperatives) {
    const stage = IMP_BY_ID[rt.id]?.stages[rt.stage];
    if (!stage) continue;
    const parts = stage.parts ?? [{ id: "", sites: stage.sites, hours: stage.hours, spend: stage.spend, label: stage.title, prose: stage.prose, approaches: stage.approaches }];
    for (const part of parts) {
      if (stage.parts && rt.parts.includes(part.id)) continue;
      if (!part.sites.includes(p.site)) continue;
      sawPlace = true;
      if (p.hours < paidHours(g, part.hours, p)) needsHours = paidHours(g, part.hours, p);
      else if (!canPay(p, part.spend)) needsPay = describePaid(part.spend) || "its cost";
    }
  }
  if (!sawPlace) return { detail: "not at the right place", enabled: false };
  if (needsHours) return { detail: `needs ${needsHours} hours`, enabled: false };
  if (needsPay) return { detail: `needs ${needsPay}`, enabled: false };
  return { detail: "nothing here can be advanced", enabled: false };
}
function confidenceWhy(g: Game, p: Player): { detail: string; enabled: boolean } {
  if (!p.companion) return { detail: "needs a companion", enabled: false };
  if (p.used.confidence) return { detail: "once per Act, done", enabled: false };
  if ((p.companion.bond ?? 0) >= 3) return { detail: "the bond is already complete", enabled: false };
  if (p.hours < 1) return { detail: "needs 1 hour", enabled: false };
  const safe = safeHere(g, p) || g.sites[p.site]?.state === "sanctified" || siteOf(p.site).populous === true;
  if (!safe) return { detail: "needs a safe place", enabled: false };
  return { detail: "1 hour — raise Bond, once an Act.", enabled: true };
}
function personalReady(g: Game, p: Player) {
  const stage = PROF_BY_ID[p.professionId]?.personal.stages[p.personalStage];
  if (!stage) return false;
  if (p.hours < paidHours(g, stage.hours, p)) return false;
  if (stage.sites.length && !stage.sites.includes(p.site)) return false;
  return canPay(p, stage.spend);
}
function impReady(g: Game, p: Player) {
  return !!nextImpOffer(g, p);
}
function pressureReady(g: Game, p: Player) {
  const pr = offeredCrisis(g, p);
  return !!pr && canAnswer(g, p, pr);
}

export function canDecline(g: Game) {
  const p = P(g);
  if (!p || p.traits.includes("sm-tread") || p.used.decline || skillOf(p, "stealth") < 4) return false;
  const modal = g.modal;
  if (!modal || modal.kind !== "roll" || modal.ctx.type !== "encounter" || modal.view) return false;
  return true;
}

export function chronLines(g: Game): string[] {
  const rows = g.flags
    .filter((f) => f.startsWith("chron:"))
    .map((f) => {
      const rest = f.slice("chron:".length);
      const [day, siteId, ...choice] = rest.split("|");
      return { day: Number(day) || 0, siteId: siteId ?? "", choice: choice.join("|") };
    })
    .sort((a, b) => a.day - b.day)
    .slice(0, 9);
  const templates = [
    "On Day {day}, you chose {choice} at {site} — and the street never quite forgot it.",
    "When {site} tested you on Day {day}, you answered with {choice}; the ledger still carries the mark.",
    "London remembers Day {day} at {site}, where you chose {choice} while others looked away.",
    "You still think of Day {day} at {site}: {choice} bought you time, if not peace.",
  ];
  return rows.map((row, i) => {
    const site = SITE_BY_ID[row.siteId]?.name ?? row.siteId;
    const salt = (Math.imul(g.seed ^ (row.day + 1), 0x9e3779b1) ^ (i + 1)) >>> 0;
    const line = templates[salt % templates.length]!;
    return line.replace("{day}", String(row.day)).replace("{choice}", row.choice).replace("{site}", site);
  });
}

export { commissionReady, isolated, safeHere, AREA_NAME, BRAVE_TOAST };
export { ledgerOf } from "./events";
export function weatherName(id: string) {
  return WEATHER.find((w) => w.id === id)?.name ?? id;
}
export function weatherRule(id: string) {
  return WEATHER.find((w) => w.id === id)?.text ?? "";
}

function holdsWhispering(p: Player) {
  return p.relics.some((id) => !!relicDef(id)?.whispering) || p.items.some((i) => !!itemDef(i.id)?.whispering);
}


function v1412TraitScoreMods(
  g: Game,
  p: Player,
  stat: Stat,
  skill: SkillId | undefined,
  opts: {
    force?: boolean;
    ward?: boolean;
    hazard?: boolean;
    encounter?: boolean;
    confront?: boolean;
    cleanse?: boolean;
    horror?: boolean;
    friendly?: boolean;
    face?: boolean;
    search?: boolean;
    omen?: boolean;
    event?: boolean;
    breach?: boolean;
  },
  forYou: string[],
  against: string[],
): number {
  const site = siteOf(p.site);
  const siteState = g.sites[p.site]?.state ?? site.start;
  const area = areaOf(p.site);
  const dark = afterDark(p) || g.flags.includes("lamplit");
  const confront = !!opts.confront || !!opts.horror || !!opts.force;
  const search = !!opts.search;
  const lodging = safeHere(g, p) || site.type === "institution";
  let delta = 0;
  const plus = (label: string, n = 1) => { delta += n; forYou.push(`${label} (+${n})`); };
  const minus = (label: string, n = 1) => { delta -= n; against.push(`${label} (−${n})`); };

  if (hasTrait(p, "sm-ballast") && stat === "STR" && (opts.hazard || g.weather.id === "storm" || g.season === "equinox")) plus("Ballast-Hauler's Footing");
  if (hasTrait(p, "sm-lighter") && skill === "intimidation" && confront && (site.type === "port" || site.type === "rookery") && !p.flags.includes(`sm-lighter:${g.act}`)) plus("Lighterman's Shoulder");
  if (hasTrait(p, "sm-knuckles") && skill === "etiquette" && site.type === "society") minus("Split Knuckles");
  if (hasTrait(p, "dl-fan") && skill === "deception" && (site.type === "society" || site.type === "institution")) plus("Language of the Fan");
  if (hasTrait(p, "dl-chaperone") && skill === "stealth" && p.hours <= 2 && area === "mayfair") minus("Eagle-Eyed Chaperone");
  if (hasTrait(p, "in-constable") && skill === "streetwise" && search && isLondon(area) && !p.flags.includes(`in-constable:${g.day}`)) plus("Beat Constable's Tip");
  if (hasTrait(p, "ur-whistle") && stat === "PER" && site.type === "rookery" && isolated(g, p)) plus("Rookery Whistle-Code");
  if (hasTrait(p, "ur-parlour") && skill === "etiquette" && site.type === "society") minus("Shown the Tradesmen's Door");
  if (hasTrait(p, "of-volley") && skill === "firearms" && (confront || opts.breach)) plus("Alma Volley Discipline");
  if (hasTrait(p, "of-mapcase") && skill === "navigation" && (!isLondon(area) || site.type === "port")) plus("Crimean Map-Case");
  if (hasTrait(p, "of-cough") && skill === "stealth" && (g.weather.id === "fog" || g.weather.id === "smog")) minus("Sebastopol Winter Cough");
  if (hasTrait(p, "ag-ledger") && skill === "deception" && (site.type === "society" || area === "city") && !p.flags.includes(`ag-ledger:${g.act}`)) plus("Blackmail Pocket-Book");
  if (hasTrait(p, "ag-trust") && stat === "CHA" && (opts.friendly || opts.face)) minus("Trusts No One");
  if (hasTrait(p, "kp-tincture") && skill === "medicine" && lodging) plus("Measured Tincture");
  if (hasTrait(p, "hs-autopsy") && skill === "forensics" && (site.type === "necropolis" || site.type === "institution")) plus("Post-Mortem Eye");
  if (hasTrait(p, "cp-helm") && skill === "navigation" && (g.weather.id === "rain" || g.weather.id === "storm" || g.season === "equinox")) plus("Storm-Helm Grip");
  if (hasTrait(p, "cp-quarterdeck") && skill === "intimidation" && (site.type === "port" || !isLondon(area))) plus("Quarterdeck Voice");
  if (hasTrait(p, "cp-salt") && skill === "forensics" && (site.type === "institution" || site.type === "society")) minus("Salt-Bitten Fingers");
  if (hasTrait(p, "ap-distill") && skill === "occult" && (opts.ward || opts.cleanse)) plus("Cold-Still Precision");
  if (hasTrait(p, "ap-stain") && skill === "etiquette" && (site.type === "society" || site.type === "sacred")) minus("Sulfur-Stained Apron");
  if (hasTrait(p, "ap-glass") && stat === "STR" && confront) minus("Brittle Glassware");
  if (hasTrait(p, "sc-palimpsest") && skill === "ancient" && (site.type === "institution" || !isLondon(area))) plus("Palimpsest Reader");
  if (hasTrait(p, "sc-footnote") && stat === "INT" && search && !p.flags.includes(`sc-footnote:${g.act}`)) plus("Cross-Referenced Footnote");
  if (hasTrait(p, "sc-chalk") && skill === "streetwise" && (site.type === "rookery" || site.type === "port")) minus("Library-Bound Habit");
  if (hasTrait(p, "vc-bell") && stat === "WIL" && (site.type === "sacred" || g.season === "ninebells")) plus("Sanctuary Bell");
  if (hasTrait(p, "vc-vestry") && skill === "investigation" && (site.type === "sacred" || site.type === "necropolis")) plus("Parish Vestry Key");
  if (hasTrait(p, "vc-collar") && skill === "deception") minus("Marked by the Collar");
  if (hasTrait(p, "oc-chalk") && skill === "occult" && (opts.ward || opts.omen)) plus("Salt-and-Chalk Line");
  if (hasTrait(p, "oc-dowsing") && stat === "PER" && (siteState === "infested" || siteState === "corrupted")) plus("Hazel Dowsing-Twig");
  if (hasTrait(p, "oc-bells") && stat === "WIL" && site.type === "sacred") minus("Iron-Bell Ache");
  if (hasTrait(p, "oc-soot") && skill === "etiquette" && (site.type === "society" || site.type === "institution")) minus("Smell of Brimstone");
  if (hasTrait(p, "rp-typeset") && skill === "investigation" && p.hours <= 2 && (area === "city" || area === "whitechapel")) plus("Night-Edition Proof");
  if (hasTrait(p, "rp-ink") && skill === "stealth" && site.type === "society") minus("Printer's Ink on the Cuff");
  if (hasTrait(p, "md-pendulum") && skill === "mesmerism" && (p.hours <= 2 || site.type === "necropolis")) plus("Brass Séance Pendulum");
  if (hasTrait(p, "md-bell") && stat === "LOR" && g.terror >= 8) plus("Thin-Veil Listening");
  if (hasTrait(p, "md-glare") && stat === "PER" && g.weather.id === "clear") minus("Daylight Migraine");
  if (hasTrait(p, "aq-hallmark") && skill === "forensics" && (site.type === "institution" || search)) plus("Assay Hallmark Eye");
  if (hasTrait(p, "aq-crate") && skill === "ancient" && (site.type === "port" || area === "city")) plus("Bonded-Vault Pass");
  if (hasTrait(p, "aq-asthma") && skill === "survival" && (g.weather.id === "smog" || g.weather.id === "fog")) minus("Vellum-Dust Wheeze");
  if (hasTrait(p, "nv-penny") && stat === "LOR" && (opts.event || opts.encounter)) plus("Penny-Dreadful Instinct");
  if (hasTrait(p, "nv-proofs") && stat === "CHA" && (opts.friendly || opts.face) && !p.flags.includes(`nv-proofs:${g.act}`)) plus("Chapter-End Cliffhanger");
  if (hasTrait(p, "br-alibi") && skill === "deception" && (site.type === "institution" || area === "city")) plus("Ironclad Alibi");
  if (hasTrait(p, "br-summons") && skill === "etiquette" && (site.type === "institution" || site.type === "society")) plus("Chancery Writ");
  if (hasTrait(p, "br-cobbles") && skill === "streetwise" && site.type === "rookery") minus("Unfit for the Rookeries");
  if (hasTrait(p, "sr-spotlight") && stat === "CHA" && crowdNow(site, siteState, p.hours)) plus("Footlight Poise");
  if (hasTrait(p, "sr-draft") && skill === "intimidation" && (g.weather.id === "fog" || g.weather.id === "smog")) minus("Thames-Mist Hoarseness");
  if (hasTrait(p, "ar-crest") && skill === "etiquette" && (site.type === "society" || site.type === "institution")) plus("Crested Letter of Introduction");
  if (hasTrait(p, "ar-fencing") && stat === "STR" && confront && p.items.length > 0) plus("Cane-Sword Parry");
  if (hasTrait(p, "ar-gout") && skill === "survival" && (g.weather.id === "rain" || g.weather.id === "clear")) minus("Port-Wine Twinge");
  if (g.season === "equinox" && site.type === "port" && (opts.ward || opts.cleanse)) plus("Equinox Gale");
  if (g.season === "ninebells" && site.type === "sacred" && (stat === "WIL" || skill === "occult")) plus("Fog of Nine Bells");
  if (hasTrait(p, "in-warrant") && (skill === "investigation" || skill === "intimidation") && !p.flags.includes(`in-warrant:${g.act}`)) {
    const inf = g.infamy[area]?.[p.id] ?? 0;
    if (inf > 0) plus("Signed Magistrate's Warrant", inf);
  }
  void dark;
  return delta;
}

function consumeV1412RollFlags(g: Game, p: Player, stat: Stat, skill: SkillId | undefined, ctx: RollCtx) {
  const site = siteOf(p.site);
  const confront = ctx.type === "confront" || ctx.type === "horror" || ctx.type === "antagonist";
  if (hasTrait(p, "sm-lighter") && skill === "intimidation" && confront && (site.type === "port" || site.type === "rookery") && !p.flags.includes(`sm-lighter:${g.act}`)) p.flags.push(`sm-lighter:${g.act}`);
  if (hasTrait(p, "in-constable") && skill === "streetwise" && ctx.type === "site" && isLondon(areaOf(p.site)) && !p.flags.includes(`in-constable:${g.day}`)) p.flags.push(`in-constable:${g.day}`);
  if (hasTrait(p, "ag-ledger") && skill === "deception" && (site.type === "society" || areaOf(p.site) === "city") && !p.flags.includes(`ag-ledger:${g.act}`)) p.flags.push(`ag-ledger:${g.act}`);
  if (hasTrait(p, "sc-footnote") && stat === "INT" && ctx.type === "site" && !p.flags.includes(`sc-footnote:${g.act}`)) p.flags.push(`sc-footnote:${g.act}`);
  if (hasTrait(p, "nv-proofs") && stat === "CHA" && (ctx.type === "face" || ctx.type === "encounter") && !p.flags.includes(`nv-proofs:${g.act}`)) p.flags.push(`nv-proofs:${g.act}`);
  if (hasTrait(p, "in-warrant") && (skill === "investigation" || skill === "intimidation") && !p.flags.includes(`in-warrant:${g.act}`)) p.flags.push(`in-warrant:${g.act}`);
}

function applyV1412FullSuccess(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", ctx: RollCtx, notes: string[]) {
  if (outcome !== "full") return;
  const skill = approach.test?.skill;
  if (hasTrait(p, "dl-box") && skill === "etiquette" && !p.flags.includes(`dl-box:${g.act}`)) {
    p.flags.push(`dl-box:${g.act}`);
    addStanding(g, p, "mayfair", 1, true);
    notes.push("Box at Covent Garden: +1 Standing in Mayfair.");
  }
  if (hasTrait(p, "sg-fence") && areaOf(p.site) === "docks" && !p.flags.includes(`sg-fence:${g.act}`)) {
    p.flags.push(`sg-fence:${g.act}`);
    p.shillings += 2;
    notes.push("Limehouse Fence: +2s.");
  }
  if (hasTrait(p, "rp-source") && ctx.type === "site" && !p.flags.includes(`rp-source:${g.act}`)) {
    p.flags.push(`rp-source:${g.act}`);
    gainEv(g, p, "T", 1);
    notes.push("Back-Bench Whisper: +1 Testimony.");
  }
}

function noteReagentSpent(g: Game, p: Player) {
  const flag = `reagent-spent:${g.day}`;
  if (!p.flags.includes(flag)) p.flags.push(flag);
}

function part3TraitScoreMods(
  g: Game,
  p: Player,
  stat: Stat,
  skill: SkillId | undefined,
  opts: {
    force?: boolean;
    hazard?: boolean;
    human?: boolean;
    encounter?: boolean;
    confront?: boolean;
    horror?: boolean;
    friendly?: boolean;
    hire?: boolean;
    face?: boolean;
    evade?: boolean;
  },
  forYou: string[],
  against: string[],
): number {
  const site = siteOf(p.site);
  const area = areaOf(p.site);
  let delta = 0;
  const plus = (label: string, n = 1) => { delta += n; forYou.push(`${label} (+${n})`); };
  const minus = (label: string, n = 1) => { delta -= n; against.push(`${label} (−${n})`); };
  const dark = afterDark(p) || g.flags.includes("lamplit");
  const confront = !!opts.confront || !!opts.horror;

  if (hasTrait(p, "dl-coach") && skill === "streetwise" && (opts.hire || !!site.market)) plus("Private Brougham");
  if (hasTrait(p, "dl-opera") && site.type === "society" && (stat === "PER" || skill === "investigation")) plus("Opera-Glass Eye");
  if (hasTrait(p, "dl-patron") && stat === "INT" && (site.type === "society" || site.type === "institution")) plus("Silent Patron");
  if (hasTrait(p, "dl-scandal") && stat === "CHA" && area === "mayfair") minus("Whispered Scandal");
  if (hasTrait(p, "dl-corset") && ((stat === "STR" && (!!opts.force || confront)) || skill === "survival")) minus("Tight-Laced Breath");
  if (hasTrait(p, "dl-gossip") && skill === "stealth" && isLondon(area)) minus("Too Well Known");

  if (hasTrait(p, "nv-galley") && skill === "investigation" && site.type === "institution") plus("Publisher's Advance");
  if (hasTrait(p, "nv-shorthand") && skill === "investigation" && (site.type === "institution" || site.type === "ruin")) plus("Shorthand Margin");
  if (hasTrait(p, "nv-candle") && stat === "PER" && dark) plus("Midnight Desk");
  if (hasTrait(p, "nv-pseudonym") && skill === "deception" && site.type === "society") plus("Nom de Plume");
  if (hasTrait(p, "nv-correspondent") && skill === "ancient") plus("Foreign Correspondent");
  if (hasTrait(p, "nv-occult-eye") && skill === "occult") plus("Proofreader of the Unseen");
  if (hasTrait(p, "nv-salon-reader") && stat === "CHA" && site.type === "institution") plus("Reading-Room Regular");
  if (hasTrait(p, "nv-epilogue") && (skill === "investigation" || skill === "occult") && opts.encounter) plus("Second Draft");
  if (hasTrait(p, "nv-inkstained") && skill === "etiquette" && site.type === "society") minus("Ink-Stained Sleeves");
  if (hasTrait(p, "nv-insomnia") && stat === "WIL" && !safeHere(g, p)) minus("The Unfinished Chapter");
  if (hasTrait(p, "nv-frail") && stat === "STR" && confront) minus("Consumptive Cough");
  if (hasTrait(p, "nv-deadline") && skill === "investigation" && (g.day === 3 || g.day === 6)) minus("Serial Deadline");
  if (hasTrait(p, "nv-haunted-pen") && (skill === "occult" || skill === "ancient") && g.terror >= 8) minus("Automatic Writing");
  if (hasTrait(p, "nv-bad-reviews") && stat === "CHA" && area === "city") minus("Pan in the Quarterly");
  if (hasTrait(p, "nv-clumsy") && skill === "firearms") minus("Unsteady with Iron");
  if (hasTrait(p, "nv-obsession") && opts.evade && confront) minus("Must See the Ending");

  if (hasTrait(p, "br-brief") && skill === "etiquette" && area === "city") plus("Retainer Fee");
  if (hasTrait(p, "br-cross") && (skill === "deception" || stat === "CHA") && (site.type === "society" || site.type === "institution" || opts.face || opts.human)) plus("Cross-Examination");
  if (hasTrait(p, "br-chambers") && stat === "WIL" && area === "city") plus("Chambers Key");
  if (hasTrait(p, "br-precedent") && site.type === "institution" && (skill === "ancient" || stat === "LOR")) plus("Ancient Precedent");
  if (hasTrait(p, "br-subpoena") && skill === "investigation") plus("Writ of Subpoena");
  if (hasTrait(p, "br-bail") && skill === "etiquette") plus("Bail & Recognizance");
  if (hasTrait(p, "br-clerk") && stat === "PER" && area === "city") plus("Devoted Junior Clerk");
  if (hasTrait(p, "br-stoneface") && stat === "WIL" && (confront || site.type === "society" || !!opts.human)) plus("Bench Composure");
  if (hasTrait(p, "br-billable") && skill === "etiquette" && area === "city") minus("Chambers Overhead");
  if (hasTrait(p, "br-paperwork") && skill === "streetwise" && (site.type === "rookery" || area === "docks")) minus("Strict Procedure");
  if (hasTrait(p, "br-sceptic") && skill === "occult" && g.terror < 8) minus("Rationalist to a Fault");
  if (hasTrait(p, "br-enemies") && stat === "CHA" && area === "city") minus("Old Opposing Counsel");
  if (hasTrait(p, "br-wig") && (stat === "STR" || skill === "survival")) minus("Soft Hands");
  if (hasTrait(p, "br-oath") && (skill === "stealth" || skill === "streetwise")) minus("Officer of the Court");
  if (hasTrait(p, "br-gout") && skill === "survival" && isLondon(area)) minus("Port-Wine Gout");
  if (hasTrait(p, "br-sealed") && stat === "WIL" && holdsWhispering(p)) minus("The Sealed Brief");

  if (hasTrait(p, "sr-stage") && skill === "deception" && (site.type === "society" || site.type === "rookery")) plus("Stage Presence");
  if (hasTrait(p, "sr-backstage") && (skill === "streetwise" || skill === "stealth") && area === "southwark") plus("Backstage Pass");
  if (hasTrait(p, "sr-encore") && (stat === "CHA" || skill === "deception") && opts.friendly) plus("Bouquet at the Stage Door");
  if (hasTrait(p, "sr-breath") && (skill === "mesmerism" || (stat === "WIL" && (!!opts.horror || confront)))) plus("Trained Diaphragm");
  if (hasTrait(p, "sr-eyes") && stat === "PER" && dark) plus("Footlight Gaze");
  if (hasTrait(p, "sr-understudy") && skill === "etiquette") plus("Quick Change");
  if (hasTrait(p, "sr-understudy") && opts.evade && confront && !p.flags.includes("sr-change-act")) plus("Quick Change", 2);
  if (hasTrait(p, "sr-locket") && skill === "mesmerism") plus("Velvet Reticule");
  if (hasTrait(p, "sr-patronage") && stat === "INT" && site.type === "society") plus("Box-Seat Admirer");
  if (hasTrait(p, "sr-limelight") && skill === "stealth" && isLondon(area) && area !== "southwark") minus("Known Face in the Pit");
  if (hasTrait(p, "sr-jealousy") && stat === "CHA" && area === "southwark") minus("Rival Primadonna");
  if (hasTrait(p, "sr-voice") && stat === "CHA" && g.weather.id === "fog") minus("Hoarse in the Fog");
  if (hasTrait(p, "sr-fragile") && stat === "STR" && (confront || skill === "survival")) minus("Glass-Slipper Step");
  if (hasTrait(p, "sr-curtain") && stat === "CHA" && p.evidence.T <= 0) minus("Waiting for Applause");
  if (hasTrait(p, "sr-unlettered") && skill === "ancient") minus("No Time for Latin");
  if (hasTrait(p, "sr-debt") && skill === "etiquette" && area === "mayfair") minus("Wardrobe Account");
  if (hasTrait(p, "sr-balcony") && stat === "WIL" && g.terror >= 10) minus("The Empty Balcony");

  if (hasTrait(p, "sm-iron") && skill === "survival") plus("Iron Constitution");
  if (hasTrait(p, "sm-wharf") && skill === "streetwise" && (site.type === "port" || area === "docks")) plus("Wharf Foreman's Nod");
  if (hasTrait(p, "sm-brace") && stat === "WIL" && confront) plus("Shoulder to the Door");
  if (hasTrait(p, "sm-parlor") && (skill === "etiquette" || stat === "CHA") && site.type === "society") minus("Out of Place in Silk");
  if (hasTrait(p, "sm-scar") && stat === "PER" && p.health <= 3) minus("Old Chain-Wound");
  if (hasTrait(p, "sm-superstitious") && skill === "occult") minus("Salt Over the Shoulder");

  if (hasTrait(p, "cp-watch") && (skill === "intimidation" || (stat === "CHA" && (site.type === "port" || !!p.companion)))) plus("Quarterdeck Bearing");
  if (hasTrait(p, "cp-sextant") && skill === "survival" && !isLondon(area)) plus("Brass Sextant");
  if (hasTrait(p, "cp-locker") && stat === "STR" && confront) plus("Bosun's Locker");
  if (hasTrait(p, "cp-frostbite") && skill === "survival" && (g.weather.id === "clear" || area === "polar")) minus("Franklin's Chill");
  if (hasTrait(p, "cp-court") && skill === "etiquette" && (site.type === "society" || site.type === "institution")) minus("Admiralty Inquiry");
  if (hasTrait(p, "cp-ghostcrew") && stat === "WIL" && g.terror >= 9) minus("The Watch Below");

  if (hasTrait(p, "ar-signet") && skill === "deception" && (site.type === "society" || site.type === "institution")) plus("Signet of the House");
  if (hasTrait(p, "ar-duelist") && confront && (skill === "firearms" || stat === "STR")) plus("Continental Fencing");
  if (hasTrait(p, "ar-library") && (skill === "ancient" || stat === "LOR") && (site.type === "ruin" || site.type === "society")) plus("Country-House Library");
  if (hasTrait(p, "ar-valet") && skill === "streetwise" && isLondon(area)) plus("Discreet Valet");
  if (hasTrait(p, "ar-heirloom-eye") && skill === "investigation" && (site.type === "ruin" || !!site.market)) plus("Collector's Provenance");
  if (hasTrait(p, "ar-bloodline") && stat === "WIL") plus("Old Blood, Cold Nerve");
  if (hasTrait(p, "ar-patron") && stat === "PER" && site.type === "society") plus("Club Committee");
  if (hasTrait(p, "ar-estate") && skill === "etiquette" && (site.type === "society" || !!site.market)) plus("Mortgaged Consols");
  if (hasTrait(p, "ar-name") && stat === "CHA" && area === "mayfair") minus("Blackballed at White's");
  if (hasTrait(p, "ar-slums") && skill === "streetwise" && (site.type === "rookery" || area === "whitechapel")) minus("Silk in the Rookery");
  if (hasTrait(p, "ar-pride") && skill === "stealth") minus("Will Not Run");
  if (hasTrait(p, "ar-creditors") && stat === "CHA" && p.shillings >= 8) minus("Creditors at the Door");
  if (hasTrait(p, "ar-portrait") && stat === "WIL" && area === "mayfair" && g.terror >= 8) minus("The Watching Ancestor");
  if (hasTrait(p, "ar-soft") && skill === "survival" && !isLondon(area)) minus("Never Carried a Pack");
  if (hasTrait(p, "ar-snub") && stat === "CHA" && opts.hire) minus("Haughty Tone");
  if (hasTrait(p, "ar-laudanum") && skill === "medicine") minus("Parlor Laudanum");

  if (p.flags.includes("art-darling-plus") && (stat === "CHA" || skill === "etiquette")) plus("The Calling Card");
  if (p.flags.includes("art-novelist-plus") && (skill === "occult" || skill === "investigation")) plus("Ink & Candlelight");
  if (p.flags.includes("art-barrister-plus") && (skill === "deception" || skill === "investigation")) plus("Point of Order");
  if (p.flags.includes("art-siren-plus") && (stat === "CHA" || skill === "seduction" || skill === "deception")) plus("Hold the Room");
  if (p.flags.includes("art-strongman-plus") && (stat === "STR" || opts.force || confront)) plus("Heave the Chain");
  if (p.flags.includes("art-captain-plus") && (skill === "navigation" || skill === "survival")) plus("Dead Reckoning");

  return delta;
}

function consumePart3ArtPlus(p: Player, stat: Stat, skill: SkillId | undefined, ctx: RollCtx, approach: Approach) {
  const confront = ctx.type === "confront" || ctx.type === "horror" || ctx.type === "antagonist";
  if (p.flags.includes("art-darling-plus") && (stat === "CHA" || skill === "etiquette")) p.flags = p.flags.filter((f) => f !== "art-darling-plus");
  if (p.flags.includes("art-novelist-plus") && (skill === "occult" || skill === "investigation")) p.flags = p.flags.filter((f) => f !== "art-novelist-plus");
  if (p.flags.includes("art-barrister-plus") && (skill === "deception" || skill === "investigation")) p.flags = p.flags.filter((f) => f !== "art-barrister-plus");
  if (p.flags.includes("art-siren-plus") && (stat === "CHA" || skill === "seduction" || skill === "deception")) p.flags = p.flags.filter((f) => f !== "art-siren-plus");
  if (p.flags.includes("art-strongman-plus") && (stat === "STR" || approach.id === "force" || confront)) p.flags = p.flags.filter((f) => f !== "art-strongman-plus");
  if (p.flags.includes("art-captain-plus") && (skill === "navigation" || skill === "survival")) p.flags = p.flags.filter((f) => f !== "art-captain-plus");
}

function applyPart3AfterTest(g: Game, p: Player, approach: Approach, outcome: "full" | "complicated" | "failure", ctx: RollCtx, notes: string[]) {
  const skill = approach.test?.skill;
  const stat = approach.test?.stat;
  if (p.traits.includes("nv-occult-eye") && outcome === "complicated" && skill === "occult" && !p.flags.includes("nv-proof-day")) {
    p.flags.push("nv-proof-day");
    gainEv(g, p, "A", 1);
    notes.push("Proofreader of the Unseen: +1 Arcane.");
  }
  if (p.traits.includes("nv-epilogue") && outcome === "failure" && (skill === "investigation" || skill === "occult") && !p.flags.includes("nv-draft-act")) {
    p.flags.push("nv-draft-act");
    gainEv(g, p, "T", 1);
    notes.push("Second Draft: +1 Testimony.");
  }
  if (p.traits.includes("nv-haunted-pen") && outcome === "full" && (skill === "occult" || skill === "ancient") && g.terror >= 8 && !p.flags.includes("nv-pen-day")) {
    p.flags.push("nv-pen-day");
    hurt(g, p, 0, 1);
    notes.push("Automatic Writing: −1 Sanity.");
  }
  if (p.traits.includes("br-subpoena") && outcome === "full" && skill === "investigation" && !p.flags.includes("br-subpoena-day")) {
    p.flags.push("br-subpoena-day");
    gainEv(g, p, "T", 1);
    notes.push("Writ of Subpoena: +1 Testimony.");
  }
  if (p.traits.includes("br-oath") && outcome === "complicated" && (skill === "stealth" || skill === "streetwise")) {
    const area = areaOf(p.site);
    const box = g.infamy[area] ?? {};
    g.infamy[area] = box;
    const before = box[p.id] ?? 0;
    box[p.id] = Math.min(3, before + 1);
    if ((box[p.id] ?? 0) > before) noteInfamyGain(g, p, area);
    notes.push("Officer of the Court: +1 Infamy.");
  }
  if (p.traits.includes("sr-encore") && outcome === "full" && (stat === "CHA" || skill === "deception") && !p.flags.includes("sr-encore-day")) {
    p.flags.push("sr-encore-day");
    p.shillings += 1;
    notes.push("Bouquet at the Stage Door: +1s.");
  }
  if (p.traits.includes("sr-balcony") && outcome === "failure" && stat === "WIL" && g.terror >= 10) {
    hurt(g, p, 0, 1);
    notes.push("The Empty Balcony: −1 Sanity.");
  }
  if (p.traits.includes("cp-sextant") && outcome === "full" && skill === "survival" && !isLondon(areaOf(p.site)) && !p.flags.includes("cp-sextant-act")) {
    p.flags.push("cp-sextant-act");
    gainEv(g, p, "C", 1);
    notes.push("Brass Sextant: +1 Chart.");
  }
  void ctx;
}

function applyPart3Land(g: Game, p: Player) {
  const site = siteOf(p.site);
  if (p.traits.includes("dl-patron") && (site.type === "society" || site.type === "institution") && !p.flags.includes("dl-patron-act")) {
    p.flags.push("dl-patron-act");
    p.shillings += 3;
    log(g, "Silent Patron: +3s.");
  }
  if (p.traits.includes("ar-estate") && isLondon(site.area) && (!!site.market || site.type === "society") && !p.flags.includes("ar-estate-act")) {
    p.flags.push("ar-estate-act");
    p.shillings += 4;
    log(g, "Mortgaged Consols: +4s.");
  }
  if (p.traits.includes("nv-correspondent") && !isLondon(site.area) && !p.flags.includes("nv-corr-act")) {
    p.flags.push("nv-corr-act");
    gainEv(g, p, "C", 1);
    log(g, "Foreign Correspondent: +1 Chart.");
  }
}

function consumeLastLead(g: Game, p: Player, approach: Approach, ctx: RollCtx, notes: string[]) {
  if (!g.lastLead || g.lastLead.consumed || p.site !== g.lastLead.siteId) return;
  const investigate = approach.test?.skill === "investigation" || approach.id === "investigate";
  const confront = ctx.type === "confront" || ctx.type === "horror" || ctx.type === "antagonist";
  if (!investigate && !confront) return;
  g.lastLead = { ...g.lastLead, consumed: true };
  const line = `Last Lead spent at ${siteOf(p.site).name}: ${g.lastLead.fallenName}'s final notes guided your hand (+1).`;
  notes.push(line);
  log(g, line);
}

const CURIO_STALL_NAMES: Record<string, string> = {
  whitechapel: "Whitechapel Pawnbroker's Tray",
  docks: "Limehouse Dockside Locker",
  city: "Temple Antiquary's Box",
  mayfair: "Mayfair Estate Table",
  southwark: "Southwark Stage-Door Trunk",
};

const DAILY_CURIO_POOL: readonly { itemId: string; price: number }[] = [
  { itemId: "salts", price: 1 },
  { itemId: "lantern", price: 2 },
  { itemId: "laudanum", price: 2 },
  { itemId: "chalk", price: 2 },
  { itemId: "cane", price: 2 },
  { itemId: "lens", price: 3 },
];

export function dailyCurioForSite(
  g: Game,
  siteId: string,
): { itemId: string; price: number; stallName: string; sold: boolean } | null {
  const site = SITE_BY_ID[siteId];
  if (!site || !site.market || !isLondon(site.area)) return null;
  const valid = DAILY_CURIO_POOL.filter((c) => !!itemDef(c.itemId));
  if (!valid.length) return null;
  const key = `${g.seed}:${g.day}:${siteId}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const pick = valid[Math.abs(h) % valid.length]!;
  const p = g.players[g.active];
  const sold = !!p?.flags.includes(`curio-bought-${siteId}`);
  const def = itemDef(pick.itemId);
  const fairPrice = def ? Math.min(pick.price, Math.max(1, def.cost)) : pick.price;
  return {
    itemId: pick.itemId,
    price: fairPrice,
    stallName: CURIO_STALL_NAMES[site.area] ?? "London Curio Stall",
    sold,
  };
}

export function buyDailyCurio(g0: Game): Game {
  if (hasSetAsideEncounter(g0)) {
    const held = clone(g0);
    held.notice = "Finish the encounter first.";
    return held;
  }
  const g = clone(g0);
  const p = g.players[g.active];
  if (!p) return g0;
  const curio = dailyCurioForSite(g, p.site);
  if (!curio || curio.sold) return g0;
  const def = itemDef(curio.itemId);
  if (!def) return g0;
  if (p.shillings < curio.price) return g0;
  if (p.items.filter((i) => !i.legacy).length >= carryLimit(p)) return g0;
  if (!payMarketHour(g, p)) return g0;
  loseMoney(p, curio.price);
  p.items.push({ id: curio.itemId, uses: def.uses });
  p.flags.push(`curio-bought-${p.site}`);
  log(g, `Daily Curio Stall (${curio.stallName}): bought ${def.name} for ${curio.price}s.`);
  return g;
}

export function passDayReminder(g: Game): string | null {
  const bits: string[] = [];
  if (g.season === "comet") bits.push("The Comet of '56: −1 to tonight's Night Roll d20");
  else if (g.season === "cholera") bits.push("The Cholera Fog: Exposed lodging taxes +1 extra Health");
  else if (g.season === "freeze") bits.push("The Thames Freeze: River +1h; Foreshore frozen crossing 1h, 0s");
  else if (g.season === "dissolution") bits.push("Parliament Dissolution: Tense Society/Institution Hostiles +1 Peril");
  else if (g.season === "equinox") bits.push("Equinox Gale: river-district walks +1 Hour; Ward & Cleanse at Port sites +1");
  else if (g.season === "ninebells") bits.push("Fog of Nine Bells: Thick Fog +1 day; Sacred Willpower/Occult +1");
  const bloc = g.blocTension?.active ? g.blocTension.label : null;
  if (bloc) bits.push(`Bloc Tension active: ${bloc}`);
  const lockedNames = LONDON_DISTRICTS.filter((a) => isDistrictLockedDown(g, a)).map((a) => AREA_NAME[a] ?? a);
  if (lockedNames.length) bits.push(`District Lockdown: ${lockedNames.join(", ")} (Walks +1h, Market +1s)`);
  if (g.act >= 3 || g.terror >= 10 || g.flags.includes("forced-reckoning")) bits.push(endingForecast(g));
  return bits.length ? bits.join(" · ") : null;
}

export function faceRegardLine(p: Player, faceId: string): string | null {
  const def = FACE_BY_ID[faceId as FaceId];
  const mem = faceMemoryOf(p, faceId);
  if (!def || !mem) return null;
  return mem === "warm" ? `${def.short} remembers your kindness.` : `${def.short} remembers how you pressed.`;
}

type EvidenceKey = "T" | "F" | "A" | "C";

function exchangeOpen(g: Game, p: Player) {
  if (g.phase !== "day" || !p.alive || p.passed || p.atSea || hasSetAsideEncounter(g)) return false;
  const s = siteOf(p.site);
  if (s.type !== "society" && s.type !== "institution") return false;
  if (p.flags.includes(`evidence-trade:act${g.act}`)) return false;
  return (["T", "F", "A", "C"] as const).some((k) => p.evidence[k] >= 2);
}

export function exchangeBreaksCasebook(p: Player, give: EvidenceKey, receive: EvidenceKey): boolean {
  if (give === receive || p.evidence[give] < 2) return false;
  const before = caseSets(p);
  const next = { ...p, evidence: { ...p.evidence, [give]: p.evidence[give] - 2, [receive]: p.evidence[receive] + 1 } };
  return before > 0 && caseSets(next) < before;
}

export function confirmExchange(g0: Game, give: string, receive: string): Game {
  return vpCall(g0, () => confirmExchangeNow(g0, give, receive));
}

function confirmExchangeNow(g0: Game, give: string, receive: string): Game {
  const g = clone(g0);
  if (g.modal?.kind !== "exchange") return g0;
  const p = P(g);
  const keys: EvidenceKey[] = ["T", "F", "A", "C"];
  if (!keys.includes(give as EvidenceKey) || !keys.includes(receive as EvidenceKey)) return g0;
  const from = give as EvidenceKey;
  const to = receive as EvidenceKey;
  if (!exchangeOpen(g, p) || from === to || p.evidence[from] < 2) return g0;
  const beforeSets = caseSets(p);
  p.evidence[from] -= 2;
  p.evidence[to] += 1;
  const afterSets = caseSets(p);
  if (afterSets < beforeSets) {
    for (let i = 0; i < beforeSets - afterSets; i++) noteCause(p, "casebooks", -3, "−3 Deeds: your Casebook set is no longer complete");
  } else if (afterSets > beforeSets) {
    for (let i = 0; i < afterSets - beforeSets; i++) noteCause(p, "casebooks", 3, "+3 Deeds: your Casebook set is complete");
  }
  const flag = `evidence-trade:act${g.act}`;
  if (!p.flags.includes(flag)) p.flags.push(flag);
  log(g, `${p.name} exchanges 2 ${evidenceKind(from)} for 1 ${evidenceKind(to)}.`);
  g.modal = null;
  return g;
}

export function prepareSkill(g0: Game, skill: string): Game {
  const g = clone(g0);
  if (g.modal?.kind !== "prepare" || g.phase !== "day") return g0;
  const p = P(g);
  const id = skill as SkillId;
  if (!SKILL_NAME[id] || p.hours < 1 || p.flags.includes(`prepare-used:${g.day}`) || preparedSkillOf(p)) return g0;
  takeHours(g, p, 1);
  p.flags = p.flags.filter((f) => !f.startsWith("prepared:"));
  p.flags.push(`prepare-used:${g.day}`);
  p.flags.push(`prepared:${id}`);
  const name = SKILL_NAME[id];
  log(g, `${p.name} prepares ${name}. −1 Hour. Next ${name} test: +1.`);
  g.modal = null;
  return g;
}

export function faceMemoryLine(g: Game, faceId: string, p: Player): string | null {
  const fallen = g.players.find((pl) => !pl.alive);
  const banishedAny = g.flags.some((f) => f.startsWith("scar:") && f.endsWith(":banished"));
  const highTerror = g.terror >= 10;
  const lockedArea = LONDON_DISTRICTS.find((a) => isDistrictLockedDown(g, a));
  const key = faceId.toLowerCase();
  const cab = key.includes("cab") || key === "crouch";
  const flower = key.includes("flower") || key === "finch";
  const curate = key.includes("curate") || key === "holt";
  const pawn = key.includes("pawn") || key === "brass";

  if (cab) {
    if (fallen) return "Your friend left his umbrella in my cab. I'd rather not keep yours too.";
    if (highTerror) return "The horses won't take the Embankment after dark, guv'nor. Keep your fare ready.";
    if (lockedArea) return `Peelers turned my hansom back at ${AREA_NAME[lockedArea]}. Best go by river if you can.`;
    if (banishedAny) return "Drivers down at the rank say the fog lifted off those cobbles after you left.";
    if (p.pastId) return "You've got the look of someone who's ridden out of worse neighbourhoods than this.";
    return null;
  }
  if (flower) {
    if (highTerror) return "I'm shutting the shutters early tonight, sir. Even the flowers won't open.";
    if (fallen) return "I laid a sprig of rosemary by the kerb for your companion. No charge.";
    if (banishedAny) return "The frost-blight came off my violets this morning — folks say you had a hand in it.";
    if (lockedArea) return `Nobody's buying posies out of ${AREA_NAME[lockedArea]} with the cordons up.`;
    return null;
  }
  if (curate) {
    if (banishedAny) return "Word reached the vestry about what you did in the streets. The parish is quieter for it.";
    if (fallen) return "Your predecessor's name is still on the parish roll. I kept a candle lit by the rail.";
    if (highTerror) return "The bell-rope feels cold even at noon. Walk carefully between the lamps.";
    if (p.pastId) return "A parish remembers what a man brings through its porch, whether he speaks of it or not.";
    return null;
  }
  if (pawn) {
    if (highTerror) return "I'm bolting the grill at four o'clock. Folks are pawning silver just to buy passage out of town.";
    if (fallen) return "Your friend's pocket-watch never came across my counter, thank mercy. Keep yours buttoned.";
    if (lockedArea) return `Half my regulars from ${AREA_NAME[lockedArea]} can't cross the cordon — prices are stiff tonight.`;
    if (banishedAny) return "Strange trinkets stopped turning up in my tray after your little bit of work. Good for business.";
    return null;
  }
  return null;
}

export type JournalSegment =
  | { kind: "text"; text: string }
  | { kind: "del"; struck: string; replacement: string };

const TERROR_STRIKE_MAP: readonly [RegExp, string, string][] = [
  [/\bfog\b/i, "fog", "city"],
  [/\bbanished\b/i, "banished", "drove back"],
  [/\bgas-lamp\b/i, "gas-lamp", "river-stairs"],
  [/\bshadow\b/i, "shadow", "listener"],
  [/\bshadows\b/i, "shadows", "watchers"],
  [/\bquiet\b/i, "quiet", "holding its breath"],
  [/\bdoorway\b/i, "doorway", "threshold"],
  [/\bstranger\b/i, "stranger", "familiar face"],
  [/\bnight\b/i, "night", "tide"],
  [/\bstreet\b/i, "street", "corridor"],
];

export function formatJournalEntry(text: string, terror: number): JournalSegment[] {
  if (terror < 10) return [{ kind: "text", text }];
  for (const [rx, _word, replacement] of TERROR_STRIKE_MAP) {
    const m = rx.exec(text);
    if (!m || m.index === undefined) continue;
    const hit = m[0];
    if (/^[A-Z]/.test(hit) && m.index > 0) continue;
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + hit.length);
    if (/\d$/.test(before) || /^\d/.test(after)) continue;
    const out: JournalSegment[] = [];
    if (before) out.push({ kind: "text", text: before });
    out.push({ kind: "del", struck: hit, replacement });
    if (after) out.push({ kind: "text", text: after });
    return out;
  }
  return [{ kind: "text", text }];
}

export function cityWhisper(g: Game): string {
  const locked = LONDON_DISTRICTS.find((a) => isDistrictLockedDown(g, a));
  if (locked) {
    return `Constables have chained the side-lanes around ${AREA_NAME[locked]} until the magistrates say otherwise.`;
  }
  const omenArea = g.omenSite ? SITE_BY_ID[g.omenSite]?.area : undefined;
  if (omenArea === "whitechapel") {
    return "Constables doubled along Whitechapel after three lanterns went out at once.";
  }
  if (omenArea === "southwark") {
    return "Bargemen off Southwark swear the river-bells tolled an extra stroke before dawn.";
  }
  if (omenArea === "docks") {
    return "Customs clerks at Wapping found every chalk tally wiped clean on the warehouse doors.";
  }
  if (omenArea === "city") {
    return "Night watchmen around the Royal Exchange report footsteps echoing under locked paving-stones.";
  }
  if (omenArea === "mayfair") {
    return "Footmen in Belgravia drew the velvet curtains early after the gas-mantles burned green.";
  }
  const activeBloc = g.blocTension?.active ? g.blocTension : null;
  if (activeBloc) {
    return "Whispers at the Carlton Club say the Foreign Office is burning dispatches before noon.";
  }
  if (g.terror >= 6) {
    return "A pawnbroker in Southwark has stopped taking silver with foreign hallmarks.";
  }
  return "Early milk-carts rattled down Fleet Street before the fog could settle on the gutters.";
}

export function debugSetSeason(g0: Game, id: "freeze" | "dissolution" | "equinox" | "ninebells"): Game {
  return debugSeason(g0, id);
}

export function debugLockdownWhitechapel(g0: Game): Game {
  const g = clone(g0);
  const sites = SITES.filter((s) => s.area === "whitechapel" && (!s.hidden || g.hidden[s.id])).slice(0, 3);
  for (const s of sites) {
    if (g.sites[s.id]) g.sites[s.id]!.state = "blighted";
    markDistrictWorsened(g, s.id);
  }
  log(g, "Debug: Whitechapel lockdown set.");
  return g;
}

export function debugRestoreWhitechapel(g0: Game): Game {
  const g = clone(g0);
  const flag = `worsened:${g.act}:whitechapel`;
  if (!g.flags.includes(flag)) g.flags.push(flag);
  for (const s of SITES.filter((x) => x.area === "whitechapel" && (!x.hidden || g.hidden[x.id]))) {
    if (g.sites[s.id]) g.sites[s.id]!.state = "normal";
  }
  log(g, "Debug: Whitechapel restored for District Held.");
  return g;
}

export function debugStampLivingScars(g0: Game): Game {
  const g = clone(g0);
  const p = P(g);
  if (!p) return g0;
  recordSiteScar(g, p.site, "banished");
  recordSiteScar(g, p.site, "riot");
  log(g, "Debug: living scars stamped.");
  return g;
}

export function debugWardOmenSite(g0: Game): Game {
  const g = clone(g0);
  const id = g.omenSite;
  if (!id || !g.sites[id]) return g0;
  g.sites[id]!.ward = true;
  const p = P(g);
  if (p) stampWardPlacer(g, id, p.id);
  markSiteScar(g, id, "warded");
  log(g, "Debug: ward placed on the Omen site.");
  return g;
}

export function itemDef(id: string) {
  return ITEMS.find((i) => i.id === id);
}
export function relicDef(id: string) {
  return RELICS.find((r) => r.id === id);
}
