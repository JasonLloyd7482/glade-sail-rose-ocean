# London Horror v1.214 — Dread on the Screen (Final v1.2 Slice)

**Goal:** Make rising Terror felt on the table itself — darkening edges, cooling parchment and ink, subtly guttering gaslamps, and a darker narrator voice — while keeping every district label and button 100% readable and tappable.

## MUST 1 — Visual Dread Across Three Terror Bands (Dylan's Visual Direction)
Apply gradual lighting and tone grading over the existing parchment map, dark oak tabletop, and gaslamps based on current **Terror** (click-through, no rapid flicker or strobing; steady dimmed lamps if reduced-motion is enabled):
1. **Low Terror (0–3):** Board as it looks today — warm weathered parchment, steady gaslamps, normal ink.
2. **Mid Terror (4–7):** A soft charcoal vignette closes in around the outer oak edges and map border; parchment cools slightly from warm bone toward damp ash; street gaslamps take on a slow, gentle waver.
3. **High Terror (8+):** Vignette deepens so the table feels lit by one dying lamp; parchment and ink cool into stark, bloodless slate-sepia; gaslamps dim and breathe unevenly as if guttering in a draft; the HUD Terror box picks up a somber dried-blood accent (never bright neon red).
4. **Readability guardrail:** Keep the vignette on the outer perimeter so site labels, lamps, and action buttons stay 100% legible and clickable even at Terror 12+.
5. **Tester Debug (`?seat=` only):** Add quick **Set Terror** controls (e.g., `0`, `4`, `8`, `12` or numeric setter) to the hidden `?seat=` Debug panel so testers can inspect all three bands right away. Keep Debug hidden on normal URLs.

## MUST 2 — Narrator Voice Darkens with Terror (+ Blighted Label Tidy)
1. **Three narrator tone bands (no rule changes):** As Terror moves from `0–3` → `4–7` → `8+`, shift the narrator's atmospheric framing lines (Morning Chronicle mood line, Dusk transition, and street/site flavor framing) from dry Victorian observation → clipped, uneasy urgency → stark, quiet dread as if London is closing in.
2. **Blighted upfront naming tidy:** On a **Blighted** site, name `Blighted: +1 Peril` clearly in both the upfront odds line and `Show the roll` (matching `Tense: +1 Peril`; math stays unchanged).

## MUST 3 — Instructions Booklet & Version (`v1.214`)
1. Add one brief sentence on **Page 6 (The Morning Chronicle & Terror)** noting that as Terror climbs past 4 and 8, the table darkens, the gaslamps gutter, and the city's tone turns stark.
2. Stamp `London Horror v1.214` once on tab, Title heading, and footer, and `Edition v1.214` in Instructions.

## Done-When Checks (Pass/Fail)
1. Title, tab, footer show `London Horror v1.214` once; Instructions shows `Edition v1.214`; normal URL has no Debug.
2. Using `?seat=` Debug **Set Terror** at `0`, `5`, and `10` visibly shifts the board across all three bands (warm normal → soft outer vignette + cooler parchment + gentle lamp waver → deep outer vignette + bloodless slate-sepia + guttering lamps + dried-blood Terror box accent), while every district remains legible and tappable.
3. At Terror `0` vs `5` vs `10`, Dawn/Dusk/street framing lines reflect the darker narrator voice.
4. On a Blighted site, `Blighted: +1 Peril` is named cleanly upfront and in `Show the roll`.

## Regression Checklist
1. All 6 Weather overlays and framed HUD Weather card stay intact and click-through (no duplicate weather name on Day line).
2. Tense counts once (`+1 Peril`); Thick Fog has only `−1 PER` (no `+1 Stealth`).
3. Warded Omen site stays protected; unwarded worsens.
4. Seamless Damask & Dark Worn Oak, `? Manual` (`Edition v1.214`), Night Telegram `+4` cap, Breach pause, Win screen VP/Veil Holds, and isolated save slots stay intact.
