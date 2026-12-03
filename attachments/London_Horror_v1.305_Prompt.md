# London Horror v1.305 — Fix Pass (small)

**Goal:** Fix the two v1.304 misses and make starting Gifts readable. Change nothing else.

## MUST 1 — No repeat Named Encounters, even at small sites
A Named Encounter is drawn at most **once per run**, at every site, including The London Hospital.
- Track drawn Encounter titles per run (stored with the save, so reload and Continue don't reset it).
- When a site's own pool has no undrawn Named Encounter left, fall back to: (1) an undrawn encounter from that site's District deck, then (2) a short quiet result: *"Nothing new stirs here today."* (still costs the action's hours; no reward, no penalty). Never rerun a drawn title.
- A new run (new game) clears the list.

**Done when:**
- [ ] At The London Hospital, Investigate → Follow the case 6 times on D1–D2. No title appears twice. After the site pool runs dry, a District encounter or the quiet line appears.
- [ ] Save, reload, Continue, and investigate again. Titles drawn before the reload still don't come back.

## MUST 2 — Walk button names every extra cost
The travel button must list **every** reason a walk costs extra, in the button label itself.
- Format: `TRAVEL · 4H · +1 HR RAIN · DELICATE` (each modifier shown once, in the order applied).
- If only one modifier applies, show only that one. If none apply, no tags.

**Done when:**
- [ ] Society Darling with *Delicate Constitution*, Day 1, Driving Rain, at Harley Street → tap The British Museum. Button reads `TRAVEL · 4H · +1 HR RAIN · DELICATE`. The hours charged still equal 4, and the log still shows each modifier once.
- [ ] Same walk in clear weather shows `DELICATE` only. A character without the Bane in rain shows `+1 HR RAIN` only.

## MUST 3 — Spell out Gifts and token letters for players
Players can't read `Gift: 1 F` or `1 C (Chart)`.
- On every Past card, replace `Gift: …` with `Starts with: …` in plain words, for example `Starts with: 1 Forensic Evidence`, `Starts with: 1 Chart Evidence`, `Starts with: 3 shillings`, `Starts with: Smelling Salts`.
- Add a small hover/tap note on the word **Evidence**: *"Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 5 Victory Points at the end."*
- Anywhere else the player sees the bare letters T / F / A / C, `s`, or `R` (inventory, rewards, costs, log), show the full word, or the letter with a tooltip giving the full word.
- Update the matching **Instructions** page with the same Evidence sentence, and change every Instructions edition stamp to `Edition v1.305`. Version stamp (tab, title, footer): `London Horror v1.305`.

**Done when:**
- [ ] Scotland Yard Inspector Pasts read `Starts with: 1 Forensic Evidence` (Detective Branch Clerk) and `Starts with: 1 Chart Evidence` (Thames Police Sergeant). No Past card shows a bare `Gift: 1 F`.
- [ ] Hovering or tapping "Evidence" shows the note above.
- [ ] Instructions shows the Evidence line and `Edition v1.305` on every page.

## Regressions (must still pass)
1. All 7 Core callings keep their portraits, 4 Pasts / 5 Boons / 5 Banes, Band badges and lock glyphs.
2. Band II mismatch hint and 2+2 cap; each Trait logs once.
3. Inspector Quick Study: Investigation 3 → 4 trains for exactly 4 XP.
4. Portrait modal Close sits in the nameplate footer; Escape closes it.
5. The Lamplighter's Call fires once per dusk and doesn't block play.
6. This Run stamp shows correct values on both Victory and Defeat.
7. Thick Fog −1 PER, Weather card, Breach pause and Night Telegram reload are safe.
8. Save slots and ?seat= saves are separate; Debug never shows on the normal URL.
