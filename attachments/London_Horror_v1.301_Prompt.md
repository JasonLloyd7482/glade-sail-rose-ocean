# London Horror v1.301 — Zero-Dump-Stat Rebalance, Random Scenario & Telegram Clarity

**Goal:** Ensure every stat and skill pulls real weight (giving STR, LOR, Firearms, Deception, and Forensics clear jobs while capping runaway CHA stacking), add a Random Scenario picker for *A Heart in London* and/or *A Doom Abroad*, and make Antagonist site changes crystal clear in the Night Telegram.

## MUST 1 — Zero-Dump-Stat Rebalance (No New Tracks or Dice)
1. **Second Approaches on World Imperatives & Antagonists** (keep existing Approach and add the second option):
   - **H1 I (Wrong Tides):** add `STR + Survival & Tracking` (*wade out at low tide*)
   - **H2 IV (Above the Fog):** add `LOR + Ancient Languages`
   - **H3 II (Two Doors):** add `STR + Survival & Tracking` (*force the old door*)
   - **G1 II (Triangulation):** add `LOR + Ancient Languages` (*old star tables*)
   - **G2 II (Lost Logs):** add `STR + Survival & Tracking` (*dig out of the ice*)
   - **G3 I (Bones):** add `PER + Investigation`
   - **Antagonists:** Drowned Prophet add `STR + Intimidation`; Grey Gentleman add `CHA + Etiquette`; Hierophant Vell add `CHA + Deception`; Erebus Revenant add `STR + Firearms`; Pale Doctor add `STR + Intimidation`; Seraphina Gale add `PER + Investigation`.
2. **Hazards & Cleanse:** Expedition Hazards allow `PER + Survival & Tracking`, `INT + Navigation`, or **`STR + Survival & Tracking`**. **Cleanse** allows **`WIL` or `LOR` + Occult Rituals** (Great Cleansing stays WIL-only).
3. **Caps & Proficiencies:**
   - **CHA bonuses don't stack:** use only the single highest flat CHA bonus on a test; note this in `Show the roll` when multiple apply. Max **1 reroll per test** from any source.
   - **Firearms 4+:** may substitute for Intimidation on Hostile Encounter tests. **Deception 4+:** once/Day, substitute for Etiquette or Streetwise on a CHA test. **Forensics 4+:** once/Day, when failing a test against a Human, gain 1 Forensic clue. **Mastery unlocks at Skill 6** (instead of 7).

## MUST 2 — Random Scenario Picker (`A Heart in London` / `A Doom Abroad`)
1. On New Game setup, add a **Random** option for *A Heart in London*, *A Doom Abroad*, or both. When rolled, avoid repeating the last played scenario when alternatives exist.
2. Reveal the rolled scenario cleanly on Dawn 1 (and in `THE WORLD`) with a 1-line setup note so players can plan immediately, with zero hidden penalty.
3. In the hidden `?seat=` Debug panel only (never on normal URLs), show the active scenario and pre-fill numeric stat inputs with live values.

## MUST 3 — Night Telegram Antagonist Clarity & Instructions (`v1.301`)
1. When an Antagonist worsens a site at night, name **which site** under `ANTAGONISTS` and `SITE CHANGES` (e.g., *"The Drowned Prophet blights The Thames Foreshore."*), so a player who Warded that site against Tonight's Omen clearly sees the Ward worked and the Antagonist struck separately.
2. Update Instructions booklet for Random Scenario, non-stacking CHA bonuses, Mastery at Skill 6, and `Edition v1.301`. Stamp `London Horror v1.301` once on tab, Title heading, and footer.

## Done-When Checks (Pass/Fail)
1. Title, tab, footer show `London Horror v1.301` once; Instructions shows `Edition v1.301`; normal URL has no Debug.
2. New Game offers Random for Heart, Doom Abroad, or both; starting with Random reveals the picked scenario cleanly on Dawn 1 and in `THE WORLD`.
3. Checked World Imperative / Antagonist shows both Approaches (e.g., Drowned Prophet offers WIL+Occult Rituals or STR+Intimidation); Cleanse accepts WIL or LOR; Mastery threshold reads Skill 6.
4. Multiple CHA bonuses apply only the highest bonus (verified in `Show the roll`).
5. When an Antagonist worsens a site in the Night Telegram, the site's name and cause appear clearly under `ANTAGONISTS` / `SITE CHANGES`.

## Regression Checklist
1. All 3 Terror visual bands (0–3, 4–7, 8+) + darkening narrator voice stay intact and clickable.
2. All 6 Weather overlays, framed HUD Weather card, Tense counting once, and Thick Fog single rule (`−1 PER`) stay intact.
3. Warded Omen protection, `? Manual` (`Edition v1.301`), seamless Damask & Dark Worn Oak, Night Telegram `+4` cap, Breach pause, Win VP/Veil Holds, and isolated save slots stay intact.
