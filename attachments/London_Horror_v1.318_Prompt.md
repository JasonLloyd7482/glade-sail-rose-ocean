# London Horror v1.318 — A Strange Phenomenon outcomes, VP toast placement, Next roll (3 Musts)

**Goal:** Spend the Arcane on A Strange Phenomenon only on a success, move the VP toast off the board, and add a seat-only Next roll forcer. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.318` on every booklet page. Tab, Title and footer each show `London Horror v1.318` exactly once.

---

## MUST 1 — A Strange Phenomenon outcomes

Change only A Strange Phenomenon. If more than one card matches, change none and say so. The card text stays `A full success and 1 Arcane evidence will do.`

Before the roll, the card shows this odds line ([odds] filled in):

> Odds: [odds]. Full: +3 VP, a Seal, and a look at what comes next. Complicated: +2 VP and −1 Health, no Seal. Either one answers it. Fail: −2 Health, and it stays.

Under it, only if this is the last Arcane and the set is complete:

> This stakes your last Arcane: a Full or Complicated result breaks your complete Casebook set (−5 VP).

Otherwise:

> This stakes 1 Arcane, spent only on a Full or Complicated result.

Only when this is the last Arcane and the set is complete, the confirm step before the roll shows:

> A Full or Complicated result spends your last Arcane and breaks your complete Casebook set (−5 VP). A Fail keeps both, but costs 2 Health.

Back Out still cancels with no roll and no spend. On a Fail, never spend the Arcane, not even for a moment: no Casebook toast, no VP toast, no −5 then +5. Hours stay spent after the roll. No +1 Terror. If −2 Health crosses a Survivor band, toast that and net the sidebar. Complicated answers the Pressure (Standing 0→1); Fail leaves it to retry. Complicated gives no Seal and no look at what comes next.

Complicated result:

> Complicated: it gives way, but not cleanly. Answered, but no Seal. −1 Health. 1 Arcane spent.

Toasts, in order: `−5 VP: your Casebook set is no longer complete` / `+2 VP: A Strange Phenomenon is answered.` / `Standing in [area] 0 → 1` / `VP 9 → 6`.

Journal:

> A Strange Phenomenon: answered, not cleanly. −1 Arcane, −1 Health, +2 VP, +1 Standing. No Seal.

Fail result:

> Fail: it keeps its teeth. −2 Health. Your Arcane stays in the bag.

Add this booklet line (on the booklet page that explains Evidence and Casebooks, as one added line; do not add a page):

> On A Strange Phenomenon, the Arcane is spent only on a Full or Complicated result. A Fail keeps the Arcane and your Casebook set.

**Done when:**
- [ ] On a `?seat=` link, use the Evidence setter for 1 of each kind; **Set site** and **Re-arm site** to draw A Strange Phenomenon; **Next roll** to force each result. Build bags with the Evidence setter and Set stats (Shillings, Health) and a companion as needed, not **Set score**. Start at full Health so a Health loss crosses no Survivor band. Before the roll, the odds line, the last-Arcane stake line, and the warning match the quoted lines above, word for word. Back Out rolls nothing, spends nothing, and keeps Next roll armed.
- [ ] On the Victory 7 bag (Casebooks +5, Shillings +1, Still standing +1, deeds 0, Arcane 1): a Fail leaves Victory 7, Arcane 1, Casebooks +5, deeds 0; Health drops by 2; the Pressure stays; no Casebook toast. The result reads `Fail: it keeps its teeth. −2 Health. Your Arcane stays in the bag.`
- [ ] On the 9-point bag (Casebooks +5, Shillings +1, Survivor +3, deeds 0, full Health with a companion): the Complicated result, toasts in that order, and journal match the quoted lines above, word for word. Sidebar: deeds 2, Casebooks gone, no Seal, Standing 0→1, Pressure gone, −1 Health.
- [ ] On that same bag, Full toasts `−5 VP: your Casebook set is no longer complete`, `+3 VP: A Strange Phenomenon is answered.`, and `+1 VP: a Seal on [thread name]`, then `VP 9 → 8`.

---

## MUST 2 — VP toast off the board

The VP toast stack no longer covers the board until Noted. Cause wording, order and log lines are unchanged. Only the VP stack moves. Other toasts, such as `+1 Evidence: you braved the dark`, stay where they are. The stack never blocks taps on the board.

**Placement.** On desktop, the stack sits at the top of the right-hand sidebar column, over the sidebar but never over the Victory total. At 390 px it docks as a slim strip along the bottom edge, above the Debug button when it is shown, and never covers the tapped tile or an open encounter's buttons.

**Timing.** It auto-fades about 5 s after it appears, plus about 1 s per extra cause line. Hover or keyboard focus pauses the fade. The fade is a slow opacity change with no slide or flash.

**Reduced motion.** The stack shows instantly and stays until Noted, with no fade.

**One stack at a time.** A new VP change replaces any stack still showing. The log keeps every line. All cause lines from one change stay in one stack.

**Look**, if it fits: parchment-on-charcoal like the strip, a thin copper hairline, body-size cause lines, a heavier net line `VP [old] → [new]` under a faint copper rule, and Noted in quiet small caps at the bottom right.

Use a true minus (−) in both the Infamy label and the right-hand figure, and in any VP toast that shows a loss.

**Done when:**
- [ ] Force a Full on A Strange Phenomenon. The stack appears at the top of the sidebar. Wait 10 s: it has faded, and the log still has every line. Repeat while hovering it: it stays.
- [ ] At 390 px, the docked stack covers no tile title or encounter button, and Noted is tappable. Under reduced motion (turn on Reduce motion in the Mac's Accessibility settings, or use the browser's reduced-motion emulation) the stack shows instantly, stays until Noted, and has no fade.
- [ ] After **Set Standing/Infamy** and **End voyage now**, a true minus (−) is in the Infamy label, the right-hand figure, and any VP toast that shows a loss.

---

## MUST 3 — Debug Next roll

Hidden `?seat=` Debug only, never on the plain URL: add **Next roll**, which forces the next test to Full, Complicated or Fail, applies once, then clears. It never touches plain-URL saves, never writes a Debug flag, and never appears on the plain URL. It forces only the next test the player rolls, not the Night Roll or an event. The odds shown don't change. The panel shows what is armed. A reload clears it.

**Done when:**
- [ ] On a `?seat=` link, **Next roll** can force Full, then Complicated, then Fail on A Strange Phenomenon, using **Re-arm site** between rolls. Each forced result applies once, and the roll after it is a normal roll. The plain URL has no Debug, and Continue loads the plain save unchanged.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.318`. Tab, Title and footer each show `London Horror v1.318` once. The new booklet line is present.
2. [Pike] At 390 px, the Hold your mind card (A and B, including B's no-test line) wraps and is never clipped.
3. [Pike] At 390 px, the end-screen ledger, This Run and rank wrap without clipping, and *The veil holds* is last before the gold rule.
4. [Nix] On Hold your mind, a Full Success on A still shows *the mud gives something up*. B still costs exactly 1 Sanity, Isolated or not, and the journal reads `Hold your mind — Looked away. −1 Sanity.` Isolated Complicated still reads `−2 Sanity (card −1, −1 more for being alone)`.
5. [Nix] Evidence setter: set exactly 1 of each kind. Casebooks +5, no VP toast, Hours and Day unchanged.
6. [Nix] By day, using **Set site**, there are exactly 15 `CROWDED` marks. With 2 Hours left, 10 remain and the moon still shows.
7. [Nix] Discovery and encounter Close still only hide the card; Travel is blocked with `Finish the encounter first.`; Return reopens the same card; a pending card survives a reload.
8. [Nix] VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil. The plain URL has no Debug. Continue loads Slot 1, the v1.317 plain seed `Seed Nix`. Lodging at West India Docks after dark is unchanged.
