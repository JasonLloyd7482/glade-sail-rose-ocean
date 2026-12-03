# London Horror v1.1i — Fix Pass

Set the title screen heading, footer and browser tab to **London Horror v1.1i**. This is the last bug-fix pass before v1.2. Add the Save Slots screen and fix the remaining bugs. Keep everything that works now exactly as it is. Do not change the pacing.

## Must fix
1. **Save Slots.** From the Title, open a Save Slots screen with 3 player slots. Each used slot shows the investigator's name, the day, the Act, the version and when it was last played. The player can VIEW a slot's details, CONTINUE from it, start NEW into an empty slot, OVERWRITE a used slot after a warning, and DELETE a slot after a confirm. A deleted slot stays gone after a reload and never reappears in another slot or on another seat. A finished game — a win, a loss, or Leave the table — frees its slot, with no stale Continue. Continue never restores into a screen you can't leave: if a save returns to the pre-dawn Confirm screen, "Begin the first dawn" must work. The first click on Continue works. Tester seats are separate from the 3 player slots and stay hidden: if a link names a seat, such as ?seat=ember, open straight to that seat's own private save (create it if empty), so testers playing at the same time never touch each other's games or the player slots. Seat saves never appear in the player's Save Slots screen, seat names never show on screen, and a seat save behaves like any other save (Continue, Erase, a finished game frees it). Support up to 10 seats. Saves from an older version still retire with a clear note, cleared with one click. Every slot has its own Erase right on the Title, so a broken or stuck save can always be cleared there; a save made before the first dawn either resumes on a working "Begin the first dawn" or can be erased from the Title. The stuck pre-dawn save left on the live Title by v1.1h must be clearable on first load of v1.1i.
2. **The game ends at Terror 15.** The moment a line takes Terror to 15, go straight to the loss screen. Do not play further omens, clocks, a Final Stand, a successor, or Act-end cards.
3. **One Breach per site per night.** A site can Breach at most once in a night. Each Breach line prints once in the log, not twice. The Breach chooser shows each site's state again.
4. **Pressures and Antagonists cards every night, in order.** Show the Pressures card and the Antagonists card every night, in that fixed order, and before any Breach cards. "The city is quiet" shows exactly when a night has no Terror change — never on a night that changed Terror, and never missing from a night that didn't.
5. **Nothing spends on open, and every remaining cost is honest.** Opening a window still spends nothing; the cost is paid only when you confirm. The Whispering Gallery and the Train must not take their hours when the window opens — only when you confirm. Sanctus's hour must appear in the log. The Vicar discount must say why on the button, for example "Cleanse (1 Reagent, Vicar, 3 hours)". Answer Riot opens a window you can back out of, spends nothing until you confirm, and never opens the Strange Phenomenon window. Thread Tugs logs its hours once, and the wording matches the hours actually spent (it is 2 hours, not "the hour"). The Market button must not say "1 hour to open" if opening is free; show the hour where it is actually paid (when you buy). A greyed Great Cleansing at a Sacred site still shows the Sacred discount.
6. **Slip away follows current Stealth.** The "Slip away (Stealth 4+, once per day)" button appears only when this investigator's current Stealth is 4 or more. It may be used once per Day, and it never appears on a Manifestation.

## Rules to keep (confirmed against the rulebook)
- **Ritual costs stay in Reagents.** Buttons still read "Cleanse (2 Reagents, 3 hours)", "Great Cleansing (3 Reagents + 1 Arcane, 3 hours)" and "Ward (1 Reagent, 1 hour)". At a Sacred Site, rituals cost 1 Reagent less (minimum 1) unless the site is Corrupted, and the button says so, e.g. "Cleanse (1 Reagent, Sacred, 3 hours)". Help still says: "Buy Reagents at a Market for 2s. While the Area is Hopeful, Market Reagents cost 1s. A site that prints a cheaper stall (for example West India Docks at 1s) keeps that printed price."
- **The night roll stays a d20.** On 1–2, Terror +1. On 3, Terror +1 and you may glimpse a Dream Vision. On 4, a site where someone is sleeping worsens one step. On 5–20, a quiet night. After three nights in a row with no Terror rise from this roll, the next one rolls two d20s and keeps the lower. If a World Imperative stage was completed today, the roll is skipped. There is no late-game modifier.
- Don't change Reagent prices, Arcane sources or the night roll odds.
- **Encounters must be resolved.** Escape and outside clicks close chooser windows only. They never close an Encounter or Confrontation card; those must be resolved. With Stealth 4+, once per Day, you may decline a landing Encounter (not a Manifestation). Show "Slip away (Stealth 4+, once per day)" only when the investigator's current Stealth is 4 or more. Help: "Encounters must be faced. A skilled sneak (Stealth 4+) can slip away from one a day, but never from a Manifestation."

## Should fix
- Successor deeds must not go negative (seen at −3, −6 and −9).
- Choosing Scotland Yard Inspector must not then let you pick any other calling.
- Two quirks picked at once must not silently disable "Spend start XP". Either keep the button available, or say why it can't be used.
- Each calling should offer its own pasts, not the same two for everyone. The calling cards should show their skills.
- After you take up the coat, do not leave an empty Night/Continue card.
- "Terror has reached 5" must appear when Terror first reaches 5, not at 6.
- Mudlarking must not grey out as "already used" when it has not been used.
- Strain is −2 to your score if this test uses the same Primary or the same Skill as your immediately previous test this Day. It does not apply to a reroll of the same test, to rounds of the same Confrontation, or to a first test at a new site unless that test really does repeat the previous test's Primary or Skill. Never show Strain as a +2 on a test that shouldn't have it.
- At 0 hours, Pass the day must still warn when you would sleep exposed.
- Dawn cards should print the current Terror, not only the side panel.
- When a ward is spent and Terror still rises, give a clear cause line for the rise. "The ward is spent" alone is not enough.
- Don't print stock lines such as "the hour is spent" when no hour was spent.
- Travel shows its cost on every destination.

## Do not regress
- Every Terror change still gets its own line, with its cause, in order. The side panel still stays in sync card by card. "The last nights lean in" and its +1 stay gone. "Terror holds at the night's limit" is never followed by a rise. Never say "A quiet night" on a night that has a Breach.
- Costs that already show on their buttons and in the log stay visible. Opening a window still spends nothing (Market, Thread, crisis windows, Cleanse, Ritual and the rest that already work). Great Cleansing still reads and charges 3 Reagents + 1 Arcane. Stall prices still match Help. Hire still works. The Sacred discount still shows on Cleanse and Ward.
- Night 9 still plays in full before the win screen.
- Greyed-out buttons still keep their names and say why, including Doom, Expose, Rest, Personal thread, Contracts, Shared confidence and Ash Circle ("once per Act, done"). Rest still does not grey out while hours remain.
- Escape and outside clicks still never close an Encounter or Confrontation, and never drop you to the Title. Every pick-a-site or pick-an-option window still has a Close button. Escape on a Breach pick still returns you to the Breach card.
- Anna's d20 night table and Paranoia (2d20, keep the lower) stay. Don't change the die or the odds.
- Spread should mostly stay in and around London. Breach choosers still offer 2–4 sites and wait for a pick.
- The win line "London endures. You have won." and the loss headline "Terror reached 15. London is lost." each print once.
- The successor flow still includes the Past step, the Name step and the board carry-over.
- Saves from an older version still retire with a clear note.
- Fog Hunts still has its own Answer button, even when two crises are live.
- The writing and mood stay as they are.

## Done when
- Six seats can play at once through their own seat links, with no one seeing or overwriting another's game, and a normal visit shows only the 3 player slots, with no seat names. A deleted or finished slot stays gone after a reload. Continue never lands on a screen you can't leave, and the first click works.
- The moment Terror reaches 15, the loss screen appears, with no further night cards.
- A forced two-Breach night comes out clean: two different sites, two cards, two choosers, one Terror line each, each log line printed once, each site's state visible on the chooser, and no site Breaching twice in the same night.
- Pressures and Antagonists cards appear every night, in order, before any Breach cards. "The city is quiet" appears only on nights with no Terror change.
- The Whispering Gallery and the Train spend nothing on open. Sanctus's hour is logged. The Vicar discount is labelled. Answer Riot has a window you can leave, and never opens the wrong crisis. Thread Tugs logs 2 hours once, in those words. The Market button does not say opening costs an hour.
- Slip away appears only at current Stealth 4+, once per Day, and never on a Manifestation.
- Careful play still reaches Day 9.
