export type Stat = "STR" | "CHA" | "LOR" | "PER" | "INT" | "WIL";

export type SkillId =
  | "ancient"
  | "deception"
  | "etiquette"
  | "firearms"
  | "forensics"
  | "intimidation"
  | "investigation"
  | "medicine"
  | "mesmerism"
  | "navigation"
  | "occult"
  | "seduction"
  | "stealth"
  | "streetwise"
  | "survival";

export type SiteStateName =
  | "normal"
  | "tense"
  | "blighted"
  | "infested"
  | "abandoned"
  | "corrupted"
  | "sanctified";

export type Category = "friendly" | "hostile" | "favorable" | "unfavorable";

export type RouteType = "street" | "walk" | "river" | "rail" | "packet" | "steam" | "expedition";

export type SiteType =
  | "rookery"
  | "society"
  | "institution"
  | "sacred"
  | "necropolis"
  | "port"
  | "ruin"
  | "wilderness";

export type Emotion = "hopeful" | "calm" | "anxious" | "fearful" | "desperate" | "broken";

export interface Cost {
  s?: number;
  T?: number;
  F?: number;
  A?: number;
  C?: number;
  R?: number;
  health?: number;
  sanity?: number;
}

export interface Toll {
  hours?: number;
  spend?: Cost;
  reagents?: number;
  arcane?: number;
  shillings?: number;
  log?: string;
}

export type Eff =
  | {
      op: "res";
      s?: number;
      T?: number;
      F?: number;
      A?: number;
      C?: number;
      R?: number;
      health?: number;
      sanity?: number;
      /** A sanity loss that Isolation does not increase. */
      flat?: boolean;
      xp?: number;
      vp?: number;
      pvp?: number;
      taint?: number;
      hours?: number;
    }
  | { op: "standing"; n: number }
  | { op: "infamy"; n: number }
  | { op: "site"; steps: number }
  | { op: "terror"; n: number }
  | { op: "relic" }
  | { op: "item"; id: string; uses?: number }
  | { op: "contact" }
  | { op: "commission" }
  | { op: "mood"; id: string }
  | { op: "bond"; n: number }
  | { op: "clock"; n: number }
  | { op: "journal"; text: string }
  | { op: "flag"; id: string }
  | { op: "healMax"; which: "health" | "sanity" }
  | { op: "loan" }
  | { op: "clearInfamy" }
  | { op: "discover" };

export interface Approach {
  id: string;
  label: string;
  test?: { stat: Stat; skill?: SkillId; diff: 0 | 2 | 3 };
  cost?: Cost;
  full: Eff[];
  complicated: Eff[];
  failure: Eff[];
  /** When set, this is the stake text. Empty effect arrays must not be shown as "nothing changes". */
  stakeText?: { full: string; complicated: string; failure: string };
  /** Shown on a greyed approach. The approach stays visible. */
  blocked?: string;
  /** Player line under the approach label. */
  detail?: string;
}

export interface CardDef {
  id: string;
  title: string;
  category: Category;
  area: string;
  flavor: string;
  act?: 1 | 2 | 3;
  site?: string;
  elsewhere?: string;
  approaches: Approach[];
}

export interface SiteDef {
  id: string;
  name: string;
  area: string;
  city: string;
  type: SiteType;
  start: SiteStateName;
  hidden?: boolean;
  populous?: boolean;
  /** The daytime crowd leaves at 2 Hours or fewer. Isolation only; lodging still uses populous. */
  emptiesAfterDark?: boolean;
  market?: boolean;
  holding?: boolean;
  telegraph?: boolean;
  gateway?: boolean;
  water?: boolean;
  slots: number;
  actionName: string;
  actionHours: 1 | 2 | 3;
  actionText: string;
  approaches: Approach[];
}

export interface Edge {
  a: string;
  b: string;
  type: RouteType;
}

export type PassiveId =
  | "rest_plus"
  | "rest_sanity"
  | "ritual_reagent"
  | "society_standing"
  | "river_free"
  | "confront_hit"
  | "never_isolated_wc"
  | "friendly_coin"
  | "medicine_heal"
  | "investigation_plus"
  | "ward_sanity"
  | "occult_clue"
  | "steam_cut"
  | "hazard_adv"
  | "ancient_clue"
  | "reagent_cheap"
  | "wil_institution"
  | "soak"
  | "deception_clean"
  | "seduction_bond"
  | "lore_ruin"
  | "forensics_plus";

export type RiteId =
  | "mercy"
  | "warrant"
  | "bricks"
  | "bell"
  | "ash"
  | "line"
  | "tide"
  | "room"
  | "headline"
  | "catalogue"
  | "vial"
  | "casefile"
  | "keys"
  | "chapter"
  | "gavel"
  | "anchor"
  | "portrait"
  | "prayer"
  | "brawn"
  | "logbook"
  | "handshake";

export interface StageDef {
  title: string;
  prose: string;
  sites: string[];
  hours: 1 | 2 | 3;
  spend?: Cost;
  approaches: Approach[];
  vp: number;
  parts?: {
    id: string;
    label: string;
    prose: string;
    sites: string[];
    hours: 1 | 2 | 3;
    spend?: Cost;
    approaches: Approach[];
  }[];
}

export interface Profession {
  id: string;
  name: string;
  role: string;
  star: boolean;
  sample: string;
  blurb: string;
  start: string;
  income: 2 | 3 | 4;
  purse: number;
  stats: Record<Stat, number>;
  skills: Partial<Record<SkillId, number>>;
  passives: { id: PassiveId; name: string; text: string }[];
  rite: { id: RiteId; name: string; text: string };
  voice: string;
  weakness: { id: string; text: string };
  strength: { id: string; text: string };
  personal: { title: string; stages: StageDef[] };
}

export interface ImpDef {
  id: string;
  kind: "heart" | "global";
  name: string;
  epithet: string;
  antagonist: string;
  calamity: string;
  stages: StageDef[];
}

export interface ItemDef {
  id: string;
  name: string;
  cost: number;
  uses: number;
  text: string;
  whispering?: boolean;
}

export interface RelicDef {
  id: string;
  name: string;
  region: string;
  text: string;
  whispering?: boolean;
}

export interface HoldingDef {
  id: string;
  name: string;
  site: string;
  cost: number;
  income: number;
  text: string;
}

export interface CompanionDef {
  id: string;
  name: string;
  role: string;
  home: string;
  hire: number;
  skill: SkillId;
  skillValue: number;
  text: string;
  agenda: string;
}

export interface PressureDef {
  id: string;
  name: string;
  text: string;
  deadline: number;
  reward: string;
  ignored: string;
}

export interface CommissionDef {
  id: string;
  name: string;
  patron: string;
  text: string;
  deliver: string[];
  vp: number;
  perk: string;
}

export interface ManifestDef {
  id: string;
  name: string;
  act: 1 | 2;
  threat: number;
  horror: number;
  harm: number;
  tough: number;
  veil: boolean;
  human?: boolean;
  trophy: number;
  text: string;
}

export interface AntDef {
  id: string;
  name: string;
  text: string;
  test: { stat: Stat; skill?: SkillId; diff: 0 | 2 | 3 };
  alt?: { stat: Stat; skill?: SkillId; diff: 0 | 2 | 3 };
  vp: number;
  scheme: "worsen" | "sanity" | "cult" | "health";
}

export interface TraitDef {
  id: string;
  name: string;
  kind: "boon" | "bane" | "quirk";
  text: string;
  /** Band I or Band II. Only the pilot cabinets use this. */
  band?: 1 | 2;
  /** Set on a calling's own cabinet. Left unset for the shared temper. */
  calling?: string;
  /** Primaries or skills this trait names. A boon and a bane may not share one. */
  names?: { stat?: Stat; skill?: SkillId }[];
}

export interface BackstoryDef {
  id: string;
  name: string;
  text: string;
  mods: Partial<Record<Stat, number>>;
  skill?: { id: SkillId; n: number };
  skills?: { id: SkillId; n: number }[];
  purse?: number;
  sanityMax?: number;
  item?: string;
  /** One evidence clue, given at creation. */
  clue?: "T" | "F" | "A" | "C";
}

export interface WeatherDef {
  id: string;
  name: string;
  days: number;
  text: string;
}

export interface Player {
  id: string;
  name: string;
  professionId: string;
  /** 1..3; older saves omit it and default to 1 */
  portraitVariant?: 1 | 2 | 3;
  site: string;
  stats: Record<Stat, number>;
  skills: Partial<Record<SkillId, number>>;
  health: number;
  maxHealth: number;
  sanity: number;
  maxSanity: number;
  hours: number;
  xp: number;
  taint: number;
  shillings: number;
  banked: number;
  loan: number;
  /** Deeds lost if this loan is unpaid. Saves from before v1.322 omit it and owe 4. */
  loanDue?: number;
  /** Borrowed shillings still in the purse. They never count toward the vault deed. */
  floated?: number;
  /** Borrowed shillings that were deposited. They still do not count toward the vault deed. */
  loanVault?: number;
  vp: number;
  personalVp: number;
  evidence: { T: number; F: number; A: number; C: number };
  reagents: number;
  items: { id: string; uses: number; legacy?: boolean }[];
  relics: string[];
  holdings: string[];
  contacts: number;
  companion: null | { id: string; bond: number; emotion: Emotion };
  traits: string[];
  /** Past chosen at creation. Older saves omit it. */
  pastId?: string;
  /** Skill penalties from a past that had no rank left to lower. */
  skillPen?: Partial<Record<SkillId, number>>;
  revealed: boolean;
  personalStage: number;
  commissions: string[];
  perks: string[];
  passed: boolean;
  alive: boolean;
  heir: boolean;
  lastTest: { stat: Stat; skill?: SkillId; action?: string } | null;
  used: {
    site: boolean;
    siteIds: string[];
    decline: boolean;
    reroll: boolean;
    substitute: boolean;
    primary: boolean;
    confidence: boolean;
    rite: boolean;
    occultClue: boolean;
    soak: boolean;
    dose: boolean;
    healTax: boolean;
    /** Read under the lamps and Walk the gallery share one use per Day. */
    sureArcane?: boolean;
  };
  visited: string[];
  portRegions: string[];
  chartRegions: string[];
  necroT: string[];
  societyCities: string[];
  londonBanished: number;
  flags: string[];
  journal: { day: number; text: string }[];
  atSea: boolean;
}

export interface SiteRuntime {
  state: SiteStateName;
  ward: boolean;
  echo: boolean;
  manifestation: null | { id: string; hits: number };
  slots: string[];
}

export interface ImpRuntime {
  id: string;
  stage: number;
  parts: string[];
  clock: number;
  seals: Record<string, number>;
}

export interface PressureRuntime {
  uid: string;
  id: string;
  site: string;
  area: string;
  deadline: number;
}

export interface AntRuntime {
  id: string;
  site: string;
  progress: number;
  gone: number;
}

export interface RollView {
  approachId: string;
  die: number;
  dice: number[];
  peril: number;
  score: number;
  total: number;
  outcome: "full" | "complicated" | "failure";
  kept?: "lower" | "higher";
  perilLines: string[];
  /** Penalties, strain, and peril, in that order. Shown under Against you after the roll. */
  againstLines?: string[];
  scoreLines: string[];
  notes: string[];
  formula?: string;
  prose?: string;
  settled?: boolean;
  glitch?: string;
}

export type FaceId = "crouch" | "finch" | "holt" | "brass";
export type FaceStance = "steadfast" | "desperate" | "compromised";

export interface FaceRecord {
  id: FaceId;
  stance: FaceStance;
  uncovered: boolean;
  resolved: boolean;
  closed?: boolean;
  lastUsedDay: number;
  visits: number;
}

export interface FacesState {
  byId: Record<FaceId, FaceRecord>;
}

export interface VeiledTruthState {
  id: string;
  revealed: boolean;
  revealedDay?: number;
}

export type RollCtx =
  | { type: "encounter"; unsettlingId?: string }
  | { type: "site" }
  | { type: "imp"; impId: string; partId?: string; stageVp: number; stageIndex: number }
  | { type: "personal"; stageVp: number }
  | { type: "ritual"; ritual: "cleanse" | "great" }
  | { type: "pressure"; uid: string }
  | { type: "confront"; key: string }
  | { type: "discovery"; hiddenId: string }
  | { type: "hazard" }
  | { type: "antagonist"; antId: string }
  | { type: "horror" }
  | { type: "shadow"; antId: string }
  | { type: "calm" }
  | { type: "face"; faceId: FaceId };

export type Modal =
  | { kind: "help" }
  | { kind: "sheet" }
  | { kind: "journal" }
  | { kind: "case" }
  | { kind: "paper" }
  | { kind: "face"; faceId: FaceId }
  | { kind: "travel" }
  | { kind: "market" }
  | { kind: "rest" }
  | { kind: "prepare" }
  | { kind: "exchange" }
  | { kind: "train" }
  | { kind: "ritual" }
  | { kind: "hire" }
  | { kind: "holding" }
  | { kind: "contracts" }
  | { kind: "opening"; options: [string, string] }
  | { kind: "dawn"; lines: string[] }
  | { kind: "night" }
  | { kind: "act"; lines: string[] }
  | { kind: "final" }
  | { kind: "roll"; title: string; flavor: string; category?: Category; approaches: Approach[]; ctx: RollCtx; picked?: string; view?: RollView; companion?: boolean; cardId?: string; toll?: Toll; tollPaid?: boolean; loanOffer?: { gain: number; owed: number; due: number }; stance?: "press" | "hold" | "give-ground" }
  | { kind: "choice"; title: string; text: string; sites: string[]; marks?: Record<string, string> }
  | { kind: "arrive" }
  | { kind: "fork"; title: string; text: string; options: { id: string; label: string; detail: string; blocked?: string; pills?: string[] }[] }
  | { kind: "heir"; options: [string, string] };

export type NightCmd =
  | { t: "watch" }
  | { t: "lodging" }
  | { t: "mend"; playerId: string }
  | { t: "nightroll" }
  | { t: "event" }
  | { t: "omen-named" }
  | { t: "omen" }
  | { t: "clocks" }
  | { t: "deadlines" }
  | { t: "antagonists" }
  | { t: "corrupt" }
  | { t: "act" }
  | { t: "harbour"; playerId: string }
  | { t: "ninth" }
  | { t: "done" }
  | { t: "doss"; playerId: string }
  | { t: "choice"; prompt: string; sites: string[]; from?: string; why?: string; seen?: boolean; marks?: Record<string, string>; closed?: "ward" | "nowhere" };

export interface LogLine {
  day: number;
  text: string;
}

export interface ScoreRow {
  label: string;
  vp: number;
}

export type EndTierId =
  | "lantern-held"
  | "fog-remembers"
  | "quiet-survival"
  | "london-goes-dark"
  | "lamp-passes"
  | "unproven-case";

export interface Game {
  version: 1;
  displayVersion: string;
  seed: number;
  screen: "setup" | "create" | "play" | "epilogue";
  playerCount: 1 | 2 | 3 | 4;
  heartId: string;
  globalId: string;
  createIndex: number;
  draft: Draft | null;
  day: number;
  act: 1 | 2 | 3;
  phase: "dawn" | "day" | "night" | "over";
  terror: number;
  /** Terror at dusk. A night may not climb more than 4 above this. */
  nightBase?: number;
  firstPlayer: number;
  active: number;
  weather: { id: string; daysLeft: number };
  /** One London season for this run. Saves from before v1.322 omit it and play with none. */
  season?: "cordon" | "banks" | "frost" | "gas" | "cholera" | "comet" | "freeze" | "dissolution" | "equinox" | "ninebells";
  sites: Record<string, SiteRuntime>;
  hidden: Record<string, boolean>;
  moods: Record<string, string>;
  standing: Record<string, Record<string, number>>;
  infamy: Record<string, Record<string, number>>;
  imperatives: ImpRuntime[];
  pressures: PressureRuntime[];
  antagonists: AntRuntime[];
  decks: Record<string, string[]>;
  discards: Record<string, string[]>;
  omen: string[];
  omenDiscard: string[];
  /** London site named by this morning's Chronicle. A ward there stops it tonight. */
  omenSite?: string;
  rows: { market: string[]; commissions: string[]; companions: string[] };
  commissionDeck: string[];
  itemDeck: string[];
  relicDeck: string[];
  contactDeck: number;
  players: Player[];
  log: LogLine[];
  notice: string | null;
  /** Board numbers captured at dusk. The side panel shows the live numbers as each night card is revealed. */
  shownTerror?: number;
  shownClocks?: Record<string, number>;
  modal: Modal | null;
  /** An encounter dialog that was closed without resolving the card. Survives a reload. */
  pending?: Modal | null;
  nightQ: NightCmd[];
  nightLog: { title: string; text: string }[];
  /** Index of the first night line revealed by the current click. */
  nightCut?: number;
  breathing: boolean;
  quietStreak: number;
  seenToday: Record<string, string[]>;
  docksBend: boolean;
  cityIgnore: boolean;
  breachLock: boolean;
  /** Sites that have already opened a Breach this night. */
  breached: string[];
  holdingSites: Record<string, string>;
  /** Named encounter ids already shown this run. A title is not dealt again. */
  seenCards: string[];
  result: null | {
    defeat: boolean;
    veil: boolean;
    reason: string;
    scores: { playerId: string; rows: ScoreRow[]; total: number; rank: string }[];
    /** v1.409 optional ending metadata; omitted on pre-v1.409 saves. */
    tier?: EndTierId;
    title?: string;
    kicker?: string;
    plateId?: "ending-triumph" | "ending-pyrrhic" | "ending-breach" | "ending-fallen";
    tagline?: string;
    crownPlayerId?: string;
  };
  flags: string[];
  /** Today's Morning Chronicle, kept so it can be reread. Older saves omit it. */
  dawnPaper?: { day: number; lines: string[] };
  /** v1.413: Morning Chronicle filler article ids already printed this run. */
  seenChronicleIds?: string[];
  /** v1.413: filler article ids printed in the edition for a given Day (stable across reloads and re-reads). */
  chronicleFillers?: { day: number; ids: string[] };
  /** Familiar Faces. Older saves omit this and initialize on first visit. */
  faces?: FacesState;
  /** Living ink scars on London sites. Older saves omit this. */
  siteScars?: Record<string, ("warded" | "breached" | "scarred")[]>;
  /** Hidden back-half twist. Older saves omit this. */
  veiledTruth?: VeiledTruthState;
  /** Overseas Omen dispatch. Older saves omit this. */
  overseasOmen?: OverseasOmenState | null;
  /** Overseas Omen ids already issued this run. Older saves omit this. */
  overseasOmenHistory?: string[];
  /** London district rivalry. Older saves omit this. */
  blocTension?: BlocTensionState;
  /** Fallen investigator's last site, inherited by a successor. Older saves omit this. */
  lastLead?: {
    siteId: string;
    fallenName: string;
    consumed?: boolean;
  };
  /** Unsettling-event ledger. Older saves omit this. */
  eventLedger?: {
    seen: Record<string, number>;
    lastEventDay?: number;
    history?: { day: number; id: string; title: string; outcome: string }[];
  };
  /** Street witnesses remember help or a brush-off. Older saves omit this. */
  witnessFlags?: Record<string, "helped" | "brushed">;
  /** Dawn-telegraphed Covenant move. Older saves omit this. */
  antagonistTelegraph?: {
    impId: string;
    clockStep: 3 | 5;
    siteId: string;
    headline: string;
    issuedDay: number;
    deadlineDay: number;
    answered?: boolean;
  } | null;
  /** Physical street trace left by a night antagonist. Older saves omit this. */
  antagonistTrace?: {
    act: 1 | 2 | 3;
    siteId: string;
    text: string;
  } | null;
}

export type LondonAreaId = "whitechapel" | "mayfair" | "city" | "docks" | "southwark";

export interface BlocTensionState {
  id: string;
  a: LondonAreaId;
  b: LondonAreaId;
  label: string;
  rumour: string;
  active: boolean;
}

export interface OverseasOmenState {
  id: string;
  siteId: string;
  title: string;
  reason: string;
  headline: string;
  issuedDay: number;
  deadlineDay: number;
  answered?: boolean;
}

export interface Draft {
  step: "name" | "calling" | "past" | "temper" | "train" | "confirm";
  name: string;
  professionId: string | null;
  /** 1..3; older saves omit it and default to 1 */
  portraitVariant?: 1 | 2 | 3;
  backOptions: string[];
  backId: string | null;
  traitOptions: string[];
  traitIds: string[];
  /** The three dealt tempers, kept when a cabinet calling is chosen and then left. */
  dealt?: string[];
  added: Partial<Record<SkillId, number>>;
  xp: number;
  xpSpent: number;
  /** Shown when a Band I Bane is refused because a Band II Boon is already kept. */
  hint?: string;
}

export interface PlanLeg {
  from: string;
  to: string;
  type: RouteType;
  hours: number;
  fare: number;
  hazard: boolean;
}

export interface Plan {
  site: string;
  hours: number;
  fare: number;
  legs: PlanLeg[];
  overnight?: boolean;
}
