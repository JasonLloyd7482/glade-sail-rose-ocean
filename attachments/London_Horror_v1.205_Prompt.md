# London Horror v1.205 — Win Screen VP and Veil Holds Scoring Fix

Set the title screen heading, footer and browser tab to **London Horror v1.205**, printed once. This is a tiny fix-only pass for the one miss from v1.204: computing and displaying the final VP total and breakdown (including **Veil Holds**) on the win screen. Make the fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix
1. **Win screen VP total and breakdown (including Veil Holds).** On winning after Night 9 (`THE NINTH NIGHT / LONDON ENDURES. YOU HAVE WON.`), compute and display the investigator's real final Victory Points and full itemized breakdown matching the Day-board VP ledger — never `0` unless every category is genuinely 0:
   - Include **Survivor** VP (for surviving Night 9), **Veil Holds** VP (awarded on a win based on final Terror / keeping the Veil intact, even when London sites are corrupted), **Shillings** VP, **Deeds / Completed Cases / Cleanses** VP, and any other ledger categories shown on the Day board.
   - Show the itemized VP breakdown clearly on the win screen alongside the investigator's name, final VP total, and matching rank/epilogue line.
   - Done when: Using Debug (`?seat=test`), jump to Day 9 with Terror 3 (or 7), hold some shillings, trigger Night 9, and click **Read & Rise** to reach the win screen — the win screen displays a non-zero final VP total with an itemized breakdown that includes **Survivor**, **Veil Holds**, and **Shillings/Deeds**, matching the Day-board VP rules (not `0`).

If quick: when the +4 per-night Terror cap triggers on the Night Telegram, say how much extra Terror was blocked (e.g. `The night's Terror was capped at +4 (2 extra blocked).`); when a Breach choice targets an already-corrupted site (`+1 Terror, no spread`), print its own line in the Night Telegram.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.205`.
2. **The Morning Chronicle** Dawn paper (escalating headlines, live crises + Answers, Underdog's Grace on Days 4 and 7, Tonight's Omen + Ward cancellation) still works.
3. Day-board HUD (live VP ledger, Terror gauge with 8 and 12 notches, **Pass the day** plain-English odds) still works.
4. Front-loaded Nights 1–5 pacing, no Act II/III Terror floor, and the +4 per-night Terror cap still work.
5. Night Telegram one-page dispatch, Breach pause, reload safety, and finished game freeing its save slot still work.
6. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
