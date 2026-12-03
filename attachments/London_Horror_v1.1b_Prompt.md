# London Horror v1.1b: Bugfix Pass ("The game tells the truth")

Version label: change the Title footer and browser tab to **London Horror v1.1b**.

This is a bugfix pass only. Add no new features or content. Keep everything that works now.

## Must fix
1. **Saves are always safe.**
   - Before New investigation erases an existing save, always ask "Erase your current investigation?" with Cancel as the default. This must never be skipped.
   - If a save exists, Continue must appear on the Title the first time the page loads, not only after a reload.
2. **Every named site has its own encounters from Day 1.** The British Museum and London Stone currently fall back to the street deck on every draw. Give every named location its own encounter cards from the first visit. Use the street deck only as a rare fallback when a site's cards truly run out. Investigating the same site twice should not redraw the same card until that site's cards have cycled.
3. **The narration always matches the option the player picked.** Right now the outcome text often comes from the other option (for example in Something Smiling in the Mud, The Clerk Who Adds a Column, The Gallery Repeats You, A Kindness with a Hook, and Refuse in writing). Every outcome's text must belong to the chosen option and result.
4. **Every number change is shown with its reason and logged in "What the city keeps."** This covers purse, XP, deeds, Standing, Health and Sanity at dawn and at night, the Pass the day lamp +1s, and Corrupted nights (show the exact Sanity loss). If a number moves, the player sees why at that moment and can find it in the log later. Also show Standing somewhere on the character sheet.
5. **Confront tells the truth.** Show the real stakes for Full, Complicated and Fail, with no "nothing changes" placeholder. The result text and the log must agree. If Confront is greyed out, say why.
6. **Stakes are complete.** Any loss that can happen on a result (for example −1 Standing on a failure) must be listed in that result's stakes before the roll.

## Should fix (small)
- On the result card, group Peril sources under "Against you", separate from the player's bonuses.
- Make the main Market action the visually primary button, not "Buy a reagent". When the Market is unavailable at a Tense site, say why.
- The Journal should keep recording encounters and nights after Day 1.
- When a companion leaves, show a short notice with the reason.
- Keep the clock values consistent between the night log and the dawn panel.
- Make Tense-site Peril apply at the Bank like everywhere else.
- Don't offer an XP skill the character's past already grants.
- A successor investigator starts at their listed starting location.

## Do not regress
- Fast loading. Continue mid-encounter returns the same card and hours, with no reroll.
- Honest Market prices and the "1 hour to open the stall" label. Hours left and travel costs stay accurate.
- The clock rule: at 6+ the Calamity triggers, then "The clock is set to 3. Extra pips are lost."
- Tense Site and Tense Mood stack.
- The result word is the largest text. Help explains that a low Dread Die is good.
- Writing and mood stay intact. Character creation keeps 6 steps and all 21 callings.
- Dawn, day and night run through Day 9 with no softlock, including madness and the successor.

## Done when
- Starting a new game with a save present always asks first, and Continue shows on the first load.
- The British Museum and London Stone show their own cards on Day 1.
- In 10 encounters, picking the second option shows that option's text every time.
- Every change to purse, XP, Standing, Health or Sanity has a visible reason and a log line.
- Confront shows real stakes, or the reason it's unavailable.
