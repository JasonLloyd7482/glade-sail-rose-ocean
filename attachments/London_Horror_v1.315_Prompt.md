# London Horror v1.315 — Hold your mind, VP and clock messages, strip polish (3 Musts)

**Goal:** Give the Thames Foreshore landing a fair choice; explain every VP loss, and every finished doom-clock stage, in Rob's words; and polish the Crowded strip so only its own district box grows. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.315` on every booklet page. Tab, Title and footer each show `London Horror v1.315` exactly once. Only the stamps change in the booklet, unless a page already describes the Hold your mind card.

---

## MUST 1 — Hold your mind (Thames Foreshore landing)

Change only the encounter drawn on landing at Thames Foreshore, titled Hold your mind, whose Fail today costs 2 Health and 2 Sanity. If more than one card matches, change none and say so in your reply. Do not change any other card, even one that shares the title.

Isolation still applies. Two options appear before any roll, and both show their odds line (B has no test).

**A — Hold your mind.** Keep the card's current Primary and Skill. The test is Standard (cut the card's printed Peril by 3; don't set the margin directly, since it still comes from each character's Score). Tense's +1 Peril stays.

- Full: no loss, +1 XP, and +1 Reagent (*the mud gives something up*).
- Complicated: −1 Sanity.
- Fail: lose 2 total, split between Health and Sanity as the player chooses.

The card never costs more than 2 total, plus Isolation's +1 Sanity if Isolated.

**B — Look away and wade on.** No test. It ends the encounter and gives no reward. B costs exactly 1 Sanity, Isolated or not.

After the first meeting this run, any later draw raises the margin by 1 and shows *You know that voice now.* The first meeting is remembered in the save and survives a reload.

Respect the No-Repeat rule: a named encounter does not repeat until that site's pool is exhausted.

Player-facing lines, word for word:

> Hold your mind. The tide says your name in your own voice.

> Look away and wade on. It costs you a little, and nothing more.

The first quote is option A's text, and the second is option B's.

**Done when:**
- [ ] Using Debug, land on the Thames Foreshore: A and B show before any roll. A shows its odds line. B is no test and lists the 1 Sanity cost.
- [ ] By day, alone, with a character whose odds on this card were 0/17/83 in v1.314, A now shows 25/17/58. Full costs nothing and grants +1 XP and +1 Reagent. Complicated costs −1 Sanity. Fail splits a loss of 2 between Health and Sanity, and never takes more than 2, plus Isolation's +1 Sanity if Isolated.
- [ ] B ends the card for exactly 1 Sanity, Isolated or not, and no reward. Use Debug **Re-arm site** to draw it again: a second meeting this run has margin 5 and shows *You know that voice now.* The card does not repeat until the pool is exhausted.

---

## MUST 2 — Every VP loss and every finished-stage clock says why

Every change to Victory Points shows one toast per cause, then a net line. The same lines go to the log.

| Cause | Toast |
|---|---|
| Deed | `+[N] VP: [deed name]` |
| Seal | `+1 VP: a Seal on [thread name]` |
| Set broken | `−[N] VP: your Casebook set is no longer complete` |
| Anything else | `−[N] VP: [cause in plain words]` |
| Net (always last) | `VP [old] → [new]` |

Do not hard-code an unconfirmed shillings line.

**Casebook warning**, shown only when a spend would break a complete set. The player can still confirm or back out:

> Spending this breaks your complete Casebook set (−5 VP).

**Log when a set breaks** (name the spent kind if it was not Arcane):

> You spent the last Arcane, and the Casebook fell open. A complete set is worth more than any single answer: −5.

Rename the end-screen ledger line that now reads like `Infamy −1`:

> Infamy costs −[N] VP

**Stage finishes only**, including a Complicated result — not Calamity or self-completing Spark resets. Toast, log, and Dawn Chronicle:

> [Thread name] clock [N]/6 → 0/6: you finished its [stage name]

Log and Dawn Chronicle (use the live thread name):

> Even a stage half-won still counts. The [thread name]'s clock falls back to nothing, and for one night London holds its breath.

Breathing Room is not confirmed live. Show the toast `Breathing Room: no Night Roll tonight`, and the second half of that log line, only if the game already skips the Night Roll after a finished stage. Otherwise omit the Breathing Room toast and end the log at *falls back to nothing.* Do not add or remove a Night Roll skip in this build. In your reply, say which branch you took.

**Done when:**
- [ ] A spend that would break a complete Casebook set shows the warning first. After it: one toast per cause, then the net line `VP [old] → [new]`, and the Casebook-break log line. Debug may be used to stage the spend.
- [ ] Use **Set Standing/Infamy** to give Infamy, then **End voyage now**: the ledger shows `Infamy costs −[N] VP`, still above *The veil holds*.
- [ ] In play (no Debug control exists for this), when a doom clock's stage is finished, even with a Complicated result, the toast, log and Dawn Chronicle line show the clock going back to 0. Testers may mark this NR if no stage finishes in their run.

---

## MUST 3 — Strip polish and Set Standing / Infamy

- Dim the strip fill toward sepia, a step or two darker than the end-screen ledger cream.
- Strip type is at tile-subline size.
- The ☾ in the strip is the same copper as the tile mark.
- Only the opened district box (the framed group of tiles such as Docks & Limehouse) grows; the other district boxes in that row keep their own height. Tiles line up at the top of their row, so a neighbour keeps its own height. Uneven bottoms are fine. Nothing overlaps. Never use absolute positioning, negative margins or overlap to do it.
- The lit tapped word gets a slim copper underline or highlight, not a box, and never touches the title line at 390 px.
- Only a direct tap on `CROWDED` or the moon opens a strip. A tap on another tile's title only folds an open strip. With no strip open, tapping a title selects the site as before.

Hidden `?seat=` Debug only: add **Set Standing/Infamy** for the current district. It never touches plain-URL saves, never writes a Debug flag, and never appears or works on the plain URL.

**Done when:**
- [ ] The open strip is a step or two darker than the ledger cream, type matches the tile subline, and a moon strip's ☾ matches the tile mark. Only the opened district box grows; other boxes in the row keep their height; tiles line up at the top; nothing overlaps.
- [ ] The tapped word has a slim copper underline or highlight, not a box, and at 390 px it does not touch the title line. A tap on another tile's title folds the strip and does not open a new one. With no strip open, a title tap still selects the site.
- [ ] On a `?seat=` link, **Set Standing/Infamy** sets the current district. The plain URL has no Debug, and Continue loads the plain save unchanged.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list covers no buttons. Every page shows `Edition v1.315`. Tab, Title and footer each show `London Horror v1.315` once.
2. [Pike] Open the Limehouse strip: West India Docks' name and `CROWDED` line stay fully visible, and the strip stays inside the frame. One tap on Bethlem's `CROWDED` switches strips, and tapping `CROWDED` never selects the site.
3. [Pike] At 390 px, the end-screen ledger, This Run and rank wrap without clipping, and *The veil holds* is last before the gold rule.
4. [Nix] By day, using **Set site**, there are exactly 15 `CROWDED` marks. With 2 Hours left, 10 marks remain and the moon still shows on the five emptied sites. Moon strips still open the moon note.
5. [Nix] On the Search card, both `Full:` lines end at `West India Docks yields.` A paying Full Success shows the toast `+1 Evidence: you braved the dark` above the result modal, and the exact log with the real kind, no brackets.
6. [Nix] Discovery and encounter Close still only hide the card: Travel is blocked with `Finish the encounter first.`; Return reopens the same card; a pending card survives a reload; Hours and Evidence are paid once.
7. [Nix] **Re-arm site** / **Reset daily bonus** still work. The plain URL has no Debug panel.
8. [Nix] Solo win with the VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil.
9. [Nix] Saves stay separate across slots and `?seat=` links. Continue loads the v1.314 plain seed `Seed Nix`.
10. [Nix] Lodging at West India Docks after dark is unchanged.
