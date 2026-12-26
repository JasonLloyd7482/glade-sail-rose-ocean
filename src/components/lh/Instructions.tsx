import { useCallback, useEffect, useRef, useState } from "react";
import { EVIDENCE_NOTE, WithEvidence } from "@/components/lh/EvidenceNote";
import { QUICK_STUDY_TEXT } from "@/game/people";
import { resetHints } from "@/game/hints";
import { playSfx } from "@/game/sound";

type Swatch = "gold" | "gutter" | "cold" | "sick" | "out";

type Row = { pin: number; label: string; detail?: string; swatch?: Swatch };

type Section = { heading: string; text: string };

export type ManualPage = {
  id: number;
  title: string;
  note: string;
  rules: string[];
  sections?: Section[];
  quick?: string[];
  clauses?: string[];
  rows?: Row[];
  bubbles?: { pin: number; text: string }[];
};

const VEIL =
  "The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.";

const CLAUSES = [
  "Quick Study never discounts a skill a calling starts at 3 or higher, and it applies only to the Train action, not to Start XP at creation.",
  "Quick Study only changes what Training costs. It does not raise any score, and it does not count as naming a skill when you choose a Boon and a Bane.",
  QUICK_STUDY_TEXT,
  "If a Calling would start with no Experience, it starts with 2.",
  "A score bonus never counts toward a skill-level requirement, so Knows Every Alley never unlocks Navigation 4.",
  "An effect that ignores Weather, Peril, or a Night Table result never cancels a Trait, so Shell-Shock, Doss-House Thief, and Sleepwalker still fire.",
  "Sleepwalker moves after the lodging check and keeps the lodging already taken.",
  "An on-fail trigger, such as Knows a Liar or The Hunch, reads the final result after any reroll.",
  "Suppress the Compulsion can't suspend your own Banes.",
];

function taught(page: Omit<ManualPage, "rules"> & { sections: Section[] }): ManualPage {
  return { ...page, rules: page.sections.map((s) => s.text) };
}

export const MANUAL_PAGES: ManualPage[] = [
  taught({
    id: 1,
    title: "How You Win",
    note: "Miss Ada Quill has nine mornings. The archivist has not promised her a tenth.",
    sections: [
      {
        heading: "London stands, or London falls",
        text: "London stands, or London falls. That question is settled first. Only then does anyone ask how well you are remembered.",
      },
      {
        heading: "Win and loss",
        text: "Close the Case with enough Deeds and Terror under 12 for The Lantern Held. Close it otherwise for The Fog Remembers. If the last night comes with the Case still open, enough table Deeds bring A Quiet Survival; too few bring The Unproven Case. Terror 15 is London Goes Dark. If every investigator falls and no successor takes the coat, The Lamp Passes to No One.",
      },
      {
        heading: "Deeds",
        text: "Deeds do not keep the city standing by themselves. They unlock milestones, pay for Call in a Deed, and decide which ending London writes. If London survives, your total sets a rank. If Terror reaches 15, the Deeds appear only on the Epitaph, and the rank reads Lost with the city.",
      },
      {
        heading: "The Ninth Night",
        text: "The Ninth Night: nine Days, in three Acts of three. After Night 9, each unanswered World Imperative adds +3 Terror. If three or more London districts stand in Lockdown, or both Dooms have struck Calamity, Dawn names a Forced Reckoning and that night is the last. If Terror stays under 15, the ending still depends on the Case and your Deeds.",
      },
      {
        heading: "The Veil Holds",
        text: `${VEIL} Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.`,
      },
      {
        heading: "One board",
        text: "If you sit alone and London survives, read your Deeds against this table, exactly. One shared board. One to four investigators. Full lookup tables live in Help.",
      },
    ],
  }),
  taught({
    id: 2,
    title: "Your First Day",
    note: "Ada's coat has seven hours in the pocket. She means to spend them before the lamps are lit.",
    quick: [
      "A solo investigator has 7 Hours. At two or more seats, each has 6.",
      "Strain is two tests using the same stat or skill in a row. The second is Strain −2.",
      "The lamplighters pass along the cobbles — London is After Dark.",
      "Safe lodging is a bed you can pay for. Exposed lodging lets the night tax Health or Sanity.",
      "The first to pass takes the lamp and 1 shilling. One night adds at most +4 Terror.",
      "FIRST DAY: Travel to a site, take on what waits there, and gather your first Evidence before nightfall. The first Evidence on Day 1 gives +1 XP, once per game.",
      "Each Day, your first daytime action other than Travel that costs 2 or more Hours costs 1 fewer Hour.",
      "The Hour pips beside your Hours show what is left, and each action shows the Hours it will spend.",
    ],
    sections: [
      {
        heading: "What woke",
        text: "A new game may roll A Heart in London, A Doom Abroad, or both. Dawn 1 names what woke. The roll carries no penalty. The Calling list may open on Beginners only; choose Show every board for the fuller roster. Scotland Yard Inspector, East End Street Urchin, Grizzled Retired Army Officer, Thames Dock Strongman, Society Darling, Discreet Private Inquiry Agent, Stoic Asylum Keeper, Harley Street Surgeon, Cursed Naval Captain, Wily Thames Smuggler, and Back-Alley Apothecary choose 1 of 4 Pasts, then Boons and Banes as Page 3 describes.",
      },
      {
        heading: "Morning",
        text: "The Morning Chronicle opens the day: Terror, a rumour, and any live crisis and its Answer. Look at the Weather card. A solo investigator has 7 Hours a day; at two or more seats, each has 6. Ada, as Inspector, starts at The London Hospital.",
      },
      {
        heading: "Through the day",
        text: "Tap a district, then a site. Investigate (2 Hours) draws another Encounter, or tries a hidden door. Travel: you land only at the last site, and the street notices. Roll low against your Score (Page 5). At 2 Hours or fewer: The lamplighters pass along the cobbles — London is After Dark. That is the Lamplighter's Call. It does not stop play. Pass when you choose. The first to pass takes the lamp tomorrow and 1 shilling.",
      },
      {
        heading: "Lodging and the night",
        text: "Safe lodging is a bed you can pay for, or a roof the site already makes safe. Exposed lodging lets the night tax Health or Sanity. The Night Telegram names tonight's Omen, the Night Roll, and any Breach. One night adds at most +4 Terror. An Act is 3 Days. Strain is two tests using the same stat or skill in a row. The second is Strain −2. Each night, roll a d20. This is the Night Roll. 1–3: Terror rises by 1. On a 3, you also have a Dream Vision. 4: The site worsens. Your lodging slips one step: Calm, Tense, Blighted, Infested, Corrupted. 5–20: A quiet night. When Terror is 8 or more: Terror on 1–3, the site worsens on 4–5, quiet on 6–20. Paranoia: after three Night Rolls in a row without Terror rising, roll two d20s each night and keep the lower. It ends when a Night Roll raises Terror. The risk line shows how many Night Rolls in a row have passed without Terror rising. Before the roll, choose how to spend the night. Sleep: You rest as usual. The Night Roll is unchanged. Keep watch alone: No rest. +1 Arcane Evidence, −2 on the roll. Keep watch together: No rest. −1 Bond, +1 Arcane Evidence, +2 on the roll. No rest means no lodging recovery that night. Exposed lodging still takes its toll. Bond is how far your companion trusts you, from 0 to 3. At 0, they won't keep watch with you. Evidence: keeping watch gives one Evidence of the kind this place is known for. At the British Museum, that's +1 Arcane Evidence.",
      },
    ],
  }),
  taught({
    id: 3,
    title: "Making Your Investigator",
    note: "Creation is not yet the hunt. The first Dawn is.",
    quick: [
      "Choose 1 of 4 Pasts.",
      "Keep 1 Boon and 1 Bane, or 2 and 2.",
      "A Band II Boon needs a Band II Bane.",
      "No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher.",
      "Traits add at most +1 to one test.",
    ],
    clauses: CLAUSES,
    sections: [
      {
        heading: "Before the hunt",
        text: "Character creation is not yet the game. A Calling is your profession and starting board: Strength, Charm, Lore, Perception, Intelligence, Willpower, Skills, Health and Sanity, purse, income, starting site, kit, passives and rite. Sanity at 0 is the same end as Health at 0: a final stand, one act that will succeed, then the lamp passes. The stars in the upper right of each Calling card show its difficulty: ★ is straightforward, ★★ asks more of you, and ★★★ is the most demanding. BEGINNER marks a Calling suited to a first game; the two marks are separate.",
      },
      {
        heading: "A Past",
        text: `Each Core calling offers 4 Pasts. Choose one. A Past slightly reshapes your statistics and gives a starting gift in plain words, for example Starts with: 1 Forensic Evidence. ${EVIDENCE_NOTE}`,
      },
      {
        heading: "Boons and Banes",
        text: "Each Core calling then offers Boons and Banes, labeled Band I or Band II. All 21 Callings now each carry 3 mourning cabinet-card portraits, cycled with ‹ and ›, and full 8-Boon / 8-Bane Cabinets, plus a once-per-day Signature Calling Art alongside the once-per-Act Rite. Every Calling card previews its Strength, Weakness, and Signature Calling Art before selection. A custom name is preserved while you cycle. Keep 1 Boon and 1 Bane. A second Boon is allowed only with a second Bane, up to 2 and 2. A Band II Boon needs a Band II Bane. A Boon and a Bane may not name the same Primary or Skill. Traits add at most +1 to one test. Charm bonuses do not stack. Only the highest flat Charm bonus counts. Mastery unlocks at Skill 6.",
      },
      {
        heading: "The lock",
        text: "No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher.",
      },
      {
        heading: "Names on the sheet",
        text: "Trait and Past names print up front and in Show the roll.",
      },
    ],
    rows: [
      { pin: 1, label: "Health", detail: "7 / 7" },
      { pin: 2, label: "Sanity", detail: "7 / 7" },
      { pin: 3, label: "Terror", detail: "3" },
      { pin: 4, label: "Hours", detail: "7 / 7" },
      { pin: 5, label: "Strain", detail: "−2" },
    ],
    bubbles: [
      { pin: 1, text: "Health is harm you can still take. At 0, Ada faces the final stand." },
      { pin: 2, text: "Sanity at 0 matches Health at 0. The mind has left, and the stand is the same." },
      { pin: 3, text: "Terror on your sheet is the city's doom clock, not a wound of your own." },
      { pin: 4, text: "Hours are the day. Seven if Ada sits alone. Six if someone shares the table." },
      { pin: 5, text: "Strain is two tests using the same stat or skill in a row. The second costs −2." },
    ],
  }),
  {
    id: 4,
    title: "The London Map, Mood Lamps & Rituals",
    note: "She taps the map. The lamp on the corner is already guttering.",
    rules: [
      "Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.",
      "The investigator's card names the weather, the days it has left, and its one rule. The map wears that weather as a light.",
      "Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.",
      "Travel spends Hours, and sometimes a fare. You stop only where you end up. You can't act at sites you pass through. Walking to a neighbouring district costs 2 Hours. Moving to another site in the same district costs 1 Hour. A River crossing costs 1 Hour and 1 shilling. A hansom cab makes a Walk 1 Hour and 1 shilling, and ignores the extra Hour that rain, fog, or a Delicate Constitution would add. The travel button names the Hours before you go. Each site's card names one Site Action, the work you can do there.",
      "Ward costs 1 Reagent. Cleanse costs 2. Great Cleansing costs 3, plus 1 Arcane. The Occultist's Chalk Enough cuts Cleanse to 1 Reagent instead of 2. A Reagent is bought at Market. Arcane is the rarer stock.",
      "Christ Church, the Rookery, the Carlton Club and London Bridge Terminus each offer a choice of Site Actions for the same Hours.",
    ],
    rows: [
      { pin: 1, label: "British Museum", detail: "Calm", swatch: "gold" },
      { pin: 2, label: "London Stone", detail: "Tense", swatch: "gutter" },
      { pin: 3, label: "Music Hall", detail: "Blighted", swatch: "cold" },
      { pin: 4, label: "Limehouse", detail: "Infested", swatch: "sick" },
      { pin: 5, label: "Bank", detail: "Corrupted", swatch: "out" },
    ],
    bubbles: [
      { pin: 1, text: "Warm gold. Calm has no extra peril. Sanctified cancels 1 Omen or Breach Terror." },
      { pin: 2, text: "Guttering amber. Tense. Hostile encounters here are one harder." },
      { pin: 3, text: "Grey-blue. Blighted. Tests are one harder." },
      { pin: 4, text: "Sick red. Infested. Tests are one harder, and a manifestation keeps the place." },
      { pin: 5, text: "Out. Corrupted costs 1 Sanity at night. Travel and the Site Action sit on the card below." },
    ],
  },
  {
    id: 5,
    title: "Reading a Roll: Odds, Peril & Strain",
    note: "Ada's first test is Forensics. The card tells her the odds before the die is cast.",
    rules: [
      "Full Success 8 in 12, Complicated 2 in 12, Fail 2 in 12",
      "(These are the odds for Ada's Score 9 test below.)",
      "Complicated means you get what you came for, but it costs you.",
      "Score is your Primary, plus the Skill if one applies, plus anything under Helps. Target is the die, plus Peril from anything under Hurts that raises Peril.",
      "INT stands for Intelligence.",
      "INT 7 + Forensics +1 + Police Surgeon's Friend +1 = Score 9 vs Target 3 (die 3): Full Success",
      "You want the die low: if your Score beats the Target, that is a Full Success. If the Score equals the Target, or the Target is only 1 higher than the Score, that is Complicated. If the Target is 2 or more higher than the Score, that is a Fail.",
      "A natural 1 is never a Fail; it counts as Complicated at worst. A natural 12 always fails.",
      "Peril comes from what raises it: Terror, the dark, Isolation, the site, the district's mood, and the card. Strain lowers your Score instead.",
      "Each tested choice shows its roll card: what is tested, your Score and the Peril, what Helps, what Hurts, and three rows that pair each chance with what happens.",
      "Strain: two tests using the same stat or skill in a row. The second is Strain −2, shown under Hurts before you choose.",
      "With advantage or disadvantage you roll two dice. The odds are shown out of 12.",
      "After a Fail, Reroll, once may appear if a Trait, Boon or companion allows it. At a Society site, a Letter of Introduction can turn a Complicated result into a Full Success.",
      "On a harder test, say Score 7 After Dark:",
      "Score 7 vs Target 5 (die 4 + Peril 1): Full Success",
      "You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*.",
      "A Crowded mark with a moon empties After Dark. Once a day, a Full Success on a Site Action or Search while Isolated After Dark earns +1 Evidence of that site's kind.",
      "Stealth 4 or higher may Slip away from one encounter a day, never from a Manifestation.",
      "Some rewards offer a fork: Play it safe keeps the usual reward; Press your luck adds a bonus for the cost shown on the button.",
    ],
    rows: [
      { pin: 1, label: "Full Success 8 in 12, Complicated 2 in 12, Fail 2 in 12" },
      { pin: 2, label: "INT stands for Intelligence" },
      { pin: 3, label: "Score 9 vs Target 3 · Full Success" },
      { pin: 4, label: "Score 7 vs Target 5 · Full Success" },
      { pin: 5, label: "Slip away" },
    ],
    bubbles: [
      { pin: 1, text: "These are the odds for Ada's Score 9 test. Complicated means you get what you came for, but it costs you." },
      { pin: 2, text: "Score is the Primary, plus the Skill, plus anything under Helps. Target is the die, plus Peril." },
      { pin: 3, text: "INT 7 + Forensics +1 + Police Surgeon's Friend +1 = Score 9 vs Target 3 (die 3): Full Success." },
      { pin: 4, text: "On a harder test, Score 7 vs Target 5 (die 4 + Peril 1): Full Success." },
      { pin: 5, text: "Stealth 4 or higher may Slip away from one encounter a day, never from a Manifestation." },
    ],
  },
  {
    id: 6,
    title: "Nightfall, Lodging & The Night Telegram",
    note: "She pays for a bed. The telegram still knows the name of the street.",
    rules: [
      "Pass the day when the hours are spent, or sooner if you choose. The button names its odds.",
      "Safe lodging is a bed you can pay for. Exposed lodging lets the night tax Health or Sanity.",
      "An Omen is the night naming one site to worsen. A ward already there stops it. A Breach is a corrupted place struck again, and it spreads to a neighboring site.",
      "When a foe worsens a site, the Night Telegram names the foe and the site under Antagonists and under Site Changes.",
      "Harbour Dues. Pay 2s, or lose 1 Standing in Docks & Limehouse. Pay 3s when Terror is 10 or more.",
      "The Night choice shows each option's odds as exact counts: Quiet, site worsens, and Terror, out of 20 (out of 400 under Paranoia).",
      "From Terror 5, or when your district has two or more worsened sites, the night may also touch your district: one effect only, named in the Night Telegram.",
    ],
    rows: [
      { pin: 1, label: "Pass the day" },
      { pin: 2, label: "Safe lodging" },
      { pin: 3, label: "Exposed" },
      { pin: 4, label: "Tonight's Omen · warded" },
      { pin: 5, label: "+4 Terror cap" },
      { pin: 6, label: "Read & Rise" },
    ],
    bubbles: [
      { pin: 1, text: "Pass the day ends the hours. One telegram follows, not a stack of cards." },
      { pin: 2, text: "Safe lodging is a paid bed or a sanctified roof. The night's tax does not land." },
      { pin: 3, text: "Exposed means no bed. The night takes a tax in Health or Sanity." },
      { pin: 4, text: "Tonight's Omen names a site. A ward already there stops it." },
      { pin: 5, text: "One night adds at most +4 Terror. The telegram says how many were blocked." },
      { pin: 6, text: "A Breach waits until you choose its spread. Read & Rise then opens the morning." },
    ],
  },
  {
    id: 7,
    title: "The Morning Chronicle & Rising Dread",
    note: "By morning the paper has Ada's crisis, and the city's.",
    rules: [
      "The Morning Chronicle opens the day: Terror as it stands, a rumour, then any live crisis and its Answer.",
      "Underdog's Grace, on Days 4 and 7, pays the investigator with the lowest tally +2 shillings and +1 XP.",
      "The Terror gauge notches at 8 and at 12. At Terror 8, tests gain +1 Peril. At Terror 12, they gain +2 Peril.",
      "At Terror 10 and above, a natural 12 also lets the city slip. The test fails as usual, and one more thing happens: your next test is at a disadvantage, you lose 2 Sanity, you lose 1 Standing here, or the World Imperative's next page opens. The Gothic Novelist's weakness lets the city slip on a natural 12 at any Terror.",
      "As Terror climbs past 4 and 8, the table darkens, the gaslamps gutter, and the city's tone turns stark.",
      "TODAY'S LEAD names one London site each dawn. Your first test there today is at +1.",
      "The Chronicle button reopens this morning's Morning Chronicle at any time during the day.",
    ],
    rows: [
      { pin: 1, label: "A rumour on the Embankment" },
      { pin: 2, label: "Riot at the Brink · Answer" },
      { pin: 3, label: "Underdog's Grace · Day 4" },
      { pin: 4, label: "Notch 8 · +1 Peril" },
      { pin: 5, label: "Notch 12 · +2 Peril" },
    ],
    bubbles: [
      { pin: 1, text: "The rumour is the city's weather. It is not yet a task." },
      { pin: 2, text: "A live crisis names where it can be answered, and how many nights it has left." },
      { pin: 3, text: "Underdog's Grace finds whoever has the lowest tally and pays +2 shillings and +1 XP." },
      { pin: 4, text: "At Terror 8 the notch adds +1 Peril." },
      { pin: 5, text: "At Terror 12 the notch adds +2 Peril. The gauge draws both marks in copper." },
    ],
  },
  {
    id: 8,
    title: "Winning, Scoring & Playing Smart",
    note: "If the ninth morning comes and Terror is still under 15, Ada's name is in the ledger.",
    rules: [
      "Last the nine nights with Terror below 15. Closing the Case is a win; surviving the last night with enough Deeds is A Quiet Survival. Terror at 15 loses the city.",
      VEIL,
      "Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.",
      "The win screen counts Survivor, The veil holds, Shillings, and Deeds. The ledger below says what each one counts.",
      EVIDENCE_NOTE,
      "Deeds milestones unlock at 10, 20, and 30: Whispers in the Vestry (+1 Hour, and +1 on your first Pressure or Commission test each Act), The City Takes Notice (Terror −1, +2s, Market goods −1s, never below 1s), and London Wakes (Terror −1, +1 on Stage 4 Reckoning tests). Once unlocked, a milestone stays unlocked.",
      "Call in a Deed spends 3 Deeds, once per Act: Terror −1, +2 Hours, or on an unsettled Complicated or Failed roll, elevate or reroll. Unlocked milestone perks stay active even if Deeds drop below 10/20/30.",
      "A complete Casebook set is worth +3 Deeds. Turning the Omen with a Ward pays +2 Deeds and +1 XP. District Held pays +2 Deeds and +1 Standing. Commissions still pay +4 Deeds in London and +6 overseas.",
      "In a 2–4 player win, the investigator with the highest final Deeds is named First Chronicler of the Veil. Ties go to lowest Taint, then highest Standing across the five London districts, then seat order. A loss awards no crown.",
      "On A Strange Phenomenon, the Arcane is spent only on a Full or Complicated result. A Fail keeps the Arcane and your Casebook set.",
      "Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. 2 Hours, no roll: +1 Arcane for 1 Sanity.",
      "Sure Arcane: Read under the lamps at the Reading Room, or Walk the gallery at St Paul's. One of the two per Day, 2 Hours each, 1 Sanity each; the gallery also restores 2 Sanity.",
      "Answer a crisis before its nights run out. Ward the roof you mean to sleep under. Do not test the same stat or skill twice in a row.",
      "When you deliver a Commission, choose one reward: Take the deeds (+4 Deeds in London, +6 Deeds overseas), Take their favour (+2 Standing, +2s), or Claim the relic (1 Relic, +1 Deeds).",
      "The long lookup tables live in Help, at the table. The lamp is lit. The day can begin.",
    ],
  },
  {
    id: 9,
    title: "Your First Day in London",
    note: "Ada reads the hours as a clerk reads a ledger.",
    rules: [
      "Dawn: the Morning Chronicle opens the day. Read the Terror, the rumour, and any crisis with its Answer.",
      "Travel: open Travel, chain a route, and land at the last site. Walking, cab and river legs cost different Hours and fares.",
      "Site Actions: each site has its own action, with its Hours printed on the button. Some offer a choice.",
      "Encounters: Investigate draws an encounter. Pick an approach, read the odds, and roll.",
      "Evidence: Testimony, Forensic, Arcane and Chart. A complete Casebook set is worth Deeds.",
      "Dusk: at 2 Hours or fewer the lamplighters pass. Pass the day when you are ready; the first to pass takes the lamp tomorrow and 1 shilling.",
      "A sample first day: travel to a site with a crisis, answer it, investigate once, and keep 1 Hour to reach a safe bed.",
    ],
  },
  {
    id: 10,
    title: "A London That Remembers, Mastery & Preparation — Edition v1.420",
    note: "The interactive 3D London board, hover-only building cards, and Dusk/mobile polish in Edition v1.420.",
    rules: [
      "A Familiar Face remembers how you treated them. Settle a debt, break a hold, or find them Steadfast, and they remember your kindness. Press them or expose them, and they remember how you pressed. The Face's card says which. Their next favour to you gives one more of its main reward for kindness, or one less for a remembered slight.",
      "From Day 2, at Dawn, the unease of a Desperate district can spread to one neighbouring district, which grows one step worse. The Morning Chronicle prints one line when this happens.",
      "When a Skill is 3 or higher, your first Full Success with that Skill each Day gives +1 XP. The Full Success row on the roll card shows Mastery: +1 XP when it applies.",
      "Once a day, Prepare (1h) lets you spend 1 hour on one Skill. Your next test of that Skill gets +1, shown under Helps on the roll card. An unused preparation lasts until Dawn. If you reroll that same test, the +1 stays; it is used when you accept the result. Other once-only bonuses and penalties on that test, such as Cold Clarity +1, also stay if you reroll that same test, and are used when you accept the result.",
      "At an Institution, Train shows each Skill's step, such as Train Forensics 2 → 3, and the XP it costs.",
    ],
    sections: [
      {
        heading: "Familiar Faces remember you",
        text: "A Familiar Face remembers how you treated them. Settle a debt, break a hold, or find them Steadfast, and they remember your kindness. Press them or expose them, and they remember how you pressed. The Face's card says which. Their next favour to you gives one more of its main reward for kindness, or one less for a remembered slight.",
      },
      {
        heading: "Moods spread",
        text: "From Day 2, at Dawn, the unease of a Desperate district can spread to one neighbouring district, which grows one step worse. The Morning Chronicle prints one line when this happens.",
      },
      {
        heading: "Mastery",
        text: "When a Skill is 3 or higher, your first Full Success with that Skill each Day gives +1 XP. The Full Success row on the roll card shows Mastery: +1 XP when it applies.",
      },
      {
        heading: "Prepare",
        text: "Once a day, Prepare (1h) lets you spend 1 hour on one Skill. Your next test of that Skill gets +1, shown under Helps on the roll card. An unused preparation lasts until Dawn. If you reroll that same test, the +1 stays; it is used when you accept the result. Other once-only bonuses and penalties on that test, such as Cold Clarity +1, also stay if you reroll that same test, and are used when you accept the result.",
      },
      {
        heading: "Training",
        text: "At an Institution, Train shows each Skill's step, such as Train Forensics 2 → 3, and the XP it costs.",
      },
    ],
  },
  {
    id: 11,
    title: "Terror, Wards, Breaches & Confrontations",
    note: "The city keeps its own count.",
    rules: [
      "Terror is the city's doom clock. At 15, London is lost.",
      "The Terror gauge notches at 8 and at 12. At Terror 8, tests gain +1 Peril. At Terror 12, they gain +2 Peril.",
      "A Ward costs 1 Reagent and 1 hour. A ward already on a site stops the night's Omen there.",
      "A Breach is a corrupted place struck again, and it spreads to a neighbouring site. You choose where it spreads.",
      "Cleanse improves a site one step. Great Cleansing turns a Corrupted or Infested site Sanctified.",
      "A Confrontation is fought in rounds against a horror at its site. Hits wear it down; a banish ends it.",
    ],
  },
  {
    id: 12,
    title: "Nightfall, The Omen, Heirs & Successors",
    note: "The telegram arrives whether or not you are ready.",
    rules: [
      "At night, choose Sleep, Keep watch alone, or Keep watch together. Then the Night Roll is a d20.",
      "Safe lodging is a bed you can pay for, or a roof the site already makes safe. Exposed lodging lets the night tax Health or Sanity.",
      "The Omen names one site to worsen. A ward there stops it.",
      "The Night Telegram reports the lodging, the Night Roll, Omens, Breaches and what the city did.",
      "If an investigator falls, the Night Telegram heads the loss with LOST TONIGHT. A successor picks up the coat from two offered Callings.",
      "The successor inherits half the purse, half the Evidence, and the companion if the companion stays. The fallen investigator's portrait stays with them.",
    ],
  },
  {
    id: 13,
    title: "Saving, Slots & Beginner's Survival Tips",
    note: "The lamp is kept where you left it.",
    rules: [
      "There are three save slots. Continue opens a slot; Overwrite asks first, and the old game stays until the new one reaches its first dawn.",
      "Save and return to Title keeps your place. A draft investigator can be resumed from Save slots.",
      "Sound and hints are kept on this device, apart from your saves.",
      "Keep a safe bed in mind before dusk.",
      "Do not test the same stat or skill twice in a row.",
      "Answer a crisis before its nights run out.",
      "Ward the roof you mean to sleep under.",
      "Read the odds before you roll, and keep a reroll for a Fail that hurts.",
      "Watch the Terror notches at 8 and 12.",
    ],
  },
  taught({
    id: 14,
    title: "Faces, Omens & The Veiled Truth",
    note: "The city keeps a second set of names.",
    sections: [
      {
        heading: "Familiar Faces & Stances",
        text: "Four Londoners hold regular corners across the city (London Bridge Terminus, The Belgravia Salon, Christ Church Spitalfields, and West India Docks). Visit once a day for a favour, and choose Read their manner to learn whether they are Steadfast, Desperate, or Compromised.",
      },
      {
        heading: "Visible Omen Intent & Living Ink Scars",
        text: "When the Omen chooses a London site, a crescent seal marks it on the map for the day. Place a Ward before nightfall to turn it aside. Wards, Breaches, and losses leave lasting ink marks on the map as the case unfolds.",
      },
      {
        heading: "The Veiled Truth",
        text: "Every scenario conceals one of three back-half twists. When Act II begins or Terror reaches 6, the truth surfaces in the Morning Chronicle and shifts the city's rules for the rest of the run.",
      },
      {
        heading: "Pocket Glossary",
        text: "Tap any dotted-underline term—or press Glossary on the board—to open an 1856 pocket reference card at any time.",
      },
    ],
  }),
  {
    id: 15,
    title: "Portraits, Calling Arts, Overseas Omens & Guided Day",
    note: "New tools added in Edition v1.404 to deepen each Calling and widen London's horizon.",
    rules: [
      "Callings 1–7 (Scholar, Inspector, Surgeon, Vicar, Occultist, Urchin, Reporter) now carry three mourning cabinet-card portraits. Cycle them with ‹ and › during creation or successor setup without losing your custom name. Your chosen portrait persists on the sheet, enlarged modal, save slot, and epilogue.",
      "Callings 1–7 each offer 8 Boons and 8 Banes under the balanced Cabinet rules, plus a once-per-day, 0-Hour Signature Calling Art (tracked as Ready or Spent on your sheet and reset each Dawn) alongside your once-per-Act Rite.",
      "Beginning Day 2, urgent OVERSEAS WIRE dispatches may arrive in the Morning Chronicle with a two-day deadline. Travel to the named overseas site to answer in person (+2 Deeds, +1 Chart), or dispatch a Counter-Cable from West India Docks, the Bank of England, or the British Museum (1 Hour, 1 Chart, 1s; +1 Deeds) before the site worsens and Terror rises.",
      "On Day 1, a quiet four-step compass bar highlights your first Chronicle check, move, roll, and Dusk transition without locking any button. Tap Hide guide anytime to dismiss it, or use Reset hints below to bring it back.",
    ],
    sections: [
      {
        heading: "Choosing a Portrait (3 per Batch 1 Calling)",
        text: "Callings 1–7 (Scholar, Inspector, Surgeon, Vicar, Occultist, Urchin, Reporter) now carry three mourning cabinet-card portraits. Cycle them with ‹ and › during creation or successor setup without losing your custom name. Your chosen portrait persists on the sheet, enlarged modal, save slot, and epilogue.",
      },
      {
        heading: "Expanded Boons, Banes & Signature Calling Arts",
        text: "Callings 1–7 each offer 8 Boons and 8 Banes under the balanced Cabinet rules, plus a once-per-day, 0-Hour Signature Calling Art (tracked as Ready or Spent on your sheet and reset each Dawn) alongside your once-per-Act Rite.",
      },
      {
        heading: "Overseas Omens & Counter-Cables",
        text: "Beginning Day 2, urgent OVERSEAS WIRE dispatches may arrive in the Morning Chronicle with a two-day deadline. Travel to the named overseas site to answer in person (+2 Deeds, +1 Chart), or dispatch a Counter-Cable from West India Docks, the Bank of England, or the British Museum (1 Hour, 1 Chart, 1s; +1 Deeds) before the site worsens and Terror rises.",
      },
      {
        heading: "Guided First Day (Optional)",
        text: "On Day 1, a quiet four-step compass bar highlights your first Chronicle check, move, roll, and Dusk transition without locking any button. Tap Hide guide anytime to dismiss it, or use Reset hints below to bring it back.",
      },
    ],
  },
  {
    id: 16,
    title: "Batch 2 Calling Arts, Heirs, Fight Stances & Bloc Tension",
    note: "New systems added in Edition v1.405 to deepen Callings 8–14, Confrontations, and London's rival quarters.",
    rules: [
      "Callings 8–14 each offer a once-per-day, 0-Hour Signature Calling Art: Close Ranks (Officer), Part the Veil (Medium), Provenance Ledger (Antiquarian), Bitter Draught (Apothecary), Dead Drop (Inquiry Agent), Iron Keys & Quiet Voice (Asylum Keeper), and False Manifest (Smuggler).",
      "The Mourning Inheritance Telegram shows the fallen investigator's full purse including vaulted shillings, half of each Evidence type rounded up, Deeds, a surviving Companion, and an heirloom Relic — printing Heirloom Relic: none when no relic is held — and names the fallen investigator's Last Lead site, then offers two rich successor cards.",
      "A Confrontation opens with a Narrator Tell and a pre-roll stance: Press (+1 roll, +1 harm on Fail), Hold (balanced), or Give Ground (−1 roll, −1 harm on Fail, clean disengage on Complicated). Roll Anatomy odds update as you toggle.",
      "The Morning Chronicle prints a BLOC TENSION wire for one London district rivalry. Gaining Standing in one district cools the rival by 1 Standing and never adds Infamy. Two new seasons, The Cholera Fog and The Comet of '56, join the year.",
    ],
    sections: [
      {
        heading: "Batch 2 Signature Calling Arts (Callings 8–14)",
        text: "Callings 8–14 each offer a once-per-day, 0-Hour Signature Calling Art: Close Ranks (Officer), Part the Veil (Medium), Provenance Ledger (Antiquarian), Bitter Draught (Apothecary), Dead Drop (Inquiry Agent), Iron Keys & Quiet Voice (Asylum Keeper), and False Manifest (Smuggler).",
      },
      {
        heading: "The Mourning Inheritance Telegram",
        text: "The Mourning Inheritance Telegram shows the fallen investigator's full purse including vaulted shillings, half of each Evidence type rounded up, Deeds, a surviving Companion, and an heirloom Relic — printing Heirloom Relic: none when no relic is held — and names the fallen investigator's Last Lead site, then offers two rich successor cards.",
      },
      {
        heading: "Fight Tells & Pre-Roll Stances",
        text: "A Confrontation opens with a Narrator Tell and a pre-roll stance: Press (+1 roll, +1 harm on Fail), Hold (balanced), or Give Ground (−1 roll, −1 harm on Fail, clean disengage on Complicated). Roll Anatomy odds update as you toggle.",
      },
      {
        heading: "Shifting Allegiances (Bloc Tension) & New Seasons",
        text: "The Morning Chronicle prints a BLOC TENSION wire for one London district rivalry. Gaining Standing in one district cools the rival by 1 Standing and never adds Infamy. Two new seasons, The Cholera Fog and The Comet of '56, join the year.",
      },
    ],
  },
  taught({
    id: 17,
    title: "Final Calling Arts, Last Lead, Curio Stalls & Parlor Audio",
    note: "New systems and comforts added in Edition v1.406 — completing all 21 Callings.",
    sections: [
      {
        heading: "Callings 15–21 Signature Arts (0 Hours, Once/Day)",
        text: "All 21 Callings are now full Cabinet Callings with 8 Boons, 8 Banes, and a once-per-day 0-Hour Art: The Calling Card (Darling), Ink & Candlelight (Novelist), Point of Order (Barrister), Hold the Room (Siren), Heave the Chain (Strongman), Dead Reckoning (Captain), and Family Credit (Aristocrat).",
      },
      {
        heading: "Last Lead on the Inheritance Telegram",
        text: "When an investigator falls, the Mourning Inheritance Telegram records their final site as a Last Lead. Their successor gains +1 on their first Investigate or Confrontation roll at that site.",
      },
      {
        heading: "Daily Curio Stalls, Face Badges & Pass-the-Day Strip",
        text: "Every London Market opens a fixed-price Daily Curio Stall each Dawn, free from district markup. Familiar Face pins display Unread, Sounded out, or their revealed stance, and Pass the day reminds you whenever The Comet of '56 or Bloc Tension affects tonight.",
      },
      {
        heading: "Parlor Audio, Adaptive Piano, High-Terror Violin & Smooth Scrolling",
        text: "The Title screen opens with an 1856 solo felt-piano theme. In play the score follows Day, Night, Rainy Day, and Rainy Night. At Terror 8 the High Terror piano and a background violin enter; they leave only when Terror falls to 6 or below. Music: on/off sits beside Ambience and silences piano and violin while Sound and Ambience keep working. Sound: on/off still governs every voice. Scroll any booklet page or modal with mouse wheel, trackpad, touch swipe, or Arrow / PageUp / PageDown keys.",
      },
    ],
  }),
  taught({
    id: 18,
    title: "Casebook Creation, Omen Counterplay, Lockdowns & Living Scars",
    note: "Casebook creation, omen counterplay, lockdowns, living scars, Deeds milestones, endings, Wave A plates, and the adaptive score. Later editions continue on the following pages.",
    sections: [
      {
        heading: "All 63 Portraits & 5-Step Casebook Creation",
        text: "Choose your Calling and one of 3 mourning cabinet-card Portraits first, filter all 21 Callings by Circle (Law & Street, Medicine & Lore, Society & Sea), Beginner, or complexity stars, balance Boons and Banes with the live Brass Band-Balance Meter, and seal your Final Casebook Folio (your Opening Commission is chosen on Day 1 Dawn).",
      },
      {
        heading: "Turn the Omen",
        text: "Placing a Ward at the Omen's named site turns the Omen aside at Night for +2 Deeds and +1 XP. At an unwarded Omen site, choosing Keep watch grants +1 on your first test there next Day and holds the site if the Night Roll is Quiet.",
      },
      {
        heading: "District Tipping Points (Held & Lockdown)",
        text: "Restoring a previously worsened London district so every visible site is Normal or Sanctified earns +1 Standing there and +2 Deeds (once per Act). If 3+ visible sites in a district are Blighted, Infested, or Corrupted at Dawn, that district enters Lockdown (Walks in/out cost +1 Hour, Market goods cost +1s; Cabs and River bypass it) until a site is steadied.",
      },
      {
        heading: "Two New Seasons",
        text: "The Thames Freeze (River +1h, but a 1h/0s frozen Foreshore foot crossing and +1 on your first Investigation each Day) and The Parliament Dissolution (Society & Institution sites start Tense with +1 Peril on Hostiles, but Mayfair/City Standing pays +2s and Commission Deeds picks pay +1 extra Deeds).",
      },
      {
        heading: "Living Ink Scars & City Whispers",
        text: "The London map now bears live ink marks for active wards, Omen halos, manifested horrors, banished scorches, riots, and fallen investigators; Familiar Faces remember your deeds; the Morning Chronicle carries City Whispers; and at Terror 10+ your Journal begins to doubt its own words.",
      },
      {
        heading: "Deeds, Endings, Wave A Art & Adaptive Score",
        text: "Edition v1.409: Deeds milestones at 10, 20, and 30; Call in a Deed (−3 Deeds, once per Act) with permanent milestone perks; six endings and Forced Reckoning; Wave A ending, season, and Chronicle masthead plates; and the adaptive Day/Night/Rain/High-Terror score with Music: on/off.",
      },
    ],
  }),
  taught({
    id: 19,
    title: "1856 Prologue, Unsettling Events, Synergies & Caseboard",
    note: "New story, events, synergies, and tools added with the Autumn 1856 prologue.",
    sections: [
      {
        heading: "Prologue: Autumn 1856",
        text: "LONDON, AUTUMN 1856.",
      },
      {
        heading: "The brightest capital",
        text: "The Crimean War is over, the steamships are coming home to West India Docks, and London prides itself on being the brightest capital on earth. Yet for two winters, something has been rotting beneath its respectability. In private parlours of Mayfair and locked counting-houses behind Threadneedle Street, secret societies have spent years gathering forbidden relics from the far corners of the empire — and in the fog-bound alleys of Whitechapel, Southwark, and Limehouse, street cults have begun paying their price in human sacrifice.",
      },
      {
        heading: "The Ninth Night",
        text: "The rites are no longer failing. Things that do not belong to this world are pressing through the cracks in the dark. Men and women vanish from the parish rolls and are filed away under \"Weather.\" Tides turn early on the Thames, gas-lamps gutter pale, and every packet-ship arriving from abroad brings fresh omens from distant shores. Nine nights remain before the final summoning — the Ninth Night, when the societies mean to tear the veil open over London and let the darkness take the city whole.",
      },
      {
        heading: "Whitehall and the papers",
        text: "Whitehall will not move without proof. Scotland Yard is stretched thin and quietly obstructed from above. The morning papers dare not print half of what their own writers have seen.",
      },
      {
        heading: "The watch",
        text: "So the watch falls to ordinary Englishmen and women — inspectors, scholars, vicars, surgeons, reporters, dockside hands, and outcasts who have seen too much to look away. Alone or banded together, with a lantern, a purse of shillings, and a casebook, you must walk the fog, break the rites, banish what steps through, and pile up enough undeniable Deeds to wake London before the Ninth Night closes. If London falls, the rest of the world will not stand behind it.",
      },
      {
        heading: "Unsettling Events & Recurring Witnesses",
        text: "At most one Unsettling Event may fire each Day. Each card offers Press On, with a test and an upfront cost or risk, or Steady, a safer choice with its own cost or reward. Events never interrupt Confrontations or Finales. Street Witnesses remember whether you helped them.",
      },
      {
        heading: "Telegraphed Antagonist Moves & Street Traces",
        text: "When a Threat Clock reaches 3/6 or 5/6, Dawn telegraphs a one-day counterplay. Disrupt Covenant Move (1h) at the named site awards +2 Deeds. Ignoring it worsens the site, or raises Terror +1 if the site is already Corrupted.",
      },
      {
        heading: "Weather Risk/Reward Hooks",
        text: "Thick Fog: −1 to PER and Walk +1h, and also +1 Stealth/Slip-away, and ignores Tense +1 Peril on Ward. Driving Rain: Walks +1h (Cab ignores) and −1 Investigation/Survival, and also +1 on Cleanse.",
      },
      {
        heading: "Pocket & Relic Pair Synergies",
        text: "Chalk & Salt + Holy Water restores +1 Sanity while Warding, once a Day. Dejima Bronze Mirror + Smelling Salts grants +1 Arcane when the Mirror takes a slip, and the Salts stay readied. Sword-Cane + Hansom Pass grants +1 on your first Confrontation roll after arriving by cab at a Horror. Laudanum Vial + any Relic costs 0 Sanity on the first use each Act.",
      },
      {
        heading: "Caseboard, Lockdown Risk & Self-Teaching Deeds",
        text: "The top-bar Caseboard drawer shows scenario leads, the Deeds gap to 30, live Threat Clocks, 2/3 Worsened — Lockdown Risk, revealed Familiar Faces, and recent Unsettling Events. The Deeds popover lists how to earn Deeds, the 10/20/30 milestone perks, and why Call in a Deed is ready or locked.",
      },
    ],
  }),
  taught({
    id: 20,
    title: "Brass, Wax & Deeper Shadows — 1856 Craft & Expanded Callings",
    note: "New craft, expanded Callings, atmosphere, seasons, and Covenant events added in Edition v1.412.",
    sections: [
      {
        heading: "Tabletop Craft & Map Marks",
        text: "The Watchman's Gas-Lantern stands on the Title and Ending frames. The Matte Dark-Wax Seal stamps Casebook Folios and Call in a Deed. The Turned-Brass Investigator Pawn marks your active district. Reachable travel sites and any active Breach or Omen carry a quiet gaslamp spotlight. Living Ink Scars — chalk wards, soot blotches, and red-wax lockdown marks — etch onto districts over the run.",
      },
      {
        heading: "Expanded Callings (10 Boons & 10 Banes Each)",
        text: "Every one of the 21 Callings now offers 10 Boons and 10 Banes tailored to its Victorian craft and vulnerabilities.",
      },
      {
        heading: "Guided First Day & Tap-Any-Term Glossary",
        text: "On Day 1 a non-locking soft-spotlight banner points you toward the Opening Commission, Deeds, and Caseboard. Hide guide dismisses it in one tap. Clickable dotted-underline glossary terms include Deeds, Terror, Peril, Ward, Cleanse, Taint, Lockdown, Veiled Truth, and more.",
      },
      {
        heading: "Adaptive Atmosphere, New Seasons & Covenant Events",
        text: "The ambient soundscape follows Weather, Terror, and District. Two new 1856 Seasons arrive: The Equinox Gale and The Fog of Nine Bells. At Terror 10 or higher, certain Journal words strike through in the ink. The Unsettling Events deck now holds 24 cards anchored to The Covenant of the Ninth Hour.",
      },
    ],
  }),
  taught({
    id: 21,
    title: "The Roll Card & A Living London — Edition v1.420",
    note: "The interactive 3D London board, hover-only building cards, and Dusk/mobile polish in Edition v1.420.",
    sections: [
      {
        heading: "The Morning Chronicle",
        text: "Each Dawn, The Morning Chronicle arrives as an 1856 London broadsheet. Its main columns carry the day's news, and LONDON NOTICES & MISCELLANY prints a few short notices of city life that change from morning to morning. Open it again during the Day with Chronicle.",
      },
      {
        heading: "Your Investigator's Desk",
        text: "Beside the London board, your Investigator's details stay pinned at the top: Portrait, Health, Sanity, Terror, Hours, shillings, Reagents, and Evidence. Below them, three tabs keep every option close: Actions lists what you can do this hour, World & Case shows Weather, Season, the Veiled Truth, and your Deeds, and Table & Log shows who sits at the table and What the City Keeps.",
      },
      {
        heading: "Creating Your Investigator",
        text: "On each step of creating your investigator, the Continue button waits at the top of the page.",
      },
      {
        heading: "Sound on the Title Screen",
        text: "If the Title music has not started, click anywhere for music. While it is waiting, the first click on Sound: on or Music: on starts the music and leaves that control on.",
      },
      {
        heading: "The Roll Card",
        text: "Every tested choice now shows its roll card: what is tested, your Score and the Peril, Helps, Hurts, and three rows that pair each chance with what happens. The three results are Full Success, Complicated, and Fail. When a choice carries six or more helps and hurts, the roll card lists each one on its own line.",
      },
      {
        heading: "A Living London",
        text: "Familiar Faces remember how you treated them, and a Desperate district's unease can spread to a neighbour at Dawn.",
      },
      {
        heading: "The London Board",
        text: "The London board is a carved wooden model of the city. Drag to rotate and pan it, and scroll or pinch to zoom in close on the buildings. Reset View recenters the board. Hover a building, or tap it on a phone, to read its card without covering the board.",
      },
      {
        heading: "Exchange Evidence",
        text: "Once an Act, at a Society site or an Institution, you may trade 2 Evidence of one kind for 1 of another kind. It costs no Hours. If the trade would break your complete Casebook set, the exchange warns you first (−3 Deeds).",
      },
      {
        heading: "Familiar Faces Remember",
        text: "When a Familiar Face remembers your kindness or how you pressed, their site on the board shows Remembers kindness or Remembers the pressing.",
      },
    ],
  }),
];

const LOOP = [
  ["Dawn", "Chronicle"],
  ["Day", "Spend Hours"],
  ["Dusk", "Lamps Dim"],
  ["Night", "Telegram"],
];

function SwatchDot({ kind }: { kind: Swatch }) {
  const bg =
    kind === "gold" ? "var(--color-lamp-gold)" : kind === "gutter" ? "var(--color-amber)" : kind === "cold" ? "var(--color-lamp-cold)" : kind === "sick" ? "var(--color-lamp-sick)" : "transparent";
  return (
    <i
      data-swatch={kind}
      className="lh-manual-lamp"
      style={{
        background: bg,
        boxShadow: kind === "out" ? "inset 0 0 0 3px #16130f" : `0 0 6px 1px ${bg}`,
      }}
    />
  );
}

function ManualText({ text }: { text: string }) {
  const bits = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {bits.map((bit, i) =>
        bit.startsWith("**") && bit.endsWith("**") ? (
          <strong key={i}>{bit.slice(2, -2)}</strong>
        ) : bit.startsWith("*") && bit.endsWith("*") ? (
          <em key={i}>{bit.slice(1, -1)}</em>
        ) : (
          <WithEvidence key={i} text={bit} />
        ),
      )}
    </>
  );
}

function Pin({ n }: { n: number }) {
  return (
    <span className="lh-pin" data-pin={n}>
      {n}
    </span>
  );
}

function Frame({ page }: { page: ManualPage }) {
  const rows = page.rows ?? [];
  if (page.id === 3) {
    const top = rows.slice(0, 3);
    const rest = rows.slice(3);
    return (
      <div data-diagram="" data-frame="hud" className="lh-mini lh-mini-hud">
        <p className="lh-mini-kicker">Investigator</p>
        <div className="lh-mini-stats">
          {top.map((row) => (
            <div key={row.pin} className="lh-stat">
              <Pin n={row.pin} />
              <span>{row.label}</span>
              <b>{row.detail}</b>
            </div>
          ))}
        </div>
        <div className="lh-mini-pair">
          {rest.map((row) => (
            <div key={row.pin} className="lh-mini-line">
              <Pin n={row.pin} />
              <span>
                {row.label} {row.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (page.id === 4) {
    return (
      <div data-diagram="" data-frame="map" className="lh-mini lh-mini-map">
        <p className="lh-mini-kicker">LONDON</p>
        <div className="lh-mini-sites">
          {rows.map((row) => (
            <div key={row.pin} className="lh-mini-site">
              <Pin n={row.pin} />
              {row.swatch ? <SwatchDot kind={row.swatch} /> : null}
              <span className="min-w-0">
                {row.label}
                <span className="block text-xs opacity-80">{row.detail}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (page.id === 5) {
    return (
      <div data-diagram="" data-frame="roll" className="lh-mini lh-mini-card">
        <p className="lh-mini-kicker">Encounter</p>
        {rows.map((row) => (
          <div key={row.pin} className="lh-mini-line mt-1">
            <Pin n={row.pin} />
            <span>{row.label}</span>
          </div>
        ))}
      </div>
    );
  }
  if (page.id === 6) {
    return (
      <div data-diagram="" data-frame="telegram" className="lh-mini lh-mini-slip">
        <p className="lh-mini-kicker">Night Telegram</p>
        {rows.map((row) => (
          <div key={row.pin} className="lh-mini-line mt-1">
            <Pin n={row.pin} />
            <span>{row.label}</span>
          </div>
        ))}
      </div>
    );
  }
  if (page.id === 7) {
    const lines = rows.filter((r) => r.pin <= 3);
    return (
      <div data-diagram="" data-frame="chronicle" className="lh-mini lh-mini-paper">
        <p className="lh-mini-kicker">The Morning Chronicle</p>
        {lines.map((row) => (
          <div key={row.pin} className="lh-mini-line mt-1">
            <Pin n={row.pin} />
            <span>{row.label}</span>
          </div>
        ))}
        <div className="lh-mini-gauge" aria-hidden="true">
          {Array.from({ length: 15 }, (_, i) => {
            const n = i + 1;
            const notch = n === 8 || n === 12;
            return <i key={n} className={`${n <= 7 ? "is-on" : ""} ${notch ? "is-notch" : ""}`} data-mini-notch={notch ? n : undefined} />;
          })}
        </div>
        <div className="lh-mini-pair">
          {rows
            .filter((r) => r.pin >= 4)
            .map((row) => (
              <div key={row.pin} className="lh-mini-line">
                <Pin n={row.pin} />
                <span>{row.label}</span>
              </div>
            ))}
        </div>
      </div>
    );
  }
  return null;
}

function RankTable() {
  return (
    <aside data-quick="" data-rank-table="" className="lh-quick">
      <p>Deeds set your rank if London survives.</p>
      <p>
        fewer than 40 — <em>Survivor</em>
      </p>
      <p>
        40–59 — <strong>Steadfast</strong>
      </p>
      <p>
        60–79 — <strong>Lantern-Bearer</strong>
      </p>
      <p>
        80 or more — <strong>Legend of the Veil</strong>
      </p>
    </aside>
  );
}

function PageBody({ page }: { page: ManualPage }) {
  return (
    <>
      {page.clauses?.length ? (
        <ol data-clauses="" className="lh-clauses">
          {page.clauses.map((clause) => (
            <li key={clause}>{clause}</li>
          ))}
        </ol>
      ) : null}
      <Frame page={page} />
      {page.bubbles?.length ? (
        <ol data-bubbles="" className="lh-bubbles">
          {page.bubbles.map((b) => (
            <li key={b.pin} data-bubble={b.pin}>
              <span className="lh-pin" aria-hidden="true">
                {b.pin}
              </span>
              <span>{b.text}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {page.id === 8 ? (
        <aside data-vp-ledger="" className="lh-ledger">
          <p className="font-display text-sm tracking-wide">Deeds Ledger</p>
          <p>
            <b>Survivor.</b> Health and Sanity still high when the city is counted.
          </p>
          <p>
            <em>The veil holds:</em> +5 solo, +3 with two or more
          </p>
          <p>
            <b>Shillings.</b> Coins left in the purse, counted by the handful.
          </p>
          <p>
            <b>Deeds.</b> Crises answered, cleansings, and commissions already scored.
          </p>
        </aside>
      ) : null}
    </>
  );
}

function ResetHints() {
  const [note, setNote] = useState("");
  return (
    <div className="mt-2">
      <button
        type="button"
        className="lh-manual-btn min-h-11"
        onClick={() => {
          resetHints();
          setNote("Hints reset.");
          window.setTimeout(() => setNote(""), 2000);
        }}
      >
        Reset hints
      </button>
      {note ? <p className="mt-1 text-sm text-parchment-dim">{note}</p> : null}
    </div>
  );
}

export function Instructions({ version, onClose, closeHint = "Back to Title" }: { version: string; onClose: () => void; closeHint?: string }) {
  const [pageNo, setPageNo] = useState(1);
  const [indexOpen, setIndexOpen] = useState(false);
  const page = MANUAL_PAGES[pageNo - 1] ?? MANUAL_PAGES[0]!;
  const last = MANUAL_PAGES.length;
  const pageRef = useRef<HTMLElement | null>(null);
  const [scrollCue, setScrollCue] = useState({ up: false, down: false });

  const updateScrollCue = useCallback(() => {
    const el = pageRef.current;
    if (!el) return;
    const up = el.scrollTop > 6;
    const down = el.scrollTop + el.clientHeight < el.scrollHeight - 6;
    setScrollCue((prev) => (prev.up === up && prev.down === down ? prev : { up, down }));
  }, []);

  useEffect(() => {
    const el = pageRef.current;
    if (el) el.scrollTop = 0;
    const raf = requestAnimationFrame(updateScrollCue);
    window.addEventListener("resize", updateScrollCue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateScrollCue);
    };
  }, [pageNo, updateScrollCue]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = pageRef.current;
      if (!el) return;
      if (e.key === "ArrowDown") { e.preventDefault(); el.scrollBy({ top: 72, behavior: "smooth" }); }
      else if (e.key === "ArrowUp") { e.preventDefault(); el.scrollBy({ top: -72, behavior: "smooth" }); }
      else if (e.key === "PageDown") { e.preventDefault(); el.scrollBy({ top: Math.round(el.clientHeight * 0.85), behavior: "smooth" }); }
      else if (e.key === "PageUp") { e.preventDefault(); el.scrollBy({ top: -Math.round(el.clientHeight * 0.85), behavior: "smooth" }); }
      else if (e.key === "Home") { e.preventDefault(); el.scrollTo({ top: 0, behavior: "smooth" }); }
      else if (e.key === "End") { e.preventDefault(); el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main data-instructions="" className="lh-manual lh-damask">
      <div className="lh-manual-book lh-manual-shell">
        <header className="lh-manual-bar shrink-0">
          <p data-page-label="">
            Page {page.id} of {last}
          </p>
          <div className="lh-manual-tools">
            <button type="button" data-page-list="" className="lh-manual-btn" aria-expanded={indexOpen} onClick={() => { playSfx("page"); setIndexOpen((open) => !open); }}>
              {indexOpen ? "Hide pages" : "Pages"}
            </button>
            <button type="button" data-manual-close="" className="lh-manual-btn" onClick={() => { playSfx("page"); onClose(); }}>
              Close
              <span className="lh-manual-back">{closeHint}</span>
            </button>
          </div>
        </header>
        {indexOpen ? (
          <nav data-page-index="" className="lh-manual-index" aria-label="Pages">
            <ol>
              {MANUAL_PAGES.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    data-page-jump={item.id}
                    className="lh-manual-btn"
                    aria-current={item.id === page.id ? "page" : undefined}
                    onClick={() => {
                      playSfx("page");
                      setPageNo(item.id);
                      setIndexOpen(false);
                    }}
                  >
                    {item.id}. {item.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <article
          ref={pageRef}
          tabIndex={0}
          data-manual-scroll=""
          data-can-scroll-up={scrollCue.up ? "true" : undefined}
          data-can-scroll-down={scrollCue.down ? "true" : undefined}
          onScroll={updateScrollCue}
          data-page={page.id}
          className="lh-manual-page lh-scroll-body"
        >
          <h2 className="lh-manual-title">{page.title}</h2>
          <hr className="lh-brass" />
          <p data-archivist="" className="lh-manual-note">
            {page.note}
          </p>
          {page.id === 1 ? <RankTable /> : null}
          {page.quick?.length ? (
            <aside data-quick="" className="lh-quick">
              {page.quick.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </aside>
          ) : null}
          {page.id === 2 ? (
            <ol data-day-loop="" className="lh-loop">
              {LOOP.map(([when, what]) => (
                <li key={when}>
                  {when}
                  <span>{what}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {page.sections?.length ? (
            <div className="lh-manual-sections">
              {page.sections.map((section) => (
                <section key={section.heading}>
                  <h3>{section.heading}</h3>
                  <p>
                    <ManualText text={section.text} />
                  </p>
                </section>
              ))}
            </div>
          ) : (
            <ul className="lh-manual-rules">
              {page.rules.map((rule) => (
                <li key={rule}>
                  <ManualText text={rule} />
                </li>
              ))}
            </ul>
          )}
          <PageBody page={page} />
        </article>
        {scrollCue.down ? <p className="shrink-0 px-3 py-1 text-center text-xs text-[#5c4030]">↓ Scroll for more</p> : null}
        <footer className="lh-manual-bar lh-manual-foot shrink-0">
          <div className="flex gap-2">
            <button type="button" data-prev="" className="lh-manual-btn flex-1" disabled={page.id === 1} onClick={() => { playSfx("page"); setPageNo((n) => Math.max(1, n - 1)); }}>
              Previous Page
            </button>
            <button type="button" data-next="" className="lh-manual-btn is-next flex-1" disabled={page.id === last} onClick={() => { playSfx("page"); setPageNo((n) => Math.min(last, n + 1)); }}>
              Next Page
            </button>
          </div>
          <ResetHints />
          <p data-edition="">Edition v{version}</p>
        </footer>
      </div>
    </main>
  );
}
