# London Horror v1.321 — Top-fade ease, and a hint for where to get Arcane (2 Musts)

**Goal:** At 390 px, when the VP bar fades on its own at the top of the page, close its height as it fades so the page eases up instead of jumping. While the player has 0 Arcane and A Strange Phenomenon is on the map, show one line that says where a sure Arcane is. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.321` on every booklet page. Tab, Title and footer each show `London Horror v1.321` exactly once. Only the stamps change in the booklet.

---

## MUST 1 — At the top of the page, the fading bar closes its height as it fades

Only at 390 px, and only when the page is at scroll position 0.

When the VP bar fades on its own, shrink the bar's height, padding and margins along with the fade, over the same time as the fade. The content below rises with it. Do not hold the bar's full height through the fade and then remove it in one step.

At scroll position 0, pressing Noted closes the bar the same easing way, unless reduced motion is on.

When the fade has finished, the bar is gone, there is no leftover gap, and the page has not jumped.

Keep what already works:
- From mid-page and from the very bottom, when the bar is dismissed or fades, the content the player was reading stays in the same place on screen. From mid-page and from the very bottom, do not shrink the height during the fade; the scroll adjustment alone keeps the content in place.
- The bar stays in the normal page flow at the top of the page and scrolls away with the page. It is not fixed, sticky or absolutely positioned.
- Desktop is unchanged.
- Under reduced motion, the bar does not fade, and it may close at once, whether by Noted or on its own.

**Done when:**
- [ ] At 390 px, at the top of the page, trigger a VP change and let the bar fade on its own. While it fades, the bar gets shorter and the board below rises with it. When the bar is gone, there is no leftover gap and no jump at the end.
- [ ] At 390 px, at the top of the page, trigger a VP change and press Noted before it fades. The bar closes the same easing way: it gets shorter, the board below rises with it, and there is no jump at the end. Under reduced motion this snap is fine.
- [ ] At 390 px, from mid-page and from the very bottom, press Noted. The content that was on screen just before stays in the same place on screen after.
- [ ] At 390 px under reduced motion (browser emulation, no reload): the bar appears at once, does not fade, and stays until Noted. It may close at once, whether by Noted or on its own.

---

## MUST 2 — While Arcane is 0, say where a sure Arcane is

While the player has 0 Arcane and A Strange Phenomenon is on the map, add this one line on the Case panel, directly under the Case panel's A Strange Phenomenon line that ends `A full success and 1 Arcane evidence will do.`:

> Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.

Show that line only then. Do not add it to the Chronicle, the greyed Answer button, the Strange Phenomenon card itself, or the booklet. When the player has 1 or more Arcane, or A Strange Phenomenon is not on the map, the line is not shown.

Do not change the card subtitle `A full success and 1 Arcane evidence will do.`, the odds, the rewards, or how the Reading Room works.

At 390 px the new line wraps and is never clipped.

**Done when:**
- [ ] On a `?seat=` link, use the Evidence setter to set Arcane to 0, and have A Strange Phenomenon on the map. A Strange Phenomenon is a map pressure; Ember found it at London Bridge Terminus on Day 1 of a new game. Open the Case panel. Directly under the Case panel's A Strange Phenomenon line that ends `A full success and 1 Arcane evidence will do.`, the new line reads exactly: `Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.`
- [ ] Set Arcane to 1 or more. The new line is gone. The Case panel's A Strange Phenomenon line that ends `A full success and 1 Arcane evidence will do.` is unchanged.
- [ ] With Arcane 0, after A Strange Phenomenon has left the map (answered or expired), the new line is not on the Case panel. If that is too slow to reach, mark it NR.
- [ ] At 390 px, with Arcane 0 and A Strange Phenomenon on the map, the new line wraps inside the Case panel and is fully readable.

---

## Regressions (must still pass)

Pike: screen and booklet. Dylan: phone bar and desktop toast. Nix: saves.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.321`. Tab, Title and footer each show `London Horror v1.321` once. The A Strange Phenomenon booklet line is unchanged: `On A Strange Phenomenon, the Arcane is spent only on a Full or Complicated result. A Fail keeps the Arcane and your Casebook set.`
2. [Pike] After **Set Standing/Infamy** and **End voyage now**, a true minus (−) is in the Infamy label, the right-hand figure, and any VP toast that shows a loss.
3. [Dylan] At 390 px, the VP bar is still a top bar in the normal page flow, directly under the game's top edge, with no bottom strip. Scroll down about one screen and back: the bar scrolls away and comes back with the page, and no tile title slides under it.
4. [Dylan] On desktop, scroll the sidebar down: the stack stays pinned to the visible top of the sidebar, never over the Victory total or the board.
5. [Nix] The plain URL has no Debug panel. Continue on the plain URL loads Slot 1, the seed named `Seed Nix`, with its content unchanged.
