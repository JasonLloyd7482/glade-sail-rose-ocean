# London Horror v1.320 — Phone VP stack moves to the top of the page (1 Must)

**Goal:** At 390 px, move the VP toast stack off the bottom and make it a bar in the normal page flow at the top, so it pushes the page down instead of lying on top of content. Do not change game math or any page text this prompt does not name, except as this Must says.

Stamp `Edition v1.320` on every booklet page. Tab, Title and footer each show `London Horror v1.320` exactly once. Only the stamps change in the booklet.

---

## MUST 1 — 390 px VP stack is a top bar in the page flow

Desktop is unchanged. The desktop stack stays pinned to the visible top of the right-hand sidebar, never over the Victory total or the board.

Do not change the look, the fade timing (about 5 s after it appears, plus about 1 s per extra cause line), the hover or focus pause, one stack at a time, reduced motion, the true minus, cause wording, order, or log lines. Only the 390 px VP stack moves. Other toasts stay where they are. The Debug button stays where it is at the bottom.

**390 px.** The VP stack is no longer docked at the bottom, and it is not a fixed or sticky overlay. It is inserted into the normal page flow at the top of the page, directly under the game's top edge, and it scrolls away with the page like the content around it. Neither the bar nor any container that holds it (including the game's top edge or header) is fixed, sticky or absolutely positioned at 390 px. It pushes the page down instead of lying on top of it, so nothing can sit under it. When it is dismissed or fades, the bar is removed and the page closes back up, with no leftover gap and no jump in the player's place on the page. When the bar is added or removed while the player is scrolled down, adjust the scroll by exactly the bar's height, so the content they were reading stays in the same place on screen. At scroll position 0 no adjustment is needed. Its look stays the same: charcoal panel, copper hairline, cause lines, heavier net line under a faint copper rule, quiet small-caps Noted at the bottom right.

While the bar shows, these are never covered by it, at any scroll position including the very bottom of the page:
- every board tile title
- every action and its body line: Travel, Rest, Market (including a two-line Market body), Train, Ritual, Contracts, Personal Thread
- the last "What the city keeps" log line and the log panel's bottom edge

Noted sits on the bar. When the player has scrolled down, the bar may be off-screen above. That is expected, because the bar scrolls with the page.

**Done when:**
- [ ] At 390 px, trigger any VP change. The bar is at the top of the page, directly under the game's top edge, and the page has moved down under it. There is no bottom strip.
- [ ] At 390 px, with the bar showing, scroll down about one screen, then scroll back to the top. The bar has scrolled away and come back with the page, and no tile title or action line has slid under it near the top.
- [ ] Still at 390 px, with the bar showing, scroll to the very bottom: the last "What the city keeps" log line and the log panel's bottom edge are fully visible, with nothing covering them. Scroll through the actions: Ritual, the Contracts title, and a two-line Market body (if that site has one) are fully readable. No horizontal scroll.
- [ ] From mid-page and from the very bottom, press Noted, or let the bar fade: the bar is gone, no gap remains, and the player's place on the page has not jumped. The content that was on screen just before stays in the same place on screen after.
- [ ] At 390 px under reduced motion (browser emulation, no reload): the top bar appears at once, does not fade, and stays until Noted. After the usual hold time, Noted still works by pointer and by keyboard.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix or Dylan: desktop toast and reduced motion.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.320`. Tab, Title and footer each show `London Horror v1.320` once. The A Strange Phenomenon booklet line is unchanged.
2. [Pike] After **Set Standing/Infamy** and **End voyage now**, a true minus (−) is in the Infamy label, the right-hand figure, and any VP toast that shows a loss.
3. [Dylan] On desktop, scroll the sidebar down: the stack stays pinned to the visible top of the sidebar, never over the Victory total or the board, and never leaves the screen with the scroll.
4. [Dylan] Under reduced motion on desktop (browser emulation, no reload): the stack appears at once, does not fade, and stays until Noted. After the usual hold time, Noted is still tappable. Turning reduced motion on mid-session does not bring back a dismissed or faded stack.
5. [Nix] The plain URL has no Debug panel. Continue on the plain URL loads Slot 1, the seed named `Seed Nix`.
