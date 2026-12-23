import { isLondon } from "./labels";
import type { Approach, Eff, Game, Player, SkillId, Stat } from "./types";
import { SITE_BY_ID } from "./world";

export const PROLOGUE_PARAGRAPHS = [
  "LONDON, AUTUMN 1856.",
  "The Crimean War is over, the steamships are coming home to West India Docks, and London prides itself on being the brightest capital on earth. Yet for two winters, something has been rotting beneath its respectability. In private parlours of Mayfair and locked counting-houses behind Threadneedle Street, secret societies have spent years gathering forbidden relics from the far corners of the empire — and in the fog-bound alleys of Whitechapel, Southwark, and Limehouse, street cults have begun paying their price in human sacrifice.",
  "The rites are no longer failing. Things that do not belong to this world are pressing through the cracks in the dark. Men and women vanish from the parish rolls and are filed away under \"Weather.\" Tides turn early on the Thames, gas-lamps gutter pale, and every packet-ship arriving from abroad brings fresh omens from distant shores. Nine nights remain before the final summoning — the Ninth Night, when the societies mean to tear the veil open over London and let the darkness take the city whole.",
  "Whitehall will not move without proof. Scotland Yard is stretched thin and quietly obstructed from above. The morning papers dare not print half of what their own writers have seen.",
  "So the watch falls to ordinary Englishmen and women — inspectors, scholars, vicars, surgeons, reporters, dockside hands, and outcasts who have seen too much to look away. Alone or banded together, with a lantern, a purse of shillings, and a casebook, you must walk the fog, break the rites, banish what steps through, and pile up enough undeniable Deeds to wake London before the Ninth Night closes. If London falls, the rest of the world will not stand behind it.",
] as const;

export const ANTAGONIST_TRACES: readonly string[] = [
  "A single black glove dusted with red cellar-chalk lies folded on the bench.",
  "Someone paid the corner cabman in silver from a reign that never was.",
  "Three parish notices were torn from the board and replaced with a neat Roman IX.",
  "The air smells faintly of altar-wax and cold river-silt, though the Thames is miles away.",
  "A carriage with painted-over crests lingered here past midnight, then rolled toward the Docks.",
  "Every stray dog in the court has vanished, and the iron railings are warm to the touch.",
  "A clerk's pocket-watch sits stopped on the sill, its glass fogged from the inside.",
  "Someone left a fresh sprig of yew across the threshold — the Covenant's quiet mark.",
];

export type StreetWitnessId = "barnaby" | "minnie" | "pargeter";

export interface StreetWitnessDef {
  id: StreetWitnessId;
  name: string;
  districts: readonly string[];
  intro: string;
  helped: string;
  brushed: string;
}

export const STREET_WITNESSES: readonly StreetWitnessDef[] = [
  {
    id: "barnaby",
    name: "Old Barnaby",
    districts: ["whitechapel", "city"],
    intro: "Old Barnaby taps his lantern against his boot. \"Three lodgers vanished off this walk since Tuesday, friend. The sergeant says it's fever, but fever doesn't leave red chalk on the sill.\"",
    helped: "Old Barnaby touches his hat as you pass. \"I kept an eye on the cellar steps like you asked — a Belgravia cab dropped two men here an hour ago.\"",
    brushed: "Old Barnaby pulls his collar up and steps into a doorway. \"No use telling you, then. Keep your own lantern lit.\"",
  },
  {
    id: "minnie",
    name: "Minnie",
    districts: ["city", "southwark"],
    intro: "Minnie holds out a tray of lucifers, eyes wide in the gas-light. \"A tall gentleman in a grey coat bought every box I had, then asked which alleys have no lamps.\"",
    helped: "Minnie darts to your elbow and presses a folded scrap into your palm. \"Saw that same carriage by the bridge, sir — wrote down the number for you.\"",
    brushed: "Minnie watches you cross the street without calling out, tucking her match-tray tight under her shawl.",
  },
  {
    id: "pargeter",
    name: "Mr. Pargeter",
    districts: ["southwark", "mayfair"],
    intro: "Mr. Pargeter lowers his spectacles behind the brass grille. \"Odd wires coming in off the packet-boats lately — all addressed to private clubs, all signed with a single nine.\"",
    helped: "Mr. Pargeter slides a carbon slip under the brass rail. \"Another Ninth-Hour wire came through before dawn. Thought you ought to see it before Whitehall buries it.\"",
    brushed: "Mr. Pargeter stamps his ledger without looking up. \"Only official business today, I'm afraid.\"",
  },
];

export type UnsettlingScope = "street" | "district" | "transit" | "abroad" | "sea" | "night";

export interface UnsettlingTrigger {
  acts?: (1 | 2 | 3)[];
  phases?: ("dawn" | "day" | "night")[];
  minTerror?: number;
  maxTerror?: number;
  weatherIds?: string[];
  seasons?: string[];
  scope?: UnsettlingScope[];
  districts?: string[];
  siteIds?: string[];
  callingIds?: string[];
  requiresItemIds?: string[];
  requiresRelicIds?: string[];
  nightHours?: boolean;
  london?: boolean;
  abroad?: boolean;
  port?: boolean;
}

export interface UnsettlingChoice {
  label: string;
  detail: string;
  cost?: { s?: number };
  test?: { stat: Stat; skill?: SkillId; diff: 0 | 2 | 3 };
  full: Eff[];
  complicated: Eff[];
  failure: Eff[];
  prose: { full: string; complicated: string; failure: string };
}

export interface UnsettlingEventDef {
  id: string;
  title: string;
  flavor: string;
  plateId?: string;
  uniquePerRun?: boolean;
  cooldownDays?: number;
  trigger?: UnsettlingTrigger;
  press: UnsettlingChoice;
  steady: UnsettlingChoice;
}

const R = (p: Omit<Extract<Eff, { op: "res" }>, "op">): Eff => ({ op: "res", ...p });

export const UNSETTLING_EVENTS: readonly UnsettlingEventDef[] = [
  {
    id: "e1_lamplighters_ledger",
    title: "The Lamplighter's Ledger",
    flavor: "A parish lamplighter pauses beneath a guttering post, crossing off street names in a damp pocket-book. \"Orders from Belgravia,\" he mutters. \"Leave three courts dark tonight, and do not look back.\"",
    uniquePerRun: true,
    trigger: { acts: [1, 2, 3], london: true, weatherIds: ["fog"], nightHours: true, scope: ["street", "district", "night"] },
    press: {
      label: "Copy the three dark courts",
      detail: "Press On · PER + Investigation, challenging. Full: +1 Testimony, +1 Deed. Complicated: +1 Testimony, +1 Infamy. Fail: −1 Sanity.",
      test: { stat: "PER", skill: "investigation", diff: 2 },
      full: [R({ T: 1, vp: 1 })],
      complicated: [R({ T: 1 }), { op: "infamy", n: 1 }],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "You take down all three addresses before he closes the book — every one sits beside a cellar grate marked in red chalk.",
        complicated: "You catch two of the names, though a pair of watchers at the corner note your face as you write.",
        failure: "He snaps the ledger shut and hurries into the fog; behind you, the gas-lamp dies on its own.",
      },
    },
    steady: {
      label: "Slip him a shilling to keep the lamps lit",
      detail: "Steady · Cost: 1s → +1 Sanity, +1 Standing.",
      cost: { s: 1 },
      full: [R({ sanity: 1 }), { op: "standing", n: 1 }],
      complicated: [],
      failure: [],
      prose: {
        full: "He pockets the coin and touches his pole to the mantle. One lane stays bright until dawn.",
        complicated: "He pockets the coin and touches his pole to the mantle. One lane stays bright until dawn.",
        failure: "He pockets the coin and touches his pole to the mantle. One lane stays bright until dawn.",
      },
    },
  },
  {
    id: "e2_unclaimed_trunk",
    title: "The Unclaimed Trunk",
    flavor: "On the customs quay sits a black-banded steamer trunk with no passenger name, only a brass tag stamped IX and a faint smell of altar-wax.",
    uniquePerRun: true,
    plateId: "dl1",
    trigger: { acts: [1, 2, 3], port: true, abroad: true, scope: ["abroad", "street", "district"] },
    press: {
      label: "Pry the lock before the factor arrives",
      detail: "Press On · INT + Forensics, challenging. Full: +1 Arcane, +1 Reagent, +1 Deed. Complicated: +1 Arcane, −1 Health. Fail: +1 Infamy, −1 Sanity.",
      test: { stat: "INT", skill: "forensics", diff: 2 },
      full: [R({ A: 1, R: 1, vp: 1 })],
      complicated: [R({ A: 1, health: -1 })],
      failure: [R({ sanity: -1, flat: true }), { op: "infamy", n: 1 }],
      prose: {
        full: "Inside lie folded shipping bills for a Mayfair lodge and a sealed bundle of ritual chalk — proof the Covenant is moving stock through this port.",
        complicated: "You lift a coded manifest from beneath the lid, though the cold iron burns your fingers and leaves your pulse racing.",
        failure: "The clasp snaps under your hand; a dry whisper rises from the cloth inside, and the dock-clerk shouts for the watch.",
      },
    },
    steady: {
      label: "Note the brass tag and leave it to customs",
      detail: "Steady · Free → +1 Chart.",
      full: [R({ C: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You copy the vessel's name and quay number into your casebook without touching the latch.",
        complicated: "You copy the vessel's name and quay number into your casebook without touching the latch.",
        failure: "You copy the vessel's name and quay number into your casebook without touching the latch.",
      },
    },
  },
  {
    id: "e3_knock_3am",
    title: "A Knock at 3 AM",
    flavor: "Three measured knocks fall on your lodging door at three in the morning. Through the keyhole you see only an empty landing, and a folded parish death-notice sliding under the sill — with tonight's date and your own name.",
    uniquePerRun: true,
    trigger: { acts: [2, 3], minTerror: 8, nightHours: true, scope: ["night"] },
    press: {
      label: "Open the door and inspect the paper",
      detail: "Press On · WIL + Occult, challenging. Full: +1 Forensic, +2 Deeds. Complicated: +1 Testimony, −1 Sanity. Fail: −2 Sanity.",
      test: { stat: "WIL", skill: "occult", diff: 2 },
      full: [R({ F: 1, vp: 2 })],
      complicated: [R({ T: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -2, flat: true })],
      prose: {
        full: "The landing is empty, but the wax seal bears a Threadneedle lodge mark — a real lead straight to who wants you off the board.",
        complicated: "You recognise the hand on the envelope, though the chill from the stairwell stays in your chest until sunrise.",
        failure: "The corridor stretches darker than it should; you bolt the door again with shaking hands and no sleep left in you.",
      },
    },
    steady: {
      label: "Leave the bolt shot and burn the notice at dawn",
      detail: "Steady (Relief Valve) · Free → +1 Sanity.",
      full: [R({ sanity: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You sit upright with your lantern lit until the milk-carts roll, then turn the paper to ash in the grate.",
        complicated: "You sit upright with your lantern lit until the milk-carts roll, then turn the paper to ash in the grate.",
        failure: "You sit upright with your lantern lit until the milk-carts roll, then turn the paper to ash in the grate.",
      },
    },
  },
  {
    id: "e4_physicians_carriage",
    title: "The Physician's Carriage",
    flavor: "A curtained brougham splashes to a halt beside you in the downpour. Inside sits a Harley Street physician with a black bag and mud on his cuffs. \"A charity call in Whitechapel,\" he says smoothly. \"Care to share the dry?\"",
    uniquePerRun: true,
    trigger: { acts: [1, 2], london: true, weatherIds: ["rain"], scope: ["street", "district", "transit"] },
    press: {
      label: "Ride with him and question his business",
      detail: "Press On · CHA + Etiquette, challenging. Full: +1 Testimony, +1 Health, +1 Deed. Complicated: +1 Testimony, +1 Infamy. Fail: −1 Hour.",
      test: { stat: "CHA", skill: "etiquette", diff: 2 },
      full: [R({ T: 1, health: 1, vp: 1 })],
      complicated: [R({ T: 1 }), { op: "infamy", n: 1 }],
      failure: [R({ hours: -1 })],
      prose: {
        full: "Between polite remarks he lets slip a patron's name and a cellar address — no charity call uses that much laudanum.",
        complicated: "You piece together where he is bound, though his calm smile leaves you certain he knows who you are.",
        failure: "He talks circles around you until the carriage drops you in a blind alley miles from your road.",
      },
    },
    steady: {
      label: "Decline politely and note his crest",
      detail: "Steady · Free → +1 Forensic.",
      full: [R({ F: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You keep to the rain and sketch the carriage crest on your cuff as the lamps vanish down the lane.",
        complicated: "You keep to the rain and sketch the carriage crest on your cuff as the lamps vanish down the lane.",
        failure: "You keep to the rain and sketch the carriage crest on your cuff as the lamps vanish down the lane.",
      },
    },
  },
  {
    id: "e5_pawnshop_bell",
    title: "The Pawnshop Bell",
    flavor: "A pawnshop bell rings behind a bolted shutter long after closing. Through the grille, the broker holds up a silver locket — the exact piece worn by a lodger who vanished from the parish roll last week.",
    uniquePerRun: true,
    trigger: { acts: [2, 3], districts: ["city", "southwark"], scope: ["district", "street"] },
    press: {
      label: "Press him for who pledged it",
      detail: "Press On · CHA + Streetwise, challenging. Full: +1 Testimony, +1 Forensic, +1 Deed. Complicated: +1 Testimony. Fail: −1 Sanity.",
      test: { stat: "CHA", skill: "streetwise", diff: 2 },
      full: [R({ T: 1, F: 1, vp: 1 })],
      complicated: [R({ T: 1 })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "He breaks and gives you the street-cult runner's description, plus the tavern where the cellar meetings begin.",
        complicated: "He hands over the locket and a half-name, then bolts the inner door before you can ask who paid him.",
        failure: "He denies knowing anything, pockets the locket, and leaves you staring at your own reflection in the glass.",
      },
    },
    steady: {
      label: "Buy the locket outright and move on",
      detail: "Steady · Cost: 2s → +1 Arcane, +1 Deed.",
      cost: { s: 2 },
      full: [R({ A: 1, vp: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You pay his price without argument. Inside the clasp sits a folded slip of red-chalked paper.",
        complicated: "You pay his price without argument. Inside the clasp sits a folded slip of red-chalked paper.",
        failure: "You pay his price without argument. Inside the clasp sits a folded slip of red-chalked paper.",
      },
    },
  },
  {
    id: "e6_clock_thirteen",
    title: "The Clock That Strikes Thirteen",
    flavor: "High above the square, a parish turret clock strikes midnight — and does not stop. On the thirteenth stroke, every window on the street goes dark at once, and a low chanting rises from beneath the paving-stones.",
    uniquePerRun: true,
    trigger: { acts: [2, 3], minTerror: 8, london: true, scope: ["street", "district", "night"] },
    press: {
      label: "Follow the sound to the cellar steps",
      detail: "Press On · WIL + Occult, very challenging. Full: +1 Arcane, +2 Deeds, −1 Terror. Complicated: +1 Deed, −1 Sanity. Fail: −1 Health, −1 Sanity.",
      test: { stat: "WIL", skill: "occult", diff: 3 },
      full: [R({ A: 1, vp: 2 }), { op: "terror", n: -1 }],
      complicated: [R({ vp: 1, sanity: -1, flat: true })],
      failure: [R({ health: -1, sanity: -1, flat: true })],
      prose: {
        full: "You scatter the circle's chalk before the final verse is spoken, snatching a ritual ledger as the cultists bolt into the fog.",
        complicated: "You break the cadence and force them back underground, though the words echo behind your eyes long after the street is empty.",
        failure: "The iron grate is cold as ice; whatever answered the thirteenth stroke presses against the dark until you stagger back.",
      },
    },
    steady: {
      label: "Ring the watch-bell and rally the street",
      detail: "Steady (Relief Valve) · Free → −1 Terror, +1 Sanity.",
      full: [R({ sanity: 1 }), { op: "terror", n: -1 }],
      complicated: [],
      failure: [],
      prose: {
        full: "Your shout brings lanterns to three windows. The chanting stops, and the lane remembers it is still London.",
        complicated: "Your shout brings lanterns to three windows. The chanting stops, and the lane remembers it is still London.",
        failure: "Your shout brings lanterns to three windows. The chanting stops, and the lane remembers it is still London.",
      },
    },
  },
  {
    id: "r1_thirteenth_lamp",
    title: "The Thirteenth Lamp",
    flavor: "Halfway down a lane you know has twelve gas-posts, a thirteenth burns pale blue. Beneath it stands a coat-collared stranger reading a folded sheet stamped with a neat Roman IX.",
    uniquePerRun: true,
    plateId: "season-gasworks",
    trigger: { acts: [1, 2, 3], london: true, weatherIds: ["rain", "fog"], scope: ["street", "transit"] },
    press: {
      label: "Step close and read over his shoulder",
      detail: "Press On · PER + Stealth, challenging. Full: +1 Arcane, +1 Deed. Complicated: +1 Arcane, −1 Sanity. Fail: −1 Sanity.",
      test: { stat: "PER", skill: "stealth", diff: 2 },
      full: [R({ A: 1, vp: 1 })],
      complicated: [R({ A: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "The letter is a Covenant summons naming a hidden anchor; he folds it and vanishes into the mist before you can blink.",
        complicated: "You catch two lines of the summons, though the blue flame leaves your eyes stinging and your mind unsteady.",
        failure: "He turns an empty collar toward you, and the thirteenth lamp goes out with a sound like a drawn breath.",
      },
    },
    steady: {
      label: "Count the lamps again and hurry past",
      detail: "Steady · Free → +1 Sanity.",
      full: [R({ sanity: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "Twelve lamps stand along the lane, as they always have. You keep your coat buttoned and do not look back.",
        complicated: "Twelve lamps stand along the lane, as they always have. You keep your coat buttoned and do not look back.",
        failure: "Twelve lamps stand along the lane, as they always have. You keep your coat buttoned and do not look back.",
      },
    },
  },
  {
    id: "r2_cab_no_driver",
    title: "The Cab With No Driver",
    flavor: "A black hansom pulls to the kerb out of the fog, its side-lamps lit and its brass doors swinging wide — yet the high driver's box behind the roof sits completely empty.",
    uniquePerRun: true,
    trigger: { acts: [1, 2, 3], london: true, nightHours: true, scope: ["transit", "night", "street"] },
    press: {
      label: "Step in and let it carry you",
      detail: "Press On · WIL + Streetwise, challenging. Full: +1 Hour, +1 Testimony, +1 Deed. Complicated: +1 Hour, −1 Sanity. Fail: −1 Sanity, −1 Hour.",
      test: { stat: "WIL", skill: "streetwise", diff: 2 },
      full: [R({ hours: 1, T: 1, vp: 1 })],
      complicated: [R({ hours: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, hours: -1, flat: true })],
      prose: {
        full: "The hansom deposits you at your destination in half the time, with a Mayfair lodge token resting on the velvet seat.",
        complicated: "You reach the street quickly, though the horse never once makes a sound on the cobbles and your nerve pays for the ride.",
        failure: "The doors rattle shut for a long, freezing minute before throwing you out at the wrong corner, breathless and shaken.",
      },
    },
    steady: {
      label: "Wave it on and walk the cobbles",
      detail: "Steady · Free → +1 Sanity.",
      full: [R({ sanity: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The empty cab rolls smoothly into the fog. Your boots ache, but your head stays clear.",
        complicated: "The empty cab rolls smoothly into the fog. Your boots ache, but your head stays clear.",
        failure: "The empty cab rolls smoothly into the fog. Your boots ache, but your head stays clear.",
      },
    },
  },
  {
    id: "r3_chalk_boy",
    title: "The Chalk-Boy on the Steps",
    flavor: "A ragged boy kneels on the wet parish steps drawing ringed chalk lines around the iron cellar grate, muttering a rhyme about keeping the ninth guest out.",
    uniquePerRun: true,
    trigger: { acts: [1, 2, 3], districts: ["whitechapel", "southwark"], weatherIds: ["rain"], nightHours: true, scope: ["district", "night", "street"] },
    press: {
      label: "Give him a shilling and copy his diagram",
      detail: "Press On · Cost: 1s. LOR + Occult. Full: +1 Reagent, +1 Deed. Complicated: +1 Reagent, −1 Sanity. Fail: −1 Sanity.",
      cost: { s: 1 },
      test: { stat: "LOR", skill: "occult", diff: 0 },
      full: [R({ R: 1, vp: 1 })],
      complicated: [R({ R: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "The boy's rough circle is an old ward against the street cults' cellar rites — cleanly drawn and immediately useful.",
        complicated: "You copy the marks accurately, though the boy whispers that the house already knows your footstep.",
        failure: "The rain smears the chalk before you finish, and the boy bolts down the court with your shilling.",
      },
    },
    steady: {
      label: "Rub the chalk away before the watch sees",
      detail: "Steady · Free → +1 Standing.",
      full: [{ op: "standing", n: 1 }],
      complicated: [],
      failure: [],
      prose: {
        full: "The landlord thanks you for keeping panic off the steps, though the cellar grate feels colder than the night air.",
        complicated: "The landlord thanks you for keeping panic off the steps, though the cellar grate feels colder than the night air.",
        failure: "The landlord thanks you for keeping panic off the steps, though the cellar grate feels colder than the night air.",
      },
    },
  },
  {
    id: "r4_parlour_clock_four",
    title: "The Parlour Clock at Four",
    flavor: "Through a tall Belgravia drawing-room window you see a gilded mantel-clock ticking steadily backward from four, while footmen carry sealed crates down to the area steps.",
    uniquePerRun: true,
    trigger: { acts: [2, 3], minTerror: 8, districts: ["mayfair"], scope: ["district"] },
    press: {
      label: "Knock and ask the butler why",
      detail: "Press On · CHA + Etiquette, challenging. Full: +1 Testimony, +2 Deeds. Complicated: +1 Testimony, −1 Sanity. Fail: −2 Sanity.",
      test: { stat: "CHA", skill: "etiquette", diff: 2 },
      full: [R({ T: 1, vp: 2 })],
      complicated: [R({ T: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -2, flat: true })],
      prose: {
        full: "Behind his stiff bow, the butler slips you a guest-list from last night's parlour lodge — names Whitehall will not ignore.",
        complicated: "You pry a single patron's name from the household, though the backward ticking follows you down the steps.",
        failure: "The door shuts softly in your face; from inside, the clock strikes backward four times and leaves your hands trembling.",
      },
    },
    steady: {
      label: "Leave your card and note the house",
      detail: "Steady (Relief Valve) · Free → +1 Forensic, +1 Sanity.",
      full: [R({ F: 1, sanity: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You log the address and crest in your casebook and walk on before the square grows quieter.",
        complicated: "You log the address and crest in your casebook and walk on before the square grows quieter.",
        failure: "You log the address and crest in your casebook and walk on before the square grows quieter.",
      },
    },
  },
  {
    id: "r5_rivermans_bell",
    title: "The River-Man's Bell",
    flavor: "From somewhere beneath the Limehouse stairs a brass hand-bell tolls twice at dead tide, where no lighter should be moored and a single lantern burns on the black water.",
    uniquePerRun: true,
    plateId: "dls2",
    trigger: { acts: [1, 2, 3], districts: ["docks"], weatherIds: ["fog"], nightHours: true, scope: ["district", "night"] },
    press: {
      label: "Climb down the wet stairs with your lantern",
      detail: "Press On · STR + Survival, challenging. Full: +1 Forensic, +1 Deed. Complicated: +1 Chart, −1 Health. Fail: −1 Health, −1 Sanity.",
      test: { stat: "STR", skill: "survival", diff: 2 },
      full: [R({ F: 1, vp: 1 })],
      complicated: [R({ C: 1, health: -1 })],
      failure: [R({ health: -1, sanity: -1, flat: true })],
      prose: {
        full: "Tied to a piling below the tide-line is a sacrificial bundle wrapped in shipping canvas, stamped with a Docks factor's mark.",
        complicated: "You haul up a water-stained chart before the black water surges over your boots and chills you to the bone.",
        failure: "The stone step gives way in the slime; the bell stops dead as you scramble back to the quay, bruised and empty-handed.",
      },
    },
    steady: {
      label: "Pay a watchman to log the sound",
      detail: "Steady · Cost: 1s → +1 Testimony.",
      cost: { s: 1 },
      full: [R({ T: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The river-watchman enters the time and pier in his official book and gives you the harbour rumours in return.",
        complicated: "The river-watchman enters the time and pier in his official book and gives you the harbour rumours in return.",
        failure: "The river-watchman enters the time and pier in his official book and gives you the harbour rumours in return.",
      },
    },
  },
  {
    id: "r6_ledger_bank_queue",
    title: "The Ledger in the Bank Queue",
    flavor: "Ahead of you in the Threadneedle counting-house queue, a gaunt clerk drops a ruled ledger; the open page lists parish disappearances beside sums of gold marked IX.",
    uniquePerRun: true,
    plateId: "tc1",
    trigger: { acts: [1, 2, 3], districts: ["city"], minTerror: 8, scope: ["district", "street"] },
    press: {
      label: "Memorise the counter-signature before returning it",
      detail: "Press On · INT + Forensics, challenging. Full: +1 Forensic, +2 Deeds. Complicated: +1 Forensic, +1 Infamy. Fail: +1 Infamy, −1 Sanity.",
      test: { stat: "INT", skill: "forensics", diff: 2 },
      full: [R({ F: 1, vp: 2 })],
      complicated: [R({ F: 1 }), { op: "infamy", n: 1 }],
      failure: [R({ sanity: -1, flat: true }), { op: "infamy", n: 1 }],
      prose: {
        full: "The counter-signature belongs to a senior Threadneedle patron — hard proof tying City money to the Covenant's rites.",
        complicated: "You catch the initials before the clerk snatches the book back, glaring as if he has marked you for later.",
        failure: "The ink seems to crawl across the page; the clerk accuses you of prying, and every eye in the hall turns your way.",
      },
    },
    steady: {
      label: "Hand it back closed and ask who audited the page",
      detail: "Steady · Free → +1 Testimony.",
      full: [R({ T: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "Your discretion earns a quiet word from the clerk — enough to point you toward the right counting-house.",
        complicated: "Your discretion earns a quiet word from the clerk — enough to point you toward the right counting-house.",
        failure: "Your discretion earns a quiet word from the clerk — enough to point you toward the right counting-house.",
      },
    },
  },
  {
    id: "r7_crowd_looking_up",
    title: "The Crowd Looking Up",
    flavor: "A silent crowd of clerks, cabmen, and shop-girls stands frozen in the middle of the street, every face tilted upward toward a cold seam in the clouds above St Paul's.",
    uniquePerRun: true,
    trigger: { acts: [2, 3], minTerror: 8, london: true, scope: ["street", "district"] },
    press: {
      label: "Look up with them until your eyes adjust",
      detail: "Press On · WIL + Occult, very challenging. Full: +1 Arcane, +2 Deeds. Complicated: +1 Arcane, −1 Sanity. Fail: −2 Sanity.",
      test: { stat: "WIL", skill: "occult", diff: 3 },
      full: [R({ A: 1, vp: 2 })],
      complicated: [R({ A: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -2, flat: true })],
      prose: {
        full: "For one clear heartbeat you trace the dark geometry hanging over St Paul's — enough to record the alignment in your casebook.",
        complicated: "You glimpse the shape behind the clouds and write it down, though it takes a piece of your peace to do it.",
        failure: "Something above the dome seems to look back; you stagger against a railing as the crowd silently disperses.",
      },
    },
    steady: {
      label: "Break the spell and send them home",
      detail: "Steady (Relief Valve) · Free → −1 Terror, +1 Sanity.",
      full: [R({ sanity: 1 }), { op: "terror", n: -1 }],
      complicated: [],
      failure: [],
      prose: {
        full: "Your sharp voice snaps the lane back to itself. Hats go back on, lamps brighten, and the street breathes easier.",
        complicated: "Your sharp voice snaps the lane back to itself. Hats go back on, lamps brighten, and the street breathes easier.",
        failure: "Your sharp voice snaps the lane back to itself. Hats go back on, lamps brighten, and the street breathes easier.",
      },
    },
  },
  {
    id: "r8_logbook_written_ahead",
    title: "The Logbook Written Ahead",
    flavor: "In the packet-ship's lamp-lit cabin, the open leather logbook already bears an entry dated three days hence — written in wet seawater ink with your own ship's bearings.",
    uniquePerRun: true,
    plateId: "po1",
    trigger: { acts: [2, 3], abroad: true, scope: ["sea", "abroad"] },
    press: {
      label: "Check the coordinates against the charts",
      detail: "Press On · INT + Navigation, challenging. Full: +1 Chart, +1 Hour, +1 Deed. Complicated: +1 Chart, −1 Sanity. Fail: −1 Sanity.",
      test: { stat: "INT", skill: "navigation", diff: 2 },
      full: [R({ C: 1, hours: 1, vp: 1 })],
      complicated: [R({ C: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "The inked position marks a hidden Covenant drop-point off the shipping lane — a clean lead and a faster heading.",
        complicated: "You salvage a genuine chart bearing, though watching wet seawater ink dry on tomorrow's date rattles your sleep.",
        failure: "The bearings fold in on themselves until your compass needle spins wildly and the mate locks the cabin door.",
      },
    },
    steady: {
      label: "Tear out the page for your casebook",
      detail: "Steady · Free → +1 Arcane.",
      full: [R({ A: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You seal the damp page between dry leaves; the crew mutters on deck, but the proof is yours.",
        complicated: "You seal the damp page between dry leaves; the crew mutters on deck, but the proof is yours.",
        failure: "You seal the damp page between dry leaves; the crew mutters on deck, but the proof is yours.",
      },
    },
  },
  {
    id: "r9_passenger_never_eats",
    title: "The Passenger Who Never Eats",
    flavor: "At the far end of the hushed dining saloon sits a pale Victorian traveller in dark mourning attire; night after night his porcelain stays untouched while his eyes follow your casebook.",
    uniquePerRun: true,
    plateId: "eu1",
    trigger: { acts: [2, 3], abroad: true, scope: ["abroad", "sea"] },
    press: {
      label: "Sit opposite and ask his business",
      detail: "Press On · CHA + Etiquette, challenging. Full: +1 Testimony, +2 Deeds. Complicated: +1 Testimony, −1 Sanity. Fail: −1 Sanity.",
      test: { stat: "CHA", skill: "etiquette", diff: 2 },
      full: [R({ T: 1, vp: 2 })],
      complicated: [R({ T: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "He speaks in careful riddles about the Ninth Night in London, letting slip the name of the lodge waiting for his cargo.",
        complicated: "He answers one question before excusing himself, leaving his cold teacup and a lingering dread at your table.",
        failure: "He smiles without blinking and names the street where you lodge in London; you leave the saloon with your pulse pounding.",
      },
    },
    steady: {
      label: "Watch which station he leaves at",
      detail: "Steady · Free → +1 Chart.",
      full: [R({ C: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You keep your distance and note the port and courier who meets his luggage on the platform.",
        complicated: "You keep your distance and note the port and courier who meets his luggage on the platform.",
        failure: "You keep your distance and note the port and courier who meets his luggage on the platform.",
      },
    },
  },
  {
    id: "r10_bell_buoy_calm_water",
    title: "The Bell-Buoy in Calm Water",
    flavor: "Beyond the harbour breakwater, the riveted iron bell-buoy leans hard in mirror-black, dead-calm water, its heavy clapper swinging steadily though no wind stirs the mist.",
    uniquePerRun: true,
    plateId: "sa2",
    trigger: { acts: [2, 3], abroad: true, port: true, scope: ["abroad"] },
    press: {
      label: "Hire a skiff to inspect the chain",
      detail: "Press On · Cost: 1s. PER + Navigation, challenging. Full: +1 Forensic, +1 Deed. Complicated: +1 Forensic, −1 Health. Fail: −1 Health, −1 Sanity.",
      cost: { s: 1 },
      test: { stat: "PER", skill: "navigation", diff: 2 },
      full: [R({ F: 1, vp: 1 })],
      complicated: [R({ F: 1, health: -1 })],
      failure: [R({ health: -1, sanity: -1, flat: true })],
      prose: {
        full: "Fastened beneath the iron ring is a leaden seal bound for West India Docks — unmistakable Covenant workmanship.",
        complicated: "You scrape a clear rubbing from the chain before a sudden swell nearly tips the skiff.",
        failure: "The oarsman refuses to pull closer as the bell tolls faster; you return soaked, shaken, and empty-handed.",
      },
    },
    steady: {
      label: "Question the harbourmaster on the quay",
      detail: "Steady · Free → +1 Chart.",
      full: [R({ C: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The harbourmaster checks his arrival book and names the unmarked schooner that anchored past the breakwater.",
        complicated: "The harbourmaster checks his arrival book and names the unmarked schooner that anchored past the breakwater.",
        failure: "The harbourmaster checks his arrival book and names the unmarked schooner that anchored past the breakwater.",
      },
    },
  },
  {
    id: "r11_telegram_from_home",
    title: "The Telegram From Home",
    flavor: "Waiting on the consulate desk is a black-edged mourning telegram forwarded from London; the envelope is addressed to you in what looks impossibly like your own handwriting.",
    uniquePerRun: true,
    plateId: "as1",
    trigger: { acts: [2, 3], abroad: true, scope: ["abroad"] },
    press: {
      label: "Break the seal and read every word",
      detail: "Press On · WIL + Investigation, challenging. Full: +1 Testimony, +2 Deeds. Complicated: +1 Testimony, −1 Sanity. Fail: −2 Sanity.",
      test: { stat: "WIL", skill: "investigation", diff: 2 },
      full: [R({ T: 1, vp: 2 })],
      complicated: [R({ T: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -2, flat: true })],
      prose: {
        full: "Written in your own hand is a warning naming which London district the cults will strike next — impossible, yet true.",
        complicated: "The wire gives you a real clue, though staring at your own handwriting from three days before you sailed shakes your nerve.",
        failure: "The ink reads like a prayer spoken backward; your hands tremble so badly you can barely fold the slip away.",
      },
    },
    steady: {
      label: "Burn it unread in the grate",
      detail: "Steady (Relief Valve) · Free → +1 Sanity.",
      full: [R({ sanity: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You watch the paper curl to black ash. Whatever trick the Covenant meant to play dies in the fireplace.",
        complicated: "You watch the paper curl to black ash. Whatever trick the Covenant meant to play dies in the fireplace.",
        failure: "You watch the paper curl to black ash. Whatever trick the Covenant meant to play dies in the fireplace.",
      },
    },
  },
  {
    id: "r12_salt_library_steps",
    title: "The Salt on the Library Steps",
    flavor: "Though the inland archive lies a hundred miles from the coast, wet footprints crusted with white sea-salt climb the stone steps straight to the locked folio doors.",
    uniquePerRun: true,
    plateId: "af1",
    trigger: { acts: [2, 3], abroad: true, scope: ["abroad"] },
    press: {
      label: "Measure the wall and test the mortar",
      detail: "Press On · INT + Ancient Languages, challenging. Full: +1 Arcane, +2 Deeds. Complicated: +1 Arcane, −1 Sanity. Fail: −1 Sanity.",
      test: { stat: "INT", skill: "ancient", diff: 2 },
      full: [R({ A: 1, vp: 2 })],
      complicated: [R({ A: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, flat: true })],
      prose: {
        full: "Behind a loose stone sits a hollow niche holding a Covenant cipher and a dry fragment of a stolen London folio.",
        complicated: "You recover a scrap of the cipher, though the damp salt-air from the gap leaves a cold film on your skin.",
        failure: "The mortar is solid stone, yet something taps once from the far side; you step back from the wall with your heart hammering.",
      },
    },
    steady: {
      label: "Sketch the prints for the curator",
      detail: "Steady · Free → +1 Forensic.",
      full: [R({ F: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The curator compares your sketch to the archive's missing-books register and shares a clean forensic lead.",
        complicated: "The curator compares your sketch to the archive's missing-books register and shares a clean forensic lead.",
        failure: "The curator compares your sketch to the archive's missing-books register and shares a clean forensic lead.",
      },
    },
  },

  {
    id: "c1_parlour_auction",
    title: "The Closed-Door Auction",
    flavor: "Behind velvet curtains off Mount Street, a dozen gentlemen in evening dress bid in silence for a salt-crusted basalt shard marked with the Roman numeral IX. The auctioneer never speaks a single name aloud.",
    uniquePerRun: true,
    plateId: "mb1",
    trigger: { acts: [1, 2, 3], london: true, districts: ["mayfair", "city"], scope: ["street", "district"] },
    press: {
      label: "Bid a sovereign to read the provenance card",
      detail: "Press On · CHA + Deception, challenging (costs 1s). Full: +1 Arcane, +1 Testimony, +1 Deed. Complicated: +1 Arcane, −1s. Fail: +1 Infamy in Mayfair, −1s.",
      cost: { s: 1 },
      test: { stat: "CHA", skill: "deception", diff: 2 },
      full: [R({ A: 1, T: 1, vp: 1, s: -1 })],
      complicated: [R({ A: 1, s: -1 })],
      failure: [R({ s: -1 }), { op: "infamy", area: "mayfair", n: 1 }],
      prose: {
        full: "You hold the shard's manifest just long enough to memorize the shipping house and the Belgravia patron before yielding the bid.",
        complicated: "You catch the crate's origin port before a club steward politely eases you back toward the stair.",
        failure: "Three gentlemen turn in unison. Your face is remembered at the door, and your shilling stays on the baize.",
      },
    },
    steady: {
      label: "Note the carriage crests from across the square",
      detail: "Steady · Free → +1 Testimony.",
      full: [R({ T: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You copy two ducal crests into your pocket-book by gaslight and slip away before the broughams roll.",
        complicated: "You copy two ducal crests into your pocket-book by gaslight and slip away before the broughams roll.",
        failure: "You copy two ducal crests into your pocket-book by gaslight and slip away before the broughams roll.",
      },
    },
  },
  {
    id: "c2_red_chalk_door",
    title: "Red Chalk on the Threshold",
    flavor: "Someone has drawn a neat crimson chalk triangle on the lintel of a lodging-house where three dock-hands vanished last month. A saucer of ash sits cooling on the step.",
    uniquePerRun: true,
    plateId: "wc4",
    trigger: { acts: [1, 2, 3], london: true, districts: ["whitechapel", "southwark", "docks"], scope: ["street", "transit"] },
    press: {
      label: "Scrub the mark with salt and wait in the alley",
      detail: "Press On · WIL + Occult, standard. Full: −1 Terror, +1 Deed, +1 Arcane. Complicated: +1 Arcane, −1 Sanity. Fail: −1 Sanity, −1 Health.",
      test: { stat: "WIL", skill: "occult", diff: 1 },
      full: [R({ terror: -1, vp: 1, A: 1 })],
      complicated: [R({ A: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, health: -1, flat: true })],
      prose: {
        full: "The ash hisses cold under your salt; the watcher at the corner sees the broken sign and melts back into the fog.",
        complicated: "The chalk smears like damp soot across your palm, leaving a cold ringing behind your eyes—yet the sign is spoiled.",
        failure: "A shadow darts from the doorway and knocks your lantern aside; you strike the cobbles breathless as footsteps vanish.",
      },
    },
    steady: {
      label: "Warn the landlady and bar the shutters",
      detail: "Steady · Free → +1 Sanity, +1 Standing here.",
      full: [R({ sanity: 1 }), { op: "standing", n: 1 }],
      complicated: [],
      failure: [],
      prose: {
        full: "The landlady bolts the door and presses a warm mug of tea into your hands; one house sleeps safer tonight.",
        complicated: "The landlady bolts the door and presses a warm mug of tea into your hands; one house sleeps safer tonight.",
        failure: "The landlady bolts the door and presses a warm mug of tea into your hands; one house sleeps safer tonight.",
      },
    },
  },
  {
    id: "c3_parish_roll_erased",
    title: "The Erased Parish Roll",
    flavor: "In the vestry vestment-book, nine lines of September burials have been scraped cleanly away with a penknife and overwritten in a clerk's neat hand: 'Removed by Fever — No Kin.'",
    uniquePerRun: true,
    plateId: "tc1",
    trigger: { acts: [1, 2, 3], london: true, scope: ["street", "district"] },
    press: {
      label: "Take a pencil rubbing of the indented parchment",
      detail: "Press On · INT + Forensics, standard. Full: +1 Forensic, +1 Testimony, +1 Deed. Complicated: +1 Forensic, −1 Hour. Fail: −1 Hour, −1 Sanity.",
      test: { stat: "INT", skill: "forensics", diff: 1 },
      full: [R({ F: 1, T: 1, vp: 1 })],
      complicated: [R({ F: 1, hours: -1 })],
      failure: [R({ hours: -1, sanity: -1, flat: true })],
      prose: {
        full: "Beneath the graphite, nine real names rise out of the parchment—every one of them lodged within a mile of a buried Covenant anchor.",
        complicated: "The rubbing takes an hour by guttering taper, yielding three partial addresses near the river stairs.",
        failure: "The vestry door latches behind you with a dry click; by the time you force the bolt, the candle is dead and your hands are shaking.",
      },
    },
    steady: {
      label: "Copy the clerk's signature and leave quietly",
      detail: "Steady · Free → +1 Forensic.",
      full: [R({ F: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The clerk's hand is unmistakable—the same copperplate slant that signs Threadneedle bills of lading.",
        complicated: "The clerk's hand is unmistakable—the same copperplate slant that signs Threadneedle bills of lading.",
        failure: "The clerk's hand is unmistakable—the same copperplate slant that signs Threadneedle bills of lading.",
      },
    },
  },
  {
    id: "c4_drowned_stair_bell",
    title: "The Bell Under the Quay",
    flavor: "At dead low tide, a bronze hand-bell tolls three slow strokes from beneath the rotting pilings of Wapping Stairs—yet the water stands black and empty, and the tide is already turning two hours early.",
    uniquePerRun: true,
    plateId: "dl1",
    trigger: { acts: [2, 3], london: true, districts: ["docks", "southwark"], scope: ["street", "transit"] },
    press: {
      label: "Climb down the wet iron ladder to look under the arch",
      detail: "Press On · PER + Navigation, challenging. Full: +1 Arcane, +1 Reagent, +1 Deed. Complicated: +1 Reagent, −1 Health. Fail: −1 Health, −1 Sanity.",
      test: { stat: "PER", skill: "navigation", diff: 2 },
      full: [R({ A: 1, reagents: 1, vp: 1 })],
      complicated: [R({ reagents: 1, health: -1, flat: true })],
      failure: [R({ health: -1, sanity: -1, flat: true })],
      prose: {
        full: "Tied to an iron ring below the waterline you find a wax-sealed Covenant phial and a brass clapper etched with nine notches.",
        complicated: "The slick rungs scrape your palms raw, but you haul up a dry tin of ritual chalk before the black surge hits.",
        failure: "An icy wave slams the pilings and drags your coat under for a heart-stopping second before you claw back to the quay.",
      },
    },
    steady: {
      label: "Mark the early tide in your casebook and step back",
      detail: "Steady · Free → +1 Sanity, +1 Chart.",
      full: [R({ sanity: 1, C: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "Two hours early on a neap tide—impossible by nature, and proof enough for your river charts.",
        complicated: "Two hours early on a neap tide—impossible by nature, and proof enough for your river charts.",
        failure: "Two hours early on a neap tide—impossible by nature, and proof enough for your river charts.",
      },
    },
  },
  {
    id: "c5_black_envelope",
    title: "The Black-Bordered Dispatch",
    flavor: "A boy in a livery coat with no crest presses a heavy black-waxed envelope into your glove and vanishes into the crowd. Inside sits a crisp bank draft for five shillings and one line: 'Walk past the Ninth Hour and keep your breath.'",
    uniquePerRun: true,
    plateId: "sb1",
    trigger: { acts: [2, 3], london: true, scope: ["street", "district"] },
    press: {
      label: "Pocket the draft and trace the bank's watermark",
      detail: "Press On · Dark Bargain (Automatic): +5s, +1 Taint, +1 Testimony.",
      full: [R({ s: 5, taint: 1, T: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The silver weighs heavier than ordinary coin, yet the Threadneedle watermark names the very counting-house bankrolling the Lodges.",
        complicated: "The silver weighs heavier than ordinary coin, yet the Threadneedle watermark names the very counting-house bankrolling the Lodges.",
        failure: "The silver weighs heavier than ordinary coin, yet the Threadneedle watermark names the very counting-house bankrolling the Lodges.",
      },
    },
    steady: {
      label: "Burn the draft over a brazier and hold your ground",
      detail: "Steady · Free → +2 Sanity, +1 Deed.",
      full: [R({ sanity: 2, vp: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "The bank paper curls to grey ash over a chestnut-seller's coals. Whoever watches from the cabs knows you cannot be bought.",
        complicated: "The bank paper curls to grey ash over a chestnut-seller's coals. Whoever watches from the cabs knows you cannot be bought.",
        failure: "The bank paper curls to grey ash over a chestnut-seller's coals. Whoever watches from the cabs knows you cannot be bought.",
      },
    },
  },
  {
    id: "c6_colony_manifest",
    title: "The Ninth-Hour Manifest",
    flavor: "On a foreign customs wharf, a crate stencilled 'BRITISH MUSEUM — FRAGILE' leaks dry desert salt across the planks. Its wax bill of lading is signed not by a curator, but by 'The Ninth Hour, London.'",
    uniquePerRun: true,
    plateId: "eu1",
    trigger: { acts: [1, 2, 3], abroad: true, scope: ["street", "district", "transit", "abroad"] },
    press: {
      label: "Pry a slat and switch the bill of lading",
      detail: "Press On · INT + Investigation, challenging. Full: +1 Chart, +1 Arcane, +2 Deeds. Complicated: +1 Chart, −1 Sanity. Fail: −1 Sanity, −1s bribe.",
      test: { stat: "INT", skill: "investigation", diff: 2 },
      full: [R({ C: 1, A: 1, vp: 2 })],
      complicated: [R({ C: 1, sanity: -1, flat: true })],
      failure: [R({ sanity: -1, s: -1, flat: true })],
      prose: {
        full: "You divert the cursed crate to a bonded quarantine shed and pocket the Covenant's London berth schedule.",
        complicated: "Inside the slat lies a basalt seal that makes your teeth ache; you copy the ship's berth and hammer the wood shut.",
        failure: "A harbour clerk spots your knife; it costs a shilling to wave him off while the crate is swung aboard the London packet.",
      },
    },
    steady: {
      label: "Copy the steamer's arrival berth at West India Docks",
      detail: "Steady · Free → +1 Chart, +1 Deed.",
      full: [R({ C: 1, vp: 1 })],
      complicated: [],
      failure: [],
      prose: {
        full: "You log the steamer's name, draft, and West India berth—London will be waiting when she docks.",
        complicated: "You log the steamer's name, draft, and West India berth—London will be waiting when she docks.",
        failure: "You log the steamer's name, draft, and West India berth—London will be waiting when she docks.",
      },
    },
  },
];

export const UNSETTLING_BY_ID = Object.fromEntries(UNSETTLING_EVENTS.map((e) => [e.id, e]));

export function isUnsettlingCardId(id: string | undefined): boolean {
  if (!id) return false;
  return UNSETTLING_EVENTS.some((e) => e.id === id || e.plateId === id);
}

export function ledgerOf(g: Game): {
  seen: Record<string, number>;
  lastEventDay?: number;
  history: { day: number; id: string; title: string; outcome: string }[];
} {
  const raw = g.eventLedger;
  const history = Array.isArray(raw?.history) ? raw!.history!.slice(-12) : [];
  return {
    seen: raw?.seen && typeof raw.seen === "object" ? { ...raw.seen } : {},
    lastEventDay: raw?.lastEventDay,
    history,
  };
}

function writeLedger(g: Game, next: ReturnType<typeof ledgerOf>) {
  g.eventLedger = {
    seen: next.seen,
    lastEventDay: next.lastEventDay,
    history: next.history.slice(-12),
  };
}

function blockedModal(g: Game): boolean {
  const kind = g.modal?.kind;
  if (kind === "heir" || kind === "final") return true;
  if (g.modal?.kind === "roll" && (g.modal.ctx.type === "confront" || g.modal.ctx.type === "horror")) return true;
  if (g.pending?.kind === "roll" && (g.pending.ctx.type === "confront" || g.pending.ctx.type === "horror")) return true;
  if (g.modal || g.pending) return true;
  return false;
}

function siteArea(p: Player): string {
  return SITE_BY_ID[p.site]?.area ?? "";
}

function matchesTrigger(g: Game, p: Player, ev: UnsettlingEventDef, scope: UnsettlingScope): boolean {
  const t = ev.trigger;
  if (!t) return true;
  if (t.acts && !t.acts.includes(g.act)) return false;
  if (t.minTerror != null && g.terror < t.minTerror) return false;
  if (t.maxTerror != null && g.terror > t.maxTerror) return false;
  if (t.weatherIds && !t.weatherIds.includes(g.weather.id) && !(t.nightHours && (p.hours <= 2 || g.phase === "night" || g.flags.includes("lamplit")))) return false;
  if (t.seasons && g.season && !t.seasons.includes(g.season)) return false;
  if (t.scope && !t.scope.includes(scope) && !(t.nightHours && (scope === "night" || p.hours <= 2))) return false;
  const area = siteArea(p);
  const london = isLondon(area);
  if (t.london && !london && !p.atSea) return false;
  if (t.abroad && london && !p.atSea) return false;
  if (t.districts && !t.districts.includes(area)) return false;
  if (t.siteIds && !t.siteIds.includes(p.site)) return false;
  if (t.callingIds && !t.callingIds.includes(p.professionId)) return false;
  if (t.port && SITE_BY_ID[p.site]?.type !== "port" && !t.abroad) return false;
  if (t.requiresItemIds && !t.requiresItemIds.every((id) => p.items.some((i) => i.id === id && i.uses > 0))) return false;
  if (t.requiresRelicIds && !t.requiresRelicIds.every((id) => p.relics.includes(id))) return false;
  if (t.nightHours && !(p.hours <= 2 || g.phase === "night" || g.flags.includes("lamplit") || scope === "night")) {
    if (!(t.weatherIds && t.weatherIds.includes(g.weather.id))) return false;
  }
  if (g.act === 1 && (t.abroad || scope === "abroad" || scope === "sea")) return false;
  if (g.act >= 2 && t.minTerror == null && g.terror < 8 && (scope === "abroad" || scope === "sea") && g.act === 2) {
    /* Act II unlocks abroad/sea; high terror preferred but not required for those pools */
  }
  return true;
}

export function eligibleUnsettlingEvents(g: Game, p: Player, scope: UnsettlingScope): UnsettlingEventDef[] {
  const ledger = ledgerOf(g);
  return UNSETTLING_EVENTS.filter((ev) => {
    if (ev.uniquePerRun && ledger.seen[ev.id] != null) return false;
    if (ev.cooldownDays && ledger.seen[ev.id] != null && g.day - ledger.seen[ev.id]! < ev.cooldownDays) return false;
    if (!matchesTrigger(g, p, ev, scope)) return false;
    if (g.act === 3 && g.terror >= 8 && ev.trigger?.minTerror !== 8) {
      const high = UNSETTLING_EVENTS.some((other) => other.trigger?.minTerror === 8 && matchesTrigger(g, p, other, scope) && !(other.uniquePerRun && ledger.seen[other.id] != null));
      if (high && ev.trigger?.minTerror !== 8) return false;
    }
    return true;
  });
}

function choiceToApproach(id: string, choice: UnsettlingChoice): Approach {
  return {
    id,
    label: choice.label,
    detail: choice.detail,
    ...(choice.test ? { test: choice.test } : {}),
    ...(choice.cost ? { cost: choice.cost } : {}),
    full: choice.full,
    complicated: choice.complicated.length ? choice.complicated : choice.full,
    failure: choice.failure.length ? choice.failure : choice.full,
    stakeText: {
      full: choice.prose.full,
      complicated: choice.prose.complicated,
      failure: choice.prose.failure,
    },
  };
}

export function openUnsettlingEvent(g: Game, ev: UnsettlingEventDef): boolean {
  if (blockedModal(g)) return false;
  g.modal = {
    kind: "roll",
    title: ev.title,
    flavor: ev.flavor,
    category: "unfavorable",
    approaches: [choiceToApproach("A", ev.press), choiceToApproach("B", ev.steady)],
    cardId: ev.plateId ?? ev.id,
    ctx: { type: "encounter", unsettlingId: ev.id },
  };
  return true;
}

export function maybeTriggerUnsettlingEvent(g: Game, scope: UnsettlingScope): boolean {
  if (g.screen !== "play" || g.result || g.phase === "over") return false;
  if (blockedModal(g)) return false;
  const ledger = ledgerOf(g);
  if (ledger.lastEventDay === g.day) return false;
  const p = g.players[g.active];
  if (!p?.alive) return false;
  if (g.act === 1 && g.day === 1 && scope !== "night" && p.hours > 2) return false;
  if (ledger.lastEventDay != null && g.day - ledger.lastEventDay < 2 && !(g.day === 2 && ledger.lastEventDay === 1)) {
    if (!(g.day === 1)) return false;
  }
  if (ledger.lastEventDay != null && g.day - ledger.lastEventDay < 1) return false;
  if (ledger.lastEventDay != null && g.day - ledger.lastEventDay < 2 && g.day > 2) return false;
  const pool = eligibleUnsettlingEvents(g, p, scope);
  if (!pool.length) return false;
  const pick = pool[(g.seed + g.day * 17 + p.site.length) % pool.length]!;
  return openUnsettlingEvent(g, pick);
}

export function debugTriggerUnsettlingEvent(g0: Game, eventId: string): Game {
  const g = JSON.parse(JSON.stringify(g0)) as Game;
  if (g.screen !== "play" || !g.players.length || g.result) return g0;
  if (g.modal?.kind === "heir" || g.modal?.kind === "final") return g0;
  if (g.modal?.kind === "roll" && (g.modal.ctx.type === "confront" || g.modal.ctx.type === "horror")) return g0;
  const ev = UNSETTLING_BY_ID[eventId];
  if (!ev) return g0;
  g.modal = null;
  g.pending = null;
  openUnsettlingEvent(g, ev);
  const ledger = ledgerOf(g);
  ledger.lastEventDay = g.day;
  writeLedger(g, ledger);
  return g;
}

export function recordUnsettlingResolution(g: Game, eventId: string, outcome: string) {
  const ev = UNSETTLING_BY_ID[eventId];
  if (!ev) return;
  const ledger = ledgerOf(g);
  ledger.seen[ev.id] = g.day;
  ledger.lastEventDay = g.day;
  const key = `${ev.id}:${g.day}`;
  const prior = ledger.history.filter((h) => `${h.id}:${h.day}` !== key);
  ledger.history = [...prior, { day: g.day, id: ev.id, title: ev.title, outcome }].slice(-12);
  writeLedger(g, ledger);
}

export function unsettlingProse(eventId: string, approachId: string, outcome: "full" | "complicated" | "failure"): string {
  const ev = UNSETTLING_BY_ID[eventId];
  if (!ev) return "";
  const choice = approachId === "B" ? ev.steady : ev.press;
  return choice.prose[outcome] ?? choice.prose.full;
}

export function rumourFromLedger(g: Game): string | null {
  const hist = ledgerOf(g).history;
  const prev = [...hist].reverse().find((h) => h.day === g.day - 1);
  if (!prev) return null;
  return `CITY RUMOUR — ${prev.title}: ${prev.outcome}`;
}

export function witnessForArea(area: string): StreetWitnessDef | undefined {
  return STREET_WITNESSES.find((w) => w.districts.includes(area));
}

export function pickAntagonistTrace(seed: number, act: number): string {
  return ANTAGONIST_TRACES[(seed + act * 13) % ANTAGONIST_TRACES.length]!;
}
