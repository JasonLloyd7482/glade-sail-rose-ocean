# London Horror v1.203 — Tailored Encounter Results Fix

Set the title screen heading, footer and browser tab to **London Horror v1.203**, printed once. This is a tiny fix-only pass for the one miss from v1.202: removing generic fallback prose on Encounter results. Make the fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix
1. **Remove all generic Encounter fallback templates.** Every Encounter choice across every district must have its own specific written result line for **Full Success**, **Complicated Success**, **Failure**, and **After Dark** — never falling back to a generic template such as `"[Choice]. [Scene text]... and [Site] does not give it up."` or `"...and this time it is done."`. Specifically verify and author unique prose for all choices on:
   - West India Docks: `"Choir, Still Listed"` (including `"Compare the two manifests"` Failure)
   - Royal Observatory, Greenwich: `"A Time That Is Not This One"` (including `"Log it as error"` Failure)
   - Thames Foreshore: `"Both Shoes, and a Third"` (including `"Leave all three"` Failure)
   - Belgravia Salon: `"The Empty Chair"` (including `"Sit"` Full Success)
   - Audit every other Encounter card in every district deck so no choice can ever emit `does not give it up.` or `and this time it is done.` Keep the layout as story result first, mechanical gain/cost underneath.
   - Done when: Resolve Failures on `"Choir, Still Listed"` (`Compare the two manifests`), `"A Time That Is Not This One"` (`Log it as error`), and `"Both Shoes, and a Third"` (`Leave all three`), plus Full Success on `"The Empty Chair"` (`Sit`) — each shows its own choice-specific London Horror prose first, with zero generic fallback wording, followed by the cost/gain underneath.

If quick: also list negative modifiers (`Wounded`, `Fog`, `Strain`) under `"Against you"` on the **post-roll** breakdown card (matching pre-roll **Show the roll**); keep the `"Breaches"` heading printed once while the Night Telegram is paused on a Breach choice.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.203`.
2. District-specific Encounter decks still draw only from the current district.
3. Plain-English odds line and collapsible **Show the roll** still appear on every Encounter, Confrontation, and Doom test.
4. Night Telegram still shows one dispatch page per night, pauses on Breach choices before **Read & Rise**, and restores cleanly on reload.
5. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
6. All 3 player save slots, private `?seat=` saves, Safe lodging + Escape, and per-site actions still work.
