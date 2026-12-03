# London Horror v1.319 — VP toast stack stays in view (1 Must)

**Goal:** Pin the VP toast stack to the visible top of the sidebar, give the 390 px dock its own band so it covers no tiles or action buttons, and keep Noted tappable under reduced motion. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.319` on every booklet page. Tab, Title and footer each show `London Horror v1.319` exactly once. Only the stamps change in the booklet.

---

## MUST 1 — VP toast stack, three fixes

Do not change the look, the fade timing (about 5 s after it appears, plus about 1 s per extra cause line), the hover or focus pause, one stack at a time, the true minus, cause wording, order, or log lines. Only the VP stack moves; other toasts stay where they are.

**Desktop.** Pin the stack to the visible top of the right-hand sidebar column so it stays in view when that column is scrolled down (an open encounter often scrolls it). It may sit over sidebar content, but never over the Victory total. Never place it over the Victory total or the board.

**390 px.** The docked bottom strip gets its own bottom band, above the Debug button when it is shown, so it overlays no tile title and no action button (Market, Contracts, Rest). Reserve space for the band: the strip never layers over content. The page grows or scrolls down to fit, with no horizontal scroll. The reserved space is only there while the stack shows, so the layout goes back once it is dismissed or faded.

**Reduced motion.** The stack appears at once, does not fade, and stays until Noted. Noted stays tappable the whole time the stack is showing; the timer must not disable it. Toggling reduced motion mid-session must not bring back an already-dismissed or faded stack.

**Done when:**
- [ ] On a `?seat=` link, force a Full on A Strange Phenomenon (Evidence setter for 1 of each kind, **Set site** and **Re-arm site** to draw the card, **Next roll** to force Full). Any VP change is enough for the toast checks. If A Strange Phenomenon is not on the board, use another test that changes VP. On desktop, scroll the sidebar down, as an open encounter does: the stack stays pinned to the visible top of the sidebar, never over the Victory total or the board, and never leaves the screen with the scroll.
- [ ] At 390 px, after a VP change, the docked strip sits in its own band above the Debug button when that button is shown. No tile title and no action button show through or under it, including the Market body line and the Contracts title. The board does not gain a horizontal scroll. Noted is tappable. Any VP change is enough for the toast checks. If A Strange Phenomenon is not on the board, use another test that changes VP.
- [ ] Under reduced motion (use the browser's reduced-motion emulation, which switches without a reload; do not reload during this check), the stack appears at once, does not fade, and stays until Noted. After the usual hold time, Noted is still tappable. Dismiss a stack, or let one fade with reduced motion off, then turn reduced motion on mid-session: the dismissed or faded stack does not come back. Any VP change is enough for the toast checks. If A Strange Phenomenon is not on the board, use another test that changes VP.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links, setups batched.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.319`. Tab, Title and footer each show `London Horror v1.319` once. The A Strange Phenomenon booklet line is unchanged.
2. [Pike] After **Set Standing/Infamy** and **End voyage now**, a true minus (−) is in the Infamy label, the right-hand figure, and any VP toast that shows a loss.
3. [Pike] At 390 px, with Harley Street's strip open, a tap on The Carlton Club's title only folds the strip, opens nothing and selects nothing. With no strip open, a title tap still selects the site.
4. [Nix] Using **Next roll** on A Strange Phenomenon, **Set site** at its pressure site (Ember found it at London Bridge Terminus on Day 1): a Fail keeps the Arcane (Victory 7 bag: Casebooks +5, Shillings +1, Still standing +1, deeds 0, Arcane 1 stays); Complicated on the 9-point bag (Casebooks +5, Shillings +1, Survivor +3, deeds 0, full Health) ends at `VP 9 → 6`; Full on that same bag ends at `VP 9 → 8`. Any VP change is enough for the toast checks. If A Strange Phenomenon is not on the board, use another test that changes VP.
5. [Nix] **Next roll** forces only the next test the player rolls, applies once, then clears. A reload also clears it. The odds shown do not change while it is armed.
6. [Nix] The plain URL has no Debug panel. Continue on the plain URL loads Slot 1, the seed named `Seed Nix`.
