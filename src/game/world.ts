import type {
  AntDef,
  Approach,
  Cost,
  Edge,
  Eff,
  HoldingDef,
  ItemDef,
  ManifestDef,
  RelicDef,
  SiteDef,
  SkillId,
  Stat,
  WeatherDef,
} from "./types";

export function ap(
  id: string,
  label: string,
  stat: Stat | null,
  skill: SkillId | undefined,
  diff: 0 | 2 | 3,
  full: Eff[],
  mid: Eff[],
  fail: Eff[],
  cost?: Cost,
): Approach {
  return {
    id,
    label,
    ...(stat ? { test: { stat, ...(skill ? { skill } : {}), diff } } : {}),
    ...(cost ? { cost } : {}),
    full,
    complicated: mid,
    failure: fail,
  };
}

const R = (p: Omit<Extract<Eff, { op: "res" }>, "op">): Eff => ({ op: "res", ...p });

export const SITES: SiteDef[] = [
  site("L-WC1", "The Rookery", "whitechapel", "London", "rookery", "tense", { populous: true, market: true, holding: true, actionName: "Doss-House & Whispers", actionHours: 1, actionText: "A penny bed and a dozen secrets. Gain 1 Testimony. Lodging here is free.", approaches: [
    (() => { const a = ap("A", "Bolt the penny bed", null, undefined, 0, [R({ T: 1 }), { op: "journal", text: "The doss-house gave me a name for the price of nothing." }], [], []); a.detail = "Keep your purse shut and take a roof out of the rain."; return a; })(),
    (() => { const a = ap("B", "Buy a round for whispers", "INT", "streetwise", 0, [R({ T: 1, s: 2 })], [R({ s: 1 })], [R({ health: -1 })]); a.detail = "Trade a quiet hour in the taproom for a name on the street."; return a; })(),
  ] }),
  site("L-WC2", "The London Hospital", "whitechapel", "London", "institution", "normal", { populous: true, slots: 2, actionName: "Wards & Dead-House", actionHours: 2, actionText: "Pay 1s to heal 3 Health, or read a body for Forensic evidence.", approaches: [
    ap("A", "Pay the ward (1s) and be mended", null, undefined, 0, [R({ health: 3 })], [], [], { s: 1 }),
    ap("B", "Examine the dead-house", "INT", "forensics", 0, [R({ F: 2, xp: 1 })], [R({ F: 1 })], [R({ sanity: -1 })]),
  ] }),
  site("L-WC3", "Christ Church, Spitalfields", "whitechapel", "London", "sacred", "normal", { populous: true, actionName: "Sanctuary", actionHours: 2, actionText: "Recover 2 Sanity. Rituals here ask one fewer Reagent.", approaches: [
    (() => { const a = ap("A", "Rest in the pews", null, undefined, 0, [R({ sanity: 2 }), { op: "flag", id: "sacred_rite" }], [], []); a.detail = "Sit until the bells steady your nerve."; return a; })(),
    (() => { const a = ap("B", "Bless your chalk", null, undefined, 0, [], [], []); a.detail = "Prepare your stock at the vestry rail so your next rite asks less."; return a; })(),
  ] }),
  site("L-WCH", "The Ossuary Beneath", "whitechapel", "London", "necropolis", "blighted", { hidden: true, actionName: "Bone-Reading", actionHours: 2, actionText: "A stained-glass door that was not there yesterday. Lore and rite, for Arcane evidence.", approaches: [ap("A", "Read the bones", "LOR", "occult", 2, [R({ A: 2, xp: 1 })], [R({ A: 1, sanity: -1 })], [R({ sanity: -2 })])] }),

  site("L-MB1", "The Belgravia Salon", "mayfair", "London", "society", "normal", { populous: true, market: true, water: true, actionName: "Drawing-Room Intrigue", actionHours: 2, actionText: "Charm and Etiquette. Success opens a commission and Testimony.", approaches: [ap("A", "Take a chair and a secret", "CHA", "etiquette", 0, [R({ T: 1, vp: 1 }), { op: "standing", n: 1 }, { op: "commission" }], [R({ T: 1 }), { op: "commission" }], [R({ sanity: -1 })])] }),
  site("L-MB2", "The Carlton Club", "mayfair", "London", "society", "normal", { populous: true, telegraph: true, holding: true, actionName: "Members Only", actionHours: 2, actionText: "Pay 2s for club gossip and Admiralty charts.", approaches: [
    (() => { const a = ap("A", "Hear the club gossip", null, undefined, 0, [R({ T: 1, C: 1 })], [], [], { s: 2 }); a.detail = "Pay the steward and listen to who is losing their nerve in Mayfair."; return a; })(),
    (() => { const a = ap("B", "Copy the Admiralty charts", "CHA", "etiquette", 0, [R({ T: 1 }), { op: "standing", n: 1 }], [R({ T: 1 })], [{ op: "infamy", n: 1 }]); a.detail = "Slip into the map room while the members dine."; return a; })(),
  ] }),
  site("L-MB3", "Harley Street", "mayfair", "London", "institution", "normal", { populous: true, actionName: "The Surgeon's Price", actionHours: 2, actionText: "Pay 3s to restore Health, or accept a favour and a stain.", approaches: [
    ap("A", "Pay the fee (3s)", null, undefined, 0, [{ op: "healMax", which: "health" }], [], [], { s: 3 }),
    ap("B", "Let him ask a favour", null, undefined, 0, [R({ health: 4, taint: 1 }), { op: "journal", text: "He did not write the favour down. He will not need to." }], [], []),
  ] }),
  site("L-MBH", "The Sealed Library", "mayfair", "London", "ruin", "tense", { hidden: true, actionName: "Forbidden Shelves", actionHours: 2, actionText: "Ancient Languages, challenging. Arcane evidence, or a relic if you are flawless.", approaches: [ap("A", "Open what was sealed", "LOR", "ancient", 2, [R({ A: 2 }), { op: "relic" }], [R({ A: 1 })], [R({ sanity: -2 })])] }),

  site("L-DL1", "West India Docks", "docks", "London", "port", "normal", { populous: true, emptiesAfterDark: true, market: true, telegraph: true, holding: true, gateway: true, water: true, slots: 2, actionName: "Manifests & Imports", actionHours: 1, actionText: "The world's gateway. Buy Reagents at 1s from the market, or take a chart.", approaches: [ap("A", "Copy a manifest", null, undefined, 0, [R({ C: 1 })], [], [])] }),
  site("L-DL2", "Limehouse Opium Den", "docks", "London", "rookery", "tense", { populous: true, market: true, actionName: "The Pipe & the Whisper", actionHours: 2, actionText: "Two Testimony, and a little of your mind. Or buy a tincture inside the market.", approaches: [ap("A", "Take the pipe", null, undefined, 0, [R({ T: 2, sanity: -1 })], [], [])] }),
  site("L-DL3", "The Thames Foreshore", "docks", "London", "wilderness", "tense", { water: true, actionName: "Mudlarking", actionHours: 2, actionText: "Perception and tracking along the tide. Charts and Reagents, or the river takes blood.", approaches: [ap("A", "Work the mud", "PER", "survival", 0, [R({ C: 1, R: 1 })], [R({ R: 1 })], [R({ health: -2 })])] }),
  site("L-DL4", "Royal Observatory, Greenwich", "docks", "London", "institution", "normal", { telegraph: true, actionName: "Transit Circle", actionHours: 2, actionText: "Intelligence and Navigation. The sky still pretends to be a map.", approaches: [ap("A", "Take the sighting", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })])] }),
  site("L-DLH", "The Drowned Stair", "docks", "London", "ruin", "infested", { hidden: true, water: true, actionName: "Steps into the River", actionHours: 3, actionText: "An anchor of the Drowned King. Very challenging. Arcane evidence and a relic, or the river looks back.", approaches: [ap("A", "Descend", "WIL", "occult", 3, [R({ A: 3 }), { op: "relic" }], [R({ A: 1, sanity: -2 })], [R({ sanity: -3 })])] }),

  site("L-TC1", "The Bank of England", "city", "London", "institution", "tense", { populous: true, emptiesAfterDark: true, telegraph: true, holding: true, slots: 2, actionName: "Threadneedle Street", actionHours: 1, actionText: "Deposit purse into the vault, or take a loan of 6s to be repaid as 8s.", approaches: [
    ap("A", "Deposit every loose shilling", null, undefined, 0, [{ op: "flag", id: "deposit" }], [], []),
    ap("B", "Take the quiet loan", null, undefined, 0, [{ op: "loan" }], [], []),
  ] }),
  site("L-TC2", "St Paul's Cathedral", "city", "London", "sacred", "normal", { populous: true, holding: true, slots: 2, actionName: "The Whispering Gallery", actionHours: 2, actionText: "Walk the gallery: +2 Sanity and +1 Arcane, then 1 Sanity. Or buy back a little honour.", approaches: [
    ap("A", "Walk the gallery", null, undefined, 0, [R({ sanity: 2, A: 1 }), R({ sanity: -1, flat: true })], [], []),
    ap("B", "Public penance", null, undefined, 0, [{ op: "clearInfamy" }], [], [], { s: 2 }),
  ] }),
  site("L-TC3", "London Stone", "city", "London", "ruin", "tense", { populous: true, emptiesAfterDark: true, actionName: "The Ley Hum", actionHours: 2, actionText: "Lore and rite. The stone answers in maps and prayers.", approaches: [ap("A", "Set your ear to the stone", "LOR", "occult", 0, [R({ A: 1, C: 1 })], [R({ A: 1, sanity: -1 })], [R({ sanity: -2 })])] }),
  site("L-TC4", "The British Museum", "city", "London", "institution", "normal", { populous: true, emptiesAfterDark: true, slots: 2, actionName: "Reading Room", actionHours: 2, actionText: "Read under the lamps: no roll, +1 Arcane, then 1 Sanity. Or study a relic you already carry for 2 XP.", approaches: [
    ap("A", "Read under the lamps", null, undefined, 0, [R({ A: 1 }), R({ sanity: -1, flat: true })], [], []),
    ap("B", "Study a relic in your cabinet", null, undefined, 0, [R({ xp: 2 }), { op: "flag", id: "studied" }], [], []),
  ] }),
  site("L-TCH", "The Vault Below Threadneedle", "city", "London", "ruin", "blighted", { hidden: true, actionName: "Gold That Was Never Minted", actionHours: 2, actionText: "Take 5s and a stain, or read the false coin for Forensic evidence.", approaches: [
    ap("A", "Fill your pockets", null, undefined, 0, [R({ s: 5, taint: 1 })], [], []),
    ap("B", "Assay the gold", "INT", "forensics", 2, [R({ F: 2 })], [R({ F: 1 })], [R({ sanity: -1 })]),
  ] }),

  site("L-SB1", "London Bridge Terminus", "southwark", "London", "port", "normal", { populous: true, emptiesAfterDark: true, market: true, telegraph: true, holding: true, gateway: true, slots: 2, actionName: "The Boat-Train", actionHours: 1, actionText: "A timetable worth a chart. Your next rail or packet fare is 1s cheaper.", approaches: [
    (() => { const a = ap("A", "Copy the packet timetable", null, undefined, 0, [R({ C: 1 }), { op: "flag", id: "cheap_ticket" }], [], []); a.detail = "Mark the fastest crossings and secure a cheaper fare."; return a; })(),
    (() => { const a = ap("B", "Question the night porters", "PER", "streetwise", 0, [R({ F: 1, s: 1 })], [R({ s: 1 })], [R({ hours: -1 })]); a.detail = "Ask which trunks arrived without a passenger."; return a; })(),
  ] }),
  site("L-SB2", "Borough Music Hall", "southwark", "London", "society", "normal", { populous: true, market: true, actionName: "Limelight", actionHours: 2, actionText: "Seduction or deception. The hall pays in coin and confession.", approaches: [ap("A", "Take the stage", "CHA", "seduction", 0, [R({ s: 3, T: 1 })], [R({ T: 1 })], [R({ sanity: -1 })])] }),
  site("L-SB3", "Cross Bones Graveyard", "southwark", "London", "necropolis", "tense", { actionName: "The Outcast Dead", actionHours: 2, actionText: "Mesmerism or forensics. The forgotten still want a hearing.", approaches: [ap("A", "Let them speak", "WIL", "mesmerism", 0, [R({ T: 1, F: 1 })], [R({ T: 1, sanity: -1 })], [R({ sanity: -2 })])] }),
  site("L-SB4", "Bethlem Royal Hospital", "southwark", "London", "institution", "tense", { populous: true, slots: 2, actionName: "Bedlam's Ward", actionHours: 2, actionText: "Pay 2s to recover 4 Sanity, or interview a patient and pay in kind.", approaches: [
    ap("A", "Pay for a quiet hour (2s)", null, undefined, 0, [R({ sanity: 4 })], [], [], { s: 2 }),
    ap("B", "Interview a patient", null, undefined, 0, [R({ T: 1, A: 1, sanity: -1 })], [], []),
  ] }),
  site("L-SBH", "Beneath the Globe", "southwark", "London", "ruin", "tense", { hidden: true, actionName: "The Last Rehearsal", actionHours: 2, actionText: "Charm and deception, challenging. The players left a door.", approaches: [ap("A", "Take a part", "CHA", "deception", 2, [R({ A: 2, xp: 1 })], [R({ A: 1 })], [R({ sanity: -2 })])] }),

  site("E1", "Edinburgh — Greyfriars", "europe", "Edinburgh", "necropolis", "normal", { populous: true, telegraph: true, actionName: "The Mortsafes", actionHours: 2, actionText: "Forensics among the resurrection-men. Evidence, and a Reagent from the kirkyard.", approaches: [ap("A", "Open a mortsafe", "INT", "forensics", 0, [R({ F: 1, R: 1 })], [R({ F: 1 })], [R({ health: -1 })])] }),
  site("E2", "Whitby — The Abbey Ruins", "europe", "Whitby", "ruin", "tense", { actionName: "199 Steps", actionHours: 2, actionText: "Ancient languages on the abbey stair. Arcane evidence; a relic if the reading is clean.", approaches: [ap("A", "Climb and translate", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({ A: 1 })], [R({ sanity: -1, health: -1 })])] }),
  site("E3", "Paris — Les Catacombes", "europe", "Paris", "necropolis", "tense", { actionName: "Empire of the Dead", actionHours: 2, actionText: "Navigation in the dark. Forensic evidence and a chart, or you lose an hour and your nerve.", approaches: [ap("A", "Follow the lamp", "PER", "navigation", 2, [R({ F: 2, C: 1 })], [R({ F: 1, hours: -1 })], [R({ sanity: -2, hours: -1 })])] }),
  site("E4", "Paris — La Salpêtrière", "europe", "Paris", "institution", "normal", { populous: true, telegraph: true, slots: 2, actionName: "Mesmer's Heirs", actionHours: 2, actionText: "Pay 2s to recover 3 Sanity, or study the trance for Arcane evidence.", approaches: [
    ap("A", "Pay for the quiet cure (2s)", null, undefined, 0, [R({ sanity: 3 })], [], [], { s: 2 }),
    ap("B", "Question the subject", "WIL", "mesmerism", 0, [R({ A: 2 })], [R({ A: 1, sanity: -1 })], [R({ sanity: -2 })]),
  ] }),
  site("E5", "Geneva — Villa Diodati", "europe", "Geneva", "society", "normal", { populous: true, market: true, actionName: "The Ghost-Story Summer", actionHours: 2, actionText: "Etiquette by the lake. Testimony, Arcane evidence, perhaps a commission.", approaches: [ap("A", "Tell the worse story", "CHA", "etiquette", 0, [R({ A: 1, T: 1 }), { op: "commission" }], [R({ T: 1 })], [R({ sanity: -1 })])] }),
  site("E10", "Constantinople — Pera Docks", "europe", "Constantinople", "port", "normal", { populous: true, market: true, telegraph: true, holding: true, gateway: true, water: true, actionName: "Cistern Descent", actionHours: 2, actionText: "Stealth beneath the basilica. Arcane evidence and a chart.", approaches: [ap("A", "Go down among the columns", "PER", "stealth", 0, [R({ A: 1, C: 1 })], [R({ C: 1 })], [R({ sanity: -2 })])] }),

  site("A1", "Mosul — Nineveh", "asia", "Mosul", "ruin", "normal", { actionName: "Layard's Trenches", actionHours: 2, actionText: "Ancient languages in the trench. A relic if the reading holds.", approaches: [ap("A", "Read the bull's flank", "LOR", "ancient", 0, [{ op: "relic" }, R({ A: 1 })], [R({ A: 1 })], [R({ health: -1 })])] }),
  site("A4", "Calcutta — The Survey", "asia", "Calcutta", "necropolis", "normal", { populous: true, telegraph: true, gateway: true, actionName: "The Great Survey", actionHours: 2, actionText: "Navigation for charts, or the cemetery for mixed evidence.", approaches: [
    ap("A", "Check the survey", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })]),
    ap("B", "Walk Park Street Cemetery", "INT", "forensics", 0, [R({ F: 1, A: 1 })], [R({ F: 1 })], [R({ health: -1 })]),
  ] }),
  site("A5", "Bombay — Apollo Bunder", "asia", "Bombay", "port", "normal", { populous: true, market: true, holding: true, gateway: true, water: true, actionName: "Row to Elephanta", actionHours: 2, actionText: "Ancient languages on the island. Arcane evidence; a relic if you are exact.", approaches: [ap("A", "Read the cave", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({ A: 1 })], [R({ sanity: -1 })])] }),
  site("A6", "Canton — The Factories", "asia", "Canton", "port", "tense", { populous: true, market: true, holding: true, gateway: true, water: true, actionName: "Hong Ledgers", actionHours: 2, actionText: "Investigation. Testimony and Forensic evidence from chests that arrive heavier than they left.", approaches: [ap("A", "Trace a chest", "INT", "investigation", 0, [R({ T: 1, F: 1 })], [R({ F: 1 })], [R({ s: -2 })])] }),

  site("F1", "Cairo — The Giza Plateau", "africa", "Cairo", "ruin", "normal", { populous: true, market: true, gateway: true, actionName: "The Shafts of Giza", actionHours: 2, actionText: "Ancient languages aimed at a star that is not on the chart.", approaches: [ap("A", "Measure the shaft", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({ A: 1, health: -1 })], [R({ sanity: -2 })])] }),
  site("F5", "Cape Town — The Observatory", "africa", "Cape Town", "port", "normal", { populous: true, telegraph: true, holding: true, gateway: true, water: true, actionName: "Southern Sky", actionHours: 2, actionText: "Navigation under a sky with a hole in it.", approaches: [ap("A", "Compare the plates", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })])] }),

  site("N1", "New York — Five Points", "north_america", "New York", "rookery", "tense", { populous: true, market: true, holding: true, gateway: true, water: true, actionName: "The Old Brewery", actionHours: 1, actionText: "A thousand souls in a building meant for barrels. Gain Testimony.", approaches: [ap("A", "Ask the stair", null, undefined, 0, [R({ T: 1 })], [], [])] }),
  site("N2", "Salem — Gallows Hill", "north_america", "Salem", "necropolis", "tense", { actionName: "Where They Hanged Them", actionHours: 2, actionText: "Occult rite. Arcane evidence, and the witch-bottle if it is still in the earth.", approaches: [ap("A", "Dig beneath the hearth", "WIL", "occult", 0, [R({ A: 2 }), { op: "relic" }], [R({ A: 1 })], [R({ health: -1, taint: 1 })])] }),
  site("N3", "New Orleans — St. Louis No. 1", "north_america", "New Orleans", "necropolis", "blighted", { populous: true, gateway: true, water: true, actionName: "Cities of the Dead", actionHours: 2, actionText: "Medicine among the white tombs. Forensic evidence and a Reagent.", approaches: [ap("A", "Tend what the fever left", "INT", "medicine", 0, [R({ F: 1, R: 1 })], [R({ F: 1, health: -1 })], [R({ health: -2 })])] }),

  site("S1", "Rio — The Imperial Harbour", "south_america", "Rio", "port", "normal", { populous: true, market: true, holding: true, gateway: true, water: true, actionName: "Harbour Market", actionHours: 1, actionText: "Reagents are cheap here. Take a chart from the pilots.", approaches: [ap("A", "Buy the pilot's note", null, undefined, 0, [R({ C: 1 })], [], [])] }),
  site("S4", "Cape Horn", "south_america", "Cape Horn", "wilderness", "tense", { water: true, actionName: "Rounding the Horn", actionHours: 2, actionText: "Navigation, challenging. Two charts, or the sea keeps its fee in blood.", approaches: [ap("A", "Hold the sight", "INT", "navigation", 2, [R({ C: 2 })], [R({ C: 1, health: -1 })], [R({ health: -2 })])] }),

  site("O1", "Sydney — The Rocks", "oceania", "Sydney", "port", "normal", { populous: true, market: true, holding: true, gateway: true, water: true, actionName: "Larrikins' Lanes", actionHours: 1, actionText: "A testimony from someone who has already vanished once.", approaches: [ap("A", "Stand a round", null, undefined, 0, [R({ T: 1 })], [], [])] }),
  site("O3", "Nan Madol", "oceania", "Nan Madol", "ruin", "tense", { water: true, actionName: "The Basalt City", actionHours: 3, actionText: "Ancient languages, challenging. The stones remember who comes to look — even a Complicated result costs 1 Sanity.", approaches: [ap("A", "Read the alignment", "LOR", "ancient", 2, [R({ A: 2 }), { op: "relic" }], [R({ A: 1, sanity: -1 })], [R({ sanity: -3 })])] }),

  site("P1", "King William Island", "polar", "King William Island", "wilderness", "tense", { actionName: "Franklin's Cairns", actionHours: 3, actionText: "Survival, challenging. Charts, and the log if it is still in the tin.", approaches: [ap("A", "Open the cairn", "PER", "survival", 2, [R({ C: 2 }), { op: "relic" }], [R({ C: 1, health: -1 })], [R({ health: -2, sanity: -1 })])] }),
  site("P2", "The Ross Ice Barrier", "polar", "The Ross Ice Barrier", "wilderness", "tense", { actionName: "The Wall That Breathes", actionHours: 3, actionText: "Will and navigation, very challenging. The barrier is keeping something in.", approaches: [ap("A", "Listen to the wall", "WIL", "navigation", 3, [R({ C: 2, A: 1, vp: 1 })], [R({ C: 1, sanity: -2 })], [R({ sanity: -3 }), { op: "terror", n: 1 }])] }),
];

function site(
  id: string,
  name: string,
  area: string,
  city: string,
  type: SiteDef["type"],
  start: SiteDef["start"],
  extra: Partial<SiteDef> & { actionName: string; actionHours: 1 | 2 | 3; actionText: string; approaches: Approach[] },
): SiteDef {
  return {
    id,
    name,
    area,
    city,
    type,
    start,
    slots: extra.slots ?? 1,
    populous: extra.populous,
    market: extra.market,
    holding: extra.holding,
    telegraph: extra.telegraph,
    gateway: extra.gateway,
    water: extra.water,
    hidden: extra.hidden,
    emptiesAfterDark: extra.emptiesAfterDark,
    actionName: extra.actionName,
    actionHours: extra.actionHours,
    actionText: extra.actionText,
    approaches: extra.approaches,
  };
}

export const EDGES: Edge[] = [
  ["L-WC1", "L-TC1", "walk"],
  ["L-WC1", "L-DL1", "walk"],
  ["L-TC1", "L-MB1", "walk"],
  ["L-TC1", "L-SB1", "walk"],
  ["L-MB1", "L-SB1", "walk"],
  ["L-DL1", "L-SB1", "river"],
  ["L-SB1", "E1", "rail"],
  ["L-SB1", "E2", "rail"],
  ["L-SB1", "E3", "packet"],
  ["E1", "E2", "rail"],
  ["E3", "E4", "street"],
  ["E3", "E5", "rail"],
  ["E1", "P1", "expedition"],
  ["E2", "P1", "expedition"],
  ["L-DL1", "N1", "steam"],
  ["L-DL1", "F1", "steam"],
  ["L-DL1", "F5", "steam"],
  ["L-DL1", "S1", "steam"],
  ["L-DL1", "E10", "steam"],
  ["E10", "A1", "expedition"],
  ["A1", "A5", "steam"],
  ["F1", "A5", "steam"],
  ["A5", "A4", "steam"],
  ["A4", "A6", "steam"],
  ["A6", "O1", "steam"],
  ["O1", "O3", "steam"],
  ["F5", "S1", "steam"],
  ["F5", "O1", "steam"],
  ["S1", "S4", "steam"],
  ["S4", "P2", "expedition"],
  ["N1", "N3", "steam"],
  ["N1", "N2", "rail"],
  ["N3", "S1", "steam"],
].map(([a, b, type]) => ({ a, b, type: type as Edge["type"] }));

export function res(p: {
  s?: number;
  T?: number;
  F?: number;
  A?: number;
  C?: number;
  R?: number;
  health?: number;
  sanity?: number;
  xp?: number;
  vp?: number;
  pvp?: number;
  taint?: number;
  hours?: number;
}): Eff {
  return { op: "res", ...p };
}

export const WEATHER: WeatherDef[] = [
  { id: "fog", name: "Thick Fog", days: 3, text: "−1 to PER & Walk +1h · +1 Stealth/Slip-away & ignores Tense +1 Peril on Ward" },
  { id: "fog", name: "Thick Fog", days: 3, text: "−1 to PER & Walk +1h · +1 Stealth/Slip-away & ignores Tense +1 Peril on Ward" },
  { id: "fog", name: "Thick Fog", days: 2, text: "−1 to PER & Walk +1h · +1 Stealth/Slip-away & ignores Tense +1 Peril on Ward" },
  { id: "rain", name: "Driving Rain", days: 2, text: "Walks +1h (Cab ignores) & −1 Investigation/Survival · +1 on Cleanse" },
  { id: "rain", name: "Driving Rain", days: 3, text: "Walks +1h (Cab ignores) & −1 Investigation/Survival · +1 on Cleanse" },
  { id: "clear", name: "Clear & Cold", days: 2, text: "If you are Isolated, +1 Peril on every roll, all day." },
  { id: "clear", name: "Clear & Cold", days: 2, text: "If you are Isolated, +1 Peril on every roll, all day." },
  { id: "storm", name: "Lightning Storm", days: 2, text: "After Extended action, d6: on 1, +1 Terror (1 in 6)" },
  { id: "storm", name: "Lightning Storm", days: 2, text: "After Extended action, d6: on 1, +1 Terror (1 in 6)" },
  { id: "smog", name: "Yellow Smog", days: 2, text: "After Extended action outside Institution/Society/Sacred Site, −1 Health" },
  { id: "smog", name: "Yellow Smog", days: 2, text: "After Extended action outside Institution/Society/Sacred Site, −1 Health" },
  { id: "drizzle", name: "Light Drizzle", days: 2, text: "Sleeping Exposed costs +1 Sanity" },
];

export const ITEMS: ItemDef[] = [
  { id: "revolver", name: "Revolver", cost: 4, uses: 6, text: "+2 Firearms. One use each time you fire.", whispering: true },
  { id: "laudanum", name: "Laudanum Vial", cost: 2, uses: 3, text: "+2 Willpower on your next test, then −1 Sanity." },
  { id: "amulet", name: "Ancient Amulet", cost: 5, uses: 99, text: "Once a day, reroll a failed Occult test.", whispering: true },
  { id: "lantern", name: "Bull's-Eye Lantern", cost: 2, uses: 99, text: "+1 Investigation after dark." },
  { id: "salts", name: "Smelling Salts", cost: 1, uses: 2, text: "Prevent the next Sanity loss of 2 or less." },
  { id: "holy", name: "Holy Water", cost: 2, uses: 2, text: "+2 on a Ward approach against a horror." },
  { id: "chalk", name: "Chalk & Salt", cost: 2, uses: 1, text: "Ward your site without a Reagent." },
  { id: "kit", name: "Surgeon's Kit", cost: 3, uses: 3, text: "Rest restores 2 extra Health." },
  { id: "compass", name: "Pocket Compass", cost: 2, uses: 99, text: "+2 on expedition hazards." },
  { id: "letter", name: "Letter of Introduction", cost: 3, uses: 1, text: "Turn a Society complicated success into a full success." },
  { id: "cane", name: "Sword-Cane", cost: 3, uses: 99, text: "+1 Strength on Force approaches." },
  { id: "brandy", name: "Ship's Brandy", cost: 1, uses: 1, text: "Recover 2 Sanity. Your next test is at −1." },
  { id: "opium", name: "Opium Tincture", cost: 1, uses: 2, text: "As laudanum. Whispering.", whispering: true },
  { id: "pass", name: "Hansom Pass", cost: 2, uses: 3, text: "Your next cab costs nothing." },
];

export const RELICS: RelicDef[] = [
  { id: "lamassu", name: "Lamassu Shard", region: "asia", text: "+1 Ancient Languages.", whispering: true },
  { id: "canopic", name: "Canopic Jar of Giza", region: "africa", text: "Once per Act, ignore one Health loss.", whispering: true },
  { id: "folio", name: "Timbuktu Star Folio", region: "africa", text: "Black Star stages ask 1 fewer Arcane evidence." },
  { id: "franklin", name: "Franklin's Last Log", region: "polar", text: "Counts as 2 Chart when a commission or stage asks for charts." },
  { id: "retort", name: "The Alchemist's Retort", region: "europe", text: "Reagents cost you 1s less." },
  { id: "basalt", name: "Basalt Idol", region: "oceania", text: "+1 on Ward approaches. Once per game, cancel a Breach.", whispering: true },
  { id: "quipu", name: "Quipu of the Knotted Dead", region: "south_america", text: "Counts as one missing evidence type in a single Casebook." },
  { id: "witch", name: "Salem Witch-Bottle", region: "north_america", text: "Once per Act, a Sanctified site you stand in ignores an Omen." },
  { id: "mirror", name: "Dejima Bronze Mirror", region: "asia", text: "Once per Day, when the city slips, the mirror takes it: the roll still fails, but nothing else goes wrong.", whispering: true },
  { id: "mortsafe", name: "Greyfriars Mortsafe Key", region: "europe", text: "+1 on tests at Necropolis sites." },
  { id: "compass_ice", name: "Erebus Ice-Compass", region: "polar", text: "Polar expedition hazards pass.", whispering: true },
];

export const HOLDINGS: HoldingDef[] = [
  { id: "safehouse", name: "Rookery Safe House", site: "L-WC1", cost: 3, income: 1, text: "Safe lodging. Draw two Whitechapel encounters and keep one when you land in the district." },
  { id: "club", name: "Club Membership", site: "L-MB2", cost: 6, income: 1, text: "+1 Charm at Society sites." },
  { id: "shipping", name: "Shipping Share", site: "L-DL1", cost: 6, income: 2, text: "Steamship fares −2s." },
  { id: "bank", name: "Bank Account", site: "L-TC1", cost: 5, income: 0, text: "Shillings in the vault cannot be stolen. Interest: +1s per 5s vaulted, max +3." },
  { id: "pew", name: "A Pew at St Paul's", site: "L-TC2", cost: 4, income: 0, text: "Safe. The Night Roll does not touch you." },
  { id: "telegraph", name: "Telegraph Concession", site: "L-SB1", cost: 5, income: 1, text: "Taking contracts by wire costs nothing." },
  { id: "agency", name: "Overseas Agency", site: "*", cost: 5, income: 1, text: "At a foreign port that allows a holding. Safe there. +1 Standing. Draw two encounters and keep one." },
];

export const MANIFESTS: ManifestDef[] = [
  { id: "chuckling", name: "The Chuckling Thing", act: 1, threat: 1, horror: 2, harm: 2, tough: 2, veil: true, trophy: 3, text: "A hunched shape on the chimney-pots, with a wet grin." },
  { id: "wraith", name: "Fog-Wraith", act: 1, threat: 1, horror: 2, harm: 1, tough: 1, veil: true, trophy: 2, text: "A face made of fog in gaslight. Tougher when the fog is thick." },
  { id: "cultists", name: "Black-Star Cultists", act: 1, threat: 1, horror: 0, harm: 2, tough: 2, veil: false, human: true, trophy: 2, text: "Hoods, and hands branded with a star. They bleed." },
  { id: "mourners", name: "The Hollow Mourners", act: 1, threat: 1, horror: 2, harm: 1, tough: 2, veil: true, trophy: 2, text: "Veils. Nothing beneath them that a bullet would respect." },
  { id: "herald", name: "Herald of the Drowned King", act: 2, threat: 2, horror: 3, harm: 3, tough: 3, veil: true, trophy: 5, text: "A crowned, barnacled figure. Bullets hate the water on it." },
  { id: "sailors", name: "Grey Sailors of Erebus", act: 2, threat: 2, horror: 2, harm: 2, tough: 2, veil: true, trophy: 4, text: "Frost-white seamen who have not been given the order to rest." },
];

export const ANTAGONISTS: AntDef[] = [
  { id: "prophet", name: "The Drowned Prophet", text: "He stands where the mud remembers ships.", test: { stat: "WIL", skill: "occult", diff: 2 }, alt: { stat: "STR", skill: "intimidation", diff: 2 }, vp: 4, scheme: "worsen" },
  { id: "gentleman", name: "The Grey Gentleman", text: "He is invited everywhere. No one recalls sending the card.", test: { stat: "WIL", skill: "mesmerism", diff: 2 }, alt: { stat: "CHA", skill: "etiquette", diff: 2 }, vp: 4, scheme: "sanity" },
  { id: "lamplighter", name: "The Lamplighter Who Descends", text: "He puts the lamps out from the bottom up.", test: { stat: "PER", skill: "stealth", diff: 2 }, vp: 4, scheme: "worsen" },
  { id: "hierophant", name: "The Hierophant of the Black Star", text: "He already knows the night you will say his name.", test: { stat: "INT", skill: "forensics", diff: 2 }, alt: { stat: "CHA", skill: "deception", diff: 2 }, vp: 5, scheme: "cult" },
  { id: "erebus", name: "The Erebus Revenant", text: "A captain of a ship that is also a winter.", test: { stat: "WIL", skill: "survival", diff: 2 }, alt: { stat: "STR", skill: "firearms", diff: 2 }, vp: 5, scheme: "worsen" },
  { id: "doctor", name: "The Pale Doctor", text: "His certificates are always correct. The dead disagree.", test: { stat: "INT", skill: "medicine", diff: 2 }, alt: { stat: "STR", skill: "intimidation", diff: 2 }, vp: 5, scheme: "health" },
  { id: "gale", name: "Miss Seraphina Gale", text: "She is so very much in need of clever people.", test: { stat: "CHA", skill: "etiquette", diff: 2 }, alt: { stat: "PER", skill: "investigation", diff: 2 }, vp: 4, scheme: "sanity" },
];

export const SITE_BY_ID = Object.fromEntries(SITES.map((s) => [s.id, s]));
