# London Horror v1.314 — Inline Crowded strip, Discovery Close, veil-line order (3 Musts)

**Goal:** Replace the floating Crowded note with an inline strip inside the tile; make the hidden-place Search card Close follow the pending-encounter rule; and put *The veil holds* last before the gold rule on the end screen. This is a UI change, not a rule change. Do not change game math or any page text this prompt does not name. Booklet wording is unchanged except the stamps. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

Stamp `Edition v1.314` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.314` exactly once.

---

## MUST 1 — An inline strip instead of a floating note

Tapping `CROWDED` or the moon unfolds a small strip inside that tile, under its subline. The tiles below ease down. Remove the old floating notes entirely, rather than hiding them.

Keep Rob's wording exactly:

> Crowded: people are about, so you are never Isolated here.

The moon note, word for word:

> Crowded by day: the crowd goes home after dark, and you can be Isolated here.

On the five moon sites, `CROWDED` and the moon both open the moon note, by day and After Dark. Every other Crowded site opens the Crowded note.

**Look.** Aged parchment, the same cream as the end-screen ledger card but a touch dimmer; a thin copper hairline border; a tiny notch on the top edge pointing at the tapped word; dark soot-ink body text at reading size, with no heading. Moon strips start with a small copper ☾. The tapped word stays lit while the strip is open. A gentle unfold downward; under reduced motion the strip simply appears and the tiles snap into place.

**Behaviour.**
- One strip open at a time. It folds on a second tap, a tap outside, or opening another strip. It does not fold on scroll (opening it changes the page height).
- With a strip open, one tap on another tile's `CROWDED` or moon folds the first strip and opens the new one in that same tap.
- Tapping `CROWDED`, the moon, or inside the strip toggles only the strip; it never selects or travels to the site.
- A tap outside folds it without selecting whatever was tapped.
- On desktop's three columns, opening a strip makes that row taller, so its row neighbours stretch too. This is expected. Never use absolute positioning or overlap to avoid it.
- The board grows to fit. Never give it a fixed height, clip it, or make it scroll inside.
- At 390 px the text wraps inside the tile and is never clipped, the tap targets are finger-sized, and opening a strip does not jump the page scroll (the tapped tile stays under the finger).

**Done when:**
- [ ] Open the Limehouse strip: West India Docks' name and `CROWDED` line stay fully visible, and the frame contains everything.
- [ ] By day, tap `CROWDED` on West India Docks: the moon note shows.
- [ ] With the Limehouse strip open, one tap on Bethlem's `CROWDED` opens Bethlem's strip, and Limehouse's folds.
- [ ] Open Bethlem's strip: it stays inside the frame.
- [ ] Scroll to the top and open the Rookery strip: The London Hospital's name is fully visible.
- [ ] Tapping `CROWDED` on The Bank of England does not select the Bank.
- [ ] With 2 Hours left, the Docks moon strip starts with ☾ and shows the moon note.
- [ ] At 390 px, open a strip and scroll: it stays open and never overlaps. Opening it does not jump the scroll. The text wraps inside the tile and is never clipped.
- [ ] Nothing pokes past the right edge of the frame.

---

## MUST 2 — Discovery Close behaves like an encounter

The **Search for the hidden place** choice card must follow the v1.310 pending-card rule. Close hides the card but never skips it. The drawn card stays pending: no Hours come back, and the card is not returned or redrawn. While it is pending, every other action (Travel, Investigate and the rest) shows `Finish the encounter first.` Return to encounter reopens the same card with the same die, and a pending card survives a reload. The 2 Hours are spent only once.

**Done when:**
- [ ] Open the Search card, Close it, try Travel (blocked with `Finish the encounter first.`), Return to encounter (same card), reload, Return (same card), then finish it. Hours dropped by 2 exactly once, and the result's Evidence was paid once.

---

## MUST 3 — End-screen order

Every other ledger line, including Infamy, comes before *The veil holds*, which is always last before the gold rule.

**Done when:**
- [ ] On a `?seat=` link, alone at West India Docks, fail rolls until the log says the loss becomes Infamy (Standing at the floor), then use Debug **End voyage now**: every other line, including Infamy, appears above *The veil holds*, which sits directly above the gold rule, total and rank.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug on `?seat=` links, with setups batched.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.314`. Tab, Title, and footer each show `London Horror v1.314` once. Booklet wording is otherwise unchanged.
2. [Pike] At 390 px, the end-screen ledger, This Run and rank wrap without clipping.
3. [Pike] On desktop, hover opens nothing.
4. [Nix] By day, using **Set site** so every populous site is Normal or Tense, there are exactly 15 `CROWDED` marks. With 2 Hours left, 10 marks remain and the moon still shows on the five emptied sites.
5. [Nix] On the Search card, both `Full:` lines end at `West India Docks yields.` A paying Full Success shows the toast `+1 Evidence: you braved the dark` above the result modal, and the log `+1` then the real kind, then `Evidence. You braved the dark, and it gave something up.` with no brackets.
6. [Nix] Encounter Close still only hides the dialog: Travel is blocked with `Finish the encounter first.`; Return to encounter reopens the same card; roll, Close, reopen, and the die is unchanged; a pending card survives a reload.
7. [Nix] The **Re-arm site** / **Reset daily bonus** path still works: earn the bonus, re-arm, a second Full Success the same Day pays none, reload still pays none, then Reset daily bonus and it pays. The plain URL has no Debug panel.
8. [Nix] Solo win with the VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil.
9. [Nix] Saves stay separate across slots and `?seat=` links. Continue loads a player save made on v1.313.
10. [Nix] Lodging at West India Docks after dark costs and works unchanged.
