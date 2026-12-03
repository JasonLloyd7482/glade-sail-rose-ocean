# London Horror — Addendum A: v1 Playtest Feedback & Build Plan

**Build tested:** [https://glade-sail-rose-ocean.grok.me](https://glade-sail-rose-ocean.grok.me) (first published version, referred to here as **v1**)  
**Playtest date:** Thursday, 26 November 2026 (America/New_York)  
**Rulebook:** *London Horror: The Veil Across the World*, Rulebook v1.0  
**This document:** Addendum A — playtest findings and the implementation plan for Grok Build

---

## How to use this addendum

This file has two audiences on purpose.

**If you are reading it as the designer.** Start with the summary, then skim the findings in the Findings section. The art-direction section locks the look you chose. The four rulebook questions in section 4 are locked (approved by Jason on 26 November 2026). The version plan tells you what each pass will change, in plain language, before the long prompts.

**If you are Grok Build.** Read the Art Direction section before generating any art. The four rulings in section 4 are **Locked — approved by Jason 2026-11-26**. Implement each one in the build version named for it. Implement one version at a time using the paste-ready prompt for that version only. Honour every **Done when** check and every **Do not regress** item. Do not add new systems, locations, or professions in v1.1 or v1.2. Cite rulebook sections when a requirement names one (§12 tests, §27 scoring, §31 professions, §41 scaling, Appendix C and D).

References such as §12 or §41 always mean the **rulebook**, not this addendum.

---

## 1. Summary at a glance

The first build is a strong foundation: the writing and mood already feel like London Horror, character creation is rich, the dice are honest, the city moves overnight, and save/Continue works. The same gaps showed up for almost everyone who played. Fix those — especially silent outcomes, mismatched encounter decks, hidden or wrong costs, and the save-overwrite bug — before adding new content or art.

### What is working

- **Writing and mood.** Title and threat taglines, encounter premises, and night narration are already in a strong gothic voice. Lines such as “The lamps are going out from the bottom of the street upward,” “The fog is already practicing,” and “Franklin’s Silence: The ice has a crew” set the tone immediately.
- **Character creation.** Choosing a calling, a past, traits, and an opening spend is deep and quick.
- **Visible test math.** Each roll shows the score, the die, Peril, and every modifier, and the arithmetic matches rulebook §12 (Full Success, Complicated Success, Failure, natural 1 and natural 12).
- **A living city.** World Imperative clocks, Omens, blighted Sites, Pressure deadlines, and the night sequence make the board feel as if it continues after you stop acting.
- **Hours that mean something.** Solo correctly gets 7 Hours (§9). Quick / Standard / Extended costs (1 / 2 / 3) are honoured, and travel has real trade-offs.
- **Save and Continue.** The game loads in about a second. Continue restores day, hours, location, money, experience, evidence, and clocks exactly — including mid-encounter, so a reload cannot be used to reroll. The random number generator is seeded and deterministic.
- **Clean day structure.** The phase machine (dawn → day → night → over), with each step gated by a modal, follows the rulebook’s Day/Night spine.
- **Core already deep for a first version.** London and world boards, travel with hour and fare costs, encounters and tests, Site states, commissions, and a full night sequence are all present.

### Top 5 issues

These were reported by at least three playtesters.

| # | Issue | Why it matters |
|---|---|---|
| 1 | **Encounters end in silence.** No stakes before the roll, no written outcome after it, and results never reach the log (“What the city keeps”). Costs are taken without being shown. | Every strong premise dies in silence. Players cannot plan, and cannot tell whether the rules just ran correctly. |
| 2 | **Encounters do not match the location.** The British Museum drew a Bank of England card and a St Paul’s card; the Thames Foreshore drew an opium-den card; London Stone drew a St Paul’s card. | Sense of place breaks, and it is a rules error against §11.1 (draw from the current District or Region deck). |
| 3 | **Costs are hidden or wrong.** The Market overcharges; shillings and hours change without a listed cost; night text says a clock eases when it rises. | Players cannot trust the economy or the clocks. |
| 4 | **The status panel is cryptic.** Abbreviations such as `T 0 · F 0 · A 0 · C 0`, `R`, `deeds`, and `14/11` or `12/11` are never explained. Disabled actions give no reason. | Players cannot make informed choices, including scoring choices (§27). |
| 5 | **Night takes 8–12 separate Continue clicks.** Some steps look stuck. | The best-written sequence in the game becomes a chore. |

### Critical bugs

Fix these first. They belong in **v1.1**.

| Bug | What happens | Severity |
|---|---|---|
| **New investigation erases the save with no warning** | Play to Day 3, reload, choose New investigation, create a character, begin the first dawn, reload again: the Day-3 game is gone. There is no confirm, and no second slot. | **Critical** |
| **Save writes are not protected** | The full game state is written on every change, with no error handling. The log and night log grow without a cap in storage (the on-screen view only slices them). A long 9-day game could hit the browser storage quota and fail silently. There is no migration path for a later save format. | **High** (treated as critical robustness) |

---

## 2. Findings by area

Each item lists what happens, why it matters, and a severity. Bugs include a reproduction path where one was recorded. Positives are credited as well as problems. Playtester names appear only in the **Credit** line.

**Severity key**

| Severity | Meaning |
|---|---|
| **Critical** | Can destroy a game, or silently corrupt it. Fix in v1.1. |
| **High** | Breaks trust, correctness, or basic readability. Fix in v1.1 or v1.2 as listed in the Build Plan. |
| **Medium** | Confusing, inconsistent, or unfinished, but a session can continue. |
| **Low** | Polish, wording, or a small control issue. |

---

### 2.1 Story & Narrator

#### What is working

- **Title and threat writing is first-rate.** Taglines such as “The lamps are going out from the bottom of the street upward” and “Franklin’s Silence: The ice has a crew” are exactly the gothic register the game needs. *Credit: Rob.*
- **Encounter premises are excellent.** Examples: a button “from a coat that has not been made yet”; a hold listed as “choir”; the Bank that “has already begun the paperwork.” *Credit: Rob.*
- **The night sequence has a real narrator’s voice.** “A quiet night. The city hates that this is comforting.” “The fog is already practicing.” *Credit: Rob, Rose.*
- **Profession and case hooks land.** “The dead man had your card in his pocket…” and the sealed letter under the board give the player a reason to care on Day 1. *Credit: Rob.*
- **Encounter prose and tags are strong.** The FRIENDLY / HOSTILE tag and the skill shown on each choice help the player read the card at a glance. *Credit: Dylan.*

#### Problems

**No written outcome on any encounter — High**

- **What happens:** After the dice and “Accept the result,” the dialog simply closes. Only numbers change. Nothing is written on the result card, and nothing is added to “What the city keeps.” This was seen on all seven encounters in one three-day session, and confirmed in every other session.
- **Why it matters:** The best writing in the build stops at the doorway. Players never find out what happened, and later cannot reconstruct the story from the log.
- **Credit:** Rob, Rose, Wren, Anna.

**Stakes and costs stay hidden — High**

- **What happens:** The card does not show what Full Success, Complicated Success, or Failure will do before the roll. After the roll, effects are often silent: a failed bribe took 3 shillings with no line; a failed search took 2 Health with no line; Sanity dropped from 10 to 8 with no line; a Complicated Success (−1 Sanity, +1 F) was not logged; “Hostile air +1” was listed but not clearly added.
- **Why it matters:** A test is a choice. Without stakes, it is only a roll. Silent changes also make genuine bugs impossible to spot.
- **Credit:** Rose, Anna, Wren, Rob.

**Locations have no descriptions — High (schedule for v1.3)**

- **What happens:** Site cards show only a name, a mood word, and a type (“The Rookery · TENSE · Rookery”). Clicking a Site does nothing. The Atlas in rulebook §29 never reaches the player.
- **Why it matters:** London and the world feel like a list of headings, not places.
- **Credit:** Rob.

**A narrator instruction leaked into the Journal — Medium**

- **What happens:** The Journal showed the line “Clipped, cynical, professional.” That is a voice brief, not in-character writing.
- **Why it matters:** It breaks immersion and reveals the prompt behind the narrator. Appendix D.7 says the narrator receives a brief and must return **prose only**.
- **Credit:** Rob.

**Copy and logic slips — Medium**

- **What happens:** “where a heart should have been asked about” reads as a broken sentence. “Day N. Subtle dread.” repeats as a generic dawn line. Night 1 said the investigator “sleeps safe,” then “Corrupted night” fired. Free actions still opened a dice screen reading “Score 0 against 0…”.
- **Why it matters:** Small cracks in otherwise strong prose, plus a contradiction between lodging text and the night result.
- **Credit:** Rob.

**Help text about natural 1 and natural 12 is easy to misread — Medium**

- **What happens:** The Help screen states that a natural 1 is always at least a Complicated Success and a natural 12 is always a Failure. That matches rulebook §12.1 (the Dread Die is “low is good,” because Total = die + Peril). Without that context, the rule can feel upside-down, especially when the result card emphasises the raw die more than the word Success or Failure.
- **Why it matters:** New players may think the Help is wrong, or that high rolls should win.
- **Note:** One report described the Help as “inverted.” A second report said the Help matches the rulebook but reads strangely. This addendum treats the Help as **rules-correct and poorly framed**, not as a confirmed inversion of §12.1.
- **Credit:** Rob, Dylan.

---

### 2.2 Art & UI

#### What is working

- **The typographic mood is already Victorian.** A near-black background, gold and parchment small-caps serif, and italic body text feel dreadful and period. The parchment-and-copper register supports the tone. *Credit: Dylan, Rob.*
- **The core status row is clear.** Health, Sanity, and Terror are boxed and readable (for example Health 14/14, Sanity 11/11, Terror 0). *Credit: Dylan.*
- **Modals and Help are readable.** Commission, Dawn, and Investigate sit on centred dark cards. Help is short, and it lists keyboard shortcuts. *Credit: Dylan.*
- **Travel works end to end:** you move, and an encounter fires. Action buttons show their hour cost, and unavailable actions are greyed out. *Credit: Dylan, Rose.*

#### Problems

**There is no map — High (schedule for v1.3)**

- **What happens:** The board is a set of card grids under district headings. There are no routes, no geography, and no illustrated London. Your location is only a gold border and a tiny name line. The World tab is the same grid.
- **Why it matters:** Travel is a spatial decision in §10 and §30. A grid of cards cannot show adjacency, fares, or threat at a glance.
- **Credit:** Dylan.

**Travel hides why some districts are missing — Medium**

- **What happens:** From the London Hospital, Mayfair & Belgravia sites do not appear on the Travel list, and no reason is given.
- **Why it matters:** It looks like a bug. Under rulebook §30.1 it is probably correct: Whitechapel connects to The City and to the Docks, not directly to Mayfair. You reach Mayfair via The City. The list needs a short explanation (“Not adjacent — travel via The City”), not a silent omission.
- **Credit:** Dylan, Rose.

**The side panel is a cipher — High**

- **What happens:** Cryptic lines such as `9s · R 0 · XP 2`, `T 0 · F 0 · A 0 · C 0`, and `deeds` are never defined. “At the table 14/11” reads like an error. Other sessions showed `12/11` or `10/11` with no label. The Terror track is a row of unlabeled dashes.
- **Why it matters:** `T / F / A / C` are the four Evidence types in §21.2 (Testimony, Forensic, Arcane, Chart). `R` is Reagents. `s` is shillings. Players should not have to guess. Scoring (§27) depends on knowing what you hold.
- **Credit:** Dylan, Wren, Rose, Anna, Rob.

**“The Hour” is a wall of eighteen actions — High**

- **What happens:** The action list is a long scroll. Disabled actions are only faintly dimmed, with no reason. “Abandon this investigation” sits as a plain link beside ordinary controls.
- **Why it matters:** The daily budget is the heart of the Day phase (§9). If the list is exhausting and the dangerous control looks like any other link, players will miss actions — or click Abandon by accident.
- **Credit:** Dylan, Wren, Rose, Anna.

**Test-result emphasis is backwards — High**

- **What happens:** A large boxed die (for example “5” or “4”) dominates the result. The real finding (“Full Success,” “Failure”) is small body text. One readout, “Score 5 against 4 + Peril 3 = 7,” makes the 4 look like the die roll.
- **Why it matters:** Players read the big number first. The result word, and the comparison against the target, should lead; the arithmetic can sit underneath, ideally in a collapsible detail.
- **Credit:** Dylan, Wren, Rob.

**Character creation is a long, artless list — Medium**

- **What happens:** Twenty professions appear in one scrolling list, with no portraits and tiny stat lines. Boon and Bane tags are very small; one session showed trait names running into their tags (“Steady Handsboon”). Disabled “Next” buttons look broken rather than incomplete. Clicking a trait’s title does not select it. The light parchment confirm card clashes with the rest of the game.
- **Why it matters:** Creation is otherwise a highlight. The presentation undersells it, and the build lists **20** callings where rulebook §31 has **21**.
- **Credit:** Dylan, Rose, Wren.

**No art, and secondary text is hard to read — High (art in v1.3; contrast in v1.2)**

- **What happens:** There is no key art, no portraits, and no card art. Secondary text sits around 11–12px at low contrast. Purple threat text on black is hard to read. Gold-on-black sidebar text is similarly faint. Controls such as Back, Close, Use, and “Beginners only” are tiny text links — poor tap targets on a phone.
- **Why it matters:** The mood is carried entirely by type. Low contrast and small hit areas will get worse once the game is played on a smaller screen.
- **Credit:** Dylan, Rose.

**The Investigate modal has no Close control — High**

- **What happens:** The Investigate popup cannot be dismissed from a Close or Cancel button.
- **Why it matters:** A modal that cannot be closed traps the player mid-turn.
- **Credit:** Dylan, Wren.

---

### 2.3 Mechanics & Rules Fidelity

Checked against Rulebook v1.0, especially §12 (tests), §27 (scoring), §31 (professions), and the night and clock rules. One session ran five full Days and stopped at Day 6 (Act II), with 13 d12 tests (9 passed).

#### What is working

- **Test math matches §12.** Full Success if the score beats the Total, Complicated Success on a tie or a miss by 1, natural 1 and natural 12 handled, and every modifier listed. *Credit: Anna, Rose.*
- **The Hours budget is correct.** Solo receives 7 Hours (§9, §28). Quick 1 / Standard 2 / Extended 3 is honoured. *Credit: Anna.*
- **Strain −2 fires correctly** when the same Primary is reused (a PER test followed by another PER test). The rule is right; the UI never explains it. *Credit: Anna.*
- **The world advances as written.** World Imperative clocks tick about +1 per Night; Omens spread and worsen Sites; a Spark advanced to The Deepening and reset the clock; Pressure expiry gave Terror +1. *Credit: Anna, Rose, Wren.*
- **A Fog-Wraith Complicated Success dealing 0 hits can be correct** if the being is Veil-born and the approach was Force (§13: Complicated = no hit). The UI should say why. *Credit: Anna.*

#### Problems

**No victory-point ledger — High (v1.2)**

- **What happens:** There is no running VP total. It is not clear what “deeds” maps to. In a five-day solo game the player had 0 delivered VP, six Charts in hand, and a Commission still marked “Not ready here,” because nothing showed which region a Chart came from. Act I’s Act-End majority scoring after Night 3 was not visible, so it was impossible to confirm that it ran. Underdog’s Grace at the start of Act II also could not be confirmed.
- **Why it matters:** Rulebook §27.4 lists fifteen scoring sources. Without a running breakdown, and without region tags on Evidence and Charts, players cannot make the scoring choices the game is built around.
- **Credit:** Anna.

**Profession data has drifted from §31 — High (v1.2)**

- **What happens:** The Scotland Yard Inspector in the rulebook is STR 5 / CHA 4 / LOR 5 / PER 8 / INT 5 / WIL 6, Health 11, Sanity 12, 8 shillings, Income 3, XP 0, starting at the London Hospital, with Warrant Card, Case Closed (Terror −1), and the written Day-1 Testimony ability. The build showed 6 / 5 / 4 / 7 / 6 / 5, Health 12, Sanity 10, purse 6 shillings, XP 4, and different abilities (Notebook / Dead-House Eye / Warrant +2). Sanity 10 also does not fit the rule “Max Sanity = 6 + WIL” in §31.1. The Disgraced Aristocrat showed 12 shillings and 6 XP in the build, against 8 shillings and XP 0 in §31.3. The build offered 20 professions; the rulebook has 21.
- **Why it matters:** Professions are balanced to Profession Value 13 (§31.2). Drifted boards change the opening economy, the test math, and the mid-game abilities. All 21 boards need a data pass against §31.3 and §31.4. Which of the 21 is missing from the build was not identified in the playtest notes.
- **Credit:** Anna, Dylan, Rose.

**Early Terror is very soft in solo play — Medium**

- **What happens:** Terror sat at 0 for four Days and was only 1 of 15 by Day 6, while shillings rose from 6 to 22. Part of this is written: the Night Roll only adds Terror on a d20 of 1–2, and Breathing Room skips the roll after a World Imperative stage. The session also had a 7-hour solo budget and no visible Paranoia.
- **Why it matters:** If Paranoia (after three quiet Nights, roll two d20s and keep the worse — §26) or Act II’s Terror-5 Institutions-to-Tense effect are not wired, the doom track will stay sleepy. If they *are* wired, a modest solo Act I floor (for example +1 Terror at Act End if no Pressure was resolved) may still be worth considering. This is a pacing concern, not a confirmed missing rule, until those two checks are made.
- **Credit:** Anna.

**Strain, Shaken, Bond, Evidence letters, and “deeds” are never defined in the UI — Medium**

- **What happens:** The terms appear as modifiers or sidebar shorthand with no glossary or tooltip.
- **Why it matters:** The rules are in the book; the app has to teach them in play.
- **Credit:** Anna, Dylan, Rose.

**Rules and UI mismatches (see also Bugs) — High / Medium**

- Night Owl (+1 PER after dark) applied to some daytime tests but not others. **High.**
- A two-hour Foreshore trip only deducted one Hour. **High.**
- The Horror WIL check ran on the first Confront and not the second (§13 says it comes first). **High.**
- Train, Answer a crisis, Expose, and Personal thread were greyed out with no reason, even with 7 XP and a crisis on the current Site. Personal thread was enabled on Day 1 and disabled on Day 2 with no tooltip. **High.**
- Favorable / Unfavorable tags displayed “Peril +0,” which may be mathematically correct and still looks like a broken tag. **Low.**
- Confront and Expose stayed disabled in a short early session, so combat was not reached. **Note, not scored as a bug.**
- **Credit:** Anna, Rose, Rob, Wren.

---

### 2.4 Bugs

These are the reproducible or clearly observed defects. Several also appear above; they are collected here so a fix pass can work from one list.

**New investigation overwrites the save with no confirm — Critical**

- **What happens / repro:** Play to Day 3 → reload (F5) → New investigation → create a character → Begin the first dawn → F5 → Continue. The Day-3 game is gone.
- **Why it matters:** A single misclick, or a normal “try a new calling,” destroys a long session. There is no confirm and no second slot.
- **Credit:** Rose.

**Market overcharges, and opening the Market can spend an Hour — High**

- **What happens / repro:** Start at the London Hospital → Travel → The Rookery → resolve the encounter → open Market (13 shillings) → Ship’s Brandy, listed at 1 shilling → Buy a reagent. Expected 12 shillings; received 10. Opening the Market also spent an Hour (4/7 → 3/7) before any purchase. There may be a hidden 2-shilling fee.
- **Why it matters:** Listed prices must be true prices (§21.5). A hidden Hour cost changes the rest of the Day.
- **Credit:** Rose.

**Shillings change with no shown cost — High**

- **What happens / repro:** Shillings dropped from 7 to 3 on an option with no listed price. Night and dawn money math also failed to add up in the same session.
- **Why it matters:** Same as above: the purse has to be auditable.
- **Credit:** Wren.

**Night text contradicts the clocks — High**

- **What happens:** The narration said “Its clock eases by one,” then both clocks moved from 0/6 to 1/6. A separate session reported “clock eases by one” when neither clock dropped.
- **Why it matters:** Players will believe the prose and distrust the numbers, or the reverse. Both should describe the same event, and every clock change should be logged with its source (§18.2, Night step N5).
- **Credit:** Rose, Anna, Wren.

**Encounters drawn from the wrong deck — High**

- **What happens / repro:** At the British Museum (The City): a Bank of England card (“Interest on a Soul”) and then a St Paul’s card (“The Gallery Repeats You”). At the Thames Foreshore (Docks): an opium-den card (“The Pipe Knows Your Name”). At London Stone: a St Paul’s card.
- **Why it matters:** Rulebook §11.1: London Sites draw from their **District** deck. A card that names a particular Site you are not on should use its Elsewhere line, or be discarded and redrawn once. Same-district cards (Museum, Bank, St Paul’s are all The City) may be legal *district* draws if they incorrectly lack or ignore an Elsewhere line — but a Foreshore draw of an opium-den card still has to be a Docks card, not a raw Site mix-up, and in all cases the player should feel they are where they are. The build must draw from the current location’s or district’s deck, then the district, then the Street deck — never an unrelated Site.
- **Credit:** Rob, Wren.

**Empty-deck fallback is a hardcoded card — High**

- **What happens:** When a deck and its discard are both empty, the draw function returns a fixed card (`st1`) instead of falling back to the Street deck and logging a warning.
- **Why it matters:** Content gaps are hidden, and the same card can repeat. This is also the wrong foundation for later modules (§41).
- **Credit:** Kai.

**Hours display and deduction are inconsistent — High**

- **What happens:** Hours showed 0/8 at dawn, while setup says seven Hours for solo. Other sessions saw 0/7, then 5/7, then 7/7, and a 2-hour trip that deducted only 1 Hour. “Hours 7/7” is easy to read as a full bar rather than “hours left.”
- **Why it matters:** The Hours budget is the Day’s main constraint (§9). If the dial is wrong, every action after it is wrong.
- **Credit:** Wren, Rob, Anna, Rose.

**The first threat pick bounced back to the title screen — High**

- **What happens:** Choosing the first World Imperative / threat returned the player to the Title screen.
- **Why it matters:** A setup bounce can look like a lost save, and it interrupts the only path into a new game.
- **Credit:** Rob.

**Safe lodging text does not match the numbers — Medium**

- **What happens:** Safe lodging said it “mends,” but Health and Sanity did not recover. Rulebook §26: Safe lodging recovers 1 Health or 1 Sanity.
- **Why it matters:** Lodging is the nightly recovery rule. The text and the numbers must agree, and the chosen recovery should be explicit.
- **Credit:** Anna.

**A companion vanished overnight with no message — Medium**

- **What happens:** The companion was gone the next day, with no explanation. That silently changes Isolation (§11.6).
- **Why it matters:** Losing a companion is a major story and rules event (§23). It must be announced and logged.
- **Credit:** Anna.

**Night steps can look stuck, and the sequence is too clicky — Medium**

- **What happens:** Night took 8–12 Continue clicks. Some steps appeared stuck.
- **Why it matters:** A long, silent click-through hides the information Night is supposed to deliver.
- **Credit:** Wren, Rose, Anna, Rob.

---

### 2.5 Build & Save

#### What is working

- **Load is fast.** About 0.8 seconds on first open, about 1.1 seconds on reload, with no spinner. *Credit: Wren.*
- **Autosave and Continue are solid.** After a reload, Continue restored day, hours, location, shillings, XP, evidence, and doom clocks exactly, including mid-encounter (same card, so no reroll by reloading). The game boots to the Title screen with a Continue button; it does not auto-resume. *Credit: Wren, Rose, Kai.*
- **The random number generator is seeded and deterministic.** The seed lives in the save, and shuffles thread it (Fisher–Yates), so a run is replayable and Continue can restore the exact draws. *Credit: Kai.*
- **Save hygiene is already in good shape.** One versioned key, `londonhorror.save.v1`, with `version: 1`. New Game wipes the slot (though without a confirm — see Bugs). Decks are stored as id arrays; card text stays in static tables. *Credit: Kai.*
- **The narrator is not deciding rules in v1.** There is no network or fetch call in the shipped bundle. Prose is canned, which by default respects Appendix D.7: the narrator never decides mechanics. *Credit: Kai.*

#### Problems

**No version label anywhere — Medium**

- **What happens:** The browser tab, the title screen, and the header all read only “London Horror.” The save does not advertise a display version such as v1.0 or v1.1.
- **Why it matters:** Playtesters cannot tell which build they have. Later passes will be impossible to verify without a visible, exact label.
- **Credit:** Wren, Rose.

**Save writes have no error handling, and logs are uncapped — High**

- **What happens:** The full state is written on every change, with no `try/catch` around `setItem`. `log` and `nightLog` grow without a cap in storage (the view slices to 80 lines). There is no migration path when a later save format arrives.
- **Why it matters:** A quota failure can kill a long game with no message. Uncapped logs make that failure more likely. A format bump without migration will strand existing saves.
- **Credit:** Kai.

---

### 2.6 Systems / Scaling

#### What is working

- **The phase machine is clean:** dawn → day → night → over, with each step gated by a modal, matching the rulebook’s Day/Night spine. *Credit: Kai.*
- **Deterministic, replayable systems** are already in place (seeded RNG, decks as ids, Title-first boot). That is the right base for later modules. *Credit: Kai.*

#### Problems

**There is no deal-in for §41 — High (v1.4; do not add modules before this)**

- **What happens:** Each area deck is built from the whole pool (`filter` by area, then shuffle). There is no Game Deck size, no quota tabs (3 Friendly / 3 Hostile / 3 Favorable / 3 Unfavorable, Act caps), and no module ids.
- **Why it matters:** Rulebook §41.1 is explicit: more content must mean more variety, never more length. Adding cards to the pool today would make games longer and less even. §41.3 describes a `buildGame` deal-in: lock the required cards, fill each Game Deck to its §41.2 size and quotas, and put the rest away for that game.
- **Credit:** Kai.

**The silent hardcoded fallback (see Bugs) also blocks safe scaling.** An empty deck must fall back to the Street deck and warn, never return `st1`. *Credit: Kai.*

---

## 3. Art Direction

This section records the art style chosen for London Horror after the v1 playtest. It **updates** the house style in rulebook §34.1, Appendix C.4, and Appendix D.6: the mourning-locket frames, the one-accent-per-category rule, and the pre-made portrait library all stay. The surface of the image itself moves from a general mezzotint/sepia engraving toward the more specific look below.

### The look, in plain language

Victorian **gothic oil portraiture**, slightly off true. Faces and places should look almost like a real 1856 portrait or street, then feel wrong on a second glance — the uncanny valley used on purpose.

The colour is **near-grisaille**: nearly a single-tone, almost black-and-white image, but not quite. The base palette is ash grey, bone white, and faded umber. Each image may use **one** muted accent colour, and only one. No bright colours. No clean modern saturation.

Texture and light: **tintype and daguerreotype** (1850s) — silvery greys, stiff sitters, vignetted edges. Deep shadow around the oval. Eyes a little too still. A disturbing undertone, implied rather than gory.

### References (for artists and for image prompts)

| Reference | What to take from it |
|---|---|
| **1850s tintype and daguerreotype photography** | Near-black-and-white base, silver-grey metals, vignette, stiff, staring sitters. Victorian post-mortem portraiture is the extreme end; imply it, do not copy a corpse. |
| **Odd Nerdrum and Ivan Albright** | Realistic figures that feel decayed or wrong, in dull earth tones. |
| **Zdzisław Beksiński** | Dreamlike disturbance **at the edges only** — fog, a wrong reflection, a shape in a doorway. Not his full later landscapes as the default look. |
| **John Atkinson Grimshaw** | Fog, gaslight, and wet Victorian streets in muted near-monotone. Use this for **locations**, the London map, and card backgrounds, not for faces. |

### Accent colours

Rulebook §11.5 and §34.1 already name one accent per **Encounter Category**. Keep those names. The hex values below are the muted, near-monochrome versions to use in art and in the UI. Do not brighten them.

**Encounter categories (locked names from the rulebook)**

| Category | Rulebook accent | Hex | Where it appears |
|---|---|---|---|
| **Friendly** | lamp amber | `#8A6A32` | Category ribbon, cameo tint, approach glow |
| **Hostile** | oxblood | `#6B2A2A` | Category ribbon, cameo tint, threat marks |
| **Favorable** | verdigris | `#3D5A52` | Category ribbon, cameo tint |
| **Unfavorable** | bruise violet | `#4A3A52` | Category ribbon, cameo tint |

**Other card and board accents (one muted colour each)**

Use these so non-encounter cards still sit in the same world. They are recommendations for this art pass; they do not add new rules.

| Kind | Accent | Hex | Notes |
|---|---|---|---|
| Society Sites, Standing, many Commissions | tarnished brass | `#8C7348` | The “not quite monotone” warm metal |
| Institutions, Pressures | faded ink | `#4A5560` | Cold grey-blue, like watered iron-gall ink |
| Sacred Sites, Rituals | tarnished pewter | `#6E6A64` | Quiet silver, not chrome |
| Relics, Arcane Evidence (A) | oxidized copper | `#5A5340` | Dull green-brown, never bright copper |
| Manifestations, Antagonists | dried oxblood on lamp-black | `#3F1F1F` | Darker than Hostile; danger, not decoration |
| Market Items | bone ivory | `#C4B8A4` | Matches parchment; no cream glare |
| Companions and Contacts | faded umber | `#6B5340` | Warm, still muted |
| World Imperatives | oxblood ribbon | `#6B2A2A` | Same family as Hostile, used as a thin ribbon only |
| Profession boards | copperplate brown | `#5C4A32` | Cameo at top left, as in Appendix C.4 |
| Testimony (T) | lamp amber | `#8A6A32` | Aligns with Friendly / spoken word |
| Forensic (F) | faded ink | `#4A5560` | Cold, clinical |
| Chart (C) | tarnished brass | `#8C7348` | Maps and instruments |

**Site-state markers on the map.** Appendix C.4 names Tense yellow, Blighted orange, Infested red, Corrupted purple-black, Sanctified pale blue, Abandoned grey. Keep those **identities** so a player can still tell states apart, but **desaturate** them to sit on a near-grisaille board:

| State | Marker hex | Note |
|---|---|---|
| Normal | `#7A746C` | Neutral ash |
| Tense | `#8A7A3A` | Dull mustard, not bright yellow |
| Blighted | `#8A5A32` | Rust, not orange |
| Infested | `#6B2A2A` | Oxblood, not fire-engine red |
| Corrupted | `#2A1C28` | Purple-black |
| Sanctified | `#6A7380` | Pale lead-blue, not sky blue |
| Abandoned | `#5A564E` | Cool grey |

### Reusable image-prompt templates

Generate each image **once**, store it, and reuse it by id. Do not call an image model at runtime (Appendix D.6). If an image fails, fall back to a CSS silhouette cameo tinted with the category accent.

Use the `[SUBJECT]` and `[ACCENT]` slots; do not add extra colours or modern elements.

**Portraits** (investigator cameos IP-01–IP-21, and the 30 library bases PL-01–PL-30):

```
Victorian gothic oil portrait, 1856, near-monochrome desaturated palette of ash grey, bone white and faded umber with one muted accent of [ACCENT], tintype and daguerreotype texture, slightly-off realistic portrait, eyes slightly too still, deep shadow vignette, disturbing undertone, painterly, three-quarter view, half-lit face, [SUBJECT], oval mourning-locket cameo, no text, no bright colours, no gore.
```

**Location art** (Sites, district plates, and the London map texture):

```
1856 London, John Atkinson Grimshaw fog and gaslight, wet cobbles, near-monochrome desaturated palette of ash grey, bone white and faded umber with one muted accent of [ACCENT], tintype texture, deep vignette, slightly wrong atmosphere, no bright colours, no modern vehicles or signage, [PLACE: e.g. the British Museum Reading Room in fog, lamps low].
```

**Card frames** (the shared frame; portraits sit inside it):

```
Victorian mourning-locket card frame, engraved gilt-and-black oval, cabinet-card edges, mezzotint and tintype wear, near-monochrome ash grey, bone white and faded umber, one muted accent of [ACCENT] on a thin top-left ribbon only, no typography, empty oval in the centre, 2:3 portrait card, no bright gold, no ornaments that read as fantasy.
```

Investigator subjects and library ids stay as in Appendix D.6 (IP-01 Arcane Scholar through IP-21 Disgraced Aristocrat; PL-01 Constable with lantern through PL-30 Frozen ship / ice). Until a dedicated IP portrait exists, use the listed PL fallback with a CSS tint.

Store files as small WebP (about 256×320, under 40 KB for cameos; the map may be larger). Each encounter card keeps `portrait_id` plus a `portrait_note` for tint and overlay (black star, cracks, frost, water ripple, bone frame, fog), so 30 bases cover 140+ cards.

### UI palette (hex)

Match the art. Keep the current near-black-and-brass idea, but raise contrast on body text and retire bright purple-on-black.

| Role | Hex | Use |
|---|---|---|
| Page background | `#0E0C0A` | Near-black, slightly warm |
| Panel / modal surface | `#1A1714` | Raised, still dark |
| Recessed well | `#12100E` | Tracks, log, disabled wells |
| Hairline border | `#3A342C` | Box edges |
| Body text | `#D8D0C4` | Bone; this is the main reading colour |
| Secondary text | `#A89A86` | Captions and hints — never below this contrast on `#1A1714` |
| Heading / small caps | `#C4B08A` | Muted parchment, not neon gold |
| Brass highlight | `#8C7348` | Selected pin, key numbers, links |
| Dangerous action | `#6B2A2A` | “Abandon this investigation,” Hostile marks — a real button, not a text link |
| Disabled text | `#6A6258` | Plus a tooltip that states **why** |
| Log paper | `#C4B8A4` on `#1A1714` | Or bone text on a `#241F1A` well; do not use a bright parchment card that clashes with the rest of the game |

Tap targets for Back, Close, Use, and similar controls must be at least a 44-pixel square, even if they look like typography.

---

## 4. Rulebook questions to settle

These four gaps were found while checking the v1 build against the rulebook. Each ruling below is **Locked — approved by Jason 2026-11-26**, and the same wording now lives in the rulebook sections named with it. Grok Build must implement them as written.

### Q1. Terror 10+ and the Clock never landing on 6

- **The tension:** Each Night, a World Imperative Clock advances +1, or **+2 at Terror 10+** (§18.2, Night step N5). When a Clock **reaches 6**, a Calamity resolves and the Clock is set to **3**. After a Calamity, the Clock sits at 3. At Terror 10+ the next ticks are 3 → 5 → 7. It never lands exactly on 6.
- **Ruling (Locked — approved by Jason 2026-11-26):** A Clock that would move to **6 or higher** triggers Calamity, then is set to 3. Extra pips past 6 are discarded (5 + 2 becomes a Calamity at 7, then 3). The phrase “reaches 6” includes going past 6. Do not leave the Clock at 7, and do not carry the leftover point into the new 3.

### Q2. Underdog’s Grace may fire twice

- **The tension:** Dawn step 1 says: if a new Act begins, apply the Act Start steps (§27.2). Dawn step 7 grants **Underdog’s Grace** at the start of Acts II and III (+2 shillings and +1 XP to the lowest-VP player or players). §27.2 lists Underdog’s Grace again as an Act Start item. A literal reading could pay the bonus twice on Days 4 and 7.
- **Ruling (Locked — approved by Jason 2026-11-26):** Grant Underdog’s Grace **once** only, in **Dawn step 7**, and only on Days 4 and 7. The mention in §27.2 is a reminder, not a second grant. Dawn step 1 still applies the other Act Start unlocks (Act II Manifestations, Act III cards and Night Table 19, and so on).

### Q3. The Veil Holds on Day 3, 6, or 9 may skip that Act’s majority scoring

- **The tension:** If both World Imperatives are resolved, Dusk declares **The Veil Holds**: finish the Day, **skip the Night**, and go to final scoring (§9.6, §27.3). Act-End majority scoring (§27.1) happens after Nights 3, 6, and 9. If the Veil Holds at Dusk on Day 3, 6, or 9, that Night never happens, so that Act’s majority scoring might never run.
- **Ruling (Locked — approved by Jason 2026-11-26):** If The Veil Holds is declared at Dusk on Day 3, 6, or 9, first run that Act’s **majority scoring** (§27.1 step 1) and the **Journal** Act summary (§27.1 step 3), then go to final scoring with the Veil Holds bonus. Skip the Night itself (N1–N7 and N9), and skip **Intensify** (shuffling the Omen discard onto the deck), because no further Night will use it. Still resolve Obsessed Companion rolls (§27.1 step 4) if any companion is Obsessed. The Veil Holds bonus does not replace the Act’s majority points.

### Q4. Do Tense Site and Tense Mood Hostile +1 Peril stack?

- **The tension:** A **Tense Site** (§16.1) gives Hostile-category Encounters here +1 Peril. A **Tense Mood** (§17.2), which is the default Mood, also gives Hostile-category Encounters +1 Peril. Many Areas start Tense; some Sites also start Tense. The rulebook does not say whether the two +1s add to +2.
- **Ruling (Locked — approved by Jason 2026-11-26):** **They stack.** Site State and Area Mood are different sources. A Hostile Encounter on a Tense Site in a Tense Area is **+2 Peril**. A Normal Site in a Tense Area is +1 (Mood only). A Tense Site in a non-Tense Area (for example Hopeful Mayfair) is +1 (Site only). If they did not stack, a Tense Site would do nothing in the default Tense Mood, which is most of the board at setup.

---

### Also on file (not settled in this addendum)

Anna’s mechanics checklist records further wording tensions that were **not** part of this four-question set. They do not block v1.1. They should be reviewed later, before a later pass hard-codes them:

- “Signature Rite” is defined as a once-per-Act action that changes a Site, but the Scholar’s and the Urchin’s printed rites do not match that definition.
- Key Concepts say Health and Sanity range from 1–15; §14 allows 0, then immediately resolves the Final Stand.
- Corrupted Night’s −1 Sanity, and a Corrupted Mood’s “Lose 1 Sanity at Night while here,” may or may not stack.
- Whispering Taint thresholds differ across Relics, Items, and §24.3.
- The Telegraph action in §9.4 does not mention the Commission use described in §20.
- The quick-reference sheet lists the Veil Holds bonus as +3 only; the main text is +3, solo +5.

---

## 5. Build Plan

Four focused passes. Each has a short description for the reader and a **paste-ready prompt** for Grok Build. Run them in order. Do not start v1.3 art until v1.1 and v1.2 are in; do not add content modules until v1.4’s deal-in exists.

| Version | Name | What it is for |
|---|---|---|
| **v1.1** | Fix, correctness, and outcome legibility | Critical bugs, honest costs, location-matched encounters, written outcomes and a log, a clear test readout, a version label. **No new content.** |
| **v1.2** | Ledger, data, and clarity | A running VP panel, profession data aligned to §31 (all 21), labelled HUD, disabled-action reasons, a one-click night summary, Close on every popup, contrast and control-size fixes. |
| **v1.3** | Look | The art direction in this addendum, an illustrated London map, Atlas location descriptions, first portraits from the pre-made library. |
| **v1.4** | Scale-ready | `buildGame(seed, modules[])` deal-in per §41, save format v2 with a migration from v1.x. After this, content modules are safe to add. |

Shared rules for every prompt:

- Show the exact label **London Horror v1.x** (with the version of that pass) in the **browser tab**, the **Title screen footer**, and the **save**.
- **Do not regress** autosave and Continue (including mid-encounter, same card, no reroll on reload), the seeded deterministic RNG, or Title-first boot with a Continue button (no auto-resume).
- Keep the save key `londonhorror.save.v1` through v1.3. v1.4 introduces `londonhorror.save.v2` and migrates old saves.
- Do not add new systems, locations, professions, or modules except where that version’s prompt says so.

---

### v1.1 — Fix, correctness, and outcome legibility

**For the reader.** This is the urgent pass. It stops a New Game from silently eating your save, makes encounters come from the place you are standing, shows what a roll will cost and what it just did, and puts those results in the log. It also makes prices and Hours tell the truth, puts “London Horror v1.1” on the title screen so we can tell builds apart, and implements two locked rulings: a Clock at 6 or more triggers its Calamity and resets to 3, and Tense Site and Tense Mood stack. It does not add a map, portraits, or a score panel — those come next.

**For Grok Build — paste the following prompt as a single pass:**

```
London Horror v1.1 — Fix, correctness, and outcome legibility. No new content, no new systems, no map, no portraits, no VP panel.

Display the exact label "London Horror v1.1" in the browser tab, the Title screen footer, and the save (store a display version of 1.1; keep the existing save key londonhorror.save.v1).

Do not regress: autosave and Continue (including mid-encounter: same card, no reroll on reload); seeded deterministic RNG with the seed stored in the save; Title-first boot with a Continue button and no auto-resume; the dawn → day → night → over phase machine; load time; character-creation depth; existing writing and mood.

1. SAVE SAFETY
   a. If a save exists, "New investigation" (and any other New Game control) must show a confirm dialog: "This will erase your current investigation. Continue?" Cancel leaves the existing save untouched.
   b. Wrap every localStorage setItem write in try/catch. On failure, show a clear in-game message that the game could not be saved, and do not silently continue as if it had been.
   c. Keep only the last 200 lines of `log` and of `nightLog` in the save.

2. LOCATION-MATCHED ENCOUNTERS (rulebook §11.1)
   Draw encounter cards only from the current location's own deck if one exists; if that deck and its discard are empty, fall back to the current District (London) or Region (world) deck; if that too is empty, fall back to the Street deck and log a warning.
   Never return a hardcoded fallback card (including st1).
   If a drawn card names a particular Site or Site Type that is not the current one, use the card's Elsewhere line; if it has none, discard it and draw again, once only, as in §11.1.
   A Foreshore visit must not draw an opium-den card unless that card is a legal Docks district card with a valid Elsewhere line that was followed. A British Museum visit must not present Bank of England or St Paul's prose as if the player were in those buildings.

3. OUTCOMES AND STAKES
   Before each roll, show the stakes for Full Success, Complicated Success, and Failure (for example: "Full: +1 F, +1 XP / Complicated: +1 F, −1 Sanity / Fail: −2 Health").
   After the roll, show 1–2 short narrator lines in the same clipped gothic voice for that result (ideally also a Peril-heavy Failure line where the card warrants it), then list every exact effect (for example "−2 Sanity, +1 Forensic Evidence, −3s").
   Write the outcome lines and the effect list into "What the city keeps."
   Give every existing encounter card these outcome lines now. Do not leave a card that still closes the dialog with no text.
   The optional AI narrator, if present, may write prose only. It must never change rules state (Appendix D.7). Remove any leaked voice-brief text such as "Clipped, cynical, professional." from the Journal; the Journal shows in-character prose only.

4. HONEST COSTS
   Every change to shillings, Hours, Health, Sanity, Terror, Evidence, Reagents, clocks, or companions must match what the button or card just said, and must be logged with its source.
   Fix the known defects:
   - Market overcharging (repro: at 13s, Ship's Brandy listed at 1s, then a reagent buy, purse became 10s instead of 12s). Listed prices are the true prices.
   - Opening the Market must not silently spend an Hour. If Market is intended to cost an Hour, say so on the button before it is spent.
   - Shillings dropping with no listed cost (repro: 7s to 3s on an option with no price).
   - Travel Hours deducted wrong (repro: a 2-hour Foreshore trip deducted 1 Hour). Solo dawn Hours are 7, never an 8-hour dial. Label the Hours display as hours remaining, with the maximum shown (for example "Hours left 7 / 7").
   - Night or dawn text that says a clock "eases" when the clock rises, or "mends" when Health and Sanity do not recover. Safe lodging (§26) must actually offer 1 Health or 1 Sanity and apply the choice.
   - A companion leaving must be announced and logged.

5. TEST READOUT (§12)
   Lead with the result word, large: Full Success, Complicated Success, or Failure.
   Show the breakdown as: "Roll X + Primary Y + Skill Z + other modifiers = Score vs Target T (die + Peril P): RESULT".
   Put the arithmetic in smaller type under the result word. Do not let a raw die or a lone modifier number be the largest type on the card.
   On the Help screen, keep the natural-1 and natural-12 rules as in §12.1, and add one plain sentence: "The Dread Die is low-is-good: a 1 is fortunate, a 12 is calamitous."

6. LOCKED RULINGS (approved by Jason 2026-11-26; now in the rulebook)
   Implement these two rulings in this pass:
   Q1 (§18.2, Night step N5): When a World Imperative Clock is at 6 or more, resolve its Calamity, then set the Clock to 3. Extra pips past 6 are discarded (a Clock on 5 that advances by 2 is a Calamity, then becomes 3 — never left at 7, and the leftover pip is not carried into the new 3).
   Q4 (§12.2, §16.1, §17.2): Tense Site and Tense Mood are separate sources and both apply. A Hostile-category Encounter on a Tense Site in a Tense Area has +2 Peril from these sources. A Normal Site in a Tense Area has +1 (Mood only). A Tense Site in a non-Tense Area has +1 from the Site, plus any Hostile Peril the current Mood prints.

7. VERSION
   Browser tab, Title screen footer, and save display version are exactly "London Horror v1.1".

Done when:
- The New-investigation confirm has been used in a reproduction of the Day-3 overwrite case, and Cancel preserves the old save.
- A British Museum visit, a Thames Foreshore visit, and a London Stone visit each draw a legal card for that Site or its District, with Elsewhere handled as in §11.1.
- An empty deck does not return st1; it falls back as specified and warns.
- Every encounter in a three-day session shows stakes before the roll, outcome text and an exact effect list after it, and a matching log line.
- The Market repro no longer overcharges; every shilling and Hour change is visible on the control and in the log; solo Hours at dawn are 7 / 7.
- Clock and lodging prose matches the numbers that actually change.
- The test result card leads with the result word, in the format above.
- A Clock that would move to 6 or more (including 5+2 at Terror 10+) resolves Calamity and is then set to 3.
- A Hostile-category Encounter on a Tense Site in a Tense Area shows +2 Peril from Site and Mood.
- The tab, the Title footer, and the save all read "London Horror v1.1".
- Continue after F5 still restores the exact mid-encounter state, including the same card and the same seed.
```

---

### v1.2 — Ledger, data, and clarity

**For the reader.** Once outcomes can be trusted, this pass lets you see your score, brings every profession in line with the rulebook (all 21 of them), labels the cryptic sidebar, explains why a button is greyed out, and collapses the long night into one summary. It also makes text easier to read, gives every popup a Close button, and implements two locked rulings: Underdog’s Grace fires once only, at Dawn step 7 on Days 4 and 7; and The Veil Holds on Day 3, 6 or 9 still runs that Act’s majority scoring before final scoring.

**For Grok Build — paste the following prompt as a single pass:**

```
London Horror v1.2 — Ledger, data, and clarity. No new story content, no illustrated map, no portrait generation (those are v1.3). Do not undo v1.1: save confirm, location-matched encounters, stakes and outcome text, honest costs, test readout, log lines, log cap, try/catch on setItem, or locked rulings Q1 (Clock at 6 or more) and Q4 (Tense Site and Tense Mood stack).

Display the exact label "London Horror v1.2" in the browser tab, the Title screen footer, and the save (display version 1.2; keep save key londonhorror.save.v1).

Do not regress: autosave and Continue (including mid-encounter, same card, no reroll on reload); seeded deterministic RNG; Title-first boot with Continue and no auto-resume; v1.1 save safety, outcome legibility, and locked rulings Q1 and Q4.

1. RUNNING VP LEDGER (rulebook §27)
   Add a running Victory Point panel, visible during play, broken down by the §27.4 categories (at least: banked VP from stages, Pressures, Commissions, Trophies, Cleansings, Discoveries, and Act majorities; Personal Imperative; NPC-Driven Imperative; Seals; Casebook sets; Cabinet of Curiosities; Holdings; Bonds; Contacts; shillings; Survivor; Veil Holds bonus; Taint; Infamy; unfinished Commissions).
   Show a clear current total.
   Tag every Evidence token and every Chart with the Region or London District it came from, so Commissions that require a region can show why they are "Not ready here" and how to fix that.
   After Nights 3 and 6, and after Night 9, show Act-End majority scoring in the ledger and in the log.
   Implement locked rulings Q2 and Q3 (approved by Jason 2026-11-26; now in the rulebook):
   Q2 (§8, §27.2): Underdog's Grace is granted once only, in Dawn step 7, and only on Days 4 and 7 (+2s and +1 XP to the lowest-VP player or players). Dawn step 1 still applies the other Act Start unlocks (Act II Manifestations, Act III cards and Night Table 19, and so on) but must not grant Underdog's Grace a second time.
   Q3 (§9.6, §27.1, §27.3): If The Veil Holds is declared at Dusk on Day 3, 6 or 9, first resolve that Act's majority scoring (§27.1 step 1), the Journal Act summary (step 3), and Obsessed Companion rolls (step 4). Skip the Night (N1–N7 and N9) and skip Intensify (step 2). Then go to final scoring with the Veil Holds bonus. The bonus does not replace that Act's majority points. Show those Act-End items in the ledger and the log.

2. PROFESSION DATA PASS (rulebook §31)
   Align all profession boards to §31.3 and §31.4. There must be 21 professions, not 20.
   Scotland Yard Inspector must be STR 5, CHA 4, LOR 5, PER 8, INT 5, WIL 6, Health 11, Sanity 12 (Max Health = 6 + STR, Max Sanity = 6 + WIL, cap 15), 8 shillings, Income 3, XP 0, start at the London Hospital, kit Hansom Pass, with the written passives (One More Question, Warrant Card, Knows a Liar) and Signature Rite Case Closed (Terror −1), plus the written Hidden Nature.
   Disgraced Aristocrat must match §31.3 (8 shillings, Income 2, XP 0, not 12s and 6 XP).
   Check every other board the same way: primaries, skills, HP/SAN, purse, income, start XP, start Site, kit, passives, rite, hidden nature.
   Night Owl (+1 PER after dark) must apply only After Dark, never by day.

3. HUD LABELS AND TOOLTIPS
   Replace cryptic shorthand with labelled icon chips, or with text plus a tooltip:
   - Shillings (s), Reagents (R), XP
   - Evidence: Testimony (T), Forensic (F), Arcane (A), Chart (C)
   - Terror as a labelled 0–15 track
   - Hours left / Hours maximum
   - Health and Sanity as "Health 11/11" and "Sanity 12/12", never an unexplained "14/11" or "At the table 14/11"
   Define Strain, Shaken, Bond, Isolation, and "deeds" (if deeds means banked VP, say "Victory Points"; do not leave the word unexplained) on first appearance or via tooltip.
   Raise contrast to the Addendum A Art Direction UI palette (body text #D8D0C4, secondary no dimmer than #A89A86 on a #1A1714 panel). No purple-on-black threat text. Dangerous "Abandon this investigation" becomes a clearly styled control, not a plain link beside ordinary actions.

4. DISABLED ACTIONS AND GREYED CONTROLS
   Every disabled action or button shows a short reason on hover or focus (and on tap, on a narrow screen). Cover at least: Train, Answer a crisis, Expose, Confront, Personal thread, and any travel destination that is not adjacent.
   For travel, if a district is not listed because it is not adjacent, say so and name the via district (rulebook §30.1: from Whitechapel / the London Hospital, Mayfair is reached via The City).
   Personal thread must not silently enable on Day 1 and disable on Day 2 without a reason.

5. NIGHT SUMMARY AND CLOSE CONTROLS
   Collapse the night sequence into one summary card (clocks, Omens, Pressures, antagonist moves, lodging, Terror) with a single Continue, plus an optional "Show steps" expand. Do not skip the rules; skip the 8–12 click-through.
   Every modal, including Investigate, has a Close or Cancel control. Close does not spend Hours or resolve the action.
   Group the Day action list into collapsible sections instead of one 18-action scroll. Tap targets for Back, Close, Use, and similar controls are at least 44px.
   Fix trait-tag layout ("Steady Hands" and "Boon" must not run together) and make a click on a trait title select that trait.
   If a Confrontation happens, run the Horror WIL check first, every time (§13).
   If a Complicated Force attack on a Veil-born being scores 0 hits, say that this is the §13 rule.

6. VERSION
   Browser tab, Title screen footer, and save display version are exactly "London Horror v1.2".

Done when:
- A five-day solo game shows a running VP total with a §27 category breakdown, region tags on Evidence and Charts, and a visible Act I majority result after Night 3.
- Character creation lists 21 professions; Inspector and Aristocrat (and the rest) match §31; Night Owl never applies by day.
- The sidebar can be read without a cipher; every abbreviation has a label or tooltip.
- Greyed actions state a reason; Travel from the London Hospital explains how to reach Mayfair.
- Night can be resolved with one Continue on a summary card; Investigate and every other modal can be closed.
- Contrast and tap-target checks above are met.
- Underdog's Grace grants +2s and +1 XP only once, at Dawn step 7 on Day 4 and on Day 7, never twice.
- If The Veil Holds is declared at Dusk on Day 3, 6 or 9, that Act's majority scoring, Journal, and Obsessed Companion rolls are resolved and shown before final scoring; the Night and Intensify do not run; the Veil Holds bonus is added and does not replace the majority points.
- The tab, Title footer, and save read "London Horror v1.2".
- Continue after F5 still restores the exact mid-encounter state.
```

---

### v1.3 — Look: art direction, London map, and first portraits

**For the reader.** This is the visual pass. The game gets the gothic near-monochrome look you chose, a real illustrated map of London (districts, routes, a gold pin, threat marks), short Atlas descriptions for each Site, and the first portraits from a stored library so the game never has to invent a face in the middle of a session.

**For Grok Build — paste the following prompt as a single pass:**

```
London Horror v1.3 — Look: art direction, illustrated London map, location descriptions, and first portraits. No new rules, no new professions, no module deal-in (that is v1.4). Do not undo v1.1 or v1.2.

Display the exact label "London Horror v1.3" in the browser tab, the Title screen footer, and the save (display version 1.3; keep save key londonhorror.save.v1).

Do not regress: autosave and Continue (including mid-encounter, same card, no reroll on reload); seeded deterministic RNG; Title-first boot with Continue and no auto-resume; v1.1 correctness and outcomes; v1.2 ledger, profession data, HUD labels, night summary, and Close controls.

Follow Addendum A Art Direction exactly.

1. ART DIRECTION
   Apply the chosen style across new art and the existing UI:
   Victorian gothic, slightly-off realistic oil portraits, near-grisaille near-monochrome (ash grey, bone white, faded umber) with ONE muted accent per image, tintype / daguerreotype texture, deep vignette, eyes slightly too still, disturbing undertone, no bright colours.
   References: 1850s tintype and daguerreotype; Odd Nerdrum and Ivan Albright for figures; Zdzisław Beksiński only at the edges; John Atkinson Grimshaw for locations, fog, and the map.
   Use the accent table and UI hex palette in Addendum A Art Direction (Friendly lamp amber #8A6A32, Hostile oxblood #6B2A2A, Favorable verdigris #3D5A52, Unfavorable bruise violet #4A3A52, and the rest of that table).
   Use the prompt templates in Addendum A Art Direction for portraits, location art, and card frames.

2. PRE-MADE PORTRAIT LIBRARY (Appendix D.6 — generate once, store, never at runtime)
   Generate and store, do not fetch or generate on the fly:
   - 30 base library portraits PL-01 to PL-30, subjects as in Appendix D.6, as small WebP cameos (about 256×320, under 40 KB each).
   - 21 investigator portraits IP-01 to IP-21, subjects as in Appendix D.6. Until an IP file exists, tint the listed PL fallback.
   Each encounter card uses portrait_id plus a portrait_note (CSS tint with the category accent, plus optional overlay sprites: black star, cracks, frost, water ripple, bone frame, fog).
   Card anatomy follows §34.1: oval cameo in an engraved mourning-locket frame, category ribbon at top left in the one accent colour, engraved small-caps title.
   Fallback if an image is missing: a CSS silhouette cameo in the category accent. No runtime image-model calls, no per-card unique generation of all 140 faces.

3. ILLUSTRATED LONDON MAP
   Replace the district card grid with a real illustrated London board:
   a dark, fog-toned SVG or CSS board in the Grimshaw near-monochrome style, with district shapes, route lines from rulebook §30.1 (Street within a district; Walk/Cab or River between districts as printed), a brass/gold pin for the current investigator, and threat / Site-state markers using the desaturated state colours in Addendum A Art Direction.
   Tapping a Site opens a mini info window (name, type, Mood, Site State, adjacency, and the description below) instead of adding a row to a scroll wall.
   The World tab may remain a simpler board in this pass, but it must show Regions, routes at a high level, and the same pin/marker language — not an unexplained card grid.
   Fog vignette on the map may deepen as Terror rises (Appendix C.4), still in the near-monochrome palette.

4. LOCATION DESCRIPTIONS
   Every Site in London (visible Sites now; Hidden Sites when discovered) shows a short Atlas description drawn from rulebook §29, plus its Type, Start State, and Action Space name. Clicking a Site no longer does nothing.
   Do not invent lore that contradicts §29. Tightening the Atlas text for the info window is allowed; inventing new history is not.

5. CHARACTER CREATOR
   Show each of the 21 professions with its IP cameo, readable stats, start Site, income, and traits that do not collide with their Boon/Bane tags. The confirm screen must use the same dark, muted palette as the rest of the game (no light parchment clash).

6. VERSION
   Browser tab, Title screen footer, and save display version are exactly "London Horror v1.3".

Done when:
- The London board is an illustrated map with districts, §30.1 routes, a pin, and state markers — not a card grid.
- Tapping a Site opens an info window that includes a §29 description.
- PL-01–PL-30 and IP-01–IP-21 (or listed fallbacks) are stored locally and referenced by id; no runtime image generation occurs.
- Encounter cards and investigator UI use the mourning-locket cameo, one accent per category, and the Addendum A palette.
- Character creation shows 21 portrait-backed professions on a visually consistent confirm screen.
- The tab, Title footer, and save read "London Horror v1.3".
- Continue after F5 still restores the exact mid-encounter state, including location on the map.
```

---

### v1.4 — Scale-ready: the deal-in and save v2

**For the reader.** This pass does not change how a turn feels. It changes how a game is built at the start, so that future extra cards add variety instead of making the game longer. Each game will shuffle a fixed-size “Game Deck” from a larger pool, remember which extras were turned on, and still open old saves.

**For Grok Build — paste the following prompt as a single pass:**

```
London Horror v1.4 — Scale-ready deal-in and save v2. No new story content, no new professions, no new map art. Do not undo v1.1–v1.3.

Display the exact label "London Horror v1.4" in the browser tab, the Title screen footer, and the save.

Do not regress: autosave and Continue (including mid-encounter, same card, no reroll on reload); seeded deterministic RNG; Title-first boot with Continue and no auto-resume; v1.1–v1.3 behaviour visible to the player, except where this prompt changes setup and the save format.

1. DEAL-IN (rulebook §41.3)
   After World Imperatives are chosen and before Setup step 6 (§5), run a single buildGame(seed, modules[]) step.
   Procedure:
   a. Lock. Pull every locked-in card required by §41.2 (including items such as the "survival four", Imperative-named Manifestations, and so on).
   b. Modules. Accept a modules[] list (id, version). For v1.4 the default is Core Only: modules[] may be empty. Apply each module's Swap list to the Pools. Do not grow Game Deck sizes.
   c. Fill to quota. For each card type, shuffle its Pool according to the §41.2 Game Deck size and quota tabs, with locked-in cards counting first. London District Encounter Game Decks are 12 each, with 3 Friendly, 3 Hostile, 3 Favorable, 3 Unfavorable, max 3 Act II+ and max 1 Act III, as printed. Street Encounter Game Deck is 36, 9 per Category. Other types follow the §41.2 table exactly.
   d. Box the rest. Cards not drawn are out of this game and cannot be fetched by in-game effects (searches use the Game Deck only).
   Store in the save: { seed, modules: [{id, v}], gameDecks } (decks remain arrays of ids).

2. EMPTY-DECK BEHAVIOUR
   Keep the v1.1 fallback: current location, then District or Region, then Street deck plus a warning. Never return a hardcoded card. Reshuffle a Game Deck's own discard when it runs out, as in the rulebook.

3. SAVE FORMAT v2 AND MIGRATION
   Write new games to key londonhorror.save.v2 with version: 2 (and display version "London Horror v1.4").
   On boot, if only londonhorror.save.v1 is present (display versions 1, 1.1, 1.2, or 1.3), migrate it to v2: preserve seed, full game state, and log (still capped at 200). For a migrated in-progress game that has no gameDecks field, reconstruct gameDecks from the decks already in that save; do not redeal and do not reshuffle mid-game.
   After a successful migration, Continue must restore the same day, hours, location, purse, XP, evidence, clocks, and encounter as before.
   Wrap every setItem in try/catch, with a visible error if the write fails, as in v1.1.
   Setup should still default to Core Only. Do not add a module browser beyond a simple, empty-ready modules[] hook unless the data already exists. Do not ship new content packs in this pass.
   The narrator, if present, still receives a read-only snapshot and returns prose only (Appendix D.7).

4. VERSION
   Browser tab, Title screen footer, and save display version are exactly "London Horror v1.4".

Done when:
- A new game stores seed, modules (possibly empty), and gameDecks, and each London District Game Deck has exactly 12 cards in the 3/3/3/3 category quota with the Act caps from §41.2.
- Adding a hypothetical extra card to a Pool (even if no module is shipped) would not change Game Deck sizes; the deal-in still fills to the locked sizes.
- An empty Game Deck reshuffles its discard or falls back to the Street deck with a warning, never to st1.
- An old v1.x save Continues after migration with the same in-progress state.
- A new v1.4 save writes to londonhorror.save.v2.
- The tab, Title footer, and save read "London Horror v1.4".
- Continue after F5 still restores the exact mid-encounter state on a new v1.4 game.
```

---

## 6. Playtest checklist (after each version)

Use this as a short table pass, solo, with the Scotland Yard Inspector unless the version changed that board. Confirm the version label on the Title screen **before** playing. Do not start a New investigation on a save you still need until the confirm dialog has been checked.

### Every version (regression)

- [ ] Tab, Title footer, and save all read the exact label **London Horror v1.x** for the build under test.
- [ ] Load feels immediate (about a second, no hang).
- [ ] Continue after a reload restores day, hours, location, shillings, XP, evidence, clocks, and a mid-encounter card; the roll cannot be rerolled by reloading.
- [ ] New investigation asks for confirm when a save exists; Cancel keeps the old save.
- [ ] Seeded run behaviour still feels stable (same Continue draws).
- [ ] Writing and mood are intact; no voice-brief leaks in the Journal.

### After v1.1

- [ ] British Museum, Thames Foreshore, and London Stone each produce a card that belongs to that Site or its District, with any Elsewheres handled honestly.
- [ ] Before a roll, stakes for Full / Complicated / Failure are visible.
- [ ] After a roll, outcome prose and an exact effect list appear, and both are in “What the city keeps.”
- [ ] Market: starting at a known purse, a 1-shilling listed buy deducts 1 shilling (repeat the Ship’s Brandy repro). Opening Market does not silently take an Hour.
- [ ] Solo dawn Hours show 7 / 7 remaining, and a 2-hour trip deducts 2.
- [ ] Night or lodging prose matches the clocks and any Health or Sanity change.
- [ ] The test card leads with the result word, not a giant raw die.
- [ ] Help states that the Dread Die is low-is-good.
- [ ] A Clock that would move to 6 or more (including 5+2 at Terror 10+) resolves Calamity and is then set to 3.
- [ ] A Hostile-category Encounter on a Tense Site in a Tense Area shows +2 Peril from Site and Mood (they stack).

### After v1.2

- [ ] A running VP panel is visible, with category breakdown, after at least one scored event.
- [ ] Evidence and Charts show a region or district of origin.
- [ ] Act-End majority scoring is visible after Night 3.
- [ ] Character creation lists **21** professions; Inspector stats, purse, XP, and abilities match §31; Aristocrat matches §31.
- [ ] Night Owl never applies in daylight.
- [ ] Sidebar abbreviations are labelled; Terror is a 0–15 track; Hours are “left / max.”
- [ ] A greyed action states why; Travel from the Hospital explains how to reach Mayfair.
- [ ] Night resolves from one summary card (one Continue).
- [ ] Investigate and other modals have Close; Close does not spend Hours.
- [ ] Trait names do not collide with Boon / Bane tags; clicking a trait title selects it.
- [ ] Body text is readable against the dark panel (no purple-on-black, no faint gold-on-black as the only cue).
- [ ] Underdog’s Grace grants +2s and +1 XP only once, at Dawn step 7 on Day 4 and on Day 7, never twice.
- [ ] If The Veil Holds is declared at Dusk on Day 3, 6 or 9, that Act’s majority scoring (and Journal, Obsessed Companion rolls) still appear before final scoring; the Night and Intensify do not run.

### After v1.3

- [ ] London is an illustrated map with districts, routes, a pin, and state markers — not a card grid.
- [ ] Tapping a Site opens a short Atlas description, not an empty click.
- [ ] Investigator and encounter portraits are present, near-monochrome, one muted accent, tintype/locket look.
- [ ] No bright colours; Friendly / Hostile / Favorable / Unfavorable accents match the Art Direction table in this addendum.
- [ ] All 21 professions show a cameo; the confirm screen matches the rest of the game.
- [ ] Reloading still places the pin on the correct Site.

### After v1.4

- [ ] A new game’s decks have the locked Game Deck sizes (12 cards per London District, 3 of each Encounter Category).
- [ ] Continue still works on a **migrated** older save (a v1.3 game should reopen as the same day and the same encounter).
- [ ] A brand-new v1.4 game saves as v2 and Continues correctly after reload.
- [ ] No hardcoded `st1` (or other fixed card) appears if a deck runs out.

### Still optional, if time allows

- [ ] Reach a Confront and confirm the Horror WIL check runs first, each time.
- [ ] If Paranoia or the Act II Terror-5 Institution effect was in doubt, play quietly for three Nights, then into Act II, and check both.

---

## Sources

- Playtest build: https://glade-sail-rose-ocean.grok.me
- Team notes: `notes/rob.md`, `notes/dylan.md`, `notes/anna.md`, `notes/rose.md`, `notes/wren.md`, `notes/kai.md`
- Draft team report: `London_Horror_v1_Team_Report.md`
- Mechanics checklist: `anna/rulebook_mechanics_checklist.md`
- Rulebook: `London_Horror_Board_Game_Rules.md` (v1.0), especially §11–13, §16–18, §21, §26–27, §30–31, §34, §41, Appendix C, Appendix D
- Art direction: chosen in discussion after the v1 playtest, and recorded in the Art Direction section of this addendum

Screenshots from the sessions live beside this file, in `rob/`, `dylan/`, `anna/`, `rose/`, and `wren/`.

*End of Addendum A.*
