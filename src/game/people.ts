import type {
  BackstoryDef,
  CompanionDef,
  PassiveId,
  Profession,
  RiteId,
  SkillId,
  StageDef,
  Stat,
  TraitDef,
} from "./types";
import { SKILL_NAME, STAT_NAME, STATS } from "./labels";
import { ap, res } from "./world";

function personal(
  title: string,
  hook: string,
  home: string,
  far: string,
  stat: Stat,
  skill: SkillId | undefined,
  alt: Stat,
  altSkill: SkillId | undefined,
): Profession["personal"] {
  const stages: StageDef[] = [
    {
      title: "A Thread Tugs",
      prose: hook,
      sites: [home],
      hours: 2,
      vp: 2,
      approaches: [
        ap("A", "Follow it directly", stat, skill, 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })]),
        ap("B", "Ask someone who owes you", alt, altSkill, 0, [res({ T: 1 })], [res({ s: -1 })], [res({ s: -1, sanity: -1 })]),
      ],
    },
    {
      title: "The Farther Room",
      prose: "The thread leaves London, or leaves the street you trusted. It will not be finished by letter.",
      sites: [far],
      hours: 2,
      spend: { T: 1 },
      vp: 3,
      approaches: [
        ap("A", "Spend the testimony and look", stat, skill, 2, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]),
        ap("B", "Buy the rest of the truth", alt, altSkill, 0, [res({ F: 1 })], [res({ s: -2 })], [res({ s: -2 })], { s: 2 }),
      ],
    },
    {
      title: "The Turning",
      prose: "There is a clean choice and a useful one. They are not the same choice.",
      sites: [home, far],
      hours: 2,
      vp: 4,
      approaches: [
        ap("A", "Refuse the bargain", null, undefined, 0, [res({ sanity: 2 }), { op: "journal", text: "I refused. The fog did not congratulate me." }], [], []),
        ap("B", "Take what is offered", null, undefined, 0, [res({ s: 6, taint: 1 }), { op: "journal", text: "I took it. I will say I had no choice. I did." }], [], []),
      ],
    },
    {
      title: "What You Owe the Dark",
      prose: "The last door. It knows your name already.",
      sites: [far],
      hours: 3,
      spend: { A: 1 },
      vp: 6,
      approaches: [
        ap("A", "Finish it properly", stat, skill, 3, [res({ xp: 2 }), { op: "relic" }], [res({ sanity: -2, xp: 1 })], [res({ sanity: -3 })]),
        ap("B", "Finish it cruelly", alt, altSkill, 2, [res({ vp: 1 }), { op: "standing", n: 1 }], [res({ taint: 1 })], [res({ sanity: -2, taint: 1 })]),
      ],
    },
  ];
  return { title, stages };
}

function P(
  id: string,
  name: string,
  role: string,
  star: boolean,
  sample: string,
  blurb: string,
  start: string,
  income: 2 | 3 | 4,
  purse: number,
  stats: [number, number, number, number, number, number],
  skills: Partial<Record<SkillId, number>>,
  passives: Profession["passives"],
  rite: Profession["rite"],
  voice: string,
  weakness: Profession["weakness"],
  strength: Profession["strength"],
  thread: Profession["personal"],
): Profession {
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
    stats: { STR, CHA, LOR, PER, INT, WIL },
    skills,
    passives,
    rite,
    voice,
    weakness,
    strength,
    personal: thread,
  };
}

const pas = (id: PassiveId, name: string, text: string) => ({ id, name, text });
const rite = (id: RiteId, name: string, text: string) => ({ id, name, text });

export const PROFESSIONS: Profession[] = [
  P("scholar", "Arcane Scholar", "Scholar", true, "Dr. Adelina Crowe", "Ink, Latin, and a plain dark folio with a wisp of smoke rising from it.", "L-TC4", 2, 5, [4, 4, 8, 5, 7, 6], { ancient: 3, occult: 2 }, [pas("ancient_clue", "Marginalia", "A full success on Ancient Languages also yields 1 Arcane evidence."), pas("lore_ruin", "Dust of Empires", "+1 Lore at ruins.")], rite("ash", "Ash Circle", "Once an Act: ward this site and gain 1 Arcane. At Terror 10+, take 1 Taint."), "Academic, with Latin that frays as the mind does.", { id: "w_ritual_taint", text: "When a ritual fails, take 1 Taint." }, { id: "s_occult_A", text: "The first full Occult success each day yields 1 Arcane evidence." }, personal("The Unwritten Footnote", "A footnote cites a book that has not been written. The shelf where it should stand is warm.", "L-TC4", "F1", "LOR", "ancient", "INT", "investigation")),
  P("inspector", "Scotland Yard Inspector", "Inspector", true, "Inspector Thaddeus Grimshaw", "A weary detective. The city files its crimes under Weather.", "L-WC2", 3, 6, [6, 5, 4, 7, 6, 5], { investigation: 3, firearms: 2 }, [pas("investigation_plus", "The Notebook", "A full success on Investigation gains one extra evidence of the site's kind."), pas("forensics_plus", "The Dead-House Eye", "A full success on Forensics gains 1 Forensic evidence.")], rite("warrant", "The Warrant", "Once an Act: gain 1 Forensic evidence, and your next test against a human foe is at +2."), "Clipped, cynical, professional.", { id: "w_hostile_infamy", text: "A failed Charm test marks you with 1 Infamy." }, { id: "s_human_f", text: "Banishing a human horror also yields 1 Forensic evidence." }, personal("The Card in the Pocket", "The dead man had your card in his pocket. You have not given your card to anyone this year.", "L-WC2", "L-WC1", "INT", "investigation", "PER", "streetwise")),
  P("surgeon", "Harley Street Surgeon", "Physician", true, "Dr. Elias Thornwood", "A black bag, a bone-saw, and hands that remember every name they have cut.", "L-MB3", 3, 8, [5, 4, 6, 6, 7, 5], { medicine: 3, forensics: 2 }, [pas("rest_plus", "Clinical Hands", "Rest restores 1 extra."), pas("medicine_heal", "Do No Harm, Mostly", "A full success on Medicine restores 1 Health.")], rite("mercy", "The Last Mercy", "Once an Act, at an Institution: restore 4 Health. At Terror 10+, lose 1 Sanity."), "Clinical, until the certificate lies.", { id: "w_heal_sanity", text: "The first time each day you restore Health by a site or rite, lose 1 Sanity." }, { id: "s_medicine", text: "Medicine tests ignore Sanity impairment." }, personal("The Certificate", "You wrote cholera. The incision says otherwise, in a hand that is not yours.", "L-MB3", "E4", "INT", "medicine", "WIL", "mesmerism")),
  P("vicar", "Tormented Anglican Vicar", "Clergy", false, "Rev. Arthur Pym", "A cracked cross and a collar loosened against the heat of an unseen flame.", "L-WC3", 3, 5, [5, 5, 6, 5, 5, 7], { occult: 3, etiquette: 2 }, [pas("ritual_reagent", "Bell and Book", "Rituals cost 1 fewer Reagent."), pas("ward_sanity", "The Door Is Shut", "Warding a site restores 1 Sanity.")], rite("bell", "Sanctus", "Once an Act: if this site is Sacred, improve it one step. Otherwise ward it."), "Prayerful, guilt-ridden, archaic.", { id: "w_occult_sanity", text: "A full Occult success at Terror 8+ costs 1 Sanity." }, { id: "s_cleanse_san", text: "A successful Cleanse restores 2 Sanity." }, personal("The Torn Page", "The prayer book opens to a page you tore out years ago. The page is wet.", "L-WC3", "L-TC2", "WIL", "occult", "CHA", "etiquette")),
  P("occultist", "Hedge Occultist", "Occultist", false, "Mordecai Vetch", "Scorched lapels. A hag-stone at his chest that glows only when you are afraid.", "L-SB3", 2, 4, [4, 4, 8, 5, 6, 7], { occult: 3, ancient: 2 }, [pas("occult_clue", "Names in the Ash", "The first full Occult success each day yields 1 Arcane evidence."), pas("ritual_reagent", "Chalk Enough", "Rituals cost 1 fewer Reagent.")], rite("ash", "Circle of Ash", "Once an Act: ward this site and gain 1 Arcane. At Terror 10+, take 1 Taint."), "Ecstatic and terrified, often in the same sentence.", { id: "w_ritual_taint", text: "When a ritual fails, take 1 Taint." }, { id: "s_taint_power", text: "At 3 or more Taint, Occult tests are at +1." }, personal("The Circle Left Open", "You closed it. At dawn it was open, and something had wiped its feet.", "L-SB3", "L-TC3", "LOR", "occult", "WIL", "occult")),
  P("urchin", "East End Street Urchin", "Urchin", true, "Tobias \"Sparrow\" Nye", "An oversized cap, a rat with opinions, and a memory older than the child.", "L-WC1", 2, 3, [6, 6, 4, 7, 5, 6], { streetwise: 4, stealth: 2 }, [pas("never_isolated_wc", "The Lane Knows Me", "You are never Isolated in Whitechapel."), pas("friendly_coin", "A Penny for the Living", "Friendly full successes pay 1 extra shilling.")], rite("bricks", "Between the Bricks", "Once an Act: move to any other site in your district. No encounter. No fare."), "Raw, phonetic, older than the mouth speaking it.", { id: "w_purse", text: "At Dawn, if you carry more than 6s in your purse, lose 1s." }, { id: "s_street", text: "+1 Streetwise on tests in London." }, personal("The Dozen", "Someone is buying children by the dozen. You know the alley. You know the price.", "L-WC1", "L-DL1", "CHA", "streetwise", "PER", "stealth")),
  P("reporter", "Fleet Street Reporter", "Reporter", false, "Margaret Quill", "A pencil behind the ear, ink on her collar, and a plain closed notebook at her chest.", "L-SB1", 3, 5, [4, 7, 5, 6, 6, 5], { investigation: 2, deception: 2, streetwise: 2 }, [pas("friendly_coin", "The Late Edition", "Friendly full successes pay 1 extra shilling."), pas("investigation_plus", "Sources", "A full success on Investigation gains extra evidence of the site's kind.")], rite("headline", "Stop the Presses", "Once an Act: gain 2 Testimony and 1 Infamy. The city reads it anyway."), "Sensational, dramatic, already writing the apology.", { id: "w_cha_complicated", text: "A complicated Charm success costs 1s." }, { id: "s_t_vp", text: "The first time each Act you hold 4 Testimony at Dawn, gain 1 Deeds and spend 1." }, personal("The Last Line", "The headline wrote itself. Your name is in the last line, and the date is tomorrow.", "L-SB1", "L-MB1", "CHA", "deception", "INT", "investigation")),
  P("officer", "Grizzled Retired Army Officer", "Officer", true, "Captain Rupert Ashdown", "Crimean greatcoat. The ranks behind him are not entirely memory.", "L-SB1", 3, 7, [8, 4, 4, 6, 4, 7], { firearms: 3, survival: 2, intimidation: 2 }, [pas("confront_hit", "Hold the Line", "Your first full success in a confrontation scores 1 extra hit."), pas("hazard_adv", "Campaign Legs", "Advantage on expedition hazards.")], rite("line", "The Command", "Once an Act: if a horror is here, score 2 hits against it. Otherwise gain 1 Standing and 1 Deeds."), "Terse. The lip stays stiff until it doesn't.", { id: "w_confront_fail", text: "Failing a confrontation round costs 1 extra Sanity." }, { id: "s_force", text: "Force tests are at +1." }, personal("The Old Password", "It still opens doors. Something on the other side salutes.", "L-SB1", "E1", "STR", "firearms", "WIL", "survival")),
  P("medium", "Spiritualist Medium", "Medium", false, "Madame Elise Vane", "A pale hand on her shoulder that the sitters insist is a trick of gaslight.", "L-SB2", 2, 4, [4, 6, 6, 7, 5, 7], { mesmerism: 3, occult: 2 }, [pas("rest_sanity", "The Quiet Sit", "Rest restores 1 extra Sanity."), pas("seduction_bond", "They Already Know You", "Hired companions start at Bond 1.")], rite("prayer", "The Other Voice", "Once an Act: recover 2 Sanity and ward this site. At Terror 10+, the ward costs 1 Sanity."), "Intimate, interrupted by people who are not in the room.", { id: "w_testimony_sanity", text: "The first Testimony you gain each day costs 1 Sanity." }, { id: "s_bond_up", text: "Shared Confidence also lifts your companion's spirit one step." }, personal("Errands for the Dead", "They have begun to use your voice. The commissions are small. For now.", "L-SB2", "L-SB4", "WIL", "mesmerism", "CHA", "seduction")),
  P("antiquarian", "Eccentric Antiquarian", "Antiquarian", false, "Mr. Barnaby Aldridge", "A loupe on a cord, and a small weeping mask at his chest.", "L-TC4", 3, 6, [4, 4, 8, 5, 7, 5], { ancient: 3, investigation: 2 }, [pas("ancient_clue", "The Free Clue", "A full success on Ancient Languages yields 1 Arcane evidence."), pas("lore_ruin", "Provenance", "+1 Lore at ruins.")], rite("catalogue", "Catalogue Raisonné", "Once an Act: gain 1 Arcane evidence, or draw a relic if you are at a ruin."), "Dry catalogue entries, growing damp.", { id: "w_relic_sanity", text: "Gaining a Whispering relic costs 1 Sanity." }, { id: "s_relic_keep", text: "When you would draw a relic and the cabinet is empty, gain 2 XP instead." }, personal("It Is Still Weeping", "The mask was dry in the catalogue. The catalogue is wrong.", "L-TC4", "E2", "LOR", "ancient", "INT", "investigation")),
  P("apothecary", "Back-Alley Apothecary", "Apothecary", false, "Mr. Cornelius Wren", "Bottles without labels, gaslight, and a black vial still waiting to be drunk.", "L-DL2", 3, 8, [5, 4, 5, 7, 7, 5], { medicine: 3, occult: 1, deception: 1, streetwise: 1 }, [pas("reagent_cheap", "The Back Shelf", "You buy Reagents for 1s."), pas("rest_plus", "A Measured Dose", "Rest restores 1 extra.")], rite("vial", "The Black Vial", "Once an Act: gain 2 Reagents and lose 1 Sanity."), "Practical, cynical, a little pharmaceutical Latin.", { id: "w_no_dose", text: "On any day you do not use a tincture, vial, or laudanum, Willpower tests are at −1." }, { id: "s_reagent_heal", text: "Spending a Reagent for a ritual restores 1 Health." }, personal("The Cure That Remembers", "It works. It also remembers every mouth it has passed through.", "L-DL2", "L-WC2", "INT", "medicine", "LOR", "occult")),
  P("agent", "Discreet Private Inquiry Agent", "Inquiry agent", true, "Mr. Jonah Pike", "A shuttered lantern and a doorway he treats as a profession.", "L-DL3", 3, 6, [5, 5, 4, 7, 6, 6], { investigation: 3, stealth: 2, deception: 1 }, [pas("investigation_plus", "Case Notes", "A full success on Investigation gains extra evidence of the site's kind."), pas("deception_clean", "No Witnesses", "Complicated Deception successes never give Infamy.")], rite("casefile", "The File Marked Private", "Once an Act: read the title of the next hidden stage of either doom, in your journal."), "Subject. Observation. Conclusion. Doubt.", { id: "w_isolated_cha", text: "While Isolated, Charm tests are at −1." }, { id: "s_stealth_decline", text: "You may decline one landing encounter a day even without Stealth 4. Horrors still see you." }, personal("Two Cities, One Man", "The client paid for a man who was seen on two docks at the same hour.", "L-DL3", "A6", "PER", "investigation", "CHA", "deception")),
  P("keeper", "Stoic Asylum Keeper", "Keeper", true, "Mr. Obadiah Stoke", "Keys, straps, and a voice that can make a ward go quiet.", "L-SB4", 3, 5, [7, 4, 4, 6, 5, 7], { intimidation: 2, medicine: 2, mesmerism: 2 }, [pas("wil_institution", "The Ward Is Listening", "+1 Willpower at Institutions."), pas("rest_sanity", "Lights Out", "Rest restores 1 extra Sanity.")], rite("keys", "Stronger Restraints", "Once an Act, at an Institution: recover 3 Sanity. At Terror 10+, also lose 1 Health."), "Dry, clinical, cracking along the keys.", { id: "w_confront_fail", text: "Failing a confrontation round costs 1 extra Sanity." }, { id: "s_horror_adv", text: "Advantage on the horror check that opens a confrontation." }, personal("The Combination", "A patient recited a lock you have never owned. The lock, somewhere, opened.", "L-SB4", "L-SB3", "WIL", "mesmerism", "STR", "intimidation")),
  P(
    "smuggler",
    "Wily Thames Smuggler",
    "Smuggler",
    false,
    "Mrs. Nell Tarrant",
    "Oilskins, a wherry, and a superstition for every bend in the river.",
    "L-DL3",
    3,
    6,
    [6, 5, 5, 7, 5, 4],
    { streetwise: 4, stealth: 2, navigation: 2, survival: 1, deception: 1 },
    [pas("river_free", "Known to the Watermen", "River and packet legs are free and cost 1 fewer Hour."), pas("friendly_coin", "A Cut of the Cargo", "Friendly full successes pay 1 extra shilling.")],
    rite("tide", "Night Tide", "Once an Act: your next steamship or packet costs no fare and 1 fewer Hour."),
    "Cockney, pragmatic, never the first to name a thing.",
    { id: "w_voyage_sanity", text: "Each time you come ashore from overnight travel, lose 1 Sanity." },
    { id: "s_hazard_pass", text: "Expedition hazards pass automatically." },
    personal("The Crate That Breathed", "It was addressed to you. The clerk swears he did not write the name.", "L-DL1", "E10", "PER", "navigation", "CHA", "streetwise"),
  ),
  P("darling", "Society Darling", "Darling", true, "Miss Lavinia Croft", "Pearls, a fan, and a smile that sometimes smiles back a moment late.", "L-MB1", 4, 10, [3, 8, 5, 5, 5, 5], { etiquette: 3, seduction: 2, deception: 2 }, [pas("society_standing", "The Room Agrees", "A full Charm success at a Society site grants 1 Standing."), pas("friendly_coin", "Favours", "Friendly full successes pay 1 extra shilling.")], rite("room", "One Must Circulate", "Once an Act: set this area's Mood to Hopeful, unless it is Corrupted or Sanctified. At Terror 10+, lose 1 Sanity."), "Witty, arch, and increasingly careful.", { id: "w_cha_complicated", text: "A complicated Charm success costs 1s." }, { id: "s_society_cha", text: "+1 Charm at Society sites." }, personal("The Fourth House", "Three houses have closed their doors. The fourth sent a carriage without a driver.", "L-MB1", "L-MB2", "CHA", "etiquette", "INT", "investigation")),
  P("novelist", "Gothic Novelist", "Novelist", false, "Mrs. Eleanor Drury", "A raven-feather quill at her breast, and ink that will not stop running.", "L-TC2", 2, 5, [4, 5, 7, 6, 6, 7], { ancient: 1, occult: 2, deception: 2 }, [pas("lore_ruin", "Field Notes", "+1 Lore at ruins."), pas("ancient_clue", "A Line in the Margin", "A full success on Ancient Languages yields 1 Arcane evidence.")], rite("chapter", "A Chapter the Fog Wrote", "Once an Act: gain 1 Arcane and 1 Testimony. At Terror 10+, lose 1 Sanity."), "Literary, florid, no longer sure who holds the pen.", { id: "w_natural12", text: "A natural 12 lets the city slip, even below Terror 10." }, { id: "s_journal_xp", text: "The first time each day you gain Standing or a Contact, or grow a Bond, gain 1 XP." }, personal("The Chapter You Didn't Write", "It is in your hand. The prose is better than yours. The ending is your name.", "L-TC2", "E5", "LOR", "occult", "CHA", "deception")),
  P("barrister", "Shadowed Barrister", "Barrister", false, "Mr. Crispin Holt", "Horsehair, a gown, and a gavel's shadow that has too many teeth.", "L-TC1", 3, 8, [4, 6, 6, 5, 7, 5], { deception: 2, etiquette: 2, investigation: 1 }, [pas("deception_clean", "Without Prejudice", "Complicated Deception successes never give Infamy."), pas("society_standing", "Learned Counsel", "A full Charm success at a Society site grants 1 Standing.")], rite("gavel", "In the Matter of the Fog", "Once an Act: remove 1 Infamy, or gain 1 Standing if you have none here."), "Precise. Everything is a matter of record.", { id: "w_law", text: "A failed Deception test gives 1 Infamy." }, { id: "s_bank_vp", text: "If you end an Act with 10s or more in the vault, gain 1 Deeds." }, personal("Crown Against the Fog", "The brief is sealed with a star. The hearing is set for a day that may not happen.", "L-TC1", "L-TC4", "INT", "investigation", "CHA", "etiquette")),
  P("siren", "Music Hall Siren", "Siren", false, "Miss Delphine Marsh", "Limelight, and a balcony that applauds whether or not she has sung.", "L-SB2", 3, 6, [4, 8, 4, 6, 5, 6], { seduction: 3, deception: 2, streetwise: 1 }, [pas("seduction_bond", "They Lean In", "Hired companions start at Bond 1."), pas("society_standing", "Encore", "A full Charm success at a Society site grants 1 Standing.")], rite("portrait", "The Bow", "Once an Act: gain 2s and 1 Standing in this area. At Terror 8+, also lose 1 Sanity."), "Lyrical, theatrical, listening for hands.", { id: "w_testimony_sanity", text: "The first Testimony you gain each day costs 1 Sanity." }, { id: "s_society_cha", text: "+1 Charm at Society sites." }, personal("No Hands", "Something in the balcony clapped. You took the bow anyway.", "L-SB2", "L-MB1", "CHA", "seduction", "INT", "deception")),
  P("strongman", "Thames Dock Strongman", "Strongman", true, "Bartholomew Rook", "Bare forearms, a chain, and a politeness he saves for the river.", "L-DL3", 2, 8, [8, 4, 5, 5, 5, 5], { intimidation: 3, survival: 2, streetwise: 2, firearms: 1 }, [pas("soak", "I'll Take That", "Once a day, ignore up to 2 Health loss from a single effect."), pas("confront_hit", "The First Blow", "Your first full success in a confrontation scores 1 extra hit.")], rite("brawn", "I Answer", "Once an Act: restore 3 Health and gain 1 Standing here."), "Gruff, then unexpectedly like a hymn.", { id: "w_purse", text: "At Dawn, if your purse holds more than 6s, lose 1s to old debts." }, { id: "s_force", text: "Force tests are at +1." }, personal("The River Asked", "It asked your name. You answered. You always answer. It has started answering back.", "L-DL3", "L-DL1", "STR", "intimidation", "WIL", "survival")),
  P(
    "captain",
    "Cursed Naval Captain",
    "Captain",
    true,
    "Captain Josiah Keel",
    "A sextant, salt on the cuffs, and a crew of shadows who still take watches.",
    "L-DL1",
    3,
    4,
    [5, 5, 4, 7, 5, 7],
    { navigation: 3, survival: 2, firearms: 2, investigation: 1, ancient: 1 },
    [
      pas("steam_cut", "A Captain's Papers", "Steamship legs cost 1 fewer Hour and 1s less."),
      pas("hazard_adv", "Ice and Cape", "Advantage on expedition hazards."),
    ],
    rite("anchor", "Safe Anchorage", "Once an Act: you are Safe tonight wherever you stand, and you ignore the Night Roll."),
    "A ship's log. Formal, until the latitude fails.",
    { id: "w_voyage_sanity", text: "Each time you come ashore from overnight travel, lose 1 Sanity." },
    { id: "s_polar", text: "Polar sites never leave you Isolated, and their hazards are one step easier." },
    personal("Latitude Unknown", "The stars are wrong. They know the name of your ship anyway.", "L-DL1", "P1", "INT", "navigation", "WIL", "survival"),
  ),
  P(
    "aristocrat",
    "Disgraced Aristocrat",
    "Aristocrat",
    false,
    "Lady Honoria Ashcombe",
    "Faded silk and jet. The ancestor behind her has begun to watch the door.",
    "L-MB2",
    4,
    12,
    [4, 7, 6, 5, 5, 5],
    { etiquette: 3, deception: 1 },
    [
      pas("society_standing", "The Name Still Opens", "A full Charm success at a Society site grants 1 Standing."),
      pas("friendly_coin", "Old Money", "Friendly full successes pay 1 extra shilling."),
    ],
    rite("handshake", "The Entail", "Once an Act: draw an extra commission into your hand if you have room, and gain 2s."),
    "Elegant, bitter, toasted to the dead and to herself.",
    { id: "w_mayfair", text: "If you end an Act with no Standing in Mayfair, lose 1 Deeds." },
    { id: "s_purse", text: "At Dawn, if your purse is under 3s, gain 1s from an old account." },
    personal("The Heir Who Wrote Back", "The entail names a man ninety years dead. His letter is in this morning's post.", "L-MB2", "E2", "CHA", "etiquette", "INT", "investigation"),
  ),
];

export const QUICK_STUDY_TEXT =
  "Training Investigation, Forensics, Medicine, Navigation, Ancient Languages or Occult Rituals costs you 1 Experience less (minimum 1; never more than 1 Experience off from all sources).";

export const TRAITS: TraitDef[] = [
  { id: "steady", name: "Steady Hands", kind: "boon", text: "Medicine tests ignore Sanity impairment." },
  { id: "owl", name: "Night Owl", kind: "boon", text: "+1 Perception after dark." },
  { id: "faces", name: "Never Forgets a Face", kind: "boon", text: "Once an Act, the first Expose success counts as two." },
  { id: "lies", name: "Can Taste Lies", kind: "boon", text: "+1 Investigation." },
  { id: "hour", name: "Always Knows the Hour", kind: "boon", text: "+1 Hour on the first day of each Act." },
  { id: "cold", name: "Feels Cold Near the Supernatural", kind: "quirk", text: "You may stop a journey one leg early if a horror waits, and be refunded that leg." },
  { id: "dead", name: "Speaks to the Dead", kind: "quirk", text: "+1 Testimony at a Necropolis. At Terror 8+, that also costs 1 Sanity." },
  { id: "dreams", name: "Dreams of the Drowning Man", kind: "quirk", text: "On a Night Roll of 1–5, lose 1 Sanity." },
  { id: "mirror", name: "Cannot Stand Their Reflection", kind: "quirk", text: "−1 Willpower at sites of water or mirrors." },
  { id: "older", name: "Their Reflection Shows Them Older", kind: "quirk", text: "Maximum Health −1. +1 on horror checks." },
  { id: "marked", name: "Marked by the Fog", kind: "bane", text: "If you are Exposed at Night, a d6 of 1–2 raises a Fog-Wraith." },
  { id: "laudanum", name: "Laudanum Dependence", kind: "bane", text: "−1 Willpower on any day you have not taken a dose." },
  { id: "shock", name: "Shell-Shock", kind: "bane", text: "−1 Willpower in a lightning storm." },
  { id: "sleep", name: "Sleepwalker", kind: "bane", text: "At Terror 10+, a d6 of 1 after the Night Roll walks you to a connected site." },
  { id: "sm-river", name: "River-Strong", kind: "boon", band: 1, calling: "strongman", names: [{ skill: "navigation" }], text: "+1 Navigation in Docks & Limehouse and in Southwark." },
  { id: "sm-jaw", name: "Lantern-Jawed Calm", kind: "boon", band: 2, calling: "strongman", names: [{ stat: "STR" }, { stat: "WIL" }], text: "Once a day, take the Horror check with Strength alone instead of Willpower. It cannot become an automatic Full Success." },
  { id: "sm-dock", name: "Dockside Reputation", kind: "boon", band: 2, calling: "strongman", names: [{ skill: "streetwise" }, { skill: "navigation" }], text: "Once a day, reroll a failed Streetwise or Navigation test." },
  { id: "sm-mule", name: "Pack Mule", kind: "boon", band: 1, calling: "strongman", text: "Carry up to 5 Items." },
  { id: "sm-owl", name: "Night Owl", kind: "boon", band: 1, calling: "strongman", names: [{ stat: "PER" }], text: "+1 Perception after dark." },
  { id: "sm-read", name: "Can't Read Well", kind: "bane", band: 1, calling: "strongman", names: [{ skill: "ancient" }], text: "−1 Ancient Languages." },
  { id: "sm-rivercall", name: "The River Calls", kind: "bane", band: 1, calling: "strongman", text: "Ending the night at a Port or the Thames Foreshore, roll a d6. On 1–3 lose 1 Sanity, or 2 at Terror 10+." },
  { id: "sm-tread", name: "Heavy Tread", kind: "bane", band: 2, calling: "strongman", names: [{ skill: "stealth" }], text: "You cannot Evade, and you cannot decline a landing Encounter." },
  { id: "sm-debt", name: "In Debt: Docks & Limehouse", kind: "bane", band: 1, calling: "strongman", text: "Market prices are +1s in Docks & Limehouse." },
  { id: "sm-peelers", name: "Known to the Peelers: Whitechapel", kind: "bane", band: 2, calling: "strongman", text: "Start with 1 Infamy in Whitechapel." },
  { id: "dl-hounds", name: "Riding to Hounds", kind: "boon", band: 1, calling: "darling", names: [{ skill: "firearms" }, { skill: "survival" }], text: "+1 Firearms and +1 Survival & Tracking outside London." },
  { id: "dl-latin", name: "Finishing-School Latin", kind: "boon", band: 1, calling: "darling", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at Society and Institution sites." },
  { id: "dl-diary", name: "Diary of Every Ball", kind: "boon", band: 2, calling: "darling", names: [{ skill: "forensics" }], text: "Once an Act, at a Society site, gain 1 Forensic clue." },
  { id: "dl-quick", name: "Quick Study", kind: "boon", band: 2, calling: "darling", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "dl-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "darling", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "dl-press", name: "Followed by the Press", kind: "bane", band: 1, calling: "darling", names: [{ stat: "CHA" }], text: "The first failed Charm test each Act loses 1 Standing there, or +1 Infamy if Standing is already at the floor." },
  { id: "dl-season", name: "The Season's Calendar", kind: "bane", band: 2, calling: "darling", text: "On Days 1, 4, and 7, the first action must be at a Society site, or lose 1 Mayfair Standing." },
  { id: "dl-debts", name: "Debts of the Season", kind: "bane", band: 2, calling: "darling", text: "Income −1 until Mayfair Standing is 3." },
  { id: "dl-delicate", name: "Delicate Constitution", kind: "bane", band: 1, calling: "darling", text: "Walks cost +1 Hour unless you take a cab." },
  { id: "dl-mirror", name: "Cannot Stand Their Own Reflection", kind: "bane", band: 1, calling: "darling", names: [{ stat: "WIL" }], text: "−1 Willpower at Ports, the Foreshore, a Cistern, and the Salon." },
  { id: "in-surgeon", name: "Police Surgeon's Friend", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "forensics" }], text: "+1 Forensics at an Institution or a Necropolis." },
  { id: "in-cult", name: "Cult Files", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "occult" }], text: "+1 Occult Rituals against a human manifestation or an antagonist." },
  { id: "in-collar", name: "Collar and Cuffs", kind: "boon", band: 2, calling: "inspector", names: [{ stat: "STR" }], text: "Once a day, reroll a failed Strength test against a human." },
  { id: "in-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "inspector", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "in-quick", name: "Quick Study", kind: "boon", band: 2, calling: "inspector", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "in-tunnel", name: "Tunnel Vision", kind: "bane", band: 1, calling: "inspector", names: [{ stat: "PER" }], text: "−1 Perception outside London." },
  { id: "in-paper", name: "Paper Trail", kind: "bane", band: 2, calling: "inspector", text: "Using the Warrant Card costs 1 extra Hour." },
  { id: "in-widow", name: "The Widow's Pension", kind: "bane", band: 1, calling: "inspector", text: "On the first Dawn of each Act, pay 1s or lose 1 Sanity." },
  { id: "in-sleep", name: "Sleepwalker", kind: "bane", band: 1, calling: "inspector", text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays." },
  { id: "in-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "inspector", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "ur-cat", name: "Climbs Like a Cat", kind: "boon", band: 1, calling: "urchin", names: [{ stat: "STR" }, { skill: "survival" }], text: "+1 Survival & Tracking when the test uses Strength. It shows only on that approach." },
  { id: "ur-alley", name: "Knows Every Alley", kind: "boon", band: 1, calling: "urchin", names: [{ skill: "navigation" }], text: "+1 Navigation in London. The bonus never counts as Navigation 4." },
  { id: "ur-penny", name: "Penny-Dreadful Charms", kind: "boon", band: 2, calling: "urchin", names: [{ skill: "occult" }], text: "Once a day, reroll a failed Occult Rituals test at a Rookery or a Necropolis." },
  { id: "ur-lies", name: "Can Taste Lies", kind: "boon", band: 1, calling: "urchin", names: [{ skill: "investigation" }], text: "+1 Investigation against a human." },
  { id: "ur-hour", name: "Always Knows the Hour", kind: "boon", band: 2, calling: "urchin", text: "+1 Hour on the first day of each Act." },
  { id: "ur-jumps", name: "Jumps at Shadows", kind: "bane", band: 1, calling: "urchin", names: [{ skill: "stealth" }], text: "−1 Stealth after dark." },
  { id: "ur-doss", name: "Doss-House Thief", kind: "bane", band: 2, calling: "urchin", text: "Lodging at the Rookery rolls a d6. On 1–2, lose 1s or one chosen item." },
  { id: "ur-work", name: "The Workhouse Smell", kind: "bane", band: 2, calling: "urchin", text: "The first action each day at an Institution costs 1 Sanity." },
  { id: "ur-debt", name: "In Debt: Whitechapel", kind: "bane", band: 1, calling: "urchin", text: "Market prices are +1s in Whitechapel." },
  { id: "ur-sleep", name: "Sleepwalker", kind: "bane", band: 1, calling: "urchin", text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays." },
  { id: "of-ground", name: "Read the Ground", kind: "boon", band: 1, calling: "officer", names: [{ skill: "navigation" }], text: "+1 Navigation outside London, except on an expedition hazard." },
  { id: "of-tatar", name: "The Tatar Inscriptions", kind: "boon", band: 1, calling: "officer", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at a Ruin or a Sacred site." },
  { id: "of-nights", name: "Scutari Nights", kind: "boon", band: 2, calling: "officer", names: [{ skill: "medicine" }], text: "Once a day, reroll a failed Medicine test." },
  { id: "of-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "officer", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "of-quick", name: "Quick Study", kind: "boon", band: 2, calling: "officer", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "of-shock", name: "Shell-Shock", kind: "bane", band: 1, calling: "officer", names: [{ stat: "WIL" }], text: "−1 Willpower in a lightning storm." },
  { id: "of-retreat", name: "Never Retreat", kind: "bane", band: 2, calling: "officer", text: "You cannot Evade in a confrontation. The approach stays, greyed, labelled Never Retreat." },
  { id: "of-men", name: "The Men He Lost", kind: "bane", band: 1, calling: "officer", text: "Using The Command costs 1 Sanity." },
  { id: "of-half", name: "Half-Pay and Mess Bills", kind: "bane", band: 1, calling: "officer", text: "At the end of each Act, pay 1s or lose 1 Standing in Mayfair." },
  { id: "of-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "officer", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "ag-plaster", name: "Plaster Casts", kind: "boon", band: 1, calling: "agent", names: [{ skill: "forensics" }], text: "+1 Forensics against a human." },
  { id: "ag-pistol", name: "Pocket Pistol", kind: "boon", band: 1, calling: "agent", names: [{ skill: "firearms" }], text: "+1 Firearms." },
  { id: "ag-honey", name: "Honey and Gin", kind: "boon", band: 2, calling: "agent", names: [{ skill: "seduction" }, { skill: "streetwise" }], text: "Once a day, reroll a failed Seduction or Streetwise test. It reads the skill actually tested, not a Deception swap." },
  { id: "ag-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "agent", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "ag-hour", name: "Always Knows the Hour", kind: "boon", band: 2, calling: "agent", text: "+1 Hour on the first day of each Act." },
  { id: "ag-keyholes", name: "Seen at Too Many Keyholes", kind: "bane", band: 1, calling: "agent", names: [{ skill: "investigation" }], text: "−1 Investigation on Encounter tests at Society sites. Never on a Personal thread." },
  { id: "ag-shadow", name: "Shadowed in Turn", kind: "bane", band: 2, calling: "agent", text: "Each Shadowing use rolls a d6. On 1–2 you are spotted and gain no Expose success." },
  { id: "ag-private", name: "Keeps His Nightmares Private", kind: "bane", band: 1, calling: "agent", text: "You cannot recover Sanity from Companions, other investigators, or Calm the Raving. Items, Rest, and lodging still heal." },
  { id: "ag-debt", name: "In Debt: Whitechapel", kind: "bane", band: 1, calling: "agent", text: "Market prices are +1s in Whitechapel. This debt is not Infamy." },
  { id: "ag-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "agent", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "kp-hold", name: "A Keeper's Hold", kind: "boon", band: 1, calling: "keeper", names: [{ skill: "intimidation" }], text: "+1 Intimidation against a human." },
  { id: "kp-scribble", name: "The Patients' Scribblings", kind: "boon", band: 1, calling: "keeper", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at an Institution." },
  { id: "kp-case", name: "Casebook of the Mad", kind: "boon", band: 2, calling: "keeper", text: "Once an Act, after you banish a manifestation, gain 1 Forensic clue." },
  { id: "kp-lies", name: "Can Taste Lies", kind: "boon", band: 1, calling: "keeper", names: [{ skill: "investigation" }], text: "+1 Investigation against a human." },
  { id: "kp-quick", name: "Quick Study", kind: "boon", band: 2, calling: "keeper", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "kp-quiet", name: "The Quiet Ward", kind: "bane", band: 1, calling: "keeper", names: [{ stat: "WIL" }], text: "−1 Willpower at an Abandoned site." },
  { id: "kp-bethlem", name: "Bound to Bethlem", kind: "bane", band: 2, calling: "keeper", text: "On Days 1, 4, and 7, the first action must be at an Institution, or lose 1 Standing in Southwark." },
  { id: "kp-home", name: "Carries the Madness Home", kind: "bane", band: 2, calling: "keeper", text: "Each time you use Calm the Raving, lose 1 Sanity after it resolves." },
  { id: "kp-sleep", name: "Sleepwalker", kind: "bane", band: 1, calling: "keeper", text: "At Terror 10+, after the Night Roll, a d6 of 1 walks you to a random connected site. No encounter. The lodging already taken stays." },
  { id: "kp-debt", name: "In Debt: Southwark", kind: "bane", band: 1, calling: "keeper", text: "Market prices are +1s in Southwark. This debt is not Infamy." },
  { id: "hs-saw", name: "Bone-Saw", kind: "boon", band: 1, calling: "surgeon", names: [{ skill: "intimidation" }], text: "+1 to Intimidation scores when you test it with Strength." },
  { id: "hs-lesson", name: "The Dead-House Lesson", kind: "boon", band: 1, calling: "surgeon", names: [{ skill: "occult" }], text: "+1 to Occult Rituals scores on Cleanse tests. Never on Treat the Site." },
  { id: "hs-bed", name: "Bedside Manner", kind: "boon", band: 2, calling: "surgeon", names: [{ skill: "etiquette" }, { skill: "seduction" }], text: "Once a day, reroll a failed Etiquette or Seduction test." },
  { id: "hs-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "surgeon", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "hs-quick", name: "Quick Study", kind: "boon", band: 2, calling: "surgeon", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "hs-nerves", name: "Operating-Theatre Nerves", kind: "bane", band: 1, calling: "surgeon", names: [{ skill: "medicine" }], text: "−1 to Medicine scores at Institution sites." },
  { id: "hs-voice", name: "The Patient's Voice", kind: "bane", band: 1, calling: "surgeon", text: "Someone you could not save still speaks on the nights Terror rises." },
  { id: "hs-wait", name: "Waiting Room Full", kind: "bane", band: 2, calling: "surgeon", text: "Each time you heal Health at an Institution action, that action costs 1 more Hour. Not Rest, Items, or Companions." },
  { id: "hs-debt", name: "In Debt: Mayfair & Belgravia", kind: "bane", band: 1, calling: "surgeon", text: "Market prices are +1s in Mayfair & Belgravia. This debt is not Infamy." },
  { id: "hs-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "surgeon", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "cp-gun", name: "Gun-Deck Drill", kind: "boon", band: 1, calling: "captain", names: [{ skill: "firearms" }], text: "+1 to Firearms scores in Confrontations." },
  { id: "cp-pidgin", name: "Pidgin and Pitch", kind: "boon", band: 1, calling: "captain", names: [{ skill: "ancient" }], text: "+1 to Ancient Languages scores at Port and Ruin sites." },
  { id: "cp-log", name: "Log-Book Habit", kind: "boon", band: 2, calling: "captain", names: [{ stat: "INT" }, { skill: "investigation" }], text: "Once a day, reroll a failed Intelligence + Investigation test." },
  { id: "cp-mule", name: "Pack Mule", kind: "boon", band: 1, calling: "captain", text: "Carry up to 5 Items." },
  { id: "cp-quick", name: "Quick Study", kind: "boon", band: 2, calling: "captain", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "cp-legs", name: "Sea-Legs on Land", kind: "bane", band: 1, calling: "captain", names: [{ stat: "PER" }], text: "−1 to Perception scores at Society and Institution sites." },
  { id: "cp-scurvy", name: "Scurvy Gums", kind: "bane", band: 1, calling: "captain", text: "When you Rest to recover Health, recover 1 less, and never below 1." },
  { id: "cp-harbour", name: "Harbour Dues", kind: "bane", band: 2, calling: "captain", text: "At the end of each Act, Harbour Dues. Pay 2s, or lose 1 Standing in Docks & Limehouse. Pay 3s when Terror is 10 or more." },
  { id: "cp-delicate", name: "Delicate Constitution", kind: "bane", band: 1, calling: "captain", text: "Walks cost +1 Hour unless you take a cab." },
  { id: "cp-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "captain", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "sg-wherry", name: "The Wherry's Back", kind: "boon", band: 1, calling: "smuggler", names: [{ skill: "survival" }], text: "+1 to Survival & Tracking scores when you test it with Strength." },
  { id: "sg-tide", name: "Tide-Tables by Heart", kind: "boon", band: 1, calling: "smuggler", names: [{ skill: "navigation" }], text: "+1 to Navigation scores when you test it with Intelligence." },
  { id: "sg-patter", name: "Smuggler's Patter", kind: "boon", band: 2, calling: "smuggler", names: [{ stat: "CHA" }, { skill: "deception" }], text: "Once per Day, reroll a failed Charm + Deception test." },
  { id: "sg-face", name: "Never Forgets a Face", kind: "boon", band: 1, calling: "smuggler", text: "Once an Act, peek an antagonist's or a companion's secret." },
  { id: "sg-quick", name: "Quick Study", kind: "boon", band: 2, calling: "smuggler", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "sg-customs", name: "Customs Men Know That Face", kind: "bane", band: 1, calling: "smuggler", names: [{ skill: "stealth" }], text: "−1 to Stealth scores at Port Sites." },
  { id: "sg-rent", name: "Rent for the Quay", kind: "bane", band: 1, calling: "smuggler", text: "The first time each Act you lodge free at a Port or Rookery Site through Streetwise 4, pay 1s." },
  { id: "sg-excise", name: "Excise Cutter", kind: "bane", band: 2, calling: "smuggler", text: "The first time each Act you take a River leg, the excise cutter stops you: that leg costs 1 Hour more. When Terror is 10 or more, it costs 2 Hours more." },
  { id: "sg-debt", name: "In Debt: Southwark", kind: "bane", band: 1, calling: "smuggler", text: "Market prices are +1s in Southwark. This debt is not Infamy." },
  { id: "sg-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "smuggler", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "ap-latin", name: "Apothecary's Latin", kind: "boon", band: 1, calling: "apothecary", names: [{ skill: "occult" }], text: "+1 to Occult Rituals scores when you test it with Lore." },
  { id: "ap-grip", name: "Gatherer's Grip", kind: "boon", band: 1, calling: "apothecary", names: [{ skill: "survival" }], text: "+1 to Survival & Tracking scores at Necropolis and Wilderness Sites." },
  { id: "ap-name", name: "A Good Name in the Back Alleys", kind: "boon", band: 2, calling: "apothecary", names: [{ stat: "CHA" }, { skill: "streetwise" }], text: "Once per Day, reroll a failed Charm + Streetwise test." },
  { id: "ap-mule", name: "Pack Mule", kind: "boon", band: 1, calling: "apothecary", text: "Carry up to 5 Items." },
  { id: "ap-quick", name: "Quick Study", kind: "boon", band: 2, calling: "apothecary", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "ap-unlicensed", name: "Unlicensed", kind: "bane", band: 1, calling: "apothecary", names: [{ skill: "medicine" }], text: "−1 to Medicine scores at Institution and Society Sites." },
  { id: "ap-tick", name: "Sells on Tick", kind: "bane", band: 1, calling: "apothecary", text: "The first Friendly Encounter full success each Day pays 1s less (minimum 0)." },
  { id: "ap-batch", name: "A Bad Batch", kind: "bane", band: 2, calling: "apothecary", text: "Each time you spend Reagents on a Ritual, roll a d6, and on 1–2 lose 1 Sanity. When Terror is 10 or more, on 1–3." },
  { id: "ap-debt", name: "In Debt: Docks & Limehouse", kind: "bane", band: 1, calling: "apothecary", text: "Market prices are +1s in Docks & Limehouse. This debt is not Infamy." },
  { id: "ap-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "apothecary", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "sc-folio", name: "Annotated Folio", kind: "boon", band: 1, calling: "scholar", names: [{ skill: "occult" }], text: "+1 Occult Rituals at an Institution or Ruin." },
  { id: "sc-don", name: "Senior Common Room", kind: "boon", band: 1, calling: "scholar", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Society and Institution sites." },
  { id: "sc-lamp", name: "Midnight Oil", kind: "boon", band: 1, calling: "scholar", names: [{ stat: "PER" }], text: "+1 Perception after dark (2 Hours or fewer)." },
  { id: "sc-ironwill", name: "Stoic Latinist", kind: "boon", band: 2, calling: "scholar", names: [{ stat: "WIL" }], text: "Once a day, reroll a failed Willpower test." },
  { id: "sc-quick", name: "Quick Study", kind: "boon", band: 2, calling: "scholar", names: [{ skill: "investigation" }, { skill: "forensics" }, { skill: "navigation" }], text: QUICK_STUDY_TEXT },
  { id: "sc-index", name: "Cross-Referenced Index", kind: "boon", band: 1, calling: "scholar", text: "Once a day, gaining Testimony at an Institution also yields +1s." },
  { id: "sc-corresp", name: "Continental Correspondent", kind: "boon", band: 1, calling: "scholar", names: [{ skill: "navigation" }], text: "+1 Navigation on overseas or chart tests." },
  { id: "sc-salts", name: "Shelf of Curiosities", kind: "boon", band: 2, calling: "scholar", text: "Carry up to 5 Items, and Reagents cost 1s less at Institutions." },
  { id: "sc-fragile", name: "Library-Pale", kind: "bane", band: 1, calling: "scholar", names: [{ stat: "STR" }], text: "−1 Strength on physical confrontations and brawls." },
  { id: "sc-absent", name: "Absent-Minded", kind: "bane", band: 1, calling: "scholar", names: [{ stat: "PER" }], text: "−1 Perception at Rookery and Port sites." },
  { id: "sc-dust", name: "Asthmatic Cough", kind: "bane", band: 1, calling: "scholar", names: [{ skill: "stealth" }], text: "−1 Stealth at damp or underground sites (Foreshore, Ruin, Necropolis)." },
  { id: "sc-pedantic", name: "Pedantic Manner", kind: "bane", band: 1, calling: "scholar", names: [{ stat: "CHA" }], text: "−1 Charm at Rookery and Port sites." },
  { id: "sc-debt", name: "Bookseller's Tab", kind: "bane", band: 1, calling: "scholar", text: "Market prices are +1s in The City." },
  { id: "sc-margins", name: "The Margins Answer Back", kind: "bane", band: 2, calling: "scholar", text: "At Terror 8+, your first Arcane gain each day costs 1 Sanity." },
  { id: "sc-censure", name: "Censured by the Dean", kind: "bane", band: 2, calling: "scholar", text: "Start with 1 Infamy in The City." },
  { id: "sc-sleepless", name: "Nocturnal Footnotes", kind: "bane", band: 2, calling: "scholar", text: "On a Night Roll of 1–5, lose 1 Sanity." },
  { id: "in-beat", name: "Old Beat Copper", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "streetwise" }], text: "+1 Streetwise in Whitechapel and Southwark." },
  { id: "in-whistle", name: "Peeler's Whistle", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "intimidation" }], text: "+1 Intimidation against human foes and street threats." },
  { id: "in-casefile", name: "Cold-Case Memory", kind: "boon", band: 2, calling: "inspector", names: [{ stat: "INT" }], text: "Once a day, reroll a failed Forensics or Intelligence test." },
  { id: "in-bottle", name: "Desk-Drawer Gin", kind: "bane", band: 1, calling: "inspector", names: [{ stat: "WIL" }], text: "−1 Willpower on horror checks at Terror 8+." },
  { id: "in-press", name: "Hounded by Fleet Street", kind: "bane", band: 1, calling: "inspector", names: [{ stat: "CHA" }], text: "−1 Charm at Society sites." },
  { id: "in-grudge", name: "Suspended Without Pay", kind: "bane", band: 2, calling: "inspector", text: "Dawn income is 1s lower (minimum 1s)." },
  { id: "hs-ether", name: "Ether & Sponge", kind: "boon", band: 1, calling: "surgeon", names: [{ skill: "forensics" }], text: "+1 Forensics at Institutions and Necropolises." },
  { id: "hs-bedside", name: "Bedside Composure", kind: "boon", band: 1, calling: "surgeon", names: [{ stat: "CHA" }], text: "+1 Charm at Institutions and with distressed witnesses." },
  { id: "hs-scalpel", name: "Anatomical Precision", kind: "boon", band: 2, calling: "surgeon", names: [{ stat: "PER" }], text: "Once a day, reroll a failed Perception or Forensics test." },
  { id: "hs-tremor", name: "Post-Mortem Tremor", kind: "bane", band: 1, calling: "surgeon", names: [{ stat: "STR" }], text: "−1 Strength in physical confrontations." },
  { id: "hs-laud", name: "Self-Prescribed Tincture", kind: "bane", band: 2, calling: "surgeon", text: "−1 Willpower on any day you have not restored Health or taken Laudanum." },
  { id: "hs-gossip", name: "Struck from the Register", kind: "bane", band: 2, calling: "surgeon", text: "Start with 1 Infamy in Mayfair & Belgravia." },
  { id: "vc-parish", name: "Parish Shepherd", kind: "boon", band: 1, calling: "vicar", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Sacred sites and in Whitechapel." },
  { id: "vc-latin", name: "Seminary Greek & Latin", kind: "boon", band: 1, calling: "vicar", names: [{ skill: "ancient" }], text: "+1 Ancient Languages on inscriptions and scripture." },
  { id: "vc-alms", name: "Alms-Box Keeper", kind: "boon", band: 1, calling: "vicar", text: "Friendly full successes at Sacred sites also restore 1 Sanity." },
  { id: "vc-pulpit", name: "Voice from the Pulpit", kind: "boon", band: 2, calling: "vicar", names: [{ stat: "CHA" }], text: "Once a day, reroll a failed Charm or Etiquette test." },
  { id: "vc-quick", name: "Quick Study", kind: "boon", band: 2, calling: "vicar", names: [{ skill: "ancient" }, { skill: "investigation" }, { skill: "medicine" }], text: QUICK_STUDY_TEXT },
  { id: "vc-censer", name: "Consecrated Censer", kind: "boon", band: 1, calling: "vicar", text: "Once per Act, warding a site also awards +1 Deeds." },
  { id: "vc-vigil", name: "Night-Watch Prayer", kind: "boon", band: 1, calling: "vicar", names: [{ stat: "PER" }], text: "+1 Perception after dark (2 Hours or fewer)." },
  { id: "vc-confess", name: "Sealed Confessional", kind: "boon", band: 2, calling: "vicar", names: [{ skill: "investigation" }], text: "Once a day, a full success on Investigation or Etiquette yields +1 Testimony." },
  { id: "vc-guilt", name: "Unforgiven Sermon", kind: "bane", band: 1, calling: "vicar", names: [{ stat: "CHA" }], text: "−1 Charm at Society sites." },
  { id: "vc-vow", name: "Vow of Thrift", kind: "bane", band: 1, calling: "vicar", text: "Dawn income is 1s lower (minimum 1s)." },
  { id: "vc-frail", name: "Fasting-Thin", kind: "bane", band: 1, calling: "vicar", names: [{ stat: "STR" }], text: "−1 Strength on physical tests." },
  { id: "vc-rookery", name: "Marked Collar", kind: "bane", band: 1, calling: "vicar", names: [{ skill: "stealth" }], text: "−1 Stealth in Rookeries and Ports." },
  { id: "vc-bishop", name: "The Bishop's Displeasure", kind: "bane", band: 1, calling: "vicar", text: "Market prices are +1s in Mayfair & Belgravia." },
  { id: "vc-doubt", name: "Crisis of Faith", kind: "bane", band: 2, calling: "vicar", text: "At Terror 10+, your first failed roll each day costs 1 extra Sanity." },
  { id: "vc-nightmare", name: "Ashen Vestments", kind: "bane", band: 2, calling: "vicar", text: "On a Night Roll of 1–5, lose 1 Sanity." },
  { id: "vc-scandal", name: "Whispered Scandal", kind: "bane", band: 2, calling: "vicar", text: "Start with 1 Infamy in Whitechapel." },
  { id: "oc-herbs", name: "Hedgerow Apothecary", kind: "boon", band: 1, calling: "occultist", text: "Buy Reagents for 1s less (minimum 1s)." },
  { id: "oc-sigil", name: "Chalk-Smudged Fingers", kind: "boon", band: 1, calling: "occultist", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at Ruins and Necropolises." },
  { id: "oc-omen", name: "Crows on the Sill", kind: "boon", band: 1, calling: "occultist", names: [{ stat: "PER" }], text: "+1 Perception at Blighted or Infested sites." },
  { id: "oc-shadow", name: "Back-Door Conjurer", kind: "boon", band: 1, calling: "occultist", names: [{ skill: "stealth" }], text: "+1 Stealth when evading or slipping past threats." },
  { id: "oc-quick", name: "Quick Study", kind: "boon", band: 2, calling: "occultist", names: [{ skill: "ancient" }, { skill: "medicine" }, { skill: "investigation" }], text: QUICK_STUDY_TEXT },
  { id: "oc-hag", name: "Warm Hag-Stone", kind: "boon", band: 2, calling: "occultist", names: [{ stat: "PER" }], text: "Once a day, reroll a failed Perception or Stealth test." },
  { id: "oc-barter", name: "Cunning-Folk Barter", kind: "boon", band: 1, calling: "occultist", names: [{ skill: "streetwise" }], text: "+1 Streetwise in Southwark and Docks & Limehouse." },
  { id: "oc-satchel", name: "Talisman Satchel", kind: "boon", band: 2, calling: "occultist", text: "Carry up to 5 Items, and start with 1 extra Reagent." },
  { id: "oc-parlour", name: "Smells of Brimstone", kind: "bane", band: 1, calling: "occultist", names: [{ stat: "CHA" }], text: "−1 Charm at Society and Sacred sites." },
  { id: "oc-gaunt", name: "Hollow-Ribbed", kind: "bane", band: 1, calling: "occultist", names: [{ stat: "STR" }], text: "−1 Strength on physical confrontations." },
  { id: "oc-church", name: "Uneasy Under Steeples", kind: "bane", band: 1, calling: "occultist", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Sacred sites." },
  { id: "oc-debt", name: "Owes the Bone-Man", kind: "bane", band: 1, calling: "occultist", text: "Market prices are +1s in Southwark." },
  { id: "oc-fog", name: "Marked by the Fog", kind: "bane", band: 1, calling: "occultist", text: "On a Night Roll of 1–4 in London, lose 1 Sanity." },
  { id: "oc-taint", name: "Open Circle", kind: "bane", band: 2, calling: "occultist", text: "Start the game with 1 Taint." },
  { id: "oc-watch", name: "Known to the Vestry", kind: "bane", band: 2, calling: "occultist", text: "Start with 1 Infamy in Southwark." },
  { id: "oc-frail", name: "Thin Blood", kind: "bane", band: 2, calling: "occultist", text: "Maximum Health is 1 lower." },
  { id: "ur-gutter", name: "Gutter-Swift", kind: "boon", band: 1, calling: "urchin", names: [{ skill: "stealth" }], text: "+1 Stealth in London after dark (2 Hours or fewer)." },
  { id: "ur-blarney", name: "Cheeky Blarney", kind: "boon", band: 1, calling: "urchin", names: [{ skill: "deception" }], text: "+1 Deception at Society, Institution, and Rookery sites." },
  { id: "ur-pockets", name: "Deep Coat-Linings", kind: "boon", band: 2, calling: "urchin", text: "Carry up to 5 Items, and once a day gain +1s on a full Stealth or Streetwise success." },
  { id: "ur-letters", name: "Rough Letters", kind: "bane", band: 1, calling: "urchin", names: [{ skill: "ancient" }], text: "−1 Ancient Languages." },
  { id: "ur-hungry", name: "Empty Belly", kind: "bane", band: 1, calling: "urchin", names: [{ stat: "STR" }], text: "−1 Strength when Health is 3 or lower." },
  { id: "ur-beadle", name: "Wanted by the Beadle", kind: "bane", band: 2, calling: "urchin", text: "Start with 1 Infamy in Docks & Limehouse." },
  { id: "rp-shorthand", name: "Pitman Shorthand", kind: "boon", band: 1, calling: "reporter", names: [{ skill: "investigation" }], text: "+1 Investigation at Society and Institution sites." },
  { id: "rp-presspass", name: "Press Gallery Pass", kind: "boon", band: 1, calling: "reporter", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Institutions and Ports." },
  { id: "rp-wire", name: "Telegraph Desk Friend", kind: "boon", band: 1, calling: "reporter", text: "Dispatching a Counter-Cable for an Overseas Omen costs 0s (still costs 1 Chart)." },
  { id: "rp-bluff", name: "Front-Page Bluff", kind: "boon", band: 2, calling: "reporter", names: [{ skill: "deception" }], text: "Once a day, reroll a failed Deception or Streetwise test." },
  { id: "rp-quick", name: "Quick Study", kind: "boon", band: 2, calling: "reporter", names: [{ skill: "investigation" }, { skill: "forensics" }, { skill: "ancient" }], text: QUICK_STUDY_TEXT },
  { id: "rp-nose", name: "Nose for Trouble", kind: "boon", band: 1, calling: "reporter", names: [{ stat: "PER" }], text: "+1 Perception on landing Encounters." },
  { id: "rp-cab", name: "Expense Account", kind: "boon", band: 1, calling: "reporter", text: "Once a day, a London travel leg costs 0s." },
  { id: "rp-scoop", name: "Exclusive Byline", kind: "boon", band: 2, calling: "reporter", names: [{ stat: "INT" }], text: "Once per Act, turning in a Commission awards +1 extra Deeds." },
  { id: "rp-deadline", name: "Inky Fingers, Soft Hands", kind: "bane", band: 1, calling: "reporter", names: [{ stat: "STR" }], text: "−1 Strength in physical confrontations." },
  { id: "rp-libel", name: "Libel Writ Pending", kind: "bane", band: 1, calling: "reporter", text: "Market prices are +1s in Mayfair & Belgravia." },
  { id: "rp-cynic", name: "Fleet Street Cynic", kind: "bane", band: 1, calling: "reporter", names: [{ skill: "occult" }], text: "−1 Occult Rituals." },
  { id: "rp-loud", name: "Never Drops the Notebook", kind: "bane", band: 1, calling: "reporter", names: [{ skill: "stealth" }], text: "−1 Stealth at Society and Institution sites." },
  { id: "rp-nerves", name: "Coffee & Proof-Sheets", kind: "bane", band: 1, calling: "reporter", names: [{ stat: "WIL" }], text: "−1 Willpower on horror checks at Terror 8+." },
  { id: "rp-persona", name: "Barred from the Club", kind: "bane", band: 2, calling: "reporter", text: "Start with 1 Infamy in Mayfair & Belgravia." },
  { id: "rp-docked", name: "Docked by the Editor", kind: "bane", band: 2, calling: "reporter", text: "Dawn income is 1s lower (minimum 1s)." },
  { id: "rp-haunted", name: "The Story Follows You Home", kind: "bane", band: 2, calling: "reporter", text: "On a Night Roll of 1–5, lose 1 Sanity." },
  { id: "of-mess", name: "Mess-Table Etiquette", kind: "boon", band: 1, calling: "officer", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Society and Institution sites." },
  { id: "of-sentry", name: "Sentry's Ear", kind: "boon", band: 1, calling: "officer", names: [{ stat: "PER" }], text: "+1 Perception on Encounter tests at night or in Thick Fog." },
  { id: "of-quarter", name: "Quartermaster's Kit", kind: "boon", band: 2, calling: "officer", names: [{ skill: "survival" }], text: "Carry up to 5 Items, and once per Act gain +1 Survival & Tracking on a hazard or camp test." },
  { id: "of-stiff", name: "Stiff Collar, Cold Parlor", kind: "bane", band: 1, calling: "officer", names: [{ stat: "CHA" }], text: "−1 Charm on Friendly encounters in Rookeries." },
  { id: "of-bullet", name: "Old Ball in the Shoulder", kind: "bane", band: 1, calling: "officer", names: [{ stat: "STR" }], text: "In Driving Rain or Lightning Storm, −1 Strength on Force tests." },
  { id: "of-orders", name: "Waiting for Orders", kind: "bane", band: 2, calling: "officer", text: "On Day 1 of each Act, your first action costs +1 Hour unless it is Travel or Confront." },
  { id: "md-parlour", name: "Parlour Presence", kind: "boon", band: 1, calling: "medium", names: [{ stat: "CHA" }], text: "+1 Charm at Society sites." },
  { id: "md-table", name: "The Turning Table", kind: "boon", band: 1, calling: "medium", names: [{ skill: "occult" }], text: "+1 Occult Rituals when testing with Lore." },
  { id: "md-hush", name: "Hushed Drawing-Room", kind: "boon", band: 1, calling: "medium", names: [{ skill: "etiquette" }], text: "+1 Etiquette against a human." },
  { id: "md-whisper", name: "Whispers from the Graves", kind: "boon", band: 1, calling: "medium", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at Necropolis and Sacred sites." },
  { id: "md-silver", name: "Silver-Tongued Séance", kind: "boon", band: 1, calling: "medium", names: [{ skill: "seduction" }], text: "+1 Seduction on Friendly encounters." },
  { id: "md-echo", name: "Lingering Echo", kind: "boon", band: 2, calling: "medium", names: [{ stat: "LOR" }], text: "Once a day, reroll a failed Lore test at a Sacred or Necropolis site." },
  { id: "md-veil", name: "A Familiar Knock", kind: "boon", band: 2, calling: "medium", text: "Once an Act, peek an antagonist's or companion's secret, or gain +1 Testimony at a Society site." },
  { id: "md-quick", name: "Quick Study", kind: "boon", band: 2, calling: "medium", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "md-frail", name: "Frail Vessel", kind: "bane", band: 1, calling: "medium", names: [{ stat: "STR" }], text: "−1 Strength on Confrontation and Force tests." },
  { id: "md-cold", name: "Cold Drafts Follow Her", kind: "bane", band: 1, calling: "medium", names: [{ skill: "stealth" }], text: "−1 Stealth at Rookery and Port sites." },
  { id: "md-charlatan", name: "Branded a Charlatan", kind: "bane", band: 1, calling: "medium", names: [{ skill: "investigation" }], text: "−1 Investigation at Institution sites." },
  { id: "md-debt", name: "In Debt: Southwark", kind: "bane", band: 1, calling: "medium", text: "Market prices are +1s in Southwark & the Borough. This debt is not Infamy." },
  { id: "md-grief", name: "Others' Grief", kind: "bane", band: 1, calling: "medium", text: "Whenever a companion's spirit drops, lose 1 Sanity." },
  { id: "md-open", name: "Leaves the Door Ajar", kind: "bane", band: 2, calling: "medium", text: "At Terror 8+, using The Other Voice also adds +1 Taint." },
  { id: "md-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "medium", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "md-trance", name: "Too Deep in Trance", kind: "bane", band: 2, calling: "medium", names: [{ stat: "PER" }], text: "−1 Perception on the first test of each day after a failed Night Roll." },
  { id: "aq-loupe", name: "Jeweller's Loupe", kind: "boon", band: 1, calling: "antiquarian", names: [{ stat: "PER" }], text: "+1 Perception when inspecting relics, ruins, or forensic clues." },
  { id: "aq-auction", name: "Auction-House Nod", kind: "boon", band: 1, calling: "antiquarian", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Society and Market sites." },
  { id: "aq-catalog", name: "Cross-Referenced Index", kind: "boon", band: 1, calling: "antiquarian", names: [{ skill: "investigation" }], text: "+1 Investigation at Institutions and Ruins." },
  { id: "aq-sigil", name: "Rubbings from the Crypt", kind: "boon", band: 1, calling: "antiquarian", names: [{ skill: "occult" }], text: "+1 Occult Rituals at Necropolis and Ruin sites." },
  { id: "aq-charts", name: "Old Portolan Charts", kind: "boon", band: 1, calling: "antiquarian", names: [{ skill: "navigation" }], text: "+1 Navigation on overseas voyages and expedition roads." },
  { id: "aq-curator", name: "Curator's Trunk", kind: "boon", band: 2, calling: "antiquarian", text: "Carry up to 5 Items, and the first Market purchase each Act costs 1s less (minimum 1s)." },
  { id: "aq-provenance", name: "Sharp Provenance", kind: "boon", band: 2, calling: "antiquarian", names: [{ skill: "forensics" }], text: "Once a day, reroll a failed Forensics or Investigation test at an Institution or Ruin." },
  { id: "aq-quick", name: "Quick Study", kind: "boon", band: 2, calling: "antiquarian", names: [{ skill: "ancient" }, { skill: "occult" }, { skill: "mesmerism" }], text: QUICK_STUDY_TEXT },
  { id: "aq-dusty", name: "Dust in the Lungs", kind: "bane", band: 1, calling: "antiquarian", names: [{ stat: "STR" }], text: "−1 Strength on Confrontation and Expedition Hazard tests." },
  { id: "aq-pedantic", name: "Pedantic Bore", kind: "bane", band: 1, calling: "antiquarian", names: [{ stat: "CHA" }], text: "−1 Charm on Friendly encounters outside Institutions." },
  { id: "aq-nearsight", name: "Spectacles Fogged", kind: "bane", band: 1, calling: "antiquarian", names: [{ skill: "firearms" }], text: "−1 Firearms in Thick Fog or Driving Rain." },
  { id: "aq-debt", name: "In Debt: The City", kind: "bane", band: 1, calling: "antiquarian", text: "Market prices are +1s in The City. This debt is not Infamy." },
  { id: "aq-hoarder", name: "Cannot Part with a Curio", kind: "bane", band: 1, calling: "antiquarian", text: "At the end of each Act, pay 1s for storage or lose 1 Standing in The City." },
  { id: "aq-cursed", name: "Handles Without Gloves", kind: "bane", band: 2, calling: "antiquarian", text: "Whenever you gain a Relic, roll a d6; on 1–2 take 1 Taint." },
  { id: "aq-marked", name: "Marked by the Fog", kind: "bane", band: 2, calling: "antiquarian", text: "If you lodge Exposed, a d6 of 1–2 raises a Fog-Wraith at your site." },
  { id: "aq-obsessed", name: "Lost in the Footnotes", kind: "bane", band: 2, calling: "antiquarian", names: [{ skill: "stealth" }], text: "−1 Stealth, and once per Act when you fail a Lore test lose 1 Hour." },
  { id: "ap-mortar", name: "Steady Mortar Hand", kind: "boon", band: 1, calling: "apothecary", names: [{ skill: "forensics" }], text: "+1 Forensics when examining bodies, poisons, or vials." },
  { id: "ap-night", name: "Night-Bell Discretion", kind: "boon", band: 1, calling: "apothecary", names: [{ skill: "stealth" }], text: "+1 Stealth in Rookery and Port sites." },
  { id: "ap-laudanum", name: "Measured Tincture", kind: "boon", band: 2, calling: "apothecary", names: [{ stat: "WIL" }], text: "Once a day, reroll a failed Willpower test against Horror or Sanity loss." },
  { id: "ap-fumes", name: "Stained Fingers, Sharp Fumes", kind: "bane", band: 1, calling: "apothecary", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites." },
  { id: "ap-cough", name: "Sulphur Cough", kind: "bane", band: 1, calling: "apothecary", names: [{ stat: "STR" }], text: "−1 Strength in Yellow Smog or Thick Fog." },
  { id: "ap-rumour", name: "Whispers at the Dispensary", kind: "bane", band: 2, calling: "apothecary", text: "A failed Deception or Streetwise test in London also adds +1 local Infamy." },
  { id: "ag-coat", name: "Reversible Coat", kind: "boon", band: 1, calling: "agent", names: [{ skill: "stealth" }], text: "+1 Stealth when slipping away or shadowing in London." },
  { id: "ag-cipher", name: "Cipher Notebook", kind: "boon", band: 1, calling: "agent", names: [{ stat: "INT" }], text: "+1 Intelligence on Forensics and Casebook tests." },
  { id: "ag-bolthole", name: "Bolthole Key", kind: "boon", band: 2, calling: "agent", names: [{ skill: "deception" }], text: "Once per Act, lodge Safe in any London Rookery or Port for 0s, and +1 Deception against humans." },
  { id: "ag-cynic", name: "Trusts No Priest", kind: "bane", band: 1, calling: "agent", names: [{ skill: "occult" }], text: "−1 Occult Rituals at Sacred sites." },
  { id: "ag-cold", name: "Too Long on the Watch", kind: "bane", band: 1, calling: "agent", names: [{ stat: "CHA" }], text: "−1 Charm when hiring or persuading companions." },
  { id: "ag-burn", name: "Burned Informant", kind: "bane", band: 2, calling: "agent", text: "Whenever local Infamy reaches 2+, Market and Contract costs in that district increase by +1s." },
  { id: "kp-keys", name: "Heavy Ring of Keys", kind: "boon", band: 1, calling: "keeper", names: [{ stat: "PER" }], text: "+1 Perception at Institutions and Abandoned sites." },
  { id: "kp-dose", name: "Ward Sedative", kind: "boon", band: 1, calling: "keeper", names: [{ skill: "medicine" }], text: "+1 Medicine when restoring Health or tending companions." },
  { id: "kp-voice", name: "The Matron's Cadence", kind: "boon", band: 2, calling: "keeper", names: [{ skill: "mesmerism" }], text: "Once a day, reroll a failed Mesmerism or Calm the Raving test." },
  { id: "kp-stiff", name: "Institutional Manner", kind: "bane", band: 1, calling: "keeper", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites." },
  { id: "kp-lantern", name: "Heavy Boots on Cobbles", kind: "bane", band: 1, calling: "keeper", names: [{ skill: "stealth" }], text: "−1 Stealth in London streets." },
  { id: "kp-locks", name: "Checks Every Bolt Twice", kind: "bane", band: 2, calling: "keeper", text: "The first Travel action after a Failed Night Roll costs +1 Hour." },
  { id: "sg-lantern", name: "Shuttered River-Lantern", kind: "boon", band: 1, calling: "smuggler", names: [{ skill: "stealth" }], text: "+1 Stealth at Port and Docks & Limehouse sites." },
  { id: "sg-brace", name: "Belaying Pin", kind: "boon", band: 1, calling: "smuggler", names: [{ stat: "STR" }], text: "+1 Strength in Confrontations at Ports or Rookeries." },
  { id: "sg-cache", name: "Dry Cache Under the Pier", kind: "boon", band: 2, calling: "smuggler", text: "Carry up to 5 Items, and once per Act gain +2s when visiting any Port site." },
  { id: "sg-parlour", name: "Salt on the Boots", kind: "bane", band: 1, calling: "smuggler", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites." },
  { id: "sg-superstition", name: "River Superstition", kind: "bane", band: 1, calling: "smuggler", names: [{ stat: "WIL" }], text: "−1 Willpower against Veil horrors at Water sites." },
  { id: "sg-watch", name: "River Police Warrant", kind: "bane", band: 2, calling: "smuggler", text: "Whenever you gain Infamy in Docks & Limehouse or Southwark, lose 1s in bribes (if able)." },

  // === 15. Society Darling (+3 Boons, +3 Banes -> 8+8) ===
  { id: "dl-coach", name: "Private Brougham", kind: "boon", band: 1, calling: "darling", names: [{ skill: "streetwise" }], text: "Your first cab ride each day in London is free, and +1 Streetwise when hiring carriage or escort." },
  { id: "dl-opera", name: "Opera-Glass Eye", kind: "boon", band: 1, calling: "darling", names: [{ stat: "PER" }, { skill: "investigation" }], text: "+1 Perception and +1 Investigation at Society sites and salons." },
  { id: "dl-patron", name: "Silent Patron", kind: "boon", band: 2, calling: "darling", names: [{ stat: "INT" }], text: "Once an Act, gain 3s at a Society or Institution site without spending an Hour." },
  { id: "dl-scandal", name: "Whispered Scandal", kind: "bane", band: 1, calling: "darling", names: [{ stat: "CHA" }], text: "Start with 1 Infamy in Mayfair & Belgravia." },
  { id: "dl-corset", name: "Tight-Laced Breath", kind: "bane", band: 1, calling: "darling", names: [{ stat: "STR" }], text: "−1 Strength on Force and Survival tests." },
  { id: "dl-gossip", name: "Too Well Known", kind: "bane", band: 2, calling: "darling", names: [{ skill: "stealth" }], text: "−1 Stealth in London, and Evade tests cost +1 Peril." },

  // === 16. Gothic Novelist (8 Boons, 8 Banes -> 8+8) ===
  { id: "nv-galley", name: "Publisher's Advance", kind: "boon", band: 1, calling: "novelist", text: "Start with +3s, and gain +1s at the start of each Act." },
  { id: "nv-shorthand", name: "Shorthand Margin", kind: "boon", band: 1, calling: "novelist", names: [{ stat: "INT" }, { skill: "investigation" }], text: "+1 Investigation at Institutions and Ruins." },
  { id: "nv-candle", name: "Midnight Desk", kind: "boon", band: 1, calling: "novelist", names: [{ stat: "PER" }], text: "+1 Perception after dark (when lamplit or at Dusk)." },
  { id: "nv-pseudonym", name: "Nom de Plume", kind: "boon", band: 1, calling: "novelist", names: [{ skill: "deception" }, { skill: "etiquette" }], text: "+1 Deception at Society sites, and failed Deception tests do not raise Infamy once per Act." },
  { id: "nv-correspondent", name: "Foreign Correspondent", kind: "boon", band: 1, calling: "novelist", names: [{ skill: "ancient" }], text: "+1 Ancient Languages, and +1 Chart evidence the first time you visit an Overseas site each Act." },
  { id: "nv-occult-eye", name: "Proofreader of the Unseen", kind: "boon", band: 2, calling: "novelist", names: [{ skill: "occult" }], text: "+1 Occult, and once a day a complicated Occult success yields 1 Arcane evidence." },
  { id: "nv-salon-reader", name: "Reading-Room Regular", kind: "boon", band: 2, calling: "novelist", names: [{ stat: "CHA" }], text: "+1 Charm at Institutions, and hiring a Companion at an Institution costs 1s less." },
  { id: "nv-epilogue", name: "Second Draft", kind: "boon", band: 2, calling: "novelist", text: "Once an Act, after a failed Investigation or Occult roll, gain 1 Testimony anyway." },
  { id: "nv-inkstained", name: "Ink-Stained Sleeves", kind: "bane", band: 1, calling: "novelist", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites." },
  { id: "nv-insomnia", name: "The Unfinished Chapter", kind: "bane", band: 1, calling: "novelist", text: "When you Sleep at an Exposed site, lose 1 extra Sanity." },
  { id: "nv-frail", name: "Consumptive Cough", kind: "bane", band: 1, calling: "novelist", names: [{ stat: "STR" }], text: "−1 Strength on Confrontation tests." },
  { id: "nv-deadline", name: "Serial Deadline", kind: "bane", band: 1, calling: "novelist", text: "On Day 3 and Day 6, if you hold 0 Testimony at Dawn, lose 1s to your publisher." },
  { id: "nv-haunted-pen", name: "Automatic Writing", kind: "bane", band: 2, calling: "novelist", text: "At Terror 8+, your first full Occult or Ancient success each day costs 1 Sanity." },
  { id: "nv-bad-reviews", name: "Pan in the Quarterly", kind: "bane", band: 1, calling: "novelist", text: "Start with −1 Standing in Temple & The City (min 0) and 1 Infamy there." },
  { id: "nv-clumsy", name: "Unsteady with Iron", kind: "bane", band: 2, calling: "novelist", names: [{ skill: "firearms" }], text: "−1 Firearms, and you cannot carry more than 3 Items." },
  { id: "nv-obsession", name: "Must See the Ending", kind: "bane", band: 2, calling: "novelist", text: "Evading a recurring foe costs 1 Sanity." },

  // === 17. Shadowed Barrister (8 Boons, 8 Banes -> 8+8) ===
  { id: "br-brief", name: "Retainer Fee", kind: "boon", band: 1, calling: "barrister", text: "Income +1s at Dawn while Temple & The City Standing is 1 or higher." },
  { id: "br-cross", name: "Cross-Examination", kind: "boon", band: 1, calling: "barrister", names: [{ stat: "CHA" }, { skill: "deception" }], text: "+1 Deception and +1 Charm when questioning human witnesses or Familiar Faces." },
  { id: "br-chambers", name: "Chambers Key", kind: "boon", band: 1, calling: "barrister", text: "Rest at any Temple & The City site is free and restores +1 extra Sanity." },
  { id: "br-precedent", name: "Ancient Precedent", kind: "boon", band: 1, calling: "barrister", names: [{ stat: "LOR" }, { skill: "ancient" }], text: "+1 Ancient Languages and +1 Lore at Institutions." },
  { id: "br-subpoena", name: "Writ of Subpoena", kind: "boon", band: 2, calling: "barrister", names: [{ skill: "investigation" }], text: "+1 Investigation, and once a day a full Investigation success yields +1 Testimony." },
  { id: "br-bail", name: "Bail & Recognizance", kind: "boon", band: 2, calling: "barrister", names: [{ skill: "etiquette" }], text: "+1 Etiquette, and clearing Infamy costs 1s less (minimum 1s)." },
  { id: "br-clerk", name: "Devoted Junior Clerk", kind: "boon", band: 1, calling: "barrister", names: [{ stat: "PER" }], text: "+1 Perception in Temple & The City, and carry up to 5 Items." },
  { id: "br-stoneface", name: "Bench Composure", kind: "boon", band: 2, calling: "barrister", names: [{ stat: "WIL" }], text: "+1 Willpower against human foes and Society shocks." },
  { id: "br-billable", name: "Chambers Overhead", kind: "bane", band: 1, calling: "barrister", text: "At the end of each Act, pay 2s chambers rent or lose 1 Standing in Temple & The City." },
  { id: "br-paperwork", name: "Strict Procedure", kind: "bane", band: 1, calling: "barrister", names: [{ skill: "streetwise" }], text: "−1 Streetwise at Rookeries and Docks." },
  { id: "br-sceptic", name: "Rationalist to a Fault", kind: "bane", band: 1, calling: "barrister", names: [{ skill: "occult" }], text: "−1 Occult below Terror 8." },
  { id: "br-enemies", name: "Old Opposing Counsel", kind: "bane", band: 2, calling: "barrister", text: "Start with 1 Infamy in Temple & The City, and Market prices there are +1s." },
  { id: "br-wig", name: "Soft Hands", kind: "bane", band: 1, calling: "barrister", names: [{ stat: "STR" }], text: "−1 Strength on Force and Survival tests." },
  { id: "br-oath", name: "Officer of the Court", kind: "bane", band: 2, calling: "barrister", text: "A complicated Stealth or Streetwise success adds 1 Infamy." },
  { id: "br-gout", name: "Port-Wine Gout", kind: "bane", band: 1, calling: "barrister", text: "Walking between London districts costs +1 Hour unless you take a cab." },
  { id: "br-sealed", name: "The Sealed Brief", kind: "bane", band: 2, calling: "barrister", text: "Holding a Whispering Relic gives −1 Willpower." },

  // === 18. Music Hall Siren (8 Boons, 8 Banes -> 8+8) ===
  { id: "sr-stage", name: "Stage Presence", kind: "boon", band: 1, calling: "siren", names: [{ skill: "deception" }], text: "+1 Deception at Society and Rookery sites." },
  { id: "sr-backstage", name: "Backstage Pass", kind: "boon", band: 1, calling: "siren", names: [{ skill: "streetwise" }, { skill: "stealth" }], text: "+1 Streetwise and +1 Stealth in Southwark & Bankside." },
  { id: "sr-encore", name: "Bouquet at the Stage Door", kind: "boon", band: 1, calling: "siren", text: "Once a day, a full Charm or Deception success also pays +1s." },
  { id: "sr-breath", name: "Trained Diaphragm", kind: "boon", band: 1, calling: "siren", names: [{ stat: "WIL" }], text: "+1 Willpower on Mesmerism and Terror-resisting tests." },
  { id: "sr-eyes", name: "Footlight Gaze", kind: "boon", band: 1, calling: "siren", names: [{ stat: "PER" }], text: "+1 Perception at Dusk and after dark." },
  { id: "sr-understudy", name: "Quick Change", kind: "boon", band: 2, calling: "siren", names: [{ skill: "etiquette" }], text: "+1 Etiquette, and once an Act you may Evade a Confrontation at +2." },
  { id: "sr-locket", name: "Velvet Reticule", kind: "boon", band: 2, calling: "siren", names: [{ skill: "mesmerism" }], text: "+1 Mesmerism, and your Smelling Salts start with +1 extra use." },
  { id: "sr-patronage", name: "Box-Seat Admirer", kind: "boon", band: 2, calling: "siren", names: [{ stat: "INT" }], text: "+1 Intelligence at Society sites, and Companions cost 1s less to hire." },
  { id: "sr-limelight", name: "Known Face in the Pit", kind: "bane", band: 1, calling: "siren", names: [{ skill: "stealth" }], text: "−1 Stealth in London outside Southwark." },
  { id: "sr-jealousy", name: "Rival Primadonna", kind: "bane", band: 1, calling: "siren", text: "Start with 1 Infamy in Southwark & Bankside." },
  { id: "sr-voice", name: "Hoarse in the Fog", kind: "bane", band: 1, calling: "siren", text: "During Pea-Souper Fog weather, −1 Charm." },
  { id: "sr-fragile", name: "Glass-Slipper Step", kind: "bane", band: 1, calling: "siren", names: [{ stat: "STR" }], text: "−1 Strength on Confrontation and Survival tests." },
  { id: "sr-curtain", name: "Waiting for Applause", kind: "bane", band: 2, calling: "siren", text: "Ending the day with 0 Testimony costs 1 Sanity." },
  { id: "sr-unlettered", name: "No Time for Latin", kind: "bane", band: 1, calling: "siren", names: [{ skill: "ancient" }], text: "−1 Ancient Languages." },
  { id: "sr-debt", name: "Wardrobe Account", kind: "bane", band: 2, calling: "siren", text: "Market prices are +1s in Mayfair & Belgravia." },
  { id: "sr-balcony", name: "The Empty Balcony", kind: "bane", band: 2, calling: "siren", text: "At Terror 10+, lose 1 extra Sanity on failed Willpower tests." },

  // === 19. Thames Dock Strongman (+3 Boons, +3 Banes -> 8+8) ===
  { id: "sm-iron", name: "Iron Constitution", kind: "boon", band: 1, calling: "strongman", names: [{ skill: "survival" }], text: "+1 Survival, and weather hazards never cost you extra Hours." },
  { id: "sm-wharf", name: "Wharf Foreman's Nod", kind: "boon", band: 1, calling: "strongman", names: [{ skill: "streetwise" }], text: "+1 Streetwise at Ports and Docks, and Safe lodging at Docks costs 1s less." },
  { id: "sm-brace", name: "Shoulder to the Door", kind: "boon", band: 2, calling: "strongman", names: [{ stat: "WIL" }], text: "+1 Willpower in Confrontations, and once a day ignore 1 Sanity loss from a Confrontation." },
  { id: "sm-parlor", name: "Out of Place in Silk", kind: "bane", band: 1, calling: "strongman", names: [{ skill: "etiquette" }], text: "−1 Etiquette and −1 Charm at Society sites." },
  { id: "sm-scar", name: "Old Chain-Wound", kind: "bane", band: 1, calling: "strongman", text: "When Health is 3 or lower, −1 Perception." },
  { id: "sm-superstitious", name: "Salt Over the Shoulder", kind: "bane", band: 2, calling: "strongman", names: [{ skill: "occult" }], text: "−1 Occult, and performing a Ritual costs +1 Sanity." },

  // === 20. Cursed Naval Captain (+3 Boons, +3 Banes -> 8+8) ===
  { id: "cp-watch", name: "Quarterdeck Bearing", kind: "boon", band: 1, calling: "captain", names: [{ stat: "CHA" }, { skill: "intimidation" }], text: "+1 Intimidation and +1 Charm at Ports and with Companions." },
  { id: "cp-sextant", name: "Brass Sextant", kind: "boon", band: 1, calling: "captain", names: [{ skill: "survival" }], text: "+1 Survival on Overseas and Polar expeditions, and gain +1 Chart on your first full Survival success each Act." },
  { id: "cp-locker", name: "Bosun's Locker", kind: "boon", band: 2, calling: "captain", names: [{ stat: "STR" }], text: "+1 Strength in Confrontations, and Market items at Ports cost 1s less (minimum 1s)." },
  { id: "cp-frostbite", name: "Franklin's Chill", kind: "bane", band: 1, calling: "captain", text: "In Cold or Polar weather, Rest restores 1 fewer Health (min 1)." },
  { id: "cp-court", name: "Admiralty Inquiry", kind: "bane", band: 1, calling: "captain", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites and Institutions." },
  { id: "cp-ghostcrew", name: "The Watch Below", kind: "bane", band: 2, calling: "captain", text: "At Terror 9+, your Night Roll d20 suffers −1." },

  // === 21. Disgraced Aristocrat (8 Boons, 8 Banes -> 8+8) ===
  { id: "ar-signet", name: "Signet of the House", kind: "boon", band: 1, calling: "aristocrat", names: [{ skill: "deception" }], text: "+1 Deception at Society and Institution sites, and waive entry fees up to 2s once a day." },
  { id: "ar-duelist", name: "Continental Fencing", kind: "boon", band: 1, calling: "aristocrat", names: [{ stat: "STR" }, { skill: "firearms" }], text: "+1 Firearms and +1 Strength in Confrontations." },
  { id: "ar-library", name: "Country-House Library", kind: "boon", band: 1, calling: "aristocrat", names: [{ stat: "LOR" }, { skill: "ancient" }], text: "+1 Ancient Languages and +1 Lore at Ruins and Society sites." },
  { id: "ar-valet", name: "Discreet Valet", kind: "boon", band: 1, calling: "aristocrat", text: "Carry up to 5 Items, and your first cab in London each day is free." },
  { id: "ar-heirloom-eye", name: "Collector's Provenance", kind: "boon", band: 1, calling: "aristocrat", names: [{ stat: "INT" }, { skill: "investigation" }], text: "+1 Investigation at Ruins and Markets." },
  { id: "ar-bloodline", name: "Old Blood, Cold Nerve", kind: "boon", band: 2, calling: "aristocrat", names: [{ stat: "WIL" }], text: "+1 Willpower, and once a day ignore 1 Terror-driven Sanity loss." },
  { id: "ar-patron", name: "Club Committee", kind: "boon", band: 2, calling: "aristocrat", names: [{ stat: "PER" }], text: "+1 Perception at Society sites, and gaining Standing in Mayfair also grants +1s." },
  { id: "ar-estate", name: "Mortgaged Consols", kind: "boon", band: 2, calling: "aristocrat", text: "Once an Act, draw +4s from family consols at any London Market or Society site (0h)." },
  { id: "ar-name", name: "Blackballed at White's", kind: "bane", band: 1, calling: "aristocrat", text: "Start with 1 Infamy in Mayfair & Belgravia." },
  { id: "ar-slums", name: "Silk in the Rookery", kind: "bane", band: 1, calling: "aristocrat", names: [{ skill: "streetwise" }], text: "−1 Streetwise at Rookeries and Whitechapel." },
  { id: "ar-pride", name: "Will Not Run", kind: "bane", band: 2, calling: "aristocrat", names: [{ skill: "stealth" }], text: "−1 Stealth, and Evading a Confrontation costs 1 Standing in this area (if any)." },
  { id: "ar-creditors", name: "Creditors at the Door", kind: "bane", band: 2, calling: "aristocrat", text: "At Dawn, if your purse holds 8s or more, pay 1s to old creditors." },
  { id: "ar-portrait", name: "The Watching Ancestor", kind: "bane", band: 2, calling: "aristocrat", text: "Sleeping in Safe lodging in Mayfair still costs 1 Sanity at Terror 8+." },
  { id: "ar-soft", name: "Never Carried a Pack", kind: "bane", band: 1, calling: "aristocrat", names: [{ skill: "survival" }], text: "−1 Survival on Overseas and Polar sites." },
  { id: "ar-snub", name: "Haughty Tone", kind: "bane", band: 1, calling: "aristocrat", text: "Hiring a Companion costs +1s." },
  { id: "ar-laudanum", name: "Parlor Laudanum", kind: "bane", band: 1, calling: "aristocrat", text: "Rest restores 1 fewer Health (minimum 1) unless you spend 1 extra shilling." },
  { id: "sm-ballast", name: "Ballast-Hauler's Footing", kind: "boon", band: 1, calling: "strongman", names: [{ stat: "STR" }], text: "+1 Strength when bracing against Storm or Equinox Gale hazards." },
  { id: "sm-lighter", name: "Lighterman's Shoulder", kind: "boon", band: 2, calling: "strongman", names: [{ skill: "intimidation" }], text: "Once an Act, gain +1 Intimidation at any Port or Rookery confrontation." },
  { id: "sm-knuckles", name: "Split Knuckles", kind: "bane", band: 1, calling: "strongman", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites." },
  { id: "sm-barge", name: "Barge-Master's Grudge", kind: "bane", band: 2, calling: "strongman", text: "Crossing the Thames by wherry or cab from Docks & Limehouse costs +1s." },
  { id: "dl-fan", name: "Language of the Fan", kind: "boon", band: 1, calling: "darling", names: [{ skill: "deception" }], text: "+1 Deception at Society and Institution sites." },
  { id: "dl-box", name: "Box at Covent Garden", kind: "boon", band: 2, calling: "darling", names: [{ skill: "etiquette" }], text: "Once an Act, gain +1 Standing in Mayfair after any Full Success on Etiquette." },
  { id: "dl-chaperone", name: "Eagle-Eyed Chaperone", kind: "bane", band: 1, calling: "darling", names: [{ skill: "stealth" }], text: "−1 Stealth After Dark in Mayfair & Belgravia." },
  { id: "dl-heels", name: "Silk Slippers on Cobbles", kind: "bane", band: 2, calling: "darling", text: "Walking on foot in Driving Rain or Thick Fog costs +1s for ruined slippers (if you hold 2s+)." },
  { id: "in-constable", name: "Beat Constable's Tip", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "streetwise" }], text: "+1 Streetwise on your first Search each day in London." },
  { id: "in-warrant", name: "Signed Magistrate's Warrant", kind: "boon", band: 2, calling: "inspector", names: [{ skill: "intimidation" }], text: "Once an Act, ignore Infamy penalties on an Investigation or Intimidation test." },
  { id: "in-desk", name: "Whitehall Desk Transfer", kind: "bane", band: 1, calling: "inspector", text: "Rest at Lodging restores 1 fewer Sanity when Terror is 10 or higher." },
  { id: "in-ledger", name: "Missing Evidence Ledger", kind: "bane", band: 2, calling: "inspector", text: "Whenever Terror reaches 8 or higher, lose 1 shilling at Dawn paying private informants." },
  { id: "ur-roof", name: "Chimney-Pot Shortcut", kind: "boon", band: 1, calling: "urchin", text: "Once an Act, moving on foot between Whitechapel and Southwark costs 0 Hours." },
  { id: "ur-whistle", name: "Rookery Whistle-Code", kind: "boon", band: 2, calling: "urchin", names: [{ stat: "PER" }], text: "+1 Perception at Rookery sites while Isolated." },
  { id: "ur-boots", name: "Thin-Soled Boots", kind: "bane", band: 1, calling: "urchin", text: "During Clear & Cold or Frost, ending the night outdoors costs 1 extra Health." },
  { id: "ur-parlour", name: "Shown the Tradesmen's Door", kind: "bane", band: 2, calling: "urchin", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society sites and Market prices are +1s in Mayfair." },
  { id: "of-volley", name: "Alma Volley Discipline", kind: "boon", band: 1, calling: "officer", names: [{ skill: "firearms" }], text: "+1 Firearms against Manifestations and Breaches." },
  { id: "of-mapcase", name: "Crimean Map-Case", kind: "boon", band: 2, calling: "officer", names: [{ skill: "navigation" }], text: "+1 Navigation on overseas routes and Thames crossings." },
  { id: "of-cough", name: "Sebastopol Winter Cough", kind: "bane", band: 1, calling: "officer", names: [{ skill: "stealth" }], text: "−1 Stealth in Thick Fog or Yellow Smog." },
  { id: "of-pension", name: "Delayed Half-Pay", kind: "bane", band: 2, calling: "officer", text: "Start the run with 1 fewer shilling (minimum 1s)." },
  { id: "ag-cabtail", name: "Hansom-Cab Tail", kind: "boon", band: 1, calling: "agent", text: "Once a day, riding a hansom cab costs 0 Hours if you already visited another district today." },
  { id: "ag-ledger", name: "Blackmail Pocket-Book", kind: "boon", band: 2, calling: "agent", names: [{ skill: "deception" }], text: "Once an Act, gain +1 Deception at a Society or City site." },
  { id: "ag-trust", name: "Trusts No One", kind: "bane", band: 1, calling: "agent", names: [{ stat: "CHA" }], text: "−1 Charm when asking a Familiar Face for a favour." },
  { id: "ag-watchers", name: "Known to Belgravia's Clerks", kind: "bane", band: 2, calling: "agent", text: "Start with 1 Infamy in Mayfair & Belgravia." },
  { id: "kp-warder", name: "Quiet-Ward Composure", kind: "boon", band: 1, calling: "keeper", text: "Once an Act, ignore the first 1 Sanity lost to a Horror check when Terror is 8 or higher." },
  { id: "kp-tincture", name: "Measured Tincture", kind: "boon", band: 2, calling: "keeper", names: [{ skill: "medicine" }], text: "+1 Medicine when tending yourself or a companion at an Institution or Lodging." },
  { id: "kp-echoes", name: "Bedlam Echoes", kind: "bane", band: 1, calling: "keeper", text: "Ending the day at a Necropolis site costs 1 Sanity unless you hold a Reagent." },
  { id: "kp-keyring", name: "Heavy Ring of Keys", kind: "bane", band: 2, calling: "keeper", text: "Market and Lodging prices at Society sites cost +1s." },
  { id: "hs-autopsy", name: "Post-Mortem Eye", kind: "boon", band: 1, calling: "surgeon", names: [{ skill: "forensics" }], text: "+1 Forensics at Necropolis and Institution sites." },
  { id: "hs-suture", name: "Field-Kit Sutures", kind: "boon", band: 2, calling: "surgeon", text: "Once an Act, Rest restores +1 additional Health." },
  { id: "hs-smell", name: "Carbolic on the Cuffs", kind: "bane", band: 1, calling: "surgeon", text: "Lodging in Mayfair & Belgravia costs +1s." },
  { id: "hs-board", name: "Royal College Inquiry", kind: "bane", band: 2, calling: "surgeon", text: "Buying medical supplies or reagents in The City costs +1s." },
  { id: "cp-helm", name: "Storm-Helm Grip", kind: "boon", band: 1, calling: "captain", names: [{ skill: "navigation" }], text: "+1 Navigation in Driving Rain, Lightning Storm, or Equinox Gale." },
  { id: "cp-quarterdeck", name: "Quarterdeck Voice", kind: "boon", band: 2, calling: "captain", names: [{ skill: "intimidation" }], text: "+1 Intimidation at Port sites and abroad." },
  { id: "cp-salt", name: "Salt-Bitten Fingers", kind: "bane", band: 1, calling: "captain", names: [{ skill: "forensics" }], text: "−1 Forensics on fine indoor examinations." },
  { id: "cp-manifest", name: "Lloyd's Blacklist", kind: "bane", band: 2, calling: "captain", text: "Overseas passage costs +1s." },
  { id: "sg-fogboat", name: "Blind-Fog Rowing", kind: "boon", band: 1, calling: "smuggler", text: "Once an Act, moving on foot in Thick Fog or Yellow Smog ignores the +1 Hour weather delay." },
  { id: "sg-fence", name: "Limehouse Fence", kind: "boon", band: 2, calling: "smuggler", names: [{ skill: "streetwise" }], text: "Once an Act, gain +2s on a Full Success in Docks & Limehouse." },
  { id: "sg-saltburn", name: "River-Damp Rheum", kind: "bane", band: 1, calling: "smuggler", text: "During Clear & Cold or Frost, Rest restores 1 fewer Health." },
  { id: "sg-excise2", name: "Excise Cutter's Watch", kind: "bane", band: 2, calling: "smuggler", text: "Start with 1 Infamy in Docks & Limehouse." },
  { id: "ap-distill", name: "Cold-Still Precision", kind: "boon", band: 1, calling: "apothecary", names: [{ skill: "occult" }], text: "+1 Occult when placing a Ward or performing a Cleanse." },
  { id: "ap-vial", name: "Spare Reagent Phial", kind: "boon", band: 2, calling: "apothecary", text: "Start the run with +1 Reagent." },
  { id: "ap-stain", name: "Sulfur-Stained Apron", kind: "bane", band: 1, calling: "apothecary", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society and Sacred sites." },
  { id: "ap-glass", name: "Brittle Glassware", kind: "bane", band: 2, calling: "apothecary", names: [{ stat: "STR" }], text: "−1 Strength during physical confrontations." },
  { id: "sc-palimpsest", name: "Palimpsest Reader", kind: "boon", band: 1, calling: "scholar", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at Institutions and abroad." },
  { id: "sc-footnote", name: "Cross-Referenced Footnote", kind: "boon", band: 2, calling: "scholar", names: [{ stat: "INT" }], text: "Once an Act, gain +1 Intelligence when testing to uncover a Veiled Truth or Search." },
  { id: "sc-specs", name: "Misted Spectacles", kind: "bane", band: 1, calling: "scholar", text: "In Driving Rain or Thick Fog, the first Search of the day costs +1s for dry lamp-wick if you hold 2s+." },
  { id: "sc-chalk", name: "Library-Bound Habit", kind: "bane", band: 2, calling: "scholar", names: [{ skill: "streetwise" }], text: "−1 Streetwise at Rookery and Port sites." },
  { id: "vc-bell", name: "Sanctuary Bell", kind: "boon", band: 1, calling: "vicar", names: [{ stat: "WIL" }], text: "+1 Willpower at Sacred sites and during The Fog of Nine Bells." },
  { id: "vc-vestry", name: "Parish Vestry Key", kind: "boon", band: 2, calling: "vicar", names: [{ skill: "investigation" }], text: "+1 Investigation at Sacred and Necropolis sites." },
  { id: "vc-collar", name: "Marked by the Collar", kind: "bane", band: 1, calling: "vicar", names: [{ skill: "deception" }], text: "−1 Deception on all tests." },
  { id: "vc-tithe", name: "Empty Poor-Box", kind: "bane", band: 2, calling: "vicar", text: "At the start of Act 2 and Act 3, give 1 shilling to the parish if you hold 3s or more." },
  { id: "oc-chalk", name: "Salt-and-Chalk Line", kind: "boon", band: 1, calling: "occultist", names: [{ skill: "occult" }], text: "+1 Occult when Warding a site or countering an Omen." },
  { id: "oc-dowsing", name: "Hazel Dowsing-Twig", kind: "boon", band: 2, calling: "occultist", names: [{ stat: "PER" }], text: "+1 Perception at Infested or Corrupted sites." },
  { id: "oc-bells", name: "Iron-Bell Ache", kind: "bane", band: 1, calling: "occultist", names: [{ stat: "WIL" }], text: "−1 Willpower at Sacred sites." },
  { id: "oc-soot", name: "Smell of Brimstone", kind: "bane", band: 2, calling: "occultist", names: [{ skill: "etiquette" }], text: "−1 Etiquette at Society and Institution sites." },
  { id: "rp-typeset", name: "Night-Edition Proof", kind: "boon", band: 1, calling: "reporter", names: [{ skill: "investigation" }], text: "+1 Investigation After Dark in The City or Whitechapel." },
  { id: "rp-source", name: "Back-Bench Whisper", kind: "boon", band: 2, calling: "reporter", names: [{ skill: "streetwise" }], text: "Once an Act, gain +1 Testimony on a Full Success during a Search." },
  { id: "rp-ink", name: "Printer's Ink on the Cuff", kind: "bane", band: 1, calling: "reporter", names: [{ skill: "stealth" }], text: "−1 Stealth at Society sites." },
  { id: "rp-editor", name: "Spiked Column", kind: "bane", band: 2, calling: "reporter", text: "Start with 1 Infamy in The City." },
  { id: "md-pendulum", name: "Brass Séance Pendulum", kind: "boon", band: 1, calling: "medium", names: [{ skill: "mesmerism" }], text: "+1 Mesmerism After Dark or at Necropolis sites." },
  { id: "md-bell", name: "Thin-Veil Listening", kind: "boon", band: 2, calling: "medium", names: [{ stat: "LOR" }], text: "+1 Lore when Terror is 8 or higher." },
  { id: "md-glare", name: "Daylight Migraine", kind: "bane", band: 1, calling: "medium", names: [{ stat: "PER" }], text: "−1 Perception during Clear & Cold weather." },
  { id: "md-shiver", name: "Chill of the Dead", kind: "bane", band: 2, calling: "medium", text: "Ending the day at a Necropolis site costs 1 Sanity unless you spent a Reagent there." },
  { id: "aq-hallmark", name: "Assay Hallmark Eye", kind: "boon", band: 1, calling: "antiquarian", names: [{ skill: "forensics" }], text: "+1 Forensics when examining relics, curios, or Institution sites." },
  { id: "aq-crate", name: "Bonded-Vault Pass", kind: "boon", band: 2, calling: "antiquarian", names: [{ skill: "ancient" }], text: "+1 Ancient Languages at Port and City sites." },
  { id: "aq-asthma", name: "Vellum-Dust Wheeze", kind: "bane", band: 1, calling: "antiquarian", names: [{ skill: "survival" }], text: "−1 Survival & Tracking in Yellow Smog or Thick Fog." },
  { id: "aq-bidder", name: "Rival Auction Bidder", kind: "bane", band: 2, calling: "antiquarian", text: "Curio Stall and Market items cost +1s in The City." },
  { id: "nv-penny", name: "Penny-Dreadful Instinct", kind: "boon", band: 1, calling: "novelist", names: [{ stat: "LOR" }], text: "+1 Lore on Unsettling Events and Rumour tests." },
  { id: "nv-proofs", name: "Chapter-End Cliffhanger", kind: "boon", band: 2, calling: "novelist", names: [{ stat: "CHA" }], text: "Once an Act, gain +1 Charm when speaking to a Familiar Face or Witness." },
  { id: "nv-lamp", name: "Candle-Burnt Eyes", kind: "bane", band: 1, calling: "novelist", text: "After Dark, taking a Rest action restores 1 fewer Sanity." },
  { id: "nv-publisher", name: "Overdue Advance", kind: "bane", band: 2, calling: "novelist", text: "Start the run with 1 fewer shilling (minimum 1s)." },
  { id: "br-alibi", name: "Ironclad Alibi", kind: "boon", band: 1, calling: "barrister", names: [{ skill: "deception" }], text: "+1 Deception at Institution and City sites." },
  { id: "br-summons", name: "Chancery Writ", kind: "boon", band: 2, calling: "barrister", names: [{ skill: "etiquette" }], text: "+1 Etiquette when dealing with Institutions or Society sites." },
  { id: "br-cobbles", name: "Unfit for the Rookeries", kind: "bane", band: 1, calling: "barrister", names: [{ skill: "streetwise" }], text: "−1 Streetwise at Rookery sites." },
  { id: "br-templedues", name: "Temple Chamber Dues", kind: "bane", band: 2, calling: "barrister", text: "Lodging in The City or Mayfair costs +1s." },
  { id: "sr-spotlight", name: "Footlight Poise", kind: "boon", band: 1, calling: "siren", names: [{ stat: "CHA" }], text: "+1 Charm at Crowded sites." },
  { id: "sr-wing", name: "Stage-Door Exit", kind: "boon", band: 2, calling: "siren", text: "Once an Act, slipping away from an encounter in Southwark or Mayfair refunds 1 Hour." },
  { id: "sr-draft", name: "Thames-Mist Hoarseness", kind: "bane", band: 1, calling: "siren", names: [{ skill: "intimidation" }], text: "−1 Intimidation in Thick Fog or Yellow Smog." },
  { id: "sr-stalker", name: "Front-Row Admirer", kind: "bane", band: 2, calling: "siren", text: "Start with 1 Infamy in Southwark & Borough." },
  { id: "ar-crest", name: "Crested Letter of Introduction", kind: "boon", band: 1, calling: "aristocrat", names: [{ skill: "etiquette" }], text: "+1 Etiquette at Society and Institution sites." },
  { id: "ar-fencing", name: "Cane-Sword Parry", kind: "boon", band: 2, calling: "aristocrat", names: [{ stat: "STR" }], text: "+1 Strength in confrontations when carrying a cane or weapon." },
  { id: "ar-gout", name: "Port-Wine Twinge", kind: "bane", band: 1, calling: "aristocrat", names: [{ skill: "survival" }], text: "−1 Survival & Tracking during Driving Rain or Clear & Cold." },
  { id: "ar-bailiff", name: "Mayfair Bailiffs", kind: "bane", band: 2, calling: "aristocrat", text: "Start with 1 Infamy in Mayfair & Belgravia." },
];

export const BACKSTORIES: BackstoryDef[] = [
  { id: "widowed", name: "Recently Widowed", text: "Someone you lost still sets a place.", mods: { LOR: 1, WIL: -1 } },
  { id: "veteran", name: "Veteran", text: "The men you left behind did not all stay left.", mods: { STR: 2, CHA: -1 }, item: "revolver" },
  { id: "disgraced", name: "Disgraced", text: "The scandal has a longer memory than the court.", mods: { LOR: 2, WIL: -2 }, item: "laudanum" },
  { id: "missionary", name: "Former Missionary", text: "What you saw abroad does not translate.", mods: { WIL: 1, CHA: -1 }, skill: { id: "ancient", n: 1 }, item: "holy" },
  { id: "rookery", name: "Born in the Rookery", text: "A sibling was taken. The street still charges interest.", mods: { STR: 1 }, skill: { id: "streetwise", n: 1 } },
  { id: "peer", name: "Second Son of a Peer", text: "The inheritance went elsewhere. The introduction did not.", skills: [{ id: "etiquette", n: 1 }, { id: "firearms", n: 1 }, { id: "survival", n: -1 }], item: "letter", mods: {} },
  { id: "orphan", name: "Cholera Orphan", text: "The city owes you a life. It has not paid.", mods: { WIL: 1, CHA: -1 }, skill: { id: "medicine", n: 1 } },
  { id: "mesmer", name: "Mesmerised as a Child", text: "A voice in your sleep knows the next street.", mods: { PER: 1 }, skill: { id: "mesmerism", n: 1 }, sanityMax: -1 },
  { id: "sm-lighter", name: "Lighterman's Son", text: "You learned the river before you learned the street.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "survival", n: 1 }, { id: "streetwise", n: -1 }], clue: "C" },
  { id: "sm-prize", name: "Ratcliff Highway Prize-Fighter", text: "The Highway paid in teeth and in coin.", mods: { CHA: 1 }, skills: [{ id: "survival", n: -1 }], purse: 3 },
  { id: "sm-orphan", name: "Cholera Orphan", text: "The city owes you a life. It has not paid.", mods: { WIL: 1, CHA: -1 }, skills: [{ id: "medicine", n: 1 }], item: "salts" },
  { id: "gamekeeper", name: "Gamekeeper's Child", text: "You could drop a bird at the edge of a field, and find your way home after dark.", mods: {}, skills: [{ id: "firearms", n: 1 }, { id: "survival", n: 1 }, { id: "etiquette", n: -1 }], item: "lantern" },
  { id: "dl-banker", name: "The Banker's Ward", text: "The house was marble. The allowance was a leash.", mods: { INT: 1 }, skills: [{ id: "seduction", n: -1 }], purse: 3 },
  { id: "dl-aunt", name: "Taught by a Spiritualist Aunt", text: "She taught you the words, and then she taught you not to say them at dinner.", mods: {}, skills: [{ id: "mesmerism", n: 1 }, { id: "occult", n: 1 }, { id: "etiquette", n: -1 }], item: "salts" },
  { id: "dl-mission", name: "Former Missionary", text: "What you saw abroad does not translate.", mods: { WIL: 1, CHA: -1 }, skills: [{ id: "ancient", n: 1 }], item: "holy" },
  { id: "in-clerk", name: "Detective Branch Clerk", text: "The files taught you the city's handwriting, and none of its alleys.", mods: { INT: 1 }, skills: [{ id: "streetwise", n: -1 }], clue: "F" },
  { id: "in-sergeant", name: "Thames Police Sergeant", text: "The river police paid in bruises and in charts.", mods: { STR: 1 }, skills: [{ id: "intimidation", n: -1 }], clue: "C" },
  { id: "chainman", name: "Ordnance Survey Chainman", text: "You walked the miles the map later pretended were straight.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "survival", n: 1 }, { id: "streetwise", n: -1 }], item: "compass" },
  { id: "sv-disgraced", name: "Disgraced", text: "The scandal has a longer memory than the court.", mods: { LOR: 2, WIL: -2 }, skills: [{ id: "deception", n: 1 }], item: "laudanum" },
  { id: "ur-mudlark", name: "Mudlark of the Foreshore", text: "The tide paid in nails, buttons, and a sense of where the river bends.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "survival", n: 1 }, { id: "deception", n: -1 }], clue: "C" },
  { id: "ur-runaway", name: "Workhouse Runaway", text: "You left with the clothes you wore and three shillings they did not miss until morning.", mods: { STR: 1 }, skills: [{ id: "streetwise", n: -1 }], purse: 3 },
  { id: "ur-foundling", name: "Stage-Door Foundling", text: "The hall fed you on applause and smelling salts.", mods: {}, skills: [{ id: "seduction", n: 1 }, { id: "intimidation", n: 1 }, { id: "deception", n: -1 }], item: "salts" },
  { id: "ur-scholar", name: "Mechanics' Institute Scholar", text: "A penny lecture, and a book you were not meant to take home.", mods: { INT: 1 }, skills: [{ id: "deception", n: -1 }], clue: "F" },
  { id: "of-quarter", name: "Quartermaster at Scutari", text: "You counted the bandages. The names were harder to count.", mods: { INT: 1 }, skills: [{ id: "intimidation", n: -1 }], item: "kit" },
  { id: "of-topo", name: "Topographical Officer", text: "You drew the ground, and the ground kept a language you only half learned.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "ancient", n: 1 }, { id: "survival", n: -1 }], clue: "C" },
  { id: "of-widowed", name: "Recently Widowed", text: "The house is quieter. The questions are not.", mods: { LOR: 1, WIL: -1 }, skills: [{ id: "investigation", n: 1 }] },
  { id: "ag-runner", name: "Former Bow Street Runner", text: "The Runners taught you a grip, and a habit of telling the truth at the wrong time.", mods: { STR: 1 }, skills: [{ id: "deception", n: -1 }], clue: "T" },
  { id: "ag-lloyd", name: "Lloyd's Loss Assessor", text: "You priced wrecks for a living, and walked the charts they were drawn on.", mods: {}, skills: [{ id: "forensics", n: 1 }, { id: "navigation", n: 1 }, { id: "streetwise", n: -1 }], clue: "C" },
  { id: "ag-mesmer", name: "Mesmerised as a Child", text: "A voice in the dark taught you the trick twice, and never how to lie about it.", mods: {}, skills: [{ id: "mesmerism", n: 2 }, { id: "deception", n: -1 }] },
  { id: "kp-hanwell", name: "Hanwell Reformer", text: "Reform was a key and a bottle of salts.", mods: {}, skills: [{ id: "mesmerism", n: 1 }, { id: "medicine", n: 1 }, { id: "intimidation", n: -1 }], item: "salts" },
  { id: "kp-clerk", name: "Bethlem Dispensary Clerk", text: "The dispensary ledger knew more names than the ward.", mods: { INT: 1 }, skills: [{ id: "investigation", n: -1 }], clue: "F" },
  { id: "hs-dresser", name: "Elliotson's Dresser", text: "The sleepwalker on the ward named a date. She has not yet reached it.", mods: {}, skills: [{ id: "mesmerism", n: 1 }, { id: "occult", n: 1 }, { id: "forensics", n: -1 }], clue: "A" },
  { id: "hs-pump", name: "Broad Street Pump Volunteer", text: "You mapped the dead around the pump. One street is still blank.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "streetwise", n: 1 }, { id: "forensics", n: -1 }], clue: "C" },
  { id: "cp-prize", name: "Prize-Court Clerk", text: "The court condemned the cargo. You did not, and the hold has not forgotten.", mods: { INT: 1 }, skills: [{ id: "survival", n: -1 }], purse: 3 },
  { id: "cp-mate", name: "Boatswain's Mate", text: "You were only the mate. The captain you did not stop still keeps the watch.", mods: { STR: 1, CHA: -1 }, skills: [{ id: "intimidation", n: 1 }], item: "cane" },
  { id: "sg-wherry", name: "Pool-of-London Wherry-Girl", text: "The landing your mother rowed to is on no chart.", mods: {}, skills: [{ id: "navigation", n: 1 }, { id: "survival", n: 1 }, { id: "deception", n: -1 }], clue: "C" },
  { id: "sg-tally", name: "Bonded-Warehouse Tally Clerk", text: "The tally was one crate short. You still have the name that signed it.", mods: { LOR: 1 }, skills: [{ id: "stealth", n: -1 }], purse: 3 },
  { id: "ap-porter", name: "Dispensary Porter", text: "The crate you carried clinked wrong, and you have not forgotten the sound.", mods: { STR: 1 }, skills: [{ id: "deception", n: -1 }], purse: 3 },
  { id: "ap-hedge", name: "Hedge-Doctor's Grandchild", text: "The old formulary still opens at the page someone pencilled a poison into.", mods: { LOR: 1 }, skills: [{ id: "streetwise", n: -1 }], clue: "A" },
];

export const PORTRAIT: Record<string, string> = {
  strongman: "/portraits/strongman.jpg",
  darling: "/portraits/darling.jpg",
  inspector: "/portraits/inspector.jpg",
  urchin: "/portraits/urchin.jpg",
  officer: "/portraits/officer.jpg",
  agent: "/portraits/agent.jpg",
  keeper: "/portraits/keeper.jpg",
  surgeon: "/portraits/surgeon.jpg",
  captain: "/portraits/captain.jpg",
  smuggler: "/portraits/smuggler.jpg",
  apothecary: "/portraits/apothecary.jpg",
  scholar: "/portraits/scholar.jpg",
  medium: "/portraits/medium.jpg",
  vicar: "/portraits/vicar.jpg",
  reporter: "/portraits/reporter.jpg",
  barrister: "/portraits/barrister.jpg",
  antiquarian: "/portraits/antiquarian.jpg",
  siren: "/portraits/siren.jpg",
  aristocrat: "/portraits/aristocrat.jpg",
  occultist: "/portraits/occultist.jpg",
  novelist: "/portraits/novelist.jpg",
};

export const PORTRAIT_ALT: Record<string, string> = {
  smuggler: "A weathered Thames smuggler in a damp oilskin and knitted cap, a coil of rope over one shoulder, a scar on her cheek.",
  apothecary: "A lean, mustachioed 1850s apothecary with unlabelled dark bottles in his pocket and a faintly smoking bottle beside him.",
  scholar: "A middle-aged Victorian scholar in spectacles, ink blots on her lace bodice, holding a plain dark folio at her chest with a wisp of smoke rising from it.",
  medium: "A pale young Victorian woman in a sheer veil, with a ghostly spectral hand resting on her shoulder.",
  vicar: "A haggard Victorian Anglican vicar with an askew clerical collar and a cracked cross hanging at his chest.",
  reporter: "A sharp young Victorian Fleet Street reporter in a dark boater hat and tweed jacket, ink on her collar, a pencil behind her ear and a plain notebook at her chest.",
  barrister: "A severe Victorian barrister in a curled horsehair wig and black gown, with the smoky shadow of a toothed gavel behind him.",
  antiquarian: "A plump, fussy white-haired Victorian antiquarian with side-whiskers and pince-nez, in a brocade dressing gown, with a loupe on a cord and a small weeping mask at his chest.",
  siren: "A lively young Victorian music-hall performer with a knowing smile, ostrich plumes in her piled ringlets, pearls over a high lace collar and a brocade bodice with ribbon rosettes, lit by a soft limelight.",
  aristocrat: "A haughty Victorian lady in her fifties in faded silk and jet mourning jewellery, with the ghostly likeness of a powdered-wig ancestor looming behind her.",
  occultist: "A gaunt, wild-eyed Victorian hedge occultist with straggly hair and beard, in a patched rustic coat with scorched lapels, a faintly glowing hag-stone and a sprig of dried herbs at his chest.",
  novelist: "A grave, haunted Victorian widow in her forties in a high-necked black dress and small widow's cap, with a raven-feather quill and a blot of dripping ink on her bodice.",
  inspector: "A gaunt, hollow-cheeked Victorian detective inspector with unkempt dark hair, wrapped in a heavy wool overcoat with a tall upturned collar in muted sepia cabinet tones.",
  surgeon: "A composed middle-aged Victorian surgeon in a dark frock coat and waistcoat, a black mourning band on his sleeve, holding a pair of pale gloves.",
  urchin: "A sharp-eyed Victorian East End street urchin glancing sideways in a worn flat cap and ragged scarf with coal-soot smudges, rendered in soft sepia cabinet tones.",
  officer: "A silver-haired retired Victorian army officer with full muttonchops, a buttoned dark wool tunic, and a single campaign medal.",
  agent: "A sharp-eyed young Victorian private inquiry agent in a dark bowler hat, buttoned overcoat, waistcoat, and cravat.",
  keeper: "A heavy-set older Victorian asylum keeper in a dark wool overcoat with heavy iron ward keys tucked at his vest.",
  darling: "Pale, dark-haired Victorian society woman in a sheer lace-edged mourning veil, high-collared dark dress, and oval cameo brooch.",
  strongman: "Rugged, scarred Victorian dock strongman with disheveled dark hair, rough open-throat canvas shirt, heavy dark vest, and coiled hemp rope over his shoulder.",
  captain: "Weathered, silver-bearded Victorian naval captain in a high-collared double-breasted uniform coat with braided epaulettes and brass buttons.",
};

export type PortraitEntry = { readonly src: string; readonly alt: string };

const EXTRA_PORTRAITS: Record<string, readonly PortraitEntry[]> = {
  scholar: [
    {
      src: "/portraits/scholar-2.jpg",
      alt: "An elderly balding Victorian university don with white side-whiskers and half-moon spectacles, in a velvet-collared frock coat, dark cravat, and brass spectacle cord amid faint wisps of smoke.",
    },
    {
      src: "/portraits/scholar-3.jpg",
      alt: "A young clean-shaven South Asian Victorian fellow with dark wavy hair, high white collar, dark tie, buttoned waistcoat, and a plain rolled parchment scroll tucked in his tweed breast pocket.",
    },
  ],
  inspector: [
    {
      src: "/portraits/inspector-2.jpg",
      alt: "A stocky older Victorian detective inspector with a thick grey walrus moustache and peaked dark police cap with badge, in a velvet-collared wool greatcoat with two dull-brass buttons.",
    },
    {
      src: "/portraits/inspector-3.jpg",
      alt: "A lean young Victorian detective sergeant with neatly combed hair and tidy sideburns, in a herringbone tweed coat, buttoned waistcoat with brass watch chain, and dark wool cravat.",
    },
  ],
  surgeon: [
    {
      src: "/portraits/surgeon-2.jpg",
      alt: "A distinguished elderly Victorian senior physician with silver-white hair and a full trimmed beard, in a formal dark coat, high wing collar, and dark silk ascot fastened with a small dull-silver pin.",
    },
    {
      src: "/portraits/surgeon-3.jpg",
      alt: "A resolute Victorian woman pioneer physician in her mid-thirties with hair parted cleanly into a tight chignon, high-buttoned dark serge bodice, starched white standing collar, and plain clinical apron.",
    },
  ],
  vicar: [
    {
      src: "/portraits/vicar-2.jpg",
      alt: "A frail elderly Anglican rector with thin silvery hair and a deeply lined clean-shaven face, in a buttoned black cassock, white clerical collar, and dark preaching scarf draped over both shoulders.",
    },
    {
      src: "/portraits/vicar-3.jpg",
      alt: "An earnest young Anglican curate in small round wire spectacles with neatly parted dark hair, crisp white Roman collar, black clerical waistcoat, dark wool greatcoat, and a small plain brass cross at the collar.",
    },
  ],
  occultist: [
    {
      src: "/portraits/occultist-2.jpg",
      alt: "A weathered older English cunning-woman with silver-streaked hair under a dark wool headscarf, patched shawl fastened with a plain dark-iron oval brooch, and a twine-tied bundle of dried herbs at her chest.",
    },
    {
      src: "/portraits/occultist-3.jpg",
      alt: "A quiet, intense young man with tousled dark curls and dark-circled eyes, in a worn dark corduroy jacket and knotted neckerchief, wearing a plain leather herb pouch on a hemp cord and a sprig of dried yarrow on his lapel.",
    },
  ],
  urchin: [
    {
      src: "/portraits/urchin-2.jpg",
      alt: "A fierce young Victorian East End street girl with messy dark braids under a worn dark wool head-shawl, soot smudge on her cheek, and a high-buttoned patched pinafore over a coarse linen collar.",
    },
    {
      src: "/portraits/urchin-3.jpg",
      alt: "A wiry bareheaded Victorian crossing-sweeper boy with tousled hair, freckles, and coal-soot smudges on his cheeks, in a patched coat, buttoned waistcoat, and thick knitted muffler wrapped high around his neck.",
    },
  ],
  reporter: [
    {
      src: "/portraits/reporter-2.jpg",
      alt: "A seasoned Fleet Street reporter in a tilted dark bowler hat with salt-and-pepper side-whiskers and moustache, dark tweed coat, knotted cravat, and a folded blank press sheet in his breast pocket.",
    },
    {
      src: "/portraits/reporter-3.jpg",
      alt: "An eager young bareheaded cub-reporter in wire spectacles with wavy hair, crisp high white collar, dark bow tie, herringbone wool coat, and a plain dark wooden pencil tucked in his breast pocket.",
    },
  ],
  officer: [
    { src: "/portraits/officer-2.jpg", alt: "A stern middle-aged Victorian cavalry veteran with a healed cheek scar, trimmed moustache and goatee, braided dark hussar jacket, and wool cape draped over one shoulder." },
    { src: "/portraits/officer-3.jpg", alt: "A weathered Highland regiment veteran in his late 50s with short silver hair, a cropped silver beard, a dark tartan neck-scarf, and a double-breasted military greatcoat with a brass clasp." },
  ],
  medium: [
    { src: "/portraits/medium-2.jpg", alt: "A serene elderly silver-haired Victorian spiritualist matron, bareheaded with a neat low chignon, wearing a high-collared black mourning dress, dark paisley shawl, and plain oval jet brooch." },
    { src: "/portraits/medium-3.jpg", alt: "A gaunt, intense Victorian male mesmerist in his late 30s with swept-back dark hair, a neat pointed goatee, a dark velvet-collared frock coat, and a black silk cravat." },
  ],
  antiquarian: [
    { src: "/portraits/antiquarian-2.jpg", alt: "A sharp-eyed Victorian woman antiquarian in her 50s with silver-streaked hair pinned back, slender wire spectacles, a high-collared dark silk bodice, and a small brass loupe on a velvet ribbon." },
    { src: "/portraits/antiquarian-3.jpg", alt: "A wiry elderly Victorian scholar-collector in a dark velvet skullcap and round spectacles, wearing a worn tweed jacket over a high-buttoned waistcoat with a plain oval stone seal on a dark cord." },
  ],
  apothecary: [
    { src: "/portraits/apothecary-2.jpg", alt: "A steady-eyed Victorian woman herbalist-apothecary in her 40s wearing a tucked linen work-cap, a high-collared dark wool dress, and a stained canvas work-apron with two corked glass phials in the chest pocket." },
    { src: "/portraits/apothecary-3.jpg", alt: "A pale, solemn young Victorian chemist's apprentice in his late 20s with thin wire spectacles, a crisp high white collar, a dark cravat, and a dark glass vial tucked in his waistcoat pocket." },
  ],
  agent: [
    { src: "/portraits/agent-2.jpg", alt: "A composed Victorian woman inquiry agent in her late 30s wearing a structured dark bonnet, a high-buttoned velvet-collared dark wool coat, and a neat silk neck-bow." },
    { src: "/portraits/agent-3.jpg", alt: "An unassuming grey-haired older Victorian inquiry agent in his late 50s with a neat short grey beard, wearing a plain worn high-collared dark wool overcoat and dark wool scarf." },
  ],
  keeper: [
    { src: "/portraits/keeper-2.jpg", alt: "A formidable Victorian asylum head matron in her 50s wearing a stiff dark peaked matron's cap, a high-collared dark wool uniform with a crisp white standing collar, and a heavy iron ward key on a cord." },
    { src: "/portraits/keeper-3.jpg", alt: "A broad-shouldered stoic Victorian ward attendant in his late 30s with short dark hair, sideburns, a high-collared dark wool uniform tunic, a knotted neckerchief, and a plain leather cross-strap." },
  ],
  smuggler: [
    { src: "/portraits/smuggler-2.jpg", alt: "A weather-beaten Victorian Thames waterman in his mid-40s wearing a battered waxed tarpaulin sou'wester hat, round spectacles, a thick ribbed Guernsey turtleneck sweater, and a weathered dark oilskin coat." },
    { src: "/portraits/smuggler-3.jpg", alt: "A lithe young Victorian docklands smuggler in his early 20s wearing a dark peaked sailor's cap over tousled hair, a knotted dark neckerchief, and a coarse wool pea-coat." },
  ],
  darling: [
    {
      src: "/portraits/darling-2.jpg",
      alt: "A poised Victorian society belle in her mid-20s with soft side ringlets under a wide-brimmed ribboned silk carriage bonnet, wearing a high-collared silk day-dress with a dark velvet throat bow.",
    },
    {
      src: "/portraits/darling-3.jpg",
      alt: "A charming young Victorian gentleman socialite in his late 20s with neatly waved dark hair, wearing a tailored high-collared evening frock coat, silk ascot with tiny pearl stickpin, and folded pocket square.",
    },
  ],
  novelist: [
    {
      src: "/portraits/novelist-2.jpg",
      alt: "A brooding, gaunt Victorian male gothic novelist in his mid-30s with tousled dark hair and a neat goatee, wearing a velvet-lapel literary jacket, loosely knotted cravat, and a feathered quill tucked into his breast pocket.",
    },
    {
      src: "/portraits/novelist-3.jpg",
      alt: "A sharp-eyed young Victorian woman novelist in her late 20s, bareheaded with a plain low bun and thin wire spectacles, wearing a buttoned high-neck literary bodice with a slender dark feather quill tucked at her lapel.",
    },
  ],
  barrister: [
    {
      src: "/portraits/barrister-2.jpg",
      alt: "A razor-sharp young Victorian junior counsel in his early 30s with dark curly hair, wearing crisp white starched courtroom bands and a dark pleated barrister's gown over a buttoned waistcoat.",
    },
    {
      src: "/portraits/barrister-3.jpg",
      alt: "A stern, bareheaded senior Victorian courtroom solicitor in his 60s with receding silver hair, side whiskers, and half-moon wire spectacles, wearing a stiff white wing collar, black silk tie, and heavy black legal robe.",
    },
  ],
  siren: [
    {
      src: "/portraits/siren-2.jpg",
      alt: "A poised Victorian operatic chanteuse in her mid-30s with swept-up hair and a beaded dark velvet ribbon headband, wearing a modest ornate high-necked Victorian lace collar buttoned to the chin over a velvet theatrical bodice.",
    },
    {
      src: "/portraits/siren-3.jpg",
      alt: "A smoky-eyed mature Victorian music-hall contralto in her early 40s with braided side-loops and a tucked silk bow, wearing a tall ruffled high lace standing collar buttoned to the chin over an ornate brocade frog-clasp jacket.",
    },
  ],
  strongman: [
    {
      src: "/portraits/strongman-2.jpg",
      alt: "A massive, barrel-chested Victorian circus and music-hall strongman in his late 30s with a curled handlebar moustache, wearing a modest high-necked striped ribbed wool athletic jersey with a buckled leather shoulder strap.",
    },
    {
      src: "/portraits/strongman-3.jpg",
      alt: "A towering, burly older Thames dock stevedore strongman in his late 40s with a bushy salt-and-pepper beard and coarse-knitted dockworker's watch cap, wearing a thick knit gansey sweater under a buckled leather harness vest.",
    },
  ],
  captain: [
    {
      src: "/portraits/captain-2.jpg",
      alt: "A salt-bitten Victorian merchant-marine steamship captain in his late 40s wearing a dark peaked braided captain's cap, thick muttonchops, a heavy double-breasted naval peacoat, and a dark wool muffler.",
    },
    {
      src: "/portraits/captain-3.jpg",
      alt: "A hardened North Sea and Arctic-passage sea captain in his late 50s wearing a tall dark fur-trimmed expedition cap, white sea-beard, and high-collared naval duffle storm-coat with horn toggle clasps.",
    },
  ],
  aristocrat: [
    {
      src: "/portraits/aristocrat-2.jpg",
      alt: "A haughty, pale Victorian nobleman in his early 40s with silver temples and an imperial moustache, wearing a high-collared dark velvet opera cloak over a crisp white evening collar, white silk cravat, and fine monocle cord.",
    },
    {
      src: "/portraits/aristocrat-3.jpg",
      alt: "A frosty, regal younger Victorian countess in her early 30s with a tall evening coiffure crowned by a delicate dark-jet tiara comb, wearing a modest high-collared dark fur-trimmed velvet winter mantle and pearl ear-drops.",
    },
  ],
};

export const PORTRAIT_VARIANTS: Record<string, readonly PortraitEntry[]> = Object.fromEntries(
  Object.keys(PORTRAIT).map((id) => [
    id,
    [
      { src: PORTRAIT[id]!, alt: PORTRAIT_ALT[id] ?? "" },
      ...(EXTRA_PORTRAITS[id] ?? []),
    ],
  ]),
);

export function normalizePortraitVariant(professionId: string | null | undefined, v?: unknown): 1 | 2 | 3 {
  if (!professionId) return 1;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 3) return 1;
  if (v > (PORTRAIT_VARIANTS[professionId]?.length ?? 1)) return 1;
  return v as 1 | 2 | 3;
}

export function portraitFor(professionId: string, v?: 1 | 2 | 3): string {
  return PORTRAIT_VARIANTS[professionId]?.[normalizePortraitVariant(professionId, v) - 1]?.src ?? PORTRAIT[professionId] ?? "";
}

export function portraitThumbFor(professionId: string, v?: 1 | 2 | 3): string {
  return portraitFor(professionId, v).replace("/portraits/", "/portraits/thumbs/").replace(/\.jpg$/, ".webp");
}

export function portraitAltFor(professionId: string, v?: 1 | 2 | 3): string {
  return PORTRAIT_VARIANTS[professionId]?.[normalizePortraitVariant(professionId, v) - 1]?.alt ?? PORTRAIT_ALT[professionId] ?? `${PROF_BY_ID[professionId]?.name ?? "Investigator"}, mourning cabinet card`;
}

const QUICK_SKILLS = new Set<SkillId>(["investigation", "forensics", "medicine", "navigation", "ancient", "occult"]);

export function isCabinet(id: string | null | undefined): boolean {
  return !!id && !!PROF_BY_ID[id];
}

export function pastEffect(b: BackstoryDef): string {
  const bits: string[] = [];
  for (const k of STATS) {
    const n = b.mods[k];
    if (!n) continue;
    bits.push(`${STAT_NAME[k]} ${n > 0 ? "+" : "−"}${Math.abs(n)}`);
  }
  const skills = [...(b.skills ?? [])];
  if (b.skill) skills.push(b.skill);
  for (const s of skills) bits.push(`${s.n > 0 ? "+" : "−"}${Math.abs(s.n)} ${SKILL_NAME[s.id]}`);
  if (b.clue === "C") bits.push("Starts with: 1 Chart Evidence");
  else if (b.clue === "F") bits.push("Starts with: 1 Forensic Evidence");
  else if (b.clue === "A") bits.push("Starts with: 1 Arcane Evidence");
  else if (b.clue === "T") bits.push("Starts with: 1 Testimony Evidence");
  if (b.purse) bits.push(`Starts with: ${b.purse} shilling${b.purse === 1 ? "" : "s"}`);
  if (b.item === "salts") bits.push("Starts with: Smelling Salts");
  else if (b.item === "lantern") bits.push("Starts with: Bull's-Eye Lantern");
  else if (b.item === "holy") bits.push("Starts with: Holy Water");
  else if (b.item === "compass") bits.push("Starts with: Pocket Compass");
  else if (b.item === "kit") bits.push("Starts with: Surgeon's Kit");
  else if (b.item === "laudanum") bits.push("Starts with: Laudanum Vial");
  else if (b.item === "letter") bits.push("Starts with: Letter of Introduction");
  else if (b.item === "cane") bits.push("Starts with: Sword-Cane");
  else if (b.item) bits.push("Starts with: a starting item");
  return bits.join(", ");
}

export function bandWord(band?: 1 | 2) {
  return band === 2 ? "Band II" : band === 1 ? "Band I" : "";
}

function traitOf(id: string) {
  return TRAITS.find((t) => t.id === id);
}

export function focusKeys(t: TraitDef): string[] {
  if (t.name === "Quick Study") return [];
  return (t.names ?? []).map((n) => (n.stat ? `stat:${n.stat}` : `skill:${n.skill}`));
}

export function focusClash(a: TraitDef, b: TraitDef): boolean {
  if (a.kind === b.kind) return false;
  const keys = new Set(focusKeys(a));
  return focusKeys(b).some((k) => keys.has(k));
}

function matchBands(boons: TraitDef[], banes: TraitDef[]): boolean {
  const pool = banes.map((b) => b.band ?? 1);
  const needs = boons.map((b) => b.band ?? 1).sort((a, b) => b - a);
  const used = new Array(pool.length).fill(false);
  for (const need of needs) {
    let pick = -1;
    for (let i = 0; i < pool.length; i++) {
      if (used[i] || pool[i]! < need) continue;
      if (pick < 0 || pool[i]! < pool[pick]!) pick = i;
    }
    if (pick < 0) return false;
    used[pick] = true;
  }
  return true;
}

export function cabinetReady(professionId: string | null | undefined, ids: string[]): boolean {
  if (!isCabinet(professionId)) return false;
  const picked = ids.map(traitOf).filter((t): t is TraitDef => !!t);
  if (picked.length !== ids.length) return false;
  if (picked.some((t) => t.calling !== professionId)) return false;
  const boons = picked.filter((t) => t.kind === "boon");
  const banes = picked.filter((t) => t.kind === "bane");
  if (boons.length < 1 || boons.length > 2 || banes.length < 1 || banes.length > 2) return false;
  if (boons.length > banes.length) return false;
  if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return false;
  return matchBands(boons, banes);
}

const CORE_LOCK = new Set([
  "inspector", "urchin", "officer", "agent", "keeper", "surgeon", "captain",
  "smuggler", "apothecary", "scholar", "vicar", "occultist", "reporter",
  "medium", "antiquarian", "darling", "novelist", "barrister", "siren", "aristocrat",
]);

function lockedKeys(professionId: string): Set<string> {
  const prof = PROF_BY_ID[professionId];
  const keys = new Set<string>();
  if (!prof) return keys;
  for (const k of STATS) if (prof.stats[k] >= 7) keys.add(`stat:${k}`);
  for (const [id, n] of Object.entries(prof.skills)) if ((n ?? 0) >= 3) keys.add(`skill:${id}`);
  return keys;
}

export function focusLocked(professionId: string | null | undefined, t: TraitDef): boolean {
  if (!professionId || !CORE_LOCK.has(professionId) || t.kind !== "boon") return false;
  const locked = lockedKeys(professionId);
  return focusKeys(t).some((k) => locked.has(k));
}

function bandAlone(professionId: string | null | undefined, current: string[], t: TraitDef): boolean {
  if ((professionId !== "smuggler" && professionId !== "apothecary") || t.kind !== "boon" || (t.band ?? 1) < 2) return false;
  const banes = current.map(traitOf).filter((x): x is TraitDef => !!x && x.kind === "bane");
  return !banes.some((b) => (b.band ?? 1) >= 2);
}

export function canTakeTrait(professionId: string | null | undefined, current: string[], id: string): boolean {
  if (current.includes(id)) return true;
  const t = traitOf(id);
  if (!t) return false;
  if (!isCabinet(professionId)) return current.length < 2 && !t.calling;
  if (t.calling !== professionId || (t.kind !== "boon" && t.kind !== "bane")) return false;
  if (focusLocked(professionId, t)) return false;
  if (bandAlone(professionId, current, t)) return false;
  const next = [...current, id];
  const picked = next.map(traitOf).filter((x): x is TraitDef => !!x);
  const boons = picked.filter((x) => x.kind === "boon");
  const banes = picked.filter((x) => x.kind === "bane");
  if (boons.length > 2 || banes.length > 2) return false;
  if (t.kind === "boon" && boons.length > 1 && boons.length > banes.length) return false;
  if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return false;
  if (boons.length && banes.length && !matchBands(boons, banes)) return false;
  return true;
}

export function cabinetNote(professionId: string | null | undefined, ids: string[]): string {
  if (!isCabinet(professionId)) return "";
  const picked = ids.map(traitOf).filter((t): t is TraitDef => !!t);
  const boons = picked.filter((t) => t.kind === "boon");
  const banes = picked.filter((t) => t.kind === "bane");
  if (cabinetReady(professionId, ids)) return boons.length === 2 ? "Two boons, two banes. The bands agree." : "One boon and at least one bane. The bands agree.";
  if (!boons.length || !banes.length) return "Choose 1 Boon and 1 Bane. A second Boon is allowed only with a second Bane.";
  if (boons.length > banes.length) return "A second Boon is allowed only when you also take a second Bane.";
  if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return "A Boon and a Bane may not name the same Primary or Skill.";
  if (!matchBands(boons, banes)) return "A Band II Boon requires a Band II Bane.";
  return "The temper is not yet balanced.";
}

export function quickStudy(skill: SkillId): boolean {
  return QUICK_SKILLS.has(skill);
}

export function hasQuickStudy(traits: string[]): boolean {
  return traits.some((id) => id === "dl-quick" || id === "in-quick" || id === "of-quick" || id === "kp-quick" || id === "hs-quick" || id === "cp-quick" || id === "sg-quick" || id === "ap-quick" || id === "sc-quick" || id === "vc-quick" || id === "oc-quick" || id === "rp-quick" || id === "md-quick" || id === "aq-quick");
}

export function trainOffer(professionId: string | null | undefined, traits: string[], skill: SkillId, current: number, siteId?: string): { cost: number; barred: boolean; named: boolean; bethlem: boolean } {
  const next = current + 1;
  const start = (professionId ? PROF_BY_ID[professionId]?.skills[skill] : 0) ?? 0;
  const quick = hasQuickStudy(traits);
  const namedSkill = quick && quickStudy(skill);
  const locked = namedSkill && start >= 3;
  const struck = locked || (quick && professionId === "smuggler" && skill === "streetwise" && start >= 3);
  const bethlem = siteId === "L-SB4" && (skill === "mesmerism" || skill === "medicine");
  let off = 0;
  if (namedSkill && !locked) off += 1;
  if (bethlem) off += 1;
  if (off > 1) off = 1;
  return { cost: Math.max(1, next - off), barred: struck, named: off > 0 && namedSkill && !locked, bethlem: bethlem && off > 0 };
}

const LOCK_LINE = "No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher.";

export function traitHint(professionId: string | null | undefined, current: string[], id: string): string {
  if (!professionId || current.includes(id)) return "";
  if (canTakeTrait(professionId, current, id)) return "";
  const t = traitOf(id);
  const fallback = "You can't take this with the Calling and Traits you have.";
  if (!t) return fallback;
  if (focusLocked(professionId, t)) return `You can't take this: ${LOCK_LINE}`;
  if (bandAlone(professionId, current, t)) return "You can't take this: A Band II Boon needs a Band II Bane.";
  const picked = [...current.map(traitOf).filter((x): x is TraitDef => !!x), t];
  if (picked.some((a, i) => picked.slice(i + 1).some((b) => focusClash(a, b)))) return "You can't take this: A Boon and a Bane may not name the same Primary or Skill.";
  const boons = picked.filter((x) => x.kind === "boon");
  const banes = picked.filter((x) => x.kind === "bane");
  if (t.kind === "boon" && boons.length > banes.length) return "You can't take this: A second Boon is allowed only with a second Bane.";
  if (boons.length && banes.length && !matchBands(boons, banes)) return "You can't take this: A Band II Boon needs a Band II Bane.";
  return fallback;
}

export type CallingCircle = "law" | "lore" | "society";

export const CALLING_CIRCLES: readonly {
  id: CallingCircle;
  label: string;
  members: readonly string[];
}[] = [
  {
    id: "law",
    label: "Law & Street",
    members: ["inspector", "agent", "barrister", "officer", "urchin", "reporter", "strongman"],
  },
  {
    id: "lore",
    label: "Medicine & Lore",
    members: ["surgeon", "apothecary", "keeper", "scholar", "vicar", "occultist", "antiquarian"],
  },
  {
    id: "society",
    label: "Society & Sea",
    members: ["darling", "aristocrat", "novelist", "siren", "medium", "smuggler", "captain"],
  },
] as const;

export function circleOf(professionId: string): CallingCircle {
  for (const c of CALLING_CIRCLES) {
    if (c.members.includes(professionId)) return c.id;
  }
  return "law";
}

/** 1–3 star complexity rating for the Step I star filter (All ★, ★, ★★, ★★★). */
export const CALLING_COMPLEXITY: Record<string, 1 | 2 | 3> = {
  inspector: 1,
  surgeon: 1,
  scholar: 1,
  vicar: 1,
  reporter: 1,
  officer: 1,
  agent: 1,
  keeper: 2,
  urchin: 2,
  darling: 2,
  strongman: 2,
  captain: 2,
  apothecary: 2,
  antiquarian: 2,
  barrister: 2,
  siren: 2,
  occultist: 3,
  medium: 3,
  smuggler: 3,
  novelist: 3,
  aristocrat: 3,
};

/** Anna's 5 cleanest Run-1 starter recommendations (highlighted with a subtle "Starter pick" tag on the Calling spotlight). */
export const CLEANEST_STARTERS = new Set(["inspector", "surgeon", "vicar", "reporter", "scholar"]);

export function callingStars(professionId: string): 1 | 2 | 3 {
  return CALLING_COMPLEXITY[professionId] ?? 2;
}

export function traitDisableReason(
  professionId: string | null | undefined,
  current: string[],
  id: string,
): string | null {
  if (current.includes(id)) return null;
  const t = traitOf(id);
  if (!t || !professionId) return "Unavailable";
  const prof = PROF_BY_ID[professionId];
  if (focusLocked(professionId, t)) {
    return `Locked by ${prof?.name ?? "Calling"}'s focus`;
  }
  if (bandAlone(professionId, current, t)) {
    return "Requires a Band II Bane first";
  }
  const picked = current.map(traitOf).filter((x): x is TraitDef => !!x);
  const clash = picked.find((other) => focusClash(other, t));
  if (clash) {
    return `Focus clash with ${clash.name}`;
  }
  const boons = picked.filter((x) => x.kind === "boon");
  const banes = picked.filter((x) => x.kind === "bane");
  if (t.kind === "boon" && boons.length >= 2) return "Maximum 2 Boons chosen";
  if (t.kind === "bane" && banes.length >= 2) return "Maximum 2 Banes chosen";
  if (!canTakeTrait(professionId, current, id)) return "Band balance will not match";
  return null;
}

export interface CallingArtDef {
  callingId: string;
  id: string;
  name: string;
  summary: string;
}

export const CALLING_ARTS: Record<string, CallingArtDef> = {
  scholar: {
    callingId: "scholar",
    id: "art-scholar",
    name: "Marginalia Cross-Reference",
    summary: "Once/day, 0h at an Institution or Ruin: spend 1 Chart or Testimony for +1 Arcane and +1 to your next Lore or Ancient test today.",
  },
  inspector: {
    callingId: "inspector",
    id: "art-inspector",
    name: "Warrant of Entry",
    summary: "Once/day, 0h in London at an Institution, Society, or Rookery: −1 Peril and waive up to 2s entry cost on your next test today.",
  },
  surgeon: {
    callingId: "surgeon",
    id: "art-surgeon",
    name: "Field Triage",
    summary: "Once/day, 0h anywhere when hurt: restore 2 Health without Sanity loss (+1 Sanity if Health was 2 or lower).",
  },
  vicar: {
    callingId: "vicar",
    id: "art-vicar",
    name: "Vesper Benediction",
    summary: "Once/day, 0h at a Sacred site or at Dusk (≤2h): restore 1 Sanity and gain +2 to tonight's Night Roll d20.",
  },
  occultist: {
    callingId: "occultist",
    id: "art-occultist",
    name: "Chalk Reckoning",
    summary: "Once/day, 0h anywhere: spend 1 Reagent (or take 1 Taint) for Advantage on your next Occult, Ancient, Ward, or Banish test today.",
  },
  urchin: {
    callingId: "urchin",
    id: "art-urchin",
    name: "Alleyway Shortcut",
    summary: "Once/day, 0h in London: your next London travel leg costs 0 Hours and 0s.",
  },
  reporter: {
    callingId: "reporter",
    id: "art-reporter",
    name: "Stop the Press",
    summary: "Once/day, 0h with ≥1 Testimony: spend 1 Testimony for +2s and −1 local Infamy (or +1 Deeds once per Act if Infamy is 0).",
  },
  officer: {
    callingId: "officer",
    id: "art-officer",
    name: "Close Ranks",
    summary: "Once/day, 0h anywhere: +1 to your next Confrontation, Force, or Expedition Hazard test today, and ignore 1 Health loss from the next wound today.",
  },
  medium: {
    callingId: "medium",
    id: "art-medium",
    name: "Part the Veil",
    summary: "Once/day, 0h with ≥2 Sanity: gain +1 Arcane (at a Sacred, Necropolis, or Ruin site) or +1 Testimony, and +1 to your next Mesmerism or Occult test today (at Terror 10+, also +1 Taint).",
  },
  antiquarian: {
    callingId: "antiquarian",
    id: "art-antiquarian",
    name: "Provenance Ledger",
    summary: "Once/day, 0h at an Institution, Ruin, or Market (or holding a Relic): gain +1 Arcane (at a Ruin or with a Relic) or +2s, and +1 to your next Investigation or Ancient Languages test today.",
  },
  apothecary: {
    callingId: "apothecary",
    id: "art-apothecary",
    name: "Bitter Draught",
    summary: "Once/day, 0h with ≥1 Reagent or ≥1s: spend 1 Reagent (or 1s) to restore 1 Health and 1 Sanity, satisfy your daily dose, and gain +1 to your next Medicine or Willpower test today.",
  },
  agent: {
    callingId: "agent",
    id: "art-agent",
    name: "Dead Drop",
    summary: "Once/day, 0h in London: strike 1 local Infamy and gain +1 Forensic (or +1 Chart if Infamy is 0), plus −1 Peril on your next Investigation, Stealth, or Shadowing test today.",
  },
  keeper: {
    callingId: "keeper",
    id: "art-keeper",
    name: "Iron Keys & Quiet Voice",
    summary: "Once/day, 0h anywhere: restore 1 Sanity, and gain +2 (ignoring Sanity impairment) on your next Intimidation, Mesmerism, or Calm the Raving test today.",
  },
  smuggler: {
    callingId: "smuggler",
    id: "art-smuggler",
    name: "False Manifest",
    summary: "Once/day, 0h at a Port, Docks, or Southwark site (or with ≥1s): gain +2s, and your next Market purchase or water fare today costs 2s less (min 0s) with Excise checks waived.",
  },
  darling: {
    callingId: "darling",
    id: "art-darling",
    name: "The Calling Card",
    summary: "Once/day, 0h at a Society site or in Mayfair: gain +1s (+2s at Standing 2+) and +1 to your next Charm or Etiquette test today.",
  },
  novelist: {
    callingId: "novelist",
    id: "art-novelist",
    name: "Ink & Candlelight",
    summary: "Once/day, 0h anywhere: spend 1 Testimony (or 1 Sanity if at 0 Testimony) for +1 Arcane and +1 to your next Occult or Investigation test today.",
  },
  barrister: {
    callingId: "barrister",
    id: "art-barrister",
    name: "Point of Order",
    summary: "Once/day, 0h at an Institution, Society site, or Temple: clear 1 Infamy here (or +1 Testimony if clean) and +1 to your next Deception or Investigation test today.",
  },
  siren: {
    callingId: "siren",
    id: "art-siren",
    name: "Hold the Room",
    summary: "Once/day, 0h at a Society site, Rookery, or Southwark: restore 1 Sanity and +1 to your next Charm, Seduction, or Deception test today.",
  },
  strongman: {
    callingId: "strongman",
    id: "art-strongman",
    name: "Heave the Chain",
    summary: "Once/day, 0h anywhere: prevent the next 1 Health loss today and gain +1 to your next Strength, Force, or Confrontation test today.",
  },
  captain: {
    callingId: "captain",
    id: "art-captain",
    name: "Dead Reckoning",
    summary: "Once/day, 0h at a Port, Docks, or Overseas/Polar site: gain +1 Chart (or 1h off your next travel leg) and +1 to your next Navigation or Survival test today.",
  },
  aristocrat: {
    callingId: "aristocrat",
    id: "art-aristocrat",
    name: "Family Credit",
    summary: "Once/day, 0h at a London Society site, Market, or Mayfair: gain +2s (+3s at Mayfair Standing 2+) and −1s on your next Market or Hire cost today.",
  },
};

export function callingArtFor(professionId: string | null | undefined): CallingArtDef | null {
  return professionId ? CALLING_ARTS[professionId] ?? null : null;
}

export const COMPANIONS: CompanionDef[] = [
  { id: "eliza", name: "Constable Eliza Hart", role: "Police", home: "L-WC1", hire: 3, skill: "investigation", skillValue: 3, text: "Once a day, reroll a failed Perception test.", agenda: "Justice for a dead partner." },
  { id: "margaret", name: "Dr. Margaret Hale", role: "Physician", home: "L-MB3", hire: 4, skill: "medicine", skillValue: 4, text: "Rest restores 2 extra Health once a day.", agenda: "A cure that does not become a weapon." },
  { id: "pryce", name: "Major Edmund Pryce", role: "Officer", home: "L-MB2", hire: 4, skill: "firearms", skillValue: 3, text: "Your first full success in a confrontation scores 1 extra hit.", agenda: "Atonement, paid in cold churches." },
  { id: "kit", name: "Kit Fennick", role: "Urchin", home: "L-WC1", hire: 1, skill: "streetwise", skillValue: 4, text: "Once a day you are told the title of the next card in this district.", agenda: "Out of London, then home with coin." },
  { id: "abel", name: "Abel Strand", role: "Smuggler", home: "L-DL1", hire: 3, skill: "navigation", skillValue: 4, text: "River and packet legs are free and 1 Hour shorter.", agenda: "A debt that ends in Canton." },
  { id: "septimus", name: "Rev. Septimus Grey", role: "Clergy", home: "L-WC3", hire: 2, skill: "occult", skillValue: 3, text: "Rituals cost 1 fewer Reagent.", agenda: "A church that may not survive its secrets." },
  { id: "quill", name: "Mr. Horace Quill", role: "Antiquarian", home: "L-TC4", hire: 3, skill: "ancient", skillValue: 4, text: "+1 Lore while he walks with you.", agenda: "A book that should have stayed sealed." },
  { id: "delphine", name: "Miss Delphine Marsh", role: "Siren", home: "L-SB2", hire: 3, skill: "seduction", skillValue: 4, text: "+1 on Society tests.", agenda: "A standing the salon cannot refuse." },
  { id: "gammage", name: "Mother Gammage", role: "Apothecary", home: "L-DL2", hire: 2, skill: "medicine", skillValue: 2, text: "Buy Reagents for 1s.", agenda: "Burn the dens that fed her." },
  { id: "rook", name: "Mr. Bartholomew Rook", role: "Strongman", home: "L-DL1", hire: 2, skill: "intimidation", skillValue: 4, text: "Once a day he takes 2 Health loss in your place.", agenda: "The docks, still standing." },
  { id: "fane", name: "Sir Aubrey Fane", role: "Aristocrat", home: "L-MB2", hire: 5, skill: "etiquette", skillValue: 4, text: "+2 Charm in Mayfair.", agenda: "A family name washed cleaner than it is." },
  { id: "dutt", name: "Mr. Haricharan Dutt", role: "Surveyor", home: "A4", hire: 2, skill: "navigation", skillValue: 4, text: "Chart costs are 1 lower.", agenda: "Proof the stars, not the sums, are wrong." },
];

export const PROF_BY_ID = Object.fromEntries(PROFESSIONS.map((p) => [p.id, p]));

export const PORTRAIT_NAMES: Record<string, readonly [string, string, string]> = {
  scholar: ["Dr. Adelina Crowe", "Miss Harriet Voss", "Mr. Edmund Hale"],
  inspector: ["Inspector Thaddeus Grimshaw", "Sergeant Eliza Crowe", "Inspector Owen Pike"],
  surgeon: ["Dr. Elias Thornwood", "Dr. Margaret Ellison", "Dr. Samuel Hart"],
  vicar: ["Rev. Arthur Pym", "Rev. Clara Henshaw", "Rev. Thomas Alden"],
  occultist: ["Mordecai Vetch", "Mrs. Ianthe Quill", "Mr. Silas Rook"],
  urchin: ["Tobias \"Sparrow\" Nye", "Nell \"Wren\" Carter", "Jim \"Soot\" Bailey"],
  reporter: ["Margaret Quill", "Mr. Edwin Hart", "Miss Clara Finch"],
  officer: ["Captain Rupert Ashdown", "Major Helen Ward", "Captain James Calder"],
  medium: ["Madame Elise Vane", "Mrs. Agnes Pell", "Miss Lila Shore"],
  antiquarian: ["Mr. Barnaby Aldridge", "Miss Dorothea Keene", "Mr. Felix Marlow"],
  apothecary: ["Mr. Cornelius Wren", "Mrs. Ada Pell", "Mr. Jonas Crick"],
  agent: ["Mr. Jonah Pike", "Miss Harriet Cole", "Mr. Edwin Marsh"],
  keeper: ["Mr. Obadiah Stoke", "Mrs. Ruth Calder", "Mr. Amos Greer"],
  smuggler: ["Mrs. Nell Tarrant", "Mr. Caleb Dyer", "Miss Ruth Keene"],
  darling: ["Miss Lavinia Croft", "Lady Beatrice Holm", "Miss Clara Vane"],
  novelist: ["Mrs. Eleanor Drury", "Miss Ada Quill", "Mr. Julian Hart"],
  barrister: ["Mr. Crispin Holt", "Miss Helena March", "Mr. Arthur Keene"],
  siren: ["Miss Delphine Marsh", "Miss Rosalind Vale", "Mrs. Evangeline Crowe"],
  strongman: ["Bartholomew Rook", "Mr. Silas Dunn", "Mrs. Martha Keel"],
  captain: ["Captain Josiah Keel", "Captain Margaret Hale", "Captain Owen Dyer"],
  aristocrat: ["Lady Honoria Ashcombe", "Lord Edmund Voss", "Lady Clara Whitmore"],
};
export const COMP_BY_ID = Object.fromEntries(COMPANIONS.map((c) => [c.id, c]));

