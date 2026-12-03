# London Horror v1.310 — Crowded on the map tiles, setter end screen (3 Musts)

**Goal:** Put the Crowded mark on each map tile's subline, keep the detail-panel line, add a short Crowded note, make the VP-setter end screen still show the veil bonus, and add a Close button to the encounter dialog. Do not change game math or any page text this prompt does not name. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

---

## MUST 1 — Crowded mark on the map tiles

Today the copper small-caps Crowded mark shows only in the detail panel under the map after you pick a site. The map tiles themselves read only `Institution · normal` (type · state).

Put the same copper small-caps `CROWDED` on each map tile's subline when the mark applies, for example `Institution · normal · CROWDED`. Keep the existing panel line as well.

Hide the mark — on the tile and on the panel — while a site is Abandoned, Infested, or Corrupted.

Read the mark from the existing populous data. Never set it by site name.

**Count.** 15 of the 23 London sites are populous in that data and in the rulebook table. The v1.309 playtest board showed 14 marks because **The Bank of England** was Infested, which correctly hides the mark. Do not add a sixteenth mark, and do not mark **The Thames Foreshore**, **Royal Observatory, Greenwich**, **Cross Bones Graveyard**, or any of the 5 Hidden sites. After every populous site is Normal or Tense (not Abandoned, Infested, or Corrupted), 15 marks must show. Any populous site that still lacks the mark is a fail. Never change the populous data to reach 15. If the data gives a different count, leave it and say so.

**Note.** The word `CROWDED` on a tile or on the panel opens one hover / focus / tap note, in the same style as the booklet's Evidence notes, with this text:

> Crowded: people are about, so you are never Isolated here.

It stays fully visible, with no word cut off. It opens on hover, keyboard focus, and tap, and closes on a second tap, a tap elsewhere, or Escape.

**Page 4 (The London Map, Mood Lamps & Rituals).** The line "The card under the map names the mood, its effect, and the street" is no longer enough. Update it so a player is told the Crowded mark shows on the map tiles and on the card, then the card names the mood, its effect, and the street. Change nothing else on Page 4.

**Narrow width.** At 390 px, on a `?seat=` link only, the Debug button must not cover a tile subline (it currently covers The London Hospital).

Stamp `Edition v1.310` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.310` exactly once.

**Done when:**
- [ ] A populous site at Normal or Tense (The London Hospital) shows `CROWDED` on the tile subline and on the panel. Cross Bones Graveyard shows no mark. Using Debug's **Set site** control, set The London Hospital to Infested: both marks hide. Set it back to Normal or Tense with **Set site**, and the marks return. Do not add Debug tools.
- [ ] Using Debug's **Set site** so every populous site is Normal or Tense, count 15 Crowded marks. The three quiet visible sites and the 5 Hidden sites have none. Any populous site that lacks the mark is a fail. Never change the populous data to reach 15.
- [ ] Hover, focus, and tap `CROWDED` on a tile and on the panel: the note above appears in full and closes on a second tap, a tap elsewhere, or Escape.
- [ ] Page 4 says the mark shows on the map tiles and on the card. Every page shows `Edition v1.310`; tab, Title, and footer each show `London Horror v1.310` once.
- [ ] At 390 px on a `?seat=` link, Debug does not cover The London Hospital's tile subline, or any other tile subline. Every tile subline, including `… · CROWDED`, is fully readable at 390 px. It may wrap, but it is never clipped.

---

## MUST 2 — Veil line still shows after a VP-setter run

When the Debug VP / score setter is used, the end screen currently lists only `Deeds already counted` +N, so testers cannot see the veil bonus. The setter sets Deeds already counted, before the veil bonus. The veil line adds on top, exactly as in normal play, and the total and rank include it. Do not change the +5 / +3 pay.

**Done when:**
- [ ] On a `?seat=` link, a solo win: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil. The end screen shows Deeds already counted, then a separate veil line, then the total; the rank reads from the total.

---

## MUST 3 — Close on the encounter dialog

Add a Close button to the encounter dialog. Close only hides the dialog; it never skips the card. The drawn card stays pending: no Hours come back, and the card is not returned or redrawn. While a card is pending, Travel, Investigate, Rest and Pass are unavailable, and the site shows a Return to encounter button that reopens the same card. If the die was already rolled, reopening shows the same result to accept; never roll again. A pending card survives a reload. Do not change roll math or card text.

Blocked-action message:

> Finish the encounter first.

**Done when:**
- [ ] Open an encounter, Close, try Travel, and it is blocked with `Finish the encounter first.`
- [ ] Return to encounter reopens the same card.
- [ ] Roll, Close, reopen, and the die result is the same with no reroll.
- [ ] Reload while a card is pending, and it is still pending.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug on a `?seat=` link, with setups batched.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.310`.
2. [Pike] Pages 1 and 8 still name both wins. The body sentence on both pages is: "Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it." The VP Ledger row is *The veil holds: +5 solo, +3 with two or more*.
3. [Pike] Page 5 still has this Isolation block, word for word: "You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*."
4. [Pike] Every Evidence note (Pages 3 and 8) still opens on hover, focus, and tap, stays inside the card, and closes on a second tap, a tap elsewhere, or Escape.
5. [Pike] Page 4's Band gloss, Travel paragraph, and ritual sentence are unchanged.
6. [Nix] At Cross Bones Graveyard, alone, with 2 Hours left: the Search roll and the site-action roll both show `Against you: Isolated after dark, +1 Peril`. In Clear & Cold only (not After Dark): `Against you: Isolated in the cold, +1 Peril`. With a companion present: `Nothing is against you.` Batch these with Debug (remove or hire the companion, spend Hours, set Weather if the panel can).
7. [Nix] Using Debug's **Set site** control, Crowded stays hidden while a populous site is Infested (The London Hospital or The Bank of England). Isolation's +1 Peril math is unchanged.
8. [Nix] Victory and Defeat end screens use the same rank names; Defeat reads *Lost with the city*. Solo win: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil. The veil line from MUST 2 is visible on those runs.
9. [Nix] Saves stay separate across slots and `?seat=` links. No Debug panel on the plain URL.
