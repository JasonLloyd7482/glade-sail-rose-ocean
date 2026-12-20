export interface OverseasOmenDef {
  id: string;
  siteId: string;
  title: string;
  reason: string;
  headline: string;
}

export const OVERSEAS_OMENS: readonly OverseasOmenDef[] = [
  {
    id: "oo-pera",
    siteId: "E10",
    title: "The Quarantined Brigantine",
    reason: "A Levant brigantine cleared Pera Docks with seven sealed lead coffins and a crew speaking in unison.",
    headline: "OVERSEAS WIRE — PERA QUARANTINE BROKEN; BRIGANTINE BOUND FOR THAMES.",
  },
  {
    id: "oo-nineveh",
    siteId: "A1",
    title: "The Unmarked Crate",
    reason: "Excavation porters abandoned the north trench at Nineveh after a clay cylinder wept warm salt water.",
    headline: "OVERSEAS WIRE — NINEVEH DIG HALTED AFTER NIGHT SUBSIDENCE.",
  },
  {
    id: "oo-giza",
    siteId: "F1",
    title: "The False Alignment",
    reason: "Surveyors at Giza report that the noon shadow fell two degrees west of the meridian.",
    headline: "OVERSEAS WIRE — CAIRO SURVEYORS REPORT IMPOSSIBLE SHADOWS AT GIZA.",
  },
  {
    id: "oo-paris",
    siteId: "E3",
    title: "The Ciphered Submarine Wire",
    reason: "The Dover–Calais telegraph clattered for four minutes in dead French after the operators went home.",
    headline: "OVERSEAS WIRE — SUBMARINE CABLE CARRIES UNSIGNED PARIS DISPATCH.",
  },
  {
    id: "oo-calcutta",
    siteId: "A4",
    title: "The Red-Ink Ledger",
    reason: "The Great Trigonometrical Survey logged a mountain range in Bengal that vanished by morning.",
    headline: "OVERSEAS WIRE — CALCUTTA SURVEYORS REPORT MISSING TRIGONOMETRY PLATES.",
  },
  {
    id: "oo-cape",
    siteId: "F5",
    title: "The Red Tide off Table Bay",
    reason: "The Royal Observatory at the Cape recorded a southern star brightening by three magnitudes in an hour.",
    headline: "OVERSEAS WIRE — CAPE OBSERVATORY LOGS UNCHARTED SOUTHERN FLARE.",
  },
  {
    id: "oo-edinburgh",
    siteId: "E1",
    title: "The Black Frost at Greyfriars",
    reason: "Iron mortsafes in Greyfriars Kirkyard split cleanly along their bolts on a windless night.",
    headline: "OVERSEAS WIRE — EDINBURGH MORTSAFES FRACTURED IN FREAK FROST.",
  },
  {
    id: "oo-canton",
    siteId: "A6",
    title: "The Silent Clipper",
    reason: "A tea clipper cleared Canton under full sail with no helmsman visible on the poop.",
    headline: "OVERSEAS WIRE — CANTON CLIPPER SIGHTED DRIFTING UNDER FULL CANVAS.",
  },
  {
    id: "oo-salem",
    siteId: "N2",
    title: "The Bell Without a Rope",
    reason: "A meeting-house bell in Salem rang thirteen strokes while its belfry stood padlocked.",
    headline: "OVERSEAS WIRE — BOSTON PACKET BRINGS WORD OF SALEM DISTURBANCE.",
  },
  {
    id: "oo-nanmadol",
    siteId: "O3",
    title: "The Basalt Tide",
    reason: "A whaler out of Sydney charted coral canals rising six feet above low water at Nan Madol.",
    headline: "OVERSEAS WIRE — SYDNEY WHALER REPORTS RISING STONE CANALS IN PACIFIC.",
  },
];

export const COUNTER_CABLE_SITES = new Set(["L-DL1", "L-TC1", "L-TC4"]);
