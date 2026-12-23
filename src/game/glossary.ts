export type GlossaryTermId =
  | "peril"
  | "terror"
  | "breach"
  | "ward"
  | "omen"
  | "standing"
  | "commission"
  | "pressure"
  | "succession"
  | "familiar_face"
  | "deeds"
  | "cleanse"
  | "taint"
  | "lockdown"
  | "veiled_truth";

export interface GlossaryEntry {
  id: GlossaryTermId;
  term: string;
  text: string;
}

export const GLOSSARY: Record<GlossaryTermId, GlossaryEntry> = {
  peril: {
    id: "peril",
    term: "Peril",
    text: "How hard the city pushes back. On a d12 test, your Score must beat the die plus Peril for a Full Success.",
  },
  terror: {
    id: "terror",
    term: "Terror",
    text: "London's rising dread (0–16). Higher Terror darkens streets, sharpens Night rolls, and at 10+ begins to scar your Journal.",
  },
  breach: {
    id: "breach",
    term: "Breach",
    text: "A tear where the scenario's horror bleeds into a site. Unchecked Breaches worsen sites and drive Terror upward.",
  },
  ward: {
    id: "ward",
    term: "Ward",
    text: "A chalk-and-reagent seal (1 Reagent, 1 hour) placed at a site. A Ward can turn aside the night's Omen or blunt a Breach.",
  },
  omen: {
    id: "omen",
    term: "Omen",
    text: "The nightly force that chooses a London site to blight or infest. When the crescent seal marks a site on the map, you have one day to Ward or brace it.",
  },
  standing: {
    id: "standing",
    term: "Standing",
    text: "Your good name in a London district. High Standing eases doors and favours; Infamy works against you.",
  },
  commission: {
    id: "commission",
    term: "Commission",
    text: "A patron's errand carried in your Casebook (up to 2 in hand). Deliver it to choose +4 Deeds (+6 overseas), +2 Standing & +2s, or 1 Relic & +1 Deeds.",
  },
  pressure: {
    id: "pressure",
    term: "Pressure",
    text: "An urgent crisis pinned to a district. Answering a Pressure before it festers pays its listed reward and holds Terror back.",
  },
  succession: {
    id: "succession",
    term: "Succession",
    text: "When an investigator falls to 0 Health or 0 Sanity, their cabinet card is kept in memoriam and a successor steps in to finish the case.",
  },
  familiar_face: {
    id: "familiar_face",
    term: "Familiar Face",
    text: "One of four recurring Londoners on the map. Visit once a day for a favour—and watch their manner, for some hide a Stance.",
  },
  deeds: {
    id: "deeds",
    term: "Deeds",
    text: "Undeniable proof entered into London's ledger. Reach 10, 20, and 30 Deeds for permanent milestones, or Call in a Deed (−3 Deeds, once per Act) in a crisis.",
  },
  cleanse: {
    id: "cleanse",
    term: "Cleanse",
    text: "A ritual effort to clear an Infested or Corrupted site, pushing back the Covenant's grip and easing Terror.",
  },
  taint: {
    id: "taint",
    term: "Taint",
    text: "Corruption clinging to an investigator from dark bargains or forbidden relics. High Taint sharpens Horror checks and shades your ending.",
  },
  lockdown: {
    id: "lockdown",
    term: "Lockdown",
    text: "When 2 of 3 sites in a district Worsen, authorities and dread tighten the quarter: travel slows and Peril rises until a site is Cleansed.",
  },
  veiled_truth: {
    id: "veiled_truth",
    term: "Veiled Truth",
    text: "A hidden fragment of the Covenant's real design uncovered through clues and investigation. Revealing it weakens the Ninth Night rite.",
  },
};

export const GLOSSARY_LIST: readonly GlossaryEntry[] = [
  GLOSSARY.peril,
  GLOSSARY.terror,
  GLOSSARY.breach,
  GLOSSARY.ward,
  GLOSSARY.omen,
  GLOSSARY.standing,
  GLOSSARY.commission,
  GLOSSARY.pressure,
  GLOSSARY.succession,
  GLOSSARY.familiar_face,
  GLOSSARY.deeds,
  GLOSSARY.cleanse,
  GLOSSARY.taint,
  GLOSSARY.lockdown,
  GLOSSARY.veiled_truth,
];
