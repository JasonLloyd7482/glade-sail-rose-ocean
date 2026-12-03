# London Horror v1.1h — Fix Pass

Set the title screen heading, footer and browser tab to **London Horror v1.1h**. This pass is bug fixes only. Keep everything that works now exactly as it is. Do not add features or change the pacing.

## Must fix
1. **Show the night cards every night, and keep the sequence clean.** Show the Pressures card and the Antagonists card every night, even when nothing happens ("The city is quiet"). One Breach gets one card, one chooser and one Terror line with its reason. Never repeat a Breach card or chooser, and never merge two Breaches onto one card. Every Terror rise or fall gets its own line, in order, with its cause. That includes a riot expiring, a companion leaving, an unanswered fog hunt, the Black Star, a Breach, and a site turning Infested or Corrupted. Never say "A quiet night" on a night that has a Breach. The side panel updates with each card, and never jumps ahead to the night's final Terror. Terror stops at 15 and the game ends there. Never show "Terror holds at the night's limit" and then raise Terror anyway. Night rolls use the printed tables with no late-game modifier. Remove "The last nights lean in" and its +1.
2. **Show every cost, and spend nothing on open.** Every hour, shilling, Reagent and Arcane spend appears on the button before you click and in the log after. Opening a window spends nothing; the cost is paid only when you confirm. Fix these silent or early spends: A Thread Tugs takes 2 hours as soon as it opens; opening a crisis answer takes 1 hour, with no refund on close and another charge on reopen; answering the riot or "Someone You Care About" takes 1 hour with no button cost or log line; Rare Opportunity takes 4s and 1 hour, and sometimes picks the item for you; the Strange Phenomenon answer's Arcane shows only in the log; Cleanse charges as soon as its window opens; opening the Market with no purchase still costs the hour. Cleanse and Great Cleansing take 3 hours, and Ward, Fog answers and Ritual take 1 hour; those hours must show on the buttons as well as in the log. Fix the wrong costs too. Great Cleansing always reads and charges "3 Reagents + 1 Arcane", and is not greyed out when you hold 4 Reagents. Reagent stall prices must match Help. Help should say: "Buy Reagents at a Market for 2s. While the Area is Hopeful, Market Reagents cost 1s. A site that prints a cheaper stall (for example West India Docks at 1s) keeps that printed price." The Sacred Site or Vicar discount shows on the button, for example "Ward (1 Reagent, Sacred)" or "Cleanse (1 Reagent, Sacred)".
3. **Night 9 always plays.** Passing Day 9 must play Night 9 in full — lodging, the night roll, the cards, any Breaches — before the win screen.
4. **Greyed-out buttons keep their name and say why.** This now covers Doom, Expose, Rest, Personal thread, Contracts and Shared confidence. Rest must not grey out while hours remain. For example: "Rest (needs 2 hours)". The Last Mercy and Ash Circle, once used, read "The Last Mercy (once per Act, done)" and "Ash Circle (once per Act, done)". Both are once per Act, not once per Day.
5. **Saves.** Show Continue whenever a save exists. Never restore into a screen you can't leave: if a save returns to the pre-dawn Confirm screen, "Begin the first dawn" must work, just as it does for a fresh character. Retire saves from older versions with a clear note.

## Rules to keep (confirmed against the rulebook)
- **Ritual costs stay in Reagents.**
  - Buttons: "Cleanse (2 Reagents, 3 hours)", "Great Cleansing (3 Reagents + 1 Arcane, 3 hours)", "Ward (1 Reagent, 1 hour)".
  - At a Sacred Site, rituals cost 1 Reagent less (minimum 1) unless the site is Corrupted. Show it on the button, e.g. "Cleanse (1 Reagent, Sacred, 3 hours)", "Ward (1 Reagent, Sacred, 1 hour)".
  - Greyed out: "Cleanse (needs 2 Reagents)", "Great Cleansing (needs 3 Reagents + 1 Arcane)".
  - Log: "Spent 3 Reagents and 1 Arcane on the Great Cleansing."
  - Help: "Cleanse costs 2 Reagents and 3 hours. It improves this site one step, and a full success gives +1 VP. If it fails, you lose 2 Sanity and the Reagents. Great Cleansing costs 3 Reagents, 1 Arcane and 3 hours. It turns a Corrupted or Infested site Sanctified for 3 VP and +1 Standing. If it fails, you lose 3 Sanity, gain 1 Taint and lose the Reagents. Ward costs 1 Reagent and 1 hour. Rituals at a Sacred site cost 1 Reagent less (never below 1) unless the site is Corrupted. Buy Reagents at a Market for 2s. While the Area is Hopeful, Market Reagents cost 1s. A site that prints a cheaper stall (for example West India Docks at 1s) keeps that printed price."
- **The night roll stays a d20.**
  - Dice text: "Night Roll: d20 → 14. A quiet night…"
  - With Paranoia: "Night Roll (Paranoia, 2d20 keep lower): 17 and 3 → 3. +1 Terror, Dream Vision."
  - Help: "Each night the city rolls a d20. On 1–2, Terror +1. On 3, Terror +1 and you may glimpse a Dream Vision. On 4, a site where someone is sleeping worsens one step. On 5–20, a quiet night. After three nights in a row with no Terror rise from this roll, the next one rolls two d20s and keeps the lower. If a World Imperative stage was completed today, the roll is skipped."
- Don't change Reagent prices, Arcane sources or the night roll odds.
- **Encounters must be resolved.** Escape and outside clicks close chooser windows only. They never close an Encounter or Confrontation card; those must be resolved. With Stealth 4+, once per Day, you may decline a landing Encounter (not a Manifestation). Show the button only when the player qualifies: "Slip away (Stealth 4+, once per day)". Help: "Encounters must be faced. A skilled sneak (Stealth 4+) can slip away from one a day, but never from a Manifestation."

## Should fix
- Hire: clicking a companion or an option does nothing. The click must hire them, or the button must say why it can't.
- A warded site must not still Breach with "A foe opened it". When a ward is used up, say so in a line; don't let it vanish silently.
- The Title header, the win line "London endures. You have won." and the loss headline "Terror reached 15. London is lost." each print once, not twice.
- Escape on a Breach pick must not leave an empty Night/Continue card. Close returns you to the Breach card.
- The Cleansing rite window needs a Close button. Closing it spends nothing.
- "Answer: banish the Fog-Wraith" must open the Fog-Wraith, not Black-Star Cultists (this happened at St Paul's). A Full Success banishes it, not a single hit.
- Fix the garbled night-roll line "this night is not quiet is not a safe one."
- In the successor flow, include the Name step. After you take up the coat, do not bring back the dead investigator's night card.
- Items and statuses:
  - The Canopic Jar ignores one Health loss once per Act, and the card or log must say that it did.
  - Smelling Salts prevent 1 Sanity loss, and must actually do so, with a line that says so.
  - Shared confidence must work, or the button must say why it can't.
  - A failed encounter window must not reopen and hide Pass the day.
  - Warn when you would sleep exposed, including at a Ruin such as London Stone.

## Do not regress
- Every pick-a-site or pick-an-option window still has a Close button. Escape and outside clicks close only that window, and never drop you to the Title.
- Fog Hunts still has its own Answer button, even when two crises are live. Only show "No crisis is waiting" when there truly isn't one.
- The greyed reasons that already work stay as they are: Ritual, Train, Hire, Doss-House and Acquire.
- Reagent costs already shown correctly stay as they are: Cleanse 2, Ward 1, Great Cleansing 3 Reagents + 1 Arcane, and the Sacred discount when it already appears.
- Anna's d20 night table and Reagent costs stay. Don't change the die or the odds.
- The successor Past step and the board carry-over stay.
- The win wording is "London endures. You have won." Print it once.
- Spread should mostly stay in and around London. Breach choosers still offer 2–4 sites and wait for a pick.
- Continue still works on every load. Erasing a save still asks for confirmation.
- The writing and mood stay as they are.

## Done when
- In a full game, every night shows its Pressures and Antagonists cards, even when quiet. Every Terror change appears on a card with its cause, in order. The side panel matches each card. Terror stops at 15.
- A forced two-Breach night comes out clean: two cards, two choosers, one Terror line each, the panel matches, and nothing is repeated or merged.
- Night rolls follow the printed table, with no "The last nights lean in" +1.
- Every spend is on the button and in the log, and opening a window spends nothing. Great Cleansing reads and charges 3 Reagents + 1 Arcane.
- Night 9 always plays in full before the win screen.
- Greyed Doom, Expose, Rest, Personal thread, Contracts and Shared confidence keep their names and say why. Last Mercy and Ash Circle say once per Act.
- Continue shows whenever a save exists. No save restores into a screen you can't leave. Older-version saves are retired with a clear note.
- Escape never closes an Encounter or Confrontation, and never drops you to the Title.
- Careful play still reaches Day 9.
