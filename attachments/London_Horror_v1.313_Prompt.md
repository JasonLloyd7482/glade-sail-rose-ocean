# London Horror v1.313 — Fix-only: Crowded note anchors, braved-dark preview (2 Musts)

**Goal:** Fix two v1.312 misses: each Crowded note must open from its own tile, and the braved-dark payout must not appear before the roll. Do not change game math or any page text this prompt does not name. Keep everything that passed in v1.312 as it is. Fix each item, run its one quick check, and stop.

Booklet wording is unchanged except the stamps. Stamp `Edition v1.313` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.313` exactly once.

---

## MUST 1 — Notes anchor to their own tile (desktop, three columns)

Today notes open at a fixed x (about 415 or 817 px at 1920 wide), often far left over **Harley Street**, whichever tile you click. The **West India Docks** moon note opens down by **Bethlem Royal Hospital**, in another district. Top-row notes do not open below their tile. The **Limehouse Opium Den** note opens above and covers **West India Docks**' mood and `CROWDED` lines. **Bethlem Royal Hospital**'s note runs about 25 px past the bottom of the board frame.

Each note is positioned from its own clicked tile. A top-row tile's note opens directly below it; any other tile's note opens directly above it. The note shifts sideways only as far as needed to stay inside the board frame. A note never covers another tile's name or its `CROWDED` line. If opening above would, it opens below instead. Never use a single fixed spot for all notes. Do not fix this by clipping the note or hiding overflow on the board.

On a phone, an open note moves with its tile when the page scrolls, or closes on scroll; it never drifts over another tile. Keep the v1.312 click/tap, resize, and 390 px passes.

**Done when:**
- [ ] With 2 Hours left (After Dark), click the **West India Docks** moon: the note touches the Docks tile, not Bethlem or any other district.
- [ ] Click `CROWDED` on **Bethlem Royal Hospital**: the note stays inside the bottom of the board frame.
- [ ] Scroll to the top and click `CROWDED` on **The Rookery**: the note touches the Rookery tile, below it, and **Harley Street** is uncovered.
- [ ] Click `CROWDED` on **The London Hospital**: the note touches its own tile, opening above it and shifting left only as far as needed to stay inside the frame.
- [ ] Click `CROWDED` on **Limehouse Opium Den**: West India Docks' name and `CROWDED` line stay uncovered.
- [ ] Notes still open on click or tap only, not hover. Resize the window: an open note closes. At 390 px, an open note moves with its tile when the page scrolls, or closes on scroll, and never drifts over another tile. A tap outside still closes it without selecting the site underneath.

---

## MUST 2 — The braved-dark line is never in the preview

Today, alone at **West India Docks** with 2 Hours left, Investigate, then **Search for the hidden place**, opens the choice card. Before the roll, both options (**Follow the trail** and **Ask a local to trust you**) already have a `Full:` line that reads `West India Docks yields. +1 Chart Evidence. You braved the dark, and it gave something up.`

Before the roll, no text on the action card or its option list (whatever it is labelled) mentions braving the dark or a +1 Evidence payout. Each `Full:` line should end at the normal result, `West India Docks yields.`, whether or not the bonus is still available today. The braved-dark text, toast and log appear only after a Full Success that actually pays. The toast `+1 Evidence: you braved the dark` must sit above the result modal, or appear after the modal closes, so **Noted** is always reachable.

Fix only the preview text. The bonus still pays exactly as in v1.312. Do not change the rule, the toast wording, or the log line. The log still reads `+1` then the site's real Evidence kind, then `Evidence. You braved the dark, and it gave something up.` Never print brackets.

**Done when:**
- [ ] Alone at West India Docks with 2 Hours left, Investigate, then Search for the hidden place. Before the roll, nothing on the card or options mentions braving the dark or a +1 Evidence payout. Both `Full:` lines end at `West India Docks yields.` On a `?seat=` link, use **Reset daily bonus** and reopen the card: both `Full:` lines still end at `West India Docks yields.`
- [ ] After a Full Success that pays, the result, the toast and the log appear exactly as in v1.311 / v1.312, with the real kind name and no brackets. **Noted** is reachable and still closes the toast.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug on `?seat=` links, with setups batched.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.313`. Tab, Title, and footer each show `London Horror v1.313` once. Booklet wording is otherwise unchanged.
2. [Pike] At 390 px, an open Crowded note stays inside the board frame, and a tap outside it closes the note and does not select the site underneath. An open note moves with its tile when the page scrolls, or closes on scroll; it never drifts over another tile.
3. [Pike] Notes open on click or tap only, never on hover. An open note closes on window resize.
4. [Pike] At 390 px, the end-screen ledger, This Run and rank wrap without clipping.
5. [Nix] By day, using **Set site** so every populous site is Normal or Tense, there are exactly 15 `CROWDED` marks. With 2 Hours left, the five moon sites have dropped `CROWDED`.
6. [Nix] **End voyage now** is a Veil Holds win with the order Deeds, then the veil line, then a gold rule, then the total and rank.
7. [Nix] The **Re-arm site** / **Reset daily bonus** path still works: earn the bonus, re-arm, a second Full Success the same Day pays none, reload still pays none, then Reset daily bonus and it pays. The plain URL has no Debug panel.
8. [Nix] Encounter Close still only hides the dialog: Travel is blocked with `Finish the encounter first.`; Return to encounter reopens the same card; roll, Close, reopen, and the die is unchanged; a pending card survives a reload.
9. [Nix] Saves stay separate across slots and `?seat=` links. Continue loads a plain save made on v1.312.
