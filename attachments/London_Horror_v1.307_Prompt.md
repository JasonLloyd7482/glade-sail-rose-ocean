# London Horror v1.307 — Fix-only: Booklet clarity (3 Musts)

**Goal:** Fix three Instructions booklet misses from the v1.306 playtest. Do not change game rules, numbers, saves, or any page text this prompt does not name. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

---

## MUST 1 — Evidence hover note stays inside the booklet and opens on tap

The underlined **Evidence** word on Page 3 (both places it appears) opens a note that gets cut off at the booklet card's right edge, at desktop and phone width. On phone, tap does nothing; the note opens only on keyboard focus.

Make every Evidence note in the booklet (Pages 3 and 8, plus any other page that has one) sit fully inside the booklet card: flip it left, or wrap and narrow it, whichever keeps every word visible. Do not fix it by hiding or clipping overflow on the card. It opens on mouse hover, keyboard focus, **and tap/click**. A second tap, tapping elsewhere, or Escape closes it. Do not change the note's wording.

**Done when:**
- [ ] Desktop: open Instructions, go to Page 3, and hover each underlined Evidence word. The full note shows with no word cut off at any edge. Same on Page 8.
- [ ] Phone width (390 px): on Page 3, tap each Evidence word. The note opens fully inside the card; tapping outside closes it. A second tap on the word also closes it.

## MUST 2 — Number the six Trait clauses

On Page 3, under **Names on the sheet**, the six Trait clauses are present word for word but show as plain paragraphs. Show them as a visible numbered list, **1** to **6**, in the same order with the same wording. Each clause shows one numeral only, with no doubled numbers. Change nothing else on the page.

**Done when:**
- [ ] Page 3 shows the six clauses with visible numerals 1–6, wording unchanged (Clause 1 still ends "not to Start XP at creation."; Clause 6 still reads *Suppress the Compulsion can't suspend your own Banes.*).

## MUST 3 — One meaning for "The Veil Holds"

Page 1 is correct. Page 8 (Winning, Scoring & Playing Smart) describes The Veil Holds as "The ninth night ends with Terror under 15," which is a different thing. On Page 8, replace that description with Page 1's definition, word for word:

> The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.

Change only that one description. Leave the VP Ledger row *The veil holds* (+5 alone, +3 with company) exactly as it is. Page 8 still names both wins: The Ninth Night and The Veil Holds.

Also stamp `Edition v1.307` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.307` exactly once.

**Done when:**
- [ ] Page 1 and Page 8 describe The Veil Holds with the same words; no page says it means lasting the ninth night.
- [ ] Page 8 still lists both wins, and its VP Ledger row *The veil holds* still reads +5 alone, +3 with company.
- [ ] Every page shows `Edition v1.307`; tab, Title, and footer each show `London Horror v1.307` once.

---

## Regressions (must still pass)

1. The booklet has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons.
2. The Page 1 rank table is unchanged: fewer than 40 *Survived, but the fog remembers you*; 40–59 **Steadfast**; 60–79 **Lantern-Bearer**; 80 or more **Legend of the Veil**. The veil holds is +5 alone, +3 with company.
3. The Page 3 HUD diagram still has 5 numbered bubbles with captions.
4. The Day 1 `?` Manual opens the same booklet, and Close returns to the board intact.
5. Victory and Defeat end screens use the same rank names; Defeat reads *Lost with the city*.
6. Character creation: 7 callings, the Band II hint, the 2+2 cap, and Quick Study 3→4 for 4 XP.
7. The Walk tag reads `TRAVEL · 4H · +1 HR RAIN · DELICATE`; No-Repeat still falls back to "Nothing new stirs here today."
8. Saves stay separate across slots and `?seat=` links; no Debug panel on the normal URL.
