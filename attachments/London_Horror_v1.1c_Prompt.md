# London Horror v1.1c: Finish "The Game Tells the Truth"

Version label: change the Title footer, browser tab and in-game header to **London Horror v1.1c**.

This is a bugfix pass only. Add no new features or content. Keep everything that works now.

## Must fix
1. **Continue on every load.** When a save exists, Continue must be visible the moment the Title appears, on every load, reload and fresh tab, never late or missing.
2. **Sites rotate their cards.** Each site plays through all of its cards before any repeat. Give small sites (London Stone, Cross Bones, Bethlem, the City) enough cards that a 9-day game doesn't feel repetitive. Arriving at a site only fires that site's encounters (the Museum must not trigger a Bank encounter).
3. **Every Terror, deed and Infamy change shows a number and a reason.** Night cards show how much Terror rose. Deed changes, such as after the final stand "Speak a truth", say why and get a log line. Don't show "Hours left 0/7" before Day 1 starts. When clocks drop on their own ("moves on without you"), say why.
4. **Stakes list exactly what will happen.** A result's listed stakes must match what it really does: the exact Sanity amount, the +1 XP on Full Success, unlisted Terror or Infamy, and floor rules (for example, at the Standing floor a −1 Standing becomes +1 Infamy, so say so on the card).

## Should fix (small)
- Successor in solo play: no "Investigator 2 of 1", no "Before the first dawn" text at Day 6, and no lingering "exposed" note about the previous investigator. Say clearly what carries over (purse, deeds).
- Safe lodging doesn't offer Mend at full Health.
- "What the city keeps" can scroll back through the whole game. The Journal shows every day on the first resume, doesn't cut off long entries, and doesn't repeat the option text.
- Standing and Infamy log lines appear right after the result that caused them.
- Overnight companion departures appear on the night card. The notice shows once and isn't blocked by the Dawn popup.
- The side panel doesn't reveal the night's clocks or Terror before the night popup closes.
- At 0 hours, Travel says "No hours left. Pass the day."
- Market availability at Tense sites is consistent everywhere (West India Docks included).
- "Offer coin" on Complicated: show whether the payout is net of the cost.
- If Ward and Force really do differ on Complicated against spirits, say so on the chooser.

## Do not regress
Everything that passed in v1.1b: the erase confirm with Cancel as default, Continue resuming the same card and hours, site cards from Day 1, narration matching the chosen option, honest Confront stakes, logged purse/XP/lodging/lamp/Health/Sanity, Standing on the sheet, the "Against you" grouping, Market labels and prices, fast loading, the writing and mood, 6 creation steps and 21 callings, the clock reset at 6+, Site and Mood stacking, the successor's start location, and no softlock through Day 9.

## Done when
- Continue appears instantly on 5 reloads in a row with a save present.
- No site repeats a card before its cards have all been drawn.
- Every Terror, deed, Infamy and clock change shows a number, a reason and a log line.
- In 10 results, what happened matches the listed stakes exactly.
