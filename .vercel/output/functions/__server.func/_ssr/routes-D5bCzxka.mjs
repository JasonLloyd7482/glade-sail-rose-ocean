import { i as __toESM } from "../_runtime.mjs";
import { d as require_react_dom, q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D5bCzxka.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = require_react_dom();
var STATS = [
	"STR",
	"CHA",
	"LOR",
	"PER",
	"INT",
	"WIL"
];
var STAT_NAME = {
	STR: "Strength",
	CHA: "Charm",
	LOR: "Lore",
	PER: "Perception",
	INT: "Intelligence",
	WIL: "Willpower"
};
var SKILL_NAME = Object.fromEntries([
	{
		id: "ancient",
		name: "Ancient Languages"
	},
	{
		id: "deception",
		name: "Deception"
	},
	{
		id: "etiquette",
		name: "Etiquette"
	},
	{
		id: "firearms",
		name: "Firearms"
	},
	{
		id: "forensics",
		name: "Forensics"
	},
	{
		id: "intimidation",
		name: "Intimidation"
	},
	{
		id: "investigation",
		name: "Investigation"
	},
	{
		id: "medicine",
		name: "Medicine"
	},
	{
		id: "mesmerism",
		name: "Mesmerism"
	},
	{
		id: "navigation",
		name: "Navigation"
	},
	{
		id: "occult",
		name: "Occult Rituals"
	},
	{
		id: "seduction",
		name: "Seduction"
	},
	{
		id: "stealth",
		name: "Stealth"
	},
	{
		id: "streetwise",
		name: "Streetwise"
	},
	{
		id: "survival",
		name: "Survival & Tracking"
	}
].map((s) => [s.id, s.name]));
var STATE_LABEL = {
	normal: "normal",
	tense: "tense",
	blighted: "blighted",
	infested: "infested",
	abandoned: "abandoned",
	corrupted: "corrupted",
	sanctified: "sanctified"
};
var TYPE_LABEL = {
	rookery: "Rookery",
	society: "Society",
	institution: "Institution",
	sacred: "Sacred",
	necropolis: "Necropolis",
	port: "Port",
	ruin: "Ruin",
	wilderness: "Wilderness"
};
var LONDON = [
	"whitechapel",
	"mayfair",
	"city",
	"docks",
	"southwark"
];
var REGIONS = [
	"europe",
	"asia",
	"africa",
	"north_america",
	"south_america",
	"oceania",
	"polar"
];
var AREA_NAME = {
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
	polar: "The Polar Reaches"
};
[...LONDON, ...REGIONS];
function isLondon(area) {
	return LONDON.includes(area);
}
function ap(id, label, stat, skill, diff, full, mid, fail, cost) {
	return {
		id,
		label,
		...stat ? { test: {
			stat,
			...skill ? { skill } : {},
			diff
		} } : {},
		...cost ? { cost } : {},
		full,
		complicated: mid,
		failure: fail
	};
}
var R = (p) => ({
	op: "res",
	...p
});
var SITES = [
	site("L-WC1", "The Rookery", "whitechapel", "London", "rookery", "tense", {
		populous: true,
		market: true,
		holding: true,
		actionName: "Doss-House & Whispers",
		actionHours: 1,
		actionText: "A penny bed and a dozen secrets. Gain 1 Testimony. Lodging here is free.",
		approaches: [ap("A", "Take the bed and listen", null, void 0, 0, [R({ T: 1 }), {
			op: "journal",
			text: "The doss-house gave me a name for the price of nothing."
		}], [], [])]
	}),
	site("L-WC2", "The London Hospital", "whitechapel", "London", "institution", "normal", {
		populous: true,
		slots: 2,
		actionName: "Wards & Dead-House",
		actionHours: 2,
		actionText: "Pay 1s to heal 3 Health, or read a body for Forensic evidence.",
		approaches: [ap("A", "Pay the ward (1s) and be mended", null, void 0, 0, [R({ health: 3 })], [], [], { s: 1 }), ap("B", "Examine the dead-house", "INT", "forensics", 0, [R({
			F: 2,
			xp: 1
		})], [R({ F: 1 })], [R({ sanity: -1 })])]
	}),
	site("L-WC3", "Christ Church, Spitalfields", "whitechapel", "London", "sacred", "normal", {
		populous: true,
		actionName: "Sanctuary",
		actionHours: 2,
		actionText: "Recover 2 Sanity. Rituals here ask one fewer Reagent.",
		approaches: [ap("A", "Sit until the bells steady you", null, void 0, 0, [R({ sanity: 2 }), {
			op: "flag",
			id: "sacred_rite"
		}], [], [])]
	}),
	site("L-WCH", "The Ossuary Beneath", "whitechapel", "London", "necropolis", "blighted", {
		hidden: true,
		actionName: "Bone-Reading",
		actionHours: 2,
		actionText: "A stained-glass door that was not there yesterday. Lore and rite, for Arcane evidence.",
		approaches: [ap("A", "Read the bones", "LOR", "occult", 2, [R({
			A: 2,
			xp: 1
		})], [R({
			A: 1,
			sanity: -1
		})], [R({ sanity: -2 })])]
	}),
	site("L-MB1", "The Belgravia Salon", "mayfair", "London", "society", "normal", {
		populous: true,
		market: true,
		water: true,
		actionName: "Drawing-Room Intrigue",
		actionHours: 2,
		actionText: "Charm and Etiquette. Success opens a commission and Testimony.",
		approaches: [ap("A", "Take a chair and a secret", "CHA", "etiquette", 0, [
			R({
				T: 1,
				vp: 1
			}),
			{
				op: "standing",
				n: 1
			},
			{ op: "commission" }
		], [R({ T: 1 }), { op: "commission" }], [R({ sanity: -1 })])]
	}),
	site("L-MB2", "The Carlton Club", "mayfair", "London", "society", "normal", {
		populous: true,
		telegraph: true,
		holding: true,
		actionName: "Members Only",
		actionHours: 2,
		actionText: "Pay 2s for club gossip and Admiralty charts.",
		approaches: [ap("A", "Pay the subscription (2s)", null, void 0, 0, [R({
			T: 1,
			C: 1
		})], [], [], { s: 2 })]
	}),
	site("L-MB3", "Harley Street", "mayfair", "London", "institution", "normal", {
		populous: true,
		actionName: "The Surgeon's Price",
		actionHours: 2,
		actionText: "Pay 3s to restore Health, or accept a favour and a stain.",
		approaches: [ap("A", "Pay the fee (3s)", null, void 0, 0, [{
			op: "healMax",
			which: "health"
		}], [], [], { s: 3 }), ap("B", "Let him ask a favour", null, void 0, 0, [R({
			health: 4,
			taint: 1
		}), {
			op: "journal",
			text: "He did not write the favour down. He will not need to."
		}], [], [])]
	}),
	site("L-MBH", "The Sealed Library", "mayfair", "London", "ruin", "tense", {
		hidden: true,
		actionName: "Forbidden Shelves",
		actionHours: 2,
		actionText: "Ancient Languages, challenging. Arcane evidence, or a relic if you are flawless.",
		approaches: [ap("A", "Open what was sealed", "LOR", "ancient", 2, [R({ A: 2 }), { op: "relic" }], [R({ A: 1 })], [R({ sanity: -2 })])]
	}),
	site("L-DL1", "West India Docks", "docks", "London", "port", "normal", {
		populous: true,
		emptiesAfterDark: true,
		market: true,
		telegraph: true,
		holding: true,
		gateway: true,
		water: true,
		slots: 2,
		actionName: "Manifests & Imports",
		actionHours: 1,
		actionText: "The world's gateway. Buy Reagents at 1s from the market, or take a chart.",
		approaches: [ap("A", "Copy a manifest", null, void 0, 0, [R({ C: 1 })], [], [])]
	}),
	site("L-DL2", "Limehouse Opium Den", "docks", "London", "rookery", "tense", {
		populous: true,
		market: true,
		actionName: "The Pipe & the Whisper",
		actionHours: 2,
		actionText: "Two Testimony, and a little of your mind. Or buy a tincture inside the market.",
		approaches: [ap("A", "Take the pipe", null, void 0, 0, [R({
			T: 2,
			sanity: -1
		})], [], [])]
	}),
	site("L-DL3", "The Thames Foreshore", "docks", "London", "wilderness", "tense", {
		water: true,
		actionName: "Mudlarking",
		actionHours: 2,
		actionText: "Perception and tracking along the tide. Charts and Reagents, or the river takes blood.",
		approaches: [ap("A", "Work the mud", "PER", "survival", 0, [R({
			C: 1,
			R: 1
		})], [R({ R: 1 })], [R({ health: -2 })])]
	}),
	site("L-DL4", "Royal Observatory, Greenwich", "docks", "London", "institution", "normal", {
		telegraph: true,
		actionName: "Transit Circle",
		actionHours: 2,
		actionText: "Intelligence and Navigation. The sky still pretends to be a map.",
		approaches: [ap("A", "Take the sighting", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })])]
	}),
	site("L-DLH", "The Drowned Stair", "docks", "London", "ruin", "infested", {
		hidden: true,
		water: true,
		actionName: "Steps into the River",
		actionHours: 3,
		actionText: "An anchor of the Drowned King. Very challenging. Arcane evidence and a relic, or the river looks back.",
		approaches: [ap("A", "Descend", "WIL", "occult", 3, [R({ A: 3 }), { op: "relic" }], [R({
			A: 1,
			sanity: -2
		})], [R({ sanity: -3 })])]
	}),
	site("L-TC1", "The Bank of England", "city", "London", "institution", "tense", {
		populous: true,
		emptiesAfterDark: true,
		telegraph: true,
		holding: true,
		slots: 2,
		actionName: "Threadneedle Street",
		actionHours: 1,
		actionText: "Deposit purse into the vault, or take a loan of 6s to be repaid as 8s.",
		approaches: [ap("A", "Deposit every loose shilling", null, void 0, 0, [{
			op: "flag",
			id: "deposit"
		}], [], []), ap("B", "Take the quiet loan", null, void 0, 0, [{ op: "loan" }], [], [])]
	}),
	site("L-TC2", "St Paul's Cathedral", "city", "London", "sacred", "normal", {
		populous: true,
		holding: true,
		slots: 2,
		actionName: "The Whispering Gallery",
		actionHours: 2,
		actionText: "Walk the gallery: +2 Sanity and +1 Arcane, then 1 Sanity. Or buy back a little honour.",
		approaches: [ap("A", "Walk the gallery", null, void 0, 0, [R({
			sanity: 2,
			A: 1
		}), R({
			sanity: -1,
			flat: true
		})], [], []), ap("B", "Public penance", null, void 0, 0, [{ op: "clearInfamy" }], [], [], { s: 2 })]
	}),
	site("L-TC3", "London Stone", "city", "London", "ruin", "tense", {
		populous: true,
		emptiesAfterDark: true,
		actionName: "The Ley Hum",
		actionHours: 2,
		actionText: "Lore and rite. The stone answers in maps and prayers.",
		approaches: [ap("A", "Set your ear to the stone", "LOR", "occult", 0, [R({
			A: 1,
			C: 1
		})], [R({
			A: 1,
			sanity: -1
		})], [R({ sanity: -2 })])]
	}),
	site("L-TC4", "The British Museum", "city", "London", "institution", "normal", {
		populous: true,
		emptiesAfterDark: true,
		slots: 2,
		actionName: "Reading Room",
		actionHours: 2,
		actionText: "Read under the lamps: no roll, +1 Arcane, then 1 Sanity. Or study a relic you already carry for 2 XP.",
		approaches: [ap("A", "Read under the lamps", null, void 0, 0, [R({ A: 1 }), R({
			sanity: -1,
			flat: true
		})], [], []), ap("B", "Study a relic in your cabinet", null, void 0, 0, [R({ xp: 2 }), {
			op: "flag",
			id: "studied"
		}], [], [])]
	}),
	site("L-TCH", "The Vault Below Threadneedle", "city", "London", "ruin", "blighted", {
		hidden: true,
		actionName: "Gold That Was Never Minted",
		actionHours: 2,
		actionText: "Take 5s and a stain, or read the false coin for Forensic evidence.",
		approaches: [ap("A", "Fill your pockets", null, void 0, 0, [R({
			s: 5,
			taint: 1
		})], [], []), ap("B", "Assay the gold", "INT", "forensics", 2, [R({ F: 2 })], [R({ F: 1 })], [R({ sanity: -1 })])]
	}),
	site("L-SB1", "London Bridge Terminus", "southwark", "London", "port", "normal", {
		populous: true,
		emptiesAfterDark: true,
		market: true,
		telegraph: true,
		holding: true,
		gateway: true,
		slots: 2,
		actionName: "The Boat-Train",
		actionHours: 1,
		actionText: "A timetable worth a chart. Your next rail or packet fare is 1s cheaper.",
		approaches: [ap("A", "Note the timetable", null, void 0, 0, [R({ C: 1 }), {
			op: "flag",
			id: "cheap_ticket"
		}], [], [])]
	}),
	site("L-SB2", "Borough Music Hall", "southwark", "London", "society", "normal", {
		populous: true,
		market: true,
		actionName: "Limelight",
		actionHours: 2,
		actionText: "Seduction or deception. The hall pays in coin and confession.",
		approaches: [ap("A", "Take the stage", "CHA", "seduction", 0, [R({
			s: 3,
			T: 1
		})], [R({ T: 1 })], [R({ sanity: -1 })])]
	}),
	site("L-SB3", "Cross Bones Graveyard", "southwark", "London", "necropolis", "tense", {
		actionName: "The Outcast Dead",
		actionHours: 2,
		actionText: "Mesmerism or forensics. The forgotten still want a hearing.",
		approaches: [ap("A", "Let them speak", "WIL", "mesmerism", 0, [R({
			T: 1,
			F: 1
		})], [R({
			T: 1,
			sanity: -1
		})], [R({ sanity: -2 })])]
	}),
	site("L-SB4", "Bethlem Royal Hospital", "southwark", "London", "institution", "tense", {
		populous: true,
		slots: 2,
		actionName: "Bedlam's Ward",
		actionHours: 2,
		actionText: "Pay 2s to recover 4 Sanity, or interview a patient and pay in kind.",
		approaches: [ap("A", "Pay for a quiet hour (2s)", null, void 0, 0, [R({ sanity: 4 })], [], [], { s: 2 }), ap("B", "Interview a patient", null, void 0, 0, [R({
			T: 1,
			A: 1,
			sanity: -1
		})], [], [])]
	}),
	site("L-SBH", "Beneath the Globe", "southwark", "London", "ruin", "tense", {
		hidden: true,
		actionName: "The Last Rehearsal",
		actionHours: 2,
		actionText: "Charm and deception, challenging. The players left a door.",
		approaches: [ap("A", "Take a part", "CHA", "deception", 2, [R({
			A: 2,
			xp: 1
		})], [R({ A: 1 })], [R({ sanity: -2 })])]
	}),
	site("E1", "Edinburgh — Greyfriars", "europe", "Edinburgh", "necropolis", "normal", {
		populous: true,
		telegraph: true,
		actionName: "The Mortsafes",
		actionHours: 2,
		actionText: "Forensics among the resurrection-men. Evidence, and a Reagent from the kirkyard.",
		approaches: [ap("A", "Open a mortsafe", "INT", "forensics", 0, [R({
			F: 1,
			R: 1
		})], [R({ F: 1 })], [R({ health: -1 })])]
	}),
	site("E2", "Whitby — The Abbey Ruins", "europe", "Whitby", "ruin", "tense", {
		actionName: "199 Steps",
		actionHours: 2,
		actionText: "Ancient languages on the abbey stair. Arcane evidence; a relic if the reading is clean.",
		approaches: [ap("A", "Climb and translate", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({ A: 1 })], [R({
			sanity: -1,
			health: -1
		})])]
	}),
	site("E3", "Paris — Les Catacombes", "europe", "Paris", "necropolis", "tense", {
		actionName: "Empire of the Dead",
		actionHours: 2,
		actionText: "Navigation in the dark. Forensic evidence and a chart, or you lose an hour and your nerve.",
		approaches: [ap("A", "Follow the lamp", "PER", "navigation", 2, [R({
			F: 2,
			C: 1
		})], [R({
			F: 1,
			hours: -1
		})], [R({
			sanity: -2,
			hours: -1
		})])]
	}),
	site("E4", "Paris — La Salpêtrière", "europe", "Paris", "institution", "normal", {
		populous: true,
		telegraph: true,
		slots: 2,
		actionName: "Mesmer's Heirs",
		actionHours: 2,
		actionText: "Pay 2s to recover 3 Sanity, or study the trance for Arcane evidence.",
		approaches: [ap("A", "Pay for the quiet cure (2s)", null, void 0, 0, [R({ sanity: 3 })], [], [], { s: 2 }), ap("B", "Question the subject", "WIL", "mesmerism", 0, [R({ A: 2 })], [R({
			A: 1,
			sanity: -1
		})], [R({ sanity: -2 })])]
	}),
	site("E5", "Geneva — Villa Diodati", "europe", "Geneva", "society", "normal", {
		populous: true,
		market: true,
		actionName: "The Ghost-Story Summer",
		actionHours: 2,
		actionText: "Etiquette by the lake. Testimony, Arcane evidence, perhaps a commission.",
		approaches: [ap("A", "Tell the worse story", "CHA", "etiquette", 0, [R({
			A: 1,
			T: 1
		}), { op: "commission" }], [R({ T: 1 })], [R({ sanity: -1 })])]
	}),
	site("E10", "Constantinople — Pera Docks", "europe", "Constantinople", "port", "normal", {
		populous: true,
		market: true,
		telegraph: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Cistern Descent",
		actionHours: 2,
		actionText: "Stealth beneath the basilica. Arcane evidence and a chart.",
		approaches: [ap("A", "Go down among the columns", "PER", "stealth", 0, [R({
			A: 1,
			C: 1
		})], [R({ C: 1 })], [R({ sanity: -2 })])]
	}),
	site("A1", "Mosul — Nineveh", "asia", "Mosul", "ruin", "normal", {
		actionName: "Layard's Trenches",
		actionHours: 2,
		actionText: "Ancient languages in the trench. A relic if the reading holds.",
		approaches: [ap("A", "Read the bull's flank", "LOR", "ancient", 0, [{ op: "relic" }, R({ A: 1 })], [R({ A: 1 })], [R({ health: -1 })])]
	}),
	site("A4", "Calcutta — The Survey", "asia", "Calcutta", "necropolis", "normal", {
		populous: true,
		telegraph: true,
		gateway: true,
		actionName: "The Great Survey",
		actionHours: 2,
		actionText: "Navigation for charts, or the cemetery for mixed evidence.",
		approaches: [ap("A", "Check the survey", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })]), ap("B", "Walk Park Street Cemetery", "INT", "forensics", 0, [R({
			F: 1,
			A: 1
		})], [R({ F: 1 })], [R({ health: -1 })])]
	}),
	site("A5", "Bombay — Apollo Bunder", "asia", "Bombay", "port", "normal", {
		populous: true,
		market: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Row to Elephanta",
		actionHours: 2,
		actionText: "Ancient languages on the island. Arcane evidence; a relic if you are exact.",
		approaches: [ap("A", "Read the cave", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({ A: 1 })], [R({ sanity: -1 })])]
	}),
	site("A6", "Canton — The Factories", "asia", "Canton", "port", "tense", {
		populous: true,
		market: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Hong Ledgers",
		actionHours: 2,
		actionText: "Investigation. Testimony and Forensic evidence from chests that arrive heavier than they left.",
		approaches: [ap("A", "Trace a chest", "INT", "investigation", 0, [R({
			T: 1,
			F: 1
		})], [R({ F: 1 })], [R({ s: -2 })])]
	}),
	site("F1", "Cairo — The Giza Plateau", "africa", "Cairo", "ruin", "normal", {
		populous: true,
		market: true,
		gateway: true,
		actionName: "The Shafts of Giza",
		actionHours: 2,
		actionText: "Ancient languages aimed at a star that is not on the chart.",
		approaches: [ap("A", "Measure the shaft", "LOR", "ancient", 0, [R({ A: 1 }), { op: "relic" }], [R({
			A: 1,
			health: -1
		})], [R({ sanity: -2 })])]
	}),
	site("F5", "Cape Town — The Observatory", "africa", "Cape Town", "port", "normal", {
		populous: true,
		telegraph: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Southern Sky",
		actionHours: 2,
		actionText: "Navigation under a sky with a hole in it.",
		approaches: [ap("A", "Compare the plates", "INT", "navigation", 0, [R({ C: 2 })], [R({ C: 1 })], [R({ sanity: -1 })])]
	}),
	site("N1", "New York — Five Points", "north_america", "New York", "rookery", "tense", {
		populous: true,
		market: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "The Old Brewery",
		actionHours: 1,
		actionText: "A thousand souls in a building meant for barrels. Gain Testimony.",
		approaches: [ap("A", "Ask the stair", null, void 0, 0, [R({ T: 1 })], [], [])]
	}),
	site("N2", "Salem — Gallows Hill", "north_america", "Salem", "necropolis", "tense", {
		actionName: "Where They Hanged Them",
		actionHours: 2,
		actionText: "Occult rite. Arcane evidence, and the witch-bottle if it is still in the earth.",
		approaches: [ap("A", "Dig beneath the hearth", "WIL", "occult", 0, [R({ A: 2 }), { op: "relic" }], [R({ A: 1 })], [R({
			health: -1,
			taint: 1
		})])]
	}),
	site("N3", "New Orleans — St. Louis No. 1", "north_america", "New Orleans", "necropolis", "blighted", {
		populous: true,
		gateway: true,
		water: true,
		actionName: "Cities of the Dead",
		actionHours: 2,
		actionText: "Medicine among the white tombs. Forensic evidence and a Reagent.",
		approaches: [ap("A", "Tend what the fever left", "INT", "medicine", 0, [R({
			F: 1,
			R: 1
		})], [R({
			F: 1,
			health: -1
		})], [R({ health: -2 })])]
	}),
	site("S1", "Rio — The Imperial Harbour", "south_america", "Rio", "port", "normal", {
		populous: true,
		market: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Harbour Market",
		actionHours: 1,
		actionText: "Reagents are cheap here. Take a chart from the pilots.",
		approaches: [ap("A", "Buy the pilot's note", null, void 0, 0, [R({ C: 1 })], [], [])]
	}),
	site("S4", "Cape Horn", "south_america", "Cape Horn", "wilderness", "tense", {
		water: true,
		actionName: "Rounding the Horn",
		actionHours: 2,
		actionText: "Navigation, challenging. Two charts, or the sea keeps its fee in blood.",
		approaches: [ap("A", "Hold the sight", "INT", "navigation", 2, [R({ C: 2 })], [R({
			C: 1,
			health: -1
		})], [R({ health: -2 })])]
	}),
	site("O1", "Sydney — The Rocks", "oceania", "Sydney", "port", "normal", {
		populous: true,
		market: true,
		holding: true,
		gateway: true,
		water: true,
		actionName: "Larrikins' Lanes",
		actionHours: 1,
		actionText: "A testimony from someone who has already vanished once.",
		approaches: [ap("A", "Stand a round", null, void 0, 0, [R({ T: 1 })], [], [])]
	}),
	site("O3", "Nan Madol", "oceania", "Nan Madol", "ruin", "tense", {
		water: true,
		actionName: "The Basalt City",
		actionHours: 3,
		actionText: "Ancient languages, challenging. The stones remember who comes to look.",
		approaches: [ap("A", "Read the alignment", "LOR", "ancient", 2, [R({ A: 2 }), { op: "relic" }], [R({
			A: 1,
			sanity: -1
		})], [R({ sanity: -3 })])]
	}),
	site("P1", "King William Island", "polar", "King William Island", "wilderness", "tense", {
		actionName: "Franklin's Cairns",
		actionHours: 3,
		actionText: "Survival, challenging. Charts, and the log if it is still in the tin.",
		approaches: [ap("A", "Open the cairn", "PER", "survival", 2, [R({ C: 2 }), { op: "relic" }], [R({
			C: 1,
			health: -1
		})], [R({
			health: -2,
			sanity: -1
		})])]
	}),
	site("P2", "The Ross Ice Barrier", "polar", "The Ross Ice Barrier", "wilderness", "tense", {
		actionName: "The Wall That Breathes",
		actionHours: 3,
		actionText: "Will and navigation, very challenging. The barrier is keeping something in.",
		approaches: [ap("A", "Listen to the wall", "WIL", "navigation", 3, [R({
			C: 2,
			A: 1,
			vp: 1
		})], [R({
			C: 1,
			sanity: -2
		})], [R({ sanity: -3 }), {
			op: "terror",
			n: 1
		}])]
	})
];
function site(id, name, area, city, type, start, extra) {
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
		approaches: extra.approaches
	};
}
var EDGES = [
	[
		"L-WC1",
		"L-TC1",
		"walk"
	],
	[
		"L-WC1",
		"L-DL1",
		"walk"
	],
	[
		"L-TC1",
		"L-MB1",
		"walk"
	],
	[
		"L-TC1",
		"L-SB1",
		"walk"
	],
	[
		"L-MB1",
		"L-SB1",
		"walk"
	],
	[
		"L-DL1",
		"L-SB1",
		"river"
	],
	[
		"L-SB1",
		"E1",
		"rail"
	],
	[
		"L-SB1",
		"E2",
		"rail"
	],
	[
		"L-SB1",
		"E3",
		"packet"
	],
	[
		"E1",
		"E2",
		"rail"
	],
	[
		"E3",
		"E4",
		"street"
	],
	[
		"E3",
		"E5",
		"rail"
	],
	[
		"E1",
		"P1",
		"expedition"
	],
	[
		"E2",
		"P1",
		"expedition"
	],
	[
		"L-DL1",
		"N1",
		"steam"
	],
	[
		"L-DL1",
		"F1",
		"steam"
	],
	[
		"L-DL1",
		"F5",
		"steam"
	],
	[
		"L-DL1",
		"S1",
		"steam"
	],
	[
		"L-DL1",
		"E10",
		"steam"
	],
	[
		"E10",
		"A1",
		"expedition"
	],
	[
		"A1",
		"A5",
		"steam"
	],
	[
		"F1",
		"A5",
		"steam"
	],
	[
		"A5",
		"A4",
		"steam"
	],
	[
		"A4",
		"A6",
		"steam"
	],
	[
		"A6",
		"O1",
		"steam"
	],
	[
		"O1",
		"O3",
		"steam"
	],
	[
		"F5",
		"S1",
		"steam"
	],
	[
		"F5",
		"O1",
		"steam"
	],
	[
		"S1",
		"S4",
		"steam"
	],
	[
		"S4",
		"P2",
		"expedition"
	],
	[
		"N1",
		"N3",
		"steam"
	],
	[
		"N1",
		"N2",
		"rail"
	],
	[
		"N3",
		"S1",
		"steam"
	]
].map(([a, b, type]) => ({
	a,
	b,
	type
}));
function res(p) {
	return {
		op: "res",
		...p
	};
}
var WEATHER = [
	{
		id: "fog",
		name: "Thick Fog",
		days: 3,
		text: "−1 to PER scores"
	},
	{
		id: "fog",
		name: "Thick Fog",
		days: 3,
		text: "−1 to PER scores"
	},
	{
		id: "fog",
		name: "Thick Fog",
		days: 2,
		text: "−1 to PER scores"
	},
	{
		id: "rain",
		name: "Driving Rain",
		days: 2,
		text: "London Walks +1 Hour (Cab ignores)"
	},
	{
		id: "rain",
		name: "Driving Rain",
		days: 3,
		text: "London Walks +1 Hour (Cab ignores)"
	},
	{
		id: "clear",
		name: "Clear & Cold",
		days: 2,
		text: "If you are Isolated, +1 Peril on every roll, all day."
	},
	{
		id: "clear",
		name: "Clear & Cold",
		days: 2,
		text: "If you are Isolated, +1 Peril on every roll, all day."
	},
	{
		id: "storm",
		name: "Lightning Storm",
		days: 2,
		text: "After Extended action, d6: on 1, +1 Terror (1 in 6)"
	},
	{
		id: "storm",
		name: "Lightning Storm",
		days: 2,
		text: "After Extended action, d6: on 1, +1 Terror (1 in 6)"
	},
	{
		id: "smog",
		name: "Yellow Smog",
		days: 2,
		text: "After Extended action outside Institution/Society/Sacred Site, −1 Health"
	},
	{
		id: "smog",
		name: "Yellow Smog",
		days: 2,
		text: "After Extended action outside Institution/Society/Sacred Site, −1 Health"
	},
	{
		id: "drizzle",
		name: "Light Drizzle",
		days: 2,
		text: "Sleeping Exposed costs +1 Sanity"
	}
];
var ITEMS = [
	{
		id: "revolver",
		name: "Revolver",
		cost: 4,
		uses: 6,
		text: "+2 Firearms. One use each time you fire.",
		whispering: true
	},
	{
		id: "laudanum",
		name: "Laudanum Vial",
		cost: 2,
		uses: 3,
		text: "+2 Willpower on your next test, then −1 Sanity."
	},
	{
		id: "amulet",
		name: "Ancient Amulet",
		cost: 5,
		uses: 99,
		text: "Once a day, reroll a failed Occult test.",
		whispering: true
	},
	{
		id: "lantern",
		name: "Bull's-Eye Lantern",
		cost: 2,
		uses: 99,
		text: "+1 Investigation after dark."
	},
	{
		id: "salts",
		name: "Smelling Salts",
		cost: 1,
		uses: 2,
		text: "Prevent the next Sanity loss of 2 or less."
	},
	{
		id: "holy",
		name: "Holy Water",
		cost: 2,
		uses: 2,
		text: "+2 on a Ward approach against a horror."
	},
	{
		id: "chalk",
		name: "Chalk & Salt",
		cost: 2,
		uses: 1,
		text: "Ward your site without a Reagent."
	},
	{
		id: "kit",
		name: "Surgeon's Kit",
		cost: 3,
		uses: 3,
		text: "Rest restores 2 extra Health."
	},
	{
		id: "compass",
		name: "Pocket Compass",
		cost: 2,
		uses: 99,
		text: "+2 on expedition hazards."
	},
	{
		id: "letter",
		name: "Letter of Introduction",
		cost: 3,
		uses: 1,
		text: "Turn a Society complicated success into a full success."
	},
	{
		id: "cane",
		name: "Sword-Cane",
		cost: 3,
		uses: 99,
		text: "+1 Strength on Force approaches."
	},
	{
		id: "brandy",
		name: "Ship's Brandy",
		cost: 1,
		uses: 1,
		text: "Recover 2 Sanity. Your next test is at −1."
	},
	{
		id: "opium",
		name: "Opium Tincture",
		cost: 1,
		uses: 2,
		text: "As laudanum. Whispering.",
		whispering: true
	},
	{
		id: "pass",
		name: "Hansom Pass",
		cost: 2,
		uses: 3,
		text: "Your next cab costs nothing."
	}
];
var RELICS = [
	{
		id: "lamassu",
		name: "Lamassu Shard",
		region: "asia",
		text: "+1 Ancient Languages.",
		whispering: true
	},
	{
		id: "canopic",
		name: "Canopic Jar of Giza",
		region: "africa",
		text: "Once per Act, ignore one Health loss.",
		whispering: true
	},
	{
		id: "folio",
		name: "Timbuktu Star Folio",
		region: "africa",
		text: "Black Star stages ask 1 fewer Arcane evidence."
	},
	{
		id: "franklin",
		name: "Franklin's Last Log",
		region: "polar",
		text: "Counts as 2 Chart when a commission or stage asks for charts."
	},
	{
		id: "retort",
		name: "The Alchemist's Retort",
		region: "europe",
		text: "Reagents cost you 1s less."
	},
	{
		id: "basalt",
		name: "Basalt Idol",
		region: "oceania",
		text: "+1 on Ward approaches. Once per game, cancel a Breach.",
		whispering: true
	},
	{
		id: "quipu",
		name: "Quipu of the Knotted Dead",
		region: "south_america",
		text: "Counts as one missing evidence type in a single Casebook."
	},
	{
		id: "witch",
		name: "Salem Witch-Bottle",
		region: "north_america",
		text: "Once per Act, a Sanctified site you stand in ignores an Omen."
	},
	{
		id: "mirror",
		name: "Dejima Bronze Mirror",
		region: "asia",
		text: "Cancel one Reality Glitch.",
		whispering: true
	},
	{
		id: "mortsafe",
		name: "Greyfriars Mortsafe Key",
		region: "europe",
		text: "+1 on tests at Necropolis sites."
	},
	{
		id: "compass_ice",
		name: "Erebus Ice-Compass",
		region: "polar",
		text: "Polar expedition hazards pass.",
		whispering: true
	}
];
var HOLDINGS = [
	{
		id: "safehouse",
		name: "Rookery Safe House",
		site: "L-WC1",
		cost: 3,
		income: 1,
		text: "Safe lodging. Draw two Whitechapel encounters and keep one when you land in the district."
	},
	{
		id: "club",
		name: "Club Membership",
		site: "L-MB2",
		cost: 6,
		income: 1,
		text: "+1 Charm at Society sites."
	},
	{
		id: "shipping",
		name: "Shipping Share",
		site: "L-DL1",
		cost: 6,
		income: 2,
		text: "Steamship fares −2s."
	},
	{
		id: "bank",
		name: "Bank Account",
		site: "L-TC1",
		cost: 5,
		income: 0,
		text: "Shillings in the vault cannot be stolen. Interest: +1s per 5s vaulted, max +3."
	},
	{
		id: "pew",
		name: "A Pew at St Paul's",
		site: "L-TC2",
		cost: 4,
		income: 0,
		text: "Safe. The Night Roll does not touch you."
	},
	{
		id: "telegraph",
		name: "Telegraph Concession",
		site: "L-SB1",
		cost: 5,
		income: 1,
		text: "Taking contracts by wire costs nothing."
	},
	{
		id: "agency",
		name: "Overseas Agency",
		site: "*",
		cost: 5,
		income: 1,
		text: "At a foreign port that allows a holding. Safe there. +1 Standing. Draw two encounters and keep one."
	}
];
var MANIFESTS = [
	{
		id: "chuckling",
		name: "The Chuckling Thing",
		act: 1,
		threat: 1,
		horror: 2,
		harm: 2,
		tough: 2,
		veil: true,
		trophy: 3,
		text: "A hunched shape on the chimney-pots, with a wet grin."
	},
	{
		id: "wraith",
		name: "Fog-Wraith",
		act: 1,
		threat: 1,
		horror: 2,
		harm: 1,
		tough: 1,
		veil: true,
		trophy: 2,
		text: "A face made of fog in gaslight. Tougher when the fog is thick."
	},
	{
		id: "cultists",
		name: "Black-Star Cultists",
		act: 1,
		threat: 1,
		horror: 0,
		harm: 2,
		tough: 2,
		veil: false,
		human: true,
		trophy: 2,
		text: "Hoods, and hands branded with a star. They bleed."
	},
	{
		id: "mourners",
		name: "The Hollow Mourners",
		act: 1,
		threat: 1,
		horror: 2,
		harm: 1,
		tough: 2,
		veil: true,
		trophy: 2,
		text: "Veils. Nothing beneath them that a bullet would respect."
	},
	{
		id: "herald",
		name: "Herald of the Drowned King",
		act: 2,
		threat: 2,
		horror: 3,
		harm: 3,
		tough: 3,
		veil: true,
		trophy: 5,
		text: "A crowned, barnacled figure. Bullets hate the water on it."
	},
	{
		id: "sailors",
		name: "Grey Sailors of Erebus",
		act: 2,
		threat: 2,
		horror: 2,
		harm: 2,
		tough: 2,
		veil: true,
		trophy: 4,
		text: "Frost-white seamen who have not been given the order to rest."
	}
];
var ANTAGONISTS = [
	{
		id: "prophet",
		name: "The Drowned Prophet",
		text: "He stands where the mud remembers ships.",
		test: {
			stat: "WIL",
			skill: "occult",
			diff: 2
		},
		alt: {
			stat: "STR",
			skill: "intimidation",
			diff: 2
		},
		vp: 4,
		scheme: "worsen"
	},
	{
		id: "gentleman",
		name: "The Grey Gentleman",
		text: "He is invited everywhere. No one recalls sending the card.",
		test: {
			stat: "WIL",
			skill: "mesmerism",
			diff: 2
		},
		alt: {
			stat: "CHA",
			skill: "etiquette",
			diff: 2
		},
		vp: 4,
		scheme: "sanity"
	},
	{
		id: "lamplighter",
		name: "The Lamplighter Who Descends",
		text: "He puts the lamps out from the bottom up.",
		test: {
			stat: "PER",
			skill: "stealth",
			diff: 2
		},
		vp: 4,
		scheme: "worsen"
	},
	{
		id: "hierophant",
		name: "The Hierophant of the Black Star",
		text: "He already knows the night you will say his name.",
		test: {
			stat: "INT",
			skill: "forensics",
			diff: 2
		},
		alt: {
			stat: "CHA",
			skill: "deception",
			diff: 2
		},
		vp: 5,
		scheme: "cult"
	},
	{
		id: "erebus",
		name: "The Erebus Revenant",
		text: "A captain of a ship that is also a winter.",
		test: {
			stat: "WIL",
			skill: "survival",
			diff: 2
		},
		alt: {
			stat: "STR",
			skill: "firearms",
			diff: 2
		},
		vp: 5,
		scheme: "worsen"
	},
	{
		id: "doctor",
		name: "The Pale Doctor",
		text: "His certificates are always correct. The dead disagree.",
		test: {
			stat: "INT",
			skill: "medicine",
			diff: 2
		},
		alt: {
			stat: "STR",
			skill: "intimidation",
			diff: 2
		},
		vp: 5,
		scheme: "health"
	},
	{
		id: "gale",
		name: "Miss Seraphina Gale",
		text: "She is so very much in need of clever people.",
		test: {
			stat: "CHA",
			skill: "etiquette",
			diff: 2
		},
		alt: {
			stat: "PER",
			skill: "investigation",
			diff: 2
		},
		vp: 4,
		scheme: "sanity"
	}
];
var SITE_BY_ID = Object.fromEntries(SITES.map((s) => [s.id, s]));
var LINES = {
	wc1: {
		full: "She blinks at last, and tells you a name that is not a child's.",
		complicated: "The stare breaks. She leaves you a truth and a little of your nerve.",
		failure: "She does not blink. The lane takes two steps of your mind with it."
	},
	wc2: {
		full: "The button is a map, if you are willing to owe a mudlark.",
		complicated: "You hear the story. The penny is only the first thing it costs.",
		failure: "The coat that has not been made yet still knows your size."
	},
	wc4: {
		full: "You count the beds. One of them has your name, and the landlord pretends it does not.",
		complicated: "The room is empty. The story you leave with is only half the beds.",
		failure: "The door shuts on you. The Rookery keeps the room, and a little of your nerve."
	},
	wc5: {
		full: "The name is worth the sixpence. You will wish, later, that you had not known it.",
		complicated: "She tells you half a name and pockets the coin as if it were the whole.",
		failure: "She will not sell. The lane hears you ask, and that is its own price."
	},
	wc3: {
		full: "The work is done. The star is evidence, not a sermon.",
		complicated: "You learn the shape of it, and lose a little sleep.",
		failure: "You turn away. The court keeps the body, and the street worsens."
	},
	mb1: {
		full: "The empty house seats you anyway. A commission finds your pocket.",
		complicated: "You are received, barely. A name is all they spare.",
		failure: "The crest looks back. You are not on the list. You never were."
	},
	mb2: {
		full: "You smile, and the room decides you meant to. Standing follows.",
		complicated: "The quadrille ends. Your nerve does not.",
		failure: "The fans turn. Mayfair will remember the flinch."
	},
	mb3: {
		full: "The cure takes. You understand the price well enough to use it.",
		complicated: "Health returns with a stain on the ledger of your blood.",
		failure: "He keeps the silence. You keep the bill, and the shaking."
	},
	dl1: {
		full: "The tide tables confess. The choir was never cargo.",
		complicated: "You leave with one chart and the sense of being listed.",
		failure: "The manifest wins. The dock grows a little less honest."
	},
	dl2: {
		full: "The bowl breaks. The word stays only as evidence.",
		complicated: "You learn who paid. It costs a breath and a bruise.",
		failure: "The smoke finishes your name. You are poorer in body and mind."
	},
	dl3: {
		full: "You work the mud. It pays in a chart and a reagent. The shoe can wait.",
		complicated: "You work the mud. The tide allows a reagent, and takes a little blood.",
		failure: "You work the mud. The foreshore takes two measures of blood and gives nothing back."
	},
	tc1: {
		full: "The false column tears out clean. The Bank pays you to forget it.",
		complicated: "You see the life you did not live. That is evidence enough.",
		failure: "The ledger closes on your purse. Three shillings do not come back."
	},
	tc2: {
		full: "The older voice answers in a language the gallery was not built to hold.",
		complicated: "You hear enough. The dome keeps a tithe of sanity.",
		failure: "Your question returns wearing your face. You look away too late."
	},
	tc3: {
		full: "You refuse in writing. The paperwork stops. The City stands you a little higher for the nerve.",
		complicated: "The written refusal is filed. It costs a measure of sanity to see your name on it.",
		failure: "The written refusal is rejected. Four shillings leave with the clerk."
	},
	sb1: {
		full: "You play the part. The hall pays, and a confession comes with the coin.",
		complicated: "The ink is still wet. You leave with a name and not the fee.",
		failure: "The script finishes you. The audience is kind, which is worse."
	},
	sb2: {
		full: "He grows quiet. The initials on the wall are evidence now, not a threat.",
		complicated: "You write it down. Both of you shake.",
		failure: "He says your name in your own cadence. The ward keeps the echo."
	},
	sb3: {
		full: "The trade is fair. The dead are satisfied, which is never comfortable.",
		complicated: "You read more than you meant to. One of you is lighter.",
		failure: "You give nothing. The graveyard charges the street instead."
	},
	eu1: {
		full: "The moved row is a sentence. You can read it without staying.",
		complicated: "The pattern costs an hour and a steady hand.",
		failure: "The bones rearrange around the door you meant to use."
	},
	eu2: {
		full: "The unpublished chapter is still warm. A commission hides in the margin.",
		complicated: "The housekeeper talks. The summer does not end.",
		failure: "You are written in. The ink does not ask permission."
	},
	eu3: {
		full: "One coin. You arrive with what you came for, and your nerve.",
		complicated: "The second coin is paid in blood. The far bank is real.",
		failure: "He takes the passage fee from whatever you can least spare."
	},
	as1: {
		full: "The prints lead to a thing worth carrying, and a chart of the way back.",
		complicated: "You follow far enough. The mountain keeps two measures of health.",
		failure: "Above the snowline, something follows closer than the footprints."
	},
	as2: {
		full: "You check the figures. The sums are perfect. The sky is the error, and you have it on paper.",
		complicated: "You check the figures. He is right, and that is a chart, not a comfort.",
		failure: "You check the figures and contradict a man who has already checked. Your standing here suffers."
	},
	as3: {
		full: "The heavier chests have a route. Limehouse is at the end of it.",
		complicated: "A clerk remembers just enough to be useful.",
		failure: "The bribe is taken and the ledger is not. Your purse notices."
	},
	af1: {
		full: "The angle is exact. The star it aims at is not on your chart, and now it is.",
		complicated: "The shaft is measured. The climb is not free.",
		failure: "The graffiti answers. A clock somewhere is less patient."
	},
	af2: {
		full: "The hole has grown. You have the plates to prove the month.",
		complicated: "One sighting. Enough to be frightened with precision.",
		failure: "You look up. The absence looks back, and a clock stirs."
	},
	na1: {
		full: "A family tells you which soul does not blink. They trust you for it.",
		complicated: "The cellar answers. You leave with a limp and a testimony.",
		failure: "The brewery does not like questions. It charges coin and blood."
	},
	na2: {
		full: "The bottle is still working. You take the work with you.",
		complicated: "You learn the curse and leave the glass in the ground.",
		failure: "It was buried for a reason. Your blood understands first."
	},
	na3: {
		full: "The fever has a route. Your notes are worth more than the Board of Health admits.",
		complicated: "You tend them. The sickness notices the physician.",
		failure: "The wagons are not empty. Three measures of health go with them."
	},
	sa1: {
		full: "The captain hails you by a name you will earn later. The log is in your hands.",
		complicated: "You answer. The Horn keeps two nights of sleep as a toll.",
		failure: "You cannot outrun a ship that has been rounding forever."
	},
	sa2: {
		full: "The wrong reflections part. You take reagents and a bearing.",
		complicated: "You wait the current out. It still tastes of river-water and iron.",
		failure: "The trees that are not there scratch the hull, and you."
	},
	oc1: {
		full: "Silence has a grammar. One of them will speak to you again.",
		complicated: "You listen. The punishment books are kinder than the quiet.",
		failure: "They were forbidden to speak. You were not forbidden to hear."
	},
	oc2: {
		full: "The stones have a date. You leave before they decide you are part of it.",
		complicated: "The alignment is true. Your mind pays the surveyor's fee.",
		failure: "The tide comes early. The crowns keep a piece of the hour."
	},
	po1: {
		full: "The margin disagrees in a hand you can name. The cairn gives up a relic.",
		complicated: "You read enough before the cold takes a finger's worth of health.",
		failure: "The form says All well. Your body does not co-sign."
	},
	po2: {
		full: "It breathes, and you chart the breath. That is a kind of victory.",
		complicated: "You listen too long. The barrier knows your pulse now.",
		failure: "Ross was right to leave. The wall is not a wall."
	},
	st1: {
		full: "You thank them properly. They will remember, and so will a friend of theirs.",
		complicated: "You thank them. The door is held. The remembering has a price in coin.",
		failure: "You thank them. The kindness hooks into your nerve anyway."
	},
	st2: {
		full: "They choose your name and then think better of it.",
		complicated: "The purse stays. A knuckle does not.",
		failure: "They decide on both. You leave lighter, and marked."
	},
	st3: {
		full: "The cuff is a street you know, drawn by a hand you do not.",
		complicated: "You copy the useful half.",
		failure: "The street the cuff shows is this one, a minute from now."
	},
	st4: {
		full: "The lamp stays behind you. The loop is a closed door.",
		complicated: "You break it. The street is worse where you tore it.",
		failure: "The third time the lamp is almost out. A clock approves."
	}
};
var B = {
	wc1: {
		full: "You ask the lane whose child she is. Two testimonies, and the street stands you for the courtesy.",
		complicated: "You ask the lane. One testimony. The child still does not blink.",
		failure: "You ask the lane. It answers with a blow and a lost shilling."
	},
	wc2: {
		full: "You read the button's mark. It is forensic, not a story.",
		complicated: "You read the mark. What you get is testimony, not the map.",
		failure: "You read the mark. The coat that has not been made yet still knows your size."
	},
	wc4: {
		full: "You shut the door and ask the landlord. He gives you a name, and the street stands you for the nerve.",
		complicated: "You shut the door. The landlord gives you a story and keeps the rest.",
		failure: "You shut the door. The landlord's answer is a shove."
	},
	wc5: {
		full: "You walk on. The name does not follow, and that is its own kind of luck.",
		complicated: "You walk on. The lane takes a little sanity for the refusal.",
		failure: "You walk on. She calls the name after you anyway, and it sticks."
	},
	wc3: {
		full: "You cover it and pray. The prayer steadies you. The body is no longer yours to see.",
		complicated: "You cover it and pray. The prayer does not hold. A little sleep goes with it.",
		failure: "You cover it and pray. The prayer is heard by the wrong listener. Terror rises."
	},
	mb1: {
		full: "You have the crest looked up. Arcane and testimony, and you never enter the empty house.",
		complicated: "You have the crest looked up. A name is all the record spares.",
		failure: "You have the crest looked up. The enquiry itself is infamous."
	},
	mb2: {
		full: "You leave before the quadrille. The room does not get a flinch. Experience is the whole of the prize.",
		complicated: "You leave before the quadrille. A shilling is the toll on the stair.",
		failure: "You leave before the quadrille. The fans still turn. Two measures of sanity go with the music."
	},
	mb3: {
		full: "You ask what the silence is hiding. He tells you. Arcane evidence, and a testimony he will deny.",
		complicated: "You ask what the silence is hiding. One testimony. The rest stays in the consulting room.",
		failure: "You ask what the silence is hiding. The bill is two shillings, and the silence stays shut."
	},
	dl1: {
		full: "You bribe the clerk. A chart and a testimony, and the choir stays off the manifest.",
		complicated: "You bribe the clerk. The chart costs two shillings more than the bribe you planned.",
		failure: "You bribe the clerk. He takes two shillings and the manifest wins."
	},
	dl2: {
		full: "You ask who paid for the opium. Two testimonies. The bowl can smoke without you.",
		complicated: "You ask who paid. One testimony, and a bruise for the question.",
		failure: "You ask who paid. The den answers with two measures of blood."
	},
	dl3: {
		full: "You call it a trick of the fog and go. The fog, insulted, lets the trick stand.",
		complicated: "You call it a trick and go. The fog takes a little nerve for the insult.",
		failure: "You call it a trick and turn your back. The foreshore worsens behind you, and it is still smiling."
	},
	tc1: {
		full: "You charm the ledger shut. Three shillings find you for the courtesy.",
		complicated: "You charm the ledger shut. One shilling, and a stain on the charm.",
		failure: "You try to charm the ledger shut. It will not be charmed. The City marks you for the attempt."
	},
	tc2: {
		full: "You treat the whisper as architecture. The gallery gives you a chart of the sound, and one arcane measure.",
		complicated: "Measured as stone, the gallery still keeps a little arcane dust. Nothing older answers.",
		failure: "You treat it as architecture. The dome refuses the measurement and takes a tithe of sanity."
	},
	tc3: {
		full: "You offer coin instead of a signature. What you buy is a testimony, not your soul.",
		complicated: "You offer coin. It is accepted, and something else is initialled. You are richer by four shillings, and stained.",
		failure: "You offer coin. It is beneath them. The stain remains. The purse does not grow."
	},
	sb1: {
		full: "You pocket the pages. Arcane and testimony, and the hall never sees you act.",
		complicated: "You pocket the pages. One testimony. The fee stays on the stage.",
		failure: "You pocket the pages. The hall sees the theft. Infamy, not applause."
	},
	sb2: {
		full: "You write down every word. Two arcane measures, and experience the ward did not mean to give.",
		complicated: "You write it down. One arcane measure. Both of you shake.",
		failure: "You write it down. The hand that shakes like yours takes two measures of sanity for the copy."
	},
	sb3: {
		full: "You read the stones and give nothing. Two forensic measures. The dead are not paid.",
		complicated: "You read the stones and give nothing. One forensic measure. The list notices the refusal.",
		failure: "You read the stones and give nothing. The graveyard charges the street instead."
	},
	eu1: {
		full: "You find another way out. A chart and a forensic note, and you do not stay to read the pattern.",
		complicated: "You find another way out. The chart is enough. The pattern can keep its sentence.",
		failure: "You look for another way out. The bones have already closed it. Two measures of sanity."
	},
	eu2: {
		full: "You charm the housekeeper. Arcane and testimony, and the unpublished chapter stays on the desk.",
		complicated: "You charm the housekeeper. One testimony. The summer does not end.",
		failure: "You charm the housekeeper. She is not charmed. The house takes a measure of sanity."
	},
	eu3: {
		full: "You row yourself. A chart and a reagent, and the second coin is never asked.",
		complicated: "You row yourself. The far bank is real. It still costs a measure of blood.",
		failure: "You row yourself. The current takes two measures of blood for the insult."
	},
	as1: {
		full: "You turn back while you can. The mountain lets you. It still takes a little sanity and an hour.",
		complicated: "You turn back. Nothing follows. Nothing is gained. That is the mercy.",
		failure: "You turn back. Nothing is gained, and nothing is taken. The prints stop at your heels."
	},
	as2: {
		full: "You trust him. A chart, a testimony, and standing for the courtesy.",
		complicated: "You trust him. One chart. The stars are still wrong.",
		failure: "You trust him. The trust costs a measure of sanity when the sums hold."
	},
	as3: {
		full: "You bribe the clerk. One forensic fact. The heavier chests have a route.",
		complicated: "You bribe the clerk. He takes the money and remembers nothing useful.",
		failure: "You bribe the clerk. Three shillings leave. The ledger does not."
	},
	af1: {
		full: "You read the older graffiti. Two arcane measures. The shaft can point where it likes.",
		complicated: "You read the older graffiti. One arcane measure. The star stays off the chart.",
		failure: "You read the older graffiti. It reads you back. One measure of sanity."
	},
	af2: {
		full: "You take the sighting yourself. Two charts, and the experience of looking at the hole.",
		complicated: "You take the sighting yourself. One chart. Enough to be frightened with precision.",
		failure: "You take the sighting yourself. The absence looks back. Two measures of sanity."
	},
	na1: {
		full: "You search the cellars. Forensic and testimony. The unblinking soul is not on the stair.",
		complicated: "You search the cellars. One testimony. The limp can wait.",
		failure: "You search the cellars. The brewery charges two measures of blood."
	},
	na2: {
		full: "You leave it and learn. Two arcane measures. The glass stays in the ground.",
		complicated: "You leave it and learn. One arcane measure. The curse is named, not carried.",
		failure: "You leave it. It was buried for a reason. One measure of sanity follows you up the lane."
	},
	na3: {
		full: "You follow the carts. Forensic evidence and a reagent. You do not tend the sick.",
		complicated: "You follow the carts. One forensic note. The fever does not notice a shadow.",
		failure: "You follow the carts. They are not empty. Two measures of health go with them."
	},
	sa1: {
		full: "You outrun her. Two charts. The hail goes unanswered.",
		complicated: "You outrun her. One chart, and a measure of blood the Horn keeps anyway.",
		failure: "You try to outrun a ship that has been rounding forever. Two measures of blood."
	},
	sa2: {
		full: "You wait it out. Two reagents. The wrong trees stay on the wrong side of the water.",
		complicated: "You wait it out. One reagent. The current still tastes of iron.",
		failure: "You wait it out. The trees that are not there scratch anyway. Two measures of sanity."
	},
	oc1: {
		full: "You read the punishment books. Testimony and forensic evidence. You do not join the silence.",
		complicated: "You read the punishment books. One testimony. The quiet stays theirs.",
		failure: "You read the punishment books. They were forbidden to speak. You were not forbidden to hear. One measure of sanity."
	},
	oc2: {
		full: "You withdraw before the tide. One chart. The stones do not get to decide you are part of them.",
		complicated: "You withdraw before the tide. It still costs a little sanity to turn your back on the alignment.",
		failure: "You withdraw too late. Two measures of sanity. The crowns keep the hour."
	},
	po1: {
		full: "You follow the sledge tracks. Two charts and a reagent. The margin can wait in the cairn.",
		complicated: "You follow the sledge tracks. One chart. The cold takes a finger's worth of health.",
		failure: "You follow the sledge tracks. The ice takes two measures of health."
	},
	po2: {
		full: "You chart its length and leave. Two charts. You do not listen.",
		complicated: "You chart its length and leave. One chart. The cold still takes a measure of health.",
		failure: "You try to chart it and leave. The wall is not a wall. Health and sanity both pay."
	},
	st1: {
		full: "You keep walking. The door closes itself. What you gain is experience, not a friend.",
		complicated: "You keep walking. The hook still finds a little sanity.",
		failure: "You keep walking. The kindness follows, and it costs the same nerve."
	},
	st2: {
		full: "You vanish. Experience, and an empty street where they were standing.",
		complicated: "You vanish. A shilling is the price of not being seen.",
		failure: "You fail to vanish. Blood, and two shillings."
	},
	st3: {
		full: "You ask who wore the cuff. The answer is arcane, not a copy of the street.",
		complicated: "You ask who wore it. One testimony. The street stays folded.",
		failure: "You ask who wore it. The answer costs a measure of sanity."
	},
	st4: {
		full: "You mark the walls. One chart. The lamp does not get a third pass.",
		complicated: "You mark the walls. The loop frays, and a little sanity goes with the chalk.",
		failure: "You mark the walls. The third pass still happens. A clock approves, and two measures of sanity leave."
	}
};
var EXTRA = {};
function addOutcome(id, lines) {
	EXTRA[id] = lines;
}
function duskLine(body) {
	return `After dark. ${body.replace(/\s+$/, "").replace(/\.+$/, "")}. The lamps make it no kinder.`;
}
function encounterLine(id, approachId, outcome, late = false) {
	const extra = EXTRA[id]?.[approachId]?.[outcome];
	const alt = approachId === "B" ? B[id]?.[outcome] : void 0;
	const base = extra || alt || LINES[id]?.[outcome];
	if (!base) {
		const bare = "The writing for this meeting is missing, and the place keeps its own silence.";
		return late ? duskLine(bare) : bare;
	}
	return late ? duskLine(base) : base;
}
/** Choice-specific Encounter results for the place decks. No shared ending. */
var PLACE_PROSE = [
	{
		A: [
			"The dead-house tag names yesterday's discharge. You copy it, and the lamp goes out on the name.",
			"The tag gives a ward number and half a surname. The lamp stays lit for whatever you could not read.",
			"The tag curls off the drawer. The lamp keeps burning for a patient the dead-house will not identify."
		],
		B: [
			"You close the drawer. The lamp dies, and yesterday's patient is no longer being watched.",
			"The drawer shuts. The lamp gutters, recovers, and watches a little less brightly.",
			"The drawer will not stay shut. The lamp leans toward you, and the discharged name is still warm."
		]
	},
	{
		A: [
			"You sit until Christ Church's bells find the hour on the board. The unscheduled service lets you go.",
			"The bells agree for one change and then argue. You leave with the true hour ringing in your teeth.",
			"You sit among empty pews. The bells never agree, and the unscheduled service continues without a congregation."
		],
		B: [
			"The verger names a payer who is not in the parish. The unscheduled service is a receipt, and you have it.",
			"He tells you the amount and not the name. The bells go on, off the board.",
			"The verger was paid by a hand he will not show. Your question joins the service."
		]
	},
	{
		A: [
			"You sing the bass line once. The hymn sheet releases your name, and the hand is not the choirmaster's.",
			"The note is right. Your name fades in the bass and does not quite leave the sheet.",
			"Your breath finishes the line the sheet began. The hand that wrote your name is still not the choirmaster's."
		],
		B: [
			"The hymn sheet burns. Your name goes up with the bass line, and the ash is ordinary.",
			"The edges burn. Your name in the bass blackens and stays readable.",
			"The sheet will not take the flame. Your name in the bass darkens, as if the fire had fed it."
		]
	},
	{
		A: [
			"The ossuary's sentence finishes in a language you can copy. After that the bones are only bones.",
			"You read a warning and not the name it warns. The pattern holds, unfinished.",
			"The sentence finishes in your mouth. The last bone stacks itself where you were standing."
		],
		B: [
			"You stop before the last bone. The pattern falls into a pile, and the sentence stays unfinished on purpose.",
			"You refuse the ending. The words you already read remain stacked, and the last word does not.",
			"You refuse. The bones finish the sentence without you, and the last word is your trade."
		]
	},
	{
		A: [
			"The newer shoe comes away from the ossuary. It is a child's, and it is evidence.",
			"You take the shoe. A lace you did not see stays behind on the stair of bones.",
			"The shoe is in your hand and then among the older bones again. Your wrist aches where the dead declined the gift."
		],
		B: [
			"You leave the newer shoe. The ossuary stops arranging itself into a sentence.",
			"You leave it. A fresh scuff appears on the toe while you watch, and then stops.",
			"You leave it among the dead. It is on the step behind you when you turn, newer still."
		]
	},
	{
		A: [
			"You sit. The blank card writes a name the Belgravia salon can use, and the chair was set for the work.",
			"You sit. The card manages half a surname. The salon allows the chair and withholds the introduction.",
			"You sit. The card stays blank, the chair stays cold, and the salon turns its talk a fraction away from you."
		],
		B: [
			"You turn the card face down. The extra place is only china, and the salon forgets the setting.",
			"Face down, the card still warms the cloth. A name tried to arrive, and you do not have it.",
			"You turn the card face down. It turns itself up, already lettered, and the salon has you seated."
		]
	},
	{
		A: [
			"You take the chair with your initials. The Carlton, which never proposed you, has to pretend it did.",
			"The chair takes your weight and not your name. A waiter hesitates and does not bring the claret.",
			"The chair will not have you. Your initials remain on a membership you were never offered."
		],
		B: [
			"The porter strikes the chair from the book. The initials leave the brass, and you were never a member.",
			"He scratches the entry. The initials fade, and the chair remains while the club thinks.",
			"The porter will not strike it. The Carlton has your initials, and he looks at you as the member who forgot."
		]
	},
	{
		A: [
			"You pay the two shillings. The notes name a surgery you did not have, and the hand that signed them is still warm.",
			"You pay the two shillings. The notes are half a diagnosis and half a threat, and Harley Street keeps the page you needed.",
			"You pay the two shillings. The notes are blank where your name should be, and the clerk smiles as if that were the point."
		],
		B: [
			"You refuse the surgery you never had. The bill is torn. Harley Street does not send another this morning.",
			"You refuse. The clerk files the refusal under your name anyway, and a little of your nerve stays in the drawer.",
			"You refuse. The bill remains, and the street outside the consulting room grows a shade less honest."
		]
	},
	{
		A: [
			"The warm shelf yields the title of a book that has not been written. You copy it before the leather cools.",
			"You read a chapter that does not exist yet. The rest of the unwritten book stays warm and shut.",
			"The gap burns your notes blank. The sealed library still withholds the book that ought to stand there."
		],
		B: [
			"You close the case. The shelf goes cold, and the unwritten book stops trying to arrive.",
			"The case shuts. A line of heat remains on the glass, like a sentence cut off.",
			"The case will not latch. The warm shelf breathes on your cuff, and the book has still not been written."
		]
	},
	{
		A: [
			"You copy the catalogue card. The hand is yours, the room is not, and the copy proves both.",
			"The copy takes the first line and smears the rest. Something with your hand has been in this room.",
			"The card copies you instead. The sealed library files the original in a drawer you cannot open."
		],
		B: [
			"Unread, the card burns. Your handwriting goes up, and the room admits you have not been in it.",
			"The card burns down to your signature. The rest of the sentence is smoke.",
			"It will not burn. The card in your hand writes one more line while you hold the match."
		]
	},
	{
		A: [
			"You compare the two manifests. The hold is a choir of names, not cargo, and the docked ship is a lie you can show.",
			"One column of the choir matches. The rest will not sit still, and the ship stays half at sea.",
			"You compare the two manifests. The clerk slides the docked page under the sea page, and the choir stays listed as if you had agreed."
		],
		B: [
			"The clerk loses the second manifest in the stove. The choir is no longer cargo, and the ship may be at sea.",
			"He burns a page from the wrong manifest. A corner of the choir remains spiked on the desk.",
			"He will not lose either page. Both manifests stay, the choir still listed, and he will not take your coin."
		]
	},
	{
		A: [
			"You crush the second word. The bowl breaks, and the stranger's name is only soot.",
			"The word smears into a syllable. You have the start of a name you have not met, and not the end.",
			"The second word climbs the pipe again. It is still someone you have not met, and the bowl is whole."
		],
		B: [
			"The bowl names the stranger and goes out. You have the person without the smoke.",
			"It gives you a street, not a face. The second word waits in the ash.",
			"You ask who it means. The bowl writes your name beside the stranger's, and the opium is not finished."
		]
	},
	{
		A: [
			"You leave all three in the mud. The foreshore keeps the extra shoe, and you climb on the pair you wore down.",
			"You leave them. The tide sets the third shoe one step nearer your heel before you clear the foreshore.",
			"You leave all three. The third shoe is laced on you before the stairs, and the pair you trust is the one still in the mud."
		],
		B: [
			"The stick brings the third shoe up. It is not yours. The foreshore gives you the tide-line and drops the joke.",
			"The shoe comes up with a cut along the stick. You have the thing, and a little blood in the mud.",
			"The stick breaks at the mud-line. The third shoe rolls closer, and the foreshore takes the reach as a yes."
		]
	},
	{
		A: [
			"You take the sighting. The star is early by a minute, and the transit circle at Greenwich has to write the minute down.",
			"The sighting holds for one crossing. Clock and star disagree again before you cap the lens.",
			"The instrument will not record the early minute. The star remains a scandal the transit circle refuses."
		],
		B: [
			"You reject the instrument. The early star is the clock's error, and your own watch is dull and right.",
			"You reject it. The minute remains in the log as a query, not as a fact.",
			"The instrument will not be rejected. The early minute writes itself in the margin while your hand is off the page."
		]
	},
	{
		A: [
			"You log the signal as error. Greenwich keeps the hour you are living, and the other hour is only a struck line.",
			"The log accepts the word error, and the wire ticks once more, insulted.",
			"You log it as error. The book will not hold the word. The hour you have not lived sits beside your initials."
		],
		B: [
			"You set your watch by the signal. It keeps a minute no other clock in Greenwich will own, and you have the difference.",
			"The hands take the strange hour and then lose a minute of yours. You are nearly on its time.",
			"You set your watch by it. The hands spring back. The hour you have not lived looks out of the glass."
		]
	},
	{
		A: [
			"You descend. Whatever was climbing turns under the river, and the drowned stair is only stone.",
			"You meet it halfway down. It gives you a wet name and climbs one more step after you retreat.",
			"You descend into its reach. The thing on the drowned stair comes up faster once it has seen you willing."
		],
		B: [
			"You bar the step. The climbing stops on the iron, and the river takes the rest of the noise.",
			"The bar holds. Something tests it once from below and withdraws.",
			"The bar bends. Something is still climbing, and your footprint is on the wrong side of the iron."
		]
	},
	{
		A: [
			"The ring comes off the warm hand. The anchor chain is evidence, and the hand closes on nothing.",
			"You take the ring and a scrape. The hand stays warm, as if it might want the gold back.",
			"The warm hand closes on yours. The ring stays on it, and the chain tugs politely toward the river."
		],
		B: [
			"You cut the chain. The warm hand drops under the water, and the drowned stair ends where a stair should.",
			"The cut is half through. The hand twitches, still warm, and a thread of iron holds.",
			"The iron turns the blade. The warm hand climbs one link, and the chain is whole."
		]
	},
	{
		A: [
			"London Stone hums a key you can name. Your teeth stop being the instrument, and the note is in the book.",
			"You catch the key and lose it. The hum remains in one molar, which is a kind of record.",
			"The stone hums into your skull and will not be written. Your teeth understand it better than your notes."
		],
		B: [
			"You step off the ley. The hum drops, and London Stone is only stone until the next person stands on the line.",
			"Off the line, the hum thins. One tooth still rings when the carts pass.",
			"You step off, and the line steps with you. The hum follows up the street in the key of your teeth."
		]
	},
	{
		A: [
			"One street of the tug is enough. The compass points at a court that is not on the map, and you chart the gap.",
			"The tug fades at the corner. You have a direction and not the unmapped place.",
			"You follow, and the unmapped street follows you back. The compass will not pocket cleanly."
		],
		B: [
			"Pocketed, the compass goes quiet. You walk off the ley, and London Stone loses the needle.",
			"The needle knocks once in your pocket, then stills. The tug is a bruise, not a road.",
			"The compass will not stay pocketed. It tugs through the cloth toward a place the map does not have."
		]
	},
	{
		A: [
			"The lamp tells you what it is lighting. The colour enters the catalogue, and the reading room keeps an honest book.",
			"It shows you the page and not the name of the colour. You leave with half a heading.",
			"The lamp lights your hands instead of the book. The unlisted colour is on your skin."
		],
		B: [
			"You snuff the lamp and close the book. The unlisted colour dies, and the reading room is lawful gas again.",
			"The book closes. The colour lingers one breath on the wick, then dies.",
			"The lamp will not snuff. The colour climbs the shade, and the catalogue still has no word for it."
		]
	},
	{
		A: [
			"You count with the mummy case until the pulses part. The breathing stops, and the count is yours.",
			"You match it for a dozen beats. Then the case skips, and the hitch stays in your wrist.",
			"You lose the lead. Your pulse follows the case, and the British Museum hears the agreement."
		],
		B: [
			"The warder sees the case breathe. You stand back with a testimony he cannot call a draught.",
			"He will only swear to damp on the glass. You have a timid witness and a living case.",
			"The warder will not come. The case keeps time with a pulse it has decided is yours."
		]
	},
	{
		A: [
			"The unminted coin comes away warm. Below Threadneedle you can show gold the Bank never struck.",
			"A flake of warm gold sticks to the glove. Enough to show, not enough to prove the stack.",
			"The coin will not leave the stack. The warmth climbs your sleeve, and the unminted gold stays in the dark."
		],
		B: [
			"You leave the warmth. The gold cools, and the vault is only a vault on the way up.",
			"You leave it. One landing up, the handrail is warm, as if the gold had reached and missed.",
			"The warmth does not stay with the gold. The stair-iron is hot under your palm all the way to the street."
		]
	},
	{
		A: [
			"The false debt dies in the audit. The hand you do not own has no claim, and the ledger shows the fraud.",
			"You strike the largest figure and miss a smaller one. A shilling of you remains in a hand you do not own.",
			"The audit convicts you. The foreign hand signs the total, and the vault likes the arithmetic."
		],
		B: [
			"You sign nothing and climb. The debt stays open in a hand you do not own, and your name is not on it.",
			"You sign nothing. A blot appears where a signature would go, almost the start of your letters.",
			"The page signs itself in a hand you do not own. The climb does not unsign it."
		]
	},
	{
		A: [
			"You answer the older question under the dome. The whisper stops, and St Paul's keeps the reply.",
			"The answer fits the first half of the older question. The gallery holds the rest of it, quieter.",
			"You answer, and the older question answers in your voice from tomorrow. The dome keeps both."
		],
		B: [
			"You treat the echo as stone and timber. The second question becomes a draught and nothing more.",
			"The masonry explanation holds until the echo asks once more. Then it behaves.",
			"It is not masonry. The older question follows you down the stair in a voice the dome should not have."
		]
	},
	{
		A: [
			"You buy no ticket and copy the board. The year you have not lived is on your page, and the boat-train leaves without you.",
			"The copy takes the destination and smears the year. You have a place and not the date.",
			"The board will not be copied. The year you have not lived prints itself on your cuff."
		],
		B: [
			"The porter names a traveller who is not you. The boat-train to an unlived year belongs to someone else.",
			"He says the journey is booked and will not say for whom. The year stays on the board.",
			"The porter looks at you as if you were the ticket. The journey, he says, is yours, in a year you have not lived."
		]
	},
	{
		A: [
			"The ticket you did not buy names a destination you can use. London Bridge gives you the paper and no claim on the evening.",
			"The destination is a street you know and a time you do not. Half a journey, offered free.",
			"You read the destination and it reads you. The porter's ticket stops being paper and becomes an expectation."
		],
		B: [
			"You give the ticket back unopened. The porter nods as if a test were passed, and it leaves with him.",
			"Unopened, it warms your hand on the way back. You return it knowing it was heavy.",
			"He will not take it back. The ticket you did not buy stays in your pocket and begins to be yours."
		]
	},
	{
		A: [
			"You hum the first bar of a song you have never heard. The music hall accepts the cue and lets you leave clean.",
			"The bar is almost the song. The hall gives you the next note and withholds the rest of it.",
			"You hum, and the hall answers in a voice that has practised you. The unlearned cue knows the second verse."
		],
		B: [
			"You leave the second script on the stage. The cue stays there, unlearned, and does not follow you out.",
			"You leave it. One bar follows you to the street and then forgets itself.",
			"The script is in your coat at the door. The cue you never learned has decided to travel."
		]
	},
	{
		A: [
			"You strike out the name you did not trade. The breath-mark leaves Cross Bones, and the living name is only a scratch.",
			"The strike takes the surname and leaves the breath. Something at the grave is still using the air.",
			"The name will not strike out. It breathes against the pencil. You did not offer it, and it is still there."
		],
		B: [
			"A voice that is not a person tells you who sold the name. You did not trade it, and now you know the seller.",
			"You get a stall and a street, not a face. The unsold name stays written, and the seller is a direction.",
			"You ask who sold it. The graveyard answers in your voice, and the name breathes harder."
		]
	},
	{
		A: [
			"You calm the hand. The surname under your initials at Bethlem stops, and the wall is plaster again.",
			"The hand steadies. The surname pauses on a letter you can read and does not finish.",
			"The hand will not be calmed. Your surname completes itself on the Bethlem wall in a shake like yours."
		],
		B: [
			"You copy the surname and leave the ward. The wall keeps the plaster. You keep the evidence.",
			"The copy smears the last letters. You leave Bethlem with a surname that might be yours.",
			"You copy it, and the wall copies you back. The surname continues in the notebook after you go."
		]
	},
	{
		A: [
			"You take a part in the play that closed two hundred years ago. One scene is enough, and the undercroft lets you bow out.",
			"The part is three lines. You speak two, and the rehearsal saves the third for a dead actor.",
			"The part takes you. The closed play has a living voice in it, and the cue comes round again."
		],
		B: [
			"You refuse the cue. The rehearsal under the Globe stumbles, and a play two centuries dead stays dead.",
			"You refuse. They skip your entrance and still leave a pause exactly your length.",
			"The cue comes anyway. The company speaks your line for you and waits for you to catch up."
		]
	},
	{
		A: [
			"You read the cue from the skull's margin aloud. The prompt book is satisfied and does not need a second throat.",
			"The reading cracks on the last word. The skull has heard enough to wait.",
			"You read it aloud and the skull answers. The margin writes the next line while your mouth is open."
		],
		B: [
			"You close the prompt book. The skull's margin goes dark, and your cue is not spoken.",
			"The book shuts on all but a finger's width. One word of the cue remains in the dark.",
			"The prompt book will not close. The cue in the skull's margin finds your tongue without your leave."
		]
	},
	{
		A: [
			"You open the mortsafe as a coroner. Whatever unlocked it from the inside is a specimen, not a tenant.",
			"The lid gives you a smell and a button. You can swear something left Greyfriars, and not what it was.",
			"The mortsafe opens on you. Unlocked from the inside was not permission to look."
		],
		B: [
			"You wedge the mortsafe shut. The lock that opened from the inside fails at a second try.",
			"The wedge holds, then shifts. Nothing comes out. Something has tested the iron.",
			"The wedge spits out. The tenant who unlocked it from the inside will not take a doorstop."
		]
	},
	{
		A: [
			"The watchman names the grave his dog will not cross. You have a plot, a year, and a reason to trust the dog.",
			"He gives you the row and not the name. The dog's refusal is the testimony.",
			"The watchman will not name it. The dog looks at you as if you were the grave."
		],
		B: [
			"You cross the grave the dog refuses. Nothing takes you, and the watchman must admit the ground can be walked.",
			"You cross. A cold follows you one step onto honest grass, and the dog's whine stops.",
			"You cross. The grave notices. The dog was right, and your foot comes back heavier."
		]
	},
	{
		A: [
			"You count the Whitby stair again and get one hundred and ninety-nine. The two-hundredth step is gone.",
			"The recount finds one hundred and ninety-nine, then a stumble that might have been the extra step.",
			"You count two hundred again. The extra step is still there, higher than the abbey allows."
		],
		B: [
			"You turn back on the extra step. Behind you the stair is one hundred and ninety-nine, and Whitby can bear it.",
			"You turn. Looking down, you are no longer sure which step was the extra. The harbour looks too near.",
			"The extra step turns with you. Going down you still count two hundred, and the abbey stair will not be corrected."
		]
	},
	{
		A: [
			"You sing the answering line. The voice from the empty harbour finishes the hymn and stops.",
			"Your line is close. The empty water answers once, off-key, with no ship on it.",
			"You sing, and the empty harbour takes the harmony. The whaler's hymn is longer with you in it."
		],
		B: [
			"You chart the voice to a bearing where the harbour is empty. The chart has to admit the sound.",
			"The bearing wobbles between two buoys that are not there. You have a sector, not a point.",
			"The voice will not hold still for a bearing. It stays behind your ear, and the empty harbour keeps the hymn."
		]
	},
	{
		A: [
			"You re-read the catacomb row. The movement is a sentence, and once read it stops creeping toward your door.",
			"The pattern gives you the verb and not the object. The row is closer, and it has paused.",
			"You re-read it, and the row reads your route. It is nearer the door you mean to use than when you began."
		],
		B: [
			"You find a third way out. The moved row can keep the door you meant. You do not need it.",
			"The third way is a crawl that still reaches air. The row does not follow that far.",
			"There is no third way. The row has the door you meant and the other, and the exits have moved."
		]
	},
	{
		A: [
			"You sit the trance meant for a patient discharged in 1821. It finishes on an empty chair, and you get up as yourself.",
			"The trance takes a minute you did not offer and then lets go. The book is still wrong. You are still here.",
			"You sit, and the patient from 1821 sits in your posture. You have to claw your name back to stand."
		],
		B: [
			"The discharge book shows 1821 in a clerk's hand. The trance was never yours, and the hospital must own the error.",
			"The year is there and the name is blotted. You know the patient left, and not who is being called.",
			"The book discharges you instead. The date it offers is 1821, and the trance is no longer for a stranger."
		]
	},
	{
		A: [
			"You spoil the writing. Mesmer's heirs no longer have your pulse on the page before you sit.",
			"The figures smear. A few beats remain, enough to show they started early.",
			"The writing will not spoil. Your pulse is already there, and the ink beats louder for the attempt."
		],
		B: [
			"They name who took the pulse, and when: before you entered. The theft has a name.",
			"You get initials and a time ten minutes early. The pulse on the page is still yours.",
			"They ask you to sit so they can compare. The written pulse matches before your wrist is offered."
		]
	},
	{
		A: [
			"The new paragraph at the Villa Diodati names its author. You read it, and the unpublished chapter stops growing.",
			"One sentence has happened and one has not. The guest is still writing when you look up.",
			"You read the new paragraph, and it adds a line about the reader. The guest is still writing you in."
		],
		B: [
			"The housekeeper names the guest who never left. No one else entered. The wet ink has a living hand.",
			"She swears the door was locked, then admits the ink is wet. The contradiction is a start.",
			"She says you entered. The unpublished chapter agrees, and she will not be moved."
		]
	},
	{
		A: [
			"You pay the second coin in nerve and keep walking. The ferryman at Pera names it, takes it, and does not follow.",
			"He accepts a flinch as payment. You walk on, lighter in the mind, and the boat you skipped still leaves.",
			"Nerve is not the coin he named. He walks with you until you understand what the second coin is made from."
		],
		B: [
			"A different boat and a different ferryman. The second coin is not named, and you cross like an ordinary fare.",
			"The second boatman has heard the coin's name and charges ordinary money to forget it. You cross.",
			"Every boat on the step knows the second coin. Hiring another only means two ferrymen name it."
		]
	},
	{
		A: [
			"The line Layard did not copy is readable. Nineveh's bull gives you the flank the survey left in the stone.",
			"You read a verb and a broken god's name. The rest of the uncopied line is lost to sand and chisel.",
			"The uncopied line reads you. The bull's other flank has a visitor in it, and Layard's gap is no longer empty."
		],
		B: [
			"You photograph nothing and withdraw. The uncopied line stays on the bull, and you owe the survey nothing.",
			"You withdraw with one sign behind your eyes, unphotographed and not yet gone.",
			"The stone will not let the flank be left. Your shadow is on the other side, and you brought no plate."
		]
	},
	{
		A: [
			"You check the second error with Mr. Dutt. He is right, the survey is wrong, and Calcutta has the figure in both hands.",
			"Altitude agrees and azimuth does not. Dutt is half vindicated, and he does not smile.",
			"The error is in his copy, not the sky. He does not thank you. The survey still will not own the star."
		],
		B: [
			"You trust the second error. The star the survey will not own is on your sheet, and Dutt was right to check twice.",
			"Trust gets you the declination. The hour angle stays a quarrel between his pencil and the sky.",
			"The second error was a trap in the sums. Trusting it invents a star, and the survey looks justified."
		]
	},
	{
		A: [
			"You copy the ship that has not been built. The Elephanta carving is a plan now, not only a god's joke.",
			"The hull copies clean and the rig is a guess. You have most of a ship no yard has laid.",
			"The carving will not hold still to be copied. The unbuilt ship changes, and the priests see that your page is late."
		],
		B: [
			"You leave the carving to the priests. The unbuilt ship stays in the cave, and your book stays honest.",
			"You leave it. On the boat back you can still see a sheer no yard has cut.",
			"The priests decline the charge. The unbuilt ship is on your page anyway, copied in a hurry that was not yours."
		]
	},
	{
		A: [
			"You wait the tide at Elephanta. Another boat comes back with the water, and you do not have to swim for Apollo Bunder.",
			"The tide brings a fisherman who will take coin. The wait was long enough to make him welcome.",
			"You wait. The tide comes with no boat. The marked channel looks more like a dare than a road."
		],
		B: [
			"You swim the marked channel. The rowboat is still gone, and Apollo Bunder takes you wet and alive.",
			"The channel is swimmable and unkind. You arrive short a little blood to the rocks.",
			"The marked channel turns you back. The swim fails, and the rowboat is still gone."
		]
	},
	{
		A: [
			"You trace today's chest. It leaves heavier than it arrived, and the ledger's trick is a route toward Limehouse.",
			"The trace reaches the lighter and loses the chest. Heavier on the page, and somewhere on the water.",
			"Today's chest will not be traced. The page grows heavier while you look, and the wharf keeps the box."
		],
		B: [
			"A different clerk shows you the second set of weights. The chest's extra mass has a signature.",
			"He shows one false weight and then remembers his loyalty. You have a number and not the hand.",
			"He tells the first clerk instead. Both ledgers agree you should not have asked, and the chest stays heavy."
		]
	},
	{
		A: [
			"You measure the shaft at Giza again. The star it admits is on no chart you carried, and the angle holds.",
			"Two measures, a finger apart. The star is off your chart and not yet pinned.",
			"The angle will not repeat. The shaft's star slips at each reading, and the guide's margin looks pleased."
		],
		B: [
			"The guide's margin names the star the shaft admits. You have his drawing and a reason to doubt your chart.",
			"The margin has the altitude and a word you half know. Enough to distrust the plate you brought.",
			"Under the star, the margin has your name. The guide did not write it. The shaft is admitting more than light."
		]
	},
	{
		A: [
			"You compare the Cape plates again. The hole is larger than last month, and the difference is a number.",
			"Larger, yes, but the edge is soft. You can swear to growth and not to the size of a prayer.",
			"The plates will not compare. The hole swells when you look and shrinks when you measure."
		],
		B: [
			"Tonight's sighting puts the larger hole on a fresh plate. The observation is yours.",
			"Cloud takes the last minute. You have part of a larger hole, and a plate you cannot quite trust.",
			"You take the sighting and the hole takes the plate. Tonight's glass comes back empty of stars."
		]
	},
	{
		A: [
			"The families name which soul is newer. The one who does not blink is introduced, and then has a name.",
			"They disagree by a week. You know the unblinking one is not original to the cellar.",
			"The families introduce you instead. The one who does not blink has been waiting to hear your name."
		],
		B: [
			"A different cellar is only ordinary dark. You leave the introduction behind in the Old Brewery.",
			"The other cellar is empty until the last barrel. Two eyes there do not blink, and then you find the door.",
			"Every cellar is the same. The unblinking soul arrives with the first to introduce you."
		]
	},
	{
		A: [
			"You leave the witch-bottle buried and name the curse it is still working. The annoyance on the other side has a label.",
			"The name you give is almost the curse. The bottle works on, a little less annoyed.",
			"You name it wrong. The bottle spends its annoyance on you, and Gallows Hill stays shut."
		],
		B: [
			"You dig the witch-bottle up. It comes out stoppered and still working, a tool rather than a tenant.",
			"The glass nicks you on the way out. It is still working, and now it is in the air.",
			"The spade turns on a root that is not a root. The bottle stays buried, still working, and no longer merely annoyed."
		]
	},
	{
		A: [
			"You tend the passenger who knows your hotel. The yellow jack wagon rolls on without your name in its mouth.",
			"The fever eases and leaves you a cough you did not bring. He still knows the hotel.",
			"He thanks you by the name on your hotel book. The fever is not finished with either of you."
		],
		B: [
			"You follow the wagon and do not tend. It leads to a house that is not your hotel, and his knowledge is a route.",
			"Three corners of the follow teach you the wagon's turn and not where the passenger learned the hotel.",
			"The wagon stops for you. Following without tending was still an introduction, and the fever knows the hotel."
		]
	},
	{
		A: [
			"You buy the pilot's other note. The bearing for the channel that silted up in 1840 is a warning in ink.",
			"The note is genuine and short. The dead bearing is there. The living channel is a blot.",
			"You buy the note, and it buys a look at your chart. The silted bearing wants your keel."
		],
		B: [
			"You sail the living channel and leave the 1840 bearing in the pilot's hand. Rio stays under a keel you trust.",
			"The living channel holds, and the silted one tugs the compass once, like a wreck remembering.",
			"The living channel silts as you choose it. The pilot's other note was the one that still held water."
		]
	},
	{
		A: [
			"You refuse the hail. The ship that rounds forever passes your name back to the weather, unused.",
			"The refusal cracks on the second shout. She has the name you did not give, and not your course.",
			"You refuse, and she hails that name louder. The Horn likes a refusal it can repeat."
		],
		B: [
			"The other tack outruns her. She drops astern, still hailing a name you did not give to anyone on your deck.",
			"You gain a cable and no more. She hails from the quarter, patient, on the tack you thought was clean.",
			"The other tack is hers. A ship that has been rounding forever brings the hail onto your deck."
		]
	},
	{
		A: [
			"You read the slate with the man who must not speak. Your name comes off it, and the Rocks keep their rule.",
			"The slate gives the first of your names and a word that is not yours. He cannot say which hand wrote them.",
			"The slate writes while you read. Forbidden to speak, he lets the chalk speak, and it knows the next name."
		],
		B: [
			"The punishment book names the rule and not you. The slate with your name stays his trouble.",
			"The book shows the penalty for speech and a margin that might be your initials, lightly practised.",
			"A fresh line records a visitor who read. The man with the slate looks relieved. You are not."
		]
	},
	{
		A: [
			"You read the new alignment at Nan Madol. The basalt crowns turned toward you, and you have the angle.",
			"You get the facing and not the reason. The crowns hold still long enough for one angle.",
			"You read the alignment and the crowns read you. They remember this visit more clearly than your notes."
		],
		B: [
			"You withdraw before the tide. The crowns turn back toward the last boat, and this visit is not the one they keep.",
			"You make the boat. One crown remains a degree toward you, as if finishing a thought.",
			"The tide turns early. You are still on the basalt when the crowns complete their turn to your face."
		]
	},
	{
		A: [
			"A third hand in Franklin's cairn names the day after tomorrow. You read it, and the day is a fact you can carry.",
			"The new margin names a time of day and not the date. The disagreement is real and not yet useful.",
			"The margin disagrees with the reader. The third hand adds a line about someone who should not have opened the cairn."
		],
		B: [
			"The fresher sledge track leaves the cairn and returns to the wind. It ends at a cache the margin did not invent.",
			"The track fades in a drift. Fresher than the others, and done before it explains the day after tomorrow.",
			"The fresher track is yours, ahead of your boots. Following it means walking into prints you have not made."
		]
	},
	{
		A: [
			"You listen to the second face of the ice. It breathes out of time with the first, and you have the interval.",
			"The second breath comes once. You know there is another face, and not its measure.",
			"You listen, and the second face listens back. It breathes with you now. Ross was right not to name it."
		],
		B: [
			"You chart both faces and leave. The barrier keeps breathing, and your sheet keeps the outlines apart.",
			"One face charts clean. The second smears the pencil each time it breathes out of time.",
			"Both faces fog the glass. The second breathes on the lens until the outlines meet, and leaving is not on the sheet."
		]
	},
	{
		A: [
			"You bag the nail at London Stone. The iron is warm, not of this century, and the bag makes it a sample.",
			"The bag takes the nail and not all the heat. Your palm keeps a warmth this century should not have.",
			"The nail will not go in the bag. It stays in the mortar, warm, and the Stone prefers it there."
		],
		B: [
			"You leave the nail and mark the mortar. The mark holds. The warm iron stays a fact about the old wall.",
			"The mark is there. By the time you cap the pencil the nail has cooled, or pretended to.",
			"The mortar will not take the mark. The nail warms further, and the old wall declines to be annotated."
		]
	},
	{
		A: [
			"You pace the mile off London Stone again and it comes up whole. The street you know is back inside the distance.",
			"The second pacing is one doorway short. Better than a missing street, and not yet an honest mile.",
			"You pace it again and the mile shortens further. A street you know is gone, and your steps cannot restore it."
		],
		B: [
			"You step off before the mile closes. The shortened street snaps back, and the line loses your feet.",
			"You leave at the last honest corner. One lamp behind you is too near the map, and then it behaves.",
			"The mile closes while you hesitate. The street you know folds, and you are inside the shortage."
		]
	},
	{
		A: [
			"You rub the shallow cut. The letters are yours, and the paper holds them so the Stone is not the only proof.",
			"The rubbing catches the initials and misses the last letter. Yours, almost, no deeper than a fingernail.",
			"The cut copies itself onto your thumb. Rubbing it only deepens letters that were already yours."
		],
		B: [
			"Wax fills the shallow cut. Your letters vanish under it, and London Stone is blank where it had begun to know you.",
			"The wax takes the surname and leaves an initial. Enough remains to worry you on the way home.",
			"The wax will not stay. The shallow cut rejects it, and the letters, which are yours, look fresher."
		]
	},
	{
		A: [
			"The watchman tells you what he will not see in London Stone. You look once, with that warning, and understand the refusal.",
			"He tells you the hour he stopped looking, not the thing. His eyes stay on you, which is the bargain.",
			"He will not say. The question makes him look at last, and what he sees, he sees in your face."
		],
		B: [
			"You stand his watch. Between you, nobody looks at the Stone, and the hour passes like an ordinary hour.",
			"The shared watch holds until a cart. He flinches, you do not look, and the Stone hums once unanswered.",
			"He shuts his eyes, and the watch is yours. The Stone waits. Someone still has to look."
		]
	},
	{
		A: [
			"You copy the pencil ledger. Your name is in it, the ink books deny it, and the copy is the proof they will not print.",
			"The pencil smears your surname and keeps the date. You have a ghost of the entry the ink will not admit.",
			"The pencil copies you back in a darker hand. The ink ledgers stay innocent, and the Bank prefers them so."
		],
		B: [
			"A clerk names who sharpened the pencil. Your name in the ledger has an author.",
			"He admits the pencil is the Bank's and will not admit the hand. The lead is still sharp.",
			"He says you sharpened it. The pencil ledger agrees, and Threadneedle remembers a thing you do not."
		]
	},
	{
		A: [
			"You refuse the count. The clerk stops numbering your breaths, and the interest is no longer compounded in lungfuls.",
			"He stops aloud and continues with his eyes. The ledger is refused. The attention is not.",
			"The count goes on under the refusal. Your next breath is called interest, and he does not need consent."
		],
		B: [
			"A real shilling buys you out of the breath-count. You leave Threadneedle owing ordinary money, which is a relief.",
			"The shilling is taken, and one last breath is called closing. You leave almost uncharged.",
			"He will not take the shilling. The interest wants breath, and coin is the wrong currency."
		]
	},
	{
		A: [
			"The key that fits nothing in Threadneedle turns the street door once, from the inside, and lets you out.",
			"It moves a degree in the street door and sticks. Not nothing, and not an exit.",
			"The street door rejects it like every other door. On the way back it sits in your hand as if it had chosen you."
		],
		B: [
			"You keep the key as evidence. It opens nothing in the Bank, and that refusal is the point of the pocket.",
			"In the pocket it warms, as if trying a lock at a distance. Still evidence, and not quite inert.",
			"It will not stay a specimen. At your lodging it finds a lock it should not fit, and it fits."
		]
	},
	{
		A: [
			"You sign nothing. The form that pledges the coat you are wearing stays blank, and the coat remains yours.",
			"You sign nothing. A clerk pencils refused beside a line that still calls the coat already pledged.",
			"The form does not need your name. The coat you are wearing is listed as taken, and the Bank believes the paper."
		],
		B: [
			"You leave the coat and walk. If it was pledged, the pledge is paid in cloth, and the street does not list you.",
			"The clerk takes the coat and hands you a receipt for a pledge you never made. You walk out colder, with paper.",
			"They will not take the coat. You leave in collateral the Bank has already booked, and the form will follow by post."
		]
	},
	{
		A: [
			"You read the extra line under the dome. It is a prayer the book never contained, and the margin lets it go.",
			"The extra line is half a petition. You know who it asks, and not for what.",
			"The extra line climbs into the printed page. The prayer is one line too long in the book itself."
		],
		B: [
			"You close the book on the extra line. The prayer ends where the printer ended it, and the margin goes quiet.",
			"The book shuts. A ridge of unread ink keeps the extra line alive under the cover.",
			"The book will not close on it. The extra line lengthens over your thumb, one word past the prayer."
		]
	},
	{
		A: [
			"You answer the question you did not bring. The gallery accepts it, and St Paul's goes back to draughts and tourists.",
			"The answer fits the whisper and not the dome. You are heard, and the question lingers in the stone.",
			"You answer, and the whisper asks a third question in your voice. The gallery is no longer only stone."
		],
		B: [
			"You call the whisper a draught. The second question thins into cold air and leaves down the stair.",
			"The excuse holds until one word that is not wind. Then, generously, it behaves.",
			"It is not a draught. The second question follows the rail, waiting for an answer you did not bring."
		]
	},
	{
		A: [
			"You sit. Nobody returns for the other hat. Yours stays on your head, and the pew is only a pew.",
			"A stranger looks at both hats and leaves. Someone expected a head, and you do not know whose.",
			"You sit, and the other hat is the one on your head when you stand. The pew made the exchange."
		],
		B: [
			"You leave both hats. St Paul's can sort them, and you walk out bareheaded and singular.",
			"A verger returns yours at the door and not the double. It is the right mistake.",
			"Both hats meet you at the door, and a third is in the pew. The dome has learned the shape of your head."
		]
	},
	{
		A: [
			"You time the skip. One second, repeatable, and nobody else looked up because the second was not theirs.",
			"The clock skips once more and will not be timed cleanly. You have the fact, and a watch that doubts you.",
			"It skips the second you needed to write the time. Your note records a gap, and the clock approves."
		],
		B: [
			"You look away and walk. St Paul's may skip its second without you, and you keep the hour you brought.",
			"You look away. The skip taps your watch once, politely, and does not repeat.",
			"Looking away is when it takes the second from your own watch. You leave a moment poorer."
		]
	},
	{
		A: [
			"You compare the hands. The museum label is your writing, and you have never been the clerk. The comparison is the exhibit.",
			"Three letters match. The rest could be a hurried study of your hand.",
			"The label writes one more word while you hold it to your notes. The living hand loses the argument."
		],
		B: [
			"A keeper proves you are not staff. The label is a forgery, and you have a witness.",
			"He will only record that a visitor disputes the label. Weak, and on paper.",
			"The keeper greets you as the clerk who wrote it. Calling him confirmed the label's hand."
		]
	},
	{
		A: [
			"You write the eaten card back. The object keeps its place, and the drawer accepts the name.",
			"The rewrite holds the title and loses the accession number. The object is half returned to the record.",
			"The catalogue eats the card you just wrote. The object remains, and the fresh ink goes thin."
		],
		B: [
			"You note the absence in your own book. The card is gone, the object is here, and the catalogue cannot eat your page.",
			"The note is true for an hour. Then the object flickers, as if considering the card's example.",
			"A new card appears with your name as the object, and then it thins. The absence noted you."
		]
	},
	{
		A: [
			"You lift a print from the dust. The hand was recent, it is not yours, and the case remembers a touch you can show.",
			"A thumb lifts and the palm does not. Recent, and not enough to name.",
			"The dust remembers your touch instead. The print you lift is the one you just made."
		],
		B: [
			"A warder names who should have dusted, then admits the case was not on their round. The recent hand worked a shift it should not have.",
			"He names the round and not the hand. Someone dusted, recently, off the book.",
			"He says the dust was not touched today. The case disagrees, and the print deepens under your question."
		]
	},
	{
		A: [
			"You read only the plinth. The small god keeps the basement name, and the other name stays off your tongue.",
			"The plinth's name holds until the last syllable tries to change. You stop in time.",
			"You meant to read only the plinth and spoke the other name. The small god turns, pleased to be known twice."
		],
		B: [
			"You say the other name once, and not again. The god answers with a stillness you can record, and the plinth holds.",
			"Once is almost too much. The name echoes in the basement and fades, incense and iron.",
			"Once becomes the name on the plinth. The small god will not go back to the shorter one."
		]
	},
	{
		A: [
			"You count the bar once. The two tallies below Threadneedle are the same lie agreeing with itself.",
			"Your count matches one tally and not the other, which should be impossible, and therefore is useful.",
			"You count it twice without meaning to. Both totals agree, and the vault is glad of a third witness."
		],
		B: [
			"You leave the tally sealed and climb. The twice-counted bar stays the vault's problem, and your numbers stay yours.",
			"Sealed, the tally still ticks. You leave knowing the counts are agreeing in the dark.",
			"The seal splits. The bar wants a third count, and your eyes supply it on the stair."
		]
	},
	{
		A: [
			"You climb the new step and it becomes ordinary. The vault stair matches, up and down.",
			"The new step holds one foot and is gone for the other. You reach the top one count short.",
			"The new step adds another under you. The way up is longer than the way down."
		],
		B: [
			"You refuse the new step and go back the old way. The count matches the descent.",
			"The old way is there if you do not look down. An extra edge clips your heel and vanishes.",
			"There is no old way. Every step is the new one, and they multiply behind you."
		]
	},
	{
		A: [
			"You open the warm chest. The gold was never minted, and a scraping proves it is not a boiler.",
			"The lid opens on warmth and a glow you are not allowed to pocket. You have seen unminted gold.",
			"The chest opens on your hand instead of the metal. The warmth knows you, and the gold stays dark."
		],
		B: [
			"You mark the warm chest and climb. The proof stays on the box, not in your skin.",
			"The mark melts before the second landing. You know which chest, and not for long.",
			"The mark will not take. The warmth climbs the handrail with you, out to a street that should be cold."
		]
	},
	{
		A: [
			"You spoil the draft. The signature you are still learning does not get to finish in the vault.",
			"The spoil takes the surname and leaves a practised initial. Someone has been drilling the rest.",
			"The draft spoils your pen. Your signature completes in a hand you are still learning, and the vault files it."
		],
		B: [
			"You copy the learning hand and leave the draft. The copy is a specimen, not a consent.",
			"The copy is close enough to frighten you and not close enough to pass. You leave before it improves.",
			"Copying finishes the lesson. The hand you are still learning signs the draft as you go, and signs it as you."
		]
	},
	{
		A: [
			"Someone at Cross Bones tells you who tied the ribbon on a grave that never had a stone. The neighbour is alive, and sorry.",
			"You get a description and not a name. A living hand tied it, which is the part that matters.",
			"You ask who tied it, and the ribbon ties a second knot. The unmarked grave does not want informants."
		],
		B: [
			"You untie the ribbon and keep the thread. The wrong grave is bare, and the thread proves a living mourner.",
			"The knot gives you a length of thread and leaves a scrap on the wood. The grave notices the loss.",
			"The ribbon will not untie. It takes a thread from your cuff, and the unmarked grave wears both."
		]
	},
	{
		A: [
			"You cross out the breath-mark beside the living name. The list exhales once and is only ink.",
			"The cross takes the breath and leaves the name. A living person is still among the outcast dead, quietly.",
			"The mark will not cross out. It breathes against the pen, and the living name stays on the dead list."
		],
		B: [
			"You read the living name aloud and it leaves the list. Cross Bones has one less breath to borrow.",
			"The name stutters when spoken. You know who is alive on the list, and they are not free of it.",
			"You read it aloud, and the list breathes your accent back. The living name is more secure for being spoken."
		]
	},
	{
		A: [
			"You count the warm coins as evidence. They were left for people never buried, and the total is a record, not a gift.",
			"The count slips by one each time a coin warms your palm. You have a range, not a total.",
			"Counting them spends them. The coins were for the unburied, and the count has made you the payer."
		],
		B: [
			"You add a cold coin of your own. The warm ones cool to match it, and the rest of your purse is not claimed.",
			"Your coin warms before it leaves your fingers. The unburied accept a gift that already knew your pocket.",
			"The pile counts you back. A warm coin you did not bring returns to your pocket, heavier."
		]
	},
	{
		A: [
			"You shut the gate. It no longer opens inward, and your hand is not the key it expected.",
			"It shuts, springs back a finger's width toward the dead, and then stays. Almost a gate.",
			"The gate will not shut. It opens further inward, toward the dead, and it does so around your hand."
		],
		B: [
			"You step through and back. The gate gets its experiment, and you finish on the living side.",
			"The far side lasts one breath. You return with frost on one shoulder and both feet in the churchyard.",
			"Back is inward too. The return step is deeper among the graves than the one you left."
		]
	},
	{
		A: [
			"The Bethlem warder names the door the stray key fits. You cannot see it, and now you can name it.",
			"He names a ward that was bricked up. The key has a door, and the door has no frame.",
			"He asks which door you mean, as if the key were yours. The wrong ring was not his mistake."
		],
		B: [
			"You try no door. You draw the key, and the drawing is enough. Bethlem keeps the iron.",
			"The drawing catches the wards of the key and misses the bow. No door tried, and the picture is almost useful.",
			"The key turns in a door you swore not to try, because the drawing included the lock."
		]
	},
	{
		A: [
			"You let him finish the sentence you had not started. It ends on a usable fact, and the ward goes quiet.",
			"He finishes it with a truth and a cruelty. You have the shape of the thought, and a shake.",
			"He finishes that sentence and begins the one you meant to think tomorrow. He is ahead of you now."
		],
		B: [
			"You leave the ward at once. The unfinished sentence stays behind the door, without its predicate.",
			"In the corridor the last word arrives, muffled, and then the door holds.",
			"Leaving is how he finishes it. He says your exit aloud, and the ward hears where you think you are going."
		]
	},
	{
		A: [
			"You copy the date under your initials. It is not today, and the copy lets the wall keep its version.",
			"The date copies as a month and a smear. Not today, and not a day you can put on a form.",
			"The date copies itself forward under the pencil. It is still not today, and it is closer."
		],
		B: [
			"You wash the wall. The initials and the date that is not today go with the water.",
			"The initials fade. The wrong date thins to a shadow in the lime and remains.",
			"The water feeds the writing. Your initials darken, and the date that is not today is easier to read."
		]
	},
	{
		A: [
			"You read only the label. The dose is meant for you, you are not a patient, and your notes break the tray's claim.",
			"The label has your name and not the drug. You know it was meant for you, and not what it would do.",
			"Reading the label tells the dose you have arrived. Your name darkens, and you are still not a patient."
		],
		B: [
			"You refuse the dose in writing. Bethlem files it, and a tray labelled for a visitor is not a treatment.",
			"The refusal is stamped patient declined, which you are not. The dose, at least, is set aside.",
			"The written refusal is filed as consent. Your name was already on the tray, and the form wanted ink."
		]
	},
	{
		A: [
			"You read the second doctor's notes before he arrives. Harley Street had an opinion, and you have it first.",
			"The notes diagnose a symptom you do not have, and leave blank the line that would have been dangerous.",
			"The notes read you while you read them. The second opinion arrives in your mouth, and the doctor is still away."
		],
		B: [
			"You send the notes back unopened. The second opinion does not land, and Harley Street has no reading of you this morning.",
			"Unopened, the packet is warm. You send it back knowing a page inside concerned your lungs.",
			"The porter returns them opened, by mistake. The street has read the second opinion if you have not."
		]
	},
	{
		A: [
			"You measure the scar in the mirror. It has length, your fingers find no wound, and the number makes it a trick.",
			"Inch and glass disagree. The scar is in the mirror, and your skin cannot find it.",
			"Measuring teaches it the length. A tenderness arrives under the fingers where there was no wound."
		],
		B: [
			"You turn the mirror to the wall. The scar loses its only witness, and the glass faces plaster.",
			"Turned, the mirror still throws a thin line on the wall, as if the scar had moved to the paper.",
			"The mirror turns itself back. The scar is there, you cannot feel it, and the room prefers the view."
		]
	},
	{
		A: [
			"You wait. The backward clock catches the true hour, your name is called fairly, and you may leave without entering.",
			"It catches you for a minute and runs backward again. Your name is called before the room is ready.",
			"You wait, and the clock runs your name back into yesterday. It was never going to catch you."
		],
		B: [
			"You leave before your name is called. The backward clock finishes its trick on an empty chair.",
			"You reach the door as the clock says your name in reverse. The porter looks unsure, and you are gone.",
			"Your name is called in the street, ahead of you. The waiting-room clock has a longer voice than the house."
		]
	},
	{
		A: [
			"You refuse the cloth. The chloroform stays on the tray, your name stays on the label, and neither reaches your mouth.",
			"The refusal is accepted and the smell is not. A sweetness remains after you step back.",
			"The cloth will not be refused. Your name on the label is already damp, and no consultation was required."
		],
		B: [
			"A nurse names the hand that labelled the chloroform with you. The preparation is a person's act.",
			"She names the theatre and not the hand. A cloth was ready for a patient with your name, and you are not booked.",
			"She says you prepared it. The cloth smells of a plan you do not remember making."
		]
	},
	{
		A: [
			"You ask what was cancelled. Yesterday's operation has a patient's name, not yours, and the warm instruments are explained.",
			"The answer is a procedure and not a patient. The instruments are warm from a cancellation, and the rest is a shrug.",
			"They say the cancellation was you, and that it has been reversed. The warm instruments are ready again."
		],
		B: [
			"You leave the instruments untouched. Warm from a cancelled operation, they cool without your hands.",
			"One knife is warmer when you pass back. You still have not touched it, and it noticed.",
			"An instrument turns to follow your wrist, still warm. The cancelled operation is reconsidering the afternoon."
		]
	},
	{
		A: [
			"You follow the red-ink address to a ward Harley Street does not have, and you come back with the real stair.",
			"The address ends at a boarded door. The ward does not exist, and the red ink knew the boards.",
			"The address follows you. The ward that does not exist waits at the end of every turning, in red."
		],
		B: [
			"You file the referral as a mistake. Red ink or not, there is no such ward, and the file says so in black.",
			"The file accepts mistake, and a clerk adds a question mark in the same red. The ward is doubted.",
			"The mistake will not file. The red ink writes the ward onto the black index, and the street grows a department."
		]
	},
	{
		A: [
			"You answer the night bell. A caller with no business at a day-house states it, and leaves when heard.",
			"Answering stops the bell and produces no caller. The wire is warm. The porter still says it did not ring.",
			"You answer, and the bell rings in the lodging you came from. The night bell knows more than Harley Street."
		],
		B: [
			"You walk out past the porter. The bell rings once more at your back, honestly, and then the day-house is only that.",
			"On the pavement the bell gives one note the porter cannot deny, and then behaves.",
			"The porter denies it all the way down the street while the night bell keeps time with your steps."
		]
	},
	{
		A: [
			"You note the angle. A row of heads has turned toward your door by a figure you can show a keeper.",
			"The turn is real and small enough to argue. The heads do not move further while the pencil works.",
			"Noting the angle invites a correction. The heads turn a little more, and the note is already old."
		],
		B: [
			"You leave that gallery. The heads may face the door you used. You are out of their draft.",
			"In the next room the sense of being faced stops, like a held breath let go.",
			"The next gallery faces you too. Leaving only changed the plinths."
		]
	},
	{
		A: [
			"You open the drawer labelled with a year that has not happened. The card inside can be catalogued, and the year stays a label.",
			"Blank cards, and the smell of a year that has not happened. You can catalogue the blankness.",
			"Opening the drawer brings the unhappened year closer. Cataloguing it moved the date toward the one you are in."
		],
		B: [
			"You leave the label and the year. The basement drawer stays shut, and the catalogue survives without it.",
			"You leave it. On the stair the labelled year ticks forward by one, and then stops.",
			"The year will not be left. It prints on the next drawer down, still unhappened, still insisting you notice."
		]
	},
	{
		A: [
			"You sit the warm seat and read. The ticket is for yesterday, the page is today's, and the room allows it once.",
			"Yesterday's ticket buys a paragraph before a keeper notices the date. You are asked, gently, to be in the right day.",
			"The page is yesterday's paper, as warm as the seat. The ticket was right, and you are a day late."
		],
		B: [
			"You return the ticket for yesterday. The seat may cool, and the reading room issues you nothing, which is correct.",
			"The clerk takes yesterday's ticket, pauses at the warmth, and files it. You are free.",
			"He returns it stamped for tomorrow. Yesterday will not die, and the seat stays warm for a day you have not reached."
		]
	}
];
/** One or two cards so every named site has its own deck from the first visit. */
var ROWS = [
	row("L-WC2", "The Dead-House Lamp", "unfavorable", "A lamp in the dead-house is burning for a patient who was discharged yesterday.", "Read the tag", "Close the drawer", "INT", "forensics", "WIL"),
	row("L-WC3", "A Service No One Scheduled", "favorable", "Christ Church is ringing for a service that is not on the board.", "Sit until the bells agree", "Ask who paid the verger", "WIL", "occult", "CHA", "etiquette"),
	row("L-WC3", "The Bass Line", "unfavorable", "A hymn sheet has your name in the bass line, in a hand that is not the choirmaster's.", "Sing it under your breath", "Burn the sheet", "LOR", void 0, "WIL"),
	row("L-WCH", "The Sentence in the Bones", "unfavorable", "The ossuary is stacked in a pattern that is almost a sentence.", "Read the sentence", "Refuse to finish it", "LOR", "occult", "WIL"),
	row("L-WCH", "A Newer Shoe", "hostile", "A child's shoe among the ossuary bones is newer than the rest of the dead.", "Take the shoe", "Leave it where the dead left it", "PER", "investigation", "WIL"),
	row("L-MB1", "The Empty Chair", "favorable", "The Belgravia salon has set one more place. The name card is blank, then it is not.", "Sit", "Turn the card face down", "CHA", "etiquette", "PER", "deception"),
	row("L-MB2", "The Member Who Never Joined", "unfavorable", "The Carlton has a chair with your initials. You have never been proposed.", "Take the chair", "Ask the porter to strike it", "CHA", "etiquette", "INT", "investigation"),
	row("L-MB3", "The Unsent Bill", "friendly", "Harley Street has a bill in your name for an operation you did not undergo.", "Pay it and read the notes", "Refuse the surgery you never had", "INT", "medicine", "WIL"),
	row("L-MBH", "The Warm Shelf", "unfavorable", "In the sealed library a shelf is warm. The book that should stand there has not been written.", "Read the gap", "Close the case", "LOR", "ancient", "WIL", "occult"),
	row("L-MBH", "A Card in Your Hand", "hostile", "The catalogue card is written in your hand. You have not been in this room.", "Copy it", "Burn it unread", "INT", "investigation", "WIL"),
	row("L-DL1", "Choir, Still Listed", "unfavorable", "A second manifest at the West India Docks lists the same hold as choir, and the ship as docked.", "Compare the two manifests", "Pay the clerk to lose one", "INT", "navigation", "CHA", "streetwise"),
	row("L-DL2", "The Pipe Writes Back", "hostile", "The opium smoke has started a second word. It is the name of someone you have not met.", "Crush the second word", "Ask the bowl who it means", "WIL", void 0, "CHA", "intimidation"),
	row("L-DL3", "Both Shoes, and a Third", "hostile", "The foreshore offers a third shoe. You are still wearing two.", "Leave all three", "Pick it up with a stick", "WIL", void 0, "PER", "survival"),
	row("L-DL4", "The Star That Is Early", "favorable", "The transit circle at Greenwich insists a star is early by a minute no clock admits.", "Take the sighting", "Reject the instrument", "INT", "navigation", "WIL"),
	row("L-DL4", "A Time That Is Not This One", "unfavorable", "Greenwich sends you a time signal for an hour you have not lived.", "Log it as error", "Set your watch by it", "INT", "investigation", "WIL", "occult"),
	row("L-DLH", "Something Is Climbing", "hostile", "The drowned stair continues under the river. Something is climbing.", "Descend to meet it", "Bar the step", "WIL", "occult", "STR"),
	row("L-DLH", "The Chain Ends in a Hand", "unfavorable", "An anchor chain on the drowned stair ends in a hand, and the hand is warm.", "Take the hand's ring", "Cut the chain", "PER", "investigation", "STR"),
	row("L-TC3", "The Ley Hum", "unfavorable", "London Stone hums in a key your teeth understand.", "Set your ear to the stone", "Step off the line", "LOR", "occult", "WIL"),
	row("L-TC3", "The Compass Tugs", "hostile", "A ley through London Stone tugs your compass toward a place that is not on the map.", "Follow the tug one street", "Pocket the compass and walk away", "PER", "navigation", "WIL"),
	row("L-TC4", "A Colour Not in the Catalogue", "favorable", "In the British Museum reading room a lamp burns a colour the catalogue does not list.", "Ask the lamp what it is lighting", "Close the book and snuff it", "LOR", "ancient", "WIL"),
	row("L-TC4", "The Case Breathes", "hostile", "A mummy case in the British Museum is breathing on the count of your own pulse.", "Count with it", "Call a warder and stand back", "WIL", "occult", "CHA", "etiquette"),
	row("L-TCH", "Gold That Was Never Minted", "unfavorable", "Below Threadneedle the gold was never minted. It is still warm.", "Take a coin for evidence", "Leave the warmth alone", "INT", "forensics", "WIL"),
	row("L-TCH", "A Debt in a Hand You Do Not Own", "hostile", "A ledger in the vault has your debt in a hand you do not own.", "Audit the false debt", "Sign nothing and climb", "INT", "investigation", "WIL"),
	row("L-TC2", "A Question One Day Older", "favorable", "Under the dome, the whisper offers a second question, older than the one you asked.", "Answer the older question", "Treat the echo as masonry", "WIL", "occult", "INT", "investigation"),
	row("L-SB1", "A Year You Have Not Lived", "unfavorable", "The boat-train is listed. The destination is a year you have not lived.", "Buy no ticket and copy the board", "Ask the porter whose journey it is", "INT", "investigation", "CHA", "etiquette"),
	row("L-SB1", "A Ticket You Did Not Buy", "friendly", "A porter at London Bridge has your ticket. You did not buy one.", "Take it and read the destination", "Give it back unopened", "PER", "investigation", "WIL"),
	row("L-SB2", "The Cue You Never Learned", "favorable", "The music hall has a second script. Your cue is a song you have never heard.", "Hum the first bar", "Leave it on the stage", "CHA", "seduction", "PER", "stealth"),
	row("L-SB3", "A Name You Did Not Offer", "friendly", "Cross Bones has added a name you did not trade. It is still breathing.", "Strike the name out", "Ask who sold it", "WIL", "mesmerism", "CHA", "intimidation"),
	row("L-SB4", "The Wall Writes Back", "unfavorable", "In Bethlem the initials on the wall have gained a surname. It is yours.", "Calm the hand that wrote it", "Copy the surname and leave", "WIL", "mesmerism", "INT", "investigation"),
	row("L-SBH", "The Play That Closed", "unfavorable", "Beneath the Globe the rehearsal is for a play that closed two hundred years ago.", "Take a part", "Refuse the cue", "CHA", "deception", "WIL"),
	row("L-SBH", "A Cue in the Margin of a Skull", "hostile", "Your cue is written in the margin of a skull used as a prompt book.", "Read the cue aloud", "Close the prompt book", "LOR", "ancient", "WIL"),
	row("E1", "Unlocked from the Inside", "hostile", "At Greyfriars a mortsafe has been unlocked from the inside.", "Open it as a coroner", "Wedge it shut", "INT", "forensics", "STR"),
	row("E1", "The Dog Will Not Cross", "unfavorable", "The watchman's dog at Greyfriars will not cross one particular grave.", "Ask the watchman whose grave", "Cross it yourself", "CHA", "streetwise", "WIL"),
	row("E2", "Two Hundred Steps", "unfavorable", "The abbey stair at Whitby is said to have one hundred and ninety-nine steps. You have counted two hundred.", "Count them again", "Turn back on the extra step", "PER", "investigation", "WIL"),
	row("E2", "A Hymn from an Empty Harbour", "favorable", "A whaler's hymn is coming up the Whitby stair, and the harbour is empty.", "Sing the answering line", "Chart the direction of the voice", "CHA", void 0, "INT", "navigation"),
	row("E3", "The Row That Moved Back", "unfavorable", "In the catacombs the row you noted has moved again, closer to the door you mean to use.", "Re-read the pattern", "Find a third way out", "INT", "forensics", "PER", "navigation"),
	row("E4", "Discharged in 1821", "unfavorable", "At La Salpêtrière the trance was scheduled for a patient discharged in 1821.", "Sit the trance anyway", "Read the discharge book", "WIL", "mesmerism", "INT", "investigation"),
	row("E4", "Your Pulse, Already Written", "hostile", "Mesmer's heirs have your pulse written down before you sit.", "Spoil the writing", "Ask who took it", "WIL", "occult", "CHA", "intimidation"),
	row("E5", "The Guest Still Writing", "favorable", "At the Villa Diodati the unpublished chapter has gained a paragraph since you left the room.", "Read the new paragraph", "Ask the housekeeper who entered", "LOR", "ancient", "CHA", "etiquette"),
	row("E10", "The Second Coin, Named", "unfavorable", "At Pera a ferryman names the second coin. It is not metal.", "Pay with nerve and keep walking", "Hire a different boat", "WIL", void 0, "CHA", "streetwise"),
	row("A1", "The Bull's Other Flank", "unfavorable", "At Nineveh the bull's other flank has a line Layard did not copy.", "Read the uncopied line", "Photograph nothing and withdraw", "LOR", "ancient", "PER", "stealth"),
	row("A4", "A Star the Survey Won't Own", "favorable", "In Calcutta Mr. Dutt has a second error. He has checked this one too.", "Check it with him", "Trust the second error", "INT", "navigation", "CHA"),
	row("A5", "A Ship Not Yet Built", "favorable", "In the Elephanta cave a carving shows a ship that has not yet been built.", "Copy the carving", "Leave it to the priests", "LOR", "ancient", "WIL"),
	row("A5", "The Rowboat Is Gone", "hostile", "The rowboat back to Apollo Bunder is gone. The tide is not.", "Wait the tide", "Swim the marked channel", "WIL", "survival", "STR", "navigation"),
	row("A6", "Heavier on the Page", "unfavorable", "A Canton ledger shows a chest arriving in Limehouse heavier than it left this wharf today.", "Trace today's chest", "Bribe a different clerk", "INT", "investigation", "CHA", "streetwise"),
	row("F1", "The Star the Shaft Admits", "unfavorable", "At Giza the shaft's star is on no chart you carried. A guide has drawn it in the margin anyway.", "Measure the angle again", "Read the guide's margin", "INT", "navigation", "LOR", "ancient"),
	row("F5", "The Hole, Larger", "favorable", "At the Cape the hole in the southern plate is larger than last month's tracing.", "Compare the plates again", "Take tonight's sighting", "INT", "investigation", "PER", "navigation"),
	row("N1", "The One Who Does Not Blink", "hostile", "In the Old Brewery a second soul does not blink. The first one introduces you.", "Ask the families which is newer", "Search a different cellar", "CHA", "streetwise", "PER", "stealth"),
	row("N2", "Still Working", "favorable", "The witch-bottle at Gallows Hill is still working. Something on the other side is annoyed.", "Leave it and name the curse", "Dig it up", "LOR", void 0, "WIL", "occult"),
	row("N3", "The Fever Is Not Finished", "unfavorable", "In St. Louis No. 1 the yellow jack wagons have a passenger who knows your hotel.", "Tend that one", "Follow the wagon without tending", "INT", "medicine", "PER", "stealth"),
	row("S1", "The Pilot's Other Note", "favorable", "Rio's pilot offers a second note. The bearing is for a channel that silted up in 1840.", "Buy the note", "Sail the living channel", "CHA", "navigation", "INT", "navigation"),
	row("S4", "She Hails You Again", "hostile", "Off the Horn the ship that rounds forever hails you by the name you did not give.", "Refuse the hail", "Outrun her on the other tack", "CHA", void 0, "INT", "navigation"),
	row("O1", "They Have Learned to Listen", "unfavorable", "At the Rocks a man who is forbidden to speak has written your name on a slate.", "Read the slate with him", "Read the punishment book instead", "WIL", "mesmerism", "INT", "investigation"),
	row("O3", "The Stones Remember This Visit", "hostile", "At Nan Madol the basalt crowns shift to face you. They did not face the last boat.", "Read the new alignment", "Withdraw before the tide turns", "LOR", "ancient", "PER", "navigation"),
	row("P1", "The Margin Disagrees Again", "favorable", "Franklin's cairn has a second margin, in a third hand, and it names the day after tomorrow.", "Read the new margin", "Follow the fresher sledge track", "INT", "investigation", "PER", "survival"),
	row("P2", "Ross Did Not Name the Second Wall", "unfavorable", "The Ross Ice Barrier has a second face. It breathes out of time with the first.", "Listen to the second face", "Chart both and leave", "WIL", void 0, "INT", "navigation"),
	row("L-TC3", "A Nail from the Old Wall", "unfavorable", "Someone has left a nail at London Stone. The iron is warm, and it is not from this century.", "Bag the nail", "Leave it and mark the mortar", "PER", "investigation", "WIL"),
	row("L-TC3", "The Mile That Shortens", "hostile", "Walking the line off London Stone, one mile comes up short by a street you know.", "Pace it again", "Step off before the mile closes", "PER", "navigation", "WIL"),
	row("L-TC3", "A Name Cut Shallow", "friendly", "London Stone has a fresh cut, shallow as a fingernail, and the letters are yours.", "Rub a copy", "Fill the cut with wax", "INT", "investigation", "WIL", "occult"),
	row("L-TC3", "The Watchman Who Will Not Look", "favorable", "The watchman at London Stone will not look at the stone. He will look at you.", "Ask what he will not see", "Stand his watch with him", "CHA", "streetwise", "WIL"),
	row("L-TC1", "A Ledger in Pencil", "unfavorable", "The Bank has a pencil ledger with your name. Ink ledgers do not admit it.", "Copy the pencil", "Ask who sharpened it", "INT", "investigation", "CHA", "etiquette"),
	row("L-TC1", "Interest, Compounded in Breath", "hostile", "A clerk counts your breaths and calls them interest.", "Refuse the count", "Pay a real shilling and leave", "WIL", void 0, "CHA", "etiquette"),
	row("L-TC1", "The Vault Key That Fits Nothing", "favorable", "You are handed a key that fits no door in Threadneedle Street.", "Try the street door", "Keep the key as evidence", "PER", "investigation", "INT"),
	row("L-TC1", "Collateral You Still Wear", "unfavorable", "The form lists your coat as already pledged. You are wearing it.", "Sign nothing", "Leave the coat and walk", "WIL", void 0, "CHA", "deception"),
	row("L-TC2", "A Prayer One Line Too Long", "favorable", "Under the dome a prayer in the margin is one line longer than the book.", "Read the extra line", "Close the book on it", "LOR", "occult", "WIL"),
	row("L-TC2", "The Whisper in the Gallery", "unfavorable", "The gallery at St Paul's whispers a second question, not the one you brought.", "Answer it", "Treat it as a draught", "WIL", "occult", "INT", "investigation"),
	row("L-TC2", "A Pew with Your Hat", "friendly", "A pew holds a hat like yours. Yours is still on your head.", "Sit and see who returns", "Leave both hats", "CHA", "etiquette", "WIL"),
	row("L-TC2", "The Clock That Skips", "hostile", "St Paul's clock skips a second while you watch. No one else looks up.", "Time the skip", "Look away and walk", "INT", "investigation", "WIL"),
	row("L-TC4", "A Label in Your Hand", "unfavorable", "A case in the British Museum has a label written in your hand. You have not been the clerk.", "Compare the hand", "Call a keeper", "INT", "investigation", "CHA", "etiquette"),
	row("L-TC4", "The Catalogue Eats a Card", "hostile", "You watch a catalogue card go thin, then gone, while the object stays.", "Write it back", "Note the absence", "LOR", "ancient", "INT", "investigation"),
	row("L-TC4", "Dust That Remembers a Touch", "favorable", "The dust on a case remembers a hand, and the hand is recent.", "Lift a print", "Ask who dusted", "PER", "forensics", "CHA", "etiquette"),
	row("L-TC4", "A God with Too Many Names", "unfavorable", "A small god in the basement has one name on the plinth and another on your tongue.", "Read only the plinth", "Say the other name once", "WIL", "occult", "LOR", "ancient"),
	row("L-TCH", "A Bar That Was Counted Twice", "unfavorable", "Below Threadneedle a bar of gold has been counted twice, and both counts agree.", "Count it yourself", "Leave the tally sealed", "INT", "investigation", "WIL"),
	row("L-TCH", "The Stair That Adds a Step", "hostile", "The vault stair has a step it did not have on the way down.", "Climb the new step", "Go back the old way", "WIL", "occult", "PER", "navigation"),
	row("L-TCH", "Warmth in the Dark", "favorable", "One chest in the vault is warm. The gold in it has not been minted.", "Open it for evidence", "Mark it and climb", "INT", "forensics", "WIL"),
	row("L-TCH", "A Signature You Practise", "hostile", "A draft in the vault already has your signature, in a hand you are still learning.", "Spoil the draft", "Copy the hand and leave", "WIL", void 0, "INT", "investigation"),
	row("L-SB3", "A Ribbon on the Wrong Grave", "friendly", "Cross Bones has a ribbon on a grave that was never given a stone.", "Ask who tied it", "Untie it and keep the thread", "CHA", "streetwise", "WIL"),
	row("L-SB3", "The List Breathes", "unfavorable", "The list of the outcast dead gains a breath-mark beside a living name.", "Cross the mark out", "Read the name aloud", "WIL", "mesmerism", "CHA", "intimidation"),
	row("L-SB3", "Coins for the Unburied", "favorable", "Someone has left coins for people who were never buried. The coins are warm.", "Count them as evidence", "Add one of your own", "INT", "investigation", "WIL"),
	row("L-SB3", "A Gate That Opens Inward", "hostile", "The gate at Cross Bones opens inward, toward the dead, and it knows your hand.", "Shut it", "Step through and back", "STR", void 0, "WIL", "occult"),
	row("L-SB4", "A Key on the Wrong Ring", "unfavorable", "Bethlem's warder has a key that does not belong to any door you can see.", "Ask which door", "Try no door, and draw the key", "CHA", "etiquette", "INT", "investigation"),
	row("L-SB4", "The Patient Who Finishes Your Sentence", "hostile", "A patient finishes a sentence you had not started.", "Let him finish", "Leave the ward at once", "WIL", "mesmerism", "PER", "stealth"),
	row("L-SB4", "Initials, Then a Date", "unfavorable", "Under your initials on the wall, a date appears. It is not today.", "Copy the date", "Wash the wall", "INT", "investigation", "WIL"),
	row("L-SB4", "A Dose with Your Name", "favorable", "The tray has a dose labelled for you. You are not a patient.", "Read the label only", "Refuse it in writing", "INT", "medicine", "WIL"),
	row("L-MB3", "The Second Opinion", "unfavorable", "Harley Street has asked a second doctor to look at you. He has not arrived. His notes have.", "Read his notes", "Send the notes back unopened", "INT", "medicine", "WIL"),
	row("L-MB3", "A Scar With No Wound", "hostile", "The mirror in the consulting room shows a scar you cannot find with your fingers.", "Measure the scar", "Turn the mirror to the wall", "INT", "forensics", "WIL"),
	row("L-MB3", "The Waiting Room Clock", "unfavorable", "The waiting room clock at Harley Street runs backward while your name is called.", "Wait until it catches you", "Leave before your name", "WIL", void 0, "PER", "stealth"),
	row("L-MB3", "Chloroform and a Name", "hostile", "A cloth on the tray smells of chloroform. It is labelled with your name.", "Refuse the cloth", "Ask who prepared it", "WIL", void 0, "CHA", "intimidation"),
	row("L-MB3", "The Instrument Tray", "favorable", "The instruments are laid out for an operation that was cancelled yesterday. They are still warm.", "Ask what was cancelled", "Leave them untouched", "INT", "medicine", "WIL"),
	row("L-MB3", "A Referral in Red Ink", "unfavorable", "A referral in red ink sends you to a ward that Harley Street does not have.", "Follow the address", "File it as a mistake", "PER", "investigation", "INT"),
	row("L-MB3", "The Night Bell", "hostile", "The night bell rings in a house that keeps day hours. The porter says it did not.", "Answer the bell", "Walk out past the porter", "WIL", "occult", "PER", "stealth"),
	row("L-TC4", "A Gallery That Faces You", "unfavorable", "In the British Museum a row of heads has turned, very slightly, toward the door you used.", "Note the angle", "Leave that gallery", "PER", "investigation", "WIL"),
	row("L-TC4", "The Basement Drawer", "favorable", "A basement drawer in the Museum is labelled with a year that has not happened.", "Open it for the catalogue", "Leave the label and the year", "LOR", "ancient", "WIL"),
	row("L-TC4", "A Ticket for Yesterday", "hostile", "The reading room issues you a ticket for yesterday. The seat is still warm.", "Sit and read", "Return the ticket", "INT", "investigation", "WIL")
];
function row(site, title, cat, flavor, a, b, statA, skillA, statB, skillB) {
	return {
		site,
		title,
		cat,
		flavor,
		a,
		b,
		statA,
		skillA,
		statB,
		skillB
	};
}
function effects(cat, side) {
	if (cat === "hostile") return side === "A" ? {
		full: [res({
			xp: 1,
			F: 1
		})],
		mid: [res({
			F: 1,
			health: -1
		})],
		fail: [res({ health: -2 })]
	} : {
		full: [res({ xp: 1 })],
		mid: [res({ sanity: -1 })],
		fail: [res({
			health: -1,
			sanity: -1
		})]
	};
	if (cat === "friendly" || cat === "favorable") return side === "A" ? {
		full: [res({
			T: 1,
			xp: 1
		})],
		mid: [res({ T: 1 })],
		fail: [res({ sanity: -1 })]
	} : {
		full: [res({ C: 1 })],
		mid: [res({
			T: 1,
			s: -1
		})],
		fail: [res({ sanity: -1 })]
	};
	return side === "A" ? {
		full: [res({
			F: 1,
			C: 1
		})],
		mid: [res({ F: 1 })],
		fail: [res({ sanity: -1 })]
	} : {
		full: [res({ A: 1 })],
		mid: [res({ sanity: -1 })],
		fail: [{
			op: "site",
			steps: 1
		}, res({ sanity: -1 })]
	};
}
var PLACE_CARDS = ROWS.map((r, i) => {
	const s = SITE_BY_ID[r.site];
	const id = `pl${i}`;
	const ea = effects(r.cat, "A");
	const eb = effects(r.cat, "B");
	const name = s?.name ?? r.site;
	const prose = PLACE_PROSE[i];
	if (!prose) throw new Error(`No result lines for ${r.title}`);
	addOutcome(id, {
		A: {
			full: prose.A[0],
			complicated: prose.A[1],
			failure: prose.A[2]
		},
		B: {
			full: prose.B[0],
			complicated: prose.B[1],
			failure: prose.B[2]
		}
	});
	return {
		id,
		title: r.title,
		category: r.cat,
		area: s?.area ?? "street",
		site: r.site,
		flavor: r.flavor,
		elsewhere: `Word comes from ${name}, where you are not standing. ${r.flavor}`,
		approaches: [ap("A", r.a, r.statA, r.skillA, 0, ea.full, ea.mid, ea.fail), ap("B", r.b, r.statB, r.skillB, 0, eb.full, eb.mid, eb.fail)]
	};
});
var bill = PLACE_CARDS.find((c) => c.title === "The Unsent Bill");
if (bill) {
	const pay = bill.approaches.find((a) => a.id === "A");
	if (pay) pay.cost = { s: 2 };
}
/** The one card landing draws at the Thames Foreshore. Printed Peril stays 0 (Standard). */
var foreshore = PLACE_CARDS.filter((c) => c.site === "L-DL3");
if (foreshore.length === 1) {
	const card = foreshore[0];
	card.title = "Hold your mind";
	card.flavor = "The tide says your name in your own voice.";
	card.approaches = [ap("A", "Hold your mind. The tide says your name in your own voice.", "WIL", void 0, 0, [res({
		xp: 1,
		R: 1
	})], [res({ sanity: -1 })], []), {
		...ap("B", "Look away and wade on. It costs you a little, and nothing more.", null, void 0, 0, [], [], []),
		stakeText: {
			full: "−1 Sanity. No reward.",
			complicated: "−1 Sanity. No reward.",
			failure: "−1 Sanity. No reward."
		}
	}];
}
function card(id, title, category, area, flavor, a, b) {
	return {
		id,
		title,
		category,
		area,
		flavor,
		approaches: [a, b]
	};
}
var ENCOUNTERS = [
	card("wc1", "The Child Who Will Not Blink", "hostile", "whitechapel", "She counts your buttons from a doorway. She has not blinked since you turned the corner.", ap("A", "Meet her stare", "WIL", void 0, 0, [res({
		xp: 1,
		T: 1
	})], [res({
		sanity: -1,
		T: 1
	})], [res({ sanity: -2 })]), ap("B", "Ask the lane whose child she is", "CHA", "streetwise", 0, [res({ T: 2 }), {
		op: "standing",
		n: 1
	}], [res({ T: 1 })], [res({
		health: -1,
		s: -1
	})])),
	card("wc2", "A Penny for the Drowned", "friendly", "whitechapel", "A mudlark offers you a button from a coat that has not been made yet.", ap("A", "Pay the penny and listen", "CHA", "streetwise", 0, [res({
		T: 1,
		C: 1
	})], [res({ T: 1 }), {
		op: "res",
		s: -1
	}], [res({ sanity: -1 })]), ap("B", "Read the button's mark", "INT", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
	card("wc4", "The Door That Stays Open", "unfavorable", "whitechapel", "A doss-house door in the Rookery stands open on a room you paid for yesterday. You did not.", ap("A", "Step in and count the beds", "PER", "investigation", 0, [res({
		F: 1,
		T: 1
	})], [res({ T: 1 })], [res({ sanity: -1 })]), ap("B", "Shut it and ask the landlord", "CHA", "intimidation", 0, [res({ T: 1 }), {
		op: "standing",
		n: 1
	}], [res({ T: 1 })], [res({ health: -1 })])),
	card("wc5", "Sixpence for a Name", "friendly", "whitechapel", "A girl in the Rookery will sell you a name. She will not say whose.", ap("A", "Pay and take the name", "CHA", "streetwise", 0, [res({ T: 2 })], [res({
		T: 1,
		s: -1
	})], [res({ sanity: -1 })], { s: 1 }), ap("B", "Walk on", "WIL", void 0, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [res({
		T: 1,
		sanity: -1
	})])),
	card("wc3", "The Star Cut Clean", "unfavorable", "whitechapel", "A body in a court has a black star where a heart should have been.", ap("A", "Do the work of a coroner", "INT", "forensics", 0, [res({ F: 2 })], [res({
		F: 1,
		sanity: -1
	})], [{
		op: "site",
		steps: 1
	}, res({ sanity: -1 })]), ap("B", "Cover it and pray", "WIL", void 0, 0, [res({ sanity: 1 })], [res({ sanity: -1 })], [{
		op: "terror",
		n: 1
	}])),
	card("mb1", "The Invitation Without a Host", "favorable", "mayfair", "The card is edged in black. The house it names has been empty since the war.", ap("A", "Attend anyway", "CHA", "etiquette", 0, [res({
		T: 1,
		s: 2
	}), { op: "commission" }], [res({ T: 1 })], [res({ sanity: -1 })]), ap("B", "Have the crest looked up", "INT", "investigation", 0, [res({
		A: 1,
		T: 1
	})], [res({ T: 1 })], [{
		op: "infamy",
		n: 1
	}])),
	card("mb2", "Whispers in the Fan", "unfavorable", "mayfair", "Every fan in the room turns toward you, though the wrists do not.", ap("A", "Smile as if you meant this", "CHA", "deception", 0, [res({ T: 1 }), {
		op: "standing",
		n: 1
	}], [res({ sanity: -1 })], [{
		op: "infamy",
		n: 1
	}, res({ sanity: -1 })]), ap("B", "Leave before the quadrille", "PER", "stealth", 0, [res({ xp: 1 })], [res({ s: -1 })], [res({ sanity: -2 })])),
	card("mb3", "A Favour from Harley Street", "friendly", "mayfair", "A colleague offers a cure and a silence. He does not say which costs more.", ap("A", "Accept the cure", "INT", "medicine", 0, [res({ health: 2 })], [res({
		health: 1,
		taint: 1
	})], [res({ sanity: -1 })]), ap("B", "Ask what the silence is hiding", "CHA", "etiquette", 2, [res({
		A: 1,
		T: 1
	})], [res({ T: 1 })], [res({ s: -2 })])),
	card("dl1", "Manifest of a Ship That Did Not Dock", "unfavorable", "docks", "The harbour master has a manifest for a steamer still, he insists, at sea. The hold is listed as 'choir'.", ap("A", "Check the tide tables", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [{
		op: "site",
		steps: 1
	}]), ap("B", "Bribe the clerk", "CHA", "streetwise", 0, [res({
		C: 1,
		T: 1
	})], [res({
		C: 1,
		s: -2
	})], [res({ s: -2 })], { s: 1 })),
	card("dl2", "The Pipe Knows Your Name", "hostile", "docks", "Smoke writes a word you have not said aloud since childhood.", ap("A", "Crush the bowl", "WIL", void 0, 0, [res({
		xp: 1,
		A: 1
	})], [res({
		sanity: -1,
		A: 1
	})], [res({
		sanity: -2,
		health: -1
	})]), ap("B", "Ask who paid for the opium", "CHA", "intimidation", 0, [res({ T: 2 })], [res({
		T: 1,
		health: -1
	})], [res({ health: -2 })])),
	card("dl3", "Something Smiling in the Mud", "hostile", "docks", "The foreshore gives you back a shoe. The shoe is yours. You are wearing both of yours.", ap("A", "Work the mud anyway", "PER", "survival", 0, [res({
		C: 1,
		R: 1
	})], [res({
		R: 1,
		health: -1
	})], [res({ health: -2 })]), ap("B", "Call it a trick of the fog and go", "WIL", void 0, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [{
		op: "site",
		steps: 1
	}])),
	card("tc1", "The Clerk Who Adds a Column", "unfavorable", "city", "He adds a column to your accounts that you did not live.", ap("A", "Audit him", "INT", "investigation", 0, [res({
		F: 1,
		s: 2
	})], [res({ F: 1 })], [res({ s: -3 })]), ap("B", "Charm the ledger shut", "CHA", "deception", 0, [res({ s: 3 })], [res({
		s: 1,
		taint: 1
	})], [{
		op: "infamy",
		n: 1
	}])),
	card("tc2", "The Gallery Repeats You", "favorable", "city", "St Paul's whispers your question back in a voice one day older.", ap("A", "Ask the older voice", "WIL", "occult", 0, [res({ A: 2 })], [res({
		A: 1,
		sanity: -1
	})], [res({ sanity: -2 })]), ap("B", "Treat it as architecture", "INT", "investigation", 0, [res({
		C: 1,
		A: 1
	})], [res({ A: 1 })], [res({ sanity: -1 })])),
	card("tc3", "Interest on a Soul", "hostile", "city", "The Bank will accept collateral you have not offered. It has already begun the paperwork.", ap("A", "Refuse in writing", "WIL", void 0, 2, [res({ xp: 1 }), {
		op: "standing",
		n: 1
	}], [res({ sanity: -1 })], [res({ s: -4 })]), ap("B", "Offer coin instead", "CHA", "etiquette", 0, [res({ T: 1 })], [res({
		taint: 1,
		s: 4
	})], [res({ taint: 1 })], { s: 2 })),
	card("sb1", "A Part You Did Not Rehearse", "favorable", "southwark", "The hall has a script with your name. The ink is wet. You have not written today.", ap("A", "Play it straight", "CHA", "deception", 0, [res({
		s: 3,
		T: 1
	})], [res({ T: 1 })], [res({ sanity: -2 })]), ap("B", "Pocket the pages", "PER", "stealth", 0, [res({
		A: 1,
		T: 1
	})], [res({ T: 1 })], [{
		op: "infamy",
		n: 1
	}])),
	card("sb2", "The Patient Who Knows Your Name", "unfavorable", "southwark", "He has written your initials on the wall of the ward, in a hand that shakes like yours.", ap("A", "Calm him", "WIL", "mesmerism", 0, [res({
		T: 1,
		A: 1
	})], [res({
		T: 1,
		sanity: -1
	})], [res({ sanity: -3 })]), ap("B", "Write down every word", "INT", "investigation", 2, [res({
		A: 2,
		xp: 1
	})], [res({
		A: 1,
		sanity: -1
	})], [res({ sanity: -2 })])),
	card("sb3", "The Outcast Dead Keep a List", "friendly", "southwark", "Cross Bones will trade one name of the living for one name of the dead.", ap("A", "Trade fairly", "WIL", "mesmerism", 0, [res({
		T: 1,
		F: 1
	})], [res({
		T: 1,
		sanity: -1
	})], [res({ sanity: -2 })]), ap("B", "Read the stones and give nothing", "INT", "forensics", 0, [res({ F: 2 })], [res({ F: 1 })], [{
		op: "site",
		steps: 1
	}])),
	card("eu1", "The Bone Wall Rearranges", "unfavorable", "europe", "Six million Parisians lie in tidy rows. One row has moved.", ap("A", "Read the pattern", "INT", "forensics", 0, [res({ F: 2 })], [res({
		F: 1,
		hours: -1
	})], [res({ sanity: -2 }), {
		op: "site",
		steps: 1
	}]), ap("B", "Find another way out", "PER", "navigation", 0, [res({
		C: 1,
		F: 1
	})], [res({ C: 1 })], [res({ sanity: -2 })])),
	card("eu2", "The Diodati Manuscript", "favorable", "europe", "A summer of ghost stories never ended. One guest is still writing.", ap("A", "Read the unpublished chapter", "LOR", "ancient", 0, [res({
		A: 2,
		xp: 1
	}), { op: "commission" }], [res({ A: 1 })], [res({ sanity: -2 })]), ap("B", "Charm the housekeeper", "CHA", "etiquette", 0, [res({
		A: 1,
		T: 1
	})], [res({ T: 1 })], [res({ sanity: -1 })])),
	card("eu3", "The Ferryman's Second Coin", "unfavorable", "europe", "Passage is one coin. He does not say what the second coin is coined from.", ap("A", "Pay and hold your nerve", "WIL", void 0, 0, [res({
		F: 1,
		R: 1
	})], [res({
		R: 1,
		health: -1
	})], [res({
		health: -2,
		sanity: -1
	})], { s: 1 }), ap("B", "Row yourself", "STR", "navigation", 2, [res({
		C: 1,
		R: 1
	})], [res({ health: -1 })], [res({ health: -2 })])),
	card("as1", "Footprints Above the Snowline", "unfavorable", "asia", "Bare footprints walk beside your boots, a little ahead, and a little too long.", ap("A", "Follow them", "PER", "survival", 2, [{ op: "relic" }, res({ C: 1 })], [res({
		C: 1,
		health: -2
	})], [res({
		health: -2,
		sanity: -2
	})]), ap("B", "Turn back while you can", null, void 0, 0, [res({
		sanity: -1,
		hours: -1
	})], [], [])),
	card("as2", "The Surveyor's Error", "favorable", "asia", "Mr. Dutt's sums are not wrong. He has checked. The stars are.", ap("A", "Check the figures", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [{
		op: "standing",
		n: -1
	}]), ap("B", "Trust him", "CHA", void 0, 0, [res({
		C: 1,
		T: 1
	}), {
		op: "standing",
		n: 1
	}], [res({ C: 1 })], [res({ sanity: -1 })])),
	card("as3", "The Hong Ledger", "unfavorable", "asia", "Every chest that leaves this wharf arrives heavier in Limehouse.", ap("A", "Trace the shipments", "INT", "investigation", 0, [res({
		T: 1,
		F: 1
	})], [res({ F: 1 })], [res({
		sanity: -1,
		s: -2
	})]), ap("B", "Bribe the clerk", null, void 0, 0, [res({ F: 1 })], [], [res({ s: -3 })], { s: 3 })),
	card("af1", "The Shaft Aimed at Nothing", "unfavorable", "africa", "One shaft in the King's Chamber points at a star no chart admits.", ap("A", "Measure the angle", "INT", "navigation", 0, [res({
		A: 1,
		C: 1
	})], [res({
		A: 1,
		health: -1
	})], [res({ sanity: -2 }), {
		op: "clock",
		n: 1
	}]), ap("B", "Read the older graffiti", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1 })], [res({ sanity: -1 })])),
	card("af2", "A Hole in the Southern Plate", "favorable", "africa", "It was on the plate last month. Now there is a hole the size of a prayer.", ap("A", "Compare the plates", "INT", "investigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 }), {
		op: "clock",
		n: 1
	}]), ap("B", "Take the sighting yourself", "PER", "navigation", 0, [res({
		C: 2,
		xp: 1
	})], [res({ C: 1 })], [res({ sanity: -2 })])),
	card("na1", "The Old Brewery", "hostile", "north_america", "A thousand souls in a building meant for barrels. One of them does not blink.", ap("A", "Ask among the families", "CHA", "streetwise", 0, [res({ T: 2 }), {
		op: "standing",
		n: 1
	}], [res({
		T: 1,
		health: -1
	})], [res({
		s: -2,
		health: -1
	})]), ap("B", "Search the cellars", "PER", "stealth", 2, [res({
		F: 1,
		T: 1
	})], [res({ T: 1 })], [res({ health: -2 })])),
	card("na2", "The Witch-Bottle", "favorable", "north_america", "Buried against a curse a century and a half ago. It is still working.", ap("A", "Take it with you", "WIL", "occult", 0, [res({ A: 1 }), { op: "relic" }], [res({ A: 1 })], [res({
		health: -1,
		taint: 1
	})]), ap("B", "Leave it and learn", "LOR", void 0, 0, [res({ A: 2 })], [res({ A: 1 })], [res({ sanity: -1 })])),
	card("na3", "Yellow Jack Wagons", "unfavorable", "north_america", "The carts still roll at night. They are not empty, and the fever is not finished.", ap("A", "Tend the sick", "INT", "medicine", 0, [res({ F: 2 })], [res({
		F: 1,
		health: -1
	})], [res({ health: -3 })]), ap("B", "Follow the carts", "PER", "stealth", 2, [res({
		F: 1,
		R: 1
	})], [res({ F: 1 })], [res({ health: -2 })])),
	card("sa1", "The Ship That Rounds Forever", "hostile", "south_america", "She has been rounding the Horn since your grandfather's time. Her captain hails you by name.", ap("A", "Answer the hail", "CHA", void 0, 2, [res({ C: 2 }), { op: "relic" }], [res({
		C: 1,
		sanity: -2
	})], [res({
		health: -2,
		sanity: -2
	})]), ap("B", "Outrun her", "INT", "navigation", 0, [res({ C: 2 })], [res({
		C: 1,
		health: -1
	})], [res({ health: -2 })])),
	card("sa2", "Black Water, Wrong Trees", "unfavorable", "south_america", "The current turned at noon. The reflections are of trees that are not on the bank.", ap("A", "Steer through", "STR", "navigation", 2, [res({
		C: 1,
		R: 2
	})], [res({
		R: 1,
		health: -1
	})], [res({ health: -2 })]), ap("B", "Wait it out", "WIL", "survival", 0, [res({ R: 2 })], [res({ R: 1 })], [res({ sanity: -2 })])),
	card("oc1", "The Silent System", "unfavorable", "oceania", "They are forbidden to speak, so they have learned to listen to something else.", ap("A", "Listen with them", "WIL", "mesmerism", 0, [res({ T: 2 }), { op: "contact" }], [res({
		T: 1,
		sanity: -1
	})], [res({ sanity: -2 })]), ap("B", "Read the punishment books", "INT", "investigation", 0, [res({
		T: 1,
		F: 1
	})], [res({ T: 1 })], [res({ sanity: -1 })])),
	card("oc2", "The Basalt Crowns", "hostile", "oceania", "No one remembers who stacked these stones. The stones remember who comes to look.", ap("A", "Read the alignment", "LOR", "ancient", 2, [res({ A: 2 })], [res({
		A: 1,
		sanity: -2
	})], [res({ sanity: -3 }), {
		op: "site",
		steps: 1
	}]), ap("B", "Withdraw before the tide", "PER", "navigation", 0, [res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])),
	card("po1", "The Note in the Cairn", "favorable", "polar", "All well, the form begins. The margin, in another hand, disagrees.", ap("A", "Read the margins", "INT", "investigation", 0, [res({ C: 2 }), { op: "relic" }], [res({
		C: 1,
		health: -1
	})], [res({
		health: -2,
		sanity: -1
	})]), ap("B", "Follow the sledge tracks", "PER", "survival", 2, [res({
		C: 2,
		R: 1
	})], [res({
		C: 1,
		health: -1
	})], [res({ health: -2 })])),
	card("po2", "The Wall That Breathes", "unfavorable", "polar", "Captain Ross named it a barrier. He did not say what it was keeping in.", ap("A", "Listen", "WIL", void 0, 3, [res({
		C: 1,
		A: 2,
		vp: 1
	})], [res({
		C: 1,
		sanity: -2
	})], [res({ sanity: -3 }), {
		op: "terror",
		n: 1
	}]), ap("B", "Chart its length and leave", "INT", "navigation", 2, [res({ C: 2 })], [res({
		C: 1,
		health: -1
	})], [res({
		health: -2,
		sanity: -1
	})])),
	card("st1", "A Kindness with a Hook", "friendly", "street", "Someone holds a door. They will want remembering.", ap("A", "Thank them properly", "CHA", "etiquette", 0, [res({ T: 1 }), { op: "contact" }], [res({
		T: 1,
		s: -1
	})], [res({ sanity: -1 })]), ap("B", "Keep walking", "WIL", void 0, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })])),
	card("st2", "Hands Out of the Fog", "hostile", "street", "They want your purse, or your name. They have not decided.", ap("A", "Stand them off", "STR", "intimidation", 0, [res({ xp: 1 }), {
		op: "standing",
		n: 1
	}], [res({
		health: -1,
		T: 1
	})], [res({ health: -2 }), {
		op: "infamy",
		n: 1
	}]), ap("B", "Vanish", "PER", "stealth", 0, [res({ xp: 1 })], [res({ s: -1 })], [res({
		health: -1,
		s: -2
	})])),
	card("st3", "A Map Drawn on a Cuff", "favorable", "street", "The cuff is not yours. The street it shows is.", ap("A", "Copy it", "INT", "investigation", 0, [res({
		C: 1,
		T: 1
	})], [res({ C: 1 })], []), ap("B", "Ask who wore it", "LOR", void 0, 0, [res({ A: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
	card("st4", "The Street Repeats", "unfavorable", "street", "You have passed this lamp twice. It is burning lower each time.", ap("A", "Break the loop by will", "WIL", void 0, 0, [res({ xp: 1 })], [res({ sanity: -1 }), {
		op: "site",
		steps: 1
	}], [res({ sanity: -2 }), {
		op: "site",
		steps: 1
	}]), ap("B", "Mark the walls", "INT", "investigation", 0, [res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 }), {
		op: "clock",
		n: 1
	}])),
	...PLACE_CARDS
];
function stage(title, prose, sites, hours, vp, a, b, spend, parts) {
	return {
		title,
		prose,
		sites,
		hours,
		vp,
		approaches: [a, b],
		spend,
		parts
	};
}
var IMPERATIVES = [
	{
		id: "H1",
		kind: "heart",
		name: "The Drowned King",
		epithet: "Something beneath the Thames has learned to smile.",
		antagonist: "prophet",
		calamity: "The river stands up in its bed. Terror rises, and a foreshore site worsens.",
		stages: [
			stage("The Spark", "Mudlarks are pulling up coins stamped with a crown no mint admits. Start on the foreshore.", ["L-DL3"], 2, 2, ap("A", "Read the tide-line", "PER", "survival", 0, [res({ C: 1 })], [res({ R: 1 })], [res({ health: -1 })]), ap("B", "Ask the river politely", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])),
			{
				title: "The Deepening",
				prose: "Two works, in either order: the Docks' manifests, and a rite at Christ Church.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "docks",
					label: "The manifests",
					prose: "A column in the dock ledger is written in tide-marks.",
					sites: ["L-DL1"],
					hours: 2,
					approaches: [ap("A", "Copy the false column", "INT", "navigation", 0, [res({ C: 1 })], [res({ s: -1 })], [res({ sanity: -1 })]), ap("B", "Pay a clerk to forget you", null, void 0, 0, [res({ C: 1 })], [], [], { s: 2 })]
				}, {
					id: "church",
					label: "The bells",
					prose: "Christ Church will hold a note it was not built to hold.",
					sites: ["L-WC3"],
					hours: 2,
					spend: { R: 1 },
					approaches: [ap("A", "Ring against the water", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask the parish", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ s: -1 })], [res({ sanity: -1 })])]
				}]
			},
			stage("The Turning", "Bind the King, or give the river back its name. The foreshore will do. The Drowned Stair is truer.", ["L-DL3", "L-DLH"], 2, 4, ap("A", "Give the name back", "WIL", "occult", 2, [res({ sanity: 2 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Bind it, and keep a piece", "LOR", "ancient", 2, [{ op: "relic" }, res({ taint: 1 })], [res({
				taint: 1,
				A: 1
			})], [res({
				sanity: -2,
				taint: 1
			})])),
			stage("The Reckoning", "At St Paul's the whisper can be turned upward. It will cost reagents and a piece of the forbidden.", ["L-TC2"], 3, 6, ap("A", "Turn the whisper", "WIL", "occult", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Force the rite with charts", "INT", "navigation", 3, [res({
				C: 1,
				xp: 1
			})], [res({ sanity: -2 })], [res({ sanity: -3 })]), {
				R: 2,
				A: 1
			})
		]
	},
	{
		id: "H2",
		kind: "heart",
		name: "The Grey Gentleman",
		epithet: "He is on every list. No one remembers inviting him.",
		antagonist: "gentleman",
		calamity: "A Mayfair room forgets its living. Terror rises.",
		stages: [
			stage("The Spark", "The Salon has set a fourteenth place. Count the chairs.", ["L-MB1"], 2, 2, ap("A", "Take the place", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })]), ap("B", "Watch the door", "PER", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [{
				op: "infamy",
				n: 1
			}])),
			{
				title: "The Deepening",
				prose: "The Club's books, and a case in the Museum that should be empty.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "club",
					label: "The members' book",
					prose: "His name is in the book in an ink still wet from 1794.",
					sites: ["L-MB2"],
					hours: 2,
					approaches: [ap("A", "Cross it out properly", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ s: -1 })], [{
						op: "infamy",
						n: 1
					}]), ap("B", "Copy the hand", "INT", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])]
				}, {
					id: "museum",
					label: "The empty case",
					prose: "The label remains. The gentleman does not need the artifact anymore.",
					sites: ["L-TC4"],
					hours: 2,
					approaches: [ap("A", "Read the label aloud", "LOR", "ancient", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask the porter who moved it", "CHA", "streetwise", 0, [res({ T: 1 })], [], [res({ s: -1 })])]
				}]
			},
			stage("The Turning", "Unmask him in society, or buy his absence. The Sealed Library knows the older name.", ["L-MB1", "L-MBH"], 2, 4, ap("A", "Unmask him in front of the room", "CHA", "etiquette", 2, [{
				op: "standing",
				n: 1
			}, res({ T: 1 })], [res({ sanity: -1 })], [{
				op: "infamy",
				n: 1
			}]), ap("B", "Pay him to leave this Act", null, void 0, 0, [res({ taint: 1 })], [], [], { s: 4 })),
			stage("The Reckoning", "He must be dismissed from the Salon with a will stronger than fashion.", ["L-MB1"], 3, 6, ap("A", "Dismiss him", "WIL", "mesmerism", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Bind the invitation", "LOR", "occult", 3, [res({
				A: 1,
				xp: 1
			})], [res({
				sanity: -2,
				taint: 1
			})], [res({ sanity: -3 })]), { A: 1 })
		]
	},
	{
		id: "H3",
		kind: "heart",
		name: "The Lamplighter Who Descends",
		epithet: "The lamps are going out from the bottom of the street upward.",
		antagonist: "lamplighter",
		calamity: "A whole street forgets it had light. Terror rises.",
		stages: [
			stage("The Spark", "London Stone hums in a key used for snuffing wicks.", ["L-TC3"], 2, 2, ap("A", "Listen to the ley", "LOR", "occult", 0, [res({
				A: 1,
				C: 1
			})], [res({
				A: 1,
				sanity: -1
			})], [res({ sanity: -2 })]), ap("B", "Follow a lamp that is wrong", "PER", "stealth", 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ health: -1 })])),
			{
				title: "The Deepening",
				prose: "A pew at Paul's, and a look at what the Bank keeps under the floor.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "paul",
					label: "The gallery",
					prose: "The whisper in the dome is a street-name being erased.",
					sites: ["L-TC2"],
					hours: 2,
					approaches: [ap("A", "Walk until you hear it", "WIL", void 0, 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask a verger", "CHA", "etiquette", 0, [res({ T: 1 })], [], [res({ s: -1 })])]
				}, {
					id: "bank",
					label: "Threadneedle",
					prose: "The vault's lamps are lit from underneath.",
					sites: ["L-TC1"],
					hours: 2,
					approaches: [ap("A", "Audit the dark", "INT", "investigation", 0, [res({
						F: 1,
						s: 2
					})], [res({ F: 1 })], [res({ sanity: -1 })]), ap("B", "Bribe a watchman", null, void 0, 0, [res({ C: 1 })], [], [], { s: 2 })]
				}]
			},
			stage("The Turning", "Descend with him, or nail the last lamp open. The Vault is the truer stair.", ["L-TC3", "L-TCH"], 2, 4, ap("A", "Keep one lamp", "WIL", "occult", 2, [res({ sanity: 1 }), {
				op: "standing",
				n: 1
			}], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Go down and take his book", "PER", "stealth", 2, [res({
				A: 2,
				taint: 1
			})], [res({
				A: 1,
				taint: 1
			})], [res({ health: -2 })])),
			stage("The Reckoning", "At the Stone, put the light back in the street. It does not want to go.", ["L-TC3"], 3, 6, ap("A", "Speak the street-names back", "WIL", "occult", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Chart the dark and burn it", "INT", "navigation", 3, [res({
				C: 1,
				xp: 1
			})], [res({ sanity: -2 })], [res({
				sanity: -2,
				health: -1
			})]), {
				R: 1,
				A: 1
			})
		]
	},
	{
		id: "G1",
		kind: "global",
		name: "The Black Star",
		epithet: "A star not on any chart. Ships are already steering by it.",
		antagonist: "hierophant",
		calamity: "A night too bright. Clocks and nerves both slip. Terror rises.",
		stages: [
			stage("The Spark", "Greenwich has a plate with a puncture in it.", ["L-DL4"], 2, 2, ap("A", "Take the sighting", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Ask what the assistants will not", "CHA", void 0, 0, [res({
				T: 1,
				C: 1
			})], [res({ T: 1 })], [res({ sanity: -1 })])),
			{
				title: "The Deepening",
				prose: "The shaft at Giza and the southern plate at the Cape must both be wrong in the same direction.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "giza",
					label: "Giza",
					prose: "One shaft was cut for a star. The star has moved closer.",
					sites: ["F1"],
					hours: 2,
					approaches: [ap("A", "Measure it", "INT", "navigation", 0, [res({
						C: 1,
						A: 1
					})], [res({ A: 1 })], [res({ sanity: -1 })]), ap("B", "Read the graffiti", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1 })], [res({ health: -1 })])]
				}, {
					id: "cape",
					label: "The Cape",
					prose: "The hole in the plate is larger than it was last month.",
					sites: ["F5"],
					hours: 2,
					approaches: [ap("A", "Re-shoot the star", "PER", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Interview the assistant", "CHA", "etiquette", 0, [res({
						T: 1,
						C: 1
					})], [res({ C: 1 })], [res({ sanity: -1 })])]
				}]
			},
			stage("The Turning", "Publish, or hide the star. Canton knows. So does the Museum.", ["A6", "L-TC4"], 2, 4, ap("A", "Publish and warn the charts", "INT", "investigation", 2, [{
				op: "standing",
				n: 1
			}, res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Hide it, and be paid in kind", "CHA", "deception", 2, [res({
				s: 4,
				taint: 1,
				A: 1
			})], [res({ taint: 1 })], [res({
				taint: 1,
				sanity: -1
			})])),
			stage("The Reckoning", "Correct the sky from Greenwich, or from the basalt city that already knew.", ["L-DL4", "O3"], 3, 6, ap("A", "Force the correction", "INT", "navigation", 3, [res({
				xp: 2,
				C: 1
			})], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Unwrite the star", "WIL", "occult", 3, [res({
				A: 1,
				xp: 1
			})], [res({
				sanity: -2,
				taint: 1
			})], [res({ sanity: -3 })]), {
				C: 2,
				A: 1
			})
		]
	},
	{
		id: "G2",
		kind: "global",
		name: "Franklin's Silence",
		epithet: "The ice has a crew. They are still waiting for the order to fall back.",
		antagonist: "erebus",
		calamity: "A cold that does not respect latitude. Terror rises.",
		stages: [
			stage("The Spark", "The Admiralty's board at the Docks still moves a pin for Erebus.", ["L-DL1"], 2, 2, ap("A", "Read the board", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Ask an old hand", "CHA", "etiquette", 0, [res({
				T: 1,
				C: 1
			})], [res({ T: 1 })], [res({ s: -1 })])),
			{
				title: "The Deepening",
				prose: "Greyfriars still has their names. Whitby still has their ships.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "edin",
					label: "Greyfriars",
					prose: "Some of the expedition came home only as far as a mortsafe.",
					sites: ["E1"],
					hours: 2,
					approaches: [ap("A", "Open the record", "INT", "forensics", 0, [res({
						F: 1,
						R: 1
					})], [res({ F: 1 })], [res({ health: -1 })]), ap("B", "Speak the burial", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])]
				}, {
					id: "whitby",
					label: "Whitby",
					prose: "The abbey stair remembers every whaler who did not come down.",
					sites: ["E2"],
					hours: 2,
					approaches: [ap("A", "Climb", "LOR", "ancient", 0, [res({ A: 1 }), { op: "relic" }], [res({ A: 1 })], [res({ health: -2 })]), ap("B", "Ask the widows", "CHA", "etiquette", 0, [res({ T: 2 })], [res({ T: 1 })], [res({ sanity: -1 })])]
				}]
			},
			stage("The Turning", "On King William Island the cairn tells two stories. Bring the log home, or bury them properly.", ["P1"], 2, 4, ap("A", "Bring the log home", "INT", "investigation", 2, [{ op: "relic" }, res({ C: 1 })], [res({
				C: 1,
				health: -1
			})], [res({ health: -2 })]), ap("B", "Bury them and leave the tin", "WIL", "survival", 2, [res({ sanity: 2 })], [res({ health: -1 })], [res({
				health: -2,
				sanity: -1
			})])),
			stage("The Reckoning", "The ice barrier, or the island if the barrier will not have you. Give the order they are waiting for.", ["P2", "P1"], 3, 6, ap("A", "Give the order", "WIL", "survival", 3, [res({ xp: 2 })], [res({
				sanity: -2,
				health: -1
			})], [res({
				health: -2,
				sanity: -2
			})]), ap("B", "Chart a way out for the living", "INT", "navigation", 3, [res({
				C: 2,
				xp: 1
			})], [res({ sanity: -2 })], [res({ sanity: -3 })]), { C: 1 })
		]
	},
	{
		id: "G3",
		kind: "global",
		name: "The Wasting Sickness",
		epithet: "It is not cholera. The certificates are lying in a familiar hand.",
		antagonist: "doctor",
		calamity: "A ward goes quiet for the wrong reason. Terror rises.",
		stages: [
			stage("The Spark", "The London Hospital has a ward that recovers and then does not.", ["L-WC2"], 2, 2, ap("A", "Examine the ward", "INT", "medicine", 0, [res({ F: 2 })], [res({ F: 1 })], [res({ health: -1 })]), ap("B", "Ask the nurses what they will not chart", "CHA", "etiquette", 0, [res({ T: 2 })], [res({ T: 1 })], [res({ sanity: -1 })])),
			{
				title: "The Deepening",
				prose: "A sample from New Orleans, and the trance-notes at the Salpêtrière.",
				sites: [],
				hours: 2,
				vp: 3,
				approaches: [],
				parts: [{
					id: "orleans",
					label: "New Orleans",
					prose: "The carts know the route better than the drivers.",
					sites: ["N3"],
					hours: 2,
					spend: { R: 1 },
					approaches: [ap("A", "Take a sample", "INT", "medicine", 0, [res({ F: 2 })], [res({
						F: 1,
						health: -1
					})], [res({ health: -2 })]), ap("B", "Follow a cart", "PER", "stealth", 2, [res({
						F: 1,
						T: 1
					})], [res({ T: 1 })], [res({ health: -2 })])]
				}, {
					id: "paris",
					label: "La Salpêtrière",
					prose: "The subject speaks your diagnosis in your voice.",
					sites: ["E4"],
					hours: 2,
					approaches: [ap("A", "Ask the subject", "WIL", "mesmerism", 0, [res({
						A: 1,
						T: 1
					})], [res({
						T: 1,
						sanity: -1
					})], [res({ sanity: -2 })]), ap("B", "Read the physicians' notes", "INT", "investigation", 0, [res({
						F: 1,
						A: 1
					})], [res({ F: 1 })], [res({ sanity: -1 })])]
				}]
			},
			stage("The Turning", "Publish the cure, or sell it to the man who signs the certificates.", ["L-WC2"], 2, 4, ap("A", "Publish", "INT", "medicine", 2, [{
				op: "standing",
				n: 1
			}, res({ F: 1 })], [res({ sanity: -1 })], [res({ health: -1 })]), ap("B", "Sell it", null, void 0, 0, [res({
				s: 6,
				taint: 1
			})], [], [])),
			stage("The Reckoning", "End it in the ward, at Bethlem or the London Hospital, before the cure becomes the disease.", ["L-SB4", "L-WC2"], 3, 6, ap("A", "Burn the right charts", "INT", "medicine", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({
				sanity: -3,
				health: -1
			})]), ap("B", "Speak the patients out of it", "WIL", "mesmerism", 3, [res({
				xp: 1,
				T: 1
			})], [res({ sanity: -2 })], [res({ sanity: -3 })]), { F: 2 })
		]
	}
];
function graft(impId, stageIndex, id, label, stat, skill, partId) {
	const stage = IMPERATIVES.find((i) => i.id === impId)?.stages[stageIndex];
	const list = partId ? stage?.parts?.find((p) => p.id === partId)?.approaches : stage?.approaches;
	const base = list?.[0];
	if (!stage || !list || !base || list.some((a) => a.label === label || a.test?.stat === stat && a.test?.skill === skill)) return;
	list.push(ap(id, label, stat, skill, base.test?.diff ?? 0, [...base.full], [...base.complicated], [...base.failure], base.cost));
}
graft("H1", 0, "C", "Wade out at low tide", "STR", "survival");
graft("H2", 3, "C", "Read the old tongue", "LOR", "ancient");
graft("H3", 1, "C", "Force the old door", "STR", "survival", "paul");
graft("H3", 1, "C", "Force the old door", "STR", "survival", "bank");
graft("G1", 1, "C", "Old star tables", "LOR", "ancient", "giza");
graft("G1", 1, "C", "Old star tables", "LOR", "ancient", "cape");
graft("G2", 1, "C", "Dig out of the ice", "STR", "survival", "edin");
graft("G2", 1, "C", "Dig out of the ice", "STR", "survival", "whitby");
graft("G3", 0, "C", "Read the bones", "PER", "investigation");
var PRESSURES = [
	{
		id: "P1",
		name: "Riot at the Brink",
		text: "The district is one hour from tearing. Spend that hour there and the Terror steps back.",
		deadline: 3,
		reward: "3 VP. The mood lifts. Terror steps back.",
		ignored: "The mood collapses. +1 Terror."
	},
	{
		id: "P3",
		name: "A Rare Opportunity",
		text: "A relic can be bought off a gangplank before the tide. Pay 4s.",
		deadline: 2,
		reward: "A relic and 2 VP.",
		ignored: "It sails. No other penalty."
	},
	{
		id: "P6",
		name: "The Ground Gives Way",
		text: "Ward or cleanse this site before the street forgets it.",
		deadline: 3,
		reward: "3 VP.",
		ignored: "The site worsens twice."
	},
	{
		id: "P8",
		name: "A Strange Phenomenon",
		text: "Investigate here. A full success and 1 Arcane evidence will do.",
		deadline: 3,
		reward: "3 VP and a Seal on a doom you choose in the log.",
		ignored: "Two sites in the area worsen."
	},
	{
		id: "P12",
		name: "The Fog Hunts Tonight",
		text: "A Fog-Wraith has been set on this site. Banish it.",
		deadline: 2,
		reward: "4 VP and a pouch of Chalk & Salt.",
		ignored: "+1 Terror, and the wraith remains."
	},
	{
		id: "P2",
		name: "Someone You Care About",
		text: "Your companion is somewhere they should not be. Strength or stealth, challenging.",
		deadline: 2,
		reward: "3 VP. Bond rises if they are yours.",
		ignored: "The companion is lost. Bond 2+ feeds the Terror."
	}
];
var COMMISSIONS = [
	{
		id: "C1",
		name: "Observations of the Southern Sky",
		patron: "The Royal Society",
		text: "Land at Cape Town. Spend 2 Chart and 1 Arcane.",
		deliver: ["L-DL4"],
		vp: 7,
		perk: "Fellow of the Society: +1 income."
	},
	{
		id: "C3",
		name: "Find Them",
		patron: "Lady Franklin",
		text: "Land on King William Island. Spend 1 Chart.",
		deliver: ["L-DL1"],
		vp: 9,
		perk: "Polar expeditions cost 1 fewer Hour."
	},
	{
		id: "C4",
		name: "Unofficial Assistance",
		patron: "Scotland Yard",
		text: "Banish 2 horrors in London.",
		deliver: ["L-TC2", "L-TC1"],
		vp: 6,
		perk: "+1 on tests against human horrors."
	},
	{
		id: "C6",
		name: "Reconsecration",
		patron: "The Ecclesiastical Commission",
		text: "Great-Cleanse a Sacred site. Spend 1 Arcane.",
		deliver: ["L-TC2"],
		vp: 7,
		perk: "Sacred rites ask 1 fewer Reagent."
	},
	{
		id: "C7",
		name: "Survey of Risks",
		patron: "Lloyd's of London",
		text: "Land at steam ports in 4 different regions.",
		deliver: ["L-DL1"],
		vp: 8,
		perk: "Steamship fares −1s."
	},
	{
		id: "C8",
		name: "Voices of the Dead",
		patron: "The Lantern Society",
		text: "Gain Testimony at two different Necropolis sites.",
		deliver: ["L-SB2"],
		vp: 6,
		perk: "Necropolis visits yield +1 Testimony when you investigate."
	},
	{
		id: "C9",
		name: "Charts of the Unknown",
		patron: "The Admiralty",
		text: "Spend 3 Chart gathered from at least two regions.",
		deliver: ["L-MB2"],
		vp: 7,
		perk: "+1 Navigation."
	},
	{
		id: "C12",
		name: "Whispers of Two Cities",
		patron: "A salon that does not give its name",
		text: "Gain Testimony at Society sites in two different cities.",
		deliver: ["L-MB1"],
		vp: 6,
		perk: "+1 Standing in Mayfair, and +1 on Society tests."
	}
];
var IMP_BY_ID = Object.fromEntries(IMPERATIVES.map((i) => [i.id, i]));
var CARD_BY_ID = Object.fromEntries(ENCOUNTERS.map((c) => [c.id, c]));
var PLACED = {
	wc1: {
		site: "L-WC1",
		elsewhere: "A child who will not blink is spoken of in the Rookery. You are not in that doorway."
	},
	wc2: {
		site: "L-WC1",
		elsewhere: "A mudlark's button is being offered in the Rookery. You are not the one being offered it."
	},
	wc4: {
		site: "L-WC1",
		elsewhere: "A doss-house door in the Rookery is standing open. You are not in that doorway."
	},
	wc5: {
		site: "L-WC1",
		elsewhere: "A girl in the Rookery is selling a name. You are not the one she is speaking to."
	},
	wc3: {
		site: "L-WC2",
		elsewhere: "The London Hospital has a body with a black star. You are not in the dead-house."
	},
	mb1: {
		site: "L-MB2",
		elsewhere: "The Carlton has an invitation with no host. You are not in the club."
	},
	mb2: {
		site: "L-MB1",
		elsewhere: "You are not in the salon. Word still reaches you: every fan in that room turned, though the wrists did not."
	},
	mb3: {
		site: "L-MB3",
		elsewhere: "A Harley Street man sends word of a cure and a silence. You are not in his consulting room."
	},
	dl1: {
		site: "L-DL1",
		elsewhere: "The harbour master's manifest is quoted at you second-hand. The hold is still listed as choir. You are not on his dock."
	},
	dl2: {
		site: "L-DL2",
		elsewhere: "Smoke from the Limehouse den finds you in the street. It writes a childhood word. You are not inside the pipe-room."
	},
	dl3: {
		site: "L-DL3",
		elsewhere: "The river sends word of a shoe that is yours. You are not on the foreshore, and both of yours are still on your feet."
	},
	tc1: {
		site: "L-TC1",
		elsewhere: "A clerk at the Bank adds a column to your accounts. The desk is in Threadneedle Street, not here."
	},
	tc2: {
		site: "L-TC2",
		elsewhere: "St Paul's repeats your question in a voice one day older. You hear it from the street, not under the dome."
	},
	tc3: {
		site: "L-TC1",
		elsewhere: "The Bank has begun paperwork on collateral you did not offer. You are not at the counter."
	},
	sb1: {
		site: "L-SB2",
		elsewhere: "The music hall has a wet script with your name. The pages are brought to you. You are not on that stage."
	},
	sb2: {
		site: "L-SB4",
		elsewhere: "A patient in Bethlem has written your initials. The note is copied out to you. You are not in the ward."
	},
	sb3: {
		site: "L-SB3",
		elsewhere: "Cross Bones offers a trade of names. The offer is carried to you. You are not among the outcast dead."
	},
	eu1: {
		site: "E3",
		elsewhere: "The Paris catacombs have moved a row. You are not under that city."
	},
	eu2: {
		site: "E5",
		elsewhere: "The Villa Diodati is still writing. You are not on that lake."
	},
	eu3: {
		site: "E10",
		elsewhere: "A ferryman at Pera is asking a second coin. You are not at his boat."
	},
	as1: {
		site: "A1",
		elsewhere: "Footprints above Nineveh are spoken of. You are not on that trench."
	},
	as2: {
		site: "A4",
		elsewhere: "Calcutta's survey has an error it will not own. You are not in the office."
	},
	as3: {
		site: "A6",
		elsewhere: "A Canton ledger is heavier than the chests. You are not on that wharf."
	},
	af1: {
		site: "F1",
		elsewhere: "A shaft at Giza is aimed at nothing you chart. You are not on the plateau."
	},
	af2: {
		site: "F5",
		elsewhere: "The Cape plate has a hole in it. You are not at that observatory."
	},
	na1: {
		site: "N1",
		elsewhere: "The Old Brewery has a soul who does not blink. You are not on that stair."
	},
	na2: {
		site: "N2",
		elsewhere: "A witch-bottle at Gallows Hill is still working. You are not on that hill."
	},
	na3: {
		site: "N3",
		elsewhere: "Yellow jack wagons are moving in New Orleans. You are not among the tombs."
	},
	sa1: {
		site: "S4",
		elsewhere: "A ship off the Horn hails someone by name. You are not on that water."
	},
	sa2: {
		site: "S1",
		elsewhere: "Rio's water is showing the wrong trees. You are not in that channel."
	},
	oc1: {
		site: "O1",
		elsewhere: "At the Rocks someone forbidden to speak has learned to listen. You are not in that lane."
	},
	oc2: {
		site: "O3",
		elsewhere: "The basalt crowns at Nan Madol have shifted. You are not among them."
	},
	po1: {
		site: "P1",
		elsewhere: "A cairn on King William Island has a margin that disagrees. You are not there."
	},
	po2: {
		site: "P2",
		elsewhere: "The Ross Ice Barrier breathed. You are not on the ice."
	}
};
for (const card of ENCOUNTERS) {
	const place = PLACED[card.id];
	if (!place) continue;
	card.site = place.site;
	card.elsewhere = place.elsewhere;
}
Object.fromEntries(PRESSURES.map((p) => [p.id, p]));
var COMMISSION_BY_ID = Object.fromEntries(COMMISSIONS.map((c) => [c.id, c]));
function personal(title, hook, home, far, stat, skill, alt, altSkill) {
	return {
		title,
		stages: [
			{
				title: "A Thread Tugs",
				prose: hook,
				sites: [home],
				hours: 2,
				vp: 2,
				approaches: [ap("A", "Follow it directly", stat, skill, 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })]), ap("B", "Ask someone who owes you", alt, altSkill, 0, [res({ T: 1 })], [res({ s: -1 })], [res({
					s: -1,
					sanity: -1
				})])]
			},
			{
				title: "The Farther Room",
				prose: "The thread leaves London, or leaves the street you trusted. It will not be finished by letter.",
				sites: [far],
				hours: 2,
				spend: { T: 1 },
				vp: 3,
				approaches: [ap("A", "Spend the testimony and look", stat, skill, 2, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Buy the rest of the truth", alt, altSkill, 0, [res({ F: 1 })], [res({ s: -2 })], [res({ s: -2 })], { s: 2 })]
			},
			{
				title: "The Turning",
				prose: "There is a clean choice and a useful one. They are not the same choice.",
				sites: [home, far],
				hours: 2,
				vp: 4,
				approaches: [ap("A", "Refuse the bargain", null, void 0, 0, [res({ sanity: 2 }), {
					op: "journal",
					text: "I refused. The fog did not congratulate me."
				}], [], []), ap("B", "Take what is offered", null, void 0, 0, [res({
					s: 6,
					taint: 1
				}), {
					op: "journal",
					text: "I took it. I will say I had no choice. I did."
				}], [], [])]
			},
			{
				title: "What You Owe the Dark",
				prose: "The last door. It knows your name already.",
				sites: [far],
				hours: 3,
				spend: { A: 1 },
				vp: 6,
				approaches: [ap("A", "Finish it properly", stat, skill, 3, [res({ xp: 2 }), { op: "relic" }], [res({
					sanity: -2,
					xp: 1
				})], [res({ sanity: -3 })]), ap("B", "Finish it cruelly", alt, altSkill, 2, [res({ vp: 1 }), {
					op: "standing",
					n: 1
				}], [res({ taint: 1 })], [res({
					sanity: -2,
					taint: 1
				})])]
			}
		]
	};
}
function P$1(id, name, role, star, sample, blurb, start, income, purse, stats, skills, passives, rite, voice, weakness, strength, thread) {
	const [STR, CHA, LOR, PER, INT, WIL] = stats;
	return {
		id,
		name,
		role,
		star,
		sample,
		blurb,
		start,
		income,
		purse,
		stats: {
			STR,
			CHA,
			LOR,
			PER,
			INT,
			WIL
		},
		skills,
		passives,
		rite,
		voice,
		weakness,
		strength,
		personal: thread
	};
}
var pas = (id, name, text) => ({
	id,
	name,
	text
});
var rite = (id, name, text) => ({
	id,
	name,
	text
});
var PROFESSIONS = [
	P$1("scholar", "Arcane Scholar", "Scholar", true, "Dr. Adelina Crowe", "Ink, Latin, and a grimoire that smokes when the weather is wrong.", "L-TC4", 2, 5, [
		4,
		4,
		8,
		5,
		7,
		6
	], {
		ancient: 3,
		occult: 2
	}, [pas("ancient_clue", "Marginalia", "A full success on Ancient Languages also yields 1 Arcane evidence."), pas("lore_ruin", "Dust of Empires", "+1 Lore at ruins.")], rite("ash", "Ash Circle", "Once an Act: ward this site and gain 1 Arcane. At Terror 10+, take 1 Taint."), "Academic, with Latin that frays as the mind does.", {
		id: "w_ritual_taint",
		text: "When a ritual fails, take 1 Taint."
	}, {
		id: "s_occult_A",
		text: "The first full Occult success each day yields 1 Arcane evidence."
	}, personal("The Unwritten Footnote", "A footnote cites a book that has not been written. The shelf where it should stand is warm.", "L-TC4", "F1", "LOR", "ancient", "INT", "investigation")),
	P$1("inspector", "Scotland Yard Inspector", "Inspector", true, "Inspector Thaddeus Grimshaw", "A weary detective. The city files its crimes under Weather.", "L-WC2", 3, 6, [
		6,
		5,
		4,
		7,
		6,
		5
	], {
		investigation: 3,
		firearms: 2
	}, [pas("investigation_plus", "The Notebook", "A full success on Investigation gains one extra evidence of the site's kind."), pas("forensics_plus", "The Dead-House Eye", "A full success on Forensics gains 1 Forensic evidence.")], rite("warrant", "The Warrant", "Once an Act: gain 1 Forensic evidence, and your next test against a human foe is at +2."), "Clipped, cynical, professional.", {
		id: "w_hostile_infamy",
		text: "A failed Charm test marks you with 1 Infamy."
	}, {
		id: "s_human_f",
		text: "Banishing a human horror also yields 1 Forensic evidence."
	}, personal("The Card in the Pocket", "The dead man had your card in his pocket. You have not given your card to anyone this year.", "L-WC2", "L-WC1", "INT", "investigation", "PER", "streetwise")),
	P$1("surgeon", "Harley Street Surgeon", "Physician", true, "Dr. Elias Thornwood", "A widower with a black armband and a saw that has learned too many names.", "L-MB3", 3, 8, [
		5,
		4,
		6,
		6,
		7,
		5
	], {
		medicine: 3,
		forensics: 2
	}, [pas("rest_plus", "Clinical Hands", "Rest restores 1 extra."), pas("medicine_heal", "Do No Harm, Mostly", "A full success on Medicine restores 1 Health.")], rite("mercy", "The Last Mercy", "Once an Act, at an Institution: restore 4 Health. At Terror 10+, lose 1 Sanity."), "Clinical, until the certificate lies.", {
		id: "w_heal_sanity",
		text: "The first time each day you restore Health by a site or rite, lose 1 Sanity."
	}, {
		id: "s_medicine",
		text: "Medicine tests ignore Sanity impairment."
	}, personal("The Certificate", "You wrote cholera. The incision says otherwise, in a hand that is not yours.", "L-MB3", "E4", "INT", "medicine", "WIL", "mesmerism")),
	P$1("vicar", "Tormented Anglican Vicar", "Clergy", false, "Rev. Arthur Pym", "A cracked cross and a collar loosened against the heat of an unseen flame.", "L-WC3", 3, 5, [
		5,
		5,
		6,
		5,
		5,
		7
	], {
		occult: 3,
		etiquette: 2
	}, [pas("ritual_reagent", "Bell and Book", "Rituals cost 1 fewer Reagent."), pas("ward_sanity", "The Door Is Shut", "Warding a site restores 1 Sanity.")], rite("bell", "Sanctus", "Once an Act: if this site is Sacred, improve it one step. Otherwise ward it."), "Prayerful, guilt-ridden, archaic.", {
		id: "w_occult_sanity",
		text: "A full Occult success at Terror 8+ costs 1 Sanity."
	}, {
		id: "s_cleanse_san",
		text: "A successful Cleanse restores 2 Sanity."
	}, personal("The Torn Page", "The prayer book opens to a page you tore out years ago. The page is wet.", "L-WC3", "L-TC2", "WIL", "occult", "CHA", "etiquette")),
	P$1("occultist", "Hedge Occultist", "Occultist", false, "Mordecai Vetch", "Burned fingertips. A trinket in the palm that glows only when you are afraid.", "L-SB3", 2, 4, [
		4,
		4,
		8,
		5,
		6,
		7
	], {
		occult: 3,
		ancient: 2
	}, [pas("occult_clue", "Names in the Ash", "The first full Occult success each day yields 1 Arcane evidence."), pas("ritual_reagent", "Chalk Enough", "Rituals cost 1 fewer Reagent.")], rite("ash", "Circle of Ash", "Once an Act: ward this site and gain 1 Arcane. At Terror 10+, take 1 Taint."), "Ecstatic and terrified, often in the same sentence.", {
		id: "w_ritual_taint",
		text: "When a ritual fails, take 1 Taint."
	}, {
		id: "s_taint_power",
		text: "At 3 or more Taint, Occult tests are at +1."
	}, personal("The Circle Left Open", "You closed it. At dawn it was open, and something had wiped its feet.", "L-SB3", "L-TC3", "LOR", "occult", "WIL", "occult")),
	P$1("urchin", "East End Street Urchin", "Urchin", true, "Tobias \"Sparrow\" Nye", "An oversized cap, a rat with opinions, and a memory older than the child.", "L-WC1", 2, 3, [
		6,
		6,
		4,
		7,
		5,
		6
	], {
		streetwise: 4,
		stealth: 2
	}, [pas("never_isolated_wc", "The Lane Knows Me", "You are never Isolated in Whitechapel."), pas("friendly_coin", "A Penny for the Living", "Friendly full successes pay 1 extra shilling.")], rite("bricks", "Between the Bricks", "Once an Act: move to any other site in your district. No encounter. No fare."), "Raw, phonetic, older than the mouth speaking it.", {
		id: "w_purse",
		text: "At Dawn, if you carry more than 6s in your purse, lose 1s."
	}, {
		id: "s_street",
		text: "+1 Streetwise on tests in London."
	}, personal("The Dozen", "Someone is buying children by the dozen. You know the alley. You know the price.", "L-WC1", "L-DL1", "CHA", "streetwise", "PER", "stealth")),
	P$1("reporter", "Fleet Street Reporter", "Reporter", false, "Margaret Quill", "A pencil behind the ear. The headline shows through the notebook from the other side.", "L-SB1", 3, 5, [
		4,
		7,
		5,
		6,
		6,
		5
	], {
		investigation: 2,
		deception: 2,
		streetwise: 2
	}, [pas("friendly_coin", "The Late Edition", "Friendly full successes pay 1 extra shilling."), pas("investigation_plus", "Sources", "A full success on Investigation gains extra evidence of the site's kind.")], rite("headline", "Stop the Presses", "Once an Act: gain 2 Testimony and 1 Infamy. The city reads it anyway."), "Sensational, dramatic, already writing the apology.", {
		id: "w_cha_complicated",
		text: "A complicated Charm success costs 1s."
	}, {
		id: "s_t_vp",
		text: "The first time each Act you hold 4 Testimony at Dawn, gain 1 VP and spend 1."
	}, personal("The Last Line", "The headline wrote itself. Your name is in the last line, and the date is tomorrow.", "L-SB1", "L-MB1", "CHA", "deception", "INT", "investigation")),
	P$1("officer", "Grizzled Retired Army Officer", "Officer", true, "Captain Rupert Ashdown", "Crimean greatcoat. The ranks behind him are not entirely memory.", "L-SB1", 3, 7, [
		8,
		4,
		4,
		6,
		4,
		7
	], {
		firearms: 3,
		survival: 2,
		intimidation: 2
	}, [pas("confront_hit", "Hold the Line", "Your first full success in a confrontation scores 1 extra hit."), pas("hazard_adv", "Campaign Legs", "Advantage on expedition hazards.")], rite("line", "The Command", "Once an Act: if a horror is here, score 2 hits against it. Otherwise gain 1 Standing and 1 VP."), "Terse. The lip stays stiff until it doesn't.", {
		id: "w_confront_fail",
		text: "Failing a confrontation round costs 1 extra Sanity."
	}, {
		id: "s_force",
		text: "Force tests are at +1."
	}, personal("The Old Password", "It still opens doors. Something on the other side salutes.", "L-SB1", "E1", "STR", "firearms", "WIL", "survival")),
	P$1("medium", "Spiritualist Medium", "Medium", false, "Madame Elise Vane", "A pale hand on her shoulder that the sitters insist is a trick of gaslight.", "L-SB2", 2, 4, [
		4,
		6,
		6,
		7,
		5,
		7
	], {
		mesmerism: 3,
		occult: 2
	}, [pas("rest_sanity", "The Quiet Sit", "Rest restores 1 extra Sanity."), pas("seduction_bond", "They Already Know You", "Hired companions start at Bond 1.")], rite("prayer", "The Other Voice", "Once an Act: recover 2 Sanity and ward this site. At Terror 10+, the ward costs 1 Sanity."), "Intimate, interrupted by people who are not in the room.", {
		id: "w_testimony_sanity",
		text: "The first Testimony you gain each day costs 1 Sanity."
	}, {
		id: "s_bond_up",
		text: "Shared Confidence also lifts your companion's spirit one step."
	}, personal("Errands for the Dead", "They have begun to use your voice. The commissions are small. For now.", "L-SB2", "L-SB4", "WIL", "mesmerism", "CHA", "seduction")),
	P$1("antiquarian", "Eccentric Antiquarian", "Antiquarian", false, "Mr. Horace Quill", "A loupe, and a mask on the shelf that weeps when the museum is shut.", "L-TC4", 3, 6, [
		4,
		4,
		8,
		5,
		7,
		5
	], {
		ancient: 3,
		investigation: 2
	}, [pas("ancient_clue", "The Free Clue", "A full success on Ancient Languages yields 1 Arcane evidence."), pas("lore_ruin", "Provenance", "+1 Lore at ruins.")], rite("catalogue", "Catalogue Raisonné", "Once an Act: gain 1 Arcane evidence, or draw a relic if you are at a ruin."), "Dry catalogue entries, growing damp.", {
		id: "w_relic_sanity",
		text: "Gaining a Whispering relic costs 1 Sanity."
	}, {
		id: "s_relic_keep",
		text: "When you would draw a relic and the cabinet is empty, gain 2 XP instead."
	}, personal("It Is Still Weeping", "The mask was dry in the catalogue. The catalogue is wrong.", "L-TC4", "E2", "LOR", "ancient", "INT", "investigation")),
	P$1("apothecary", "Back-Alley Apothecary", "Apothecary", false, "Solomon Gedge", "Bottles, gaslight, and a black vial he has not yet decided to drink.", "L-DL2", 2, 4, [
		5,
		5,
		6,
		6,
		6,
		6
	], {
		medicine: 3,
		occult: 2
	}, [pas("reagent_cheap", "The Back Shelf", "You buy Reagents for 1s."), pas("rest_plus", "A Measured Dose", "Rest restores 1 extra.")], rite("vial", "The Black Vial", "Once an Act: gain 2 Reagents and lose 1 Sanity."), "Practical, cynical, a little pharmaceutical Latin.", {
		id: "w_no_dose",
		text: "On any day you do not use a tincture, vial, or laudanum, Willpower tests are at −1."
	}, {
		id: "s_reagent_heal",
		text: "Spending a Reagent for a ritual restores 1 Health."
	}, personal("The Cure That Remembers", "It works. It also remembers every mouth it has passed through.", "L-DL2", "L-WC2", "INT", "medicine", "LOR", "occult")),
	P$1("agent", "Discreet Private Inquiry Agent", "Inquiry agent", true, "Mr. Jonah Pike", "A shuttered lantern and a doorway he treats as a profession.", "L-DL3", 3, 6, [
		5,
		5,
		4,
		7,
		6,
		6
	], {
		investigation: 3,
		stealth: 2,
		deception: 1
	}, [pas("investigation_plus", "Case Notes", "A full success on Investigation gains extra evidence of the site's kind."), pas("deception_clean", "No Witnesses", "Complicated Deception successes never give Infamy.")], rite("casefile", "The File Marked Private", "Once an Act: read the title of the next hidden stage of either doom, in your journal."), "Subject. Observation. Conclusion. Doubt.", {
		id: "w_isolated_cha",
		text: "While Isolated, Charm tests are at −1."
	}, {
		id: "s_stealth_decline",
		text: "You may decline one landing encounter a day even without Stealth 4. Horrors still see you."
	}, personal("Two Cities, One Man", "The client paid for a man who was seen on two docks at the same hour.", "L-DL3", "A6", "PER", "investigation", "CHA", "deception")),
	P$1("keeper", "Stoic Asylum Keeper", "Keeper", true, "Mr. Obadiah Stoke", "Keys, straps, and a voice that can make a ward go quiet.", "L-SB4", 3, 5, [
		7,
		4,
		4,
		6,
		5,
		7
	], {
		intimidation: 2,
		medicine: 2,
		mesmerism: 2
	}, [pas("wil_institution", "The Ward Is Listening", "+1 Willpower at Institutions."), pas("rest_sanity", "Lights Out", "Rest restores 1 extra Sanity.")], rite("keys", "Stronger Restraints", "Once an Act, at an Institution: recover 3 Sanity. At Terror 10+, also lose 1 Health."), "Dry, clinical, cracking along the keys.", {
		id: "w_confront_fail",
		text: "Failing a confrontation round costs 1 extra Sanity."
	}, {
		id: "s_horror_adv",
		text: "Advantage on the horror check that opens a confrontation."
	}, personal("The Combination", "A patient recited a lock you have never owned. The lock, somewhere, opened.", "L-SB4", "L-SB3", "WIL", "mesmerism", "STR", "intimidation")),
	P$1("smuggler", "Wily Thames Smuggler", "Smuggler", false, "Sal Hughes", "Oilskins, a wherry, and a superstition for every bend in the river.", "L-DL1", 3, 6, [
		6,
		5,
		4,
		6,
		5,
		5
	], {
		navigation: 3,
		streetwise: 4,
		stealth: 1
	}, [pas("river_free", "Known to the Watermen", "River and packet legs are free and cost 1 fewer Hour."), pas("friendly_coin", "A Cut of the Cargo", "Friendly full successes pay 1 extra shilling.")], rite("tide", "Night Tide", "Once an Act: your next steamship or packet costs no fare and 1 fewer Hour."), "Cockney, pragmatic, never the first to name a thing.", {
		id: "w_voyage_sanity",
		text: "Each time you come ashore from overnight travel, lose 1 Sanity."
	}, {
		id: "s_hazard_pass",
		text: "Expedition hazards pass automatically."
	}, personal("The Crate That Breathed", "It was addressed to you. The clerk swears he did not write the name.", "L-DL1", "E10", "PER", "navigation", "CHA", "streetwise")),
	P$1("darling", "Society Darling", "Darling", false, "Miss Lavinia Croft", "Pearls, a fan, and a smile that sometimes smiles back a moment late.", "L-MB1", 4, 10, [
		3,
		8,
		5,
		5,
		5,
		5
	], {
		etiquette: 3,
		seduction: 2,
		deception: 2
	}, [pas("society_standing", "The Room Agrees", "A full Charm success at a Society site grants 1 Standing."), pas("friendly_coin", "Favours", "Friendly full successes pay 1 extra shilling.")], rite("room", "One Must Circulate", "Once an Act: set this area's Mood to Hopeful, unless it is Corrupted or Sanctified. At Terror 10+, lose 1 Sanity."), "Witty, arch, and increasingly careful.", {
		id: "w_cha_complicated",
		text: "A complicated Charm success costs 1s."
	}, {
		id: "s_society_cha",
		text: "+1 Charm at Society sites."
	}, personal("The Fourth House", "Three houses have closed their doors. The fourth sent a carriage without a driver.", "L-MB1", "L-MB2", "CHA", "etiquette", "INT", "investigation")),
	P$1("novelist", "Gothic Novelist", "Novelist", false, "Mrs. Catherine Lloyd", "The ink runs off the page and into the fog, which has started to read.", "L-TC2", 2, 5, [
		4,
		5,
		7,
		6,
		6,
		7
	], {
		ancient: 1,
		occult: 2,
		deception: 2
	}, [pas("lore_ruin", "Field Notes", "+1 Lore at ruins."), pas("ancient_clue", "A Line in the Margin", "A full success on Ancient Languages yields 1 Arcane evidence.")], rite("chapter", "A Chapter the Fog Wrote", "Once an Act: gain 1 Arcane and 1 Testimony. At Terror 10+, lose 1 Sanity."), "Literary, florid, no longer sure who holds the pen.", {
		id: "w_natural12",
		text: "A natural 12 costs 1 Sanity even before the Terror learns the trick."
	}, {
		id: "s_journal_xp",
		text: "The first Ripple each day grants 1 XP."
	}, personal("The Chapter You Didn't Write", "It is in your hand. The prose is better than yours. The ending is your name.", "L-TC2", "E5", "LOR", "occult", "CHA", "deception")),
	P$1("barrister", "Shadowed Barrister", "Barrister", false, "Mr. Crispin Holt", "Horsehair, a gown, and a gavel's shadow that has too many teeth.", "L-TC1", 3, 8, [
		4,
		6,
		6,
		5,
		7,
		5
	], {
		deception: 2,
		etiquette: 2,
		investigation: 1
	}, [pas("deception_clean", "Without Prejudice", "Complicated Deception successes never give Infamy."), pas("society_standing", "Learned Counsel", "A full Charm success at a Society site grants 1 Standing.")], rite("gavel", "In the Matter of the Fog", "Once an Act: remove 1 Infamy, or gain 1 Standing if you have none here."), "Precise. Everything is a matter of record.", {
		id: "w_law",
		text: "A failed Deception test gives 1 Infamy."
	}, {
		id: "s_bank_vp",
		text: "If you end an Act with 10s or more in the vault, gain 1 VP."
	}, personal("Crown Against the Fog", "The brief is sealed with a star. The hearing is set for a day that may not happen.", "L-TC1", "L-TC4", "INT", "investigation", "CHA", "etiquette")),
	P$1("siren", "Music Hall Siren", "Siren", false, "Miss Delphine Marsh", "Limelight, and a balcony that applauds whether or not she has sung.", "L-SB2", 3, 6, [
		4,
		8,
		4,
		6,
		5,
		6
	], {
		seduction: 3,
		deception: 2,
		streetwise: 1
	}, [pas("seduction_bond", "They Lean In", "Hired companions start at Bond 1."), pas("society_standing", "Encore", "A full Charm success at a Society site grants 1 Standing.")], rite("portrait", "The Bow", "Once an Act: gain 2s and 1 Standing in this area. At Terror 8+, also lose 1 Sanity."), "Lyrical, theatrical, listening for hands.", {
		id: "w_testimony_sanity",
		text: "The first Testimony you gain each day costs 1 Sanity."
	}, {
		id: "s_society_cha",
		text: "+1 Charm at Society sites."
	}, personal("No Hands", "Something in the balcony clapped. You took the bow anyway.", "L-SB2", "L-MB1", "CHA", "seduction", "INT", "deception")),
	P$1("strongman", "Thames Dock Strongman", "Strongman", false, "Bartholomew Rook", "Bare forearms, a chain, and a politeness he saves for the river.", "L-DL3", 2, 8, [
		8,
		4,
		5,
		5,
		5,
		5
	], {
		intimidation: 3,
		survival: 2,
		streetwise: 2,
		firearms: 1
	}, [pas("soak", "I'll Take That", "Once a day, ignore up to 2 Health loss from a single effect."), pas("confront_hit", "The First Blow", "Your first full success in a confrontation scores 1 extra hit.")], rite("brawn", "I Answer", "Once an Act: restore 3 Health and gain 1 Standing here."), "Gruff, then unexpectedly like a hymn.", {
		id: "w_purse",
		text: "At Dawn, if your purse holds more than 6s, lose 1s to old debts."
	}, {
		id: "s_force",
		text: "Force tests are at +1."
	}, personal("The River Asked", "It asked your name. You answered. You always answer. It has started answering back.", "L-DL3", "L-DL1", "STR", "intimidation", "WIL", "survival")),
	P$1("captain", "Cursed Naval Captain", "Captain", false, "Captain Silas Dunmore", "Salt-white beard, a sextant, and a crew of shadows who still take watches.", "L-DL1", 3, 7, [
		6,
		4,
		5,
		7,
		5,
		6
	], {
		navigation: 3,
		firearms: 2,
		survival: 2
	}, [pas("steam_cut", "A Captain's Papers", "Steamship legs cost 1 fewer Hour and 1s less."), pas("hazard_adv", "Ice and Cape", "Advantage on expedition hazards.")], rite("anchor", "Safe Anchorage", "Once an Act: you are Safe tonight wherever you stand, and you ignore the Night Roll."), "A ship's log. Formal, until the latitude fails.", {
		id: "w_voyage_sanity",
		text: "Each time you come ashore from overnight travel, lose 1 Sanity."
	}, {
		id: "s_polar",
		text: "Polar sites never leave you Isolated, and their hazards are one step easier."
	}, personal("Latitude Unknown", "The stars are wrong. They know the name of your ship anyway.", "L-DL1", "P1", "INT", "navigation", "WIL", "survival")),
	P$1("aristocrat", "Disgraced Aristocrat", "Aristocrat", false, "Lady Honoria Vane", "Faded silk. The ancestral portrait has begun to watch the door.", "L-MB2", 4, 12, [
		4,
		7,
		6,
		5,
		5,
		5
	], {
		etiquette: 3,
		deception: 1
	}, [pas("society_standing", "The Name Still Opens", "A full Charm success at a Society site grants 1 Standing."), pas("friendly_coin", "Old Money", "Friendly full successes pay 1 extra shilling.")], rite("handshake", "The Entail", "Once an Act: draw an extra commission into your hand if you have room, and gain 2s."), "Elegant, bitter, toasted to the dead and to herself.", {
		id: "w_mayfair",
		text: "If you end an Act with no Standing in Mayfair, lose 1 VP."
	}, {
		id: "s_purse",
		text: "At Dawn, if your purse is under 3s, gain 1s from an old account."
	}, personal("The Heir Who Wrote Back", "The entail names a man ninety years dead. His letter is in this morning's post.", "L-MB2", "E2", "CHA", "etiquette", "INT", "investigation"))
];
var TRAITS = [
	{
		id: "steady",
		name: "Steady Hands",
		kind: "boon",
		text: "Medicine tests ignore Sanity impairment."
	},
	{
		id: "owl",
		name: "Night Owl",
		kind: "boon",
		text: "+1 Perception after dark."
	},
	{
		id: "faces",
		name: "Never Forgets a Face",
		kind: "boon",
		text: "Once an Act, the first Expose success counts as two."
	},
	{
		id: "lies",
		name: "Can Taste Lies",
		kind: "boon",
		text: "+1 Investigation."
	},
	{
		id: "hour",
		name: "Always Knows the Hour",
		kind: "boon",
		text: "+1 Hour on the first day of each Act."
	},
	{
		id: "cold",
		name: "Feels Cold Near the Supernatural",
		kind: "quirk",
		text: "You may stop a journey one leg early if a horror waits, and be refunded that leg."
	},
	{
		id: "dead",
		name: "Speaks to the Dead",
		kind: "quirk",
		text: "+1 Testimony at a Necropolis. At Terror 8+, that also costs 1 Sanity."
	},
	{
		id: "dreams",
		name: "Dreams of the Drowning Man",
		kind: "quirk",
		text: "On a Night Roll of 1–5, lose 1 Sanity."
	},
	{
		id: "mirror",
		name: "Cannot Stand Their Reflection",
		kind: "quirk",
		text: "−1 Willpower at sites of water or mirrors."
	},
	{
		id: "older",
		name: "Their Reflection Shows Them Older",
		kind: "quirk",
		text: "Maximum Health −1. +1 on horror checks."
	},
	{
		id: "marked",
		name: "Marked by the Fog",
		kind: "bane",
		text: "If you are Exposed at Night, a d6 of 1–2 raises a Fog-Wraith."
	},
	{
		id: "laudanum",
		name: "Laudanum Dependence",
		kind: "bane",
		text: "−1 Willpower on any day you have not taken a dose."
	},
	{
		id: "shock",
		name: "Shell-Shock",
		kind: "bane",
		text: "−1 Willpower in a lightning storm."
	},
	{
		id: "sleep",
		name: "Sleepwalker",
		kind: "bane",
		text: "At Terror 10+, a d6 of 1 after the Night Roll walks you to a connected site."
	},
	{
		id: "sm-river",
		name: "River-Strong",
		kind: "boon",
		band: 1,
		calling: "strongman",
		names: [{ skill: "navigation" }],
		text: "+1 Navigation in Docks & Limehouse and in Southwark."
	},
	{
		id: "sm-jaw",
		name: "Lantern-Jawed Calm",
		kind: "boon",
		band: 2,
		calling: "strongman",
		names: [{ stat: "STR" }, { stat: "WIL" }],
		text: "Once a day, take the Horror check with Strength alone instead of Willpower. It cannot become an automatic Full Success."
	},
	{
		id: "sm-dock",
		name: "Dockside Reputation",
		kind: "boon",
		band: 2,
		calling: "strongman",
		names: [{ skill: "streetwise" }, { skill: "navigation" }],
		text: "Once a day, reroll a failed Streetwise or Navigation test."
	},
	{
		id: "sm-mule",
		name: "Pack Mule",
		kind: "boon",
		band: 1,
		calling: "strongman",
		text: "Carry up to 5 Items."
	},
	{
		id: "sm-owl",
		name: "Night Owl",
		kind: "boon",
		band: 1,
		calling: "strongman",
		names: [{ stat: "PER" }],
		text: "+1 Perception after dark."
	},
	{
		id: "sm-read",
		name: "Can't Read Well",
		kind: "bane",
		band: 1,
		calling: "strongman",
		names: [{ skill: "ancient" }],
		text: "−1 Ancient Languages."
	},
	{
		id: "sm-rivercall",
		name: "The River Calls",
		kind: "bane",
		band: 1,
		calling: "strongman",
		text: "Ending the night at a Port or the Thames Foreshore, roll a d6. On 1–3 lose 1 Sanity, or 2 at Terror 10+."
	},
	{
		id: "sm-tread",
		name: "Heavy Tread",
		kind: "bane",
		band: 2,
		calling: "strongman",
		names: [{ skill: "stealth" }],
		text: "You cannot Evade, and you cannot decline a landing Encounter."
	},
	{
		id: "sm-debt",
		name: "In Debt: Docks & Limehouse",
		kind: "bane",
		band: 1,
		calling: "strongman",
		text: "Market prices are +1s in Docks & Limehouse."
	},
	{
		id: "sm-peelers",
		name: "Known to the Peelers: Whitechapel",
		kind: "bane",
		band: 2,
		calling: "strongman",
		text: "Start with 1 Infamy in Whitechapel."
	},
	{
		id: "dl-hounds",
		name: "Riding to Hounds",
		kind: "boon",
		band: 1,
		calling: "darling",
		names: [{ skill: "firearms" }, { skill: "survival" }],
		text: "+1 Firearms and +1 Survival & Tracking outside London."
	},
	{
		id: "dl-latin",
		name: "Finishing-School Latin",
		kind: "boon",
		band: 1,
		calling: "darling",
		names: [{ skill: "ancient" }],
		text: "+1 Ancient Languages at Society and Institution sites."
	},
	{
		id: "dl-diary",
		name: "Diary of Every Ball",
		kind: "boon",
		band: 2,
		calling: "darling",
		names: [{ skill: "forensics" }],
		text: "Once an Act, at a Society site, gain 1 Forensic clue."
	},
	{
		id: "dl-quick",
		name: "Quick Study",
		kind: "boon",
		band: 2,
		calling: "darling",
		names: [
			{ skill: "ancient" },
			{ skill: "occult" },
			{ skill: "mesmerism" }
		],
		text: "Training an academic or occult skill costs 1 fewer XP, and never less than 1."
	},
	{
		id: "dl-face",
		name: "Never Forgets a Face",
		kind: "boon",
		band: 1,
		calling: "darling",
		text: "Once an Act, peek an antagonist's or a companion's secret."
	},
	{
		id: "dl-press",
		name: "Followed by the Press",
		kind: "bane",
		band: 1,
		calling: "darling",
		names: [{ stat: "CHA" }],
		text: "The first failed Charm test each Act loses 1 Standing there, or +1 Infamy if Standing is already at the floor."
	},
	{
		id: "dl-season",
		name: "The Season's Calendar",
		kind: "bane",
		band: 2,
		calling: "darling",
		text: "On Days 1, 4, and 7, the first action must be at a Society site, or lose 1 Mayfair Standing."
	},
	{
		id: "dl-debts",
		name: "Debts of the Season",
		kind: "bane",
		band: 2,
		calling: "darling",
		text: "Income −1 until Mayfair Standing is 3."
	},
	{
		id: "dl-delicate",
		name: "Delicate Constitution",
		kind: "bane",
		band: 1,
		calling: "darling",
		text: "Walks cost +1 Hour unless you take a cab."
	},
	{
		id: "dl-mirror",
		name: "Cannot Stand Their Own Reflection",
		kind: "bane",
		band: 1,
		calling: "darling",
		names: [{ stat: "WIL" }],
		text: "−1 Willpower at Ports, the Foreshore, a Cistern, and the Salon."
	},
	{
		id: "in-surgeon",
		name: "Police Surgeon's Friend",
		kind: "boon",
		band: 1,
		calling: "inspector",
		names: [{ skill: "forensics" }],
		text: "+1 Forensics at an Institution or a Necropolis."
	},
	{
		id: "in-cult",
		name: "Cult Files",
		kind: "boon",
		band: 1,
		calling: "inspector",
		names: [{ skill: "occult" }],
		text: "+1 Occult Rituals against a human manifestation or an antagonist."
	},
	{
		id: "in-collar",
		name: "Collar and Cuffs",
		kind: "boon",
		band: 2,
		calling: "inspector",
		names: [{ stat: "STR" }],
		text: "Once a day, reroll a failed Strength test against a human."
	},
	{
		id: "in-face",
		name: "Never Forgets a Face",
		kind: "boon",
		band: 1,
		calling: "inspector",
		text: "Once an Act, peek an antagonist's or a companion's secret."
	},
	{
		id: "in-quick",
		name: "Quick Study",
		kind: "boon",
		band: 2,
		calling: "inspector",
		names: [
			{ skill: "ancient" },
			{ skill: "occult" },
			{ skill: "mesmerism" }
		],
		text: "Training an academic or occult skill costs 1 fewer XP, and never less than 1. It never discounts a skill this calling starts at 3 or higher, and it does not apply to Start XP."
	},
	{
		id: "in-tunnel",
		name: "Tunnel Vision",
		kind: "bane",
		band: 1,
		calling: "inspector",
		names: [{ stat: "PER" }],
		text: "−1 Perception outside London."
	},
	{
		id: "in-paper",
		name: "Paper Trail",
		kind: "bane",
		band: 2,
		calling: "inspector",
		text: "Using the Warrant Card costs 1 extra Hour."
	},
	{
		id: "in-widow",
		name: "The Widow's Pension",
		kind: "bane",
		band: 1,
		calling: "inspector",
		text: "On the first Dawn of each Act, pay 1s or lose 1 Sanity."
	},
	{
		id: "in-sleep",
		name: "Sleepwalker",
		kind: "bane",
		band: 1,
		calling: "inspector",
		text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays."
	},
	{
		id: "in-marked",
		name: "Marked by the Fog",
		kind: "bane",
		band: 2,
		calling: "inspector",
		text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site."
	},
	{
		id: "ur-cat",
		name: "Climbs Like a Cat",
		kind: "boon",
		band: 1,
		calling: "urchin",
		names: [{ stat: "STR" }, { skill: "survival" }],
		text: "+1 Survival & Tracking when the test uses Strength. It shows only on that approach."
	},
	{
		id: "ur-alley",
		name: "Knows Every Alley",
		kind: "boon",
		band: 1,
		calling: "urchin",
		names: [{ skill: "navigation" }],
		text: "+1 Navigation in London. The bonus never counts as Navigation 4."
	},
	{
		id: "ur-penny",
		name: "Penny-Dreadful Charms",
		kind: "boon",
		band: 2,
		calling: "urchin",
		names: [{ skill: "occult" }],
		text: "Once a day, reroll a failed Occult Rituals test at a Rookery or a Necropolis."
	},
	{
		id: "ur-lies",
		name: "Can Taste Lies",
		kind: "boon",
		band: 1,
		calling: "urchin",
		names: [{ skill: "investigation" }],
		text: "+1 Investigation against a human."
	},
	{
		id: "ur-hour",
		name: "Always Knows the Hour",
		kind: "boon",
		band: 2,
		calling: "urchin",
		text: "+1 Hour on the first day of each Act."
	},
	{
		id: "ur-jumps",
		name: "Jumps at Shadows",
		kind: "bane",
		band: 1,
		calling: "urchin",
		names: [{ skill: "stealth" }],
		text: "−1 Stealth after dark."
	},
	{
		id: "ur-doss",
		name: "Doss-House Thief",
		kind: "bane",
		band: 2,
		calling: "urchin",
		text: "Lodging at the Rookery rolls a d6. On 1–2, lose 1s or one chosen item."
	},
	{
		id: "ur-work",
		name: "The Workhouse Smell",
		kind: "bane",
		band: 2,
		calling: "urchin",
		text: "The first action each day at an Institution costs 1 Sanity."
	},
	{
		id: "ur-debt",
		name: "In Debt: Whitechapel",
		kind: "bane",
		band: 1,
		calling: "urchin",
		text: "Market prices are +1s in Whitechapel."
	},
	{
		id: "ur-sleep",
		name: "Sleepwalker",
		kind: "bane",
		band: 1,
		calling: "urchin",
		text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays."
	},
	{
		id: "of-ground",
		name: "Read the Ground",
		kind: "boon",
		band: 1,
		calling: "officer",
		names: [{ skill: "navigation" }],
		text: "+1 Navigation outside London, except on an expedition hazard."
	},
	{
		id: "of-tatar",
		name: "The Tatar Inscriptions",
		kind: "boon",
		band: 1,
		calling: "officer",
		names: [{ skill: "ancient" }],
		text: "+1 Ancient Languages at a Ruin or a Sacred site."
	},
	{
		id: "of-nights",
		name: "Scutari Nights",
		kind: "boon",
		band: 2,
		calling: "officer",
		names: [{ skill: "medicine" }],
		text: "Once a day, reroll a failed Medicine test."
	},
	{
		id: "of-face",
		name: "Never Forgets a Face",
		kind: "boon",
		band: 1,
		calling: "officer",
		text: "Once an Act, peek an antagonist's or a companion's secret."
	},
	{
		id: "of-quick",
		name: "Quick Study",
		kind: "boon",
		band: 2,
		calling: "officer",
		names: [
			{ skill: "ancient" },
			{ skill: "occult" },
			{ skill: "mesmerism" }
		],
		text: "Training an academic or occult skill costs 1 fewer XP, and never less than 1. It never discounts a skill this calling starts at 3 or higher, and it does not apply to Start XP."
	},
	{
		id: "of-shock",
		name: "Shell-Shock",
		kind: "bane",
		band: 1,
		calling: "officer",
		names: [{ stat: "WIL" }],
		text: "−1 Willpower in a lightning storm."
	},
	{
		id: "of-retreat",
		name: "Never Retreat",
		kind: "bane",
		band: 2,
		calling: "officer",
		text: "You cannot Evade in a confrontation. The approach stays, greyed, labelled Never Retreat."
	},
	{
		id: "of-men",
		name: "The Men He Lost",
		kind: "bane",
		band: 1,
		calling: "officer",
		text: "Using The Command costs 1 Sanity."
	},
	{
		id: "of-half",
		name: "Half-Pay and Mess Bills",
		kind: "bane",
		band: 1,
		calling: "officer",
		text: "At the end of each Act, pay 1s or lose 1 Standing in Mayfair."
	},
	{
		id: "of-marked",
		name: "Marked by the Fog",
		kind: "bane",
		band: 2,
		calling: "officer",
		text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site."
	},
	{
		id: "ag-plaster",
		name: "Plaster Casts",
		kind: "boon",
		band: 1,
		calling: "agent",
		names: [{ skill: "forensics" }],
		text: "+1 Forensics against a human."
	},
	{
		id: "ag-pistol",
		name: "Pocket Pistol",
		kind: "boon",
		band: 1,
		calling: "agent",
		names: [{ skill: "firearms" }],
		text: "+1 Firearms."
	},
	{
		id: "ag-honey",
		name: "Honey and Gin",
		kind: "boon",
		band: 2,
		calling: "agent",
		names: [{ skill: "seduction" }, { skill: "streetwise" }],
		text: "Once a day, reroll a failed Seduction or Streetwise test. It reads the skill actually tested, not a Deception swap."
	},
	{
		id: "ag-face",
		name: "Never Forgets a Face",
		kind: "boon",
		band: 1,
		calling: "agent",
		text: "Once an Act, peek an antagonist's or a companion's secret."
	},
	{
		id: "ag-hour",
		name: "Always Knows the Hour",
		kind: "boon",
		band: 2,
		calling: "agent",
		text: "+1 Hour on the first day of each Act."
	},
	{
		id: "ag-keyholes",
		name: "Seen at Too Many Keyholes",
		kind: "bane",
		band: 1,
		calling: "agent",
		names: [{ skill: "investigation" }],
		text: "−1 Investigation on Encounter tests at Society sites. Never on a Personal thread."
	},
	{
		id: "ag-shadow",
		name: "Shadowed in Turn",
		kind: "bane",
		band: 2,
		calling: "agent",
		text: "Each Shadowing use rolls a d6. On 1–2 you are spotted and gain no Expose success."
	},
	{
		id: "ag-private",
		name: "Keeps His Nightmares Private",
		kind: "bane",
		band: 1,
		calling: "agent",
		text: "You cannot recover Sanity from Companions, other investigators, or Calm the Raving. Items, Rest, and lodging still heal."
	},
	{
		id: "ag-debt",
		name: "In Debt: Whitechapel",
		kind: "bane",
		band: 1,
		calling: "agent",
		text: "Market prices are +1s in Whitechapel. This debt is not Infamy."
	},
	{
		id: "ag-marked",
		name: "Marked by the Fog",
		kind: "bane",
		band: 2,
		calling: "agent",
		text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site."
	},
	{
		id: "kp-hold",
		name: "A Keeper's Hold",
		kind: "boon",
		band: 1,
		calling: "keeper",
		names: [{ skill: "intimidation" }],
		text: "+1 Intimidation against a human."
	},
	{
		id: "kp-scribble",
		name: "The Patients' Scribblings",
		kind: "boon",
		band: 1,
		calling: "keeper",
		names: [{ skill: "ancient" }],
		text: "+1 Ancient Languages at an Institution."
	},
	{
		id: "kp-case",
		name: "Casebook of the Mad",
		kind: "boon",
		band: 2,
		calling: "keeper",
		text: "Once an Act, after you banish a manifestation, gain 1 Forensic clue."
	},
	{
		id: "kp-lies",
		name: "Can Taste Lies",
		kind: "boon",
		band: 1,
		calling: "keeper",
		names: [{ skill: "investigation" }],
		text: "+1 Investigation against a human."
	},
	{
		id: "kp-quick",
		name: "Quick Study",
		kind: "boon",
		band: 2,
		calling: "keeper",
		names: [
			{ skill: "ancient" },
			{ skill: "occult" },
			{ skill: "mesmerism" }
		],
		text: "Training an academic or occult skill costs 1 fewer XP, and never less than 1. With Bethlem's discount the total is still only 1 XP off. It does not apply to Start XP, and it never discounts a skill this calling starts at 3 or higher."
	},
	{
		id: "kp-quiet",
		name: "The Quiet Ward",
		kind: "bane",
		band: 1,
		calling: "keeper",
		names: [{ stat: "WIL" }],
		text: "−1 Willpower at an Abandoned site."
	},
	{
		id: "kp-bethlem",
		name: "Bound to Bethlem",
		kind: "bane",
		band: 2,
		calling: "keeper",
		text: "On Days 1, 4, and 7, the first action must be at an Institution, or lose 1 Standing in Southwark."
	},
	{
		id: "kp-home",
		name: "Carries the Madness Home",
		kind: "bane",
		band: 2,
		calling: "keeper",
		text: "Each time you use Calm the Raving, lose 1 Sanity after it resolves."
	},
	{
		id: "kp-sleep",
		name: "Sleepwalker",
		kind: "bane",
		band: 1,
		calling: "keeper",
		text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays."
	},
	{
		id: "kp-debt",
		name: "In Debt: Southwark",
		kind: "bane",
		band: 1,
		calling: "keeper",
		text: "Market prices are +1s in Southwark. This debt is not Infamy."
	}
];
var BACKSTORIES = [
	{
		id: "widowed",
		name: "Recently Widowed",
		text: "Someone you lost still sets a place.",
		mods: {
			LOR: 1,
			WIL: -1
		}
	},
	{
		id: "veteran",
		name: "Veteran",
		text: "The men you left behind did not all stay left.",
		mods: {
			STR: 2,
			CHA: -1
		},
		item: "revolver"
	},
	{
		id: "disgraced",
		name: "Disgraced",
		text: "The scandal has a longer memory than the court.",
		mods: {
			LOR: 2,
			WIL: -2
		},
		item: "laudanum"
	},
	{
		id: "missionary",
		name: "Former Missionary",
		text: "What you saw abroad does not translate.",
		mods: {
			WIL: 1,
			CHA: -1
		},
		skill: {
			id: "ancient",
			n: 1
		},
		item: "holy"
	},
	{
		id: "rookery",
		name: "Born in the Rookery",
		text: "A sibling was taken. The street still charges interest.",
		mods: { STR: 1 },
		skill: {
			id: "streetwise",
			n: 1
		}
	},
	{
		id: "peer",
		name: "Second Son of a Peer",
		text: "The inheritance went elsewhere. The introduction did not.",
		skill: {
			id: "etiquette",
			n: 1
		},
		purse: 4,
		item: "letter",
		mods: {}
	},
	{
		id: "orphan",
		name: "Cholera Orphan",
		text: "The city owes you a life. It has not paid.",
		mods: {
			WIL: 1,
			CHA: -1
		},
		skill: {
			id: "medicine",
			n: 1
		}
	},
	{
		id: "mesmer",
		name: "Mesmerised as a Child",
		text: "A voice in your sleep knows the next street.",
		mods: { PER: 1 },
		skill: {
			id: "mesmerism",
			n: 1
		},
		sanityMax: -1
	},
	{
		id: "sm-lighter",
		name: "Lighterman's Son",
		text: "You learned the river before you learned the street.",
		mods: {},
		skills: [
			{
				id: "navigation",
				n: 1
			},
			{
				id: "survival",
				n: 1
			},
			{
				id: "streetwise",
				n: -1
			}
		],
		clue: "C"
	},
	{
		id: "sm-prize",
		name: "Ratcliff Highway Prize-Fighter",
		text: "The Highway paid in teeth and in coin.",
		mods: { CHA: 1 },
		skills: [{
			id: "survival",
			n: -1
		}],
		purse: 3
	},
	{
		id: "sm-orphan",
		name: "Cholera Orphan",
		text: "The city owes you a life. It has not paid.",
		mods: {
			WIL: 1,
			CHA: -1
		},
		skills: [{
			id: "medicine",
			n: 1
		}],
		item: "salts"
	},
	{
		id: "gamekeeper",
		name: "Gamekeeper's Child",
		text: "You could drop a bird at the edge of a field, and find your way home after dark.",
		mods: {},
		skills: [
			{
				id: "firearms",
				n: 1
			},
			{
				id: "survival",
				n: 1
			},
			{
				id: "etiquette",
				n: -1
			}
		],
		item: "lantern"
	},
	{
		id: "dl-banker",
		name: "The Banker's Ward",
		text: "The house was marble. The allowance was a leash.",
		mods: { INT: 1 },
		skills: [{
			id: "seduction",
			n: -1
		}],
		purse: 3
	},
	{
		id: "dl-aunt",
		name: "Taught by a Spiritualist Aunt",
		text: "She taught you the words, and then she taught you not to say them at dinner.",
		mods: {},
		skills: [
			{
				id: "mesmerism",
				n: 1
			},
			{
				id: "occult",
				n: 1
			},
			{
				id: "etiquette",
				n: -1
			}
		],
		item: "salts"
	},
	{
		id: "dl-mission",
		name: "Former Missionary",
		text: "What you saw abroad does not translate.",
		mods: {
			WIL: 1,
			CHA: -1
		},
		skills: [{
			id: "ancient",
			n: 1
		}],
		item: "holy"
	},
	{
		id: "in-clerk",
		name: "Detective Branch Clerk",
		text: "The files taught you the city's handwriting, and none of its alleys.",
		mods: { INT: 1 },
		skills: [{
			id: "streetwise",
			n: -1
		}],
		clue: "F"
	},
	{
		id: "in-sergeant",
		name: "Thames Police Sergeant",
		text: "The river police paid in bruises and in charts.",
		mods: { STR: 1 },
		skills: [{
			id: "intimidation",
			n: -1
		}],
		clue: "C"
	},
	{
		id: "chainman",
		name: "Ordnance Survey Chainman",
		text: "You walked the miles the map later pretended were straight.",
		mods: {},
		skills: [
			{
				id: "navigation",
				n: 1
			},
			{
				id: "survival",
				n: 1
			},
			{
				id: "streetwise",
				n: -1
			}
		],
		item: "compass"
	},
	{
		id: "sv-disgraced",
		name: "Disgraced",
		text: "The scandal has a longer memory than the court.",
		mods: {
			LOR: 2,
			WIL: -2
		},
		skills: [{
			id: "deception",
			n: 1
		}],
		item: "laudanum"
	},
	{
		id: "ur-mudlark",
		name: "Mudlark of the Foreshore",
		text: "The tide paid in nails, buttons, and a sense of where the river bends.",
		mods: {},
		skills: [
			{
				id: "navigation",
				n: 1
			},
			{
				id: "survival",
				n: 1
			},
			{
				id: "deception",
				n: -1
			}
		],
		clue: "C"
	},
	{
		id: "ur-runaway",
		name: "Workhouse Runaway",
		text: "You left with the clothes you wore and three shillings they did not miss until morning.",
		mods: { STR: 1 },
		skills: [{
			id: "streetwise",
			n: -1
		}],
		purse: 3
	},
	{
		id: "ur-foundling",
		name: "Stage-Door Foundling",
		text: "The hall fed you on applause and smelling salts.",
		mods: {},
		skills: [
			{
				id: "seduction",
				n: 1
			},
			{
				id: "intimidation",
				n: 1
			},
			{
				id: "deception",
				n: -1
			}
		],
		item: "salts"
	},
	{
		id: "ur-scholar",
		name: "Mechanics' Institute Scholar",
		text: "A penny lecture, and a book you were not meant to take home.",
		mods: { INT: 1 },
		skills: [{
			id: "deception",
			n: -1
		}],
		clue: "F"
	},
	{
		id: "of-quarter",
		name: "Quartermaster at Scutari",
		text: "You counted the bandages. The names were harder to count.",
		mods: { INT: 1 },
		skills: [{
			id: "intimidation",
			n: -1
		}],
		item: "kit"
	},
	{
		id: "of-topo",
		name: "Topographical Officer",
		text: "You drew the ground, and the ground kept a language you only half learned.",
		mods: {},
		skills: [
			{
				id: "navigation",
				n: 1
			},
			{
				id: "ancient",
				n: 1
			},
			{
				id: "survival",
				n: -1
			}
		],
		clue: "C"
	},
	{
		id: "of-widowed",
		name: "Recently Widowed",
		text: "The house is quieter. The questions are not.",
		mods: {
			LOR: 1,
			WIL: -1
		},
		skills: [{
			id: "investigation",
			n: 1
		}]
	},
	{
		id: "ag-runner",
		name: "Former Bow Street Runner",
		text: "The Runners taught you a grip, and a habit of telling the truth at the wrong time.",
		mods: { STR: 1 },
		skills: [{
			id: "deception",
			n: -1
		}],
		clue: "T"
	},
	{
		id: "ag-lloyd",
		name: "Lloyd's Loss Assessor",
		text: "You priced wrecks for a living, and walked the charts they were drawn on.",
		mods: {},
		skills: [
			{
				id: "forensics",
				n: 1
			},
			{
				id: "navigation",
				n: 1
			},
			{
				id: "streetwise",
				n: -1
			}
		],
		clue: "C"
	},
	{
		id: "ag-mesmer",
		name: "Mesmerised as a Child",
		text: "A voice in the dark taught you the trick twice, and never how to lie about it.",
		mods: {},
		skills: [{
			id: "mesmerism",
			n: 2
		}, {
			id: "deception",
			n: -1
		}]
	},
	{
		id: "kp-hanwell",
		name: "Hanwell Reformer",
		text: "Reform was a key and a bottle of salts.",
		mods: {},
		skills: [
			{
				id: "mesmerism",
				n: 1
			},
			{
				id: "medicine",
				n: 1
			},
			{
				id: "intimidation",
				n: -1
			}
		],
		item: "salts"
	},
	{
		id: "kp-clerk",
		name: "Bethlem Dispensary Clerk",
		text: "The dispensary ledger knew more names than the ward.",
		mods: { INT: 1 },
		skills: [{
			id: "investigation",
			n: -1
		}],
		clue: "F"
	}
];
var PORTRAIT = {
	strongman: "/portraits/strongman.jpg",
	darling: "/portraits/darling.jpg",
	inspector: "/portraits/inspector.jpg",
	urchin: "/portraits/urchin.jpg",
	officer: "/portraits/officer.jpg",
	agent: "/portraits/agent.jpg",
	keeper: "/portraits/keeper.jpg"
};
var QUICK_SKILLS = /* @__PURE__ */ new Set([
	"ancient",
	"occult",
	"mesmerism",
	"investigation",
	"medicine",
	"forensics"
]);
function isCabinet(id) {
	return id === "strongman" || id === "darling" || id === "inspector" || id === "urchin" || id === "officer" || id === "agent" || id === "keeper";
}
function pastEffect(b) {
	const bits = [];
	for (const k of STATS) {
		const n = b.mods[k];
		if (!n) continue;
		bits.push(`${STAT_NAME[k]} ${n > 0 ? "+" : "−"}${Math.abs(n)}`);
	}
	const skills = [...b.skills ?? []];
	if (b.skill) skills.push(b.skill);
	for (const s of skills) bits.push(`${s.n > 0 ? "+" : "−"}${Math.abs(s.n)} ${SKILL_NAME[s.id]}`);
	if (b.clue === "C") bits.push("Starts with: 1 Chart Evidence");
	else if (b.clue === "F") bits.push("Starts with: 1 Forensic Evidence");
	else if (b.clue === "A") bits.push("Starts with: 1 Arcane Evidence");
	else if (b.clue === "T") bits.push("Starts with: 1 Testimony Evidence");
	if (b.purse) bits.push(`Starts with: ${b.purse} shilling${b.purse === 1 ? "" : "s"}`);
	if (b.item === "salts") bits.push("Starts with: Smelling Salts");
	else if (b.item === "lantern") bits.push("Starts with: Lantern");
	else if (b.item === "holy") bits.push("Starts with: Holy Water");
	else if (b.item === "compass") bits.push("Starts with: Pocket Compass");
	else if (b.item === "kit") bits.push("Starts with: Surgeon's Kit");
	else if (b.item === "laudanum") bits.push("Starts with: Laudanum Vial");
	else if (b.item) bits.push("Starts with: a starting item");
	return bits.join(", ");
}
function bandWord(band) {
	return band === 2 ? "Band II" : band === 1 ? "Band I" : "";
}
function traitOf(id) {
	return TRAITS.find((t) => t.id === id);
}
function focusKeys(t) {
	return (t.names ?? []).map((n) => n.stat ? `stat:${n.stat}` : `skill:${n.skill}`);
}
function focusClash(a, b) {
	if (a.kind === b.kind) return false;
	const keys = new Set(focusKeys(a));
	return focusKeys(b).some((k) => keys.has(k));
}
function matchBands(boons, banes) {
	const pool = banes.map((b) => b.band ?? 1);
	const needs = boons.map((b) => b.band ?? 1).sort((a, b) => b - a);
	const used = new Array(pool.length).fill(false);
	for (const need of needs) {
		let pick = -1;
		for (let i = 0; i < pool.length; i++) {
			if (used[i] || pool[i] < need) continue;
			if (pick < 0 || pool[i] < pool[pick]) pick = i;
		}
		if (pick < 0) return false;
		used[pick] = true;
	}
	return true;
}
function cabinetReady(professionId, ids) {
	if (!isCabinet(professionId)) return false;
	const picked = ids.map(traitOf).filter((t) => !!t);
	if (picked.length !== ids.length) return false;
	if (picked.some((t) => t.calling !== professionId)) return false;
	const boons = picked.filter((t) => t.kind === "boon");
	const banes = picked.filter((t) => t.kind === "bane");
	if (boons.length < 1 || boons.length > 2 || banes.length < 1 || banes.length > 2) return false;
	if (boons.length > banes.length) return false;
	if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return false;
	return matchBands(boons, banes);
}
var CORE_LOCK = /* @__PURE__ */ new Set([
	"inspector",
	"urchin",
	"officer",
	"agent",
	"keeper"
]);
function lockedKeys(professionId) {
	const prof = PROF_BY_ID[professionId];
	const keys = /* @__PURE__ */ new Set();
	if (!prof) return keys;
	for (const k of STATS) if (prof.stats[k] >= 7) keys.add(`stat:${k}`);
	for (const [id, n] of Object.entries(prof.skills)) if ((n ?? 0) >= 3) keys.add(`skill:${id}`);
	return keys;
}
function focusLocked(professionId, t) {
	if (!professionId || !CORE_LOCK.has(professionId) || t.kind !== "boon") return false;
	const locked = lockedKeys(professionId);
	return focusKeys(t).some((k) => locked.has(k));
}
function canTakeTrait(professionId, current, id) {
	if (current.includes(id)) return true;
	const t = traitOf(id);
	if (!t) return false;
	if (!isCabinet(professionId)) return current.length < 2 && !t.calling;
	if (t.calling !== professionId || t.kind !== "boon" && t.kind !== "bane") return false;
	if (focusLocked(professionId, t)) return false;
	const picked = [...current, id].map(traitOf).filter((x) => !!x);
	const boons = picked.filter((x) => x.kind === "boon");
	const banes = picked.filter((x) => x.kind === "bane");
	if (boons.length > 2 || banes.length > 2) return false;
	if (t.kind === "boon" && boons.length > 1 && boons.length > banes.length) return false;
	if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return false;
	if (boons.length && banes.length && !matchBands(boons, banes)) return false;
	return true;
}
function cabinetNote(professionId, ids) {
	if (!isCabinet(professionId)) return "";
	const picked = ids.map(traitOf).filter((t) => !!t);
	const boons = picked.filter((t) => t.kind === "boon");
	const banes = picked.filter((t) => t.kind === "bane");
	if (cabinetReady(professionId, ids)) return boons.length === 2 ? "Two boons, two banes. The bands agree." : "One boon and at least one bane. The bands agree.";
	if (!boons.length || !banes.length) return "Choose 1 Boon and 1 Bane. A second Boon is allowed only with a second Bane.";
	if (boons.length > banes.length) return "A second Boon is allowed only when you also take a second Bane.";
	if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return "A Boon and a Bane may not name the same Primary or Skill.";
	if (!matchBands(boons, banes)) return "A Band II Boon requires a Band II Bane.";
	return "The temper is not yet balanced.";
}
function quickStudy(skill) {
	return QUICK_SKILLS.has(skill);
}
function hasQuickStudy(traits) {
	return traits.some((id) => id === "dl-quick" || id === "in-quick" || id === "of-quick" || id === "kp-quick");
}
function trainOffer(professionId, traits, skill, current, siteId) {
	const next = current + 1;
	const start = (professionId ? PROF_BY_ID[professionId]?.skills[skill] : 0) ?? 0;
	const quick = hasQuickStudy(traits) && quickStudy(skill);
	const locked = quick && start >= 3;
	const bethlem = siteId === "L-SB4" && (skill === "mesmerism" || skill === "medicine");
	let off = 0;
	if (quick && !locked) off += 1;
	if (bethlem) off += 1;
	if (off > 1) off = 1;
	return {
		cost: Math.max(1, next - off),
		barred: locked,
		named: off > 0 && quick && !locked,
		bethlem: bethlem && off > 0
	};
}
function traitHint(professionId, current, id) {
	if (!professionId || !isCabinet(professionId) || current.includes(id)) return "";
	if (canTakeTrait(professionId, current, id)) return "";
	const t = traitOf(id);
	if (!t || t.kind !== "bane" || (t.band ?? 1) !== 1) return "";
	const picked = current.map(traitOf).filter((x) => !!x);
	if (!picked.some((b) => b.kind === "boon" && (b.band ?? 1) === 2)) return "";
	const withThis = [...picked, t];
	if (matchBands(withThis.filter((x) => x.kind === "boon"), withThis.filter((x) => x.kind === "bane"))) return "";
	return "Pick a Band II Bane to match your Band II Boon.";
}
var COMPANIONS = [
	{
		id: "eliza",
		name: "Constable Eliza Hart",
		role: "Police",
		home: "L-WC1",
		hire: 3,
		skill: "investigation",
		skillValue: 3,
		text: "Once a day, reroll a failed Perception test.",
		agenda: "Justice for a dead partner."
	},
	{
		id: "margaret",
		name: "Dr. Margaret Hale",
		role: "Physician",
		home: "L-MB3",
		hire: 4,
		skill: "medicine",
		skillValue: 4,
		text: "Rest restores 2 extra Health once a day.",
		agenda: "A cure that does not become a weapon."
	},
	{
		id: "pryce",
		name: "Major Edmund Pryce",
		role: "Officer",
		home: "L-MB2",
		hire: 4,
		skill: "firearms",
		skillValue: 3,
		text: "Your first full success in a confrontation scores 1 extra hit.",
		agenda: "Atonement, paid in cold churches."
	},
	{
		id: "kit",
		name: "Kit Fennick",
		role: "Urchin",
		home: "L-WC1",
		hire: 1,
		skill: "streetwise",
		skillValue: 4,
		text: "Once a day you are told the title of the next card in this district.",
		agenda: "Out of London, then home with coin."
	},
	{
		id: "abel",
		name: "Abel Strand",
		role: "Smuggler",
		home: "L-DL1",
		hire: 3,
		skill: "navigation",
		skillValue: 4,
		text: "River and packet legs are free and 1 Hour shorter.",
		agenda: "A debt that ends in Canton."
	},
	{
		id: "septimus",
		name: "Rev. Septimus Grey",
		role: "Clergy",
		home: "L-WC3",
		hire: 2,
		skill: "occult",
		skillValue: 3,
		text: "Rituals cost 1 fewer Reagent.",
		agenda: "A church that may not survive its secrets."
	},
	{
		id: "quill",
		name: "Mr. Horace Quill",
		role: "Antiquarian",
		home: "L-TC4",
		hire: 3,
		skill: "ancient",
		skillValue: 4,
		text: "+1 Lore while he walks with you.",
		agenda: "A book that should have stayed sealed."
	},
	{
		id: "delphine",
		name: "Miss Delphine Marsh",
		role: "Siren",
		home: "L-SB2",
		hire: 3,
		skill: "seduction",
		skillValue: 4,
		text: "+1 on Society tests.",
		agenda: "A standing the salon cannot refuse."
	},
	{
		id: "gammage",
		name: "Mother Gammage",
		role: "Apothecary",
		home: "L-DL2",
		hire: 2,
		skill: "medicine",
		skillValue: 2,
		text: "Buy Reagents for 1s.",
		agenda: "Burn the dens that fed her."
	},
	{
		id: "rook",
		name: "Mr. Bartholomew Rook",
		role: "Strongman",
		home: "L-DL1",
		hire: 2,
		skill: "intimidation",
		skillValue: 4,
		text: "Once a day he takes 2 Health loss in your place.",
		agenda: "The docks, still standing."
	},
	{
		id: "fane",
		name: "Sir Aubrey Fane",
		role: "Aristocrat",
		home: "L-MB2",
		hire: 5,
		skill: "etiquette",
		skillValue: 4,
		text: "+2 Charm in Mayfair.",
		agenda: "A family name washed cleaner than it is."
	},
	{
		id: "dutt",
		name: "Mr. Haricharan Dutt",
		role: "Surveyor",
		home: "A4",
		hire: 2,
		skill: "navigation",
		skillValue: 4,
		text: "Chart costs are 1 lower.",
		agenda: "Proof the stars, not the sums, are wrong."
	}
];
var PROF_BY_ID = Object.fromEntries(PROFESSIONS.map((p) => [p.id, p]));
var COMP_BY_ID = Object.fromEntries(COMPANIONS.map((c) => [c.id, c]));
function next(seed) {
	let t = seed + 1831565813 >>> 0;
	t = Math.imul(t ^ t >>> 15, t | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return {
		seed: t >>> 0,
		value: ((t ^ t >>> 14) >>> 0) / 4294967296
	};
}
function int(seed, n) {
	if (n <= 1) return {
		seed,
		n: 0
	};
	const r = next(seed);
	return {
		seed: r.seed,
		n: Math.floor(r.value * n)
	};
}
function pick(seed, arr) {
	const r = int(seed, arr.length);
	return {
		seed: r.seed,
		item: arr[r.n]
	};
}
function shuffle(seed, arr) {
	const a = arr.slice();
	let s = seed;
	for (let i = a.length - 1; i > 0; i--) {
		const r = int(s, i + 1);
		s = r.seed;
		const j = r.n;
		const tmp = a[i];
		a[i] = a[j];
		a[j] = tmp;
	}
	return {
		seed: s,
		arr: a
	};
}
function d12(seed) {
	const r = int(seed, 12);
	return {
		seed: r.seed,
		n: r.n + 1
	};
}
function die(seed, faces) {
	const r = int(seed, faces);
	return {
		seed: r.seed,
		n: r.n + 1
	};
}
var ORDER = [
	"normal",
	"tense",
	"blighted",
	"infested",
	"corrupted"
];
var HIDDEN = {
	whitechapel: "L-WCH",
	mayfair: "L-MBH",
	docks: "L-DLH",
	city: "L-TCH",
	southwark: "L-SBH"
};
var WALKS = [
	[
		"whitechapel",
		"city",
		"walk"
	],
	[
		"whitechapel",
		"docks",
		"walk"
	],
	[
		"city",
		"mayfair",
		"walk"
	],
	[
		"city",
		"southwark",
		"walk"
	],
	[
		"mayfair",
		"southwark",
		"walk"
	],
	[
		"docks",
		"southwark",
		"river"
	]
];
var ANT_SITE = {
	prophet: "L-DL3",
	gentleman: "L-MB1",
	lamplighter: "L-TC3",
	hierophant: "A6",
	erebus: "P1",
	doctor: "L-MB3",
	gale: "L-MB1"
};
function clone(v) {
	return JSON.parse(JSON.stringify(v));
}
function clamp(n, a, b) {
	return Math.max(a, Math.min(b, n));
}
var P = (g) => g.players[g.active];
function log(g, text) {
	g.log.unshift({
		day: g.day,
		text
	});
	if (g.log.length > 300) g.log.length = 300;
}
function page(p, day, text) {
	p.journal.unshift({
		day,
		text
	});
	if (p.journal.length > 4e3) p.journal.length = 4e3;
}
function journal(g, p, text) {
	page(p, g.day, text);
	log(g, `${p.name} — ${text}`);
}
function skillOf(p, id) {
	return p.skills[id] ?? 0;
}
function has(p, id) {
	const prof = PROF_BY_ID[p.professionId];
	return prof?.passives.some((x) => x.id === id) || prof?.strength.id === id || p.traits.includes(id);
}
function weak(p, id) {
	return PROF_BY_ID[p.professionId]?.weakness.id === id;
}
function strong(p, id) {
	return PROF_BY_ID[p.professionId]?.strength.id === id || p.traits.includes(id);
}
function siteOf(id) {
	return SITE_BY_ID[id];
}
function areaOf(siteId) {
	return siteOf(siteId).area;
}
function hoursMax(g, p) {
	let h = g.playerCount === 1 ? 7 : 6;
	if ((p.traits.includes("hour") || p.traits.includes("ur-hour") || p.traits.includes("ag-hour")) && (g.day === 1 || g.day === 4 || g.day === 7)) h += 1;
	return h;
}
function evOf(type) {
	if (type === "rookery" || type === "society") return "T";
	if (type === "sacred" || type === "ruin") return "A";
	if (type === "port" || type === "wilderness") return "C";
	return "F";
}
function afterDark(p) {
	return p.hours <= 2;
}
/** Daytime crowd. Abandoned, Infested, and Corrupted never count. Lodging uses this, not the night. */
function crowdByDay(populous, state) {
	return !!populous && state !== "abandoned" && state !== "infested" && state !== "corrupted";
}
/** Crowded for Isolation and the mark. Read from the hours in hand; nothing is stored. */
function crowdNow(site, state, hours) {
	if (!crowdByDay(site.populous, state)) return false;
	if (site.emptiesAfterDark && hours <= 2) return false;
	return true;
}
/** Moon beside Crowded. Stays after the word hides, and hides with Abandoned, Infested, or Corrupted. */
function moonMark(site, state) {
	return !!site.emptiesAfterDark && crowdByDay(site.populous, state);
}
var EMPTY_STREET = "The crowd has gone home. The street is empty now.";
function noteLamp(g, p, before) {
	if (g.phase !== "day" || g.flags.includes("lamplit")) return;
	if (before > 2 && p.hours <= 2) {
		g.flags.push("lamplit");
		log(g, "The lamplighters pass along the cobbles — London is After Dark.");
	}
}
function spendHours(g, p, n) {
	const before = p.hours;
	p.hours = Math.max(0, before - n);
	noteLamp(g, p, before);
}
function carryLimit(p) {
	return p.traits.includes("sm-mule") ? 5 : 4;
}
function reflectionHere(siteId) {
	const s = siteOf(siteId);
	if (s.type === "port") return true;
	const blob = `${s.name} ${s.actionName}`.toLowerCase();
	return blob.includes("foreshore") || blob.includes("cistern") || blob.includes("salon");
}
function knownToPeelers(g, p) {
	if (!p.traits.includes("sm-peelers")) return;
	const box = g.infamy.whitechapel ?? {};
	g.infamy.whitechapel = box;
	if ((box[p.id] ?? 0) < 1) box[p.id] = 1;
	journal(g, p, "Known to the Peelers: Whitechapel. Start with 1 Infamy in Whitechapel.");
}
function isolated(g, p) {
	const s = siteOf(p.site);
	const st = g.sites[p.site]?.state;
	if (crowdNow(s, st, p.hours)) return false;
	if (p.companion) return false;
	if (g.players.some((o) => o.alive && o.id !== p.id && o.site === p.site && !o.atSea)) return false;
	if (has(p, "never_isolated_wc") && s.area === "whitechapel") return false;
	if (strong(p, "s_polar") && s.area === "polar") return false;
	return true;
}
function safeHere(g, p) {
	if (p.atSea) return true;
	const st = g.sites[p.site]?.state;
	const s = siteOf(p.site);
	if (s.id === "L-WC1") return true;
	if (st === "sanctified") return true;
	if (p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site || h === "agency" && s.area !== "whitechapel" && !isLondon(s.area) && s.holding)) return true;
	if (p.flags.includes("anchor")) return true;
	if (s.type === "ruin") return false;
	if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return true;
	const free = skillOf(p, "streetwise") >= 4 && (s.type === "rookery" || s.type === "port");
	if (s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted" && (free || p.shillings >= 1 || s.id === "L-WC1")) return true;
	return false;
}
function payLodging(g, p) {
	const s = siteOf(p.site);
	const st = g.sites[p.site]?.state;
	if (p.atSea || st === "sanctified" || p.flags.includes("anchor")) return 0;
	if (p.holdings.length && p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site)) return 0;
	if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return 0;
	if (s.id === "L-WC1") return 0;
	if (skillOf(p, "streetwise") >= 4 && (s.type === "rookery" || s.type === "port")) return 0;
	if (s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted") {
		loseMoney(p, 1);
		return 1;
	}
	return 0;
}
function professionXp(prof) {
	const net = STATS.reduce((n, k) => n + prof.stats[k] - 5, 0);
	const sk = Object.values(prof.skills).reduce((a, b) => a + (b ?? 0), 0);
	const inc = prof.income === 4 ? 2 : prof.income === 2 ? -2 : 0;
	const raw = Math.max(0, (13 - (2 * net + sk + inc)) * 2);
	if (raw < 2 && (prof.id === "officer" || prof.id === "captain" || prof.id === "medium" || prof.id === "novelist")) return 2;
	return raw;
}
function dreadBand(terror) {
	if (terror >= 8) return "high";
	if (terror >= 4) return "mid";
	return "low";
}
/** Morning Chronicle mood. Dry, then uneasy, then quiet dread. */
function chronicleMood(terror) {
	const band = dreadBand(terror);
	if (band === "high") return "The light fails. London does not speak. It only closes in.";
	if (band === "mid") return "The lamps hesitate. The paper is damp. Do not linger.";
	return "The streets are observed in the ordinary way. The ink is dry, and the lamps burn steady.";
}
/** Dusk transition. Not a telegram heading. */
function duskFrame(terror) {
	const band = dreadBand(terror);
	if (band === "high") return "Dusk. One lamp left. The city is quiet, and very close.";
	if (band === "mid") return "Dusk comes too fast. The lamps waver. Keep moving.";
	return "Dusk settles in the ordinary way. The lamps are lit, and the city keeps its distance.";
}
/** Street flavor, keeping the district's own sentence and adding the terror tone. */
function streetFrame(base, terror) {
	const band = dreadBand(terror);
	const tail = band === "high" ? "The street has gone quiet. It is closing in." : band === "mid" ? "The street will not hold still." : "The note is dry. The street keeps its usual face.";
	return base ? `${base} ${tail}` : tail;
}
var HEARTS = [
	"H1",
	"H2",
	"H3"
];
var GLOBALS = [
	"G1",
	"G2",
	"G3"
];
function pickScenario(seed, ids, avoid) {
	const pool = avoid ? ids.filter((id) => id !== avoid) : [...ids];
	return pick(seed, pool.length ? pool : [...ids]);
}
/** Random Heart, Doom Abroad, or both. Skips the last played id when another remains. */
function rollScenarios(seed, heart, global, last) {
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
	return {
		seed: s,
		heartId,
		globalId
	};
}
/** Dawn 1 and THE WORLD. Names the scenarios. Adds no penalty. */
function worldLine(g) {
	const heart = IMP_BY_ID[g.heartId];
	const abroad = IMP_BY_ID[g.globalId];
	return `THE WORLD. ${heart ? `${heart.name}. ${heart.epithet}` : "A heart in London."} ${abroad ? `${abroad.name}. ${abroad.epithet}` : "A doom abroad."}`;
}
function fresh(seed = (Date.now() ^ 2654435769) >>> 0) {
	return {
		version: 1,
		displayVersion: "1.324",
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
		weather: {
			id: "fog",
			daysLeft: 3
		},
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
		rows: {
			market: [],
			commissions: [],
			companions: []
		},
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
		flags: []
	};
}
function patch(g, partial) {
	return {
		...clone(g),
		...partial
	};
}
var CALLING_PASTS = {
	scholar: ["disgraced", "missionary"],
	inspector: [
		"in-clerk",
		"in-sergeant",
		"chainman",
		"sv-disgraced"
	],
	surgeon: ["widowed", "orphan"],
	vicar: ["missionary", "widowed"],
	occultist: ["mesmer", "disgraced"],
	urchin: [
		"ur-mudlark",
		"ur-runaway",
		"ur-foundling",
		"ur-scholar"
	],
	reporter: ["disgraced", "peer"],
	officer: [
		"of-quarter",
		"of-topo",
		"of-widowed",
		"sv-disgraced"
	],
	medium: ["mesmer", "widowed"],
	antiquarian: ["peer", "missionary"],
	apothecary: ["orphan", "disgraced"],
	agent: [
		"ag-runner",
		"ag-lloyd",
		"ur-foundling",
		"ag-mesmer"
	],
	keeper: [
		"kp-hanwell",
		"kp-clerk",
		"of-widowed",
		"sv-disgraced"
	],
	smuggler: ["rookery", "veteran"],
	darling: [
		"dl-banker",
		"dl-aunt",
		"dl-mission",
		"gamekeeper"
	],
	novelist: ["widowed", "mesmer"],
	barrister: ["peer", "disgraced"],
	siren: ["peer", "rookery"],
	strongman: [
		"sm-lighter",
		"sm-prize",
		"sm-orphan",
		"chainman"
	],
	captain: ["veteran", "missionary"],
	aristocrat: ["peer", "widowed"]
};
function blankDraft(g) {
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
	const prof = PROFESSIONS[0];
	const dealt = [
		b1.item,
		b2.item,
		b3.item
	];
	return {
		step: "name",
		name: "",
		professionId: null,
		backOptions: [backs.arr[0], backs.arr[1]],
		backId: null,
		traitOptions: dealt,
		dealt,
		traitIds: [],
		added: {},
		xp: professionXp(prof),
		xpSpent: 0
	};
}
function beginCreation(g0) {
	const g = clone(g0);
	g.screen = "create";
	g.createIndex = 0;
	g.draft = blankDraft(g);
	g.draft.xp = 0;
	return g;
}
function draftName(g0, name) {
	const g = clone(g0);
	if (g.draft) g.draft.name = name.slice(0, 32);
	return g;
}
function draftProf(g0, id) {
	const g = clone(g0);
	const d = g.draft;
	if (!d) return g;
	if (!id) {
		d.professionId = null;
		d.backId = null;
		return g;
	}
	if (g.players.some((p) => p.professionId === id)) return g;
	d.professionId = id;
	d.hint = void 0;
	const prof = PROF_BY_ID[id];
	d.name = d.name.trim() ? d.name : prof.sample;
	const pasts = CALLING_PASTS[id] ?? ["widowed", "veteran"];
	d.backOptions = [...pasts];
	if (d.backId && !pasts.includes(d.backId)) d.backId = null;
	if (isCabinet(id)) {
		d.traitOptions = TRAITS.filter((t) => t.calling === id).map((t) => t.id);
		d.traitIds = d.traitIds.filter((t) => d.traitOptions.includes(t) && canTakeTrait(id, d.traitIds.filter((x) => x !== t), t));
	} else {
		const dealt = (d.dealt ?? d.traitOptions).filter((t) => !TRAITS.find((x) => x.id === t)?.calling);
		d.traitOptions = dealt;
		d.traitIds = d.traitIds.filter((t) => dealt.includes(t));
	}
	const spent = Object.entries(d.added).reduce((n, [k, v]) => {
		const base = prof.skills[k] ?? 0;
		let cost = 0;
		for (let i = 1; i <= (v ?? 0); i++) cost += base + i;
		return n + cost;
	}, 0);
	d.xp = professionXp(prof);
	d.xpSpent = Math.min(spent, d.xp);
	if (d.xpSpent > d.xp) d.added = {};
	return g;
}
function draftBack(g0, id) {
	const g = clone(g0);
	if (g.draft) g.draft.backId = id;
	return g;
}
function draftTrait(g0, id) {
	const g = clone(g0);
	const d = g.draft;
	if (!d) return g;
	if (!canTakeTrait(d.professionId, d.traitIds, id)) {
		d.hint = traitHint(d.professionId, d.traitIds, id) || void 0;
		return g;
	}
	d.hint = void 0;
	if (d.traitIds.includes(id)) d.traitIds = d.traitIds.filter((t) => t !== id);
	else d.traitIds = [...d.traitIds, id];
	return g;
}
function draftStep(g0, step) {
	const g = clone(g0);
	if (!g.draft) return g;
	if (g.flags.includes("heir") && !g.draft.backId && (step === "temper" || step === "train" || step === "confirm")) return g;
	g.draft.step = step;
	return g;
}
function draftClearTrain(g0) {
	const g = clone(g0);
	if (!g.draft) return g;
	g.draft.added = {};
	g.draft.xpSpent = 0;
	return g;
}
function draftAddSkill(g0, id) {
	const g = clone(g0);
	const d = g.draft;
	if (!d?.professionId) return g;
	const prof = PROF_BY_ID[d.professionId];
	if (id === BACKSTORIES.find((b) => b.id === d.backId)?.skill?.id) return g;
	const base = prof.skills[id] ?? 0;
	const add = d.added[id] ?? 0;
	if (base + add >= 10) return g;
	const cost = base + add + 1;
	if (d.xpSpent + cost > d.xp) return g;
	d.added[id] = add + 1;
	d.xpSpent += cost;
	return g;
}
function emptyUsed() {
	return {
		site: false,
		siteIds: [],
		decline: false,
		reroll: false,
		substitute: false,
		primary: false,
		confidence: false,
		rite: false,
		occultClue: false,
		soak: false,
		dose: false,
		healTax: false
	};
}
function siteUsedToday(p) {
	return (p.used.siteIds ?? (p.used.site ? [p.site] : [])).includes(p.site);
}
function markSiteUsed(p) {
	const ids = p.used.siteIds ?? [];
	if (!ids.includes(p.site)) ids.push(p.site);
	p.used.siteIds = ids;
	p.used.site = false;
}
function makePlayer(g, d, index) {
	const prof = PROF_BY_ID[d.professionId];
	const back = BACKSTORIES.find((b) => b.id === d.backId);
	const stats = { ...prof.stats };
	for (const k of STATS) stats[k] = clamp(stats[k] + (back.mods[k] ?? 0), 1, 10);
	const skills = { ...prof.skills };
	for (const [k, v] of Object.entries(d.added)) skills[k] = (skills[k] ?? 0) + (v ?? 0);
	const skillPen = {};
	const shift = (id, n) => {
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
	const items = [];
	if (back.item) {
		const def = ITEMS.find((i) => i.id === back.item);
		if (def) items.push({
			id: def.id,
			uses: def.uses
		});
	}
	const made = {
		id: `p${index + 1}`,
		name: d.name.trim() || prof.sample,
		professionId: prof.id,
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
		evidence: {
			T: back.clue === "T" ? 1 : 0,
			F: back.clue === "F" ? 1 : 0,
			A: back.clue === "A" ? 1 : 0,
			C: back.clue === "C" ? 1 : 0
		},
		reagents: 0,
		items,
		relics: [],
		holdings: [],
		contacts: 0,
		companion: null,
		traits: d.traitIds.slice(),
		pastId: d.backId ?? void 0,
		...Object.keys(skillPen).length ? { skillPen } : {},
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
		atSea: false
	};
	journal(g, made, `${back.name}. ${pastEffect(back)}.`);
	return made;
}
function confirmInvestigator(g0) {
	const g = clone(g0);
	if (!g.flags.includes("heir") && g.players.length >= g.playerCount && g.players.length > 0) {
		if (Object.keys(g.sites).length === 0) return boot(g);
		g.screen = "play";
		g.draft = null;
		if (!g.modal && g.phase === "dawn") g.modal = {
			kind: "dawn",
			lines: ["The lamp is lit. The day can begin."]
		};
		return g;
	}
	const d = g.draft;
	if (!d?.professionId || !d.backId || !d.name.trim()) return g;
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
		g.draft.step = "name";
		return g;
	}
	return boot(g);
}
var CORDON_DAWN = "The Fever Cordon. By order of the Board of Health, the river police have closed Docks & Limehouse until the fever passes. No one is to cross the cordon on foot without good cause.";
var BANKS_DAWN = "A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?";
function seasonCard(season) {
	if (season === "cordon") return {
		name: "Season: The Fever Cordon",
		month: "April 1856",
		rule: "The river is under quarantine. Walking into Docks & Limehouse costs 1 extra Hour (still only 1 in fog or rain). A hansom cab gets through. The Limehouse Opium Den starts Abandoned, so its doors are shut.",
		dawn: CORDON_DAWN,
		stamp: "The Fever Cordon",
		state: "Abandoned",
		stateRule: "Abandoned: the doors are shut. No crowd gathers here."
	};
	if (season === "banks") return {
		name: "Season: A Run on the Banks",
		month: "March 1856",
		rule: "The City is Fearful. The Bank will lend you 9s, which you repay as 12s. A loan left unpaid costs 6 VP.",
		dawn: BANKS_DAWN,
		stamp: "A Run on the Banks",
		state: "Fearful",
		stateRule: "Fearful: +2 Peril on Charm tests. Investigate draws 2, keeps 1."
	};
	return null;
}
function seasonStamp(season) {
	return seasonCard(season)?.stamp ?? "";
}
function pushSeasonDawn(g, lines) {
	if (g.day !== 1) return;
	const line = seasonCard(g.season)?.dawn;
	if (line && !lines.includes(line)) lines.push(line);
}
function someoneStartsAt(g, siteId) {
	return g.players.some((p) => PROF_BY_ID[p.professionId]?.start === siteId);
}
function applyCordon(g) {
	if (someoneStartsAt(g, "L-DL2")) return;
	const den = g.sites["L-DL2"];
	if (!den || den.state !== "tense") return;
	den.state = "abandoned";
	if (!g.flags.includes("season-setup:cordon")) g.flags.push("season-setup:cordon");
}
function undoCordon(g) {
	if (!g.flags.includes("season-setup:cordon")) return;
	const den = g.sites["L-DL2"];
	if (den?.state === "abandoned") den.state = "tense";
	g.flags = g.flags.filter((f) => f !== "season-setup:cordon");
}
function applyBanks(g) {
	if (g.moods.city !== "tense") return;
	g.moods.city = "fearful";
	if (!g.flags.includes("season-setup:banks")) g.flags.push("season-setup:banks");
}
function undoBanks(g) {
	if (!g.flags.includes("season-setup:banks")) return;
	if (g.moods.city === "fearful") g.moods.city = "tense";
	g.flags = g.flags.filter((f) => f !== "season-setup:banks");
}
function assignSeason(g, season) {
	if (g.season === "cordon") undoCordon(g);
	else if (g.season === "banks") undoBanks(g);
	if (season === "cordon") {
		g.season = "cordon";
		applyCordon(g);
	} else if (season === "banks") {
		g.season = "banks";
		applyBanks(g);
	} else delete g.season;
}
function drawSeason(g) {
	assignSeason(g, (g.seed >>> 0 & 1) === 0 ? "cordon" : "banks");
}
function grantLoan(g, p) {
	if (p.loan !== 0) return [];
	if (g.season === "banks") {
		p.shillings += 9;
		p.floated = (p.floated ?? 0) + 9;
		p.loan = 12;
		p.loanDue = 6;
		return ["A loan of 9s. Twelve are owed."];
	}
	p.shillings += 6;
	p.floated = (p.floated ?? 0) + 6;
	p.loan = 8;
	p.loanDue = 4;
	return ["A loan of 6s. Eight are owed."];
}
function boot(g) {
	for (const s of SITES) {
		g.sites[s.id] = {
			state: s.start,
			ward: false,
			echo: false,
			manifestation: null,
			slots: []
		};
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
	g.weather = {
		id: w.item.id,
		daysLeft: w.item.days
	};
	const areas = [
		"whitechapel",
		"mayfair",
		"city",
		"docks",
		"southwark",
		"europe",
		"asia",
		"africa",
		"north_america",
		"south_america",
		"oceania",
		"polar",
		"street"
	];
	const buckets = {};
	for (const a of areas) buckets[a] = [];
	for (const card of ENCOUNTERS) {
		const key = card.site ?? card.area;
		(buckets[key] ??= []).push(card.id);
	}
	for (const [key, ids] of Object.entries(buckets)) {
		const cards = shuffle(g.seed, ids);
		g.seed = cards.seed;
		g.decks[key] = cards.arr;
		g.discards[key] = [];
	}
	const items = shuffle(g.seed, ITEMS.flatMap((i) => i.id === "compass" ? [i.id] : [i.id, i.id]));
	g.seed = items.seed;
	g.itemDeck = items.arr;
	g.rows.market = take(g, g.itemDeck, 4);
	tidyMarket(g, true);
	const comm = shuffle(g.seed, COMMISSIONS.map((c) => c.id));
	g.seed = comm.seed;
	g.commissionDeck = comm.arr;
	g.rows.commissions = take(g, g.commissionDeck, g.playerCount === 4 ? 4 : 3);
	const comps = shuffle(g.seed, COMPANIONS.map((c) => c.id));
	g.seed = comps.seed;
	g.relicDeck = shuffle(g.seed, RELICS.map((r) => r.id)).arr;
	g.seed = g.seed;
	const compDeck = comps.arr;
	g.rows.companions = compDeck.splice(0, g.playerCount === 4 ? 4 : 3);
	g.decks.companions = compDeck;
	if (g.playerCount === 1 && g.players[0] && g.rows.companions[0]) {
		const id = g.rows.companions.shift();
		g.players[0].companion = {
			id,
			bond: 1,
			emotion: "calm"
		};
		journal(g, g.players[0], `${COMP_BY_ID[id]?.name ?? "Someone"} takes the other chair. Bond is already a little more than nothing.`);
	}
	g.imperatives = [{
		id: g.heartId,
		stage: 0,
		parts: [],
		clock: 0,
		seals: {}
	}, {
		id: g.globalId,
		stage: 0,
		parts: [],
		clock: 0,
		seals: {}
	}];
	for (const imp of g.imperatives) {
		const def = IMP_BY_ID[imp.id];
		g.antagonists.push({
			id: def.antagonist,
			site: ANT_SITE[def.antagonist] ?? "L-DL3",
			progress: 0,
			gone: 0
		});
	}
	refillPressures(g);
	const opening = take(g, g.commissionDeck, 2);
	g.modal = {
		kind: "opening",
		options: [opening[0] ?? "C4", opening[1] ?? "C8"]
	};
	g.screen = "play";
	g.phase = "dawn";
	log(g, "Spring, 1856. The fog is already practicing.");
	for (const pl of g.players) knownToPeelers(g, pl);
	drawSeason(g);
	return g;
}
function take(g, deck, n) {
	const out = [];
	for (let i = 0; i < n && deck.length; i++) out.push(deck.shift());
	return out;
}
function loseMoney(p, n) {
	const spend = Math.min(p.shillings, Math.max(0, n));
	const fromFloat = Math.min(p.floated ?? 0, spend);
	if (fromFloat) p.floated = (p.floated ?? 0) - fromFloat;
	p.shillings = Math.max(0, p.shillings - n);
}
function caseSets(p) {
	const charts = p.evidence.C + (p.relics.includes("quipu") ? 1 : 0);
	return Math.min(p.evidence.T, p.evidence.F, p.evidence.A, charts);
}
function setsAfterCost(p, c) {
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
function breaksCasebook(p, c) {
	if (!c || !((c.T ?? 0) || (c.F ?? 0) || (c.A ?? 0) || (c.C ?? 0))) return false;
	return caseSets(p) > 0 && setsAfterCost(p, c) < caseSets(p);
}
var CASE_WARN = "Spending this breaks your complete Casebook set (−5 VP).";
function evidenceKind(key) {
	if (key === "T") return "Testimony";
	if (key === "F") return "Forensic";
	if (key === "A") return "Arcane";
	return "Chart";
}
function gainEv(g, p, key, n) {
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
			if (p.traits.includes("dead") && s.type === "necropolis") {}
			if (weak(p, "w_testimony_sanity") && !p.flags.includes("t-tax")) {
				p.flags.push("t-tax");
				const before = p.sanity;
				hurt(g, p, 0, 1);
				if (p.sanity !== before) log(g, `${p.name}'s first Testimony today costs −${before - p.sanity} Sanity. Now ${p.sanity}/${p.maxSanity}.`);
			}
		}
		const gained = caseSets(p) - beforeSets;
		for (let i = 0; i < gained; i++) noteCause(p, "casebooks", 5, "+5 VP: your Casebook set is complete");
	} else {
		p.evidence[key] = Math.max(0, p.evidence[key] + n);
		const lost = beforeSets - caseSets(p);
		if (lost > 0) {
			const kind = evidenceKind(key);
			for (let i = 0; i < lost; i++) {
				noteCause(p, "casebooks", -5, "−5 VP: your Casebook set is no longer complete");
				log(g, `You spent the last ${kind}, and the Casebook fell open. A complete set is worth more than any single answer: −5.`);
			}
		}
	}
}
function canPay(p, c) {
	if (!c) return true;
	if ((c.s ?? 0) > p.shillings) return false;
	if ((c.T ?? 0) > p.evidence.T) return false;
	if ((c.F ?? 0) > p.evidence.F) return false;
	if ((c.A ?? 0) > p.evidence.A) return false;
	if ((c.C ?? 0) > chartHave(p)) return false;
	if ((c.R ?? 0) > p.reagents) return false;
	return true;
}
function chartHave(p) {
	return p.evidence.C + (p.relics.includes("franklin") ? 2 : 0) + (p.companion?.id === "dutt" ? 1 : 0);
}
function describePaid(c) {
	if (!c) return "";
	const bits = [];
	if (c.s) bits.push(`${c.s}s`);
	if (c.T) bits.push(`${c.T} Testimony`);
	if (c.F) bits.push(`${c.F} Forensic`);
	if (c.A) bits.push(`${c.A} Arcane`);
	if (c.C) bits.push(`${c.C} Chart`);
	if (c.R) bits.push(`${c.R} Reagent${c.R === 1 ? "" : "s"}`);
	return bits.join(" and ");
}
function shelterHere(p) {
	const type = siteOf(p.site).type;
	return type === "institution" || type === "society" || type === "sacred";
}
function extendedFallout(g, p, hours) {
	if (hours < 2 || g.phase !== "day") return [];
	const notes = [];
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
function spillExtended(g, p, hours) {
	const notes = extendedFallout(g, p, hours);
	for (const n of notes) {
		if (/^Terror \d+ →/.test(n) || /^Terror holds at/.test(n)) continue;
		log(g, n);
	}
	return notes;
}
function extendedRisk(g, hours) {
	if (hours < 2 || g.phase !== "day") return "";
	const p = P(g);
	if (!p) return "";
	const bits = [];
	if (g.weather.id === "storm") bits.push("Storm: 1 in 6 Terror +1");
	if (g.weather.id === "smog" && !shelterHere(p)) bits.push("Smog: −1 Health outside shelter");
	return bits.length ? ` ${bits.join(". ")}.` : "";
}
function payToll(g, p, toll) {
	const notes = [];
	if (toll.hours) {
		spendHours(g, p, toll.hours);
		notes.push(`−${toll.hours} hour${toll.hours === 1 ? "" : "s"}`);
		log(g, `${p.name} spends ${toll.hours} hour${toll.hours === 1 ? "" : "s"}. Hours left ${p.hours}.`);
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
		if (strong(p, "s_reagent_heal")) {
			const before = p.health;
			heal(p, 1, 0);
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
function tollAffordable(p, toll) {
	if ((toll.hours ?? 0) > p.hours) return false;
	if ((toll.shillings ?? 0) > p.shillings) return false;
	if ((toll.reagents ?? 0) > p.reagents) return false;
	if ((toll.arcane ?? 0) > p.evidence.A) return false;
	if (toll.spend && !canPay(p, toll.spend)) return false;
	return true;
}
function pay(g, p, c) {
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
function hurt(g, p, health, sanity, flat = false) {
	if (health > 0) {
		let h = health;
		if ((has(p, "soak") || p.companion?.id === "rook") && !p.used.soak && h > 0) {
			const cut = Math.min(2, h);
			h -= cut;
			p.used.soak = true;
			log(g, has(p, "soak") ? `The body shrugs off ${cut} Health. Once today.` : `Mr. Bartholomew Rook takes ${cut} of the Health. Once today.`);
		}
		if (p.relics.includes("canopic") && !p.flags.includes("canopic-used") && h > 0) {
			const ignored = h;
			p.flags.push("canopic-used");
			h = 0;
			const line = `The Canopic Jar ignores ${ignored} Health. Once per Act.`;
			log(g, line);
			journal(g, p, line);
		}
		p.health = clamp(p.health - h, 0, p.maxHealth);
	}
	if (sanity > 0) {
		let s = sanity;
		if (!flat && isolated(g, p)) s += 1;
		if (p.flags.includes("salts") && s > 0) {
			const prevented = 1;
			s = Math.max(0, s - prevented);
			p.flags = p.flags.filter((f) => f !== "salts");
			log(g, `Smelling salts prevent ${prevented} Sanity.`);
		}
		p.sanity = clamp(p.sanity - s, 0, p.maxSanity);
		if (p.sanity <= 5) p.revealed = true;
		if (p.sanity <= 3) p.flags.push("phobia");
	}
	if (health < 0) p.health = clamp(p.health - health, 0, p.maxHealth);
	if (sanity < 0) p.sanity = clamp(p.sanity - sanity, 0, p.maxSanity);
}
function heal(p, health = 0, sanity = 0) {
	if (health > 0) p.health = clamp(p.health + health, 0, p.maxHealth);
	if (sanity > 0) p.sanity = clamp(p.sanity + sanity, 0, p.maxSanity);
	if (p.sanity >= 7) p.flags = p.flags.filter((f) => f !== "phobia");
}
function addTaint(g, p, n) {
	const before = p.taint;
	p.taint += n;
	if (weak(p, "w_taint_sanity")) hurt(g, p, 0, n);
	for (const mark of [
		3,
		6,
		9
	]) if (before < mark && p.taint >= mark) addTerror(g, 1, `${p.name} has gone too far into the stain.`);
}
function blockedCount(g) {
	const key = g.flags.find((f) => f.startsWith("terror-blocked:"));
	return key ? Number(key.slice(15)) || 0 : 0;
}
function addBlocked(g, n) {
	if (n <= 0) return;
	const next = blockedCount(g) + n;
	g.flags = g.flags.filter((f) => !f.startsWith("terror-blocked:"));
	g.flags.push(`terror-blocked:${next}`);
}
function capSentence(g) {
	const n = blockedCount(g);
	return n > 0 ? `The night's Terror was capped at +4 (${n} extra blocked).` : "The night's Terror was capped at +4.";
}
function rewriteCap(g) {
	const sentence = capSentence(g);
	const re = /The night's Terror was capped at \+4(?: \(\d+ extra blocked\))?\./g;
	for (const entry of g.nightLog) entry.text = entry.text.replace(re, sentence);
	for (const entry of g.log) entry.text = entry.text.replace(re, sentence);
}
function addTerror(g, n, why) {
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
	if (g.phase === "day") g.notice = line;
	if (prev < 5 && g.terror >= 5) {
		for (const s of SITES) if (s.type === "institution" && g.sites[s.id]?.state === "normal") g.sites[s.id].state = "tense";
		if (!g.flags.includes("city-noticed")) {
			g.flags.push("city-noticed");
			const line = g.terror === 5 ? "The city notices. Terror has reached 5. Every quiet institution goes tense." : "The city notices. Every quiet institution goes tense.";
			log(g, line);
			if (g.phase === "night") g.flags.push("city-notice-pending");
			else g.notice = line;
		}
	}
	if (prev < 8 && g.terror >= 8 || prev < 12 && g.terror >= 12) {
		for (const p of g.players) if (p.companion) stepEmotion(p, -1);
	}
	if (g.terror >= 15) {
		if (!g.flags.some((f) => f.startsWith("doom:"))) g.flags.push(`doom:${why}`);
	} else g.flags = g.flags.filter((f) => !f.startsWith("doom:"));
	return line;
}
function sayHold(g, why) {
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
function clockSnap(g) {
	const clocks = {};
	for (const imp of g.imperatives) clocks[imp.id] = imp.clock;
	return clocks;
}
function cleanRise(why) {
	return why.replace(/Terror rises, and /g, "").replace(/Terror rises\./g, "").replace(/Terror rises/g, "").replace(/\s{2,}/g, " ").replace(/\s+\./g, ".").trim();
}
function withMoves(g, beforeTerror, beforeClocks, text) {
	let out = text.trim();
	if (!/Terror holds at/.test(out) && g.terror !== beforeTerror && !/Terror \d+ → \d+/.test(out)) {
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
		if (prev === void 0 || prev === imp.clock) continue;
		const arrow = `${prev}/6 → ${imp.clock}/6`;
		if (out.includes(arrow)) continue;
		const name = IMP_BY_ID[imp.id]?.name ?? "A doom";
		out = `${out}${out ? " " : ""}${name} ${arrow}.`;
	}
	return out.replace(/\s{2,}/g, " ").trim();
}
var BREACH_PROMPT = "A breach. Choose a connected site to worsen.";
function breachSites(g, from) {
	const origin = siteOf(from);
	const marks = {};
	const picks = [];
	const push = (id, mark) => {
		if (!id || id === from || picks.includes(id) || picks.length >= 4) return;
		if (siteOf(id).hidden && !g.hidden[id]) return;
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
	if (picks.length < 2 && isLondon(origin.area)) for (const [a, b] of WALKS) {
		const dest = origin.area === a ? b : origin.area === b ? a : null;
		if (!dest || !isLondon(dest)) continue;
		for (const s of SITES) if (s.area === dest) push(s.id);
	}
	if (picks.length < 2 && !isLondon(origin.area)) for (const e of EDGES) {
		if (!(siteOf(e.a).city === origin.city || siteOf(e.b).city === origin.city)) continue;
		if (e.type !== "rail" && e.type !== "expedition" && e.type !== "street") continue;
		const other = siteOf(e.a).city === origin.city ? e.b : e.a;
		const there = siteOf(other);
		if (isLondon(there.area) || there.city === origin.city) continue;
		push(other, e.type === "rail" ? "the rail" : e.type === "expedition" ? "the expedition road" : "the street between them");
		if (picks.length >= 2) break;
	}
	if (picks.length < 2) for (const s of local) {
		if (g.sites[s.id]?.state !== "corrupted") continue;
		push(s.id, "+1 Terror, no spread");
		if (picks.length >= 2) break;
	}
	const corruptedOnly = picks.length > 0 && picks.every((id) => g.sites[id]?.state === "corrupted");
	if (picks.length < 2 || corruptedOnly) return {
		sites: [],
		marks: {}
	};
	return {
		sites: picks.slice(0, 4),
		marks
	};
}
function queueBreach(g, from, why) {
	const origin = from || "";
	if (!origin) return;
	g.breached ??= [];
	const rt = g.sites[origin];
	const cause = why || "The corruption will not stay put.";
	let cmd;
	if (rt?.ward) {
		rt.ward = false;
		cmd = {
			t: "choice",
			prompt: "",
			sites: [],
			from: origin,
			why: cause,
			closed: "ward"
		};
	} else {
		if (g.breached.includes(origin)) return;
		g.breached.push(origin);
		const { sites, marks } = breachSites(g, origin);
		if (sites.length < 2) cmd = {
			t: "choice",
			prompt: BREACH_PROMPT,
			sites: [],
			from: origin,
			why: cause,
			closed: "nowhere"
		};
		else cmd = {
			t: "choice",
			prompt: BREACH_PROMPT,
			sites,
			from: origin,
			why: cause,
			marks
		};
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
function queueBreaches(g, items) {
	for (const item of items) queueBreach(g, item.from, item.why);
}
function sealNight(g, terrorBefore, clocksBefore, logBefore) {
	for (let i = logBefore; i < g.nightLog.length; i++) {
		const entry = g.nightLog[i];
		entry.text = withMoves(g, terrorBefore, clocksBefore, entry.text);
	}
	if (g.flags.includes("city-notice-pending")) {
		g.flags = g.flags.filter((f) => f !== "city-notice-pending");
		const line = g.terror === 5 ? "The city notices. Terror has reached 5. Every quiet institution goes tense." : "The city notices. Every quiet institution goes tense.";
		g.nightLog.push({
			title: "The city notices",
			text: line
		});
	}
	settleQuiet(g);
	const terrorMoved = g.terror !== (g.nightBase ?? g.terror) || g.nightLog.some((l) => /Terror \d+ → \d+/.test(l.text));
	const breached = g.nightLog.some((l) => l.title === "Breach" || l.title === "Ward" || /Breach at /.test(l.text)) || (g.breached?.length ?? 0) > 0;
	if (terrorMoved || breached) for (const entry of g.nightLog) {
		if (!/A quiet night/.test(entry.text)) continue;
		entry.text = entry.text.replace(/this night is not quiet is not a safe one\.?/gi, "this night is not a quiet one.").replace(/A quiet night is not a safe one\./g, "The roll was high. This night is not a quiet one.").replace(/A quiet night\./g, "The roll was high.").replace(/\s{2,}/g, " ").trim();
	}
}
function settleQuiet(g) {
	if (!(g.terror !== (g.nightBase ?? g.terror))) return;
	for (const entry of g.nightLog) {
		if (!/The city is quiet/.test(entry.text)) continue;
		const next = entry.text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
		entry.text = next || (entry.title === "Pressures" ? "Nothing is due." : entry.title === "Antagonists" ? "No one moves." : next);
	}
}
function doomNow(g) {
	if (g.result) return g;
	if (g.terror < 15 && !g.flags.some((f) => f.startsWith("doom:"))) return null;
	settleQuiet(g);
	g.nightQ = [];
	return finish(g, true, [
		"Terror reached 15. London is lost.",
		terrorChronicle(g),
		doomWhy(g)
	].filter(Boolean).join(" "));
}
function terrorChronicle(g) {
	const bits = [];
	for (const entry of g.nightLog) {
		const found = entry.text.match(/Terror \d+ → \d+ \([+−]\d+\)/g) ?? [];
		for (const bit of found) if (!bits.includes(bit)) bits.push(bit.endsWith(".") ? bit : `${bit}.`);
		if (/Terror holds at the night's limit/.test(entry.text) && !bits.some((b) => b.includes("night's limit"))) bits.push("Terror holds at the night's limit.");
	}
	return bits.join(" ");
}
function doomWhy(g) {
	const flag = g.flags.find((f) => f.startsWith("doom:"));
	return flag ? flag.slice(5) : null;
}
function omenRate(g) {
	let rate = g.terror >= 13 ? 4 : g.terror >= 10 ? 3 : g.terror >= 5 ? 2 : 1;
	if (g.day <= 5) rate = Math.max(rate, 2);
	if (g.day >= 7 && g.day <= 8) rate = Math.max(1, rate - 1);
	return rate;
}
var vpStack = [];
function vpKey(label) {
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
function vpParts(g, id) {
	const p = g.players.find((x) => x.id === id);
	if (!p) return {};
	const rows = scorePlayer(g, p, !!g.result?.defeat, !!g.result && !g.result.defeat);
	const out = {};
	for (const row of rows) {
		const key = vpKey(row.label);
		out[key] = (out[key] ?? 0) + row.vp;
	}
	return out;
}
function noteCause(p, key, n, text) {
	const frame = vpStack[vpStack.length - 1];
	if (!frame || !n) return;
	frame.lines.push({
		playerId: p.id,
		key,
		n,
		text
	});
}
function noteAside(p, text) {
	const frame = vpStack[vpStack.length - 1];
	if (!frame || !text) return;
	frame.lines.push({
		playerId: p.id,
		key: "aside",
		n: 0,
		text
	});
}
function autoCause(key, delta) {
	const n = Math.abs(delta);
	const sign = delta > 0 ? "+" : "−";
	if (key === "shillings") return `${sign}${n} VP: shillings`;
	return `${sign}${n} VP: ${{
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
		seals: "Seals"
	}[key] ?? key}`;
}
function enterVp(g) {
	const base = {};
	for (const p of g.players) base[p.id] = vpParts(g, p.id);
	vpStack.push({
		base,
		lines: [],
		notice: g.notice ?? null
	});
}
function leaveVp(g) {
	const frame = vpStack.pop();
	if (!frame) return g;
	const blocks = [];
	for (const p of g.players) {
		const base = frame.base[p.id] ?? {};
		const now = vpParts(g, p.id);
		const keys = /* @__PURE__ */ new Set([...Object.keys(base), ...Object.keys(now)]);
		const mine = frame.lines.filter((l) => l.playerId === p.id);
		const explained = {};
		for (const line of mine) explained[line.key] = (explained[line.key] ?? 0) + line.n;
		const keep = /* @__PURE__ */ new Set();
		const auto = [];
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
		texts.push(`VP ${oldTotal} → ${newTotal}`);
		for (const line of texts) log(g, line);
		blocks.push(texts.join("\n"));
	}
	if (!blocks.length) return g;
	const block = blocks.join("\n");
	const start = frame.notice;
	const current = g.notice;
	let added = "";
	if (current && current !== start) {
		if (start && current.startsWith(start)) added = current.slice(start.length).replace(/^\n/, "");
		else added = current;
	}
	const priorVp = !!start && start.split("\n").some((line) => /^VP \d+ → \d+$/.test(line.trim()));
	g.notice = `${start && !priorVp ? `${start}\n` : ""}${block}${added ? `\n${added}` : ""}`.replace(/\n{2,}/g, "\n");
	return g;
}
function watch(g0, fn) {
	enterVp(g0);
	try {
		return leaveVp(fn());
	} catch (err) {
		vpStack.pop();
		throw err;
	}
}
function vpCall(g0, fn) {
	if (vpStack.length) return fn();
	return watch(g0, fn);
}
function grantDeeds(g, p, parts) {
	const lines = [];
	for (const part of parts) {
		if (part.n) p.vp += part.n;
		if (!part.line) continue;
		lines.push(part.line);
		if (part.n) noteCause(p, "deeds", part.n, part.line);
		else if (/Seal/.test(part.line)) noteCause(p, "seals", 1, part.line);
	}
	return lines.join(". ");
}
function addDeeds(g, p, n, why) {
	if (!n) return "";
	return grantDeeds(g, p, [{
		n,
		line: n > 0 ? `+${n} VP: ${why}` : `−${Math.abs(n)} VP: ${why}`
	}]);
}
function captureBoard(g) {
	g.shownTerror = g.terror;
	const clocks = {};
	for (const imp of g.imperatives) clocks[imp.id] = imp.clock;
	g.shownClocks = clocks;
}
function stepEmotion(p, dir) {
	if (!p.companion) return;
	const order = [
		"hopeful",
		"calm",
		"anxious",
		"fearful",
		"desperate",
		"broken"
	];
	let i = order.indexOf(p.companion.emotion);
	if (i < 0) i = 1;
	i = clamp(i - dir, 0, order.length - 1);
	p.companion.emotion = order[i];
}
function standingResult(g, p, area, n) {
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
function addStanding(g, p, area, n, silent = false) {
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
		inf[p.id] = Math.min(3, (inf[p.id] ?? 0) + 1);
	}
	if (!silent && text) log(g, `${p.name}: ${text}`);
	return text;
}
function holdingDisc(p, area) {
	return p.holdings.some((id) => {
		const h = HOLDINGS.find((x) => x.id === id);
		if (!h) return false;
		if (h.site === "*") return false;
		return siteOf(h.site).area === area;
	});
}
function netDiscs(g, p, area) {
	return (g.standing[area]?.[p.id] ?? 0) + (holdingDisc(p, area) ? 1 : 0) - (g.infamy[area]?.[p.id] ?? 0);
}
function links(g, from) {
	const s = siteOf(from);
	const out = [];
	if (isLondon(s.area)) {
		for (const o of SITES) if (o.area === s.area && o.id !== from && (!o.hidden || g.hidden[o.id])) out.push({
			to: o.id,
			type: "street"
		});
		for (const [a, b, type] of WALKS) {
			const dest = s.area === a ? b : s.area === b ? a : null;
			if (!dest) continue;
			for (const o of SITES) if (o.area === dest && (!o.hidden || g.hidden[o.id])) out.push({
				to: o.id,
				type
			});
		}
	}
	if (from === "E3") out.push({
		to: "E4",
		type: "street"
	});
	if (from === "E4") out.push({
		to: "E3",
		type: "street"
	});
	for (const e of EDGES) {
		if (e.type === "walk" || e.type === "river" || e.type === "street") continue;
		const other = e.a === from ? e.b : e.b === from ? e.a : null;
		if (other) out.push({
			to: other,
			type: e.type
		});
	}
	const seen = /* @__PURE__ */ new Set();
	return out.filter((l) => {
		const k = l.to + l.type;
		if (seen.has(k)) return false;
		seen.add(k);
		return true;
	});
}
function legCost(g, p, type, cab, from = "", to = "", payCordon = false) {
	const w = g.weather.id;
	let h = 1;
	let fare = 0;
	if (type === "street") h = 1;
	else if (type === "walk") {
		h = cab ? 1 : 2;
		fare = cab ? 1 : 0;
		if (!cab && p.traits.includes("dl-delicate")) h += 1;
		const weatherHour = !cab && (w === "rain" || w === "fog") && !has(p, "weather_hours");
		const cordonHour = payCordon && !cab && g.season === "cordon" && !!from && !!to && areaOf(from) !== "docks" && areaOf(to) === "docks";
		if (weatherHour || cordonHour) h += 1;
		h = Math.min(4, h);
		if (cab && p.items.some((i) => i.id === "pass" && i.uses > 0)) fare = 0;
	} else if (type === "river") {
		h = 1;
		fare = 1;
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
	if ([
		"rail",
		"packet",
		"steam"
	].includes(type) && skillOf(p, "navigation") >= 4) h = Math.max(1, h - 1);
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
	if (p.perks.includes("C3") && type === "expedition" && (siteOf(p.site).area === "polar" || type)) {}
	if (p.flags.includes("tide") && (type === "steam" || type === "packet")) {
		fare = 0;
		h = Math.max(1, h - 1);
	}
	if (p.flags.includes("cheap_ticket") && (type === "rail" || type === "packet")) fare = Math.max(0, fare - 1);
	if (w === "drizzle" && type === "expedition") {}
	return {
		h,
		fare,
		hazard: type === "expedition"
	};
}
function travelLabel(hours, legs, weatherId, traits, cab = false, season) {
	const walking = legs.some((l) => l.type === "walk") && !cab;
	const dest = legs.length ? legs[legs.length - 1]?.to : "";
	const fromOutside = legs.some((l) => !!l.from && areaOf(l.from) !== "docks");
	const cordon = walking && season === "cordon" && !!dest && areaOf(dest) === "docks" && fromOutside;
	const weather = walking && (weatherId === "rain" || weatherId === "fog") && !traits.includes("weather_hours");
	const tags = [];
	if (cordon && weather) tags.push("+1 Hr: weather or cordon (only 1)");
	else if (cordon) tags.push("+1 Hr: the cordon");
	else if (walking && weatherId === "rain" && !traits.includes("weather_hours")) tags.push("+1 HR RAIN");
	else if (walking && weatherId === "fog" && !traits.includes("weather_hours")) tags.push("+1 HR FOG");
	if (walking && traits.includes("dl-delicate")) tags.push("DELICATE");
	return `TRAVEL · ${hours}H${tags.length ? ` · ${tags.join(" · ")}` : ""}`;
}
function applyDestinationCordon(g, p, plan, cab) {
	if (cab || g.season !== "cordon" || areaOf(plan.site) !== "docks") return plan;
	if (!plan.legs.some((l) => l.type === "walk")) return plan;
	if (!plan.legs.some((l) => areaOf(l.from) !== "docks")) return plan;
	const w = g.weather.id;
	if ((w === "rain" || w === "fog") && !has(p, "weather_hours")) return plan;
	let idx = plan.legs.findIndex((l) => l.type === "walk" && areaOf(l.from) !== "docks" && areaOf(l.to) === "docks" && l.hours < 4);
	if (idx < 0) idx = plan.legs.findIndex((l) => l.type === "walk" && l.hours < 4);
	if (idx < 0) return plan;
	const legs = plan.legs.map((l, i) => i === idx ? {
		...l,
		hours: l.hours + 1
	} : l);
	return {
		...plan,
		hours: plan.hours + 1,
		legs
	};
}
function plans(g, cab) {
	const p = P(g);
	if (!p?.alive) return [];
	const passBest = /* @__PURE__ */ new Map();
	const stopBest = /* @__PURE__ */ new Map();
	const q = [{
		site: p.site,
		hours: 0,
		fare: 0,
		legs: []
	}];
	passBest.set(p.site, q[0]);
	while (q.length) {
		q.sort((a, b) => a.hours - b.hours || a.fare - b.fare);
		const cur = q.shift();
		for (const link of links(g, cur.site)) {
			const cost = legCost(g, p, link.type, cab && link.type === "walk", cur.site, link.to, false);
			const hours = cur.hours + cost.h;
			const fare = cur.fare + cost.fare;
			if (hours > p.hours || fare > p.shillings) continue;
			const plan = {
				site: link.to,
				hours,
				fare,
				legs: [...cur.legs, {
					from: cur.site,
					to: link.to,
					type: link.type,
					hours: cost.h,
					fare: cost.fare,
					hazard: cost.hazard
				}]
			};
			const shown = applyDestinationCordon(g, p, plan, cab);
			if (shown.hours <= p.hours && shown.fare <= p.shillings) {
				const prevStop = stopBest.get(shown.site);
				if (!prevStop || shown.hours < prevStop.hours || shown.hours === prevStop.hours && shown.fare < prevStop.fare) stopBest.set(shown.site, shown);
			}
			const prev = passBest.get(link.to);
			if (prev && (prev.hours < hours || prev.hours === hours && prev.fare <= fare)) continue;
			passBest.set(link.to, plan);
			q.push(plan);
		}
	}
	const day = [...stopBest.values()].filter((pl) => pl.site !== p.site && pl.legs.length);
	const night = [];
	if (p.hours >= 1) for (const link of links(g, p.site)) {
		if (![
			"steam",
			"packet",
			"expedition"
		].includes(link.type)) continue;
		const cost = legCost(g, p, link.type, false, p.site, link.to);
		if (cost.h <= p.hours) continue;
		if (cost.fare > p.shillings) continue;
		night.push({
			site: link.to,
			hours: p.hours,
			fare: cost.fare,
			overnight: true,
			legs: [{
				from: p.site,
				to: link.to,
				type: link.type,
				hours: cost.h,
				fare: cost.fare,
				hazard: cost.hazard
			}]
		});
	}
	return [...day, ...night].sort((a, b) => a.hours - b.hours);
}
function confirmTravel(g0, siteId, cab, stopShort, overnight = false) {
	return vpCall(g0, () => confirmTravelNow(g0, siteId, cab, stopShort, overnight));
}
function confirmTravelNow(g0, siteId, cab, stopShort, overnight = false) {
	if (encounterPending(g0)) {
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
		const last = use.legs[use.legs.length - 1];
		use = {
			site: last.from,
			hours: use.hours - last.hours,
			fare: use.fare - last.fare,
			legs: use.legs.slice(0, -1),
			overnight: false
		};
	}
	spendHours(g, p, use.hours);
	loseMoney(p, use.fare);
	if (use.legs.some((l) => l.type === "walk" && l.fare === 0 && cab)) {
		const pass = p.items.find((i) => i.id === "pass" && i.uses > 0);
		if (pass) pass.uses -= 1;
	}
	if (p.flags.includes("tide")) p.flags = p.flags.filter((f) => f !== "tide");
	if (p.flags.includes("cheap_ticket")) p.flags = p.flags.filter((f) => f !== "cheap_ticket");
	p.site = use.site;
	if (!p.visited.includes(use.site)) p.visited.push(use.site);
	const dest = siteOf(use.site);
	const fareBit = use.fare ? `, −${use.fare} shilling${use.fare === 1 ? "" : "s"}` : "";
	log(g, `${p.name} travels to ${dest.name}: −${use.hours} hour${use.hours === 1 ? "" : "s"}${fareBit}.`);
	if (!cab && p.traits.includes("dl-delicate") && use.legs.some((l) => l.type === "walk")) journal(g, p, "Delicate Constitution. Walks cost +1 Hour unless you take a cab.");
	if (!cab && g.weather.id === "rain" && use.legs.some((l) => l.type === "walk")) journal(g, p, "Driving Rain. Walks cost +1 Hour.");
	if (!cab && g.weather.id === "fog" && use.legs.some((l) => l.type === "walk")) journal(g, p, "Thick Fog. Walks cost +1 Hour.");
	if (dest.gateway) {
		const region = isLondon(dest.area) ? "london" : dest.area;
		if (!p.portRegions.includes(region)) p.portRegions.push(region);
	}
	g.modal = null;
	if (use.overnight) {
		p.atSea = true;
		p.hours = 0;
		p.flags.push("arriving");
		journal(g, p, `I take the long way toward ${dest.name}. The night will spend itself without me.`);
		return endAction(g);
	}
	const hazards = use.legs.filter((l) => l.hazard);
	if (hazards.length && !strong(p, "s_hazard_pass") && skillOf(p, "survival") < 4) {
		g.flags.push(`hazards:${hazards.length}`);
		return openHazard(g);
	}
	return land(g);
}
function openHazard(g) {
	g.modal = {
		kind: "roll",
		title: "Expedition hazard",
		flavor: "The road is not a road. Something in the weather knows your name.",
		approaches: [
			apx("A", "Read the country", "PER", "survival", g.weather.id === "drizzle" ? 2 : 0),
			apx("B", "Trust the instruments", "INT", "navigation", 0),
			apx("C", "Force a way through", "STR", "survival", 0)
		],
		ctx: { type: "hazard" }
	};
	return g;
}
function apx(id, label, stat, skill, diff) {
	return {
		id,
		label,
		test: {
			stat,
			...skill ? { skill } : {},
			diff
		},
		full: [],
		complicated: [res({ health: -1 })],
		failure: [res({ health: -2 })]
	};
}
function dressApproaches(g, approaches, category) {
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
				out.push({
					...a,
					id,
					label: `${a.label} · Firearms`,
					test: {
						...test,
						skill: "firearms"
					}
				});
			}
		}
		if (mask && test.stat === "CHA" && (test.skill === "etiquette" || test.skill === "streetwise")) {
			const id = `${a.id}-deception`;
			if (!ids.has(id)) {
				ids.add(id);
				out.push({
					...a,
					id,
					label: `${a.label} · Deception`,
					test: {
						...test,
						skill: "deception"
					}
				});
			}
		}
	}
	return out.map((a) => {
		if (p.traits.includes("of-retreat") && (a.id === "evade" || a.id.startsWith("evade-"))) return {
			...a,
			blocked: "Never Retreat"
		};
		return a;
	});
}
function rollApproaches(g) {
	const modal = g.modal;
	if (!modal || modal.kind !== "roll") return [];
	return dressApproaches(g, modal.approaches, modal.category);
}
function land(g) {
	const p = P(g);
	const st = g.sites[p.site];
	const seen = g.seenToday[p.id] ?? [];
	if (st.manifestation) {
		p.flags.push("free-fight");
		return openHorror(g);
	}
	if (st.state === "sanctified") {
		journal(g, p, `${siteOf(p.site).name} is sanctified. Nothing comes to the door.`);
		return endAction(g);
	}
	if (seen.includes(p.site)) {
		journal(g, p, "I have already been met here today.");
		return endAction(g);
	}
	g.seenToday[p.id] = [...seen, p.site];
	return openEncounter(g, "land");
}
function alreadySeen(g, id) {
	g.seenCards ??= [];
	if (g.seenCards.includes(id)) return true;
	const title = CARD_BY_ID[id]?.title;
	if (!title) return false;
	return g.seenCards.some((seen) => seen !== id && CARD_BY_ID[seen]?.title === title);
}
function pullDeck(g, key) {
	g.seenCards ??= [];
	const deck = g.decks[key] ??= [];
	const tried = /* @__PURE__ */ new Set();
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
			g.discards[key] = [id, ...g.discards[key] ?? []];
			continue;
		}
		tried.add(id);
		if (!CARD_BY_ID[id]) continue;
		if (alreadySeen(g, id)) {
			g.discards[key] = [id, ...g.discards[key] ?? []];
			continue;
		}
		g.discards[key] = [id, ...g.discards[key] ?? []];
		return id;
	}
	return null;
}
function takeEncounter(g, siteId) {
	for (let guard = 0; guard < 24; guard++) {
		const id = pullDeck(g, siteId);
		if (!id) return null;
		const card = CARD_BY_ID[id];
		if (!card || card.site !== siteId) {
			if (card?.site && card.site !== siteId) {
				g.discards[siteId] = (g.discards[siteId] ?? []).filter((x) => x !== id);
				g.decks[card.site] = [...g.decks[card.site] ?? [], id];
			}
			continue;
		}
		return {
			id,
			elsewhere: false
		};
	}
	return null;
}
function isHoldMind(cardId) {
	if (!cardId) return false;
	const card = CARD_BY_ID[cardId];
	return !!card && card.site === "L-DL3" && card.title === "Hold your mind";
}
var HOLD_B_ODDS = "No roll. Costs 1 Sanity. No reward.";
var HOLD_LOOKED = "Hold your mind — Looked away. −1 Sanity.";
function holdMindOption(cardId, approach) {
	if (!isHoldMind(cardId)) return null;
	if (approach.id === "A") return {
		name: "Hold your mind",
		line: approach.label
	};
	if (approach.id === "B") return {
		name: "Look away and wade on",
		line: approach.label
	};
	return null;
}
function openEncounter(g, _why, toll) {
	const p = P(g);
	const drawn = takeEncounter(g, p.site);
	if (!drawn || !CARD_BY_ID[drawn.id]) {
		journal(g, p, "Nothing new stirs here today.");
		g.modal = null;
		return endAction(g);
	}
	const card = CARD_BY_ID[drawn.id];
	let flavor = drawn.elsewhere && card.elsewhere ? card.elsewhere : card.flavor;
	g.seenCards ??= [];
	if (!g.seenCards.includes(card.id)) g.seenCards.push(card.id);
	p.flags = p.flags.filter((f) => f !== "tide-live");
	if (isHoldMind(card.id)) {
		if (p.flags.includes("tide-voice")) {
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
		...toll ? { toll } : {}
	};
	return g;
}
function openHorror(g) {
	const p = P(g);
	const man = manifest(g);
	const horror = man?.horror ?? 0;
	const mid = Math.ceil(horror / 2);
	const hold = {
		...apx("A", "Hold your mind", "WIL", void 0, 0),
		stakeText: {
			full: "It does not get in.",
			complicated: `−1 Health, and −${mid} Sanity.`,
			failure: `−2 Health, and −${horror} Sanity.`
		}
	};
	const approaches = [hold];
	if (p.traits.includes("sm-jaw") && !p.flags.includes("jaw-used")) approaches.push({
		...hold,
		id: "jaw",
		label: "Lantern-Jawed Calm · Strength alone. Still a roll. It cannot become an automatic Full Success.",
		test: {
			stat: "STR",
			diff: 0
		}
	});
	g.modal = {
		kind: "roll",
		title: man?.name ?? "A presence",
		flavor: man?.text ?? "It is already looking.",
		category: "hostile",
		approaches,
		ctx: { type: "horror" }
	};
	return g;
}
function manifest(g) {
	const id = g.sites[P(g).site]?.manifestation?.id;
	return MANIFESTS.find((m) => m.id === id) ?? null;
}
function openConfront(g, toll) {
	const p = P(g);
	const man = manifest(g);
	const hours = p.flags.includes("free-fight") ? 0 : toll?.hours ?? 1;
	const costBit = hours === 0 ? "no hour" : `${hours} hour${hours === 1 ? "" : "s"}`;
	const tag = (label) => `${label} · ${costBit}`;
	const stake = (id) => man ? confrontStake(g, p, man, id) : {
		full: "Nothing here has a face.",
		complicated: "Nothing here has a face.",
		failure: "Nothing here has a face."
	};
	const approaches = [
		{
			id: "force",
			label: tag("Force it back"),
			test: {
				stat: "STR",
				skill: skillOf(p, "firearms") >= skillOf(p, "intimidation") ? "firearms" : "intimidation",
				diff: 0
			},
			full: [],
			complicated: [],
			failure: [],
			stakeText: stake("force")
		},
		{
			id: "ward",
			label: tag("Ward it"),
			test: {
				stat: "WIL",
				skill: "occult",
				diff: 0
			},
			full: [],
			complicated: [],
			failure: [],
			stakeText: stake("ward")
		},
		{
			id: "evade",
			label: tag("Evade"),
			test: {
				stat: "PER",
				skill: "stealth",
				diff: 0
			},
			full: [],
			complicated: [],
			failure: [],
			stakeText: stake("evade")
		}
	];
	if (man?.human) approaches.splice(2, 0, {
		id: "unmask",
		label: tag("Unmask"),
		test: {
			stat: "INT",
			skill: "forensics",
			diff: 0
		},
		full: [],
		complicated: [],
		failure: [],
		stakeText: stake("unmask")
	});
	const shown = p.traits.includes("sm-tread") ? approaches.filter((a) => a.id !== "evade") : approaches;
	if (p.traits.includes("of-retreat")) {
		for (const a of shown) if (a.id === "evade") a.blocked = "Never Retreat";
	}
	const charge = hours > 0 ? {
		...toll ?? {},
		hours
	} : void 0;
	g.modal = {
		kind: "roll",
		title: man?.name ?? "Confrontation",
		flavor: man ? "Choose how you meet it." : "Nothing here has a face to confront.",
		category: "hostile",
		approaches: shown,
		ctx: {
			type: "confront",
			key: "force"
		},
		...charge ? { toll: charge } : {}
	};
	return g;
}
function confrontStake(g, p, man, id) {
	const already = g.sites[p.site]?.manifestation?.hits ?? 0;
	const tough = man.id === "wraith" && g.weather.id === "fog" ? man.tough + 1 : man.tough;
	const forensic = !!(man.human && strong(p, "s_human_f"));
	const extra = id === "force" && (skillOf(p, "firearms") >= 4 || has(p, "confront_hit") || p.companion?.id === "pryce") && !p.flags.includes("fought");
	const failSan = weak(p, "w_confront_fail") ? 1 : 0;
	const fail = `No hit. −${man.harm} Health${failSan ? ` and −${failSan} Sanity` : ""}. It remains.`;
	const end = (hits, asFull = false) => {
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
		return {
			full: slip,
			complicated: slip,
			failure: fail
		};
	}
	const hitWord = (n) => n === 0 ? "No hit" : `${n} hit${n === 1 ? "" : "s"}`;
	const fullHits = 1 + (extra ? 1 : 0);
	const midHits = man.veil && id === "force" ? 0 : 1;
	const midHarm = Math.max(0, man.harm - 1);
	const harmBit = midHarm ? ` −${midHarm} Health.` : " No harm.";
	if (id === "force" && man.veil) return {
		full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
		complicated: `No hit. Against a spirit, complicated Force does not land. A ward still would.${harmBit}${end(0)}`,
		failure: fail
	};
	if (man.veil && id !== "evade") return {
		full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
		complicated: `${hitWord(midHits)}. A ward still lands on a complicated success, where Force would not.${harmBit}${end(midHits)}`,
		failure: fail
	};
	return {
		full: `${hitWord(fullHits)}. +1 XP.${end(fullHits, true)}`,
		complicated: `${hitWord(midHits)}.${harmBit}${end(midHits)}`,
		failure: fail
	};
}
function judgeFace(score, peril, face) {
	const total = face + peril;
	let outcome = score > total ? "full" : score === total || score === total - 1 ? "complicated" : "failure";
	if (face === 1 && outcome === "failure") outcome = "complicated";
	if (face === 12) outcome = "failure";
	return outcome;
}
function prepareTest(g, approach, lead, ctx, category) {
	const p = P(g);
	let adv = false;
	let dis = false;
	if (p.flags.includes("advantage")) adv = true;
	if (p.flags.includes("disadvantage")) dis = true;
	if (ctx.type === "hazard" && (has(p, "hazard_adv") || p.relics.includes("compass_ice"))) adv = true;
	if (ctx.type === "horror" && (strong(p, "s_horror_adv") || p.traits.includes("older"))) adv = true;
	if (lead && p.companion && p.companion.bond >= 3 && !p.used.reroll) adv = true;
	if (adv && dis) {
		adv = false;
		dis = false;
	}
	const test = approach.test;
	if (!test) return {
		tested: false,
		score: 0,
		forYou: [],
		against: [],
		peril: 0,
		perilLines: [],
		penalties: [],
		adv,
		dis,
		strain: false
	};
	const broken = explainScore(g, p, test.stat, test.skill, {
		lead,
		force: approach.id === "force",
		ward: approach.id === "ward",
		hazard: ctx.type === "hazard",
		human: humanFaced(g, ctx),
		encounter: ctx.type === "encounter"
	});
	const peri = explainPeril(g, p, test.diff, {
		category,
		stat: test.stat,
		skill: test.skill,
		threat: ctx.type === "confront" || ctx.type === "horror" ? manifest(g)?.threat ?? 0 : 0,
		hazard: ctx.type === "hazard",
		force: approach.id === "force",
		action: ctx.type,
		hush: g.modal?.kind === "roll" && isHoldMind(g.modal.cardId) && approach.id === "A"
	});
	const penalties = broken.lines.filter((l) => /−\d/.test(l));
	const forYou = broken.lines.filter((l) => !/−\d/.test(l));
	const prev = p.lastTest;
	const repeats = !!prev && (prev.stat === test.stat || !!test.skill && prev.skill === test.skill);
	const strain = !p.flags.includes("rerolling") && repeats;
	const score = strain ? broken.score - 2 : broken.score;
	const against = [...penalties];
	if (strain) against.push("Strain −2");
	against.push(...peri.lines);
	if (g.modal?.kind === "roll" && isHoldMind(g.modal.cardId) && approach.id === "A" && p.flags.includes("tide-live")) {
		forYou.push("You know that voice now.");
		return {
			tested: true,
			score: score + 1,
			forYou,
			against,
			peril: peri.total,
			perilLines: peri.lines,
			penalties,
			adv,
			dis,
			strain
		};
	}
	return {
		tested: true,
		score,
		forYou,
		against,
		peril: peri.total,
		perilLines: peri.lines,
		penalties,
		adv,
		dis,
		strain
	};
}
function namedWeatherMood(lines) {
	return lines.filter((l) => /^(Fog|Rain|Clear & Cold|Tense|Desperate|Fearful|Apathetic|Corrupted|Isolation|Isolated|Blighted)(?::| )/.test(l));
}
function bareStat(line) {
	return /^(STR|PER|INT|WIL|CHA|LOR) \d+$/.test(line);
}
function previewRoll(g, approachId, lead) {
	const modal = g.modal;
	if (!modal || modal.kind !== "roll") return {
		odds: "",
		forYou: [],
		against: [],
		tested: false
	};
	const approach = dressApproaches(g, modal.approaches, modal.category).find((a) => a.id === approachId);
	if (!approach) return {
		odds: "",
		forYou: [],
		against: [],
		tested: false
	};
	let basis = g;
	if (approach.test && g.terror >= 12 && modal.ctx.type === "imp" && modal.ctx.stageIndex === 3) {
		basis = clone(g);
		hurt(basis, P(basis), 0, 2);
	}
	const prep = prepareTest(basis, approach, lead, modal.ctx, modal.category);
	const hold = isHoldMind(modal.cardId);
	if (!prep.tested) {
		if (hold && approach.id === "B") return {
			odds: HOLD_B_ODDS,
			forYou: [],
			against: [],
			tested: false
		};
		return {
			odds: "No roll. It succeeds.",
			forYou: [],
			against: [],
			tested: false
		};
	}
	let full = 0;
	let costly = 0;
	let fail = 0;
	const add = (face) => {
		const outcome = judgeFace(prep.score, prep.peril, face);
		if (outcome === "full") full += 1;
		else if (outcome === "complicated") costly += 1;
		else fail += 1;
	};
	const two = prep.adv || prep.dis;
	if (two) for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) add(prep.adv ? Math.min(a, b) : Math.max(a, b));
	else for (let face = 1; face <= 12; face++) add(face);
	const d = two ? 144 : 12;
	const named = hold && approach.id === "A" ? [...prep.forYou.filter((l) => !bareStat(l)), ...prep.against].map((l) => l.replace(/\.+$/, "")) : namedWeatherMood([...prep.forYou, ...prep.against]);
	const odds = `Clean success ${full} in ${d}, costly ${costly} in ${d}, fail ${fail} in ${d}.`;
	return {
		odds: named.length ? `${odds} ${named.join(". ")}.` : odds,
		forYou: prep.forYou,
		against: prep.against,
		tested: true
	};
}
var PHEN_TAIL = "Full: +3 VP, a Seal, and a look at what comes next. Complicated: +2 VP and −1 Health, no Seal. Either one answers it. Fail: −2 Health, and it stays.";
var PHEN_LAST = "This stakes your last Arcane: a Full or Complicated result breaks your complete Casebook set (−5 VP).";
var PHEN_SOME = "This stakes 1 Arcane, spent only on a Full or Complicated result.";
var PHEN_WARN = "A Full or Complicated result spends your last Arcane and breaks your complete Casebook set (−5 VP). A Fail keeps both, but costs 2 Health.";
function isPhenomenon(modal) {
	return !!modal && modal.kind === "roll" && modal.ctx?.type === "pressure" && modal.title === "A Strange Phenomenon";
}
function phenomenonCopy(g, approachId) {
	const modal = g.modal;
	if (!isPhenomenon(modal) || modal?.kind !== "roll") return null;
	const base = previewRoll(g, approachId, false);
	if (!base.odds) return null;
	const last = breaksCasebook(P(g), { A: 1 });
	return {
		odds: `Odds: ${base.odds.replace(/\.$/, "")}. ${PHEN_TAIL}`,
		stake: last ? PHEN_LAST : PHEN_SOME,
		warn: last ? PHEN_WARN : ""
	};
}
var armedRoll = null;
function debugNextRoll(which) {
	armedRoll = which;
	return armedRoll;
}
function nextRollArmed() {
	return armedRoll;
}
function takeNextRoll() {
	const which = armedRoll;
	armedRoll = null;
	return which;
}
function faceForOutcome(score, peril, want) {
	for (let face = 1; face <= 12; face++) if (judgeFace(score, peril, face) === want) return face;
	return want === "failure" ? 12 : 1;
}
function cast(g0, approachId, lead) {
	const g = clone(g0);
	const modal = g.modal;
	if (!modal || modal.kind !== "roll") return g0;
	const p = P(g);
	modal.approaches = dressApproaches(g, modal.approaches, modal.category);
	const approach = modal.approaches.find((a) => a.id === approachId);
	if (!approach || approach.blocked) return g0;
	if (approach.id.endsWith("-deception")) p.used.substitute = true;
	if (!canPay(p, approach.cost)) return g0;
	if (isPhenomenon(modal) && !g.flags.includes("phen-go") && breaksCasebook(p, { A: 1 })) {
		modal.picked = approachId;
		g.pending = modal;
		g.modal = {
			kind: "fork",
			title: "A Strange Phenomenon",
			text: PHEN_WARN,
			options: [{
				id: lead ? "phen-roll:1" : "phen-roll",
				label: "Roll",
				detail: approach.label
			}, {
				id: "phen-back",
				label: "Back out",
				detail: "No roll. Nothing is spent."
			}]
		};
		return g;
	}
	if (g.flags.includes("phen-go")) g.flags = g.flags.filter((f) => f !== "phen-go");
	if (modal.ctx.type === "confront" && !modal.tollPaid) {
		if (p.flags.includes("free-fight")) p.flags = p.flags.filter((f) => f !== "free-fight");
		else {
			const hours = modal.toll?.hours ?? 1;
			if (hours > 0) {
				if (p.hours < hours) return g0;
				spendHours(g, p, hours);
				log(g, `${p.name} spends ${hours} hour${hours === 1 ? "" : "s"}. Hours left ${p.hours}.`);
			}
		}
		modal.tollPaid = true;
	}
	if (approach.test && g.terror >= 12 && modal.ctx.type === "imp" && modal.ctx.stageIndex === 3) hurt(g, p, 0, 2);
	const prep = prepareTest(g, approach, lead, modal.ctx, modal.category);
	if (prep.tested && approach.test) {
		const test = approach.test;
		if (p.flags.includes("rerolling")) p.flags = p.flags.filter((f) => f !== "rerolling");
		const forced = takeNextRoll();
		let seed = g.seed;
		const dice = [];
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
		p.lastTest = {
			stat: test.stat,
			...test.skill ? { skill: test.skill } : {},
			action: modal.ctx.type
		};
		if (p.flags.includes("advantage")) p.flags = p.flags.filter((f) => f !== "advantage");
		if (p.flags.includes("disadvantage")) p.flags = p.flags.filter((f) => f !== "disadvantage");
		if (approach.id === "jaw" && !p.flags.includes("jaw-used")) p.flags.push("jaw-used");
		const word = outcome === "full" ? "Full Success" : outcome === "complicated" ? "Complicated Success" : "Failure";
		const kept = prep.adv ? "lower" : prep.dis ? "higher" : void 0;
		const dieFace = dice.length > 1 ? `d12 ${prep.adv ? "advantage, keep lower" : "disadvantage, keep higher"}: ${dice[0]} and ${dice[1]} → ${face}.` : `d12 → ${face}.`;
		const named = namedWeatherMood([...prep.forYou, ...prep.against]);
		const dieBit = named.length ? `${dieFace} ${named.join(". ")}.` : dieFace;
		const left = [
			prep.forYou.filter((l) => !/does not stack|add at most/.test(l)).join(" + "),
			prep.penalties.map((l) => {
				const n = l.match(/−(\d+)/);
				return n ? `− ${n[1]}` : "";
			}).filter(Boolean).join(" "),
			prep.strain ? "− 2" : ""
		].filter(Boolean).join(" ");
		const strainBit = prep.strain ? " Strain −2 — the same muscle is tired." : "";
		const extra = `${prep.penalties.length ? ` ${prep.penalties.join(". ")}.` : ""}${strainBit}`.trim();
		const score = prep.score;
		const peril = prep.peril;
		const core = peril ? `${dieBit} ${left} = Score ${score} vs Target ${face + peril} (die ${face} + Peril ${peril}): ${word}` : `${dieBit} ${left} = Score ${score} vs Target ${face} (die ${face}): ${word}`;
		modal.view = {
			approachId,
			die: face,
			dice,
			peril,
			score,
			total: face + peril,
			outcome,
			...kept ? { kept } : {},
			perilLines: prep.perilLines,
			againstLines: prep.against,
			scoreLines: prep.forYou,
			notes: [],
			formula: extra ? `${core}. ${extra}` : core
		};
		if (face === 12 && (g.terror >= 10 || weak(p, "w_natural12"))) modal.view.glitch = "The day misfires.";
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
			formula: looked ? HOLD_B_ODDS : "No roll. The cost is the whole of it."
		};
	}
	modal.picked = approachId;
	if (lead && (p.companion?.bond ?? 0) >= 3) p.used.reroll = true;
	return g;
}
function rerollReady(g) {
	const modal = g.modal;
	const p = g.players[g.active];
	if (!p || !modal || modal.kind !== "roll" || !modal.view || modal.view.outcome !== "failure" || p.used.reroll) return false;
	return !!rerollSource(g, p, modal.approaches.find((a) => a.id === modal.view.approachId), modal.ctx);
}
function rerollSource(g, p, approach, ctx) {
	const skill = approach?.test?.skill;
	const stat = approach?.test?.stat;
	const type = siteOf(p.site).type;
	if (p.traits.includes("in-collar") && !p.flags.includes("collar-used") && stat === "STR" && humanFaced(g, ctx)) return "collar";
	if (p.traits.includes("ur-penny") && !p.flags.includes("penny-used") && skill === "occult" && (type === "rookery" || type === "necropolis")) return "penny";
	if (p.traits.includes("of-nights") && !p.flags.includes("scutari-used") && skill === "medicine") return "scutari";
	if (p.traits.includes("ag-honey") && !p.flags.includes("honey-used") && (skill === "seduction" || skill === "streetwise")) return "honey";
	if (p.traits.includes("sm-dock") && !p.flags.includes("dock-rep") && (skill === "streetwise" || skill === "navigation")) return "dock";
	if (p.companion && p.companion.bond >= 2) return "friend";
	return null;
}
function reroll(g0) {
	const g = clone(g0);
	const modal = g.modal;
	const p = P(g);
	if (!modal || modal.kind !== "roll" || !modal.view || modal.view.outcome !== "failure") return g0;
	const source = rerollSource(g, p, modal.approaches.find((a) => a.id === modal.view.approachId), modal.ctx);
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
	p.flags.push("rerolling");
	modal.view = void 0;
	modal.picked = void 0;
	return cast(g, g0.modal && g0.modal.kind === "roll" ? g0.modal.picked ?? modal.approaches[0].id : modal.approaches[0].id, false);
}
function humanFaced(g, ctx) {
	if (ctx.type === "antagonist") return true;
	if (ctx.type === "confront" || ctx.type === "horror") {
		const id = g.sites[P(g).site]?.manifestation?.id;
		return !!MANIFESTS.find((m) => m.id === id)?.human;
	}
	return false;
}
function applyHoldMind(g, p, approach, outcome) {
	if (!approach.test) {
		const before = p.sanity;
		p.sanity = clamp(p.sanity - 1, 0, p.maxSanity);
		const lost = before - p.sanity;
		p.flags = p.flags.filter((f) => f !== "tide-live");
		return {
			notes: [lost ? "−1 Sanity" : "Sanity does not fall."],
			prose: "You look away and wade on. It costs you a little, and nothing more."
		};
	}
	if (outcome === "full") {
		p.xp += 1;
		const beforeR = p.reagents;
		p.reagents = clamp(p.reagents + 1, 0, 6);
		p.flags = p.flags.filter((f) => f !== "tide-live");
		return {
			notes: [p.reagents > beforeR ? "+1 Reagent" : "Reagents are already full.", "+1 XP"],
			prose: "The mud gives something up."
		};
	}
	if (outcome === "complicated") {
		const before = p.sanity;
		hurt(g, p, 0, 1);
		const lost = before - p.sanity;
		p.flags = p.flags.filter((f) => f !== "tide-live");
		return {
			notes: [lost > 1 ? `−${lost} Sanity (card −1, −1 more for being alone)` : lost ? `−${lost} Sanity` : "Sanity does not fall."],
			prose: "The voice gets a finger in the door, and no more."
		};
	}
	return {
		notes: [`Lose 2, split between Health and Sanity.${isolated(g, p) ? " Isolation adds 1 Sanity." : ""}`],
		prose: "The tide still has your name."
	};
}
function phenomenonLook(g, p) {
	const imp = g.imperatives[0];
	const def = imp ? IMP_BY_ID[imp.id] : void 0;
	const nxt = def?.stages[Math.min((def?.stages.length ?? 1) - 1, (imp?.stage ?? 0) + 1)];
	return `Next of ${def?.name ?? "the doom"}: ${nxt?.title ?? "the last page"}.`;
}
function applyPhenomenon(g, p, outcome, pr) {
	if (outcome === "failure") {
		hurt(g, p, 2, 0);
		return {
			notes: ["−2 Health"],
			prose: "Fail: it keeps its teeth. −2 Health. Your Arcane stays in the bag."
		};
	}
	gainEv(g, p, "A", -1);
	if (outcome === "complicated") {
		hurt(g, p, 1, 0);
		addDeeds(g, p, 2, "A Strange Phenomenon is answered.");
		const stood = addStanding(g, p, pr.area, 1).replace(/\.$/, "");
		if (stood.startsWith("Standing in ")) noteAside(p, stood);
		journal(g, p, "A Strange Phenomenon: answered, not cleanly. −1 Arcane, −1 Health, +2 VP, +1 Standing. No Seal.");
		g.pressures = g.pressures.filter((x) => x.uid !== pr.uid);
		noteReliefUsed(g, "P8");
		return {
			notes: ["−1 Health", "−1 Arcane"],
			prose: "Complicated: it gives way, but not cleanly. Answered, but no Seal. −1 Health. 1 Arcane spent."
		};
	}
	addDeeds(g, p, 3, "A Strange Phenomenon is answered.");
	addStanding(g, p, pr.area, 1);
	const imp = g.imperatives[0];
	const look = phenomenonLook(g, p);
	if (imp) {
		imp.seals[p.id] = (imp.seals[p.id] ?? 0) + 1;
		noteCause(p, "seals", 1, `+1 VP: a Seal on ${IMP_BY_ID[imp.id]?.name ?? "the thread"}`);
	}
	journal(g, p, `A Strange Phenomenon is answered. ${look}`);
	g.pressures = g.pressures.filter((x) => x.uid !== pr.uid);
	noteReliefUsed(g, "P8");
	return {
		notes: ["−1 Arcane", look],
		prose: `Full: it is answered. +3 VP, a Seal, and a look at what comes next. ${look}`
	};
}
function applyOutcome(g, p, approach, outcome, ctx, cardId) {
	const notes = [];
	let prose = "";
	if (cardId && isHoldMind(cardId) && ctx.type === "encounter") return applyHoldMind(g, p, approach, outcome);
	if (ctx.type === "pressure") {
		const phen = g.pressures.find((item) => item.uid === ctx.uid);
		if (phen?.id === "P8") return applyPhenomenon(g, p, outcome, phen);
	}
	if (ctx.type === "confront") {
		const settled = settleConfront(g, outcome, approach.id);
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
				hurt(g, p, 0, bite);
				const lost = before - p.sanity;
				if (lost) {
					const alone = lost > bite ? ` (the card lists −${bite}; being alone adds ${lost - bite})` : "";
					notes.push(`−${lost} Sanity${alone} (now ${p.sanity}/${p.maxSanity})`);
				}
			} else if (outcome === "full") notes.push("It does not get in.");
		}
		prose = cardId ? encounterLine(cardId, approach.id, outcome, ctx.type === "encounter" && afterDark(p)) : actProse(approach.label, outcome, siteOf(p.site).name, ctx.type);
	}
	let bonusXp = 0;
	if (approach.test && outcome === "full" && [
		"encounter",
		"confront",
		"imp",
		"personal",
		"antagonist"
	].includes(ctx.type)) {
		p.xp += 1;
		bonusXp = 1;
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
	if (outcome === "failure" && approach.test?.stat === "CHA" && weak(p, "w_hostile_infamy")) notes.push(addStanding(g, p, areaOf(p.site), -1, true));
	if (outcome === "failure" && approach.test?.stat === "CHA" && p.traits.includes("dl-press") && !p.flags.includes("press-used")) {
		p.flags.push("press-used");
		notes.push(`Followed by the Press. ${addStanding(g, p, areaOf(p.site), -1, true)}`);
	}
	if (outcome === "failure" && approach.test && skillOf(p, "forensics") >= 4 && !p.flags.includes("forensic-clue") && humanFaced(g, ctx)) {
		p.flags.push("forensic-clue");
		gainEv(g, p, "F", 1);
		notes.push("Forensics: +1 Forensic clue.");
	}
	if (outcome === "failure" && approach.test?.skill === "deception" && weak(p, "w_law")) notes.push(addStanding(g, p, areaOf(p.site), -1, true));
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
	if (!notes.length && ctx.type !== "confront") notes.push(actProse(approach.label, outcome, siteOf(p.site).name, ctx.type));
	braveTheDark(g, p, ctx, outcome, notes);
	return {
		notes: foldXp(notes, bonusXp),
		prose
	};
}
var BRAVE_TOAST = "+1 Evidence: you braved the dark";
function braveTheDark(g, p, ctx, outcome, notes) {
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
function foldXp(notes, extra) {
	let xp = extra;
	const xpRe = /(?:,\s*)?\+(\d+) XP(?=,|$)/g;
	const cleaned = [];
	for (const note of notes) {
		let hit = false;
		const tidy = note.replace(xpRe, (_m, d) => {
			xp += Number(d);
			hit = true;
			return "";
		}).replace(/^[,\s]+|[,\s]+$/g, "").replace(/,\s*,/g, ", ").replace(/\s{2,}/g, " ").trim();
		if (tidy) cleaned.push(tidy);
		else if (!hit) cleaned.push(note);
	}
	if (xp > 0) cleaned.push(`+${xp} XP`);
	return cleaned;
}
function accept(g0) {
	return vpCall(g0, () => acceptNow(g0));
}
function acceptNow(g0) {
	const g = clone(g0);
	const modal = g.modal;
	if (!modal || modal.kind !== "roll" || !modal.view) return g0;
	const p = P(g);
	modal.approaches = dressApproaches(g, modal.approaches, modal.category);
	const approach = modal.approaches.find((a) => a.id === modal.view.approachId);
	let outcome = modal.view.outcome;
	if (p.flags.includes("letter") && outcome === "complicated" && siteOf(p.site).type === "society") {
		p.flags = p.flags.filter((f) => f !== "letter");
		outcome = "full";
		modal.view.outcome = "full";
	}
	const notes = [...modal.view.notes];
	const echoed = /* @__PURE__ */ new Set();
	if (isHoldMind(modal.cardId) && modal.ctx.type === "encounter" && approach.id === "A" && outcome === "failure") {
		const iso = isolated(g, p);
		g.modal = {
			kind: "fork",
			title: "Hold your mind",
			text: "Lose 2, split between Health and Sanity.",
			options: [
				{
					id: "hold-2h",
					label: "2 Health",
					detail: "No Sanity."
				},
				{
					id: "hold-1h1s",
					label: "1 Health and 1 Sanity",
					detail: iso ? "Isolation adds 1 Sanity." : "That is the whole of it."
				},
				{
					id: "hold-2s",
					label: "2 Sanity",
					detail: iso ? "Isolation adds 1 Sanity." : "That is the whole of it."
				}
			]
		};
		return g;
	}
	if (!g.flags.includes("case-go")) {
		const bill = {};
		const addBill = (c) => {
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
			g.pending = modal;
			g.modal = {
				kind: "fork",
				title: "Casebook",
				text: CASE_WARN,
				options: [{
					id: "case-spend",
					label: "Spend it",
					detail: "The set breaks. −5 VP."
				}, {
					id: "case-back",
					label: "Back out",
					detail: "Keep the set. The choice is still open."
				}]
			};
			return g;
		}
	} else g.flags = g.flags.filter((f) => f !== "case-go");
	if (modal.toll && !modal.tollPaid) {
		if (!tollAffordable(p, modal.toll)) return g0;
		const paidNotes = payToll(g, p, modal.toll);
		modal.tollPaid = true;
		for (const n of paidNotes) if (/^−\d+ hours?$/.test(n) || /^−\d+s$/.test(n) || /^−\d+ Arcane$/.test(n) || n.startsWith("spends ") || !!modal.toll?.log && /Reagent/.test(n)) echoed.add(n);
		else notes.push(n);
		if (modal.ctx.type === "site") {
			markSiteUsed(p);
			const rt = g.sites[p.site];
			if (rt && !rt.slots.includes(p.id)) rt.slots.push(p.id);
		}
	}
	let cost = approach.cost;
	if ([
		...approach.full,
		...approach.complicated,
		...approach.failure
	].some((e) => e.op === "clearInfamy") && (cost?.s ?? 0) > 0) {
		if ((g.infamy[areaOf(p.site)]?.[p.id] ?? 0) <= 0) {
			cost = {
				...cost,
				s: 0
			};
			notes.push("Infamy here is already clear. Public penance costs nothing.");
		}
	}
	const paid = costPaidSentence(cost);
	if (paid) notes.push(paid);
	pay(g, p, cost);
	const produced = applyOutcome(g, p, approach, outcome, modal.ctx, modal.cardId);
	notes.push(...produced.notes);
	if (modal.ctx.type === "ritual" && modal.ctx.ritual === "cleanse" && outcome !== "failure" && !g.flags.includes(`cleansed:${p.site}:${g.day}`)) g.flags.push(`cleansed:${p.site}:${g.day}`);
	if (modal.view.glitch) notes.push(...glitch(g, p));
	modal.view.notes = notes;
	modal.view.prose = produced.prose;
	modal.view.settled = true;
	if (isHoldMind(modal.cardId) && approach.id === "B" && !approach.test) {
		page(p, g.day, HOLD_LOOKED);
		log(g, HOLD_LOOKED);
	} else {
		const word = outcome === "full" ? "Full Success" : outcome === "complicated" ? "Complicated Success" : "Failure";
		const tail = notes.filter((n) => /Standing|Infamy|deeds/.test(n));
		const head = notes.filter((n) => !/Standing|Infamy|deeds/.test(n));
		for (const n of head) {
			if (/^Terror \d+ →/.test(n) || /^Terror holds at/.test(n)) continue;
			if (echoed.has(n)) continue;
			log(g, `${p.name}: ${n}`);
		}
		for (const n of tail) log(g, `${p.name}: ${n}`);
		log(g, `${modal.title} — ${word}. ${produced.prose}`);
		if (modal.ctx.type === "encounter") page(p, g.day, `${modal.title}. ${produced.prose}`);
	}
	if (p.health <= 0 || p.sanity <= 0) {
		g.modal = { kind: "final" };
		return g;
	}
	return g;
}
function carryOn(g0) {
	return vpCall(g0, () => carryOnNow(g0));
}
function carryOnNow(g0) {
	const g = clone(g0);
	const modal = g.modal;
	if (!modal || modal.kind !== "roll" || !modal.view?.settled) return g0;
	return follow(g, modal.ctx, modal.view.outcome, modal.view.approachId);
}
function glitch(g, p) {
	const r = int(g.seed, 4);
	g.seed = r.seed;
	if (r.n === 0) {
		p.flags.push("disadvantage");
		return ["Glitch: your next test is disadvantaged."];
	}
	if (r.n === 1) {
		hurt(g, p, 0, 2);
		return ["Glitch: the fog speaks your name. −2 Sanity."];
	}
	if (r.n === 2) {
		addStanding(g, p, areaOf(p.site), -1);
		return ["Glitch: this place forgets you. −1 Standing."];
	}
	const imp = g.imperatives[0];
	const def = imp ? IMP_BY_ID[imp.id] : void 0;
	const title = def?.stages[Math.min(def.stages.length - 1, imp.stage + 1)]?.title;
	return [`Glitch: a locked page opens. Next of ${def?.name ?? "the doom"}: ${title ?? "the end"}.`];
}
function follow(g, ctx, outcome, approachId) {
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
	if (ctx.type === "calm") {
		p.flags.push("calm-used");
		if (!success) {
			g.modal = null;
			return endAction(g);
		}
		const options = [];
		if (p.companion) {
			const name = COMP_BY_ID[p.companion.id]?.name ?? "Companion";
			options.push({
				id: "calm-comp",
				label: `Steady ${name}`,
				detail: "Their spirit lifts one step."
			});
		}
		options.push({
			id: "calm-self",
			label: "Quiet your own mind",
			detail: "+2 Sanity."
		});
		for (const o of g.players) {
			if (!o.alive || o.id === p.id || o.site !== p.site || o.atSea) continue;
			options.push({
				id: `calm-player:${o.id}`,
				label: `Quiet ${o.name}`,
				detail: "+2 Sanity."
			});
		}
		g.modal = {
			kind: "fork",
			title: "Calm the Raving",
			text: "The voice holds. Choose who it reaches.",
			options
		};
		return g;
	}
	g.modal = null;
	return endAction(g);
}
function advanceExpose(g, p, ant, steps) {
	ant.progress += steps;
	if (ant.progress >= 2) {
		const def = ANTAGONISTS.find((a) => a.id === ant.id);
		addDeeds(g, p, def.vp, `${def.name} leaves the board.`);
		ant.gone = 3;
		ant.progress = 0;
		journal(g, p, `${def.name} leaves the board. Not forever.`);
	} else journal(g, p, "A blow lands. It will take another.");
}
function settleConfront(g, outcome, approachId) {
	const p = P(g);
	const st = g.sites[p.site];
	const man = manifest(g);
	if (!man || !st.manifestation) return {
		prose: "Nothing here has a face left.",
		notes: []
	};
	const notes = [];
	if (approachId === "evade" && outcome !== "failure") {
		const nxt = links(g, p.site)[0];
		if (nxt) {
			p.site = nxt.to;
			notes.push(`Now at ${siteOf(p.site).name}`);
		} else notes.push("Nowhere to slip. You stay, unharmed.");
		page(p, g.day, "I leave it holding the street.");
		const where = siteOf(p.site).name;
		return {
			prose: nxt ? `You leave it holding the street, and come out at ${where}.` : "There is nowhere to slip. It does not strike.",
			notes
		};
	}
	let hits = 0;
	if (outcome === "full" || outcome === "complicated") hits = 1;
	if (man.veil && approachId === "force" && outcome === "complicated") hits = 0;
	if (outcome === "full" && approachId === "force" && (skillOf(p, "firearms") >= 4 || has(p, "confront_hit") || p.companion?.id === "pryce") && !p.flags.includes("fought")) hits += 1;
	p.flags.push("fought");
	if (outcome === "failure") {
		const beforeH = p.health;
		const beforeS = p.sanity;
		hurt(g, p, man.harm, weak(p, "w_confront_fail") ? 1 : 0);
		if (p.health !== beforeH) notes.push(`−${beforeH - p.health} Health (now ${p.health}/${p.maxHealth})`);
		if (p.sanity !== beforeS) notes.push(`−${beforeS - p.sanity} Sanity (now ${p.sanity}/${p.maxSanity})`);
	} else if (outcome === "complicated") {
		const beforeH = p.health;
		hurt(g, p, Math.max(0, man.harm - 1), 0);
		if (p.health !== beforeH) notes.push(`−${beforeH - p.health} Health (now ${p.health}/${p.maxHealth})`);
	}
	st.manifestation.hits += hits;
	if (approachId !== "evade") {
		if (man.veil && approachId === "force" && outcome === "complicated") notes.push("Against a spirit, complicated Force does not land. A ward still would.");
		else if (man.veil && outcome === "complicated") notes.push("A ward still lands on a complicated success, where Force would not.");
		notes.push(hits ? `${hits} hit${hits === 1 ? "" : "s"}` : "No hit");
	}
	const tough = man.id === "wraith" && g.weather.id === "fog" ? man.tough + 1 : man.tough;
	if (man.id === "wraith" ? outcome === "full" && hits > 0 : st.manifestation.hits >= tough) {
		notes.push(addDeeds(g, p, man.trophy, `${man.name} is banished`));
		if (isLondon(areaOf(p.site))) p.londonBanished += 1;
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
		const pres = g.pressures.find((pr) => pr.id === "P12" && pr.site === p.site);
		if (pres) resolvePressure(g, p, pres.uid, true);
		return {
			prose,
			notes
		};
	}
	return {
		prose: hits ? `${hits} hit${hits === 1 ? "" : "s"}. It is still here.` : "The blow does not land. It is still here.",
		notes
	};
}
function completeImp(g, p, impId, partId, _vp, stageIndex) {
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
	grantDeeds(g, p, [...stage.vp ? [{
		n: stage.vp,
		line: `+${stage.vp} VP: ${stage.title}`
	}] : [], {
		n: 0,
		line: `+1 VP: a Seal on ${thread}`
	}]);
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
function resolvePressure(g, p, uid, ok, skipDraw = false) {
	const pr = g.pressures.find((x) => x.uid === uid);
	if (!pr) return "";
	let rose = "";
	if (ok) {
		const vp = pr.id === "P12" ? 4 : pr.id === "P3" ? 2 : 3;
		const pname = PRESSURES.find((x) => x.id === pr.id)?.name ?? "The crisis";
		addDeeds(g, p, vp, `${pname} is answered.`);
		addStanding(g, p, pr.area, 1);
		if (pr.id === "P1") g.moods[pr.area] = g.moods[pr.area] === "desperate" || g.moods[pr.area] === "grieving" ? "resilient" : "hopeful";
		if (pr.id === "P3" && !skipDraw) drawRelic(g, p);
		if (pr.id === "P12") {
			const item = ITEMS.find((i) => i.id === "chalk");
			p.items.push({
				id: item.id,
				uses: item.uses
			});
		}
		if (pr.id === "P2" && p.companion) p.companion.bond = Math.min(3, p.companion.bond + 1);
		if (pr.id === "P8") {
			const imp = g.imperatives[0];
			if (imp) {
				imp.seals[p.id] = (imp.seals[p.id] ?? 0) + 1;
				noteCause(p, "seals", 1, `+1 VP: a Seal on ${IMP_BY_ID[imp.id]?.name ?? "the thread"}`);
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
function giveRelic(g, p, id) {
	if (!id || p.relics.includes(id)) return;
	p.relics.push(id);
	const relic = RELICS.find((r) => r.id === id);
	if (!relic) return;
	journal(g, p, `I take ${relic.name}.`);
	log(g, `${p.name} takes ${relic.name}.`);
	if (relic.whispering && g.terror >= 8) addTaint(g, p, 1);
	if (relic.whispering && weak(p, "w_relic_sanity")) hurt(g, p, 0, 1);
}
function drawRelic(g, p) {
	const id = g.relicDeck.shift();
	if (!id) {
		if (strong(p, "s_relic_keep")) p.xp += 2;
		else log(g, "The cabinet is bare.");
		return;
	}
	giveRelic(g, p, id);
}
function applyEffs(g, p, effs) {
	const notes = [];
	for (const e of effs) if (e.op === "res") {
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
					notes.push(lost ? `−${lost} Sanity, the first healing of the day` : "The first healing of the day costs no further Sanity.");
				}
			} else hurt(g, p, -e.health, 0);
			const delta = p.health - beforeH;
			if (delta > 0) notes.push(`+${delta} Health`);
			else if (delta < 0) notes.push(`−${-delta} Health`);
			else notes.push(e.health > 0 ? "Health is already full." : "No Health is lost.");
		}
		const hadSalts = (e.sanity ?? 0) < 0 && p.flags.includes("salts");
		let sanityNote = "";
		if (e.sanity) {
			const beforeS = p.sanity;
			if (e.sanity > 0) heal(p, 0, e.sanity);
			else hurt(g, p, 0, -e.sanity, !!e.flat);
			const delta = p.sanity - beforeS;
			if (delta > 0) sanityNote = `+${delta} Sanity`;
			else if (hadSalts && delta === 0) sanityNote = "Smelling salts prevent 1 Sanity. None is lost.";
			else if (hadSalts && delta < 0) sanityNote = `Smelling salts prevent 1 Sanity. −${-delta} Sanity.`;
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
		const names = {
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
			pvp: "personal VP",
			taint: "Taint",
			hours: "Hours"
		};
		const bits = Object.entries(e).filter(([k, v]) => k !== "op" && k !== "vp" && k !== "sanity" && k !== "health" && typeof v === "number" && v).map(([k, v]) => {
			const n = v;
			return `${n > 0 ? "+" : "−"}${Math.abs(n)} ${names[k] ?? k}`;
		});
		if (sanityNote) notes.push(sanityNote);
		if (bits.length) notes.push(bits.join(", "));
	} else if (e.op === "standing") notes.push(addStanding(g, p, areaOf(p.site), e.n, true));
	else if (e.op === "infamy") {
		const area = areaOf(p.site);
		const name = AREA_NAME[area] ?? area;
		const before = g.infamy[area]?.[p.id] ?? 0;
		g.infamy[area][p.id] = Math.min(3, before + e.n);
		const after = g.infamy[area]?.[p.id] ?? before;
		notes.push(after === before ? `Infamy in ${name} is already at its cap.` : `+${after - before} Infamy in ${name} (${before} → ${after}).`);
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
			p.items.push({
				id: def.id,
				uses: e.uses ?? def.uses
			});
			notes.push(def.name);
		} else notes.push("No room for another item.");
	} else if (e.op === "contact") {
		if (p.contacts < 3) {
			p.contacts += 1;
			notes.push("A contact remains.");
		}
	} else if (e.op === "commission") notes.push(giveCommission(g, p) ?? "No commission remains.");
	else if (e.op === "mood") {
		g.moods[areaOf(p.site)] = e.id;
		notes.push("The district's mood shifts.");
	} else if (e.op === "bond" && p.companion) {
		p.companion.bond = clamp(p.companion.bond + e.n, 0, 3);
		notes.push(`Bond ${e.n > 0 ? "+" : ""}${e.n}`);
	} else if (e.op === "clock") {
		const imp = [...g.imperatives].sort((a, b) => b.clock - a.clock)[0];
		if (imp && imp.stage < 4) {
			imp.clock += e.n;
			notes.push(`A doom clock ${e.n > 0 ? "+" : ""}${e.n}`);
		}
	} else if (e.op === "journal") journal(g, p, e.text);
	else if (e.op === "loan") notes.push(...grantLoan(g, p));
	else if (e.op === "flag") {
		if (e.id === "deposit") {
			const moved = Math.min(p.floated ?? 0, p.shillings);
			if (moved) {
				p.loanVault = (p.loanVault ?? 0) + moved;
				p.floated = (p.floated ?? 0) - moved;
			}
			p.banked += p.shillings;
			p.shillings = 0;
			notes.push("The vault takes your purse.");
		} else if (e.id === "loan") notes.push(...grantLoan(g, p));
		else if (e.id === "repay-loan") {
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
	return notes;
}
function actProse(label, outcome, place, kind) {
	const what = kind === "horror" || kind === "confront" ? "The thing" : place;
	if (outcome === "full") return `${label}. ${what} yields.`;
	if (outcome === "complicated") return `${label}. ${what} yields in part.`;
	return `${label}. ${what} refuses. The loss is written down.`;
}
function settleRitual(g, p, kind, outcome) {
	const notes = [];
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
		g.sites[p.site].state = "sanctified";
		g.sites[p.site].manifestation = null;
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
function giveCommission(g, p) {
	if (p.commissions.length >= 2) return "Your hand is full of unfinished promises.";
	const id = g.commissionDeck.shift();
	if (!id) return void 0;
	p.commissions.push(id);
	return `Commission: ${COMMISSION_BY_ID[id]?.name ?? id}.`;
}
function terrorRose(g) {
	for (const entry of g.nightLog) {
		if (/Terror holds at the night's limit/.test(entry.text)) return true;
		const re = /Terror (\d+) → (\d+)/g;
		let m;
		while (m = re.exec(entry.text)) if (Number(m[2]) > Number(m[1])) return true;
	}
	return false;
}
function siteChangeLine(name, parts) {
	const steps = parts.map((p) => p.stepped).filter((s) => !!s);
	const extras = parts.filter((p) => p.text && !p.stepped).map((p) => p.text);
	let stepLine = "";
	if (steps.length === 1) stepLine = parts.find((p) => p.stepped)?.text || `${name} is now ${steps[0]}.`;
	else if (steps.length >= 2) {
		const last = steps[steps.length - 1];
		stepLine = `${name} is now ${steps.slice(0, -1).join(", ")} and ${last}.`;
	}
	return [...extras, stepLine].filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
}
function worsen(g, id, omen, seeding, source = "omen") {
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
	if (omen && def.area === "docks" && rt.state === "blighted" && !g.docksBend) g.docksBend = true;
	if (rt.state === "sanctified") {
		rt.state = "tense";
		return {
			text: `${def.name} falls from sanctity into tension.`,
			stepped: STATE_LABEL.tense
		};
	}
	if (rt.state === "abandoned") {
		rt.state = "infested";
		spawn(g, id);
		return {
			text: `${def.name} is reclaimed.`,
			stepped: STATE_LABEL.infested
		};
	}
	if (rt.state === "corrupted") {
		if (seeding || g.breachLock) return { text: "The breach does not chain." };
		return {
			text: "",
			spread: [id]
		};
	}
	let steps = 1;
	for (let i = 0; i < steps; i++) {
		if (rt.state === "corrupted") break;
		const idx = Math.max(0, ORDER.indexOf(rt.state));
		rt.state = ORDER[Math.min(ORDER.length - 1, idx + 1)];
		if (rt.state === "infested") spawn(g, id);
	}
	if (omen && def.area === "southwark") {
		if (g.moods.southwark === "hopeful") g.moods.southwark = "fearful";
	}
	refreshMood(g, def.area);
	const word = STATE_LABEL[rt.state];
	return {
		text: `${def.name} is now ${word}.`,
		stepped: word
	};
}
function strikeBreach(g, id) {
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
	if (before === "corrupted") return `The breach stops at ${def.name}. It takes no further step, and the corruption does not chain.`;
	let after = before;
	if (before === "sanctified") after = "normal";
	else if (before === "abandoned") after = "infested";
	else {
		const idx = Math.max(0, ORDER.indexOf(before));
		after = ORDER[Math.min(ORDER.length - 1, idx + 1)];
	}
	rt.state = after;
	if (after === "infested") spawn(g, id);
	refreshMood(g, def.area);
	return `The breach worsens ${def.name} by one step: ${STATE_LABEL[before]} → ${STATE_LABEL[after]}.`;
}
function improve(g, id) {
	const rt = g.sites[id];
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
function spawn(g, id) {
	const rt = g.sites[id];
	if (rt.manifestation) return;
	const pool = MANIFESTS.filter((m) => g.act >= 2 ? true : m.act === 1);
	const prefer = siteOf(id).water && g.act >= 2 ? pool.find((m) => m.id === "herald") : siteOf(id).area === "polar" && g.act >= 2 ? pool.find((m) => m.id === "sailors") : void 0;
	const r = pick(g.seed, pool);
	g.seed = r.seed;
	rt.manifestation = {
		id: (prefer ?? r.item).id,
		hits: 0
	};
}
function refreshMood(g, area) {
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
function explainScore(g, p, stat, skill, opt) {
	const lines = [];
	let score = p.stats[stat];
	lines.push(`${stat} ${score}`);
	if (skill) {
		let v = skillOf(p, skill);
		if (opt?.lead && p.companion && p.companion.id && COMP_BY_ID[p.companion.id]?.skill === skill) v = Math.max(v, p.companion ? COMP_BY_ID[p.companion.id].skillValue : v);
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
	const traitPlus = [];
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
	if (traitPlus.length) {
		score += 1;
		lines.push(traitPlus[0]);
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
	const chaFlat = [];
	if (stat === "CHA") {
		if ((strong(p, "s_society_cha") || skillOf(p, "etiquette") >= 4 && !strong(p, "s_society_cha")) && type === "society") {
			const bonus = strong(p, "s_society_cha") ? 1 : 2;
			chaFlat.push({
				n: bonus,
				label: `Society +${bonus}`
			});
		}
		if (p.holdings.includes("club") && type === "society") chaFlat.push({
			n: 1,
			label: "Club +1"
		});
		if (p.companion?.id === "fane" && area === "mayfair") chaFlat.push({
			n: 2,
			label: "Fane +2"
		});
		if (p.companion?.id === "delphine" && type === "society") chaFlat.push({
			n: 1,
			label: "Delphine +1"
		});
		if (chaFlat.length) {
			const best = chaFlat.reduce((a, b) => b.n > a.n ? b : a);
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
		lines.push("Sword-cane +1");
	}
	if (skill === "investigation" && afterDark(p) && p.items.some((i) => i.id === "lantern")) {
		score += 1;
		lines.push("Lantern +1");
	}
	if (opt?.ward && p.flags.includes("holy")) {
		score += 2;
		lines.push("Holy water +2");
	}
	if (stat === "WIL" && p.flags.includes("dose")) {
		score += 2;
		lines.push("The dose +2");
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
	if (p.sanity <= 5 && (stat === "INT" || stat === "WIL" || stat === "LOR") && !(impairedMind && skill === "medicine")) {
		const pen = p.sanity <= 3 ? 2 : 1;
		score -= pen;
		lines.push(`Shaken −${pen}`);
	}
	if (weak(p, "w_no_dose") && stat === "WIL" && !p.flags.includes("dosed-today") && !p.used.dose) {
		score -= 1;
		lines.push("Undosed −1");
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
	if (g.weather.id === "fog" && stat === "PER") {
		score -= 1;
		lines.push("Fog: −1 PER");
	}
	if (g.weather.id === "rain" && (skill === "investigation" || skill === "survival")) {
		score -= 1;
		lines.push("Rain: −1");
	}
	return {
		score,
		lines
	};
}
function explainPeril(g, p, diff, opt) {
	const lines = [];
	let total = 0;
	const st = g.sites[p.site]?.state ?? "normal";
	const add = (n, label) => {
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
	if (diff === 2) add(2, "Challenging");
	if (diff === 3) add(3, "Very challenging");
	const iso = isolated(g, p);
	if (iso && afterDark(p)) add(1, "Isolated after dark, +1 Peril");
	else if (iso && g.weather.id === "clear") add(1, "Isolated in the cold, +1 Peril");
	if (opt.threat) add(opt.threat, "Threat");
	const mood = g.moods[areaOf(p.site)];
	if (!opt.hush && opt.category === "hostile" && (st === "tense" || mood === "tense")) add(1, "Tense: +1 Peril");
	if (opt.category === "hostile" && mood === "desperate") add(1, "Desperate: +1 Peril");
	if (mood === "fearful" && opt.stat === "CHA") add(2, "Fearful: +2 Peril");
	if (mood === "apathetic" && (opt.skill === "investigation" || opt.skill === "streetwise")) add(2, "Apathetic: +2 Peril");
	if (mood === "corrupted" && opt.skill === "occult") add(2, "Corrupted: +2 Peril");
	if (!opt.hush && g.antagonists.some((a) => a.gone === 0 && a.site === p.site)) add(1, "Foe present");
	if (!opt.hush && p.traits.includes("dreams") && g.heartId === "H1") add(1, "The drowning dream");
	return {
		total,
		lines
	};
}
function endAction(g) {
	const down = g.players.find((p) => p.alive && (p.health <= 0 || p.sanity <= 0));
	if (down && g.modal?.kind !== "final") {
		g.active = g.players.indexOf(down);
		g.modal = { kind: "final" };
		return g;
	}
	if (g.result) return g;
	const ended = doomNow(g);
	if (ended) return ended;
	noteCabinetDay(g);
	const nxt = nextAlive(g, g.active);
	if (nxt === null) return dusk(g);
	g.active = nxt;
	const p = P(g);
	if (p.flags.includes("arriving") && !p.atSea) {}
	return g;
}
function noteCabinetDay(g) {
	const p = g.players[g.active];
	if (!p?.alive) return;
	if (p.traits.includes("dl-diary") && !p.flags.includes("diary-used") && siteOf(p.site).type === "society") {
		p.flags.push("diary-used");
		gainEv(g, p, "F", 1);
		journal(g, p, "Diary of Every Ball. Once an Act, at a Society site, gain 1 Forensic clue.");
	}
	if (p.traits.includes("dl-season") && (g.day === 1 || g.day === 4 || g.day === 7) && !p.flags.includes("season-checked")) {
		p.flags.push("season-checked");
		if (siteOf(p.site).type !== "society") journal(g, p, `The Season's Calendar. The first action was not at a Society site. ${addStanding(g, p, "mayfair", -1, true)}`);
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
		if (siteOf(p.site).type !== "institution") journal(g, p, `Bound to Bethlem. The first action was not at an Institution. ${addStanding(g, p, "southwark", -1, true)}`);
	}
}
function nextAlive(g, from) {
	const n = g.players.length;
	for (let k = 1; k <= n; k++) {
		const i = (from + k) % n;
		const p = g.players[i];
		if (p.alive && !p.passed) return i;
	}
	return null;
}
function dusk(g) {
	if (g.notice === "+1 Evidence: you braved the dark") g.notice = null;
	if (g.day < 9 && g.imperatives.every((i) => i.stage >= 4)) return finish(g, false, "London endures. You have won. Both dooms are answered. The veil holds.");
	captureBoard(g);
	g.phase = "night";
	g.nightBase = g.terror;
	g.nightLog = [];
	g.nightQ = [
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
		{ t: "corrupt" }
	];
	if (g.day === 3 || g.day === 6 || g.day === 9) g.nightQ.push({ t: "act" });
	if (g.day === 9) g.nightQ.push({ t: "ninth" });
	g.nightQ.push({ t: "done" });
	g.modal = { kind: "night" };
	g.breached = [];
	g.flags = g.flags.filter((f) => f !== "hold-said" && f !== "telegram-ready" && f !== "cap-noted" && f !== "terror-clipped" && !f.startsWith("terror-blocked:") && !f.startsWith("omen-held:"));
	return advanceNight(g);
}
function riverCalls(g, p) {
	if (p.atSea || !p.traits.includes("sm-rivercall")) return null;
	const s = siteOf(p.site);
	if (s.type !== "port" && !s.name.toLowerCase().includes("foreshore")) return null;
	const r = die(g.seed, 6);
	g.seed = r.seed;
	const bite = r.n <= 3 ? g.terror >= 10 ? 2 : 1 : 0;
	if (!bite) return `The River Calls. A d6 shows ${r.n}. The river is quiet.`;
	const before = p.sanity;
	hurt(g, p, 0, bite);
	const lost = before - p.sanity;
	return lost ? `The River Calls. A d6 shows ${r.n}. −${lost} Sanity.` : `The River Calls. A d6 shows ${r.n}. Sanity does not fall further.`;
}
function settleDoss(g, pl, choice) {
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
function advanceNight(g0, depth = 0) {
	return vpCall(g0, () => advanceNightNow(g0, depth));
}
function advanceNightNow(g0, depth = 0) {
	const g = clone(g0);
	if (g.modal?.kind === "choice" || g.modal?.kind === "fork" || g.modal?.kind === "final") return g;
	if (g.flags.includes("telegram-ready") && !g.nightQ.some((c) => c.t === "choice")) return g;
	if (g.phase === "night" && g.nightBase === void 0) g.nightBase = g.terror;
	if (depth === 0) g.nightCut = g.nightLog.length;
	const snapT = g.terror;
	const snapC = clockSnap(g);
	const snapL = g.nightLog.length;
	const cmd = g.nightQ.shift();
	if (!cmd) return g;
	if (cmd.t === "lodging") {
		const lines = [];
		const mend = [];
		const doss = [];
		for (const p of g.players.filter((p) => p.alive)) {
			if (safeHere(g, p)) {
				const paid = payLodging(g, p);
				const bed = paid ? ` Pays ${paid}s for the bed.` : " The bed costs nothing.";
				const stName = g.sites[p.site]?.state;
				const wounded = stName === "blighted" || stName === "infested" || stName === "abandoned" || stName === "corrupted";
				if (!p.atSea) {
					const hurtBed = p.health < p.maxHealth || p.sanity < p.maxSanity;
					if (hurtBed) mend.push(p.id);
					if (wounded && stName) lines.push(`${p.name} has shelter at ${siteOf(p.site).name}. The board marks it ${STATE_LABEL[stName]}. The night's tax does not land.${bed}${hurtBed ? " A recovery is offered." : " Nothing is left to mend."}`);
					else if (hurtBed) lines.push(`${p.name} sleeps safe from the night's tax.${bed} A recovery is offered.`);
					else lines.push(`${p.name} sleeps safe from the night's tax.${bed} Nothing is left to mend.`);
				} else lines.push(`${p.name} is at sea. Safe, and unrested.`);
			} else {
				const beforeH = p.health;
				const beforeS = p.sanity;
				hurt(g, p, isolated(g, p) ? 1 : 0, g.weather.id === "drizzle" ? 2 : 1);
				const tax = [`−${beforeS - p.sanity} Sanity`];
				if (beforeH !== p.health) tax.unshift(`−${beforeH - p.health} Health`);
				const warn = beforeS <= 5 ? ` Sanity was already ${beforeS} before the tax.` : "";
				const drizzle = g.weather.id === "drizzle" ? " Light Drizzle." : "";
				lines.push(`${p.name} is exposed at ${siteOf(p.site).name}. The night takes a tax (${tax.join(", ")}).${warn}${drizzle}`);
				if (p.traits.includes("marked") || p.traits.includes("in-marked") || p.traits.includes("of-marked") || p.traits.includes("ag-marked")) {
					const r = die(g.seed, 6);
					g.seed = r.seed;
					if (r.n <= 2) {
						spawnNamed(g, p.site, "wraith");
						const cabinet = p.traits.includes("in-marked") || p.traits.includes("of-marked") || p.traits.includes("ag-marked");
						lines.push(cabinet ? `Marked by the Fog. A d6 shows ${r.n}. A Fog-Wraith appears at ${siteOf(p.site).name}.` : "The fog raises a wraith where they slept.");
					}
				}
			}
			if (!p.atSea && p.traits.includes("ur-doss") && p.site === "L-WC1") {
				const r = die(g.seed, 6);
				g.seed = r.seed;
				if (r.n <= 2) doss.push(p.id);
			}
			const called = riverCalls(g, p);
			if (called) lines.push(called);
		}
		g.nightLog.push({
			title: "Lodging",
			text: lines.join(" ")
		});
		if (lines.length) log(g, `Night lodging. ${lines.join(" ")}`);
		for (const id of mend.reverse()) g.nightQ.unshift({
			t: "mend",
			playerId: id
		});
		for (const id of doss.reverse()) g.nightQ.unshift({
			t: "doss",
			playerId: id
		});
	} else if (cmd.t === "mend") {
		const pl = g.players.find((p) => p.id === cmd.playerId);
		if (pl) {
			const options = [];
			if (pl.health < pl.maxHealth) options.push({
				id: "lodge-health",
				label: "Mend 1 Health",
				detail: `Health becomes ${Math.min(pl.maxHealth, pl.health + 1)}/${pl.maxHealth}.`
			});
			if (pl.sanity < pl.maxSanity) options.push({
				id: "lodge-sanity",
				label: "Quiet 1 Sanity",
				detail: `Sanity becomes ${Math.min(pl.maxSanity, pl.sanity + 1)}/${pl.maxSanity}.`
			});
			if (!options.length) g.nightLog.push({
				title: "Safe lodging",
				text: `${pl.name} slept safe and is already whole. Nothing is mended.`
			});
			else {
				g.flags.push(`lodge:${pl.id}`);
				g.modal = {
					kind: "fork",
					title: "Safe lodging",
					text: `${pl.name} slept safe. Recover what is not already full. Health ${pl.health}/${pl.maxHealth}. Sanity ${pl.sanity}/${pl.maxSanity}.`,
					options
				};
				return g;
			}
		}
	} else if (cmd.t === "doss") {
		const pl = g.players.find((p) => p.id === cmd.playerId);
		if (pl?.alive) {
			const coin = pl.shillings >= 1;
			const choices = pl.items.map((it, i) => ({
				i,
				name: ITEMS.find((x) => x.id === it.id)?.name ?? "an item"
			}));
			if (coin && choices.length || choices.length > 1) {
				g.flags.push(`doss:${pl.id}`);
				g.modal = {
					kind: "fork",
					title: "Doss-House Thief",
					text: `${pl.name} lodged at the Rookery. Lose 1s or one chosen item.`,
					options: [...coin ? [{
						id: "doss-coin",
						label: "Lose 1s",
						detail: `Purse becomes ${pl.shillings - 1}s.`
					}] : [], ...choices.map((c) => ({
						id: `doss-item:${c.i}`,
						label: `Lose ${c.name}`,
						detail: "The thief takes this from the pockets."
					}))]
				};
				return g;
			}
			const line = settleDoss(g, pl, coin ? "coin" : choices.length === 1 ? choices[0].i : "none");
			g.nightLog.push({
				title: "Doss-House Thief",
				text: line
			});
			log(g, line);
		}
	} else if (cmd.t === "nightroll") {
		if (g.breathing) g.nightLog.push({
			title: "Breathing room",
			text: "A stage was finished today. The night does not roll its die."
		});
		else {
			let seed = g.seed;
			const a = die(seed, 20);
			seed = a.seed;
			let face = a.n;
			let other = null;
			const paranoia = g.quietStreak >= 3;
			if (paranoia) {
				const b = die(seed, 20);
				seed = b.seed;
				other = b.n;
				face = Math.min(a.n, b.n);
			}
			g.seed = seed;
			const rollBit = paranoia ? `Night Roll (Paranoia, 2d20 keep lower): ${a.n} and ${other} → ${face}.` : `Night Roll: d20 → ${face}.`;
			const bond3 = g.players.some((p) => p.alive && p.companion && p.companion.bond >= 3 && safeHere(g, p));
			const terror = face <= 2;
			const dream = face === 3;
			const shift = face === 4;
			if (bond3 && face <= 2) {
				for (const p of g.players) if ((p.companion?.bond ?? 0) === 3) stepEmotion(p, -1);
			}
			let rose = "";
			if (terror) {
				rose = addTerror(g, 1, "Something watched you sleep.");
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
					for (const entry of g.nightLog) if (/sleeps safe/.test(entry.text)) entry.text = entry.text.replace(/sleeps safe from the night's tax/g, "has shelter, though the ground will not stay quiet");
				}
				const changed = before !== after || (w.spread?.length ?? 0) > 0;
				const result = /ward/i.test(w.text) ? w.text : changed ? w.text ? `A lodging site worsens. ${w.text}` : "A lodging site worsens." : w.text || "A lodging site worsens.";
				g.nightLog.push({
					title: "Night roll",
					text: `${rollBit} ${result}`.replace(/\s{2,}/g, " ").trim()
				});
				if (w.spread?.length) queueBreach(g, r.item, "The safe place shifted onto corrupted ground.");
			} else if (terror || dream) {
				const result = rose || (dream ? "Terror rises by 1. Dream Vision." : "Terror rises by 1.");
				g.nightLog.push({
					title: "Night roll",
					text: `${rollBit} ${result}`.replace(/\s{2,}/g, " ").trim()
				});
			} else g.nightLog.push({
				title: "Night roll",
				text: `${rollBit} The roll was high. The city hates that this is comforting.`
			});
			if (g.terror >= 10) {
				const walked = [];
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
					g.nightLog.push({
						title: "Sleepwalker",
						text
					});
					log(g, text);
				}
			}
		}
	} else if (cmd.t === "event") {
		const r = die(g.seed, 20);
		g.seed = r.seed;
		const text = nightEvent(g, r.n);
		if (text) g.nightLog.push({
			title: "The world moves",
			text
		});
	} else if (cmd.t === "omen-named") {
		const id = g.omenSite;
		if (!id || !g.sites[id]) g.nightLog.push({
			title: "Tonight's Omen",
			text: "Tonight's Omen finds no site left to name."
		});
		else {
			const name = siteOf(id).name;
			const warded = !!g.sites[id].ward;
			const w = worsen(g, id, true, false);
			if (warded) g.nightLog.push({
				title: "Tonight's Omen",
				text: `${name} was warded. Tonight's Omen is stopped. The salt holds. The ward is spent.`
			});
			else {
				const text = w.text ? `Tonight's Omen falls on ${name}. ${w.text}` : `Tonight's Omen falls on ${name}.`;
				g.nightLog.push({
					title: "Tonight's Omen",
					text: text.replace(/\s{2,}/g, " ").trim()
				});
				if (w.spread?.length) queueBreach(g, id, "Tonight's Omen opened it.");
			}
		}
	} else if (cmd.t === "omen") {
		const rate = omenRate(g);
		const index = g.nightLog.filter((l) => l.title.startsWith("Omen")).length;
		if (index >= rate) {} else {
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
				if (w.text) g.nightLog.push({
					title: `Omen ${index + 1}`,
					text: w.text
				});
				if (w.spread?.length) queueBreach(g, card, "An omen opened it.");
			}
		}
	} else if (cmd.t === "clocks") {
		const lines = [];
		const breaches = [];
		let calamityUsed = false;
		for (const imp of g.imperatives) {
			if (imp.stage >= 4) continue;
			const step = g.terror >= 10 && (g.day < 7 || g.day > 8) ? 2 : 1;
			const before = imp.clock;
			const def = IMP_BY_ID[imp.id];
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
				const rose = addTerror(g, 2, `${def.name}: calamity.`);
				imp.clock = 3;
				const ant = g.antagonists.find((a) => a.id === def.antagonist);
				let extra = "";
				if (ant) {
					const w = worsen(g, ant.site, false, false, "calamity");
					extra = w.text ? ` ${w.text}` : "";
					if (w.spread?.length) breaches.push({
						from: ant.site,
						why: "A calamity opened it."
					});
				}
				const named = ant ? siteOf(ant.site).name : "";
				const flavor = (/holds at/.test(rose) ? "" : cleanRise(def.calamity)).replace(/a foreshore site/gi, named || "the foreshore");
				const jumped = Math.max(0, 6 - before);
				const clockLine = `${before >= 6 ? `${def.name} is already at 6/6.` : `${def.name} ${before}/6 → 6/6 (+${jumped}).`} Calamity. The clock fills, then is set to 3/6. Extra pips are lost.`;
				log(g, clockLine);
				const line = [
					clockLine,
					flavor,
					rose,
					extra
				].filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
				lines.push(line);
			} else {
				imp.clock = before + step;
				const line = `${def.name} ${before}/6 → ${imp.clock}/6. The clock advances ${step === 1 ? "one pip" : "two pips"} because Terror is ${g.terror}.`;
				lines.push(line);
				log(g, line);
			}
		}
		queueBreaches(g, breaches);
		g.nightLog.push({
			title: "Clocks",
			text: lines.join(" ") || "No doom is ticking."
		});
	} else if (cmd.t === "deadlines") {
		const lines = [];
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
					const who = g.players.filter((p) => p.companion).map((p) => COMP_BY_ID[p.companion.id]?.name ?? "Your companion");
					const names = who.length ? who.join(" and ") : "Your companion";
					lines.push(`${names} will leave if Someone You Care About is not answered. One night remains. They go because the crisis was ignored, not because you sent them away.`);
				}
			}
		}
		const body = lines.join(" ");
		g.nightLog.push({
			title: "Pressures",
			text: body || "Nothing is due."
		});
	} else if (cmd.t === "antagonists") {
		const lines = [];
		const breaches = [];
		for (const ant of g.antagonists) {
			if (ant.gone > 0) {
				ant.gone -= 1;
				if (ant.gone === 0) lines.push(`${ANTAGONISTS.find((a) => a.id === ant.id)?.name} returns.`);
				continue;
			}
			const r = die(g.seed, 6);
			g.seed = r.seed;
			const scheme = g.playerCount === 1 ? r.n <= 4 : r.n <= 3;
			const def = ANTAGONISTS.find((a) => a.id === ant.id);
			if (scheme) {
				if (def.scheme === "worsen") {
					const place = siteOf(ant.site).name;
					const before = g.sites[ant.site]?.state;
					const w = worsen(g, ant.site, false, false, "scheme");
					const after = g.sites[ant.site]?.state;
					if (w.spread?.length && !/ward/i.test(w.text)) breaches.push({
						from: ant.site,
						why: "A foe opened it."
					});
					if (before && after && before !== after) {
						const verb = after === "blighted" ? "blights" : after === "infested" ? "infests" : after === "corrupted" ? "corrupts" : after === "tense" ? "strains" : "worsens";
						const blow = `${def.name} ${verb} ${place}`;
						lines.push(`${blow}.`);
						lines.push(`${blow}, which is now ${STATE_LABEL[after]}.`);
					} else if (/ward/i.test(w.text)) lines.push(`${def.name} strikes at ${place}. ${w.text}`);
					else if (w.spread?.length) lines.push(`${def.name} strikes at ${place}. The corruption looks for a new door.`);
					else lines.push(w.text ? `${def.name} schemes at ${place}. ${w.text}` : `${def.name} schemes at ${place}.`);
				} else if (def.scheme === "sanity") {
					const hits = [];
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
					const hits = [];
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
		const body = lines.join(" ");
		g.nightLog.push({
			title: "Antagonists",
			text: body || "No one moves."
		});
	} else if (cmd.t === "corrupt") {
		const bits = [];
		for (const pl of g.players) {
			if (!pl.alive || g.sites[pl.site]?.state !== "corrupted") continue;
			const before = pl.sanity;
			hurt(g, pl, 0, 1);
			const lost = before - pl.sanity;
			const line = lost ? `${pl.name} on corrupted ground at ${siteOf(pl.site).name}: −${lost} Sanity. Now ${pl.sanity}/${pl.maxSanity}.` : `${pl.name} on corrupted ground at ${siteOf(pl.site).name} loses no further Sanity.`;
			bits.push(line);
			log(g, line);
		}
		if (!bits.length) {} else g.nightLog.push({
			title: "Corrupted night",
			text: bits.join(" ")
		});
	} else if (cmd.t === "act") {
		const lines = scoreAct(g);
		const back = shuffle(g.seed, g.omenDiscard);
		g.seed = back.seed;
		g.omen = [...back.arr, ...g.omen];
		g.omenDiscard = [];
		const majority = "Majority means the most standing in a district, once holdings are added and infamy is taken away. A tie shares the lesser prize. No standing means no majority.";
		const bills = [];
		for (const pl of g.players) {
			if (!pl.alive || !pl.traits.includes("of-half")) continue;
			if (pl.shillings >= 1) {
				loseMoney(pl, 1);
				bills.push(`Half-Pay and Mess Bills. ${pl.name} pays 1s. Purse ${pl.shillings}s.`);
			} else {
				const note = addStanding(g, pl, "mayfair", -1, true);
				bills.push(`Half-Pay and Mess Bills. ${pl.name} cannot pay 1s. ${note}`);
			}
		}
		for (const line of bills) log(g, line);
		g.nightLog.push({
			title: `Act ${g.act} ends`,
			text: `${majority} ${lines.join(" ") || "No district has a majority."}${bills.length ? ` ${bills.join(" ")}` : ""}`
		});
	} else if (cmd.t === "ninth") {
		const unresolved = g.imperatives.filter((i) => i.stage < 4).length;
		const rose = unresolved ? addTerror(g, unresolved * 3, "Unresolved dooms present their bill.") : "";
		g.nightLog.push({
			title: "The ninth night",
			text: unresolved ? `${unresolved} doom${unresolved > 1 ? "s" : ""} unpaid. ${rose}` : "Both dooms are quiet. Morning will be a reckoning of a gentler kind."
		});
	} else if (cmd.t === "done") {
		const rose = g.terror > (g.nightBase ?? g.terror) || terrorRose(g);
		for (const entry of g.nightLog) {
			if (!/The city is quiet/.test(entry.text)) continue;
			if (rose) entry.text = entry.text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
		}
		if (!rose && !g.nightLog.some((l) => /The city is quiet\./.test(l.text))) g.nightLog.push({
			title: "The city",
			text: "The city is quiet."
		});
		sealNight(g, snapT, snapC, snapL);
		const ended = doomNow(g);
		if (ended) return ended;
		if (!g.flags.includes("telegram-ready")) g.flags.push("telegram-ready");
		g.modal = { kind: "night" };
		return g;
	} else if (cmd.t === "choice") {
		const name = cmd.from ? siteOf(cmd.from).name : "the corruption";
		const why = cmd.why || "The corruption will not stay put.";
		if (cmd.closed === "ward") {
			const logged = [...g.log].reverse().find((l) => /Terror \d+ → \d+/.test(l.text) && l.day === g.day);
			const rose = logged && g.terror !== snapT ? logged.text : "";
			const line = `${name} was warded. The salt holds. The ward is spent. The breach does not open.${rose ? ` ${rose}` : ""}`;
			g.nightLog.push({
				title: "Ward",
				text: line
			});
			if (!rose) log(g, line);
		} else if (!cmd.seen) {
			if (cmd.closed === "nowhere" || cmd.sites.length < 2) {
				const rose = addTerror(g, 1, `Breach at ${name}. ${why} Nowhere connected can take the spread.`);
				const line = rose || `Breach at ${name}. ${why}`;
				g.nightLog.push({
					title: "Breach",
					text: line
				});
				if (!rose) log(g, line);
			} else {
				const rose = addTerror(g, 1, `Breach at ${name}. ${why}`);
				const line = rose || `Breach at ${name}. ${why}`;
				g.nightLog.push({
					title: "Breach",
					text: line
				});
				if (!rose) log(g, line);
				if (g.terror < 15) g.nightQ.unshift({
					...cmd,
					seen: true
				});
			}
		} else if (g.terror >= 15) {} else {
			g.nightQ.unshift(cmd);
			g.modal = {
				kind: "choice",
				title: "Breach",
				text: cmd.prompt,
				sites: cmd.sites,
				marks: cmd.marks
			};
			return g;
		}
	}
	sealNight(g, snapT, snapC, snapL);
	const ended = doomNow(g);
	if (ended) return ended;
	if (g.players.some((p) => p.alive && (p.health <= 0 || p.sanity <= 0))) {
		const down = g.players.find((p) => p.alive && (p.health <= 0 || p.sanity <= 0));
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
function chooseSpread(g0, siteId) {
	const g = clone(g0);
	const cmd = g.nightQ[0];
	if (!cmd || cmd.t !== "choice") return g0;
	g.nightQ.shift();
	g.breachLock = true;
	const text = cmd.marks?.[siteId] === "+1 Terror, no spread" || g.sites[siteId]?.state === "corrupted" ? `No spread: +1 Terror, no spread. The breach stops at ${siteOf(siteId).name}. It takes no further step, and the corruption does not chain.` : strikeBreach(g, siteId);
	g.breachLock = false;
	g.nightLog.push({
		title: "Spread",
		text
	});
	g.modal = { kind: "night" };
	return advanceNight(g);
}
function readAndRise(g0) {
	const g = clone(g0);
	if (g.phase !== "night" || g.result) return g0;
	if (g.modal?.kind === "choice" || g.modal?.kind === "fork" || g.modal?.kind === "final") return g0;
	if (!g.flags.includes("telegram-ready")) return g0;
	if (g.nightQ.some((c) => c.t === "choice")) return g0;
	g.flags = g.flags.filter((f) => f !== "telegram-ready");
	return finishNight(g);
}
function splitSentences(text) {
	return text.replace(/\b(?:St|No|Nos|Mr|Mrs|Ms|Dr|Prof|Jr|Sr|Capt|Rev|Hon|Mt|Ft|Ltd|Sgt|Col|Gen|Lt)\./g, (m) => `${m.slice(0, -1)}\u0001`).split(/(?<=\.)\s+/).map((s) => s.replace(/\u0001/g, ".").trim()).filter(Boolean);
}
function telegramHeading(title, bit) {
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
function splitStates(phrase) {
	return phrase.replace(/\.$/, "").split(/\s*,\s*and\s*|\s+and\s+|\s*,\s*/).map((s) => s.trim()).filter(Boolean);
}
function joinStates(states) {
	const uniq = [];
	for (const s of states) if (s && !uniq.includes(s)) uniq.push(s);
	if (uniq.length <= 1) return uniq[0] ?? "";
	if (uniq.length === 2) return `${uniq[0]} and ${uniq[1]}`;
	return `${uniq.slice(0, -1).join(", ")}, and ${uniq[uniq.length - 1]}`;
}
function parseSiteNow(text) {
	const idx = text.lastIndexOf(" is now ");
	if (idx < 0 || !text.trim().endsWith(".")) return null;
	const phrase = text.slice(idx + 8).replace(/\.$/, "").trim();
	const left = text.slice(0, idx);
	const dot = left.lastIndexOf(". ");
	const prefix = dot >= 0 ? left.slice(0, dot + 1).trim() : "";
	const name = (dot >= 0 ? left.slice(dot + 2) : left).trim();
	if (!name || !/^[A-Z]/.test(name) || name.length > 80) return null;
	if (/^(Terror|Night|Calamity|Extra)\b/.test(name)) return null;
	return {
		prefix,
		name,
		phrase
	};
}
function nightTelegram(g) {
	const rose = g.terror > (g.nightBase ?? g.terror) || terrorRose(g);
	const lines = [];
	for (const entry of g.nightLog) {
		if (entry.title === "Dawn waits") continue;
		let text = entry.text.replace(/\s{2,}/g, " ").trim();
		if (!text) continue;
		if (rose) text = text.replace(/\s*The city is quiet\.?/g, "").replace(/\s{2,}/g, " ").trim();
		if (!text) continue;
		if (/^The city is quiet\.?$/.test(text)) {
			lines.push({
				heading: "The city",
				text: "The city is quiet."
			});
			continue;
		}
		const bits = splitSentences(text);
		const night = /^night roll$/i.test(entry.title);
		const face = text.match(/→\s*(\d+)\./)?.[1] ?? "";
		for (let i = 0; i < bits.length; i++) {
			const raw = bits[i].trim();
			const bit = rose ? raw.replace(/\s*The city is quiet\.?/g, "").trim() : raw;
			if (!bit || /^The city is quiet\.?$/.test(bit)) {
				if (!rose && /^The city is quiet\.?$/.test(raw)) lines.push({
					heading: "The city",
					text: "The city is quiet."
				});
				continue;
			}
			const tm = bit.match(/^Terror (\d+) → (\d+) \(([+−])(\d+)\)\.?\s*(.*)$/);
			if (tm) {
				const sign = tm[3];
				const n = tm[4];
				let why = (tm[5] ?? "").replace(/\.$/, "").trim();
				let dream = /Dream Vision/.test(why);
				if (!why) {
					const nxt = bits[i + 1]?.trim() ?? "";
					if (night && /^(Something watched you sleep|Dream Vision)\.?$/.test(nxt)) {
						dream = /Dream Vision/.test(nxt);
						why = "roll";
						i += 1;
					} else if (!night) {
						const rest = [];
						let j = i + 1;
						while (j < bits.length) {
							const step = bits[j].trim();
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
				const shown = night && (why === "roll" || /Something watched you sleep|Dream Vision/.test(why) || !why) ? `${sign}${n} Terror — Night Roll (${face})` : why && why !== "roll" ? `${sign}${n} Terror — ${why.replace(/\.$/, "").trim()}` : `${sign}${n} Terror`;
				const heading = night ? "Night Roll" : entry.title === "Breach" || entry.title === "Ward" ? "Breaches" : /calamity/i.test(why) || /calamity/i.test(shown) ? "Calamities" : telegramHeading(entry.title, shown);
				lines.push({
					heading,
					text: shown.replace(/\s{2,}/g, " ").trim()
				});
				if (dream) lines.push({
					heading: "Night Roll",
					text: "Dream Vision."
				});
				continue;
			}
			if (/^Terror holds at the night's limit/.test(bit)) {
				const sentence = bit.endsWith(".") ? bit : `${bit}.`;
				lines.push({
					heading: telegramHeading(entry.title, sentence),
					text: sentence
				});
				continue;
			}
			const sentence = bit.endsWith(".") ? bit : `${bit}.`;
			lines.push({
				heading: telegramHeading(entry.title, sentence),
				text: sentence
			});
		}
	}
	const seen = /* @__PURE__ */ new Map();
	const merged = [];
	for (const line of lines) {
		if (line.text === "The city is quiet.") continue;
		const site = parseSiteNow(line.text);
		if (!site) {
			merged.push(line);
			continue;
		}
		const states = splitStates(site.phrase);
		const prev = seen.get(site.name);
		const written = (prefix, phrase) => {
			const body = `${site.name} is now ${phrase}.`;
			return prefix ? `${prefix} ${body}` : body;
		};
		if (prev === void 0) {
			seen.set(site.name, merged.length);
			merged.push({
				heading: site.prefix ? line.heading : "Site Changes",
				text: written(site.prefix, joinStates(states))
			});
		} else {
			const old = merged[prev];
			const oldSite = parseSiteNow(old.text);
			const prior = oldSite ? splitStates(oldSite.phrase) : [];
			merged[prev] = {
				heading: old.heading,
				text: written(oldSite?.prefix ?? "", joinStates([...prior, ...states]))
			};
		}
	}
	const sealed = g.flags.includes("telegram-ready") || g.nightLog.some((l) => /The city is quiet\./.test(l.text));
	if (!rose && sealed) merged.push({
		heading: "The city",
		text: "The city is quiet."
	});
	const apart = (t) => /^[+−]\d+ Terror\b/.test(t) || t === "Dream Vision." || t === "The city is quiet." || / is now /.test(t) || /^Terror holds/.test(t) || /no spread/i.test(t);
	const joined = [];
	for (const line of merged) {
		if (!line.text.trim()) continue;
		const prev = joined[joined.length - 1];
		if (prev && prev.heading === line.heading && !apart(prev.text) && !apart(line.text)) prev.text = `${prev.text.replace(/\s+$/, "")} ${line.text}`.replace(/\s{2,}/g, " ").trim();
		else joined.push({ ...line });
	}
	const band = (line) => {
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
	return joined.map((line, i) => ({
		line,
		i,
		b: band(line)
	})).sort((a, b) => a.b - b.b || a.i - b.i).map(({ line }) => {
		if (line.text === "The city is quiet.") return {
			heading: "The city",
			text: "The city is quiet."
		};
		if (/ is now /.test(line.text) || line.heading === "Site Changes") return {
			heading: "Site Changes",
			text: line.text
		};
		return line;
	});
}
function debugJump(g0, day, phase) {
	const g = clone(g0);
	if (g.screen !== "play" || !g.players.length || g.result) return g0;
	const d = Math.max(1, Math.min(9, Math.floor(Number(day)) || 1));
	g.day = d;
	g.act = d <= 3 ? 1 : d <= 6 ? 2 : 3;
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
	if (phase === "dawn") {
		assignOmen(g);
		const lines = [
			"The Morning Chronicle.",
			rumourLine(g.day),
			`Terror stands at ${g.terror}.`
		];
		const grace = grantGrace(g);
		if (grace) lines.push(grace);
		lines.push(...paperCrises(g));
		lines.push(omenPaper(g));
		lines.push(`Day ${g.day}. ${g.act === 1 ? "Subtle dread" : g.act === 2 ? "The city has noticed" : "Reality is fraying"}.`);
		lines.push(chronicleMood(g.terror));
		if (g.day === 1) lines.push(worldLine(g));
		pushSeasonDawn(g, lines);
		g.modal = {
			kind: "dawn",
			lines
		};
	}
	if (phase === "night") {
		g.nightBase = g.terror;
		g.nightLog = [{
			title: "The city",
			text: "The city is quiet."
		}];
		g.flags.push("telegram-ready");
		g.modal = { kind: "night" };
	}
	return g;
}
function debugVitals(g0, patch) {
	return vpCall(g0, () => debugVitalsNow(g0, patch));
}
function debugVitalsNow(g0, patch) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p) return g0;
	if (patch.health !== void 0) p.health = clamp(Math.floor(patch.health), 0, p.maxHealth);
	if (patch.sanity !== void 0) p.sanity = clamp(Math.floor(patch.sanity), 0, p.maxSanity);
	if (patch.shillings !== void 0) p.shillings = Math.max(0, Math.floor(patch.shillings));
	if (patch.hours !== void 0) p.hours = Math.max(0, Math.floor(patch.hours));
	if (patch.terror !== void 0) {
		g.terror = clamp(Math.floor(patch.terror), 0, 15);
		g.shownTerror = g.terror;
		if (g.terror >= 15) {
			if (!g.flags.some((f) => f.startsWith("doom:"))) g.flags.push("doom:The tester set Terror to 15.");
		} else g.flags = g.flags.filter((f) => !f.startsWith("doom:"));
	}
	return g;
}
function debugHoursZero(g0) {
	return debugVitals(g0, { hours: 0 });
}
function debugTriggerNight(g0) {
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
function debugSite(g0, siteId, state) {
	const g = clone(g0);
	const rt = g.sites[siteId];
	if (!rt) return g0;
	const next = {
		calm: "normal",
		normal: "normal",
		tense: "tense",
		blighted: "blighted",
		infested: "infested",
		corrupted: "corrupted"
	}[state.toLowerCase()];
	if (!next) return g0;
	rt.state = next;
	if (next !== "infested" && next !== "corrupted") rt.manifestation = null;
	return g;
}
function debugMove(g0, siteId) {
	const g = clone(g0);
	if (!g.sites[siteId]) return g0;
	const p = g.players[g.active];
	if (!p) return g0;
	p.site = siteId;
	p.atSea = false;
	if (!p.visited.includes(siteId)) p.visited.push(siteId);
	return g;
}
function debugScore(g0, vp) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p || !Number.isFinite(vp)) return g0;
	const n = Math.max(0, Math.floor(vp));
	p.vp = n;
	g.flags = g.flags.filter((f) => !f.startsWith(`debug-score:${p.id}:`));
	g.flags.push(`debug-score:${p.id}:${n}`);
	return g;
}
function debugCompanion(g0, id) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p) return g0;
	if (!id) {
		p.companion = null;
		return g;
	}
	if (!COMP_BY_ID[id]) return g0;
	p.companion = {
		id,
		bond: 1,
		emotion: "calm"
	};
	return g;
}
function debugWeather(g0, id) {
	const g = clone(g0);
	if (g.screen !== "play" || !g.players.length) return g0;
	const def = WEATHER.find((w) => w.id === id);
	if (!def) return g0;
	g.weather = {
		id: def.id,
		daysLeft: def.days
	};
	return g;
}
function debugSeason(g0, id) {
	const g = clone(g0);
	if (g.screen !== "play" || !g.players.length) return g0;
	assignSeason(g, id === "cordon" || id === "banks" ? id : void 0);
	if (g.modal?.kind === "dawn") {
		const lines = g.modal.lines.filter((l) => l !== CORDON_DAWN && l !== BANKS_DAWN);
		pushSeasonDawn(g, lines);
		g.modal = {
			...g.modal,
			lines
		};
	}
	return g;
}
function debugPinTrait(g0, id) {
	const g = clone(g0);
	const p = g.players[g.active];
	const trait = TRAITS.find((t) => t.id === id);
	if (!p || !trait || ![
		"inspector",
		"urchin",
		"officer",
		"agent",
		"keeper"
	].includes(trait.calling ?? "") && trait.id !== "dl-delicate") return g0;
	if (p.traits.includes(id)) p.traits = p.traits.filter((t) => t !== id);
	else p.traits = [...p.traits, id];
	return g;
}
/** Sets the four Evidence counts. No toast, no flag, no clock, no event, and no pending card. */
function debugEvidence(g0, counts) {
	const g = clone(g0);
	if (g.screen !== "play" || g.result || !g.players.length) return g0;
	const p = g.players[g.active];
	if (!p) return g0;
	const next = {
		T: counts.T,
		F: counts.F,
		A: counts.A,
		C: counts.C
	};
	for (const key of [
		"T",
		"F",
		"A",
		"C"
	]) if (!Number.isFinite(next[key])) return g0;
	for (const key of [
		"T",
		"F",
		"A",
		"C"
	]) p.evidence[key] = clamp(Math.floor(next[key]), 0, 9);
	return g;
}
/** Sets Standing and Infamy in the district the investigator is standing in. Writes no debug flag. */
function debugStanding(g0, standing, infamy) {
	return vpCall(g0, () => debugStandingNow(g0, standing, infamy));
}
function debugStandingNow(g0, standing, infamy) {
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
var UNKNOWN_CARD = "lh-unknown-card";
var DOCKS_CHANGED = "The docks have changed since you last walked them. A fresh card is drawn.";
function cardDeckKey(key) {
	return key !== "companions";
}
function scrubCardPiles(g) {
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
function openCardId(modal) {
	if (!modal || modal.kind !== "roll") return void 0;
	return modal.cardId;
}
/** Drop unknown card ids. If one is open, close it, say so, and draw again from the same deck. */
function repairLoaded(g0) {
	const g = clone(g0);
	scrubCardPiles(g);
	const open = openCardId(g.modal) ?? (g.pending ? openCardId(g.pending) : void 0);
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
	const card = CARD_BY_ID[drawn];
	g.seenCards ??= [];
	if (!g.seenCards.includes(card.id)) g.seenCards.push(card.id);
	g.modal = {
		kind: "roll",
		title: card.title,
		flavor: card.flavor,
		category: card.category,
		approaches: card.approaches,
		cardId: card.id,
		ctx: { type: "encounter" }
	};
	return g;
}
function debugAddUnknownCard(g0) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p) return g0;
	const key = p.site;
	g.decks[key] = [UNKNOWN_CARD, ...g.decks[key] ?? []];
	g.discards[key] = [UNKNOWN_CARD, ...g.discards[key] ?? []];
	return g;
}
function debugOpenUnknownCard(g0) {
	const g = clone(g0);
	if (!g.players.length) return g0;
	g.modal = {
		kind: "roll",
		title: "A card from another year",
		flavor: "",
		approaches: [],
		cardId: UNKNOWN_CARD,
		ctx: { type: "encounter" }
	};
	return g;
}
function debugEmptyDeck(g0) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p) return g0;
	g.decks[p.site] = [];
	return g;
}
function debugFillLog(g0) {
	const g = clone(g0);
	g.log = [];
	for (let i = 1; i <= 310; i++) log(g, `Log line ${i}`);
	return g;
}
/** Restore today's hidden-place Search and this site's encounter deck. Does not touch Evidence, the daily bonus, or a pending card. */
function debugRearm(g0) {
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
	const back = [...g.discards[key] ?? [], ...g.decks[key] ?? []];
	const shuffled = shuffle(g.seed, back);
	g.seed = shuffled.seed;
	g.decks[key] = shuffled.arr;
	g.discards[key] = [];
	g.seenCards = (g.seenCards ?? []).filter((id) => CARD_BY_ID[id]?.site !== key);
	const seen = g.seenToday[p.id];
	if (seen) g.seenToday[p.id] = seen.filter((id) => id !== key);
	return g;
}
/** Clear today's braved-the-dark limit for the investigator at the table. */
function debugResetBonus(g0) {
	const g = clone(g0);
	const p = g.players[g.active];
	if (!p) return g0;
	p.flags = p.flags.filter((f) => f !== "braved-dark");
	return g;
}
/** End as a Veil Holds win from the points already on the sheet. No skipped days or night events. */
function debugEndVoyage(g0) {
	return vpCall(g0, () => debugEndVoyageNow(g0));
}
function debugEndVoyageNow(g0) {
	const g = clone(g0);
	if (g.screen !== "play" || !g.players.length || g.result) return g0;
	g.notice = null;
	const ended = finish(g, false, "London endures. You have won.");
	if (ended.result) ended.result.veil = true;
	return ended;
}
function spawnNamed(g, siteId, id, force = false) {
	const rt = g.sites[siteId];
	if (!rt) return;
	if (rt.manifestation && !force) return;
	rt.manifestation = {
		id,
		hits: 0
	};
	if (rt.state === "normal" || rt.state === "tense" || rt.state === "blighted") rt.state = "infested";
}
function nightEvent(g, face) {
	if (face <= 3) {
		const held = (siteId) => g.flags.includes(`omen-held:${siteId}`);
		if (g.omen.some((siteId) => !held(siteId))) while (g.omen[0] && held(g.omen[0])) {
			const skipped = g.omen.shift();
			g.omenDiscard.unshift(skipped);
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
		const names = [];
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
		const name = siteOf(g.omen[0] ?? g.omenDiscard[0] ?? g.players.find((pl) => pl.alive)?.site ?? "L-WC1").name;
		return addTerror(g, 1, `Something terrible happened at ${name}: a killing the papers will not print.`) || `Something terrible happened at ${name}: a killing the papers will not print.`;
	}
	if (face <= 15) {
		const skipped = [];
		const limit = g.itemDeck.length;
		let spun = 0;
		while (g.itemDeck.length && spun < limit) {
			const item = g.itemDeck.shift();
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
function ignorePressure(g, uid) {
	const pr = g.pressures.find((p) => p.uid === uid);
	if (!pr) return "";
	const bits = [];
	if (pr.id === "P1") {
		const m = g.moods[pr.area];
		g.moods[pr.area] = m === "fearful" ? "desperate" : m === "desperate" ? "apathetic" : "fearful";
		bits.push(addTerror(g, 1, "A riot is nobody's problem until it is everyone's."));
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
	else if (pr.id === "P2") for (const p of g.players) {
		if (!p.companion) continue;
		const name = COMP_BY_ID[p.companion.id]?.name ?? "A companion";
		const rose = p.companion.bond >= 2 ? addTerror(g, 1, `${name} is gone.`) : "";
		journal(g, p, `${name} is gone by morning. No one saw the leaving.`);
		bits.push(`${name} leaves ${p.name}. Someone You Care About went unanswered, so they do not stay. ${rose ? rose : "The bond was not deep enough to feed Terror."}`);
		p.companion = null;
	}
	g.pressures = g.pressures.filter((p) => p.uid !== uid);
	return bits.filter(Boolean).join(" ");
}
function scoreAct(g) {
	const lines = [];
	for (const area of Object.keys(AREA_NAME)) {
		if (g.moods[area] === "corrupted") continue;
		const ranked = g.players.filter((p) => p.alive).map((p) => ({
			p,
			n: netDiscs(g, p, area)
		})).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
		if (!ranked.length) continue;
		const london = isLondon(area);
		const first = london ? 4 : 3;
		const second = london ? 2 : 1;
		if (g.playerCount === 1) {
			const vp = ranked[0].n >= 2 ? first : second;
			lines.push(addDeeds(g, ranked[0].p, vp, `Holds ${AREA_NAME[area]} at the end of the act.`));
		} else {
			const top = ranked[0].n;
			const tied = ranked.filter((r) => r.n === top);
			if (tied.length > 1) for (const t of tied) lines.push(addDeeds(g, t.p, second, `Shares ${AREA_NAME[area]} at the end of the act.`));
			else {
				lines.push(addDeeds(g, ranked[0].p, first, `Holds ${AREA_NAME[area]} at the end of the act.`));
				const rest = ranked.filter((r) => r.n < top && r.n === ranked[1]?.n);
				if (ranked[1] && rest.length === 1) lines.push(addDeeds(g, ranked[1].p, second, `Stands second in ${AREA_NAME[area]}.`));
			}
		}
	}
	for (const p of g.players) if (weak(p, "w_mayfair") && netDiscs(g, p, "mayfair") <= 0) lines.push(addDeeds(g, p, -1, "Mayfair has none of your name, and the weakness collects."));
	for (const p of g.players) if (strong(p, "s_bank_vp") && p.banked - (p.loanVault ?? 0) >= 10) lines.push(addDeeds(g, p, 1, "The banked purse pays a deed."));
	return lines;
}
function finishNight(g) {
	if (g.notice === "+1 Evidence: you braved the dark") g.notice = null;
	if (g.result) return g;
	for (const pl of g.players) for (const entry of g.nightLog) page(pl, g.day, `${entry.title}. ${entry.text}`);
	const why = doomWhy(g);
	if (why || g.terror >= 15) return finish(g, true, [
		"Terror reached 15. London is lost.",
		terrorChronicle(g),
		why
	].filter(Boolean).join(" "));
	if (g.day >= 9) return finish(g, false, "London endures. You have won.");
	g.day += 1;
	g.act = g.day <= 3 ? 1 : g.day <= 6 ? 2 : 3;
	g.phase = "dawn";
	const lines = applyDawn(g).filter((l) => l !== "+1 Evidence: you braved the dark" && !/you braved the dark/i.test(l));
	const later = doomWhy(g);
	if (later || g.terror >= 15) return finish(g, true, [
		"Terror reached 15. London is lost.",
		terrorChronicle(g),
		later
	].filter(Boolean).join(" "));
	g.modal = {
		kind: "dawn",
		lines
	};
	return g;
}
function rumourLine(day) {
	const lines = [
		"Fog lies on the river, and the City clocks are a minute slow.",
		"A clerk swears the fog answered when he coughed.",
		"The lamps along the Embankment were lit at noon. No one will say who ordered it.",
		"The institutions have begun to lock their doors before dusk.",
		"Witnesses on the bridges will not look at the water.",
		"The hospitals are writing names for people who have not yet arrived.",
		"The river answered a bell that no church rang.",
		"Maps of the City no longer agree which streets are still there.",
		"The obituary column is longer than the news, and some of those names are still walking."
	];
	return `Rumour: ${lines[Math.max(0, Math.min(lines.length - 1, day - 1))]}`;
}
function answerOf(id) {
	if (id === "P1") return "Answer: spend the hour in that district, and Terror steps back. Reward: 3 VP.";
	if (id === "P3") return "Answer: pay 4s. Reward: a relic and 2 VP.";
	if (id === "P6") return "Answer: ward or cleanse this site. Reward: 3 VP.";
	if (id === "P8") return "Answer: investigate here. A full success and 1 Arcane will do. Reward: 3 VP and a Seal.";
	if (id === "P12") return "Answer: banish the Fog-Wraith. Reward: 4 VP and a pouch of Chalk & Salt.";
	if (id === "P2") return "Answer: Strength or stealth, challenging. Reward: 3 VP. Bond rises if they are yours.";
	const def = PRESSURES.find((p) => p.id === id);
	return def ? `Answer: ${def.text} Reward: ${def.reward}` : "Answer it before the nights run out.";
}
function paperCrises(g) {
	const out = [];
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
function omenCandidates(g) {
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
function assignOmen(g) {
	const pool = omenCandidates(g);
	const fallback = SITES.filter((s) => isLondon(s.area) && !(s.hidden && !g.hidden[s.id])).map((s) => s.id);
	const choices = pool.length ? pool : fallback;
	if (!choices.length) {
		g.omenSite = "L-WC1";
		return;
	}
	g.omenSite = pick((Math.imul(g.day, 2654435761) ^ g.seed ^ 2246822507) >>> 0 || 1, choices).item;
}
function omenPaper(g) {
	const id = g.omenSite;
	const name = id && SITE_BY_ID[id] ? SITE_BY_ID[id].name : "a London site";
	if (id && g.sites[id]?.ward) return `Tonight's Omen: ${name} was warded. It will not worsen tonight.`;
	return `Tonight's Omen: ${name} will worsen tonight unless it is warded.`;
}
function grantGrace(g) {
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
function lingerLine(id) {
	if (id === "fog") return "The fog does not lift.";
	if (id === "rain") return "The rain does not let up.";
	if (id === "clear") return "The cold does not break.";
	if (id === "storm") return "The storm does not pass.";
	if (id === "smog") return "The smog does not thin.";
	if (id === "drizzle") return "The drizzle does not end.";
	return "The weather holds.";
}
function applyDawn(g) {
	const lines = [`Terror stands at ${g.terror}.`];
	if (g.day > 1) {
		g.weather.daysLeft -= 1;
		if (g.weather.daysLeft <= 0) {
			const w = pick(g.seed, WEATHER);
			g.seed = w.seed;
			const same = w.item.id === g.weather.id;
			g.weather = {
				id: w.item.id,
				daysLeft: w.item.days
			};
			lines.push(same ? lingerLine(w.item.id) : `The weather turns: ${w.item.name}.`);
		}
	}
	if (g.day === 4 || g.day === 7) {
		g.docksBend = false;
		g.cityIgnore = false;
		for (const p of g.players) {
			p.used.primary = false;
			p.used.confidence = false;
			p.used.rite = false;
			p.flags = p.flags.filter((f) => f !== "canopic-used" && f !== "faces-used");
		}
		if ([...g.players].sort((a, b) => a.vp + a.personalVp - (b.vp + b.personalVp))[0]) {
			const grace = grantGrace(g);
			if (grace) lines.push(grace);
		}
	}
	for (const imp of g.imperatives) if (g.day >= 5 && g.terror >= 8 && imp.stage === 0) {
		const before = imp.clock;
		imp.stage = 1;
		imp.clock = 3;
		const name = IMP_BY_ID[imp.id]?.name ?? "A doom";
		const moved = before === 3 ? " The clock was already at 3, so no pip is shown as moving." : ` Clock ${before}/6 → 3/6.`;
		const drop = before > 3 ? " The drop is the skipped stage: the clock is placed where the next stage begins, not ticked backward." : before < 3 ? " The unfinished stage is passed over, and the clock is placed at 3." : "";
		const line = `${name} moves on without you. Day ${g.day} and Terror ${g.terror} are high enough to skip the first stage.${moved}${drop}`;
		lines.push(line);
		log(g, line);
	}
	for (const p of g.players) {
		if (!p.alive) continue;
		if (p.heir) continue;
		let income = PROF_BY_ID[p.professionId]?.income ?? 0;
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
		if (income >= 0) p.shillings += income;
		else loseMoney(p, -income);
		lines.push(`${p.name} draws ${income}s.${debtBit}`);
		log(g, `${p.name} draws ${income}s. Purse ${p.shillings}s.${debtBit}`);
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
		if (p.traits.includes("in-widow") && (g.day === 1 || g.day === 4 || g.day === 7)) {
			let pension;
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
		p.used = {
			...emptyUsed(),
			primary: p.used.primary,
			confidence: p.used.confidence,
			rite: p.used.rite
		};
		p.lastTest = null;
		p.flags = p.flags.filter((f) => ![
			"t-tax",
			"fought",
			"free-fight",
			"advantage",
			"disadvantage",
			"dose",
			"dosed-today",
			"holy",
			"salts",
			"letter",
			"arriving",
			"forensic-clue",
			"braved-dark"
		].includes(f));
		p.flags = p.flags.filter((f) => ![
			"jaw-used",
			"dock-rep",
			"season-checked",
			"bethlem-checked",
			"collar-used",
			"penny-used",
			"scutari-used",
			"honey-used",
			"shadow-used",
			"calm-used",
			"work-smell"
		].includes(f));
		if (g.day === 1 || g.day === 4 || g.day === 7) p.flags = p.flags.filter((f) => ![
			"press-used",
			"diary-used",
			"face-peeked",
			"casebook-used"
		].includes(f));
		if (p.flags.includes("anchor")) p.flags = p.flags.filter((f) => f !== "anchor");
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
		if (p.atSea || p.flags.includes("arriving")) {
			p.atSea = false;
			lines.push(`${p.name} makes landfall at ${siteOf(p.site).name}.`);
		}
		g.seenToday[p.id] = [];
		for (const s of Object.values(g.sites)) s.slots = [];
	}
	g.flags = g.flags.filter((f) => f !== "lose-hour" && f !== "lamplit");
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
		const who = g.players.filter((p) => p.companion).map((p) => COMP_BY_ID[p.companion.id]?.name ?? "Your companion");
		const warn = `${who.length ? who.join(" and ") : "Your companion"} may leave. Someone You Care About is at ${siteOf(loved.site).name}, with ${loved.deadline} night${loved.deadline === 1 ? "" : "s"} left. If it is ignored, they go because the crisis was not answered.`;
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
	lines.push(omenPaper(g));
	const chronicled = g.flags.filter((f) => f.startsWith("dawn-line:")).map((f) => f.slice(10));
	g.flags = g.flags.filter((f) => !f.startsWith("dawn-line:"));
	for (const line of chronicled) lines.push(line);
	lines.unshift(rumourLine(g.day));
	lines.unshift("The Morning Chronicle.");
	return lines;
}
var RELIEF_IDS = [
	"P1",
	"P8",
	"P6",
	"P3"
];
function spentRelief(g) {
	return new Set(g.flags.filter((f) => f.startsWith("relief-spent:")).map((f) => f.slice(13)));
}
function noteReliefUsed(g, id) {
	if (!RELIEF_IDS.includes(id)) return;
	const flag = `relief-spent:${id}`;
	if (!g.flags.includes(flag)) g.flags.push(flag);
	if (RELIEF_IDS.every((x) => g.flags.includes(`relief-spent:${x}`))) g.flags = g.flags.filter((f) => !f.startsWith("relief-spent:"));
}
function ensureRelief(g) {
	g.pressures = g.pressures.filter((p) => p.deadline > 0);
	const spent = spentRelief(g);
	let id = RELIEF_IDS[(Math.max(1, g.day) - 1) % RELIEF_IDS.length];
	if (spent.has(id)) id = RELIEF_IDS.find((x) => !spent.has(x)) ?? id;
	let pr = g.pressures.find((p) => p.id === id);
	if (!pr) {
		const def = PRESSURES.find((p) => p.id === id);
		const site = placePressure(g, id);
		const base = def?.deadline ?? 3;
		pr = {
			uid: `${id}-${g.day}-relief`,
			id,
			site,
			area: areaOf(site),
			deadline: g.day <= 1 ? Math.max(2, base - 1) : base
		};
		g.pressures.push(pr);
	}
	return `${PRESSURES.find((p) => p.id === pr.id)?.name ?? "A crisis"} can be answered at ${siteOf(pr.site).name}. ${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left. ${answerOf(pr.id)}`;
}
function tidyMarket(g, pinAmulet) {
	if (g.players.some((p) => p.items.some((i) => i.id === "amulet"))) {
		pinAmulet = false;
		g.rows.market = g.rows.market.filter((id) => id !== "amulet");
		g.itemDeck = g.itemDeck.filter((id) => id !== "amulet");
	}
	const deck = g.itemDeck;
	const kept = [];
	const seen = /* @__PURE__ */ new Set();
	for (const id of g.rows.market) if (!id || seen.has(id)) deck.push(id);
	else {
		seen.add(id);
		kept.push(id);
	}
	const skipped = [];
	const limit = deck.length;
	let spun = 0;
	while (kept.length < 4 && deck.length && spun < limit) {
		const id = deck.shift();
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
				const dropped = kept.pop();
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
function refillRows(g) {
	if (g.rows.market.length) g.itemDeck.push(g.rows.market.shift());
	tidyMarket(g, true);
	const crow = g.playerCount === 4 ? 4 : 3;
	if (g.rows.commissions.length) g.commissionDeck.push(g.rows.commissions.shift());
	while (g.rows.commissions.length < (g.day === 1 ? crow : 3) && g.commissionDeck.length) g.rows.commissions.push(g.commissionDeck.shift());
	const comp = g.decks.companions ??= [];
	if (g.rows.companions.length) comp.push(g.rows.companions.shift());
	while (g.rows.companions.length < crow && comp.length) g.rows.companions.push(comp.shift());
}
function refillPressures(g) {
	const limit = g.playerCount >= 4 ? 4 : g.playerCount === 3 ? 3 : 2;
	const have = new Set(g.pressures.map((p) => p.id));
	const spent = spentRelief(g);
	const pool = PRESSURES.filter((p) => !have.has(p.id) && !spent.has(p.id) && (p.id !== "P2" || g.players.some((pl) => pl.companion)));
	while (g.pressures.length < limit && pool.length) {
		const r = pick(g.seed, pool);
		g.seed = r.seed;
		const def = r.item;
		pool.splice(pool.indexOf(def), 1);
		const site = placePressure(g, def.id);
		const sooner = g.day <= 1 ? Math.max(2, def.deadline - 1) : def.deadline;
		g.pressures.push({
			uid: `${def.id}-${g.day}-${g.pressures.length}`,
			id: def.id,
			site,
			area: areaOf(site),
			deadline: sooner
		});
		if (def.id === "P12") spawnNamed(g, site, "wraith", true);
	}
}
function reachableSites(g) {
	const origin = (g.players.find((p) => p.alive && !p.heir) ?? g.players[0])?.site ?? "L-WC1";
	const area = areaOf(origin);
	const areas = /* @__PURE__ */ new Set([area]);
	if (isLondon(area)) for (const [a, b] of WALKS) {
		if (a === area) areas.add(b);
		if (b === area) areas.add(a);
	}
	const pool = SITES.filter((s) => areas.has(s.area) && !s.hidden).map((s) => s.id);
	return pool.length ? pool : [origin];
}
function ensureMarket(g) {
	const reach = new Set(reachableSites(g));
	const markets = SITES.filter((s) => s.market && !s.hidden);
	const tradable = (id) => {
		const st = g.sites[id]?.state;
		return st === "normal" || st === "tense" || st === "sanctified" || st === "blighted";
	};
	if (markets.some((s) => reach.has(s.id) && tradable(s.id))) return "";
	const fallback = markets.find((s) => reach.has(s.id)) ?? markets.find((s) => isLondon(s.area));
	if (!fallback) return "";
	g.sites[fallback.id].state = "tense";
	return `${fallback.name} keeps a stall open, so reagents can still be bought.`;
}
function placePressure(g, id) {
	const pool = reachableSites(g);
	if (id === "P1") return pool.find((site) => areaOf(site) === "whitechapel") ?? SITES.find((s) => s.area === "whitechapel" && !s.hidden)?.id ?? pool[0];
	if (id === "P3") return pool.includes("L-DL1") ? "L-DL1" : pool[0];
	const r = pick(g.seed, pool);
	g.seed = r.seed;
	return r.item;
}
function dismissDawn(g0) {
	return vpCall(g0, () => dismissDawnNow(g0));
}
function dismissDawnNow(g0) {
	const g = clone(g0);
	g.notice = null;
	g.phase = "day";
	g.modal = null;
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
function keepCommission(g0, id) {
	const g = clone(g0);
	const p = g.players[g.players.length - 1];
	if (id && p && p.commissions.length < 2) p.commissions.push(id);
	g.modal = {
		kind: "dawn",
		lines: applyDawn(g)
	};
	g.phase = "dawn";
	return g;
}
function doAction(g0, id) {
	return vpCall(g0, () => doActionNow(g0, id));
}
function doActionNow(g0, id) {
	if (id === "return") return resumeEncounter(g0);
	const g = clone(g0);
	if (g.phase !== "day" || g.result) return g0;
	if (encounterPending(g) && (id === "travel" || id === "pass" || id === "investigate" || id === "rest")) {
		g.notice = "Finish the encounter first.";
		return g;
	}
	if (g.modal && ![
		"help",
		"sheet",
		"journal",
		"case"
	].includes(g.modal.kind)) return g0;
	const p = P(g);
	if (!p.alive || p.passed) return g0;
	if (id === "pass" || id === "travel" && p.hours < 1) {
		if (!g.players.some((o) => o.alive && o.passed)) {
			p.shillings += 1;
			g.firstPlayer = g.active;
			log(g, `${p.name} passes first and takes the lamp. +1s. Purse ${p.shillings}s.`);
		} else log(g, `${p.name} passes.`);
		p.passed = true;
		g.modal = null;
		return endAction(g);
	}
	if (id === "travel") {
		g.modal = { kind: "travel" };
		return g;
	}
	if (id === "rest") {
		g.modal = { kind: "rest" };
		return g;
	}
	if (id === "market") {
		if (!siteOf(p.site).market || p.hours < 1) return g0;
		p.flags = p.flags.filter((f) => f !== "market-paid");
		if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") log(g, `${p.name}: In Debt: Docks & Limehouse. Market prices are +1s here.`);
		if (p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) {
			if (areaOf(p.site) === "whitechapel") log(g, `${p.name}: In Debt: Whitechapel. Market prices are +1s here.`);
		}
		if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") log(g, `${p.name}: In Debt: Southwark. Market prices are +1s here.`);
		tidyMarket(g, true);
		g.modal = { kind: "market" };
		return g;
	}
	if (id === "train") {
		if (siteOf(p.site).type !== "institution" || p.hours < 2 || p.xp <= 0) return g0;
		p.flags = p.flags.filter((f) => f !== "train-paid");
		g.modal = { kind: "train" };
		return g;
	}
	if (id === "ritual") {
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
	if (id === "pressure" || id.startsWith("pressure:")) return beginPressure(g, id.startsWith("pressure:") ? id.slice(9) : void 0);
	if (id === "confront") {
		if (!p.flags.includes("free-fight") && p.hours < 1) return g0;
		if (!g.sites[p.site]?.manifestation) return g0;
		return openConfront(g);
	}
	if (id === "expose") return beginExpose(g);
	if (id === "shadow") return beginShadow(g);
	if (id === "calm") return beginCalm(g);
	if (id === "confidence") return confidence(g);
	if (id === "rite") return useRite(g);
	if (id === "sheet") {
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
function beginSite(g) {
	const p = P(g);
	const s = siteOf(p.site);
	const rt = g.sites[p.site];
	if (rt.state === "abandoned") return g;
	let cost = s.actionHours;
	if (rt.slots.length >= s.slots) cost += 1;
	if (siteUsedToday(p) || p.hours < cost) return g;
	let approaches = s.approaches.map((a) => ({ ...a }));
	if (p.site === "L-TC1" && p.loan > 0) approaches = [...approaches, {
		id: "repay",
		label: "Repay the loan",
		cost: { s: p.loan },
		full: [{
			op: "flag",
			id: "repay-loan"
		}],
		complicated: [],
		failure: []
	}];
	const flavor = g.season === "banks" && p.site === "L-TC1" ? "Deposit purse into the vault, or take a loan of 9s to be repaid as 12s." : s.actionText;
	if ((g.infamy[areaOf(p.site)]?.[p.id] ?? 0) <= 0) approaches = approaches.map((a) => {
		if (![
			...a.full,
			...a.complicated,
			...a.failure
		].some((e) => e.op === "clearInfamy")) return a;
		return {
			...a,
			label: a.label.replace(/\s*\(\d+s\)/g, ""),
			cost: void 0
		};
	});
	if (!(approaches.length === 1 && !approaches[0]?.test)) {
		g.modal = {
			kind: "roll",
			title: s.actionName,
			flavor,
			approaches,
			ctx: { type: "site" },
			toll: { hours: cost }
		};
		return g;
	}
	spendHours(g, p, cost);
	markSiteUsed(p);
	if (!rt.slots.includes(p.id)) rt.slots.push(p.id);
	log(g, `${p.name} spends ${cost} hour${cost === 1 ? "" : "s"} on ${s.actionName}. Hours left ${p.hours}.`);
	const approach = approaches[0];
	const notes = applyEffs(g, p, approach.full);
	if (approach.cost) {
		pay(g, p, approach.cost);
		if (approach.cost.s) notes.unshift(`−${approach.cost.s}s`);
	}
	log(g, `${s.actionName}: ${notes.join("; ") || s.actionText}`);
	journal(g, p, s.actionText);
	spillExtended(g, p, cost);
	return endAction(g);
}
function beginInvestigate(g) {
	const p = P(g);
	if (p.hours < 2) return g;
	const hid = HIDDEN[areaOf(p.site)];
	if (hid && !g.hidden[hid]) {
		g.modal = {
			kind: "fork",
			title: "Investigate",
			text: "The district is keeping a door. You may follow the living case, or look for what is hidden.",
			options: [{
				id: "case",
				label: "Follow the case",
				detail: `Draw an encounter. A full success also yields evidence.${extendedRisk(g, 2)}`
			}, {
				id: "discover",
				label: "Search for the hidden place",
				detail: `A method, then a test. Success puts a new site on the map.${extendedRisk(g, 2)}`
			}]
		};
		return g;
	}
	spendHours(g, p, 2);
	log(g, `${p.name} investigates. −2 hours. Hours left ${p.hours}.`);
	spillExtended(g, p, 2);
	return openEncounter(g, "investigate");
}
function remembersFace(p) {
	return p.traits.includes("dl-face") || p.traits.includes("in-face") || p.traits.includes("of-face") || p.traits.includes("ag-face");
}
function peekSecret(g) {
	const p = P(g);
	if (!remembersFace(p) || p.flags.includes("face-peeked")) return g;
	const options = [];
	for (const ant of g.antagonists) {
		if (ant.gone !== 0) continue;
		const def = ANTAGONISTS.find((a) => a.id === ant.id);
		if (!def) continue;
		options.push({
			id: `peek-ant:${ant.id}`,
			label: def.name,
			detail: "Their secret, once an Act."
		});
	}
	if (p.companion) {
		const c = COMP_BY_ID[p.companion.id];
		options.push({
			id: "peek-comp",
			label: c?.name ?? "Companion",
			detail: "Their secret, once an Act."
		});
	}
	if (!options.length) return g;
	if (options.length === 1) return grantPeek(g, options[0].id);
	g.modal = {
		kind: "fork",
		title: "Never Forgets a Face",
		text: "Once an Act, look at one secret. It costs no hour.",
		options
	};
	return g;
}
function grantPeek(g, which) {
	const p = P(g);
	if (!remembersFace(p) || p.flags.includes("face-peeked")) return g;
	let line = "";
	if (which === "peek-comp" && p.companion) {
		const c = COMP_BY_ID[p.companion.id];
		line = `Never Forgets a Face. ${c?.name ?? "The companion"}: ${c?.agenda ?? "a secret"}.`;
	} else if (which.startsWith("peek-ant:")) {
		const def = ANTAGONISTS.find((a) => a.id === which.slice(9));
		if (!def) return g;
		line = `Never Forgets a Face. ${def.name}: ${def.text}`;
	} else return g;
	p.flags.push("face-peeked");
	journal(g, p, line);
	g.notice = line;
	g.modal = null;
	return g;
}
function backOutSpend(g) {
	const delivering = g.flags.some((f) => f.startsWith("deliver-id:"));
	g.flags = g.flags.filter((f) => f !== "case-go" && !f.startsWith("deliver-id:"));
	if (delivering) {
		g.modal = { kind: "contracts" };
		return g;
	}
	const roll = g.pending;
	g.pending = null;
	if (roll?.kind === "roll") {
		g.modal = {
			...roll,
			view: void 0,
			picked: void 0
		};
		return g;
	}
	g.modal = null;
	return g;
}
function settleHoldSplit(g, id) {
	const p = P(g);
	const health = id === "hold-2h" ? 2 : id === "hold-1h1s" ? 1 : 0;
	const cardSanity = id === "hold-2s" ? 2 : id === "hold-1h1s" ? 1 : 0;
	const beforeH = p.health;
	const beforeS = p.sanity;
	if (health) hurt(g, p, health, 0);
	if (cardSanity) hurt(g, p, 0, cardSanity);
	const lostH = beforeH - p.health;
	const lostS = beforeS - p.sanity;
	const bits = [];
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
function fork(g0, id) {
	return vpCall(g0, () => forkNow(g0, id));
}
function forkNow(g0, id) {
	const g = clone(g0);
	const p = P(g);
	if (g.modal?.kind !== "fork") return g0;
	if (id === "case-back") return backOutSpend(g);
	if (id === "phen-back") {
		const roll = g.pending;
		g.pending = null;
		g.flags = g.flags.filter((f) => f !== "phen-go");
		if (roll?.kind === "roll") g.modal = {
			...roll,
			view: void 0,
			picked: void 0
		};
		else g.modal = null;
		return g;
	}
	if (id === "phen-roll" || id.startsWith("phen-roll:")) {
		const roll = g.pending;
		g.pending = null;
		if (!roll || roll.kind !== "roll") return g;
		g.flags.push("phen-go");
		g.modal = {
			...roll,
			view: void 0
		};
		return cast(g, roll.picked ?? roll.approaches[0].id, id.endsWith(":1"));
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
		const cid = g.flags.find((f) => f.startsWith("deliver-id:"))?.slice(11);
		g.flags = g.flags.filter((f) => !f.startsWith("deliver-id:"));
		g.flags.push("case-go");
		if (!cid) return g;
		return deliver(g, cid);
	}
	if (id === "hold-2h" || id === "hold-1h1s" || id === "hold-2s") return settleHoldSplit(g, id);
	if (id.startsWith("peek-")) return grantPeek(g, id);
	if (id === "calm-comp" || id === "calm-self" || id.startsWith("calm-player:")) return finishCalm(g, id);
	if (id === "lodge-health" || id === "lodge-sanity") {
		const pid = g.flags.find((f) => f.startsWith("lodge:"))?.slice(6);
		g.flags = g.flags.filter((f) => !f.startsWith("lodge:"));
		const pl = g.players.find((x) => x.id === pid);
		if (pl) {
			const before = id === "lodge-health" ? pl.health : pl.sanity;
			if (id === "lodge-health") heal(pl, 1, 0);
			else heal(pl, 0, 1);
			const line = (id === "lodge-health" ? pl.health : pl.sanity) > before ? id === "lodge-health" ? `${pl.name} mends 1 Health. Now ${pl.health}/${pl.maxHealth}.` : `${pl.name} recovers 1 Sanity. Now ${pl.sanity}/${pl.maxSanity}.` : `${pl.name} was already whole. Lodging changes nothing.`;
			g.nightCut = g.nightLog.length;
			g.nightLog.push({
				title: "Lodging",
				text: line
			});
			log(g, line);
		}
		g.modal = { kind: "night" };
		return advanceNight(g);
	}
	if (id === "doss-coin" || id.startsWith("doss-item:")) {
		const pid = g.flags.find((f) => f.startsWith("doss:"))?.slice(5);
		g.flags = g.flags.filter((f) => !f.startsWith("doss:"));
		const pl = g.players.find((x) => x.id === pid);
		if (pl) {
			const line = settleDoss(g, pl, id === "doss-coin" ? "coin" : Number(id.slice(10)));
			g.nightCut = g.nightLog.length;
			g.nightLog.push({
				title: "Doss-House Thief",
				text: line
			});
			log(g, line);
		}
		g.modal = { kind: "night" };
		return advanceNight(g);
	}
	if (id === "case") {
		if (p.hours < 2) return g0;
		spendHours(g, p, 2);
		log(g, `${p.name} investigates. −2 hours. Hours left ${p.hours}.`);
		spillExtended(g, p, 2);
		return openEncounter(g, "investigate");
	}
	if (id === "discover") {
		if (p.hours < 2) return g0;
		spendHours(g, p, 2);
		log(g, `${p.name} searches for a hidden door. −2 hours. Hours left ${p.hours}.`);
		spillExtended(g, p, 2);
		const hid = HIDDEN[areaOf(p.site)];
		if (!hid) return g0;
		const methods = [apx("A", "Overhear a tavern", "CHA", "streetwise", 0), apx("B", "Read an impossible detail", "PER", void 0, 0)];
		const r = int(g.seed, 4);
		g.seed = r.seed;
		g.modal = {
			kind: "roll",
			title: "Discovery",
			flavor: "The district gives up a method, not a welcome.",
			approaches: [
				[apx("A", "Overhear the rumour", "CHA", "streetwise", 0), apx("B", "Piece the rumour together", "INT", "investigation", 0)],
				[apx("A", "Spot the impossible detail", "PER", void 0, 0), apx("B", "Name it from lore", "LOR", void 0, 0)],
				[apx("A", "Translate the mark", "LOR", "ancient", 0), apx("B", "Treat it as a rite", "WIL", "occult", 0)],
				[apx("A", "Follow the trail", "PER", "survival", 0), apx("B", "Ask a local to trust you", "CHA", "etiquette", 0)]
			][r.n] ?? methods,
			ctx: {
				type: "discovery",
				hiddenId: hid
			}
		};
		return g;
	}
	if (id.startsWith("riot:")) {
		const uid = id.slice(5);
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
		const uid = id.slice(5);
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
		const siteId = id.slice(6);
		if (SITE_BY_ID[siteId]) {
			p.site = siteId;
			log(g, `${p.name} steps between the bricks to ${siteOf(siteId).name}. No fare. No encounter.`);
		}
		g.modal = null;
		return endAction(g);
	}
	return g;
}
function beginPersonal(g) {
	const p = P(g);
	const stage = PROF_BY_ID[p.professionId].personal.stages[p.personalStage];
	if (!stage || p.hours < stage.hours) return g;
	if (stage.sites.length && !stage.sites.includes(p.site)) return g;
	if (!canPay(p, stage.spend)) return g;
	g.modal = {
		kind: "roll",
		title: stage.title,
		flavor: stage.prose,
		approaches: stage.approaches,
		ctx: {
			type: "personal",
			stageVp: stage.vp
		},
		toll: {
			hours: stage.hours,
			...stage.spend ? { spend: stage.spend } : {}
		}
	};
	return g;
}
function hourTag(approaches, hours) {
	const bit = `${hours} hour${hours === 1 ? "" : "s"}`;
	return approaches.map((a) => a.label.includes(bit) ? a : {
		...a,
		label: `${a.label} · ${bit}`
	});
}
function nextImpOffer(g, p) {
	for (const rt of g.imperatives) {
		const def = IMP_BY_ID[rt.id];
		const stage = def?.stages[rt.stage];
		if (!def || !stage) continue;
		if (stage.parts) for (const part of stage.parts) {
			if (rt.parts.includes(part.id)) continue;
			if (!part.sites.includes(p.site)) continue;
			if (p.hours < part.hours || !canPay(p, part.spend)) continue;
			return {
				hours: part.hours,
				title: part.label,
				flavor: part.prose,
				approaches: hourTag(part.approaches, part.hours),
				ctx: {
					type: "imp",
					impId: rt.id,
					partId: part.id,
					stageVp: stage.vp,
					stageIndex: rt.stage
				},
				toll: {
					hours: part.hours,
					...part.spend ? { spend: part.spend } : {}
				}
			};
		}
		else if (stage.sites.includes(p.site) && p.hours >= stage.hours && canPay(p, stage.spend)) return {
			hours: stage.hours,
			title: `${def.name}: ${stage.title}`,
			flavor: stage.prose,
			approaches: hourTag(stage.approaches, stage.hours),
			ctx: {
				type: "imp",
				impId: rt.id,
				stageVp: stage.vp,
				stageIndex: rt.stage
			},
			toll: {
				hours: stage.hours,
				...stage.spend ? { spend: stage.spend } : {}
			}
		};
	}
	return null;
}
function beginImp(g) {
	const offer = nextImpOffer(g, P(g));
	if (!offer) return g;
	g.modal = {
		kind: "roll",
		title: offer.title,
		flavor: offer.flavor,
		approaches: offer.approaches,
		ctx: offer.ctx,
		toll: offer.toll
	};
	return g;
}
function canAnswer(g, p, pr) {
	if (pr.deadline <= 0) return false;
	if (!(pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site) || p.hours < 1) return false;
	if (pr.id === "P12") return true;
	if (pr.id === "P3") return p.shillings >= 4;
	if (pr.id === "P6") return !!g.sites[p.site]?.ward;
	if (pr.id === "P8") return p.evidence.A >= 1;
	return true;
}
function offeredCrisis(g, p) {
	const here = g.pressures.filter((pr) => {
		if (pr.deadline <= 0) return false;
		if (pr.id === "P1") return areaOf(p.site) === pr.area;
		return pr.site === p.site;
	});
	return here.find((pr) => canAnswer(g, p, pr)) ?? here[0] ?? null;
}
function beginPressure(g, uid) {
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
			options: [{
				id: `riot:${pr.uid}`,
				label: "Answer the riot",
				detail: "1 hour, paid when you confirm."
			}]
		};
		return g;
	}
	if (pr.id === "P3") {
		g.modal = {
			kind: "fork",
			title: pname,
			text: `${PRESSURES.find((x) => x.id === pr.id)?.text ?? "A relic can be bought before the tide."} Close this and nothing is spent.`,
			options: [{
				id: `rare:${pr.uid}`,
				label: "Take the relic",
				detail: "4s and 1 hour, paid when you confirm."
			}]
		};
		return g;
	}
	if (pr.id === "P6") {
		spendHours(g, p, 1);
		log(g, `${p.name} spends 1 hour answering ${pname}. Hours left ${p.hours}.`);
		resolvePressure(g, p, pr.uid, true);
		return endAction(g);
	}
	const approaches = pr.id === "P2" ? [apx("A", "Force a way", "STR", "firearms", 2), apx("B", "Slip in", "PER", "stealth", 2)] : [apx("A", "Investigate the phenomenon", "INT", "investigation", 0), apx("B", "Name it", "LOR", "occult", 0)];
	g.modal = {
		kind: "roll",
		title: pname,
		flavor: PRESSURES.find((x) => x.id === pr.id)?.text ?? "",
		approaches,
		ctx: {
			type: "pressure",
			uid: pr.uid
		},
		toll: { hours: 1 }
	};
	return g;
}
function testName(t) {
	return t.skill ? `${STAT_NAME[t.stat]} + ${SKILL_NAME[t.skill]}` : STAT_NAME[t.stat];
}
function beginShadow(g) {
	const p = P(g);
	if (p.professionId !== "agent" || p.flags.includes("shadow-used")) return g;
	const ant = g.antagonists.find((a) => a.gone === 0 && a.site === p.site);
	if (!ant) return g;
	g.modal = {
		kind: "roll",
		title: "Shadowing",
		flavor: "You keep to the wall and learn where he goes. It costs no hour.",
		approaches: [apx("A", "Keep to the wall", "PER", "stealth", 0)],
		ctx: {
			type: "shadow",
			antId: ant.id
		}
	};
	return g;
}
function beginCalm(g) {
	const p = P(g);
	if (p.professionId !== "keeper" || p.flags.includes("calm-used")) return g;
	g.modal = {
		kind: "roll",
		title: "Calm the Raving",
		flavor: "A quiet voice, and the ward goes still. It costs no hour.",
		approaches: [apx("A", "Speak low", "WIL", void 0, 0)],
		ctx: { type: "calm" }
	};
	return g;
}
function finishCalm(g, choice) {
	const p = P(g);
	const bits = [];
	if (choice === "calm-comp" && p.companion) {
		stepEmotion(p, 1);
		const name = COMP_BY_ID[p.companion.id]?.name ?? "The companion";
		bits.push(`${name} is steadier.`);
	} else if (choice === "calm-self" || choice.startsWith("calm-player:")) {
		const who = choice === "calm-self" ? p : g.players.find((x) => x.id === choice.slice(12));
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
function beginExpose(g) {
	const p = P(g);
	const ant = g.antagonists.find((a) => a.gone === 0 && a.site === p.site);
	if (!ant || p.hours < 2) return g;
	const def = ANTAGONISTS.find((a) => a.id === ant.id);
	const alt = def.alt ?? {
		stat: def.test.stat === "WIL" ? "INT" : "WIL",
		skill: def.test.stat === "WIL" ? "investigation" : "occult",
		diff: def.test.diff
	};
	g.modal = {
		kind: "roll",
		title: `Expose ${def.name}`,
		flavor: def.text,
		approaches: [{
			id: "A",
			label: testName(def.test),
			test: def.test,
			full: [],
			complicated: [],
			failure: []
		}, {
			id: "B",
			label: testName(alt),
			test: alt,
			full: [],
			complicated: [],
			failure: []
		}],
		ctx: {
			type: "antagonist",
			antId: ant.id
		},
		toll: { hours: 2 }
	};
	return g;
}
function confidence(g) {
	const p = P(g);
	if (!p.companion || p.used.confidence || p.hours < 1 || p.companion.bond >= 3) return g;
	if (!(safeHere(g, p) || g.sites[p.site]?.state === "sanctified" || siteOf(p.site).populous === true)) return g;
	spendHours(g, p, 1);
	p.used.confidence = true;
	p.companion.bond += 1;
	if (strong(p, "s_bond_up")) stepEmotion(p, 1);
	const name = COMP_BY_ID[p.companion.id]?.name ?? "My companion";
	log(g, `${p.name} spends 1 hour in shared confidence with ${name}. Hours left ${p.hours}. Bond is now ${p.companion.bond}.`);
	journal(g, p, `${name} and I spend an hour not lying to each other.`);
	return endAction(g);
}
function useRite(g) {
	const p = P(g);
	const rite = PROF_BY_ID[p.professionId]?.rite;
	if (!rite || p.used.rite) return g;
	const paper = rite.id === "warrant" && p.traits.includes("in-paper");
	const need = paper ? 2 : 1;
	if (p.hours < need) return g;
	p.used.rite = true;
	spendHours(g, p, need);
	log(g, paper ? `${p.name} spends 2 hours on ${rite.name}. Paper Trail. Using the Warrant Card costs +1 Hour. Hours left ${p.hours}.` : `${p.name} spends 1 hour on ${rite.name}. Hours left ${p.hours}.`);
	const id = rite.id;
	const s = siteOf(p.site);
	let extra = "";
	if (id === "mercy" && s.type === "institution") {
		heal(p, 4, 0);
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
				options: others.map((site) => ({
					id: `brick:${site.id}`,
					label: site.name,
					detail: "A step between the bricks. No fare. No encounter."
				}))
			};
			return g;
		}
	} else if (id === "bell") {
		if (s.type === "sacred") improve(g, p.site);
		else g.sites[p.site].ward = true;
	} else if (id === "ash") {
		g.sites[p.site].ward = true;
		gainEv(g, p, "A", 1);
		if (g.terror >= 10) addTaint(g, p, 1);
	} else if (id === "line") {
		const man = g.sites[p.site].manifestation;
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
	} else if (id === "casefile") {
		const imp = g.imperatives[0];
		const def = imp ? IMP_BY_ID[imp.id] : void 0;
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
			g.infamy[area][p.id] = before - 1;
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
		g.sites[p.site].ward = true;
		if (g.terror >= 10) hurt(g, p, 0, 1);
	} else if (id === "brawn") {
		heal(p, 3, 0);
		addStanding(g, p, s.area, 1);
	} else if (id === "logbook") gainEv(g, p, "C", 2);
	journal(g, p, `I use ${rite.name}. ${rite.text}${extra}`);
	return endAction(g);
}
function rest(g0, which) {
	const g = clone(g0);
	const p = P(g);
	if (p.hours < 2) return g0;
	const beforeH = p.health;
	const beforeS = p.sanity;
	spendHours(g, p, 2);
	let n = 2;
	if (g.sites[p.site]?.state === "sanctified" || p.holdings.some((h) => HOLDINGS.find((x) => x.id === h)?.site === p.site)) n += 1;
	if (has(p, "rest_plus") || skillOf(p, "medicine") >= 4) n += 1;
	if (which === "sanity" && has(p, "rest_sanity")) n += 1;
	if (p.companion?.id === "margaret") n += 2;
	if (which === "health") {
		const kit = p.items.find((i) => i.id === "kit" && i.uses > 0);
		if (kit) {
			n += 2;
			kit.uses -= 1;
		}
		heal(p, n, 0);
	} else heal(p, 0, n);
	const gained = ["−2 hours"];
	if (p.health > beforeH) gained.push(`+${p.health - beforeH} Health`);
	if (p.sanity > beforeS) gained.push(`+${p.sanity - beforeS} Sanity`);
	if (p.health === beforeH && which === "health") gained.push("Health already whole");
	if (p.sanity === beforeS && which === "sanity") gained.push("Sanity already whole");
	log(g, `${p.name} rests. ${gained.join(", ")}. Health ${p.health}/${p.maxHealth}. Sanity ${p.sanity}/${p.maxSanity}.`);
	journal(g, p, which === "health" ? "I give the body two hours it was owed." : "I sit two hours, until the noise is merely noise.");
	spillExtended(g, p, 2);
	g.modal = null;
	return endAction(g);
}
function train(g0, kind, id) {
	const g = clone(g0);
	const p = P(g);
	if (p.hours < 2 && !p.flags.includes("train-paid")) return g0;
	if (!p.flags.includes("train-paid")) {
		spendHours(g, p, 2);
		p.flags.push("train-paid");
		log(g, `${p.name} spends 2 hours training. Hours left ${p.hours}.`);
		spillExtended(g, p, 2);
	}
	if (kind === "skill") {
		const skill = id;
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
	const stat = id;
	if (p.used.primary || p.xp < 5 || p.shillings < 2 || p.stats[stat] >= 10) return g0;
	p.used.primary = true;
	p.xp -= 5;
	loseMoney(p, 2);
	p.stats[stat] += 1;
	log(g, `${p.name}'s ${stat} rises to ${p.stats[stat]}.`);
	return g;
}
function finishTrain(g0) {
	const g = clone(g0);
	g.modal = null;
	return endAction(g);
}
function itemPrice(g, id) {
	const item = ITEMS.find((i) => i.id === id);
	if (!item) return 0;
	const p = P(g);
	let cost = item.cost;
	if (g.moods[areaOf(p.site)] === "desperate") cost = Math.max(1, cost - 1);
	if (netDiscs(g, p, areaOf(p.site)) >= 3) cost = Math.max(1, cost - 1);
	if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") cost += 1;
	if ((p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) && areaOf(p.site) === "whitechapel") cost += 1;
	if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") cost += 1;
	return cost;
}
function reagentCost(g) {
	const p = P(g);
	let cost = 2;
	if (p.site === "L-DL1" || has(p, "reagent_cheap") || p.companion?.id === "gammage" || g.moods[areaOf(p.site)] === "hopeful") cost = 1;
	if (p.relics.includes("retort")) cost = Math.max(1, cost - 1);
	if (p.traits.includes("sm-debt") && areaOf(p.site) === "docks") cost += 1;
	if ((p.traits.includes("ur-debt") || p.traits.includes("ag-debt")) && areaOf(p.site) === "whitechapel") cost += 1;
	if (p.traits.includes("kp-debt") && areaOf(p.site) === "southwark") cost += 1;
	return cost;
}
function costPaidSentence(c) {
	if (!c) return "";
	const paid = Object.entries(c).filter(([, v]) => typeof v === "number" && v > 0).map(([k, v]) => `−${v} ${k === "s" ? "shillings" : k}`);
	return paid.length ? `${paid.join(", ")} paid` : "";
}
function netPurseSentence(a, outcome) {
	const cost = a.cost?.s ?? 0;
	if (!cost) return "";
	const effs = outcome === "full" ? a.full : outcome === "complicated" ? a.complicated : a.failure;
	let gain = 0;
	for (const e of effs) if (e.op === "res" && e.s && e.s > 0) gain += e.s;
	if (!gain) return "";
	const net = gain - cost;
	return `The +${gain} shillings follows the ${cost}s cost, so the purse changes by ${net > 0 ? "+" : net < 0 ? "−" : ""}${Math.abs(net)}s.`;
}
function listedStakes(g, p, a) {
	if (a.full.some((e) => e.op === "loan")) return g.season === "banks" ? "Repay 12s or lose 6 VP" : "Repay 8s or lose 4 VP";
	const roll = g.modal?.kind === "roll" ? g.modal : null;
	if (roll && isPhenomenon(roll)) return "";
	const ctx = roll?.ctx ?? { type: "site" };
	const cardId = roll?.cardId;
	const one = (label, outcome) => {
		let use = outcome;
		let preface = "";
		if (outcome === "complicated" && p.flags.includes("letter") && siteOf(p.site).type === "society") {
			use = "full";
			preface = "A letter in hand turns Complicated into Full Success. ";
		}
		const g2 = clone(g);
		const pl = g2.players.find((x) => x.id === p.id) ?? g2.players[g2.active];
		if (!pl) return `${label}: ${actProse(a.label, outcome, siteOf(p.site).name, ctx.type)}`;
		const bits = [...applyOutcome(g2, pl, a, use, ctx, cardId).notes].filter((n) => !/you braved the dark/i.test(n));
		const net = netPurseSentence(a, use);
		if (net) bits.push(net);
		const body = bits.filter(Boolean).reduce((acc, bit) => {
			if (!acc) return bit;
			return /[.!?]$/.test(acc) ? `${acc} ${bit}` : `${acc}. ${bit}`;
		}, "");
		return `${label}: ${preface}${body || actProse(a.label, outcome, siteOf(p.site).name, ctx.type)}`;
	};
	const sentence = (s) => s.trim().endsWith(".") ? s.trim() : `${s.trim()}.`;
	const cost = costPaidSentence(a.cost);
	const costBit = cost ? ` Cost either way: ${cost}.` : "";
	if (!a.test) {
		if (cardId && isHoldMind(cardId) && a.id === "B") return "";
		return `${sentence(a.stakeText?.full ? `Full: ${a.stakeText.full}` : one("Full", "full"))}${costBit}`;
	}
	return `${sentence(one("Full", "full"))} ${sentence(one("Complicated", "complicated"))} ${sentence(one("Fail", "failure"))}${costBit}`;
}
function buy(g0, index) {
	return vpCall(g0, () => buyNow(g0, index));
}
function buyNow(g0, index) {
	const g = clone(g0);
	const p = P(g);
	const id = g.rows.market[index];
	if (!id) return g0;
	const item = ITEMS.find((i) => i.id === id);
	const cost = itemPrice(g, id);
	if (p.shillings < cost || p.items.filter((i) => !i.legacy).length >= carryLimit(p)) return g0;
	if (!payMarketHour(g, p)) return g0;
	loseMoney(p, cost);
	g.rows.market.splice(index, 1);
	tidyMarket(g, false);
	p.items.push({
		id,
		uses: item.uses
	});
	if (id === "amulet") tidyMarket(g, false);
	log(g, `${p.name} buys ${item.name} for ${cost}s. Purse ${p.shillings}s.`);
	return g;
}
function payMarketHour(g, p) {
	if (p.flags.includes("market-paid")) return true;
	if (p.hours < 1) return false;
	spendHours(g, p, 1);
	p.flags.push("market-paid");
	log(g, `${p.name} spends 1 hour at the market. Hours left ${p.hours}.`);
	return true;
}
function buyReagent(g0) {
	return vpCall(g0, () => buyReagentNow(g0));
}
function buyReagentNow(g0) {
	const g = clone(g0);
	const p = P(g);
	if (p.reagents >= 6) return g0;
	const cost = reagentCost(g);
	if (p.shillings < cost) return g0;
	if (!payMarketHour(g, p)) return g0;
	loseMoney(p, cost);
	p.reagents += 1;
	log(g, `${p.name} buys a reagent for ${cost}s. Purse ${p.shillings}s. Reagents ${p.reagents}.`);
	return g;
}
function sellItem(g0, index) {
	return vpCall(g0, () => sellItemNow(g0, index));
}
function sellItemNow(g0, index) {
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
function useItem(g0, index) {
	const g = clone(g0);
	const p = P(g);
	const item = p.items[index];
	if (!item || item.uses <= 0) return g0;
	const id = item.id;
	if (id === "laudanum" || id === "opium") {
		p.flags.push("dose");
		p.flags.push("dosed-today");
		p.used.dose = true;
		hurt(g, p, 0, 1);
		if (id === "opium" && g.terror >= 10) addTaint(g, p, 1);
		item.uses -= 1;
	} else if (id === "salts") {
		p.flags.push("salts");
		item.uses -= 1;
	} else if (id === "brandy") {
		const before = p.sanity;
		heal(p, 0, 2);
		p.flags.push("disadvantage");
		item.uses -= 1;
		const gained = p.sanity - before;
		log(g, `${p.name} uses ${ITEMS.find((i) => i.id === id)?.name ?? id}. ${gained > 0 ? `+${gained} Sanity (now ${p.sanity}/${p.maxSanity}). ` : "Sanity is already full. "}The next test is at a disadvantage.`);
		if (item.uses <= 0) p.items.splice(index, 1);
		return g;
	} else if (id === "chalk") {
		g.sites[p.site].ward = true;
		item.uses -= 1;
	} else if (id === "holy") {
		p.flags.push("holy");
		item.uses -= 1;
	} else if (id === "letter") {
		p.flags.push("letter");
		item.uses -= 1;
	} else return g0;
	if (item.uses <= 0) p.items.splice(index, 1);
	const name = ITEMS.find((i) => i.id === id)?.name ?? id;
	const note = id === "laudanum" || id === "opium" ? `−1 Sanity (now ${p.sanity}/${p.maxSanity}). The dose steadies the will.` : id === "chalk" ? `${siteOf(p.site).name} is warded.` : id === "holy" ? "Holy water is ready for a ward." : id === "salts" ? "Smelling salts are ready." : "A sealed letter is open.";
	log(g, `${p.name} uses ${name}. ${note}`);
	return g;
}
function ritualQuote(g, kind) {
	const p = P(g);
	const s = siteOf(p.site);
	const hours = kind === "ward" ? 1 : 3;
	if (kind === "great") return {
		hours,
		reagent: 3
	};
	let reagent = kind === "ward" ? 1 : 2;
	if (s.type === "sacred" && g.sites[p.site]?.state !== "corrupted") reagent -= 1;
	if (has(p, "ritual_reagent") || p.companion?.id === "septimus" || p.perks.includes("C6")) reagent -= 1;
	return {
		hours,
		reagent: Math.max(1, reagent)
	};
}
function performRitual(g0, kind) {
	const g = clone(g0);
	const p = P(g);
	const quote = ritualQuote(g, kind);
	if (p.hours < quote.hours || p.reagents < quote.reagent) return g0;
	if (kind === "great" && p.evidence.A < 1) return g0;
	if (kind === "great" && !["infested", "corrupted"].includes(g.sites[p.site]?.state ?? "")) return g0;
	const st = g.sites[p.site]?.state ?? "normal";
	if (kind === "cleanse" && (st === "normal" || st === "sanctified")) return g0;
	if (kind === "cleanse" && g.flags.includes(`cleansed:${p.site}:${g.day}`)) return g0;
	if (kind === "ward") {
		spendHours(g, p, quote.hours);
		p.reagents -= quote.reagent;
		log(g, `${p.name} spends ${quote.hours} hour on the Ward. Hours left ${p.hours}.`);
		if (strong(p, "s_reagent_heal")) heal(p, 1, 0);
		g.sites[p.site].ward = true;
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
		approaches: great ? [apx("A", "Speak the rite", "WIL", "occult", 3)] : [apx("A", "Speak the rite", "WIL", "occult", 0), apx("B", "Lean on lore", "LOR", "occult", 0)],
		ctx: {
			type: "ritual",
			ritual: great ? "great" : "cleanse"
		},
		toll: {
			hours: quote.hours,
			reagents: quote.reagent,
			...great ? { arcane: 1 } : {},
			log: great ? "Spent 3 Reagents and 1 Arcane on the Great Cleansing." : `Spent ${quote.reagent} ${word} on the Cleanse.`
		}
	};
	return g;
}
function hire(g0, id) {
	const g = clone(g0);
	const p = P(g);
	const c = COMP_BY_ID[id];
	if (!c || p.hours < 1 || p.shillings < c.hire) return g0;
	if (p.companion) return g0;
	const s = siteOf(p.site);
	if (!(c.home === p.site || isLondon(s.area) && (s.type === "society" || s.type === "rookery" || s.type === "port"))) return g0;
	spendHours(g, p, 1);
	loseMoney(p, c.hire);
	const role = PROF_BY_ID[p.professionId]?.role;
	p.companion = {
		id,
		bond: has(p, "seduction_bond") || role === c.role ? 1 : 0,
		emotion: "calm"
	};
	g.rows.companions = g.rows.companions.filter((x) => x !== id);
	log(g, `${p.name} hires ${c.name}. −1 hour, −${c.hire}s. Hours left ${p.hours}. Purse ${p.shillings}s.`);
	journal(g, p, `${c.name} walks with me now.`);
	g.modal = null;
	return endAction(g);
}
function dismissCompanion(g0) {
	const g = clone(g0);
	const p = P(g);
	if (!p.companion) return g0;
	const deck = g.decks.companions ??= [];
	const name = COMP_BY_ID[p.companion.id]?.name ?? "them";
	deck.push(p.companion.id);
	p.companion = null;
	g.notice = `${name} leaves. You sent them away.`;
	journal(g, p, `I send ${name} away.`);
	return g;
}
function dismissNotice(g0) {
	const g = clone(g0);
	g.notice = null;
	return g;
}
function buyHolding(g0, id) {
	return vpCall(g0, () => buyHoldingNow(g0, id));
}
function buyHoldingNow(g0, id) {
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
function takeContract(g0, index) {
	const g = clone(g0);
	const p = P(g);
	const s = siteOf(p.site);
	if (!(s.type === "society" || s.telegraph)) return g0;
	if (p.commissions.length >= 2 || p.hours < 1) return g0;
	const id = g.rows.commissions[index];
	if (!id) return g0;
	spendHours(g, p, 1);
	g.rows.commissions.splice(index, 1);
	if (g.commissionDeck.length) g.rows.commissions.push(g.commissionDeck.shift());
	p.commissions.push(id);
	g.modal = null;
	return endAction(g);
}
function deliver(g0, id) {
	return vpCall(g0, () => deliverNow(g0, id));
}
function deliverNow(g0, id) {
	const g = clone(g0);
	const p = P(g);
	if (!commissionReady(g, p, id) || p.hours < 1) return g0;
	const c = COMMISSION_BY_ID[id];
	const bill = id === "C1" ? {
		C: 2,
		A: 1
	} : id === "C3" ? { C: 1 } : id === "C6" ? { A: 1 } : id === "C9" ? { C: 3 } : {};
	if (!g.flags.includes("case-go") && breaksCasebook(p, bill)) {
		g.flags.push(`deliver-id:${id}`);
		g.modal = {
			kind: "fork",
			title: "Casebook",
			text: CASE_WARN,
			options: [{
				id: "case-deliver",
				label: "Spend it",
				detail: "The set breaks. −5 VP."
			}, {
				id: "case-back",
				label: "Back out",
				detail: "Keep the set."
			}]
		};
		return g;
	}
	g.flags = g.flags.filter((f) => f !== "case-go");
	spendHours(g, p, 1);
	if (id === "C1") pay(g, p, {
		C: 2,
		A: 1
	});
	else if (id === "C3") pay(g, p, { C: 1 });
	else if (id === "C6") pay(g, p, { A: 1 });
	else if (id === "C9") pay(g, p, { C: 3 });
	addDeeds(g, p, c.vp, `Delivered: ${c.name}.`);
	if (id === "C3" && p.relics.includes("franklin")) addDeeds(g, p, 2, "Franklin's relic pays on the delivery.");
	addStanding(g, p, areaOf(p.site), 1);
	p.perks.push(id);
	p.commissions = p.commissions.filter((x) => x !== id);
	if (id === "C12") addStanding(g, p, "mayfair", 1);
	if (id === "C9") p.skills.navigation = Math.min(10, skillOf(p, "navigation") + 1);
	journal(g, p, `Delivered: ${c.name}. ${c.perk}`);
	g.modal = null;
	return endAction(g);
}
function commissionReady(g, p, id) {
	const c = COMMISSION_BY_ID[id];
	if (!c || !c.deliver.includes(p.site) || !p.commissions.includes(id)) return false;
	if (id === "C1") return p.visited.includes("F5") && canPay(p, {
		C: 2,
		A: 1
	});
	if (id === "C3") return p.visited.includes("P1") && canPay(p, { C: 1 });
	if (id === "C4") return p.londonBanished >= 2;
	if (id === "C6") return p.flags.includes("great-sacred") && canPay(p, { A: 1 });
	if (id === "C7") return p.portRegions.filter((r) => r !== "london").length >= 4;
	if (id === "C8") return p.necroT.length >= 2;
	if (id === "C9") return canPay(p, { C: 3 }) && p.chartRegions.length >= 2;
	if (id === "C12") return p.societyCities.length >= 2;
	return false;
}
function parkEncounter(g0) {
	const g = clone(g0);
	const m = g.modal;
	if (!m || m.kind !== "roll" || m.ctx.type !== "encounter" && m.ctx.type !== "discovery") return g0;
	g.pending = m;
	g.modal = null;
	return g;
}
function resumeEncounter(g0) {
	const g = clone(g0);
	const held = g.pending;
	if (!held || held.kind !== "roll" || held.ctx.type !== "encounter" && held.ctx.type !== "discovery") return g0;
	if (g.modal && ![
		"help",
		"sheet",
		"journal",
		"case"
	].includes(g.modal.kind)) return g0;
	g.modal = held;
	g.pending = null;
	return g;
}
function encounterPending(g) {
	const m = g.pending;
	return !!m && m.kind === "roll" && (m.ctx.type === "encounter" || m.ctx.type === "discovery");
}
function dismissChooser(g0) {
	const g = clone(g0);
	const m = g.modal;
	if (!m) return g;
	if (m.kind === "choice") {
		let cut = Math.max(0, g.nightLog.length - 1);
		for (let i = g.nightLog.length - 1; i >= 0; i--) if (g.nightLog[i].title === "Breach" || g.nightLog[i].title === "Ward") {
			cut = i;
			break;
		}
		g.nightCut = cut;
		g.modal = { kind: "night" };
		return g;
	}
	if (m.kind === "fork") {
		if (m.options.some((o) => o.id === "case-spend" || o.id === "case-back" || o.id === "case-deliver")) return backOutSpend(g);
		if (m.title === "Safe lodging" || m.options.some((o) => o.id === "lodge-health" || o.id === "lodge-sanity")) return g0;
		g.modal = g.phase === "night" ? { kind: "night" } : null;
		return g;
	}
	if (m.kind === "opening") return keepCommission(g0, null);
	if (m.kind === "roll" && !m.view) {
		if (m.ctx.type === "encounter" || m.ctx.type === "confront" || m.ctx.type === "horror" || m.ctx.type === "discovery") return g0;
		g.modal = null;
		return g;
	}
	return g0;
}
function closeModal(g0) {
	const g = clone(g0);
	if (!g.modal) return g;
	if ([
		"roll",
		"night",
		"dawn",
		"final",
		"opening",
		"choice",
		"heir",
		"fork"
	].includes(g.modal.kind)) return g0;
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
function decline(g0) {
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
function finalStand(g0, choice) {
	return vpCall(g0, () => finalStandNow(g0, choice));
}
function finalStandNow(g0, choice) {
	const g = clone(g0);
	const p = P(g);
	const parts = [];
	if (choice === "truth") {
		gainEv(g, p, "T", 1);
		parts.push({
			n: 2,
			line: "+2 VP: Speak a truth, while there is still a voice to speak it."
		});
	} else if (choice === "horror" && g.sites[p.site]?.manifestation) {
		const man = manifest(g);
		const trophy = man?.trophy ?? 2;
		g.sites[p.site].manifestation = null;
		if (isLondon(areaOf(p.site))) p.londonBanished += 1;
		parts.push({
			n: trophy,
			line: `+${trophy} VP: ${man?.name ?? "The horror"} is banished with the last of the strength.`
		});
	} else if (choice === "thread") {
		const stage = PROF_BY_ID[p.professionId].personal.stages[p.personalStage];
		if (stage && p.personalStage === 2) {
			p.personalVp += stage.vp;
			p.personalStage += 1;
			p.revealed = true;
		}
	}
	parts.push({
		n: -5,
		line: "−5 VP: the final stand"
	});
	grantDeeds(g, p, parts);
	addTerror(g, 1, `${p.name} is lost.`);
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
	const options = shuffle(g.seed, PROFESSIONS.filter((pr) => pr.id !== p.professionId).map((pr) => pr.id));
	g.seed = options.seed;
	g.modal = {
		kind: "heir",
		options: [options.arr[0], options.arr[1]]
	};
	return g;
}
function chooseHeir(g0, profId) {
	const g = clone(g0);
	const dead = g.players.find((p) => p.heir && !p.alive);
	if (!dead) return g0;
	g.flags.push("heir");
	g.createIndex = g.players.indexOf(dead);
	const d = blankDraft(g);
	d.professionId = profId;
	d.name = PROF_BY_ID[profId]?.sample ?? "Successor";
	d.xp = professionXp(PROF_BY_ID[profId]);
	d.step = "name";
	g.draft = d;
	g.screen = "create";
	g.modal = null;
	return g;
}
function finishHeir(g, d) {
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
	neu.relics = dead.relics;
	neu.holdings = dead.holdings;
	neu.contacts = dead.contacts;
	neu.perks = dead.perks;
	neu.londonBanished = dead.londonBanished;
	neu.evidence = {
		T: Math.floor(dead.evidence.T / 2),
		F: Math.floor(dead.evidence.F / 2),
		A: Math.floor(dead.evidence.A / 2),
		C: Math.floor(dead.evidence.C / 2)
	};
	neu.companion = dead.companion;
	neu.visited = [neu.site, ...dead.visited.filter((s) => s !== neu.site)];
	neu.portRegions = dead.portRegions;
	neu.chartRegions = dead.chartRegions;
	g.players[g.createIndex] = neu;
	g.flags = g.flags.filter((f) => f !== "heir");
	g.screen = "play";
	g.draft = null;
	const exposed = new RegExp(`${dead.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} is exposed\\. The night takes a tax \\([^)]*\\)\\.?\\s*`, "g");
	g.log = g.log.map((l) => ({
		...l,
		text: l.text.replace(exposed, "")
	})).filter((l) => l.text.trim().length > 0);
	g.nightLog = g.nightLog.map((l) => ({
		...l,
		text: l.text.replace(exposed, "").trim()
	}));
	journal(g, neu, `I take up what ${dead.name} could not finish. The purse comes with me (${neu.shillings}s${neu.banked ? `, and ${neu.banked}s in the vault` : ""}). The deeds come with me (${neu.vp}).`);
	knownToPeelers(g, neu);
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
function reveal(g0) {
	const g = clone(g0);
	const p = P(g);
	if (p.revealed || g.phase !== "day") return g0;
	p.revealed = true;
	const before = p.sanity;
	hurt(g, p, 0, 1);
	journal(g, p, `I open the sealed letter. −${before - p.sanity} Sanity. Now ${p.sanity}/${p.maxSanity}. I should have waited.`);
	return g;
}
function finish(g, defeat, reason) {
	if (g.result) return g;
	const scores = g.players.map((p) => {
		const rows = scorePlayer(g, p, defeat, true);
		const total = rows.reduce((n, r) => n + r.vp, 0);
		return {
			playerId: p.id,
			rows,
			total,
			rank: rankOf(total, defeat, g.playerCount === 1)
		};
	});
	g.result = {
		defeat,
		veil: !defeat && g.imperatives.every((i) => i.stage >= 4),
		reason,
		scores
	};
	g.phase = "over";
	g.screen = "epilogue";
	g.modal = null;
	return g;
}
function forcedScore(g, id) {
	const hit = g.flags.find((f) => f.startsWith(`debug-score:${id}:`));
	if (!hit) return null;
	const n = Number(hit.slice(`debug-score:${id}:`.length));
	return Number.isFinite(n) ? n : null;
}
function scorePlayer(g, p, defeat, final = false) {
	if (forcedScore(g, p.id) != null) {
		const rows = [];
		const add = (label, vp) => {
			if (vp) rows.push({
				label,
				vp
			});
		};
		add("Deeds already counted", p.vp);
		const inf = Object.values(g.infamy).reduce((n, box) => n + (box[p.id] ?? 0), 0);
		add("Infamy costs −" + inf + " VP", -inf);
		if (g.imperatives.length > 0 && g.imperatives.every((i) => i.stage >= 4) || final && !defeat && g.terror < 15) add("The veil holds", g.playerCount === 1 ? 5 : 3);
		return rows;
	}
	const rows = [];
	const add = (label, vp) => {
		if (vp) rows.push({
			label,
			vp
		});
	};
	add("Deeds already counted", p.vp);
	add("Personal imperative", p.personalVp);
	if (!defeat && g.playerCount === 1) {
		const seals = g.imperatives.reduce((n, i) => n + (i.seals[p.id] ?? 0), 0);
		add("Seals", Math.min(8, seals));
	} else for (const imp of g.imperatives) {
		if (imp.stage < 4) continue;
		const list = Object.entries(imp.seals).sort((a, b) => b[1] - a[1]);
		if (list[0]?.[0] === p.id) add(`Seals — ${IMP_BY_ID[imp.id]?.name}`, list.filter((x) => x[1] === list[0][1]).length > 1 ? 2 : 5);
		else if (list[1]?.[0] === p.id) add(`Seals, second`, 2);
	}
	add("Casebooks", Math.min(p.evidence.T, p.evidence.F, p.evidence.A, p.evidence.C + (p.relics.includes("quipu") ? 1 : 0)) * 5);
	const regions = new Set(p.relics.map((id) => RELICS.find((r) => r.id === id)?.region).filter(Boolean));
	add("Cabinet of curiosities", [
		0,
		1,
		3,
		6,
		10,
		15,
		20
	][Math.min(6, regions.size)] ?? 0);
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
	if (p.loan) {
		const due = (p.loanDue ?? 0) > 0 ? p.loanDue : 4;
		add(due === 6 ? "Unpaid loan −6" : "Unpaid loan", -due);
	}
	const sum = p.health + p.sanity;
	if (p.alive && sum >= 20) add("Survivor", 3);
	else if (p.alive && sum >= 12) add("Still standing", 1);
	add("Taint", -p.taint);
	const inf = Object.values(g.infamy).reduce((n, box) => n + (box[p.id] ?? 0), 0);
	add("Infamy costs −" + inf + " VP", -inf);
	add("Unfinished commissions", -2 * p.commissions.length);
	if (g.imperatives.length > 0 && g.imperatives.every((i) => i.stage >= 4) || final && !defeat && g.terror < 15) add("The veil holds", g.playerCount === 1 ? 5 : 3);
	return rows;
}
function victoryLedger(g, playerId) {
	const p = (playerId ? g.players.find((x) => x.id === playerId) : void 0) ?? g.players[g.active] ?? g.players[0];
	if (!p) return {
		rows: [],
		total: 0
	};
	const rows = scorePlayer(g, p, !!g.result?.defeat, !!g.result && !g.result.defeat);
	return {
		rows,
		total: rows.reduce((n, r) => n + r.vp, 0)
	};
}
function rankOf(total, defeat, solo) {
	if (defeat) return "Lost with the city";
	if (!solo) return total >= 0 ? "Remembered" : "Forgotten";
	if (total >= 80) return "Legend of the Veil";
	if (total >= 60) return "Lantern-Bearer";
	if (total >= 40) return "Steadfast";
	return "Survived, but the fog remembers you";
}
function actions(g) {
	if (g.phase !== "day" || !g.players.length) return [];
	const p = P(g);
	const s = siteOf(p.site);
	const st = g.sites[p.site];
	const list = [];
	const add = (id, label, detail, enabled) => list.push({
		id,
		label,
		detail,
		enabled
	});
	const crowd = (st?.slots.length ?? 0) >= s.slots;
	const siteHours = s.actionHours + (crowd ? 1 : 0);
	const exposedSleep = !safeHere(g, p);
	const passDetail = `${tonightOdds(g, p)} The first to pass takes the lamp and 1s.`;
	const siteOn = !siteUsedToday(p) && p.hours >= siteHours && st?.state !== "abandoned";
	const bankText = g.season === "banks" && p.site === "L-TC1" ? "Deposit purse into the vault, or take a loan of 9s to be repaid as 12s." : s.actionText;
	const siteDetail = siteOn ? `${siteHours}h — ${bankText}${crowd ? " The space is crowded, so this costs one hour more." : ""}${siteHours >= 2 ? extendedRisk(g, siteHours) : ""}` : st?.state === "abandoned" ? "abandoned" : siteUsedToday(p) ? "already used today" : `needs ${siteHours} hour${siteHours === 1 ? "" : "s"}`;
	add("travel", p.hours >= 1 ? "Travel" : "Pass the day", p.hours >= 1 ? "Chain a route. You land once, and the street notices." : exposedSleep ? `No hours left. You would sleep exposed at ${s.name}.` : "No hours left. This passes the day.", true);
	add("site", s.actionName, siteDetail, siteOn);
	add("investigate", "Investigate", p.hours >= 2 ? `2h — another encounter, or a hidden door.${extendedRisk(g, 2)}` : "Needs 2 hours.", p.hours >= 2);
	add("rest", "Rest", p.hours >= 2 ? `2h — recover health or sanity.${extendedRisk(g, 2)}` : "needs 2 hours", p.hours >= 2);
	add("market", "Market", !s.market ? "No stall at this place." : p.hours < 1 ? "No hours left. Pass the day." : st?.state === "tense" ? "The stall is still open while the street is tense. The first purchase spends 1 hour, then the listed prices." : "The first purchase spends 1 hour. Buy and sell at the listed prices.", !!s.market && p.hours >= 1);
	const trainOn = s.type === "institution" && p.hours >= 2 && p.xp > 0;
	add("train", "Train", s.type !== "institution" ? "needs an institution" : p.hours < 2 ? "needs 2 hours" : p.xp <= 0 ? "needs XP" : `2 hours, spend XP.${extendedRisk(g, 2)}`, trainOn);
	const rite = ritualDetail(g, p);
	const riteRisk = !!st && ![
		"normal",
		"sanctified",
		"abandoned"
	].includes(st.state) && !g.flags.includes(`cleansed:${p.site}:${g.day}`) && rite.enabled ? extendedRisk(g, 3) : "";
	add("ritual", "Ritual", riteRisk ? `${rite.detail.replace(/\.$/, "")}.${riteRisk}` : rite.detail, rite.enabled);
	const atDesk = s.type === "society" || !!s.telegraph;
	const contractOn = p.hours >= 1 && (atDesk || p.commissions.length > 0);
	add("contracts", "Contracts", p.hours < 1 ? "needs 1 hour" : !atDesk && !p.commissions.length ? "needs a society or a telegraph" : "Take or deliver a commission. 1 hour.", contractOn);
	const thread = personalWhy(g, p);
	add("personal", "Personal thread", thread.detail, thread.enabled);
	const doom = doomWhyAction(g, p);
	add("imp", "Doom", doom.detail, doom.enabled);
	const live = g.pressures.filter((pr) => pr.deadline > 0);
	const hereOf = (pr) => pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site;
	if (!live.length) add("pressure", "Answer a crisis", "No crisis is waiting.", false);
	else [...live].sort((a, b) => {
		const ah = hereOf(a) ? 0 : 1;
		const bh = hereOf(b) ? 0 : 1;
		if (ah !== bh) return ah - bh;
		if (a.id === "P1" && b.id !== "P1") return -1;
		if (b.id === "P1" && a.id !== "P1") return 1;
		return 0;
	}).forEach((pr, i) => {
		const line = crisisLine(g, p, pr);
		const name = PRESSURES.find((x) => x.id === pr.id)?.name ?? "A crisis";
		const label = pr.id === "P12" ? "Answer: banish the Fog-Wraith" : `Answer ${name}`;
		add(i === 0 ? "pressure" : `pressure:${pr.uid}`, label, line.detail, line.enabled);
	});
	const freeFight = p.flags.includes("free-fight");
	add("confront", "Confront", !st?.manifestation ? "Nothing here has a face to confront." : freeFight ? "No hour. The meeting already opened the fight." : p.hours < 1 ? "Confronting it takes 1 hour. You have none left." : "Spend an hour against the horror here.", !!st?.manifestation && (p.hours >= 1 || freeFight));
	const foeHere = g.antagonists.some((a) => a.gone === 0 && a.site === p.site);
	add("expose", "Expose", !foeHere ? "no foe is here" : p.hours < 2 ? "needs 2 hours" : `2h — two successes drive a foe off.${extendedRisk(g, 2)}`, foeHere && p.hours >= 2);
	if (p.professionId === "agent") {
		const used = p.flags.includes("shadow-used");
		add("shadow", "Shadowing", used ? "Once a day, already used." : !foeHere ? "No foe is here to shadow." : "No hour. Perception and Stealth. A success is Testimony and one step of Expose.", !used && foeHere);
	}
	if (p.professionId === "keeper") {
		const used = p.flags.includes("calm-used");
		add("calm", "Calm the Raving", used ? "Once a day, already used." : "No hour. Willpower. Steady a companion, or quiet a mind on this site.", !used);
	}
	const hireOn = p.hours >= 1 && !p.companion;
	add("hire", "Hire", p.companion ? "already have a companion" : p.hours < 1 ? "needs 1 hour" : "1 hour, from the row or their home.", hireOn);
	const holdOn = p.hours >= 1 && !!s.holding && p.holdings.length < 3 && !g.holdingSites[p.site];
	add("holding", "Acquire a holding", !s.holding ? "nothing here to acquire" : p.holdings.length >= 3 ? "already hold three" : g.holdingSites[p.site] ? "already acquired here" : p.hours < 1 ? "needs 1 hour" : "1 hour, the listed price.", holdOn);
	const conf = confidenceWhy(g, p);
	add("confidence", "Shared confidence", conf.detail, conf.enabled);
	const riteDef = PROF_BY_ID[p.professionId]?.rite;
	const riteName = riteDef?.name ?? "Rite";
	const paper = !!riteDef && riteDef.id === "warrant" && p.traits.includes("in-paper");
	const riteHours = paper ? 2 : 1;
	const riteOn = !p.used.rite && p.hours >= riteHours;
	add("rite", riteName, p.used.rite ? "once per Act, done" : p.hours < riteHours ? paper ? "needs 2 hours" : "needs 1 hour" : paper ? "2 hours. Paper Trail. Using the Warrant Card costs +1 Hour." : "1 hour, once an Act.", riteOn);
	if (p.hours >= 1) add("pass", "Pass the day", passDetail, true);
	if (remembersFace(p)) {
		const secrets = g.antagonists.some((a) => a.gone === 0) || !!p.companion;
		const ready = !p.flags.includes("face-peeked") && secrets;
		add("peek", "Never Forgets a Face", p.flags.includes("face-peeked") ? "Once an Act, already used." : ready ? "Once an Act. Peek a secret. No hour." : "No secret is in reach.", ready);
	}
	if (encounterPending(g)) {
		list.unshift({
			id: "return",
			label: "Return to encounter",
			detail: "The card is still waiting.",
			enabled: true
		});
		for (const a of list) if (a.id === "travel" || a.id === "investigate" || a.id === "rest" || a.id === "pass") {
			a.enabled = false;
			a.detail = "Finish the encounter first.";
		}
	}
	return list;
}
function tonightOdds(g, p) {
	const name = siteOf(p.site).name;
	const bed = safeHere(g, p) ? `Safe lodging at ${name}.` : `Exposed lodging at ${name}. The night will tax it.`;
	const id = g.omenSite;
	let omen = "Tonight's Omen has not been set.";
	if (id && SITE_BY_ID[id]) {
		const omenName = SITE_BY_ID[id].name;
		omen = g.sites[id]?.ward ? `Tonight's Omen on ${omenName} is warded and will not worsen.` : `Tonight's Omen will worsen ${omenName} unless it is warded.`;
	}
	const roll = g.quietStreak >= 3 ? "Night-roll risk: Paranoia, two dice, keep the lower. A low face raises Terror." : "Night-roll risk: one die. A low face raises Terror. A high face is a quiet night.";
	return `${bed} ${omen} ${roll}`;
}
function ritualDetail(g, p) {
	const st = g.sites[p.site]?.state;
	if (p.atSea) return {
		detail: "A rite cannot be worked at sea.",
		enabled: false
	};
	if (p.hours < 1) return {
		detail: "A rite needs at least 1 hour.",
		enabled: false
	};
	if (p.reagents < 1) return {
		detail: "needs 1 Reagent",
		enabled: false
	};
	if (st === "abandoned") return {
		detail: "An abandoned site will not hold a rite.",
		enabled: false
	};
	const cleanse = ritualQuote(g, "cleanse");
	if (g.sites[p.site]?.state === "normal" || g.sites[p.site]?.state === "sanctified") return {
		detail: "You can ward. Nothing here needs cleansing.",
		enabled: true
	};
	if (g.flags.includes(`cleansed:${p.site}:${g.day}`)) return {
		detail: "You can ward. This place was already cleansed today.",
		enabled: true
	};
	if (p.reagents < cleanse.reagent) return {
		detail: `You can ward. A cleansing, which pushes Terror back, needs ${cleanse.reagent} reagents. You have ${p.reagents}.`,
		enabled: true
	};
	return {
		detail: "Ward, cleanse, or consecrate. A cleansing here pushes Terror back.",
		enabled: true
	};
}
function crisisLine(g, p, only) {
	const pr = only ?? offeredCrisis(g, p);
	if (!pr) return {
		detail: "No crisis is waiting.",
		enabled: false
	};
	const name = PRESSURES.find((x) => x.id === pr.id)?.name ?? "A crisis";
	const where = siteOf(pr.site).name;
	const nights = `${pr.deadline} night${pr.deadline === 1 ? "" : "s"} left`;
	if (!(pr.id === "P1" ? areaOf(p.site) === pr.area : pr.site === p.site)) return {
		detail: `${name} can be answered at ${where}. ${nights}.`,
		enabled: false
	};
	if (canAnswer(g, p, pr)) return {
		detail: `Answer ${name} at ${pr.id === "P1" ? `anywhere in ${AREA_NAME[pr.area] ?? "the district"}, offered at ${where}` : where}. ${pr.id === "P3" ? "4s and 1 hour" : pr.id === "P8" ? "1 Arcane and 1 hour" : "1 hour"}. ${nights}.`,
		enabled: true
	};
	if (p.hours < 1) return {
		detail: `${name} at ${where} needs 1 hour. ${nights}.`,
		enabled: false
	};
	if (pr.id === "P3") return {
		detail: `${name} at ${where} needs 4 shillings. ${nights}.`,
		enabled: false
	};
	if (pr.id === "P6") return {
		detail: `${name} at ${where} needs a ward on this site first. ${nights}.`,
		enabled: false
	};
	if (pr.id === "P8") return {
		detail: `${name} at ${where} needs 1 Arcane evidence. ${nights}.`,
		enabled: false
	};
	if (pr.id === "P12") return {
		detail: `Banish the Fog-Wraith at ${where}. ${nights}.`,
		enabled: false
	};
	return {
		detail: `${name} is at ${where}. ${nights}.`,
		enabled: false
	};
}
function personalWhy(g, p) {
	const stage = PROF_BY_ID[p.professionId]?.personal.stages[p.personalStage];
	if (!stage) return {
		detail: "the thread is finished",
		enabled: false
	};
	if (stage.sites.length && !stage.sites.includes(p.site)) return {
		detail: `needs ${stage.sites.map((id) => siteOf(id).name).join(" or ")}`,
		enabled: false
	};
	if (p.hours < stage.hours) return {
		detail: `needs ${stage.hours} hours`,
		enabled: false
	};
	if (!canPay(p, stage.spend)) return {
		detail: `needs ${describePaid(stage.spend) || "its cost"}`,
		enabled: false
	};
	const cost = describePaid(stage.spend);
	return {
		detail: cost ? `${stage.title}. ${stage.hours} hours, ${cost}.` : `${stage.title}. ${stage.hours} hours.`,
		enabled: true
	};
}
function doomWhyAction(g, p) {
	const offer = nextImpOffer(g, p);
	if (offer) {
		const h = offer.hours;
		return {
			detail: `Spend ${h} hour${h === 1 ? "" : "s"}. Advance a world imperative.`,
			enabled: true
		};
	}
	let needsHours = 0;
	let needsPay = "";
	let sawPlace = false;
	for (const rt of g.imperatives) {
		const stage = IMP_BY_ID[rt.id]?.stages[rt.stage];
		if (!stage) continue;
		const parts = stage.parts ?? [{
			id: "",
			sites: stage.sites,
			hours: stage.hours,
			spend: stage.spend,
			label: stage.title,
			prose: stage.prose,
			approaches: stage.approaches
		}];
		for (const part of parts) {
			if (stage.parts && rt.parts.includes(part.id)) continue;
			if (!part.sites.includes(p.site)) continue;
			sawPlace = true;
			if (p.hours < part.hours) needsHours = part.hours;
			else if (!canPay(p, part.spend)) needsPay = describePaid(part.spend) || "its cost";
		}
	}
	if (!sawPlace) return {
		detail: "not at the right place",
		enabled: false
	};
	if (needsHours) return {
		detail: `needs ${needsHours} hours`,
		enabled: false
	};
	if (needsPay) return {
		detail: `needs ${needsPay}`,
		enabled: false
	};
	return {
		detail: "nothing here can be advanced",
		enabled: false
	};
}
function confidenceWhy(g, p) {
	if (!p.companion) return {
		detail: "needs a companion",
		enabled: false
	};
	if (p.used.confidence) return {
		detail: "once per Act, done",
		enabled: false
	};
	if ((p.companion.bond ?? 0) >= 3) return {
		detail: "the bond is already complete",
		enabled: false
	};
	if (p.hours < 1) return {
		detail: "needs 1 hour",
		enabled: false
	};
	if (!(safeHere(g, p) || g.sites[p.site]?.state === "sanctified" || siteOf(p.site).populous === true)) return {
		detail: "needs a safe place",
		enabled: false
	};
	return {
		detail: "1 hour — raise Bond, once an Act.",
		enabled: true
	};
}
function canDecline(g) {
	const p = P(g);
	if (!p || p.traits.includes("sm-tread") || p.used.decline || skillOf(p, "stealth") < 4) return false;
	const modal = g.modal;
	if (!modal || modal.kind !== "roll" || modal.ctx.type !== "encounter" || modal.view) return false;
	return true;
}
function weatherName(id) {
	return WEATHER.find((w) => w.id === id)?.name ?? id;
}
function weatherRule(id) {
	return WEATHER.find((w) => w.id === id)?.text ?? "";
}
function itemDef(id) {
	return ITEMS.find((i) => i.id === id);
}
function relicDef(id) {
	return RELICS.find((r) => r.id === id);
}
var PHASES = [
	"dawn",
	"day",
	"night"
];
var SITE_STATES = [
	"Calm",
	"Tense",
	"Blighted",
	"Infested",
	"Corrupted"
];
var WEATHERS = [
	["fog", "Thick Fog"],
	["rain", "Driving Rain"],
	["clear", "Clear & Cold"],
	["storm", "Lightning Storm"],
	["smog", "Yellow Smog"],
	["drizzle", "Light Drizzle"]
];
var pageSeat = null;
/** The ?seat= value from the first read. Later URL changes do not move saves. */
function pageSeatId() {
	if (pageSeat !== null) return pageSeat;
	if (typeof window === "undefined") return "";
	try {
		const q = new URLSearchParams(window.location.search).get("seat") || "";
		pageSeat = /^[a-z0-9]{1,16}$/i.test(q) ? q.toLowerCase() : "";
	} catch {
		pageSeat = "";
	}
	return pageSeat;
}
function SeatDebug({ live, game, go, onSaveTest }) {
	const [seat, setSeat] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [day, setDay] = (0, import_react.useState)("1");
	const [phase, setPhase] = (0, import_react.useState)("day");
	const [health, setHealth] = (0, import_react.useState)("7");
	const [sanity, setSanity] = (0, import_react.useState)("7");
	const [shillings, setShillings] = (0, import_react.useState)("0");
	const [hours, setHours] = (0, import_react.useState)("0");
	const [terror, setTerror] = (0, import_react.useState)("0");
	const [score, setScore] = (0, import_react.useState)("0");
	const [standing, setStanding] = (0, import_react.useState)("0");
	const [infamy, setInfamy] = (0, import_react.useState)("0");
	const [testimony, setTestimony] = (0, import_react.useState)("0");
	const [forensic, setForensic] = (0, import_react.useState)("0");
	const [arcane, setArcane] = (0, import_react.useState)("0");
	const [chart, setChart] = (0, import_react.useState)("0");
	const [armed, setArmed] = (0, import_react.useState)(null);
	const [companion, setCompanion] = (0, import_react.useState)("");
	const [site, setSite] = (0, import_react.useState)("L-WC1");
	const [state, setState] = (0, import_react.useState)("Calm");
	const pins = [...TRAITS.filter((t) => t.calling === "inspector" || t.calling === "urchin" || t.calling === "officer" || t.calling === "agent" || t.calling === "keeper"), ...TRAITS.filter((t) => t.id === "dl-delicate")];
	const [trait, setTrait] = (0, import_react.useState)(pins[0]?.id ?? "");
	(0, import_react.useEffect)(() => {
		setSeat(pageSeatId() !== "");
	}, []);
	(0, import_react.useEffect)(() => {
		if (!game) return;
		const p = game.players[game.active];
		if (!p) return;
		setHealth(String(p.health));
		setSanity(String(p.sanity));
		setShillings(String(p.shillings));
		setHours(String(p.hours));
		setTerror(String(game.terror));
		setScore(String(p.vp));
		const area = SITES.find((s) => s.id === p.site)?.area ?? "";
		setStanding(String(game.standing[area]?.[p.id] ?? 0));
		setInfamy(String(game.infamy[area]?.[p.id] ?? 0));
		setCompanion(p.companion?.id ?? "");
		setTestimony(String(p.evidence.T));
		setForensic(String(p.evidence.F));
		setArcane(String(p.evidence.A));
		setChart(String(p.evidence.C));
		setArmed(nextRollArmed());
	}, [game]);
	if (!seat) return null;
	const sites = (game ? SITES.filter((s) => game.sites[s.id]) : SITES.filter((s) => !s.hidden)).slice(0, 80);
	const field = "min-h-11 w-full border border-line bg-ink px-2 text-parchment";
	const heart = game ? IMP_BY_ID[game.heartId] : void 0;
	const abroad = game ? IMP_BY_ID[game.globalId] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lh-seat-debug flex w-[min(20rem,calc(100vw-1.5rem))] flex-col items-end gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "min-h-11 border border-copper bg-ink px-3 font-display text-sm text-parchment",
			onClick: () => setOpen((v) => !v),
			children: open ? "Close" : "Debug"
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "plate max-h-[70vh] w-full space-y-3 overflow-y-auto p-3 text-left text-parchment",
			children: [
				!live || !game ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-parchment-dim",
					children: "Begin an investigation. These controls change the board in front of you."
				}) : null,
				game ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					"data-scenario": "",
					className: "text-sm text-parchment",
					children: [
						heart?.name ?? game.heartId,
						". ",
						abroad?.name ?? game.globalId,
						"."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Jump"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Day", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								value: day,
								onChange: (e) => setDay(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: PHASES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `min-h-11 font-display text-sm capitalize ${phase === p ? "bg-copper text-ink" : "border border-line text-parchment"}`,
								onClick: () => setPhase(p),
								children: p
							}, p))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugJump(g, Number(day), phase)),
							children: "Jump to day"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-end-voyage": "",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugEndVoyage),
							children: "End voyage now"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Stats"
						}),
						[
							[
								"Health",
								health,
								setHealth
							],
							[
								"Sanity",
								sanity,
								setSanity
							],
							[
								"Shillings",
								shillings,
								setShillings
							],
							[
								"Hours left",
								hours,
								setHours
							],
							[
								"Terror",
								terror,
								setTerror
							]
						].map(([label, value, set]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								value,
								onChange: (e) => set(e.target.value)
							})]
						}, label)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugVitals(g, {
								health: Number(health),
								sanity: Number(sanity),
								shillings: Number(shillings),
								hours: Number(hours),
								terror: Number(terror)
							})),
							children: "Set stats"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Set Terror"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 gap-2",
							children: [
								0,
								4,
								8,
								12
							].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-set-terror": n,
								className: "min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40",
								disabled: !live,
								onClick: () => {
									setTerror(String(n));
									go((g) => debugVitals(g, { terror: n }));
								},
								children: n
							}, n))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugHoursZero),
							children: "Hours to 0"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugTriggerNight),
							children: "Trigger Night"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Victory Points"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Score", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								"aria-label": "Victory Points",
								value: score,
								onChange: (e) => setScore(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-set-score": "",
							className: "min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugScore(g, Number(score))),
							children: "Set score"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Set Standing/Infamy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-parchment-dim",
							children: [AREA_NAME[SITES.find((s) => s.id === game?.players[game.active]?.site)?.area ?? ""] ?? "This district", " only. Other districts stay as they are."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Standing", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								"aria-label": "Standing",
								value: standing,
								onChange: (e) => setStanding(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Infamy", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								"aria-label": "Infamy",
								value: infamy,
								onChange: (e) => setInfamy(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-set-standing": "",
							className: "min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugStanding(g, Number(standing), Number(infamy))),
							children: "Set Standing/Infamy"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Evidence"
						}),
						[
							[
								"Testimony",
								testimony,
								setTestimony
							],
							[
								"Forensic",
								forensic,
								setForensic
							],
							[
								"Arcane",
								arcane,
								setArcane
							],
							[
								"Chart",
								chart,
								setChart
							]
						].map(([label, value, set]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "numeric",
								"aria-label": label,
								value,
								onChange: (e) => set(e.target.value)
							})]
						}, label)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-set-evidence": "",
							className: "min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugEvidence(g, {
								T: Number(testimony),
								F: Number(forensic),
								A: Number(arcane),
								C: Number(chart)
							})),
							children: "Set"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Next roll"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-parchment-dim",
							"data-next-roll": "",
							children: armed ? `Armed: ${armed === "full" ? "Full" : armed === "complicated" ? "Complicated" : "Fail"}` : "Not armed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								["full", "Full"],
								["complicated", "Complicated"],
								["failure", "Fail"]
							].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-next-roll": id,
								className: `min-h-11 font-display text-sm ${armed === id ? "bg-copper text-ink" : "border border-line text-parchment"}`,
								disabled: !live,
								onClick: () => {
									debugNextRoll(id);
									setArmed(id);
								},
								children: label
							}, id))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Companion"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: field,
							"aria-label": "Companion",
							value: companion,
							onChange: (e) => setCompanion(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "None"
							}), COMPANIONS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.id,
								children: c.name
							}, c.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-set-companion": "",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugCompanion(g, companion || null)),
							children: companion ? "Hire companion" : "Remove companion"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Site"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: field,
							value: site,
							onChange: (e) => setSite(e.target.value),
							children: sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s.id,
								children: s.name
							}, s.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: SITE_STATES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `min-h-11 font-display text-sm ${state === s ? "bg-copper text-ink" : "border border-line text-parchment"}`,
								onClick: () => setState(s),
								children: s
							}, s))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugSite(g, site, state)),
							children: "Set site"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go((g) => debugMove(g, site)),
							children: "Move to site"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-rearm-site": "",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugRearm),
							children: "Re-arm site"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-reset-bonus": "",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugResetBonus),
							children: "Reset daily bonus"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Set Weather"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: field,
							"aria-label": "Set Weather",
							value: game?.weather.id ?? "fog",
							disabled: !live,
							onChange: (e) => go((g) => debugWeather(g, e.target.value)),
							children: WEATHERS.map(([id, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: id,
								children: name
							}, id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Set Season"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: field,
							"aria-label": "Set Season",
							value: game?.season ?? "",
							disabled: !live,
							onChange: (e) => go((g) => debugSeason(g, e.target.value)),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "None"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "cordon",
									children: "The Fever Cordon"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "banks",
									children: "A Run on the Banks"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					"data-save-tests": "",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Save tests"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "break",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment",
							onClick: () => onSaveTest?.("break"),
							children: "Break Slot 1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "unknown",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugAddUnknownCard),
							children: "Add unknown card"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "open-unknown",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugOpenUnknownCard),
							children: "Open unknown card"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "empty",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugEmptyDeck),
							children: "Empty this deck"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "fail",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment",
							onClick: () => onSaveTest?.("fail"),
							children: "Fail next save"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-save-test": "log",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live,
							onClick: () => go(debugFillLog),
							children: "Fill log (310 lines)"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Pin a trait"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: field,
							"aria-label": "Pin a trait",
							value: trait,
							onChange: (e) => setTrait(e.target.value),
							children: pins.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t.id,
								children: t.name
							}, t.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40",
							disabled: !live || !trait,
							onClick: () => go((g) => debugPinTrait(g, trait)),
							children: "Pin trait"
						})
					]
				})
			]
		}) : null]
	});
}
var EVIDENCE_NOTE = "Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 5 Victory Points at the end.";
var CROWDED_NOTE = "Crowded: people are about, so you are never Isolated here.";
var EMPTIES_NOTE = "Crowded by day: the crowd goes home after dark, and you can be Isolated here.";
var EMPTIES_CAPTION = "Empties after dark";
function shillings(n) {
	return `${n} shilling${n === 1 ? "" : "s"}`;
}
/** Player-facing ledger text. Stored lines may still say 2s; the sheet says shillings. */
function readLedger(text) {
	return text.replace(/([+−-]?)(\d+)s\b/g, (_, sign, digits) => {
		const n = Number(digits);
		return `${sign === "-" ? "−" : sign}${n} shilling${n === 1 ? "" : "s"}`;
	});
}
function WithEvidence({ text }) {
	const parts = text.split(/(Evidence)/g);
	if (parts.length === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: parts.map((part, i) => part === "Evidence" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EvidenceWord, {}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: part }, i)) });
}
function placeNote(root, note) {
	const page = root.closest(".lh-manual-page");
	if (!page) {
		note.style.left = "0px";
		note.style.width = "16rem";
		note.style.top = "100%";
		note.style.bottom = "auto";
		return;
	}
	const pad = 8;
	const pageRect = page.getBoundingClientRect();
	const trig = root.getBoundingClientRect();
	const maxW = Math.max(140, Math.min(256, pageRect.width - 16));
	note.style.width = `${maxW}px`;
	note.style.top = "100%";
	note.style.bottom = "auto";
	note.style.marginTop = "0.25rem";
	note.style.marginBottom = "0";
	note.style.left = "0px";
	const width = note.getBoundingClientRect().width || maxW;
	let left = trig.left;
	if (left + width > pageRect.right - pad) left = pageRect.right - pad - width;
	if (left < pageRect.left + pad) left = pageRect.left + pad;
	note.style.left = `${left - trig.left}px`;
	const rect = note.getBoundingClientRect();
	if (rect.bottom > pageRect.bottom - pad && trig.top - rect.height > pageRect.top + pad) {
		note.style.top = "auto";
		note.style.bottom = "100%";
		note.style.marginTop = "0";
		note.style.marginBottom = "0.25rem";
	}
}
function EvidenceWord() {
	const rootRef = (0, import_react.useRef)(null);
	const noteRef = (0, import_react.useRef)(null);
	const suppressHover = (0, import_react.useRef)(false);
	const [pinned, setPinned] = (0, import_react.useState)(false);
	const [hover, setHover] = (0, import_react.useState)(false);
	const [keyed, setKeyed] = (0, import_react.useState)(false);
	const shown = pinned || hover || keyed;
	const bookHost = shown && rootRef.current?.closest(".lh-manual-page") ? rootRef.current.closest("li, p") : null;
	(0, import_react.useEffect)(() => {
		if (!shown) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				setPinned(false);
				setHover(false);
				setKeyed(false);
			}
		};
		const onPointer = (e) => {
			if (!rootRef.current?.contains(e.target)) {
				setPinned(false);
				setHover(false);
				setKeyed(false);
				suppressHover.current = true;
			}
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", onPointer);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", onPointer);
		};
	}, [shown]);
	(0, import_react.useEffect)(() => {
		if (!hover || !rootRef.current?.closest(".lh-manual-page")) return;
		const onMove = (e) => {
			const root = rootRef.current;
			const host = root?.closest("li, p");
			const t = e.target;
			if (!t || root?.contains(t) || noteRef.current?.contains(t) || host?.contains(t)) return;
			setHover(false);
		};
		document.addEventListener("pointermove", onMove);
		return () => document.removeEventListener("pointermove", onMove);
	}, [hover]);
	(0, import_react.useLayoutEffect)(() => {
		if (!shown || bookHost || !rootRef.current || !noteRef.current) return;
		placeNote(rootRef.current, noteRef.current);
	}, [shown, bookHost]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		ref: rootRef,
		className: "relative inline-block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				tabIndex: 0,
				role: "button",
				"data-evidence-word": "",
				className: "cursor-help underline decoration-dotted underline-offset-2",
				"aria-expanded": shown,
				onPointerEnter: (e) => {
					if (e.pointerType !== "mouse" || suppressHover.current) return;
					setHover(true);
				},
				onPointerLeave: (e) => {
					if (e.pointerType !== "mouse") return;
					suppressHover.current = false;
					if (rootRef.current?.closest(".lh-manual-page")) return;
					setHover(false);
				},
				onFocus: (e) => {
					if (e.currentTarget.matches(":focus-visible")) setKeyed(true);
				},
				onBlur: () => setKeyed(false),
				onMouseDown: (e) => e.stopPropagation(),
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					setHover(false);
					setPinned((v) => {
						if (v) suppressHover.current = true;
						return !v;
					});
				},
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						e.preventDefault();
						setPinned(false);
						setHover(false);
						setKeyed(false);
					} else if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						e.stopPropagation();
						setPinned((v) => !v);
					}
				},
				children: "Evidence"
			}),
			shown && bookHost ? (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				ref: noteRef,
				role: "tooltip",
				"data-evidence-note": "",
				className: "lh-evidence-note",
				children: EVIDENCE_NOTE
			}), bookHost) : null,
			shown && !bookHost ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				ref: noteRef,
				role: "tooltip",
				"data-evidence-note": "",
				className: "absolute z-30 border border-copper bg-ink p-2 text-left text-xs font-normal normal-case tracking-normal text-parchment",
				style: {
					top: "100%",
					left: 0,
					width: "16rem",
					marginTop: "0.25rem",
					whiteSpace: "normal",
					overflowWrap: "break-word"
				},
				children: EVIDENCE_NOTE
			}) : null
		]
	});
}
var StripCtx = (0, import_react.createContext)(null);
/** One crowded strip for the whole map. A tap outside folds it and does not select the site underneath. */
function CrowdStrips({ children }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const toggle = (0, import_react.useCallback)((id, note, moon) => {
		setOpen((cur) => cur?.id === id ? null : {
			id,
			note,
			moon
		});
	}, []);
	const close = (0, import_react.useCallback)(() => setOpen(null), []);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") setOpen(null);
		};
		const outside = (e) => {
			if (e.target?.closest("[data-crowded], [data-empties], [data-crowd-strip]")) return;
			const swallow = (ev) => {
				ev.preventDefault();
				ev.stopPropagation();
				document.removeEventListener("click", swallow, true);
			};
			document.addEventListener("click", swallow, true);
			window.setTimeout(() => document.removeEventListener("click", swallow, true), 500);
			e.preventDefault();
			e.stopPropagation();
			setOpen(null);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", outside, true);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", outside, true);
		};
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StripCtx.Provider, {
		value: {
			open,
			toggle,
			close
		},
		children
	});
}
function useStrip() {
	return (0, import_react.useContext)(StripCtx);
}
function CrowdMark({ id, note, glyph }) {
	const ctx = useStrip();
	const open = ctx?.open?.id === id;
	const toggle = (e) => {
		e.preventDefault();
		e.stopPropagation();
		ctx?.toggle(id, note, note === EMPTIES_NOTE);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		tabIndex: 0,
		role: "button",
		"data-strip-key": id,
		"data-crowded": glyph ? void 0 : "",
		"data-empties": glyph ? "" : void 0,
		"aria-expanded": open,
		className: glyph ? `lh-moon inline-block font-display text-[0.65rem] text-copper${open ? " is-lit" : ""}` : `lh-crowded inline-block font-display text-[0.65rem] tracking-[0.16em] text-copper${open ? " is-lit" : ""}`,
		onPointerDown: (e) => e.stopPropagation(),
		onMouseDown: (e) => e.stopPropagation(),
		onClick: toggle,
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Escape") {
				e.preventDefault();
				ctx?.close();
			} else if (e.key === "Enter" || e.key === " ") toggle(e);
		},
		children: glyph ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "lh-moon-glyph",
				"aria-hidden": "true",
				children: "☾"
			}),
			" ",
			EMPTIES_CAPTION
		] }) : "CROWDED"
	});
}
/** Unfolds under the tile's subline. In normal flow, so the row grows and the tiles below ease down. */
function CrowdStrip({ place, siteId }) {
	const ctx = useStrip();
	const ref = (0, import_react.useRef)(null);
	const mine = ctx?.open?.id.startsWith(`${place}:${siteId}:`) ? ctx.open : null;
	(0, import_react.useLayoutEffect)(() => {
		const strip = ref.current;
		if (!mine || !strip) return;
		const word = document.querySelector(`[data-strip-key="${mine.id}"]`);
		if (!word) return;
		const wr = word.getBoundingClientRect();
		const sr = strip.getBoundingClientRect();
		const x = wr.left + wr.width / 2 - sr.left;
		strip.style.setProperty("--notch", `${Math.max(12, Math.min(Math.max(12, sr.width - 12), x))}px`);
	}, [mine]);
	if (!mine) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		ref,
		className: "lh-strip-fold",
		"data-crowd-strip": "",
		onPointerDown: (e) => e.stopPropagation(),
		onMouseDown: (e) => e.stopPropagation(),
		onClick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			ctx?.close();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "lh-strip-clip",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				role: "note",
				className: "lh-crowd-strip",
				children: [mine.moon ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "lh-strip-moon",
					"aria-hidden": "true",
					children: ["☾", " "]
				}) : null, mine.note]
			})
		})
	});
}
function CrowdedWord({ note = CROWDED_NOTE, stripId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdMark, {
		id: stripId,
		note,
		glyph: false
	});
}
function EmptiesMoon({ note = EMPTIES_NOTE, stripId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdMark, {
		id: stripId,
		note,
		glyph: true
	});
}
var VEIL = "The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.";
var CLAUSES = [
	"Quick Study never discounts a skill a calling starts at 3 or higher, and it applies only to the Train action, not to Start XP at creation.",
	"A score bonus never counts toward a skill-level requirement, so Knows Every Alley never unlocks Navigation 4.",
	"An effect that ignores Weather, Peril, or a Night Table result never cancels a Trait, so Shell-Shock, Doss-House Thief, and Sleepwalker still fire.",
	"Sleepwalker moves after the lodging check and keeps the lodging already taken.",
	"An on-fail trigger, such as Knows a Liar or The Hunch, reads the final result after any reroll.",
	"Suppress the Compulsion can't suspend your own Banes."
];
function taught(page) {
	return {
		...page,
		rules: page.sections.map((s) => s.text)
	};
}
var MANUAL_PAGES = [
	taught({
		id: 1,
		title: "How You Win",
		note: "Miss Ada Quill has nine mornings. The archivist has not promised her a tenth.",
		sections: [
			{
				heading: "London stands, or London falls",
				text: "London stands, or London falls. That question is settled first. Only then does anyone ask how well you are remembered."
			},
			{
				heading: "Win and loss",
				text: "You win if you last the Ninth Night, or if the Veil Holds, and Terror is still under 15. You lose the moment Terror reaches 15. Nobody wins."
			},
			{
				heading: "Victory Points",
				text: "Victory Points do not keep the city standing. They decide how well you won. If London survives, your total sets a rank. If Terror reaches 15, the points appear only on the Epitaph, and the rank reads Lost with the city."
			},
			{
				heading: "The Ninth Night",
				text: "The Ninth Night: nine Days, in three Acts of three. After Night 9, each unanswered World Imperative adds +3 Terror. If Terror stays under 15, London endures."
			},
			{
				heading: "The Veil Holds",
				text: `${VEIL} Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.`
			},
			{
				heading: "One board",
				text: "If you sit alone and London survives, read your Victory Points against this table, exactly. One shared board. One to four investigators. Full lookup tables live in Help."
			}
		]
	}),
	taught({
		id: 2,
		title: "Your First Day",
		note: "Ada's coat has seven hours in the pocket. She means to spend them before the lamps are lit.",
		quick: [
			"A solo investigator has 7 Hours. At two or more seats, each has 6.",
			"Strain is two tests in a row. The second is Strain −2.",
			"The lamplighters pass along the cobbles — London is After Dark.",
			"Safe lodging is a bed you can pay for. Exposed lodging lets the night tax Health or Sanity.",
			"The first to pass takes the lamp and 1 shilling. One night adds at most +4 Terror."
		],
		sections: [
			{
				heading: "What woke",
				text: "A new game may roll A Heart in London, A Doom Abroad, or both. Dawn 1 names what woke. The roll carries no penalty. The Calling list may open on Beginners only; choose Show every board for the fuller roster. Scotland Yard Inspector, East End Street Urchin, Grizzled Retired Army Officer, Thames Dock Strongman, Society Darling, Discreet Private Inquiry Agent, and Stoic Asylum Keeper choose 1 of 4 Pasts, then Boons and Banes as Page 3 describes."
			},
			{
				heading: "Morning",
				text: "The Morning Chronicle opens the day: Terror, a rumour, and any live crisis and its Answer. Look at the Weather card. A solo investigator has 7 Hours a day; at two or more seats, each has 6. Ada, as Inspector, starts at The London Hospital."
			},
			{
				heading: "Through the day",
				text: "Tap a district, then a site. Investigate (2 Hours) draws another Encounter, or tries a hidden door. Travel: you land only at the last site, and the street notices. Roll low against your Score (Page 5). At 2 Hours or fewer: The lamplighters pass along the cobbles — London is After Dark. That is the Lamplighter's Call. It does not stop play. Pass when you choose. The first to pass takes the lamp tomorrow and 1 shilling."
			},
			{
				heading: "Lodging and the night",
				text: "Safe lodging is a bed you can pay for, or a roof the site already makes safe. Exposed lodging lets the night tax Health or Sanity. The Night Telegram names tonight's Omen, the Night Roll, and any Breach. One night adds at most +4 Terror. An Act is 3 Days. Strain is two tests using the same stat or skill in a row. The second is Strain −2."
			}
		]
	}),
	taught({
		id: 3,
		title: "Making Your Investigator",
		note: "Creation is not yet the hunt. The first Dawn is.",
		quick: [
			"Choose 1 of 4 Pasts.",
			"Keep 1 Boon and 1 Bane, or 2 and 2.",
			"A Band II Boon needs a Band II Bane.",
			"A lock sits on a 7+ Primary or a 3+ starting Skill, before the Past.",
			"Traits add at most +1 to one test."
		],
		clauses: CLAUSES,
		sections: [
			{
				heading: "Before the hunt",
				text: "Character creation is not yet the game. A Calling is your profession and starting board: Strength, Charm, Lore, Perception, Intelligence, Willpower, Skills, Health and Sanity, purse, income, starting site, kit, passives and rite. Sanity at 0 is the same end as Health at 0: a final stand, one act that will succeed, then the lamp passes."
			},
			{
				heading: "A Past",
				text: `Each Core calling offers 4 Pasts. Choose one. A Past slightly reshapes your statistics and gives a starting gift in plain words, for example Starts with: 1 Forensic Evidence. ${EVIDENCE_NOTE}`
			},
			{
				heading: "Boons and Banes",
				text: "Each Core calling then offers 5 Boons and 5 Banes, labeled Band I or Band II. Keep 1 Boon and 1 Bane. A second Boon is allowed only with a second Bane, up to 2 and 2. A Band II Boon needs a Band II Bane. A Boon and a Bane may not name the same Primary or Skill. Traits add at most +1 to one test. Charm bonuses do not stack. Only the highest flat Charm bonus counts. Mastery unlocks at Skill 6. Other callings still keep one Boon and one Bane or Quirk."
			},
			{
				heading: "The lock",
				text: "A lock sits on any Boon that would raise a 7+ Primary or a 3+ starting Skill on the printed Calling, before the Past."
			},
			{
				heading: "Names on the sheet",
				text: "Trait and Past names print up front and in Show the roll."
			}
		],
		rows: [
			{
				pin: 1,
				label: "Health",
				detail: "7 / 7"
			},
			{
				pin: 2,
				label: "Sanity",
				detail: "7 / 7"
			},
			{
				pin: 3,
				label: "Terror",
				detail: "3"
			},
			{
				pin: 4,
				label: "Hours",
				detail: "7 / 7"
			},
			{
				pin: 5,
				label: "Strain",
				detail: "−2"
			}
		],
		bubbles: [
			{
				pin: 1,
				text: "Health is harm you can still take. At 0, Ada faces the final stand."
			},
			{
				pin: 2,
				text: "Sanity at 0 matches Health at 0. The mind has left, and the stand is the same."
			},
			{
				pin: 3,
				text: "Terror on your sheet is the city's doom clock, not a wound of your own."
			},
			{
				pin: 4,
				text: "Hours are the day. Seven if Ada sits alone. Six if someone shares the table."
			},
			{
				pin: 5,
				text: "Strain is two tests using the same stat or skill in a row. The second costs −2."
			}
		]
	}),
	{
		id: 4,
		title: "The London Map, Mood Lamps & Rituals",
		note: "She taps the map. The lamp on the corner is already guttering.",
		rules: [
			"Boons and Banes come in two sizes (you chose these at creation). Band I is small. Band II is strong. If you take a Band II Boon, you must also take a Band II Bane.",
			"Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.",
			"The investigator's card names the weather, the days it has left, and its one rule. The map wears that weather as a light.",
			"Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.",
			"Travel spends Hours, and sometimes a fare. You stop only where you end up. You can't act at sites you pass through. Walking to a neighbouring district costs 2 Hours. Moving to another site in the same district costs 1 Hour. A River crossing costs 1 Hour and 1 shilling. A hansom cab makes a Walk 1 Hour and 1 shilling, and ignores the extra Hour that rain, fog, or a Delicate Constitution would add. The travel button names the Hours before you go. Each site's card names one Site Action, the work you can do there.",
			"Ward costs 1 Reagent. Cleanse costs 2. Great Cleansing costs 3, plus 1 Arcane. A Reagent is bought at Market. Arcane is the rarer stock."
		],
		rows: [
			{
				pin: 1,
				label: "British Museum",
				detail: "Calm",
				swatch: "gold"
			},
			{
				pin: 2,
				label: "London Stone",
				detail: "Tense",
				swatch: "gutter"
			},
			{
				pin: 3,
				label: "Music Hall",
				detail: "Blighted",
				swatch: "cold"
			},
			{
				pin: 4,
				label: "Limehouse",
				detail: "Infested",
				swatch: "sick"
			},
			{
				pin: 5,
				label: "Bank",
				detail: "Corrupted",
				swatch: "out"
			}
		],
		bubbles: [
			{
				pin: 1,
				text: "Warm gold. Calm has no extra peril. Sanctified cancels 1 Omen or Breach Terror."
			},
			{
				pin: 2,
				text: "Guttering amber. Tense. Hostile encounters here are one harder."
			},
			{
				pin: 3,
				text: "Grey-blue. Blighted. Tests are one harder."
			},
			{
				pin: 4,
				text: "Sick red. Infested. Tests are one harder, and a manifestation keeps the place."
			},
			{
				pin: 5,
				text: "Out. Corrupted costs 1 Sanity at night. Travel and the Site Action sit on the card below."
			}
		]
	},
	{
		id: 5,
		title: "Reading a Roll & Odds",
		note: "Ada's first test is Forensics. The card tells her the odds before the die is cast.",
		rules: [
			"Clean success 8 in 12, costly 2 in 12, fail 2 in 12",
			"(These are the odds for Ada's Score 9 test below.)",
			"Clean success is a Full Success. Costly is a Complicated result: you get what you came for, but it costs you.",
			"Score is your Primary, plus the Skill if one applies, plus anything listed under *For you*. A Primary is a stat. A Skill is training. Target is the die, plus Peril when something stands *Against you*.",
			"INT stands for Intelligence.",
			"INT 7 + Forensics +1 + Police Surgeon's Friend +1 = Score 9 vs Target 3 (die 3): Full Success",
			"You want the die low: if your Score beats the Target, that is a Full Success. If the Score equals the Target, or the Target is only 1 higher than the Score, that is Complicated. If the Target is 2 or more higher than the Score, that is a Fail.",
			"On a harder test, say Score 7 After Dark:",
			"Score 7 vs Target 5 (die 4 + Peril 1): Full Success",
			"You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*.",
			"A Crowded mark with a moon empties After Dark. Once a day, a Full Success on a Site Action or Search while Isolated After Dark earns +1 Evidence of that site's kind.",
			"Stealth 4 or higher may Slip away from one encounter a day, never from a Manifestation."
		],
		rows: [
			{
				pin: 1,
				label: "Clean success 8 in 12, costly 2 in 12, fail 2 in 12"
			},
			{
				pin: 2,
				label: "INT stands for Intelligence"
			},
			{
				pin: 3,
				label: "Score 9 vs Target 3 · Full Success"
			},
			{
				pin: 4,
				label: "Score 7 vs Target 5 · Full Success"
			},
			{
				pin: 5,
				label: "Slip away"
			}
		],
		bubbles: [
			{
				pin: 1,
				text: "These are the odds for Ada's Score 9 test. Costly means Complicated."
			},
			{
				pin: 2,
				text: "Score is the Primary, plus the Skill, plus anything listed under For you. Target is the die, plus Peril."
			},
			{
				pin: 3,
				text: "INT 7 + Forensics +1 + Police Surgeon's Friend +1 = Score 9 vs Target 3 (die 3): Full Success."
			},
			{
				pin: 4,
				text: "On a harder test, Score 7 vs Target 5 (die 4 + Peril 1): Full Success."
			},
			{
				pin: 5,
				text: "Stealth 4 or higher may Slip away from one encounter a day, never from a Manifestation."
			}
		]
	},
	{
		id: 6,
		title: "Nightfall, Lodging & The Night Telegram",
		note: "She pays for a bed. The telegram still knows the name of the street.",
		rules: [
			"Pass the day when the hours are spent, or sooner if you choose. The button names its odds.",
			"Safe lodging is a bed you can pay for. Exposed lodging lets the night tax Health or Sanity.",
			"An Omen is the night naming one site to worsen. A ward already there stops it. A Breach is a corrupted place struck again, and it spreads to a neighboring site.",
			"When a foe worsens a site, the Night Telegram names the foe and the site under Antagonists and under Site Changes."
		],
		rows: [
			{
				pin: 1,
				label: "Pass the day"
			},
			{
				pin: 2,
				label: "Safe lodging"
			},
			{
				pin: 3,
				label: "Exposed"
			},
			{
				pin: 4,
				label: "Tonight's Omen · warded"
			},
			{
				pin: 5,
				label: "+4 Terror cap"
			},
			{
				pin: 6,
				label: "Read & Rise"
			}
		],
		bubbles: [
			{
				pin: 1,
				text: "Pass the day ends the hours. One telegram follows, not a stack of cards."
			},
			{
				pin: 2,
				text: "Safe lodging is a paid bed or a sanctified roof. The night's tax does not land."
			},
			{
				pin: 3,
				text: "Exposed means no bed. The night takes a tax in Health or Sanity."
			},
			{
				pin: 4,
				text: "Tonight's Omen names a site. A ward already there stops it."
			},
			{
				pin: 5,
				text: "One night adds at most +4 Terror. The telegram says how many were blocked."
			},
			{
				pin: 6,
				text: "A Breach waits until you choose its spread. Read & Rise then opens the morning."
			}
		]
	},
	{
		id: 7,
		title: "The Morning Chronicle & Rising Dread",
		note: "By morning the paper has Ada's crisis, and the city's.",
		rules: [
			"The Morning Chronicle opens the day: Terror as it stands, a rumour, then any live crisis and its Answer.",
			"Underdog's Grace, on Days 4 and 7, pays the investigator with the lowest tally +2 shillings and +1 XP.",
			"The Terror gauge notches at 8 and at 12. At Terror 8, tests gain +1 Peril. At Terror 12, they gain +2 Peril.",
			"As Terror climbs past 4 and 8, the table darkens, the gaslamps gutter, and the city's tone turns stark."
		],
		rows: [
			{
				pin: 1,
				label: "A rumour on the Embankment"
			},
			{
				pin: 2,
				label: "Riot at the Brink · Answer"
			},
			{
				pin: 3,
				label: "Underdog's Grace · Day 4"
			},
			{
				pin: 4,
				label: "Notch 8 · +1 Peril"
			},
			{
				pin: 5,
				label: "Notch 12 · +2 Peril"
			}
		],
		bubbles: [
			{
				pin: 1,
				text: "The rumour is the city's weather. It is not yet a task."
			},
			{
				pin: 2,
				text: "A live crisis names where it can be answered, and how many nights it has left."
			},
			{
				pin: 3,
				text: "Underdog's Grace finds whoever has the lowest tally and pays +2 shillings and +1 XP."
			},
			{
				pin: 4,
				text: "At Terror 8 the notch adds +1 Peril."
			},
			{
				pin: 5,
				text: "At Terror 12 the notch adds +2 Peril. The gauge draws both marks in copper."
			}
		]
	},
	{
		id: 8,
		title: "Winning, Scoring & Playing Smart",
		note: "If the ninth morning comes and Terror is still under 15, Ada's name is in the ledger.",
		rules: [
			"Last the nine nights with Terror below 15 and London endures. Terror at 15 loses the city.",
			VEIL,
			"Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.",
			"The win screen counts Survivor, The veil holds, Shillings, and Deeds. The ledger below says what each one counts.",
			EVIDENCE_NOTE,
			"On A Strange Phenomenon, the Arcane is spent only on a Full or Complicated result. A Fail keeps the Arcane and your Casebook set.",
			"Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane for 1 Sanity.",
			"Answer a crisis before its nights run out. Ward the roof you mean to sleep under. Do not test the same stat or skill twice in a row.",
			"The long lookup tables live in Help, at the table. The lamp is lit. The day can begin."
		]
	}
];
var LOOP = [
	["Dawn", "Chronicle"],
	["Day", "Spend Hours"],
	["Dusk", "Lamps Dim"],
	["Night", "Telegram"]
];
function SwatchDot({ kind }) {
	const bg = kind === "gold" ? "var(--color-lamp-gold)" : kind === "gutter" ? "var(--color-amber)" : kind === "cold" ? "var(--color-lamp-cold)" : kind === "sick" ? "var(--color-lamp-sick)" : "transparent";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
		"data-swatch": kind,
		className: "lh-manual-lamp",
		style: {
			background: bg,
			boxShadow: kind === "out" ? "inset 0 0 0 3px #16130f" : `0 0 6px 1px ${bg}`
		}
	});
}
function ManualText({ text }) {
	const bits = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: bits.map((bit, i) => bit.startsWith("**") && bit.endsWith("**") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: bit.slice(2, -2) }, i) : bit.startsWith("*") && bit.endsWith("*") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: bit.slice(1, -1) }, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: bit }, i)) });
}
function Pin({ n }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "lh-pin",
		"data-pin": n,
		children: n
	});
}
function Frame({ page }) {
	const rows = page.rows ?? [];
	if (page.id === 3) {
		const top = rows.slice(0, 3);
		const rest = rows.slice(3);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-diagram": "",
			"data-frame": "hud",
			className: "lh-mini lh-mini-hud",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lh-mini-kicker",
					children: "Investigator"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lh-mini-stats",
					children: top.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-stat",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: row.detail })
						]
					}, row.pin))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lh-mini-pair",
					children: rest.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-mini-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							row.label,
							" ",
							row.detail
						] })]
					}, row.pin))
				})
			]
		});
	}
	if (page.id === 4) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-diagram": "",
		"data-frame": "map",
		className: "lh-mini lh-mini-map",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lh-mini-kicker",
			children: "LONDON"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lh-mini-sites",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lh-mini-site",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }),
					row.swatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwatchDot, { kind: row.swatch }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [row.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs opacity-80",
							children: row.detail
						})]
					})
				]
			}, row.pin))
		})]
	});
	if (page.id === 5) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-diagram": "",
		"data-frame": "roll",
		className: "lh-mini lh-mini-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lh-mini-kicker",
			children: "Encounter"
		}), rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lh-mini-line mt-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label })]
		}, row.pin))]
	});
	if (page.id === 6) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-diagram": "",
		"data-frame": "telegram",
		className: "lh-mini lh-mini-slip",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lh-mini-kicker",
			children: "Night Telegram"
		}), rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lh-mini-line mt-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label })]
		}, row.pin))]
	});
	if (page.id === 7) {
		const lines = rows.filter((r) => r.pin <= 3);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-diagram": "",
			"data-frame": "chronicle",
			className: "lh-mini lh-mini-paper",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lh-mini-kicker",
					children: "The Morning Chronicle"
				}),
				lines.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lh-mini-line mt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label })]
				}, row.pin)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lh-mini-gauge",
					"aria-hidden": "true",
					children: Array.from({ length: 15 }, (_, i) => {
						const n = i + 1;
						const notch = n === 8 || n === 12;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
							className: `${n <= 7 ? "is-on" : ""} ${notch ? "is-notch" : ""}`,
							"data-mini-notch": notch ? n : void 0
						}, n);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lh-mini-pair",
					children: rows.filter((r) => r.pin >= 4).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-mini-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { n: row.pin }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label })]
					}, row.pin))
				})
			]
		});
	}
	return null;
}
function RankTable() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"data-quick": "",
		"data-rank-table": "",
		className: "lh-quick",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Victory Points set your rank if London survives." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["fewer than 40 — ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "Survived, but the fog remembers you" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["40–59 — ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Steadfast" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["60–79 — ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lantern-Bearer" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["80 or more — ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Legend of the Veil" })] })
		]
	});
}
function PageBody({ page }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		page.clauses?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			"data-clauses": "",
			className: "lh-clauses",
			children: page.clauses.map((clause) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: clause }, clause))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { page }),
		page.bubbles?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			"data-bubbles": "",
			className: "lh-bubbles",
			children: page.bubbles.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				"data-bubble": b.pin,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lh-pin",
					"aria-hidden": "true",
					children: b.pin
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b.text })]
			}, b.pin))
		}) : null,
		page.id === 8 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			"data-vp-ledger": "",
			className: "lh-ledger",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-sm tracking-wide",
					children: "VP Ledger"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Survivor." }), " Health and Sanity still high when the city is counted."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "The veil holds:" }), " +5 solo, +3 with two or more"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Shillings." }), " Coins left in the purse, counted by the handful."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Deeds." }), " Crises answered, cleansings, and commissions already scored."] })
			]
		}) : null
	] });
}
function Instructions({ version, onClose, closeHint = "Back to Title" }) {
	const [pageNo, setPageNo] = (0, import_react.useState)(1);
	const [indexOpen, setIndexOpen] = (0, import_react.useState)(false);
	const page = MANUAL_PAGES[pageNo - 1] ?? MANUAL_PAGES[0];
	const last = MANUAL_PAGES.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		"data-instructions": "",
		className: "lh-manual lh-damask",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lh-manual-book",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "lh-manual-bar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						"data-page-label": "",
						children: [
							"Page ",
							page.id,
							" of ",
							last
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-manual-tools",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-page-list": "",
							className: "lh-manual-btn",
							"aria-expanded": indexOpen,
							onClick: () => setIndexOpen((open) => !open),
							children: indexOpen ? "Hide pages" : "Pages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-manual-close": "",
							className: "lh-manual-btn",
							onClick: onClose,
							children: ["Close", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "lh-manual-back",
								children: closeHint
							})]
						})]
					})]
				}),
				indexOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"data-page-index": "",
					className: "lh-manual-index",
					"aria-label": "Pages",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: MANUAL_PAGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-page-jump": item.id,
						className: "lh-manual-btn",
						"aria-current": item.id === page.id ? "page" : void 0,
						onClick: () => {
							setPageNo(item.id);
							setIndexOpen(false);
						},
						children: [
							item.id,
							". ",
							item.title
						]
					}) }, item.id)) })
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					"data-page": page.id,
					className: "lh-manual-page",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "lh-manual-title",
							children: page.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "lh-brass" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-archivist": "",
							className: "lh-manual-note",
							children: page.note
						}),
						page.id === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RankTable, {}) : null,
						page.quick?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							"data-quick": "",
							className: "lh-quick",
							children: page.quick.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line }, line))
						}) : null,
						page.id === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							"data-day-loop": "",
							className: "lh-loop",
							children: LOOP.map(([when, what]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [when, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: what })] }, when))
						}) : null,
						page.sections?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lh-manual-sections",
							children: page.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: section.heading }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManualText, { text: section.text }) })] }, section.heading))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "lh-manual-rules",
							children: page.rules.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManualText, { text: rule }) }, rule))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBody, { page })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "lh-manual-bar lh-manual-foot",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-prev": "",
							className: "lh-manual-btn flex-1",
							disabled: page.id === 1,
							onClick: () => setPageNo((n) => Math.max(1, n - 1)),
							children: "Previous Page"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-next": "",
							className: "lh-manual-btn is-next flex-1",
							disabled: page.id === last,
							onClick: () => setPageNo((n) => Math.min(last, n + 1)),
							children: "Next Page"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						"data-edition": "",
						children: ["Edition v", version]
					})]
				})
			]
		})
	});
}
var STREET = {
	whitechapel: "The courts off Flower-and-Dean stop where the lamps stop.",
	mayfair: "Belgravia's knockers are polished, and the pavements are swept before anyone is awake.",
	city: "Threadneedle Street walks as if the stones were taking notes.",
	docks: "Tar and tea and river mud, and the lamps lean out over the water.",
	southwark: "The Borough throws theatre-light onto graves that were never blessed."
};
var EFFECT = {
	normal: "Calm. No extra peril from the street.",
	tense: "Hostile encounters here are one harder.",
	blighted: "Tests are one harder.",
	infested: "Tests are one harder. A manifestation keeps this place.",
	abandoned: "The action is shut. Tests are one harder.",
	corrupted: "Corrupted costs 1 Sanity at night.",
	sanctified: "Sanctified cancels 1 Omen or Breach Terror."
};
function moodName(state) {
	if (state === "normal") return "Calm";
	return state.charAt(0).toUpperCase() + state.slice(1);
}
function stateEffect(state) {
	return EFFECT[state];
}
function lampOf(state) {
	if (state === "corrupted" || state === "abandoned") return "out";
	if (state === "infested") return "sick";
	if (state === "blighted") return "cold";
	if (state === "tense") return "gutter";
	return "gold";
}
var NORTH = [
	"mayfair",
	"city",
	"whitechapel"
];
var SOUTH = ["southwark", "docks"];
function sitesIn(game, area) {
	return SITES.filter((s) => s.area === area && (!s.hidden || game.hidden[s.id]));
}
function firstSite(game, area, hereId) {
	const sites = sitesIn(game, area);
	return (sites.find((s) => s.id === hereId) ?? sites[0])?.id ?? hereId;
}
function LondonMap({ game, dusk, focus, onFocus, go }) {
	const player = game.players[game.active];
	const hours = player?.hours ?? 7;
	const hereId = player && !player.atSea ? player.site : "";
	const wanted = focus?.kind === "site" ? focus.id : focus?.kind === "area" ? firstSite(game, focus.id, hereId) : hereId;
	const siteFocus = SITES.find((s) => s.id === wanted && (!s.hidden || game.hidden[s.id])) ?? SITES.find((s) => s.id === hereId) ?? SITES.find((s) => s.id === "L-WC1");
	const area = LONDON.includes(siteFocus.area) ? siteFocus.area : "whitechapel";
	const rt = game.sites[siteFocus.id];
	const state = rt?.state ?? "normal";
	const crowded = crowdNow(siteFocus, state, hours);
	const moon = moonMark(siteFocus, state);
	const crowdNote = siteFocus.emptiesAfterDark ? EMPTIES_NOTE : void 0;
	const mood = moodName(state);
	const effect = stateEffect(state);
	const street = moon && !crowded ? EMPTY_STREET : streetFrame(STREET[area] ?? "", game.terror);
	const dread = dreadBand(game.terror);
	const plan = (player ? plans(game, false).filter((pl) => !pl.overnight) : []).find((pl) => pl.site === siteFocus.id);
	const siteAction = hereId === siteFocus.id ? actions(game).find((a) => a.id === "site") : void 0;
	const canRoutes = !!player && game.phase === "day" && !game.modal && player.hours >= 1 && !player.passed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdStrips, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lh-table ${dusk ? "is-dusk" : ""}`,
		"data-london-map": "",
		"data-oak": "",
		"data-dusk": dusk ? "1" : "0",
		"data-dread": dread,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lh-sheet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `lh-weather is-${game.weather.id}`,
					"data-weather-layer": game.weather.id,
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lh-compass",
					"aria-hidden": "true",
					children: "N"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid items-start gap-3 sm:grid-cols-3",
					children: NORTH.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(District, {
						area: id,
						game,
						hours,
						focusId: siteFocus.id,
						hereId,
						onFocus
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "lh-thames",
					"data-thames": "",
					viewBox: "0 0 600 72",
					preserveAspectRatio: "none",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M0 40 C 70 8, 130 64, 210 34 S 340 6, 430 38 S 520 66, 600 28 L 600 52 C 520 78, 430 48, 340 62 S 140 28, 0 58 Z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "300",
						y: "46",
						children: "The Thames"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid items-start gap-3 sm:grid-cols-5",
					children: SOUTH.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: id === "southwark" ? "sm:col-span-3" : "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(District, {
							area: id,
							game,
							hours,
							focusId: siteFocus.id,
							hereId,
							onFocus
						})
					}, id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lh-map-card mt-3 p-3",
			"data-map-card": "",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xs tracking-[0.18em] text-copper",
					children: AREA_NAME[area]?.toUpperCase()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl leading-tight",
					children: siteFocus.name
				}),
				crowded || moon ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1",
					children: [
						crowded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdedWord, {
							stripId: `card:${siteFocus.id}:crowded`,
							note: crowdNote
						}) : null,
						crowded && moon ? " " : null,
						moon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptiesMoon, {
							stripId: `card:${siteFocus.id}:moon`,
							note: crowdNote
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdStrip, {
					place: "card",
					siteId: siteFocus.id
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 font-display text-sm",
					"data-mood": "",
					children: mood
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					"data-effect": "",
					children: effect
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "italic",
					"data-street": "",
					children: street
				}),
				siteFocus && rt?.ward ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Warded. The salt is still on the step." }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [game.pending?.kind === "roll" && (game.pending.ctx.type === "encounter" || game.pending.ctx.type === "discovery") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: true,
						"data-travel-blocked": "",
						className: "min-h-11 border border-line px-3 py-2 text-left font-display text-sm text-parchment disabled:opacity-70",
						children: "Finish the encounter first."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-return-encounter": "",
						className: "min-h-11 bg-copper px-3 py-2 text-left font-display text-sm text-ink",
						onClick: () => go(resumeEncounter),
						children: "Return to encounter"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [game.phase === "day" && !game.modal && plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-travel": siteFocus.id,
						className: "min-h-11 bg-copper px-3 py-2 text-left font-display text-sm text-ink",
						onClick: () => go((g) => confirmTravel(g, siteFocus.id, false, false, false)),
						children: [travelLabel(plan.hours, plan.legs, game.weather.id, player?.traits ?? [], false, game.season), plan.fare ? ` · ${shillings(plan.fare)}` : ""]
					}) : null, game.phase === "day" && !game.modal && !plan && canRoutes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-travel": "routes",
						className: "min-h-11 bg-copper px-3 py-2 text-left font-display text-sm text-ink",
						onClick: () => go((g) => doAction(g, "travel")),
						children: "Travel"
					}) : null] }), siteAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-site-action": "",
						disabled: !siteAction.enabled,
						className: "min-h-11 border border-parchment px-3 py-2 text-left font-display text-sm text-parchment disabled:opacity-40",
						onClick: () => go((g) => doAction(g, "site")),
						children: siteAction.label
					}) : null]
				})
			]
		})]
	}) });
}
function District({ area, game, hours, focusId, hereId, onFocus }) {
	const sites = sitesIn(game, area);
	const picked = sites.some((s) => s.id === focusId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lh-district ${picked ? "is-on" : ""}`,
		"data-district": area,
		"data-shape": area,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lh-district-name",
			"data-area": area,
			"aria-pressed": picked,
			onClick: () => {
				const id = firstSite(game, area, hereId);
				if (id) onFocus({
					kind: "site",
					id
				});
			},
			children: AREA_NAME[area]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 grid gap-2",
			children: sites.map((s) => {
				const rt = game.sites[s.id];
				const lamp = lampOf(rt?.state ?? "normal");
				const on = focusId === s.id;
				const here = hereId === s.id;
				const present = game.players.filter((pl) => pl.alive && pl.site === s.id && !pl.atSea);
				const man = rt?.manifestation ? MANIFESTS.find((m) => m.id === rt.manifestation?.id) : void 0;
				const foe = game.antagonists.find((a) => a.gone === 0 && a.site === s.id);
				const crisis = game.pressures.find((pr) => pr.site === s.id || pr.id === "P1" && pr.area === s.area);
				const note = [
					man?.name,
					foe ? ANTAGONISTS.find((a) => a.id === foe.id)?.name : "",
					crisis ? PRESSURES.find((x) => x.id === crisis.id)?.name : ""
				].filter(Boolean).join(" · ");
				const crowdedHere = crowdNow(s, rt?.state, hours);
				const moonHere = moonMark(s, rt?.state);
				const crowdNote = s.emptiesAfterDark ? EMPTIES_NOTE : void 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-site": s.id,
					"data-lamp": lamp,
					"data-state": rt?.state ?? "normal",
					"aria-pressed": on,
					className: `lh-site ${on ? "is-on" : ""} ${here ? "is-here" : ""}`,
					onClick: () => onFocus({
						kind: "site",
						id: s.id
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
						className: "lh-lamp",
						"data-lamp": lamp,
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-display text-sm leading-tight text-parchment",
								children: s.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "lh-subline block text-xs text-parchment-dim",
								children: [
									TYPE_LABEL[s.type],
									" · ",
									STATE_LABEL[rt?.state ?? "normal"],
									crowdedHere ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdedWord, {
										stripId: `tile:${s.id}:crowded`,
										note: crowdNote
									})] }) : null,
									moonHere ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [crowdedHere ? " " : " · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptiesMoon, {
										stripId: `tile:${s.id}:moon`,
										note: crowdNote
									})] }) : null,
									rt?.ward ? " · warded" : "",
									here ? " · " : "",
									here ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"data-you": "",
										children: "You"
									}) : null,
									!here && present.length ? ` · ${present.map((pl) => pl.name).join(", ")}` : ""
								]
							}),
							game.season === "cordon" && area === "docks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"data-map-tag": "cordon",
								className: "lh-pressure block text-xs leading-tight break-words",
								children: "Cordon: +1 Hr on foot"
							}) : null,
							game.season === "banks" && s.id === "L-TC1" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"data-map-tag": "banks",
								className: "lh-pressure block text-xs leading-tight break-words",
								children: "Run on the Banks: The City is Fearful"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrowdStrip, {
								place: "tile",
								siteId: s.id
							}),
							note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "lh-pressure block text-xs",
								children: note
							}) : null
						]
					})]
				}, s.id);
			})
		})]
	});
}
var BORDER = {
	normal: "border-l-st-normal",
	tense: "border-l-st-tense",
	blighted: "border-l-st-blighted",
	infested: "border-l-st-infested",
	abandoned: "border-l-st-abandoned",
	corrupted: "border-l-st-corrupted",
	sanctified: "border-l-st-sanctified"
};
var DOT = [
	"bg-copper",
	"bg-fog",
	"bg-amber",
	"bg-st-sanctified"
];
function hoursCap(g, p) {
	let h = g.playerCount === 1 ? 7 : 6;
	if ((p.traits.includes("hour") || p.traits.includes("ur-hour") || p.traits.includes("ag-hour")) && (g.day === 1 || g.day === 4 || g.day === 7)) h += 1;
	return h;
}
function charts(p) {
	return p.evidence.C + (p.relics.includes("franklin") ? 2 : 0) + (p.companion?.id === "dutt" ? 1 : 0);
}
function afford(p, c) {
	if (!c) return true;
	if ((c.s ?? 0) > p.shillings) return false;
	if ((c.T ?? 0) > p.evidence.T) return false;
	if ((c.F ?? 0) > p.evidence.F) return false;
	if ((c.A ?? 0) > p.evidence.A) return false;
	if ((c.C ?? 0) > charts(p)) return false;
	if ((c.R ?? 0) > p.reagents) return false;
	return true;
}
function costText(c) {
	if (!c) return "";
	const bits = [];
	if (c.s) bits.push(shillings(c.s));
	if (c.T) bits.push(`${c.T} Testimony Evidence`);
	if (c.F) bits.push(`${c.F} Forensic Evidence`);
	if (c.A) bits.push(`${c.A} Arcane Evidence`);
	if (c.C) bits.push(`${c.C} Chart Evidence`);
	if (c.R) bits.push(`${c.R} Reagent${c.R === 1 ? "" : "s"}`);
	if (c.health) bits.push(`${c.health} Health`);
	if (c.sanity) bits.push(`${c.sanity} Sanity`);
	return bits.join(" · ");
}
function testLine(a) {
	if (!a.test) return a.cost ? `No test · pay ${costText(a.cost)}` : "No test";
	const diff = a.test.diff === 3 ? " · Very challenging" : a.test.diff === 2 ? " · Challenging" : "";
	const skill = a.test.skill ? ` + ${SKILL_NAME[a.test.skill]}` : "";
	const pay = a.cost ? ` · pay ${costText(a.cost)}` : "";
	return `${STAT_NAME[a.test.stat]}${skill}${diff}${pay}`;
}
function outcomeWord(o) {
	if (o === "full") return "Full Success";
	if (o === "complicated") return "Complicated Success";
	return "Failure";
}
function isVpNotice(text) {
	return text.split("\n").some((line) => /^VP \d+ → \d+$/.test(line.trim()));
}
function useNarrowPhone() {
	return (0, import_react.useSyncExternalStore)((onChange) => {
		const mq = window.matchMedia("(max-width: 480px)");
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, () => window.matchMedia("(max-width: 480px)").matches, () => false);
}
function scrollEl() {
	return document.scrollingElement || document.documentElement;
}
function VpStack({ text, onNoted }) {
	const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
	const causes = lines.filter((line) => !/^VP \d+ → \d+$/.test(line));
	const hold = 5e3 + 1e3 * Math.max(0, causes.length - 1);
	const ref = (0, import_react.useRef)(null);
	const paused = (0, import_react.useRef)(false);
	const gone = (0, import_react.useRef)(false);
	const applied = (0, import_react.useRef)(0);
	const beforeScroll = (0, import_react.useRef)(0);
	const collapseRef = (0, import_react.useRef)(() => false);
	const onNotedRef = (0, import_react.useRef)(onNoted);
	onNotedRef.current = onNoted;
	if (typeof document !== "undefined") beforeScroll.current = scrollEl().scrollTop;
	(0, import_react.useLayoutEffect)(() => {
		const root = ref.current;
		if (!root) return;
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		gone.current = false;
		root.removeAttribute("data-vp-faded");
		root.style.display = "";
		root.style.opacity = "1";
		root.style.pointerEvents = "auto";
		root.style.height = "";
		root.style.padding = "";
		root.style.margin = "";
		root.style.borderWidth = "";
		root.style.overflow = "";
		root.style.boxSizing = "";
		root.style.minHeight = "";
		let frame = 0;
		let last = performance.now();
		let elapsed = 0;
		const fade = 1200;
		let shrink = false;
		let decided = false;
		let closing = false;
		let sized = false;
		const box = {
			h: 0,
			pad: [
				0,
				0,
				0,
				0
			],
			mar: [
				0,
				0,
				0,
				0
			],
			bor: [
				0,
				0,
				0,
				0
			]
		};
		const inPhone = () => !!root.closest(".lh-vp-phone");
		const atTop = () => inPhone() && scrollEl().scrollTop <= .5;
		const anchor = (on) => {
			scrollEl().style.overflowAnchor = on ? "none" : "";
		};
		const settle = (nextHeight) => {
			const delta = nextHeight - applied.current;
			const before = beforeScroll.current;
			applied.current = nextHeight;
			if (!inPhone() || !delta || before <= 0) return;
			const sc = scrollEl();
			const desired = Math.max(0, before + delta);
			if (Math.abs(sc.scrollTop - desired) > .5) sc.scrollTop = desired;
		};
		const hide = () => {
			if (gone.current) return;
			const phone = inPhone();
			const h = phone ? root.getBoundingClientRect().height : 0;
			const before = phone ? scrollEl().scrollTop : 0;
			gone.current = true;
			root.setAttribute("data-vp-faded", "");
			root.style.opacity = "0";
			root.style.display = "none";
			root.style.pointerEvents = "none";
			applied.current = 0;
			anchor(false);
			if (!phone || before <= 0 || h <= 0) return;
			const sc = scrollEl();
			const desired = Math.max(0, before - h);
			if (Math.abs(sc.scrollTop - desired) > .5) sc.scrollTop = desired;
		};
		const lockSize = () => {
			if (sized) return;
			const cs = getComputedStyle(root);
			const num = (v) => parseFloat(v) || 0;
			box.h = root.getBoundingClientRect().height;
			box.pad = [
				cs.paddingTop,
				cs.paddingRight,
				cs.paddingBottom,
				cs.paddingLeft
			].map(num);
			box.mar = [
				cs.marginTop,
				cs.marginRight,
				cs.marginBottom,
				cs.marginLeft
			].map(num);
			box.bor = [
				cs.borderTopWidth,
				cs.borderRightWidth,
				cs.borderBottomWidth,
				cs.borderLeftWidth
			].map(num);
			root.style.overflow = "hidden";
			root.style.boxSizing = "border-box";
			root.style.minHeight = "0";
			sized = true;
			anchor(true);
		};
		const paint = (k) => {
			const px = (n) => `${n * k}px`;
			root.style.opacity = String(k);
			root.style.height = px(box.h);
			root.style.padding = `${px(box.pad[0])} ${px(box.pad[1])} ${px(box.pad[2])} ${px(box.pad[3])}`;
			root.style.margin = `${px(box.mar[0])} ${px(box.mar[1])} ${px(box.mar[2])} ${px(box.mar[3])}`;
			root.style.borderWidth = `${px(box.bor[0])} ${px(box.bor[1])} ${px(box.bor[2])} ${px(box.bor[3])}`;
		};
		const clearSize = () => {
			root.style.height = "";
			root.style.padding = "";
			root.style.margin = "";
			root.style.borderWidth = "";
			root.style.overflow = "";
			root.style.boxSizing = "";
			root.style.minHeight = "";
			sized = false;
			shrink = false;
			decided = false;
			anchor(false);
		};
		const enterFade = () => {
			if (decided) return;
			decided = true;
			shrink = atTop();
			if (shrink) lockSize();
		};
		const tick = (now) => {
			if (gone.current) return;
			if (motion.matches) {
				root.style.opacity = "1";
				root.style.pointerEvents = "auto";
				return;
			}
			if (closing || !paused.current) elapsed += Math.min(48, Math.max(0, now - last));
			last = now;
			if (!closing && elapsed <= hold) {
				root.style.opacity = "1";
				frame = requestAnimationFrame(tick);
				return;
			}
			enterFade();
			const t = Math.min(1, (elapsed - hold) / fade);
			if (shrink) paint(1 - t);
			else root.style.opacity = String(1 - t);
			if (t >= 1) {
				hide();
				if (closing) onNotedRef.current();
				return;
			}
			frame = requestAnimationFrame(tick);
		};
		const start = () => {
			cancelAnimationFrame(frame);
			if (gone.current || motion.matches) return;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		};
		const onMotion = () => {
			if (gone.current) return;
			if (motion.matches) {
				cancelAnimationFrame(frame);
				frame = 0;
				if (closing) {
					hide();
					onNotedRef.current();
					return;
				}
				clearSize();
				root.style.display = "";
				root.style.opacity = "1";
				root.style.pointerEvents = "auto";
				root.removeAttribute("data-vp-faded");
				return;
			}
			start();
		};
		const requestClose = () => {
			if (gone.current) return false;
			if (motion.matches || !atTop()) {
				hide();
				return false;
			}
			closing = true;
			paused.current = false;
			if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
			if (elapsed < hold) elapsed = hold;
			enterFade();
			last = performance.now();
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(tick);
			return true;
		};
		collapseRef.current = requestClose;
		settle(inPhone() ? root.getBoundingClientRect().height : 0);
		motion.addEventListener("change", onMotion);
		if (!motion.matches) start();
		return () => {
			cancelAnimationFrame(frame);
			motion.removeEventListener("change", onMotion);
			anchor(false);
			if (collapseRef.current === requestClose) collapseRef.current = () => false;
		};
	}, [hold, text]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: "lh-vp-stack",
		"data-vp-stack": "",
		style: { ["--lh-hold"]: `${hold}ms` },
		onMouseEnter: () => {
			paused.current = true;
		},
		onMouseLeave: () => {
			paused.current = false;
		},
		onFocus: () => {
			paused.current = true;
		},
		onBlur: () => {
			paused.current = false;
		},
		children: [lines.map((line) => /^VP \d+ → \d+$/.test(line) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lh-vp-net",
			children: readLedger(line)
		}, line) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lh-vp-cause",
			children: readLedger(line)
		}, line)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "lh-vp-noted",
			onClick: () => {
				if (!collapseRef.current()) onNoted();
			},
			children: "Noted"
		})]
	});
}
function stakesOf(g, p, a) {
	return listedStakes(g, p, a);
}
function Play({ game, go, retire, saveAndReturn, version, saveNote, onSaveTest }) {
	const [map, setMap] = (0, import_react.useState)("london");
	const [focus, setFocus] = (0, import_react.useState)(null);
	const [cab, setCab] = (0, import_react.useState)(false);
	const [assist, setAssist] = (0, import_react.useState)(false);
	const [quit, setQuit] = (0, import_react.useState)(false);
	const [manual, setManual] = (0, import_react.useState)(false);
	const [portrait, setPortrait] = (0, import_react.useState)(false);
	const narrow = useNarrowPhone();
	const [phoneSlot, setPhoneSlot] = (0, import_react.useState)(null);
	const p = game.players[game.active];
	const season = seasonCard(game.season);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
			if (e.key === "Escape") {
				e.preventDefault();
				e.stopPropagation();
				if (manual) {
					setManual(false);
					return;
				}
				if (portrait) {
					setPortrait(false);
					return;
				}
				if (quit) {
					setQuit(false);
					return;
				}
				const m = game.modal;
				if (!m) return;
				if (m.kind === "choice" || m.kind === "fork" || m.kind === "opening") {
					go(dismissChooser);
					return;
				}
				if (m.kind === "roll" && !m.view && m.ctx.type !== "encounter" && m.ctx.type !== "confront" && m.ctx.type !== "horror" && m.ctx.type !== "discovery") {
					go(dismissChooser);
					return;
				}
				if ([
					"help",
					"sheet",
					"journal",
					"case",
					"travel",
					"market",
					"rest",
					"train",
					"ritual",
					"hire",
					"holding",
					"contracts"
				].includes(m.kind)) go(closeModal);
				return;
			}
			const k = e.key.toLowerCase();
			if (k === "h") go((g) => doAction(g, "help"));
			if (k === "z") go((g) => doAction(g, "sheet"));
			if (k === "j") go((g) => doAction(g, "journal"));
			if (k === "p" || k === "w") go((g) => doAction(g, "case"));
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		go,
		game.modal,
		quit,
		manual,
		portrait
	]);
	if (!p) return null;
	const site = SITE_BY_ID[p.site];
	const prof = PROF_BY_ID[p.professionId];
	const st = game.sites[p.site];
	const alone = isolated(game, p);
	const comp = p.companion ? COMP_BY_ID[p.companion.id] : void 0;
	const areas = map === "london" ? LONDON : REGIONS;
	const personal = prof?.personal.stages[p.personalStage];
	const terrorShown = game.terror;
	const clockShown = (_id, live) => live;
	const hoursLine = game.phase === "dawn" && p.hours === 0 ? `Day ${game.day} · Act ${game.act} · The day has not started` : `Day ${game.day} · Act ${game.act} · Hours left ${p.hours} / ${hoursCap(game, p)}`;
	const dusk = game.phase === "night" || game.phase === "day" && p.hours <= 2;
	const dread = dreadBand(terrorShown);
	const fog = Math.min(1, .2 + terrorShown / 18);
	const ledger = victoryLedger(game, p.id);
	const vpToast = game.notice && isVpNotice(game.notice) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VpStack, {
		text: game.notice,
		onNoted: () => go(dismissNotice)
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-board-oak": "",
		"data-dread": dread,
		className: "lh-board relative min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: setPhoneSlot,
				className: "lh-vp-phone"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fog-veil",
				style: { opacity: fog }
			}),
			portrait && PORTRAIT[p.professionId] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4",
				onClick: () => setPortrait(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
					className: "lh-cabinet lh-cabinet-lg w-full max-w-[18rem]",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: PORTRAIT[p.professionId],
						alt: prof?.name ?? "Mourning cabinet card"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
						className: "px-3 pb-4 pt-2 text-center font-display text-sm tracking-wide text-parchment-dim",
						style: { lineHeight: 1.4 },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							p.name,
							" · ",
							prof?.name
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 min-h-11 w-full font-display text-xs tracking-[0.22em] text-parchment",
							onClick: () => setPortrait(false),
							"aria-label": "Close the mourning cabinet card",
							children: "Close"
						})]
					})]
				})
			}) : null,
			game.notice && !isVpNotice(game.notice) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-x-0 top-0 z-[70] mx-auto max-w-6xl px-3 pt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "plate border border-copper p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-line text-parchment",
						children: readLedger(game.notice)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 min-h-11 border border-line px-3 font-display text-sm text-parchment",
						onClick: () => go(dismissNotice),
						children: "Noted"
					})]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lh-play-scroll relative z-10 mx-auto grid max-w-6xl gap-4 px-3 py-4 lg:grid-cols-[minmax(0,1fr)_23rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "order-1 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-xs tracking-[0.28em] text-copper",
									children: "THE BOARD"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									"data-play-heading": "",
									className: "font-display text-2xl text-parchment",
									children: season ? season.month : `London Horror v${version}`
								}),
								season ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									"data-dateline": "",
									className: "text-sm text-parchment-dim",
									children: [
										"London · ",
										season.month,
										" · Day ",
										game.day,
										" · Act ",
										game.act
									]
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `min-h-11 px-3 font-display text-sm ${map === "london" ? "bg-copper text-ink" : "border border-line text-parchment"}`,
										onClick: () => setMap("london"),
										children: "London"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `min-h-11 px-3 font-display text-sm ${map === "world" ? "bg-copper text-ink" : "border border-line text-parchment"}`,
										onClick: () => setMap("world"),
										children: "The world"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-manual-open": "",
										className: "min-h-11 border border-line px-3 font-display text-sm text-parchment",
										onClick: () => setManual(true),
										children: "? Manual"
									})
								]
							})]
						}),
						saveNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-save-error": "",
							className: "border border-copper p-3 text-parchment",
							children: saveNote
						}) : null,
						map === "london" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [dusk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm italic text-parchment-dim",
							"data-dusk-voice": "",
							children: duskFrame(terrorShown)
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LondonMap, {
							game,
							dusk,
							focus,
							onFocus: setFocus,
							go
						})] }) : areas.map((area) => {
							const sites = SITES.filter((s) => s.area === area && (!s.hidden || game.hidden[s.id]));
							if (!sites.length) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "plate p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-2 flex items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-sm tracking-[0.16em] text-copper",
										children: AREA_NAME[area]?.toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-parchment-dim capitalize",
										children: game.moods[area] ?? "tense"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: sites.map((s) => {
										const rt = game.sites[s.id];
										const here = game.players.filter((pl) => pl.alive && pl.site === s.id && !pl.atSea);
										const man = rt?.manifestation ? MANIFESTS.find((m) => m.id === rt.manifestation?.id) : void 0;
										const foe = game.antagonists.find((a) => a.gone === 0 && a.site === s.id);
										const crisis = game.pressures.filter((pr) => pr.site === s.id || pr.id === "P1" && pr.area === s.area);
										const mine = p.site === s.id && !p.atSea;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `pin px-3 py-2 ${BORDER[rt?.state ?? "normal"]} ${mine ? "pin-here" : ""}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-display text-base leading-tight text-parchment",
														children: s.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs uppercase tracking-wider text-parchment-dim",
														children: STATE_LABEL[rt?.state ?? "normal"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm text-parchment-dim",
													children: [
														TYPE_LABEL[s.type],
														s.hidden ? " · hidden, found" : "",
														rt?.ward ? " · warded" : ""
													]
												}),
												man ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "lh-pressure text-sm",
													children: man.name
												}) : null,
												foe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-bruise",
													children: ANTAGONISTS.find((a) => a.id === foe.id)?.name
												}) : null,
												crisis.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm text-amber",
													children: [
														PRESSURES.find((x) => x.id === c.id)?.name,
														" · ",
														c.deadline,
														" night",
														c.deadline === 1 ? "" : "s"
													]
												}, c.uid)),
												here.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 flex flex-wrap gap-2 text-sm",
													children: here.map((pl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `inline-block h-2 w-2 ${DOT[game.players.indexOf(pl)] ?? "bg-copper"}` }), pl.name]
													}, pl.id))
												}) : null
											]
										}, s.id);
									})
								})]
							}, area);
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "order-2 flex min-h-0 flex-col gap-3 lg:sticky lg:top-3 lg:max-h-[calc(100vh-1.5rem)] lg:overflow-hidden",
					children: [narrow && phoneSlot ? (0, import_react_dom.createPortal)(vpToast, phoneSlot) : vpToast, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-sidebar-scroll min-h-0 space-y-3 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "desk p-3 text-parchment",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-xs tracking-[0.22em] text-copper",
										children: "INVESTIGATOR"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2",
										children: [PORTRAIT[p.professionId] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "lh-cabinet h-14 w-11 shrink-0 overflow-hidden p-0",
											onClick: () => setPortrait(true),
											"aria-label": "Open the mourning cabinet card",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: PORTRAIT[p.professionId],
												alt: "",
												className: "h-full w-full object-cover"
											})
										}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-xl leading-tight",
												children: p.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-parchment-dim",
												children: prof?.name
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid grid-cols-3 gap-2 border border-copper/40 p-2 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
												k: "Health",
												v: `${p.health}/${p.maxHealth}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
												k: "Sanity",
												v: `${p.sanity}/${p.maxSanity}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
												k: "Terror",
												v: String(terrorShown),
												high: dread === "high"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 flex gap-0.5",
										"aria-label": "Terror track, notches at 8 and 12",
										children: Array.from({ length: 15 }, (_, i) => {
											const n = i + 1;
											const notch = n === 8 || n === 12;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex min-w-0 flex-1 flex-col items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `mb-0.5 font-display text-[9px] leading-none ${notch ? "text-copper" : "text-transparent"}`,
													children: notch ? n : "·"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"data-terror-notch": notch ? String(n) : void 0,
													className: `w-full ${notch ? "h-3 outline outline-1 outline-copper" : "h-2"} ${i < terrorShown ? "bg-oxblood" : "bg-line"}`
												})]
											}, i);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-[1.05rem] leading-snug",
										children: [p.atSea ? "At sea" : site?.name ?? "Nowhere", site ? ` · ${AREA_NAME[site.area]}` : ""]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: hoursLine }),
									game.phase === "day" && game.flags.includes("lamplit") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										"data-lamplight": "",
										className: "text-sm italic text-parchment-dim",
										children: "The lamplighters pass along the cobbles — London is After Dark."
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										"data-world": "",
										children: worldLine(game)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 break-words border border-copper/40 p-2",
										"data-weather-card": "",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											"data-weather": "",
											children: [
												weatherName(game.weather.id),
												" · ",
												game.weather.daysLeft,
												" day",
												game.weather.daysLeft === 1 ? "" : "s",
												" left"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											"data-weather-rule": "",
											children: weatherRule(game.weather.id)
										})]
									}),
									season ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 break-words border border-copper/40 p-2",
										"data-season-card": "",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-season-name": "",
												children: season.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-season-state": "",
												"data-season-state-rule": "",
												className: "break-words",
												children: season.stateRule
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-season-month": "",
												children: season.month
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-season-rule": "",
												children: season.rule
											})
										]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-parchment-dim",
										children: [
											STATE_LABEL[st?.state ?? "normal"],
											" · ",
											(game.moods[site?.area ?? ""] ?? "tense").replaceAll("_", " "),
											alone ? " · Alone" : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: comp ? `${comp.name} · Bond ${p.companion?.bond} · ${p.companion?.emotion}` : site && moonMark(site, st?.state) && !crowdNow(site, st?.state, p.hours) ? EMPTY_STREET : alone ? "Assisted by no one." : "The street is crowded enough." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 border-t border-line pt-2",
										"data-vp-ledger": "",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-display text-xs tracking-[0.18em] text-copper",
												children: ["VICTORY · ", ledger.total]
											}),
											ledger.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-parchment-dim",
												children: "No points scored yet."
											}) : null,
											ledger.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-parchment-dim",
												children: row.label.startsWith("Infamy costs") || /^Unpaid loan −/.test(row.label) ? row.label : `${row.label} ${row.vp > 0 ? `+${row.vp}` : row.vp}`
											}, row.label))
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-parchment-dim",
										children: [
											shillings(p.shillings),
											p.banked ? ` · vault ${shillings(p.banked)}` : "",
											" · ",
											p.reagents,
											" Reagent",
											p.reagents === 1 ? "" : "s",
											" · XP ",
											p.xp,
											" · deeds ",
											p.vp,
											p.taint ? ` · taint ${p.taint}` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-parchment-dim",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: `Evidence · Testimony ${p.evidence.T} · Forensic ${p.evidence.F} · Arcane ${p.evidence.A} · Chart ${p.evidence.C}` })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 border-t border-line pt-2 text-parchment-dim",
										children: personal ? `Personal · ${personal.title}` : "Personal thread finished."
									}),
									game.imperatives.map((imp) => {
										const def = IMP_BY_ID[imp.id];
										const stage = def?.stages[imp.stage];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-parchment-dim",
											children: [
												def?.name,
												" · ",
												stage?.title ?? "Resolved",
												" · clock ",
												clockShown(imp.id, imp.clock),
												"/6"
											]
										}, imp.id);
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "plate space-y-2 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-xs tracking-[0.22em] text-copper",
											children: "THE HOUR"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-parchment-dim",
											children: p.passed ? "Passed" : game.phase
										})]
									}),
									game.phase === "day" && !game.modal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-2",
										children: actions(game).map((a) => {
											const primary = a.id === "market" && a.enabled;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: !a.enabled,
												onClick: () => go((g) => doAction(g, a.id)),
												className: `min-h-11 px-3 py-2 text-left disabled:opacity-35 ${primary ? "bg-copper" : "border border-line bg-panel-2"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `font-display ${primary ? "text-ink" : "text-parchment"}`,
													children: a.enabled ? a.label : `${a.label} (${a.detail.replace(/\.$/, "")})`
												}), a.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `mt-0.5 block text-sm leading-snug ${primary ? "text-ink/80" : "text-parchment-dim"}`,
													children: a.detail
												}) : null]
											}, a.id);
										})
									}) : null,
									game.phase === "dawn" && !game.modal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										onClick: () => go(dismissDawn),
										children: "Take up the day"
									}) : null,
									game.phase === "night" && !game.modal ? game.flags.includes("telegram-ready") && !game.nightQ.some((c) => c.t === "choice") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										onClick: () => go(readAndRise),
										children: "Read & Rise"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										onClick: () => go(advanceNight),
										children: "Continue the night"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
												onClick: () => go((g) => doAction(g, "sheet")),
												children: "Sheet"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
												onClick: () => go((g) => doAction(g, "journal")),
												children: "Journal"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
												onClick: () => go((g) => doAction(g, "case")),
												children: "Case"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
												onClick: () => go((g) => doAction(g, "help")),
												children: "Help"
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "plate p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-xs tracking-[0.22em] text-copper",
										children: "AT THE TABLE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-2 space-y-1",
										children: game.players.map((pl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: `flex items-baseline justify-between gap-2 text-sm ${pl.id === p.id ? "text-parchment" : "text-parchment-dim"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `inline-block h-2 w-2 ${DOT[i]}` }),
													pl.name,
													!pl.alive ? " · lost" : pl.passed ? " · passed" : ""
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Health ",
												pl.health,
												" · Sanity ",
												pl.sanity,
												" · ",
												pl.atSea ? "at sea" : SITE_BY_ID[pl.site]?.name
											] })]
										}, pl.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mt-3 min-h-11 w-full border border-line px-3 text-left font-display text-sm text-parchment",
										onClick: saveAndReturn,
										children: "Save and return to Title"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mt-2 min-h-11 text-sm text-parchment-dim underline-offset-2 hover:underline",
										onClick: () => setQuit(true),
										children: "Abandon this investigation"
									})
								]
							}),
							game.log[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "plate p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-xs tracking-[0.22em] text-copper",
									children: "WHAT THE CITY KEEPS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 max-h-64 space-y-1 overflow-y-auto",
									children: game.log.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "text-sm leading-snug text-parchment-dim",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-copper",
												children: ["D", l.day]
											}),
											" ",
											readLedger(l.text)
										]
									}, `${l.day}-${i}`))
								})]
							}) : null
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modals, {
				game,
				go,
				cab,
				setCab,
				assist,
				setAssist
			}),
			quit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
				title: "Leave the table?",
				onClose: () => setQuit(false),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The save stays on this device until you start a new investigation, or until you wipe it here." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: saveAndReturn,
							children: "Save and return to Title"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: retire,
							children: "Wipe the save and return"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
							onClick: () => setQuit(false),
							children: "Stay"
						})
					]
				})]
			}) : null,
			manual ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatDebug, {
				live: !game.result,
				game,
				go,
				onSaveTest
			}),
			manual ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lh-manual-overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Instructions, {
					version,
					closeHint: "Back to the board",
					onClose: () => setManual(false)
				})
			}) : null
		]
	});
}
function TelegramBody({ lines }) {
	const groups = [];
	for (const line of lines) {
		const last = groups[groups.length - 1];
		if (last && last.heading === line.heading) last.texts.push(line.text);
		else groups.push({
			heading: line.heading,
			texts: [line.text]
		});
	}
	if (!groups.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The night has not written anything yet." });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: groups.map((group, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-sm text-copper",
			children: group.heading
		}), group.texts.map((text, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "break-words",
			children: readLedger(text)
		}, j))] }, `${group.heading}-${i}`))
	});
}
function Stat({ k, v, high }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-terror-box": high ? "high" : void 0,
		className: high ? "lh-terror-high" : void 0,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-[0.65rem] tracking-[0.16em] text-copper",
			children: k.toUpperCase()
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-lg",
			children: v
		})]
	});
}
function ritualBlock(game, p, kind) {
	const q = ritualQuote(game, kind);
	const st = game.sites[p.site]?.state ?? "normal";
	const sacred = SITE_BY_ID[p.site]?.type === "sacred" && st !== "corrupted";
	const discountName = p.professionId === "vicar" ? "Vicar" : PROF_BY_ID[p.professionId]?.passives.find((x) => x.id === "ritual_reagent")?.name ?? "";
	const name = kind === "ward" ? "Ward" : kind === "cleanse" ? "Cleanse" : "Great Cleansing";
	const reagent = `${q.reagent} Reagent${q.reagent === 1 ? "" : "s"}`;
	const hours = `${q.hours} hour${q.hours === 1 ? "" : "s"}`;
	const whyBits = [sacred && kind !== "great" ? "Sacred" : "", kind !== "great" ? discountName : ""].filter(Boolean);
	const whyBit = whyBits.length ? `, ${whyBits.join(", ")}` : "";
	const ready = kind === "great" ? `${name} (3 Reagents + 1 Arcane${sacred ? ", Sacred" : ""}, 3 hours)` : `${name} (${reagent}${whyBit}, ${hours})`;
	const risk = kind === "ward" ? "" : extendedRisk(game, q.hours).trim();
	const labeled = risk ? `${ready} · ${risk}` : ready;
	const shut = (why) => ({
		label: `${name} (${why})`,
		enabled: false
	});
	if (p.atSea) return shut("cannot be worked at sea");
	if (kind === "great" && st !== "infested" && st !== "corrupted") return shut(sacred ? "needs an infested or corrupted site, Sacred" : "needs an infested or corrupted site");
	if (kind === "cleanse" && (st === "normal" || st === "sanctified")) return shut("nothing here needs cleansing");
	if (kind === "cleanse" && game.flags.includes(`cleansed:${p.site}:${game.day}`)) return shut("already cleansed today");
	if (st === "abandoned") return shut("an abandoned site will not hold a rite");
	if (kind === "great" && (p.reagents < q.reagent || p.evidence.A < 1)) return shut(sacred ? "needs 3 Reagents + 1 Arcane, Sacred" : "needs 3 Reagents + 1 Arcane");
	if (p.reagents < q.reagent) return shut(`needs ${q.reagent} Reagent${q.reagent === 1 ? "" : "s"}${whyBit}`);
	if (p.hours < q.hours) return shut(`needs ${q.hours} hour${q.hours === 1 ? "" : "s"}`);
	return {
		label: labeled,
		enabled: true
	};
}
function Btn({ children, onClick, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled,
		onClick,
		className: "min-h-11 bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink disabled:opacity-40",
		children
	});
}
function Ghost({ children, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: "min-h-11 border border-line px-3 py-2 font-display text-sm text-parchment",
		children
	});
}
function Shell({ title, onClose, children, footer }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-lamp/80 p-3 sm:items-center",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "plate lamp-glow flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden p-4 text-parchment",
			onClick: (e) => e.stopPropagation(),
			onWheel: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl text-copper",
						children: title
					}), onClose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-2 text-parchment-dim",
						onClick: onClose,
						children: "Close"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain text-[1.05rem] leading-snug",
					children
				}),
				footer
			]
		})
	});
}
function Modals({ game, go, cab, setCab, assist, setAssist }) {
	const m = game.modal;
	const p = game.players[game.active];
	const season = seasonCard(game.season);
	const [showRoll, setShowRoll] = (0, import_react.useState)(false);
	const rollKey = m?.kind === "roll" ? `${m.title}\0${m.cardId ?? ""}\0${m.ctx.type}` : "";
	(0, import_react.useEffect)(() => {
		setShowRoll(false);
	}, [rollKey]);
	if (!m || !p) return null;
	const prof = PROF_BY_ID[p.professionId];
	if (m.kind === "roll") {
		const view = m.view;
		const approaches = rollApproaches(game);
		const locked = m.ctx.type === "encounter" || m.ctx.type === "confront" || m.ctx.type === "horror";
		const rollClose = m.ctx.type === "encounter" || m.ctx.type === "discovery" ? () => go(parkEncounter) : !view && !locked ? () => go(dismissChooser) : void 0;
		const slipAway = !view && m.ctx.type === "encounter" && canDecline(game);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: m.title,
			onClose: rollClose,
			footer: slipAway ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
					onClick: () => go(decline),
					children: "Slip away (Stealth 4+, once per day)"
				})
			}) : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "italic text-parchment-dim",
					children: m.flavor
				}),
				m.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xs tracking-[0.2em] uppercase text-copper",
					children: m.category
				}) : null,
				!view ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					p.companion && (p.companion.bond ?? 0) >= 3 && !p.used.reroll ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: assist,
								onChange: (e) => setAssist(e.target.checked)
							}),
							"Ask ",
							COMP_BY_ID[p.companion.id]?.name ?? "your companion",
							" for advantage"
						]
					}) : null,
					approaches.some((a) => a.test) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 text-left font-display text-sm text-copper",
						onClick: () => setShowRoll((v) => !v),
						children: showRoll ? "Hide the roll" : "Show the roll"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2",
						children: approaches.map((a) => {
							const preview = previewRoll(game, a.id, assist);
							const phen = phenomenonCopy(game, a.id);
							const face = holdMindOption(m.cardId, a);
							const blocked = !!a.blocked || !afford(p, a.cost);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-choice": a.id,
								disabled: blocked,
								onClick: () => go((g) => cast(g, a.id, assist)),
								className: "min-h-11 w-full border border-line bg-panel-2 px-3 py-2 text-left disabled:pointer-events-none disabled:opacity-40",
								children: [
									face ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display",
										style: { fontVariant: "small-caps" },
										children: face.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-sm italic leading-snug text-parchment-dim",
										children: face.line
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display",
										children: a.label
									}),
									a.blocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-sm text-parchment-dim",
										children: a.blocked
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block break-words text-sm leading-snug text-parchment",
										children: phen ? phen.odds : preview.odds
									}),
									phen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block break-words text-sm leading-snug text-parchment",
										children: phen.stake
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block break-words text-sm leading-snug text-parchment",
										children: stakesOf(game, p, a)
									}),
									showRoll && preview.tested ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 space-y-1 border-t border-line pt-2 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-parchment-dim",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: testLine(a) })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-xs tracking-[0.16em] text-copper",
												children: "For you"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "text-parchment-dim",
												children: preview.forYou.length ? preview.forYou.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nothing adds." })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-xs tracking-[0.16em] text-copper",
												children: "Against you"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "text-parchment-dim",
												children: preview.against.length ? preview.against.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nothing is against you." })
											})
										]
									}) : null
								]
							}, a.id);
						})
					})
				] }) : !view.settled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-3xl leading-none text-parchment",
						children: view.formula?.startsWith("No roll") ? "No test" : outcomeWord(view.outcome)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "break-words text-sm leading-snug text-parchment-dim",
						children: view.formula
					}),
					view.formula?.startsWith("No roll") ? null : view.dice.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-parchment-dim",
						children: [
							view.kept === "higher" ? "Disadvantage" : "Advantage",
							". Faces ",
							view.dice.join(" and "),
							". The ",
							view.kept === "higher" ? "higher" : "lower",
							" face counted: ",
							view.die,
							"."
						]
					}) : view.dice.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-parchment-dim",
						children: [
							"d12 → ",
							view.dice[0],
							"."
						]
					}) : null,
					view.formula?.startsWith("No roll") ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "For you"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "text-sm text-parchment-dim",
							children: view.scoreLines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.16em] text-copper",
							children: "Against you"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "text-sm text-parchment-dim",
							children: (view.againstLines ?? view.perilLines).length ? (view.againstLines ?? view.perilLines).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nothing is against you." })
						})
					] }),
					view.glitch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-bruise",
						children: view.glitch
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => {
								setAssist(false);
								go(accept);
							},
							children: "Accept the result"
						}), view.outcome === "failure" && rerollReady(game) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
							onClick: () => go(reroll),
							children: "Reroll, once"
						}) : null]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[1.15rem] leading-snug text-parchment",
						children: view.prose
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm text-parchment-dim",
						children: view.notes.length ? view.notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: readLedger(n) }, n)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No change on the ledger." })
					}),
					view.formula === "No roll. Costs 1 Sanity. No reward." ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "break-words text-sm leading-snug text-parchment",
						children: view.formula
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xs tracking-[0.16em] uppercase text-copper",
						children: view.formula?.startsWith("No roll") ? "No test" : outcomeWord(view.outcome)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => go(carryOn),
						children: "The city keeps it"
					})
				] })
			]
		});
	}
	if (m.kind === "travel") {
		const list = plans(game, cab);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "Travel",
			onClose: () => go(closeModal),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex min-h-11 items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: cab,
							onChange: (e) => setCab(e.target.checked)
						}),
						"Hire a hansom for walks (1 hour, ",
						shillings(1),
						")"
					]
				}),
				list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No route you can pay for with the hours you have left." }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid max-h-[50vh] gap-2 overflow-y-auto overscroll-contain pr-1",
					onWheel: (e) => e.stopPropagation(),
					children: list.map((pl) => {
						const s = SITE_BY_ID[pl.site];
						const label = travelLabel(pl.hours, pl.legs, game.weather.id, p.traits, cab, game.season);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "min-h-11 border border-line px-3 py-2 text-left",
							onClick: () => go((g) => confirmTravel(g, pl.site, cab, true, !!pl.overnight)),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display",
								children: s?.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-0.5 block text-sm text-parchment-dim",
								children: [
									label,
									pl.overnight ? " · overnight" : "",
									pl.fare ? ` · ${shillings(pl.fare)}` : ""
								]
							})]
						}, pl.site + (pl.overnight ? "-n" : ""));
					})
				})
			]
		});
	}
	if (m.kind === "rest") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "Rest",
		onClose: () => go(closeModal),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Two hours. The body or the mind, not both." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => go((g) => rest(g, "health")),
				children: "Mend the body"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => go((g) => rest(g, "sanity")),
				children: "Quiet the mind"
			})]
		})]
	});
	if (m.kind === "market") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "The market",
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2",
				children: game.rows.market.map((id, i) => {
					const item = itemDef(id);
					const price = itemPrice(game, id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "min-h-11 bg-copper px-3 py-2 text-left text-ink",
						onClick: () => go((g) => buy(g, i)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-display",
							children: [
								item?.name ?? id,
								" (",
								shillings(price),
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block text-sm leading-snug text-ink/80",
							children: item?.text
						})]
					}, `${id}-${i}`);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
					onClick: () => go(buyReagent),
					children: `Buy a reagent · ${shillings(reagentCost(game))}`
				})
			}),
			p.items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Sell from your pockets"
			}) : null,
			p.items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "min-h-11 w-full border border-line px-3 text-left",
				onClick: () => go((g) => sellItem(g, i)),
				children: [
					"Sell ",
					itemDef(it.id)?.name ?? it.id,
					" for half"
				]
			}, `${it.id}-${i}`))
		]
	});
	if (m.kind === "train") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "Train",
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"XP ",
				p.xp,
				". A skill costs its new level. A primary costs 5 XP and ",
				shillings(2),
				", once an Act."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2",
				children: Object.entries(SKILL_NAME).map(([id, name]) => {
					const cur = p.skills[id] ?? 0;
					const offer = trainOffer(p.professionId, p.traits, id, cur, p.site);
					const note = offer.barred ? "Quick Study: not for skills you started at 3+" : "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: p.xp < offer.cost || cur >= 10,
						title: note || void 0,
						className: "min-h-11 border border-line px-3 text-left disabled:opacity-35",
						onClick: () => go((g) => train(g, "skill", id)),
						children: offer.barred ? `${name} ${cur} → ${cur + 1} · ${offer.cost} XP · Quick Study: not for skills you started at 3+` : `${name} ${cur} → ${cur + 1} · ${offer.cost} XP${offer.named ? " · Quick Study" : ""}${offer.bethlem ? " · Bethlem" : ""}`
					}, id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2",
				children: Object.keys(STAT_NAME).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: p.used.primary || p.xp < 5 || p.shillings < 2 || p.stats[id] >= 10,
					className: "min-h-11 border border-line px-3 text-left disabled:opacity-35",
					onClick: () => go((g) => train(g, "primary", id)),
					children: p.used.primary ? `Train ${id} (once per day, done)` : `${id} ${p.stats[id]} · 5 XP and ${shillings(2)}`
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => go(finishTrain),
				children: "Done"
			})
		]
	});
	if (m.kind === "ritual") {
		const wardWhy = ritualBlock(game, p, "ward");
		const cleanseWhy = ritualBlock(game, p, "cleanse");
		const greatWhy = ritualBlock(game, p, "great");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "Ritual",
			onClose: () => go(closeModal),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Reagents ",
				p.reagents,
				". The price is on the button before anything is spent."
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: !wardWhy.enabled,
						onClick: () => go((g) => performRitual(g, "ward")),
						children: wardWhy.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: !cleanseWhy.enabled,
						onClick: () => go((g) => performRitual(g, "cleanse")),
						children: cleanseWhy.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: !greatWhy.enabled,
						onClick: () => go((g) => performRitual(g, "great")),
						children: greatWhy.label
					})
				]
			})]
		});
	}
	if (m.kind === "hire") {
		const row = game.rows.companions;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "Hire",
			onClose: () => go(closeModal),
			children: [row.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No one is waiting." }) : null, row.map((id) => {
				const c = COMP_BY_ID[id];
				if (!c) return null;
				const here = SITE_BY_ID[p.site];
				const placeOk = !!here && (c.home === p.site || isLondon(here.area) && (here.type === "society" || here.type === "rookery" || here.type === "port"));
				const why = p.companion ? "already have a companion" : p.hours < 1 ? "needs 1 hour" : p.shillings < c.hire ? `needs ${shillings(c.hire)}` : !placeOk ? "not at their home or a society, rookery, or port" : "";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: !!why,
					className: "min-h-11 w-full border border-line px-3 py-2 text-left disabled:opacity-40",
					onClick: () => go((g) => hire(g, id)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display",
						children: why ? `${c.name} (${why})` : `${c.name} · ${shillings(c.hire)} · 1 hour`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-0.5 block text-sm text-parchment-dim",
						children: [
							c.role,
							" · ",
							c.text
						]
					})]
				}, id);
			})]
		});
	}
	if (m.kind === "holding") {
		const options = HOLDINGS.filter((h) => h.site === p.site || h.site === "*" && !isLondon(SITE_BY_ID[p.site]?.area ?? ""));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "A holding",
			onClose: () => go(closeModal),
			children: [options.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nothing here can be bought to keep." }) : null, options.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "min-h-11 w-full border border-line px-3 py-2 text-left",
				onClick: () => go((g) => buyHolding(g, h.id)),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display",
					children: h.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mt-0.5 block text-sm text-parchment-dim",
					children: [
						shillings(h.cost),
						" · income ",
						shillings(h.income),
						" · ",
						h.text
					]
				})]
			}, h.id))]
		});
	}
	if (m.kind === "contracts") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "Contracts",
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "In hand"
			}),
			p.commissions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-parchment-dim",
				children: "None."
			}) : null,
			p.commissions.map((id) => {
				const c = COMMISSION_BY_ID[id];
				const ready = commissionReady(game, p, id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line p-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display",
							children: c?.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-parchment-dim",
							children: c?.text
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-parchment-dim",
							children: [
								"Deliver at ",
								c?.deliver.map((s) => SITE_BY_ID[s]?.name).join(" or "),
								". ",
								c?.vp,
								" VP."
							]
						}),
						ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => go((g) => deliver(g, id)),
							children: "Deliver"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-parchment-dim",
							children: "Not ready here."
						})
					]
				}, id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "On offer"
			}),
			game.rows.commissions.map((id, i) => {
				const c = COMMISSION_BY_ID[id];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "min-h-11 w-full border border-line px-3 py-2 text-left",
					onClick: () => go((g) => takeContract(g, i)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display",
						children: c?.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-0.5 block text-sm text-parchment-dim",
						children: [
							c?.patron,
							". ",
							c?.text
						]
					})]
				}, `${id}-${i}`);
			})
		]
	});
	if (m.kind === "opening") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "An opening commission",
		onClose: () => go(dismissChooser),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Keep one, or keep none. The city will offer more." }),
			m.options.map((id) => {
				const c = COMMISSION_BY_ID[id];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "min-h-11 w-full border border-line px-3 py-2 text-left",
					onClick: () => go((g) => keepCommission(g, id)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display",
						children: c?.name ?? id
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-0.5 block text-sm text-parchment-dim",
						children: [
							c?.patron,
							". ",
							c?.text,
							" · ",
							c?.vp,
							" VP"
						]
					})]
				}, id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
				onClick: () => go((g) => keepCommission(g, null)),
				children: "Keep neither"
			})
		]
	});
	if (m.kind === "dawn") {
		const body = m.lines.filter((l) => l !== "The Morning Chronicle.");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "The Morning Chronicle",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					"data-dateline": "",
					className: "font-display text-xs tracking-[0.22em] text-copper",
					children: [
						"London",
						season ? ` · ${season.month}` : "",
						" · Day ",
						game.day,
						" · Act ",
						game.act
					]
				}),
				body.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: l }, l)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => go(dismissDawn),
					children: "The day begins"
				})
			]
		});
	}
	if (m.kind === "night") {
		const lines = nightTelegram(game);
		const ready = game.flags.includes("telegram-ready") && !game.nightQ.some((c) => c.t === "choice");
		const paused = game.nightQ.some((c) => c.t === "choice");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "Night Telegram",
			footer: ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-3 min-h-11 w-full bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink",
				onClick: () => go(readAndRise),
				children: "Read & Rise"
			}) : paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-3 min-h-11 w-full bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink",
				onClick: () => go(advanceNight),
				children: "Choose where the breach spreads"
			}) : null,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"data-dusk-voice": "",
				children: duskFrame(game.terror)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TelegramBody, { lines })]
		});
	}
	if (m.kind === "choice") {
		const lines = nightTelegram(game);
		const breachHeaded = lines.some((line) => line.heading === "Breaches");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: "Night Telegram",
			onClose: () => go(dismissChooser),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TelegramBody, { lines }),
				breachHeaded ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-sm text-copper",
					children: "Breaches"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: readLedger(m.text) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2",
					children: m.sites.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "min-h-11 border border-line px-3 text-left",
						onClick: () => go((g) => chooseSpread(g, id)),
						children: [
							SITE_BY_ID[id]?.name ?? id,
							game.sites[id]?.state ? ` · ${STATE_LABEL[game.sites[id].state]}` : "",
							m.marks?.[id] ? ` · ${m.marks[id]}` : ""
						]
					}, id))
				})
			]
		});
	}
	if (m.kind === "fork") {
		const lodging = m.title === "Safe lodging" || m.options.some((o) => o.id === "lodge-health" || o.id === "lodge-sanity");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
			title: m.title,
			onClose: lodging ? void 0 : () => go(dismissChooser),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: readLedger(m.text) }), m.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "min-h-11 w-full border border-line px-3 py-2 text-left",
				onClick: () => go((g) => fork(g, o.id)),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display",
					children: readLedger(o.label)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block text-sm text-parchment-dim",
					children: readLedger(o.detail)
				})]
			}, o.id))]
		});
	}
	if (m.kind === "final") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "The final stand",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [p.health <= 0 ? "The body is finished." : "The mind has left.", " One act remains, and it will succeed. Then the lamp passes."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => go((g) => finalStand(g, "truth")),
					children: "Speak a truth (+2 deeds, then the stand costs 5)"
				}),
				game.sites[p.site]?.manifestation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => go((g) => finalStand(g, "horror")),
					children: "Banish the horror here"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => go((g) => finalStand(g, "thread")),
					children: "Spend it on the turning of your thread"
				})
			]
		})]
	});
	if (m.kind === "heir") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "A successor",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Choose who picks up the coat. They will not be the same person." }), m.options.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "min-h-11 w-full border border-line px-3 py-2 text-left",
			onClick: () => go((g) => chooseHeir(g, id)),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-display",
				children: PROF_BY_ID[id]?.name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 block text-sm text-parchment-dim",
				children: PROF_BY_ID[id]?.blurb
			})]
		}, id))]
	});
	if (m.kind === "sheet") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: p.name,
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-parchment-dim",
				children: prof?.blurb
			}),
			p.pastId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-copper",
						children: [BACKSTORIES.find((b) => b.id === p.pastId)?.name, "."]
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: (() => {
						const b = BACKSTORIES.find((x) => x.id === p.pastId);
						return b ? `${pastEffect(b)}.` : "";
					})() })
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2 text-sm",
				children: Object.keys(STAT_NAME).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-copper",
						children: k
					}),
					" ",
					p.stats[k]
				] }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Standing"
			}),
			Object.keys(AREA_NAME).some((area) => (game.standing[area]?.[p.id] ?? 0) !== 0 || (game.infamy[area]?.[p.id] ?? 0) !== 0) ? Object.keys(AREA_NAME).map((area) => {
				const n = game.standing[area]?.[p.id] ?? 0;
				const inf = game.infamy[area]?.[p.id] ?? 0;
				if (!n && !inf) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						AREA_NAME[area],
						" ",
						n,
						inf ? ` · infamy ${inf}` : ""
					]
				}, area);
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-parchment-dim",
				children: "No standing yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 gap-1 text-sm",
				children: Object.entries(p.skills).map(([id, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					SKILL_NAME[id],
					" ",
					n,
					(n ?? 0) >= 6 ? " · proficient · Mastery" : (n ?? 0) >= 4 ? " · proficient" : ""
				] }, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Passives"
			}),
			prof?.passives.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					x.name,
					". ",
					x.text
				]
			}, x.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-copper",
						children: [prof?.rite.name, "."]
					}),
					" ",
					prof?.rite.text,
					p.used.rite ? " Used this Act." : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Traits"
			}),
			p.traits.map((id) => {
				const t = TRAITS.find((x) => x.id === id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						t?.name,
						". ",
						t?.text
					]
				}, id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "The sealed letter"
			}),
			p.revealed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: prof?.strength.text
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: prof?.weakness.text
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-parchment-dim",
				children: "Face down. The weakness is already at work."
			}), game.phase === "day" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
				onClick: () => go(reveal),
				children: "Look, and lose 1 Sanity"
			}) : null] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Pockets"
			}),
			p.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-parchment-dim",
				children: "Empty."
			}) : null,
			p.items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					itemDef(it.id)?.name,
					" · ",
					it.uses,
					" uses. ",
					itemDef(it.id)?.text
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 shrink-0 px-2 text-copper",
					onClick: () => go((g) => useItem(g, i)),
					children: "Use"
				})]
			}, `${it.id}-${i}`)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Relics and holdings"
			}),
			p.relics.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					relicDef(id)?.name,
					". ",
					relicDef(id)?.text
				]
			}, id)),
			p.holdings.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: HOLDINGS.find((h) => h.id === id)?.name
			}, id)),
			p.companion ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-sm text-copper",
					children: "Companion"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						COMP_BY_ID[p.companion.id]?.name,
						" · Bond ",
						p.companion.bond,
						" · ",
						p.companion.emotion,
						". ",
						COMP_BY_ID[p.companion.id]?.text
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, {
					onClick: () => go(dismissCompanion),
					children: "Send them off"
				})
			] }) : null
		]
	});
	if (m.kind === "journal") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "Journal",
		onClose: () => go(closeModal),
		children: [p.journal.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The first page is still blank." }) : null, p.journal.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "break-words",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-copper",
					children: [
						"Day ",
						e.day,
						"."
					]
				}),
				" ",
				readLedger(e.text)
			]
		}, `${e.day}-${i}`))]
	});
	if (m.kind === "case") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "The case",
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-parchment-dim",
				children: "Pass the device if this is not your hour. Personal threads stay private."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-copper",
				children: "THE WORLD"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"data-world-case": "",
				children: worldLine(game)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-copper",
				children: prof?.personal.title ?? "Personal"
			}),
			prof?.personal.stages.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: i < p.personalStage ? "text-parchment" : i === p.personalStage ? "" : "text-parchment-dim",
				children: [
					i < p.personalStage ? "Done" : i === p.personalStage ? "Now" : "Sealed",
					" · ",
					i <= p.personalStage ? s.title : "—",
					i === p.personalStage ? ` — ${s.prose}` : ""
				]
			}, s.title)),
			game.imperatives.map((imp) => {
				const def = IMP_BY_ID[imp.id];
				const stage = def?.stages[imp.stage];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-copper",
						children: def?.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-parchment-dim",
						children: def?.epithet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: stage ? `${stage.title}. ${stage.prose}` : "Resolved." }),
					stage?.parts?.map((part) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							imp.parts.includes(part.id) ? "Done" : "Open",
							" · ",
							part.label,
							". ",
							part.prose
						]
					}, part.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-parchment-dim",
						children: [
							"Clock ",
							imp.clock,
							"/6 · your seals ",
							imp.seals[p.id] ?? 0
						]
					})
				] }, imp.id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-copper",
				children: "Pressures"
			}),
			game.pressures.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "The city is, for the moment, quiet."
			}) : null,
			game.pressures.map((pr) => {
				const def = PRESSURES.find((x) => x.id === pr.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm break-words",
					children: [
						def?.name,
						" at ",
						SITE_BY_ID[pr.site]?.name,
						". ",
						pr.deadline,
						" night",
						pr.deadline === 1 ? "" : "s",
						". ",
						def?.text
					]
				}), pr.id === "P8" && p.evidence.A === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm break-words",
					"data-arcane-hint": "",
					children: "Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane for 1 Sanity."
				}) : null] }, pr.uid);
			})
		]
	});
	if (m.kind === "help") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "How the hour works",
		onClose: () => go(closeModal),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You have a handful of hours. Each action spends some. The first investigator to pass takes the lamp tomorrow, and a shilling. When the hours are gone, one button passes the day. Mastery unlocks at Skill 6. Charm bonuses do not stack: only the highest flat Charm bonus counts, and Show the roll says so." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Landing at the end of a journey draws the street's attention. A test you roll is a d12 plus Peril, against your stat and skill. Beat the total for a Full Success. Match it, or fall short by one, and the success is Complicated. A natural 1 is never a clean failure. A natural 12 always is. On disadvantage the higher face is the one that counts. On advantage, the lower." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Each night the city rolls a d20. On 1–2, Terror +1. On 3, Terror +1 and you may glimpse a Dream Vision. On 4, a site where someone is sleeping worsens one step. On 5–20, a quiet night. After three nights in a row with no Terror rise from this roll, the next one rolls two d20s and keeps the lower. If a World Imperative stage was completed today, the roll is skipped." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: "Cleanse costs 2 Reagents and 3 hours. It improves this site one step, and a full success gives +1 VP. If it fails, you lose 2 Sanity and the Reagents. Great Cleansing costs 3 Reagents, 1 Arcane Evidence and 3 hours. It turns a Corrupted or Infested site Sanctified for 3 VP and +1 Standing. If it fails, you lose 3 Sanity, gain 1 Taint and lose the Reagents. Ward costs 1 Reagent and 1 hour. Rituals at a Sacred site cost 1 Reagent less (never below 1) unless the site is Corrupted. Buy Reagents at a Market for 2 shillings. While the Area is Hopeful, Market Reagents cost 1 shilling. A site that prints a cheaper stall (for example West India Docks at 1 shilling) keeps that printed price." }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Encounters must be faced. A skilled sneak (Stealth 4+) can slip away from one a day, but never from a Manifestation." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "A breach opens when a corrupted place is struck again. The list shows 2–4 sites; you pick one. In London that is the same district, or a walk to the next one. Abroad it stays in the same city, plus at most one rail, expedition, or street that has a story reason. It does not cross the ocean. A Breach with nowhere to spread is its own card, names the site and the cause, and adds +1 Terror. A ward stops a spread." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Finishing a world's turning point or reckoning is one way Terror falls. Answering a crisis, or a cleansing, are the others. A cleansing only works where the place is already wounded, and cannot be repeated at that place the same day. Every live crisis has its own Answer, including the Fog-Wraith. Closing a chooser only closes that window. It does not leave the table." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Keys, when you are at the table: H help, Z sheet, J journal, P the case. Escape closes a chooser, except the night's safe lodging, which stays until the recovery is taken. An encounter or a confrontation stays until it is resolved." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-parchment-dim",
				children: "Spring, 1856. The fog is rising. The stars are wrong."
			})
		]
	});
	if (m.kind === "act") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		title: "Act end",
		children: [m.lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: l }, l)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => go(advanceNight),
			children: "Onward"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		title: "A moment",
		onClose: () => go(closeModal),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The street waits." })
	});
}
var LEGACY = "londonhorror.save.v1";
var CLEARED = "londonhorror.legacy.cleared";
var SLOTS_KEY = "londonhorror.slots.v1";
var SEATS_KEY = "londonhorror.seats.v1";
var VER = "1.324";
var LAST_SCENARIO = "londonhorror.last.scenario";
var UNREADABLE = "This save can't be read. Start fresh.";
var SAVE_FAILED = "The game could not be saved just now. Play goes on.";
var slotGuard = [
	null,
	null,
	null
];
var failSeat = "";
function armSaveFail() {
	const id = pageSeatId();
	if (!id) return;
	failSeat = id;
}
function consumeSaveFail(id) {
	if (!id || failSeat !== id) return false;
	failSeat = "";
	return true;
}
function guardNotes() {
	return slotGuard.slice();
}
function emptySlots() {
	return [
		null,
		null,
		null
	];
}
function seatNow() {
	return pageSeatId();
}
function seatAttr() {
	const id = seatNow();
	if (typeof document !== "undefined" && id) document.documentElement.setAttribute("data-lh-seat", id);
	return id;
}
function seatKey(id) {
	return `londonhorror.seat.v1.${id}`;
}
function activeKey() {
	const id = seatAttr();
	return id ? seatKey(id) : SLOTS_KEY;
}
function belongsHere(stamp) {
	const mine = seatNow();
	if (mine) return stamp === mine;
	return stamp == null || stamp === "";
}
function solid(s) {
	if (!s?.game) return null;
	if (s.game.screen !== "play" && s.game.screen !== "epilogue") return null;
	if (Object.keys(s.game.sites ?? {}).length === 0) return null;
	return s;
}
function judgeSlot(s) {
	if (s == null) return "empty";
	if (typeof s !== "object") return "bad";
	const rec = s;
	if (!rec?.game || typeof rec.game !== "object") return "bad";
	if (!belongsHere(rec.seat)) return "empty";
	try {
		if (rec.game.version !== 1 || !loadableVersion(rec.game.displayVersion)) return "bad";
		if (!solid(rec)) return "bad";
		return "keep";
	} catch {
		return "bad";
	}
}
function guardKey() {
	return `${activeKey()}.guard`;
}
function readGuard() {
	try {
		const raw = localStorage.getItem(guardKey());
		const parsed = raw ? JSON.parse(raw) : null;
		if (Array.isArray(parsed)) return [
			0,
			1,
			2
		].map((i) => typeof parsed[i] === "string" ? parsed[i] : null);
	} catch {}
	return [
		null,
		null,
		null
	];
}
function writeGuard(notes) {
	try {
		if (notes.every((n) => !n)) localStorage.removeItem(guardKey());
		else localStorage.setItem(guardKey(), JSON.stringify(notes));
	} catch {}
	slotGuard = notes.slice();
}
function persistSlots(slots) {
	const kept = emptySlots();
	slots.slice(0, 3).forEach((s, i) => {
		const keptSlot = solid(s);
		kept[i] = keptSlot ? {
			...keptSlot,
			seat: seatNow() || keptSlot.seat
		} : null;
	});
	localStorage.setItem(activeKey(), JSON.stringify({ slots: kept }));
}
function readStore() {
	const slots = emptySlots();
	const notes = readGuard();
	try {
		const raw = localStorage.getItem(activeKey());
		if (!raw) {
			slotGuard = notes;
			return slots;
		}
		let parsed;
		try {
			parsed = JSON.parse(raw);
		} catch {
			try {
				localStorage.removeItem(activeKey());
			} catch {}
			notes[0] = UNREADABLE;
			writeGuard(notes);
			return slots;
		}
		const list = Array.isArray(parsed?.slots) ? parsed.slots : parsed?.game ? [parsed] : [];
		let dirty = false;
		for (let i = 0; i < 3; i++) try {
			const kind = judgeSlot(list[i]);
			if (kind === "empty") {
				slots[i] = null;
				continue;
			}
			if (kind === "bad") {
				slots[i] = null;
				notes[i] = UNREADABLE;
				dirty = true;
				continue;
			}
			const kept = solid(list[i]);
			slots[i] = kept;
			notes[i] = null;
		} catch {
			slots[i] = null;
			notes[i] = UNREADABLE;
			dirty = true;
		}
		if (dirty) try {
			persistSlots(slots);
		} catch {}
		writeGuard(notes);
	} catch {
		notes[0] = UNREADABLE;
		writeGuard(notes);
	}
	return slots;
}
function claimSeat(id) {
	try {
		const raw = localStorage.getItem(SEATS_KEY);
		let list = [];
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) list = parsed.filter((s) => typeof s === "string");
		}
		if (list.includes(id)) return true;
		if (list.length >= 10) return false;
		list.push(id);
		localStorage.setItem(SEATS_KEY, JSON.stringify(list));
		return true;
	} catch {
		return false;
	}
}
function writeStore(slots) {
	const id = seatAttr();
	if (consumeSaveFail(id)) throw new Error("save failed");
	if (id && !claimSeat(id)) return false;
	persistSlots(slots);
	return true;
}
function draftKey() {
	const id = seatAttr();
	return id ? `londonhorror.draft.v1.${id}` : "londonhorror.draft.v1";
}
function emptyDrafts() {
	return [
		null,
		null,
		null
	];
}
function validDraft(s) {
	if (!s || typeof s !== "object") return null;
	const h = s;
	if (!h.game || h.view !== "setup" && h.view !== "table") return null;
	if (Object.keys(h.game.sites ?? {}).length > 0) return null;
	if (h.game.screen === "play" || h.game.screen === "epilogue") return null;
	if (h.view === "table" && (h.game.screen !== "create" || !h.game.draft)) return null;
	if (h.count !== 1 && h.count !== 2 && h.count !== 3 && h.count !== 4) return null;
	if (!belongsHere(s.seat)) return null;
	return h;
}
function readDrafts() {
	const slots = emptyDrafts();
	try {
		const raw = localStorage.getItem(draftKey());
		if (!raw) return slots;
		const parsed = JSON.parse(raw);
		(Array.isArray(parsed?.slots) ? parsed.slots : []).slice(0, 3).forEach((s, i) => {
			slots[i] = validDraft(s);
		});
	} catch {}
	return slots;
}
function writeDrafts(slots) {
	const id = seatAttr();
	if (id && !claimSeat(id)) return false;
	const kept = emptyDrafts();
	slots.slice(0, 3).forEach((s, i) => {
		kept[i] = s ? validDraft({
			...s,
			seat: seatNow()
		}) : null;
	});
	if (kept.every((s) => !s)) {
		localStorage.removeItem(draftKey());
		return true;
	}
	localStorage.setItem(draftKey(), JSON.stringify({ slots: kept }));
	return true;
}
function writeDraftSlot(index, hold) {
	const slots = readDrafts();
	slots[index] = hold;
	return writeDrafts(slots);
}
function investigatorName(hold) {
	return hold?.game.draft?.name?.trim() || "Unnamed";
}
function playable(rec) {
	const g = rec?.game;
	return !!g && g.version === 1 && loadableVersion(g.displayVersion) && g.screen === "play" && Array.isArray(g.players) && g.players.length > 0 && !g.result && Object.keys(g.sites ?? {}).length > 0;
}
function loadableVersion(v) {
	try {
		return v === VER || v === "1.323";
	} catch {
		return false;
	}
}
function dawnBegun(g) {
	return g.screen === "play" && Object.keys(g.sites ?? {}).length > 0;
}
function legacyOn() {
	try {
		if (localStorage.getItem(CLEARED) === "1") {
			localStorage.removeItem(LEGACY);
			return false;
		}
		return localStorage.getItem(LEGACY) != null;
	} catch {
		return false;
	}
}
function stampFlags() {
	try {
		const root = document.documentElement;
		const slots = readStore();
		if (slots.some(playable)) root.setAttribute("data-lh-save", "1");
		else root.removeAttribute("data-lh-save");
		slots.forEach((s, i) => {
			if (s?.game) root.setAttribute(`data-lh-slot-${i}`, "1");
			else root.removeAttribute(`data-lh-slot-${i}`);
		});
		readDrafts().forEach((d, i) => {
			if (d) root.setAttribute(`data-lh-draft-${i}`, "1");
			else root.removeAttribute(`data-lh-draft-${i}`);
		});
		if (legacyOn()) root.setAttribute("data-lh-retired", "1");
		else root.removeAttribute("data-lh-retired");
	} catch {}
}
function whenPlayed(n) {
	try {
		return new Date(n).toLocaleString(void 0, {
			day: "numeric",
			month: "short",
			hour: "numeric",
			minute: "2-digit"
		});
	} catch {
		return "a previous hour";
	}
}
var held = null;
function heldForThisSeat() {
	const seat = seatNow();
	if (!held || held.seat !== seat) return null;
	return held;
}
function GameApp() {
	const remembered = heldForThisSeat();
	const [game, setGame] = (0, import_react.useState)(() => remembered?.game ?? fresh(1));
	const [view, setView] = (0, import_react.useState)(() => remembered?.view ?? "title");
	const [count, setCount] = (0, import_react.useState)(() => remembered?.count ?? 1);
	const [heart, setHeart] = (0, import_react.useState)(() => remembered?.heart ?? "H1");
	const [global, setGlobal] = (0, import_react.useState)(() => remembered?.global ?? "G1");
	const [stars, setStars] = (0, import_react.useState)(() => remembered?.stars ?? false);
	const [warn, setWarn] = (0, import_react.useState)(null);
	const [saveError, setSaveError] = (0, import_react.useState)(null);
	const [guard, setGuard] = (0, import_react.useState)(() => [
		null,
		null,
		null
	]);
	const [slotIndex, setSlotIndex] = (0, import_react.useState)(() => remembered?.slotIndex ?? null);
	const [slots, setSlots] = (0, import_react.useState)([
		null,
		null,
		null
	]);
	const [seatFull, setSeatFull] = (0, import_react.useState)(false);
	const [viewing, setViewing] = (0, import_react.useState)(null);
	const [drafts, setDrafts] = (0, import_react.useState)(() => emptyDrafts());
	const [tossSlot, setTossSlot] = (0, import_react.useState)(null);
	const [tossCreate, setTossCreate] = (0, import_react.useState)(false);
	const [eraseAsk, setEraseAsk] = (0, import_react.useState)(null);
	const [manual, setManual] = (0, import_react.useState)(false);
	const viewRef = (0, import_react.useRef)(view);
	viewRef.current = view;
	if (typeof window !== "undefined") held = {
		seat: seatNow(),
		view,
		game,
		slotIndex,
		count,
		heart,
		global,
		stars
	};
	(0, import_react.useLayoutEffect)(() => {
		if (view !== "title" && view !== "slots") return;
		try {
			const id = seatAttr();
			const allowed = !id || claimSeat(id);
			setSeatFull(!!id && !allowed);
			setSlots(allowed ? readStore() : emptySlots());
			setGuard(allowed ? guardNotes() : [
				null,
				null,
				null
			]);
			setDrafts(allowed ? readDrafts() : emptyDrafts());
			stampFlags();
		} catch {}
	}, [view]);
	(0, import_react.useEffect)(() => {
		const key = activeKey();
		const onStorage = (e) => {
			if (e.key !== key) return;
			const where = viewRef.current;
			if (where !== "title" && where !== "slots") return;
			setSlots(readStore());
			setGuard(guardNotes());
			setDrafts(readDrafts());
			stampFlags();
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);
	(0, import_react.useEffect)(() => {
		if (slotIndex === null || slotIndex < 0 || slotIndex > 2) return;
		if (!(Object.keys(game.sites ?? {}).length === 0 && (view === "setup" || view === "table" && game.screen === "create" && !!game.draft))) return;
		try {
			writeDraftSlot(slotIndex, {
				game,
				view: view === "setup" ? "setup" : "table",
				count,
				heart,
				global,
				stars
			});
			stampFlags();
		} catch {}
	}, [
		game,
		view,
		slotIndex,
		count,
		heart,
		global,
		stars
	]);
	(0, import_react.useEffect)(() => {
		if (view !== "table") return;
		try {
			const id = seatAttr();
			if (id && !claimSeat(id)) {
				setSeatFull(true);
				setSaveError("This table is full.");
				return;
			}
			if (game.screen === "epilogue" || game.result) {
				if (slotIndex !== null) {
					const next = readStore();
					next[slotIndex] = null;
					writeStore(next);
					writeDraftSlot(slotIndex, null);
					setSlots(next);
				}
				stampFlags();
				return;
			}
			if (!dawnBegun(game) || slotIndex === null) return;
			const stamped = {
				...game,
				displayVersion: VER,
				breached: game.breached ?? []
			};
			const next = readStore();
			next[slotIndex] = {
				game: stamped,
				savedAt: Date.now()
			};
			if (!writeStore(next)) {
				setSeatFull(true);
				setSaveError("This table is full.");
				return;
			}
			writeDraftSlot(slotIndex, null);
			setSlots(next);
			const notes = guardNotes();
			notes[slotIndex] = null;
			writeGuard(notes);
			setGuard(guardNotes());
			document.documentElement.setAttribute("data-lh-save", "1");
			setSaveError(null);
			stampFlags();
		} catch {
			setSaveError(SAVE_FAILED);
		}
	}, [
		game,
		view,
		slotIndex
	]);
	const go = (fn) => setGame((g) => {
		const next = fn(g);
		if (slotIndex !== null && !dawnBegun(g) && dawnBegun(next)) try {
			writeDraftSlot(slotIndex, null);
			stampFlags();
		} catch {}
		return next;
	});
	const start = () => {
		let seed = (Date.now() ^ 2654435769) >>> 0;
		if (!seed) seed = 1;
		let last;
		try {
			const raw = localStorage.getItem(LAST_SCENARIO);
			const parsed = raw ? JSON.parse(raw) : null;
			if (parsed && typeof parsed === "object") last = {
				heartId: parsed.heartId,
				globalId: parsed.globalId
			};
		} catch {
			last = void 0;
		}
		const rolled = rollScenarios(seed, heart, global, last);
		seed = rolled.seed || seed;
		let g = fresh(seed);
		g = patch(g, {
			playerCount: count,
			heartId: rolled.heartId,
			globalId: rolled.globalId
		});
		try {
			localStorage.setItem(LAST_SCENARIO, JSON.stringify({
				heartId: rolled.heartId,
				globalId: rolled.globalId
			}));
		} catch {}
		g = beginCreation(g);
		setGame(g);
		setView("table");
	};
	const openRec = (rec, index) => {
		if (index === null || index < 0 || index > 2 || !playable(rec) || !rec?.game) return;
		let repaired;
		try {
			const parsed = JSON.parse(JSON.stringify(rec.game));
			parsed.notice = null;
			parsed.breached = parsed.breached ?? [];
			repaired = repairLoaded(parsed);
			if (!repaired?.players?.length || repaired.screen !== "play" || Object.keys(repaired.sites ?? {}).length === 0) throw new Error("partial");
		} catch {
			try {
				const next = readStore();
				next[index] = null;
				persistSlots(next);
				const notes = guardNotes();
				notes[index] = UNREADABLE;
				writeGuard(notes);
				setSlots(next);
				setGuard(guardNotes());
			} catch {
				setGuard(guardNotes());
			}
			setSaveError(UNREADABLE);
			return;
		}
		setSlotIndex(index);
		setGame(repaired);
		setSaveError(null);
		setView("table");
	};
	const breakSlot1 = () => {
		const id = pageSeatId();
		if (!id) return;
		try {
			const key = seatKey(id);
			let stored = [
				null,
				null,
				null
			];
			try {
				const raw = localStorage.getItem(key);
				const parsed = raw ? JSON.parse(raw) : null;
				if (parsed && Array.isArray(parsed.slots)) stored = parsed.slots.slice(0, 3);
			} catch {
				stored = [
					null,
					null,
					null
				];
			}
			while (stored.length < 3) stored.push(null);
			stored[0] = { broken: true };
			localStorage.setItem(key, JSON.stringify({ slots: stored }));
		} catch {
			return;
		}
		setSlots(readStore());
		setGuard(guardNotes());
	};
	const runSaveTest = (which) => {
		if (!pageSeatId()) return;
		if (which === "break") breakSlot1();
		else if (which === "fail") armSaveFail();
	};
	const clearLegacy = () => {
		try {
			localStorage.setItem(CLEARED, "1");
			localStorage.removeItem(LEGACY);
		} catch {}
		document.documentElement.removeAttribute("data-lh-retired");
		stampFlags();
	};
	const eraseSlot = (index) => {
		const next = readStore();
		next[index] = null;
		if (!writeStore(next)) return;
		writeDraftSlot(index, null);
		setSlots(next);
		setGuard(guardNotes());
		setDrafts(readDrafts());
		if (tossSlot === index) setTossSlot(null);
		if (slotIndex === index) setSlotIndex(null);
		stampFlags();
	};
	const retire = () => {
		held = null;
		if (slotIndex !== null) eraseSlot(slotIndex);
		const next = fresh(1);
		held = {
			seat: seatAttr(),
			view: "title",
			game: next,
			slotIndex: null,
			count,
			heart,
			global,
			stars
		};
		stampFlags();
		setSlotIndex(null);
		setGame(next);
		setView("title");
	};
	const startNew = () => {
		held = null;
		if (slotIndex !== null) eraseSlot(slotIndex);
		setTossCreate(false);
		setTossSlot(null);
		const empty = readStore().findIndex((s) => !s);
		const next = fresh(1);
		held = {
			seat: seatAttr(),
			view: "setup",
			game: next,
			slotIndex: empty >= 0 ? empty : 0,
			count,
			heart,
			global,
			stars
		};
		setSlotIndex(empty >= 0 ? empty : 0);
		setGame(next);
		setView("setup");
	};
	const freshSlot = () => {
		const empty = readStore().findIndex((s) => !s);
		if (empty < 0) {
			setView("slots");
			return;
		}
		setSlotIndex(empty);
		setTossCreate(false);
		setTossSlot(null);
		setView("setup");
	};
	const continueSaved = () => {
		const live = readStore();
		const filled = live.flatMap((s, i) => s ? [i] : []);
		if (filled.length === 1 && playable(live[filled[0]])) {
			openRec(live[filled[0]] ?? null, filled[0]);
			return;
		}
		setSlots(live);
		setGuard(guardNotes());
		setView("slots");
	};
	const resumeDraft = (index) => {
		const d = readDrafts()[index];
		if (!d) return;
		setCount(d.count);
		setHeart(d.heart);
		setGlobal(d.global);
		setStars(!!d.stars);
		setSlotIndex(index);
		setTossCreate(false);
		setTossSlot(null);
		setGame(d.game);
		setView(d.view);
	};
	const discardDraftAt = (index) => {
		writeDraftSlot(index, null);
		setTossSlot(null);
		setDrafts(readDrafts());
		stampFlags();
	};
	const cancelDraft = () => {
		held = null;
		setTossCreate(false);
		if (slotIndex !== null) writeDraftSlot(slotIndex, null);
		const next = fresh(1);
		held = {
			seat: seatAttr(),
			view: "title",
			game: next,
			slotIndex: null,
			count,
			heart,
			global,
			stars
		};
		setDrafts(readDrafts());
		stampFlags();
		setSlotIndex(null);
		setGame(next);
		setView("title");
	};
	const saveAndReturn = () => {
		try {
			if (dawnBegun(game)) {
				const id = seatAttr();
				if (id && !claimSeat(id)) {
					setSeatFull(true);
					setSaveError("This table is full.");
					return;
				}
				const stamped = {
					...game,
					displayVersion: VER,
					breached: game.breached ?? []
				};
				const next = readStore();
				let index = slotIndex;
				if (index === null || index < 0 || index > 2) {
					index = next.findIndex((s) => !s);
					if (index < 0) index = 0;
				}
				next[index] = {
					game: stamped,
					savedAt: Date.now()
				};
				if (!writeStore(next)) {
					setSeatFull(true);
					setSaveError("This table is full.");
					return;
				}
				const notes = guardNotes();
				notes[index] = null;
				writeGuard(notes);
				setGuard(guardNotes());
				setSlotIndex(index);
				setSlots(next);
				writeDraftSlot(index, null);
				if (slotIndex !== null && slotIndex !== index) writeDraftSlot(slotIndex, null);
				setDrafts(readDrafts());
				document.documentElement.setAttribute("data-lh-save", "1");
				setSaveError(null);
				held = {
					seat: seatAttr(),
					view: "title",
					game: stamped,
					slotIndex: index,
					count,
					heart,
					global,
					stars
				};
				stampFlags();
			} else held = null;
		} catch {
			setSaveError(SAVE_FAILED);
			return;
		}
		setTossSlot(null);
		setTossCreate(false);
		setView("title");
	};
	if (view === "title" && manual) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Instructions, {
		version: VER,
		onClose: () => setManual(false)
	});
	if (view === "title" || view === "slots") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		"data-damask": "",
		className: "lh-damask relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lh-damask-veil" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "fog-band pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-fog/20 to-transparent" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 w-full max-w-xl text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xs tracking-[0.42em] text-copper",
						children: "SPRING 1856"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-4 font-display text-5xl leading-none text-parchment sm:text-6xl",
						children: ["London Horror v", VER]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 font-display text-lg tracking-wide text-copper-bright",
						children: "The Veil Across the World"
					}),
					view === "slots" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-6 max-w-md text-xl italic leading-snug text-parchment-dim",
						children: "The fog is rising. The stars are wrong. And somewhere in the dark, something is smiling."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-8 h-px w-24 bg-copper" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-retired mt-6 border border-copper p-4 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This save is from an older version of London Horror. It has been retired." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-3 min-h-11 w-full border border-copper px-4 font-display tracking-wide text-parchment",
							onClick: clearLegacy,
							children: "Clear it"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lh-player-home",
						children: [seatFull ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 text-parchment",
							children: "This table is full."
						}) : null, view === "slots" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotBoard, {
							slots,
							notes: guard,
							warn,
							viewing,
							onView: setViewing,
							onContinue: (i) => openRec(slots[i] ?? null, i),
							onNew: (i) => {
								setTossCreate(false);
								setTossSlot(null);
								setSlotIndex(i);
								setView("setup");
							},
							onAsk: (kind, index) => setWarn({
								kind,
								index
							}),
							onCancel: () => setWarn(null),
							onOverwrite: (i) => {
								setWarn(null);
								setTossCreate(false);
								setTossSlot(null);
								const next = readStore();
								next[i] = null;
								writeStore(next);
								setSlots(next);
								setGuard(guardNotes());
								stampFlags();
								setSlotIndex(i);
								setView("setup");
							},
							onDelete: (i) => {
								setWarn(null);
								eraseSlot(i);
								setViewing(null);
							},
							onResume: resumeDraft,
							onDiscardAsk: setTossSlot,
							onDiscardYes: discardDraftAt,
							onDiscardNo: () => setTossSlot(null),
							drafts,
							tossSlot,
							onBack: () => {
								setWarn(null);
								setViewing(null);
								setTossSlot(null);
								setView("title");
							}
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-col items-center gap-3",
							children: [
								[
									0,
									1,
									2
								].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `lh-resume lh-resume-${i} w-full max-w-xs`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "min-h-11 w-full border border-copper px-4 font-display tracking-wide text-parchment",
											onClick: () => resumeDraft(i),
											children: `Resume Slot ${i + 1} · ${investigatorName(drafts[i])}`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "mt-2 min-h-11 w-full border border-line px-4 font-display tracking-wide text-parchment-dim",
											onClick: () => setTossSlot(i),
											children: "Discard draft"
										}),
										tossSlot === i ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscardAsk, {
											onNo: () => setTossSlot(null),
											onYes: () => discardDraftAt(i)
										}) : null
									]
								}, i)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 w-full max-w-xs bg-copper px-4 font-display tracking-wide text-ink",
									onClick: freshSlot,
									children: "New investigation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "lh-continue min-h-11 w-full max-w-xs border border-copper px-4 font-display tracking-wide text-parchment",
									onClick: continueSaved,
									children: "Continue"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 w-full max-w-xs border border-line px-4 font-display tracking-wide text-parchment",
									onClick: () => {
										setTossSlot(null);
										setView("slots");
									},
									children: "Save slots"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-instructions-open": "",
									className: "min-h-11 w-full max-w-xs border border-copper px-4 font-display tracking-wide text-parchment",
									onClick: () => {
										setEraseAsk(null);
										setManual(true);
									},
									children: "Instructions"
								}),
								[
									0,
									1,
									2
								].map((i) => {
									const rec = slots[i];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `lh-slot-erase lh-slot-erase-${i} w-full max-w-xs border border-line p-3 text-left`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-parchment",
												children: rec ? slotLine(rec) : `Slot ${i + 1}`
											}),
											guard[i] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-unreadable": "",
												className: "mt-2 text-parchment",
												children: guard[i]
											}) : null,
											eraseAsk === i ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 border border-copper p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Erase this slot? The saved investigation will be gone." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-3 flex flex-wrap gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "min-h-11 border border-line px-3 font-display text-parchment",
														onClick: () => setEraseAsk(null),
														children: "Cancel"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"data-erase-slot": i,
														className: "min-h-11 bg-copper px-3 font-display text-ink",
														onClick: () => {
															setEraseAsk(null);
															eraseSlot(i);
														},
														children: "Erase"
													})]
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-2 min-h-11 w-full border border-line px-3 font-display text-parchment-dim",
												onClick: () => setEraseAsk(i),
												children: "Erase"
											})
										]
									}, i);
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-sm text-parchment-dim",
						children: "One to four investigators. A shared doom. One name remembered."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 font-display text-xs tracking-[0.28em] text-parchment-dim",
						children: ["London Horror v", VER]
					}),
					saveError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						"data-save-error": "",
						className: "mt-4 text-oxblood",
						children: saveError
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeatDebug, {
						live: false,
						game: null,
						go,
						onSaveTest: runSaveTest
					})
				]
			})
		]
	});
	if (view === "setup") {
		const hearts = IMPERATIVES.filter((i) => i.kind === "heart");
		const globals = IMPERATIVES.filter((i) => i.kind === "global");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-screen px-3 py-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-3xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 text-sm text-parchment-dim",
						onClick: () => setTossCreate(true),
						children: "Cancel"
					}),
					tossCreate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscardAsk, {
						onNo: () => setTossCreate(false),
						onYes: cancelDraft
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xs tracking-[0.32em] text-copper",
						children: "THE DEAL"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl text-parchment",
						children: "Who sits, and what wakes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 font-display text-sm tracking-[0.18em] text-copper",
						children: "INVESTIGATORS"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 grid grid-cols-4 gap-2",
						children: [
							1,
							2,
							3,
							4
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `min-h-11 font-display ${count === n ? "bg-copper text-ink" : "border border-line text-parchment"}`,
							onClick: () => setCount(n),
							children: n === 1 ? "Solo" : n
						}, n))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-parchment-dim",
						children: count === 1 ? "Seven hours a day. You begin with a companion if one is on the row." : "Six hours a day. You pass the lamp around the table."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 grid gap-6 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoomCol, {
							title: "A heart in London",
							items: hearts,
							picked: heart,
							onPick: setHeart
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoomCol, {
							title: "A doom abroad",
							items: globals,
							picked: global,
							onPick: setGlobal
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-4 min-h-11 w-full border border-copper font-display text-parchment sm:w-auto sm:px-6",
						onClick: () => {
							setHeart("random");
							setGlobal("random");
						},
						children: "Random — heart and doom"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-6 min-h-11 w-full bg-copper font-display tracking-wide text-ink sm:w-auto sm:px-8",
						onClick: start,
						children: "Create the investigators"
					})
				]
			})
		});
	}
	if (game.screen === "create" && game.draft) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Create, {
		game,
		go,
		stars,
		setStars,
		tossing: tossCreate,
		onAskCancel: () => setTossCreate(true),
		onKeep: () => setTossCreate(false),
		onDiscard: cancelDraft
	});
	if (game.screen === "epilogue" && game.result) {
		const res = game.result;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-screen px-3 py-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xs tracking-[0.32em] text-copper",
						children: res.defeat ? "THE STARS ARE RIGHT" : res.veil ? "THE VEIL HOLDS" : "THE NINTH NIGHT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl text-parchment",
						children: res.defeat ? "Terror reached 15. London is lost." : "London endures. You have won."
					}),
					res.reason.replace(res.defeat ? "Terror reached 15. London is lost." : "London endures. You have won.", "").trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 italic text-parchment-dim",
						children: res.reason.replace(res.defeat ? "Terror reached 15. London is lost." : "London endures. You have won.", "").trim()
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 space-y-4",
						children: res.scores.slice().sort((a, b) => b.total - a.total).map((s) => {
							const pl = game.players.find((p) => p.id === s.playerId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "parchment break-words p-4 text-base leading-snug text-ink",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-2xl",
										children: pl?.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 font-display text-base tracking-[0.16em]",
										children: "VICTORY POINTS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "mt-1 text-base leading-snug",
										"data-vp-breakdown": "",
										children: [s.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No victory points" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "0" })]
										}) : null, s.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.vp > 0 ? `+${r.vp}` : r.vp < 0 ? `−${Math.abs(r.vp)}` : r.vp })]
										}, r.label))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 border-t border-copper pt-3 font-display text-xl",
										"data-vp-rule": "",
										"data-final-vp": String(s.total),
										children: [s.total, " VP"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 font-display text-3xl italic leading-tight",
										"data-final-rank": "",
										children: s.rank
									})
								]
							}, s.playerId);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						"data-this-run": "",
						className: "mt-6 break-words border border-copper/50 p-4 text-base leading-snug",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-base tracking-[0.22em] text-copper",
								children: "THIS RUN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-base text-parchment",
								children: [
									IMP_BY_ID[game.heartId]?.name ?? "A heart in London",
									". ",
									IMP_BY_ID[game.globalId]?.name ?? "A doom abroad",
									"."
								]
							}),
							game.season ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								"data-season-stamp": "",
								className: "mt-2 text-base text-parchment",
								children: seasonStamp(game.season)
							}) : null,
							game.players.map((pl) => {
								const calling = PROF_BY_ID[pl.professionId]?.name ?? pl.professionId;
								const past = BACKSTORIES.find((b) => b.id === pl.pastId)?.name ?? "No past";
								const named = pl.traits.map((id) => TRAITS.find((t) => t.id === id)).filter((t) => !!t);
								const boons = named.filter((t) => t.kind === "boon").map((t) => t.name);
								const banes = named.filter((t) => t.kind !== "boon").map((t) => t.name);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-base text-parchment",
									children: [
										pl.name,
										" · ",
										calling,
										" · ",
										past,
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-1 block",
											children: [
												"Boons: ",
												boons.join(", ") || "none",
												". Banes: ",
												banes.join(", ") || "none",
												"."
											]
										})
									]
								}, pl.id);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-base text-parchment",
								children: [
									"Day ",
									game.day,
									". Terror ",
									game.terror,
									"."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap gap-3",
						children: [res.defeat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 bg-copper px-4 font-display text-ink",
							onClick: startNew,
							children: "Start a new game"
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `min-h-11 px-4 font-display ${res.defeat ? "border border-line text-parchment" : "bg-copper text-ink"}`,
							onClick: retire,
							children: "Leave the table"
						})]
					})
				]
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
		game,
		go,
		retire,
		saveAndReturn,
		version: VER,
		saveNote: saveError,
		onSaveTest: runSaveTest
	});
}
function slotLine(rec) {
	const g = rec?.game;
	if (!g) return "";
	const name = g.players.map((p) => p.name).filter(Boolean).join(", ") || "Unnamed";
	const act = g.act ?? (g.day <= 3 ? 1 : g.day <= 6 ? 2 : 3);
	return `${name} · Day ${g.day} · Act ${act} · v${g.displayVersion} · ${whenPlayed(rec.savedAt)}`;
}
function DiscardAsk({ onYes, onNo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 border border-copper p-3 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Discard this investigator?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 border border-line px-3 font-display text-parchment",
				onClick: onNo,
				children: "No"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-copper px-3 font-display text-ink",
				onClick: onYes,
				children: "Yes"
			})]
		})]
	});
}
function SlotBoard({ slots, notes, drafts, warn, viewing, tossSlot, onView, onContinue, onNew, onAsk, onCancel, onOverwrite, onDelete, onResume, onDiscardAsk, onDiscardYes, onDiscardNo, onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-8 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl text-parchment",
				children: "Save slots"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 text-sm text-parchment-dim",
				onClick: onBack,
				children: "Back"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 grid gap-3",
			children: slots.map((rec, i) => {
				const old = !!rec && !loadableVersion(rec.game.displayVersion);
				const asking = warn && warn.index === i ? warn : null;
				const draft = drafts[i];
				const draftOnly = !rec && !!draft;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "border border-line p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-lg text-parchment",
							children: rec ? slotLine(rec) : draftOnly ? `Draft · ${investigatorName(draft)}` : `Slot ${i + 1} · empty`
						}),
						notes[i] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-unreadable": "",
							className: "mt-2 text-parchment",
							children: notes[i]
						}) : null,
						viewing === i && rec ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-parchment-dim",
							children: [
								"Terror ",
								rec.game.terror,
								". ",
								rec.game.phase,
								". ",
								old ? "This save is from an older version and cannot be continued." : "The lamp is where you left it."
							]
						}) : null,
						asking?.kind === "overwrite" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: "Overwrite this investigation? The one in the slot will be gone."
						}) : null,
						asking?.kind === "delete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: "Delete this slot? It stays empty, and it will not appear in another slot."
						}) : null,
						draftOnly && tossSlot === i ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: "Discard this investigator?"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: asking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-copper px-3 font-display text-parchment",
									onClick: onCancel,
									children: "Cancel"
								}),
								asking.kind === "overwrite" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-line px-3 font-display text-parchment-dim",
									onClick: () => onOverwrite(i),
									children: "Overwrite"
								}) : null,
								asking.kind === "delete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-line px-3 font-display text-parchment-dim",
									onClick: () => onDelete(i),
									children: "Delete"
								}) : null
							] }) : draftOnly && tossSlot === i ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 border border-line px-3 font-display text-parchment",
								onClick: onDiscardNo,
								children: "No"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 bg-copper px-3 font-display text-ink",
								onClick: () => onDiscardYes(i),
								children: "Yes"
							})] }) : rec ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-line px-3 font-display text-parchment",
									onClick: () => onView(viewing === i ? null : i),
									children: "View"
								}),
								old || !playable(rec) ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 bg-copper px-3 font-display text-ink",
									onClick: () => onContinue(i),
									children: "Continue"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-line px-3 font-display text-parchment-dim",
									onClick: () => onAsk("overwrite", i),
									children: "Overwrite"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 border border-line px-3 font-display text-parchment-dim",
									onClick: () => onAsk("delete", i),
									children: "Delete"
								})
							] }) : draftOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 border border-copper px-3 font-display text-parchment",
								onClick: () => onResume(i),
								children: "Resume"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 border border-line px-3 font-display text-parchment-dim",
								onClick: () => onDiscardAsk(i),
								children: "Discard"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 bg-copper px-3 font-display text-ink",
								onClick: () => onNew(i),
								children: "New"
							})
						})
					]
				}, i);
			})
		})]
	});
}
function DoomCol({ title, items, picked, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "font-display text-sm tracking-[0.18em] text-copper",
		children: title.toUpperCase()
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 grid gap-2",
		children: [items.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onPick(d.id),
			className: `min-h-11 border px-3 py-2 text-left ${picked === d.id ? "border-copper bg-panel-2" : "border-line"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-display text-parchment",
				children: d.name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 block text-sm text-parchment-dim",
				children: d.epithet
			})]
		}, d.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onPick("random"),
			className: `min-h-11 border px-3 py-2 text-left ${picked === "random" ? "border-copper bg-panel-2" : "border-line"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-display text-parchment",
				children: "Random"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 block text-sm text-parchment-dim",
				children: "A scenario you have not just played, when another remains."
			})]
		})]
	})] });
}
function LockMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		title: "No Boons for stats you start at 7+ or skills at 3+",
		className: "ml-1 inline-flex align-middle text-copper",
		"aria-label": "No Boons for stats you start at 7+ or skills at 3+",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 12",
			className: "h-3 w-3",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "2.2",
				y: "5.2",
				width: "7.6",
				height: "5.2",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M3.6 5.2V3.6a2.4 2.4 0 0 1 4.8 0V5.2",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1"
			})]
		})
	});
}
function MourningCard({ id }) {
	const src = PORTRAIT[id];
	if (!src) return null;
	const name = PROF_BY_ID[id]?.name ?? "Investigator";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figure", {
		className: "lh-cabinet lh-cabinet-lg mx-auto mt-4 w-full max-w-[14rem]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: `${name}, mourning cabinet card`
		})
	});
}
function Create({ game, go, stars, setStars, tossing, onAskCancel, onKeep, onDiscard }) {
	const d = game.draft;
	const prof = d.professionId ? PROF_BY_ID[d.professionId] : void 0;
	const taken = new Set(game.players.map((p) => p.professionId));
	const pool = PROFESSIONS.filter((p) => !taken.has(p.id));
	const dealt = game.playerCount >= 3 ? shuffle(game.seed + game.createIndex * 97 >>> 0, pool.map((p) => p.id)).arr.slice(0, 3) : pool.map((p) => p.id);
	const shown = (game.playerCount >= 3 ? dealt : pool.map((p) => p.id)).map((id) => PROF_BY_ID[id]).filter((p) => !!p).filter((p) => !stars || p.star || p.id === d.professionId);
	const boon = d.traitIds.some((id) => TRAITS.find((t) => t.id === id)?.kind === "boon");
	const shade = d.traitIds.some((id) => TRAITS.find((t) => t.id === id)?.kind !== "boon");
	const cabinet = isCabinet(d.professionId);
	const temperOk = cabinet ? cabinetReady(d.professionId, d.traitIds) : d.traitIds.length === 2 && boon && shade;
	const successor = game.flags.includes("heir");
	const fallen = successor ? game.players[game.createIndex] : void 0;
	const seated = !successor && game.players.length >= game.playerCount && Object.keys(game.sites).length === 0;
	const ready = !!d.professionId && !!d.backId && temperOk && d.name.trim().length > 0 || seated;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen px-3 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xs tracking-[0.28em] text-copper",
					children: successor ? "A SUCCESSOR" : `INVESTIGATOR ${game.players.length + 1} OF ${game.playerCount}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center gap-2",
					children: [[
						"name",
						"calling",
						"past",
						"temper",
						"train",
						"confirm"
					].map((step) => {
						const locked = successor && !d.backId && (step === "temper" || step === "train" || step === "confirm");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: locked,
							className: `min-h-11 px-3 font-display text-sm capitalize disabled:opacity-35 ${d.step === step ? "bg-copper text-ink" : "border border-line text-parchment-dim"}`,
							onClick: () => go((g) => draftStep(g, step)),
							children: step === "temper" ? "Traits" : step
						}, step);
					}), successor || Object.keys(game.sites ?? {}).length > 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-display text-sm text-parchment-dim",
						onClick: onAskCancel,
						children: "Cancel"
					})]
				}),
				tossing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscardAsk, {
					onNo: onKeep,
					onYes: onDiscard
				}) : null,
				d.step === "name" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-3xl text-parchment",
							children: "What is your name?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: d.name,
							onChange: (e) => go((g) => draftName(g, e.target.value)),
							placeholder: "A name the street can repeat",
							className: "mt-4 w-full border border-line bg-ink px-3 py-3 text-parchment outline-none focus:border-copper"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-4 min-h-11 bg-copper px-4 font-display text-ink",
							onClick: () => go((g) => draftStep(g, "calling")),
							children: "Choose a calling"
						})
					]
				}) : null,
				d.step === "calling" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-3xl text-parchment",
								children: "The calling"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 text-sm text-copper",
								onClick: () => setStars(!stars),
								children: stars ? "Show every board" : "Beginners only"
							})]
						}),
						game.playerCount >= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-parchment-dim",
							children: "Three boards are dealt. Keep one."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-3",
							children: shown.map((p) => {
								const on = d.professionId === p.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !!d.professionId && d.professionId !== p.id,
									onClick: () => go((g) => draftProf(g, p.id)),
									className: `flex gap-3 border p-3 text-left disabled:opacity-40 ${on ? "border-copper bg-panel-2" : "border-line"}`,
									children: [PORTRAIT[p.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "lh-cabinet h-28 w-20 shrink-0 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: PORTRAIT[p.id],
											alt: "",
											className: "h-full w-full object-cover"
										})
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-baseline justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-display text-xl text-parchment",
													children: p.name
												}), p.star ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs tracking-widest text-copper",
													children: "BEGINNER"
												}) : null]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-parchment-dim",
												children: p.blurb
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-2 text-sm text-parchment-dim",
												children: [
													"Starts at ",
													SITE_BY_ID[p.start]?.name,
													" · income ",
													shillings(p.income),
													" · purse ",
													shillings(p.purse),
													" · start XP ",
													professionXp(p)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm",
												children: [
													"STR",
													"CHA",
													"LOR",
													"PER",
													"INT",
													"WIL"
												].map((k, i, arr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													k,
													" ",
													p.stats[k],
													p.stats[k] >= 7 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockMark, {}) : null,
													i < arr.length - 1 ? "  ·  " : ""
												] }, k))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm text-parchment-dim",
												children: Object.entries(p.skills).length ? Object.entries(p.skills).map(([k, n], i, arr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													SKILL_NAME[k],
													" ",
													n,
													(n ?? 0) >= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockMark, {}) : null,
													i < arr.length - 1 ? " · " : ""
												] }, k)) : "No listed skill."
											}),
											on ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 space-y-1 border-t border-line pt-2 text-sm",
												children: [
													p.passives.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-copper",
															children: [x.name, "."]
														}),
														" ",
														x.text
													] }, x.id)),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-copper",
															children: [p.rite.name, "."]
														}),
														" ",
														p.rite.text
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "italic text-parchment-dim",
														children: "A sealed letter waits under the board. You do not read it yet."
													})
												]
											}) : null
										]
									})]
								}, p.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [d.professionId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 border border-line px-4 font-display text-parchment",
								onClick: () => go((g) => draftProf(g, "")),
								children: "Choose a different calling"
							}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: !d.professionId,
								className: "min-h-11 bg-copper px-4 font-display text-ink disabled:opacity-40",
								onClick: () => go((g) => draftStep(g, "past")),
								children: "The past"
							})]
						}),
						cabinet && d.professionId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MourningCard, { id: d.professionId }) : null
					]
				}) : null,
				d.step === "past" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-3xl text-parchment",
							children: "Keep one past"
						}),
						successor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-parchment-dim",
							children: "The one who fell is gone. This past belongs to the person who picks up the coat. Choose one. It changes the primaries."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-3",
							children: d.backOptions.map((id) => {
								const b = BACKSTORIES.find((x) => x.id === id);
								if (!b) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => go((g) => draftBack(g, id)),
									className: `min-h-11 border p-3 text-left ${d.backId === id ? "border-copper bg-panel-2" : "border-line"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-display text-xl text-parchment",
											children: b.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-parchment-dim",
											children: b.text
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-sm text-parchment-dim",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: pastEffect(b) || "No listed shift." })
										})
									]
								}, id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !d.backId,
							className: "mt-4 min-h-11 bg-copper px-4 font-display text-ink disabled:opacity-40",
							onClick: () => go((g) => draftStep(g, "temper")),
							children: "Traits"
						}),
						cabinet && d.professionId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MourningCard, { id: d.professionId }) : null
					]
				}) : null,
				d.step === "temper" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [
						cabinet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-3xl text-parchment",
								children: "Keep a boon and a bane"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-parchment-dim",
								children: "Choose 1 Boon and 1 Bane from 5 Boons and 5 Banes. A second Boon is allowed only with a second Bane. A Band II Boon needs a Band II Bane. A Boon and a Bane may not name the same Primary or Skill. Traits add at most +1 to one test."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-copper",
								children: cabinetNote(d.professionId, d.traitIds)
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-3xl text-parchment",
							children: "Keep two traits"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-parchment-dim",
							children: "One must be a boon. One must be a bane or a quirk."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-3",
							children: d.traitOptions.map((id) => {
								const t = TRAITS.find((x) => x.id === id);
								if (!t) return null;
								const on = d.traitIds.includes(id);
								const band = cabinet ? bandWord(t.band) : "";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => go((g) => draftTrait(g, id)),
									className: `min-h-11 border p-3 text-left ${on ? "border-copper bg-panel-2" : "border-line"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-display text-xl text-parchment",
											children: t.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 text-xs uppercase tracking-widest text-copper",
											children: band ? `${band} · ${t.kind}` : t.kind
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-parchment-dim",
											children: t.text
										})
									]
								}, id);
							})
						}),
						d.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-copper",
							children: d.hint
						}) : null,
						cabinet && d.professionId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MourningCard, { id: d.professionId }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !temperOk,
							className: "mt-4 min-h-11 bg-copper px-4 font-display text-ink disabled:opacity-40",
							onClick: () => go((g) => draftStep(g, "train")),
							children: cabinet ? temperOk ? "Spend start XP" : "Spend start XP (balance the bands)" : d.traitIds.length < 2 ? "Spend start XP (keep two traits)" : !boon ? "Spend start XP (one must be a boon)" : !shade ? "Spend start XP (one must be a bane or a quirk)" : "Spend start XP"
						})
					]
				}) : null,
				d.step === "train" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-3xl text-parchment",
							children: "Bank it, or spend it"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-parchment-dim",
							children: [
								d.xp - d.xpSpent,
								" XP remains of ",
								d.xp,
								". Skills only. This cannot be undone except by clearing the slate."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-2",
							children: Object.keys(SKILL_NAME).map((id) => {
								const past = id === BACKSTORIES.find((b) => b.id === d.backId)?.skill?.id;
								const base = prof?.skills[id] ?? 0;
								const add = d.added[id] ?? 0;
								const cost = base + add + 1;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: past || !prof || d.xpSpent + cost > d.xp || base + add >= 10,
									className: "min-h-11 border border-line px-3 text-left disabled:opacity-35",
									onClick: () => go((g) => draftAddSkill(g, id)),
									children: past ? `${SKILL_NAME[id]} — your past already grants this.` : `${SKILL_NAME[id]} ${base + add} → ${base + add + 1} · ${cost} XP`
								}, id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 border border-line px-3 font-display text-parchment",
								onClick: () => go(draftClearTrain),
								children: "Clear training"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 bg-copper px-4 font-display text-ink",
								onClick: () => go((g) => draftStep(g, "confirm")),
								children: "Review"
							})]
						})
					]
				}) : null,
				d.step === "confirm" && prof ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "parchment mt-6 p-4 text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xs tracking-[0.22em]",
							children: successor ? "THE COAT, TAKEN UP" : "BEFORE THE FIRST DAWN"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-3xl",
							children: d.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "italic",
							children: prof.name
						}),
						cabinet && d.professionId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MourningCard, { id: d.professionId }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: (() => {
								const back = BACKSTORIES.find((b) => b.id === d.backId);
								return back ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithEvidence, { text: `${back.name}. ${pastEffect(back)}.` }) : "No past chosen.";
							})()
						}),
						d.traitIds.map((id) => {
							const t = TRAITS.find((x) => x.id === id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									t?.name,
									". ",
									t?.text
								]
							}, id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm",
							children: [
								"Starts at ",
								SITE_BY_ID[prof.start]?.name,
								", ",
								AREA_NAME[SITE_BY_ID[prof.start]?.area ?? ""],
								". ",
								d.xp - d.xpSpent,
								" XP banked."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm",
							children: Object.keys(STAT_NAME).map((k) => {
								const back = BACKSTORIES.find((b) => b.id === d.backId);
								return `${k} ${prof.stats[k] + (back?.mods[k] ?? 0)}`;
							}).join(" · ")
						}),
						successor && fallen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm",
							children: [
								"The purse comes with you (",
								shillings(fallen.shillings),
								fallen.banked ? `, and ${shillings(fallen.banked)} in the vault` : "",
								"). The deeds come with you (",
								fallen.vp,
								"). The one who fell does not."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm italic",
							children: "No encounter fires until the day begins. The sealed letter stays sealed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !ready,
							className: "mt-4 min-h-11 bg-ink px-4 font-display text-parchment disabled:opacity-40",
							onClick: () => go(confirmInvestigator),
							children: successor ? "Take up the coat" : game.players.length + 1 < game.playerCount ? "Seat the next investigator" : "Begin the first dawn"
						})
					]
				}) : null
			]
		})
	});
}
var SplitComponent = GameApp;
//#endregion
export { SplitComponent as component };
