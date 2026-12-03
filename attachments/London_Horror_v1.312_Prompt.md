# London Horror v1.312 — Crowded notes, braving-the-dark reveal, tester Debug (3 Musts)

**Goal:** Keep every Crowded note inside the desktop board and off other site names; show the braving-the-dark payout only after a Full Success that pays; polish the end-screen ledger; and add a few hidden Debug tools so testers can finish the same-Day checks. Do not change game math or any page text this prompt does not name. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

---

## MUST 1 — Crowded note placement (desktop)

On the desktop three-column layout, every Crowded note stays inside the board frame on every side and shifts left when it opens near the right edge (today The London Hospital overflows by about 55 px, Limehouse Opium Den by about 8 px). A note never hides any site name, including the tile above (today the Hospital note hides **The Rookery**, and the Limehouse note hides **West India Docks**). If there is no room above, the note flips below. Do not fix overflow by clipping the note or hiding overflow on the board; move or flip the note. Any open note closes on window resize.

Notes open on click or tap only, never on hover.

The phone behaviour from v1.311 is unchanged: at 390 px the note stays inside the board frame, and a tap outside closes it without selecting the site underneath.

**Done when:**
- [ ] Desktop, three columns: open the Hospital Crowded note. It stays inside the board frame, does not spill past the right edge, and does not hide the name **The Rookery**. Open the Limehouse note the same way: it stays inside the frame and does not hide **West India Docks**.
- [ ] Open the note on a Crowded tile in the top row: it opens below its tile. Resize the window while a note is open: the note closes.
- [ ] Desktop notes open on click or tap, not on hover. At 390 px, the v1.311 phone behaviour still holds.

Stamp `Edition v1.312` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.312` exactly once.

---

## MUST 2 — Braving-the-dark reveal

Before the roll, no text on the action card or its option list (whatever it is labelled) mentions braving the dark or a +1 Evidence payout. That payout appears only after a Full Success that actually pays the bonus.

The toast `+1 Evidence: you braved the dark` still closes on **Noted**. It also goes away by Dawn, so it never carries into the dawn chronicle.

Do not change the rule, the toast wording, or the log line. The log still reads `+1` then the site's real Evidence kind, then `Evidence. You braved the dark, and it gave something up.` Never print brackets.

**Done when:**
- [ ] Alone at West India Docks with 2 Hours left, open a Site Action or Search. Before the roll, nothing on the card or options mentions braving the dark or a +1 Evidence payout. On a Full Success that pays, the toast and the log appear, with the real kind name and no brackets.
- [ ] After the toast, **Noted** still closes it. Advance to Dawn: the toast is gone and does not appear in the dawn chronicle.

---

## MUST 3 — End-screen ledger polish and Debug tester controls

**Ledger.** On the end screen, the ledger lines and the **This Run** box are at body text size (no smaller than the body text on the cream card). A thin gold rule sits above the total. The rank line is clearly larger, as the payoff. Keep the order from v1.311: Deeds already counted, then the veil line, then the total and rank at the bottom.

**Debug**, on hidden `?seat=` links only, never on the plain URL. Add these controls to the existing Debug panel (do not add tools on the plain URL):

- **Re-arm site** restores the current site's hidden-place Search and its encounter deck for today. Re-arm doesn't change Evidence already earned, the daily bonus limit, or a pending encounter card. If a card is pending, it shows `Finish the encounter first.`
- **Reset daily bonus** clears today's braved-the-dark limit.
- **Jump to day** also resets Hours to the full day. Otherwise the jump works as before; it runs no Dawn or night events for skipped Days.
- **End voyage now** goes straight to the end screen using the current Victory Points. It ends as a Veil Holds win, scored exactly like a normal win (Deeds, then the veil line, then total and rank). It runs no skipped Days or events.

Debug controls change only the save of the current `?seat=` link. They never touch plain-URL saves, never write a Debug flag or extra field into any save, and never appear or work on the plain URL.

**Done when:**
- [ ] On a setter or **End voyage now** win, the ledger lines and **This Run** are at body size, a thin gold rule sits above the total, and the rank line is clearly larger than the ledger lines, at the bottom. At 390 px, the ledger, This Run and the rank line wrap but are never clipped.
- [ ] On a `?seat=` link, Nix can earn the braved-the-dark bonus, use **Re-arm site**, take a second Full Success the same Day and get no bonus, reload and still get no bonus, then use **Reset daily bonus** and get the bonus to pay. **Jump to day** leaves Hours at the full day. After using every new control, open the plain URL: there is no Debug panel, and Continue loads the plain save unchanged.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug on `?seat=` links (**Set site**, the VP setter, and the new controls), with setups batched.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.312`. Tab, Title, and footer each show `London Horror v1.312` once.
2. [Pike] At 390 px, an open Crowded note stays inside the board frame, and a tap outside it closes the note and does not select the site underneath.
3. [Pike] At 390 px, a tile reading `… · CROWDED ☾ Empties after dark` wraps but is never clipped, by day and After Dark.
4. [Nix] By day, using **Set site** so every populous site is Normal or Tense, there are exactly 15 `CROWDED` marks. With 2 Hours left, the five moon sites have dropped `CROWDED`.
5. [Nix] The braved-the-dark toast and log still fire on a paying Full Success, with the real Evidence kind and no brackets.
6. [Nix] With a companion at West India Docks after dark, a Full Success shows no Isolated line and pays no braved-the-dark bonus.
7. [Nix] Encounter Close still only hides the dialog: Travel is blocked with `Finish the encounter first.`; Return to encounter reopens the same card; roll, Close, reopen, and the die is unchanged; a pending card survives a reload.
8. [Nix] Solo win with the VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil.
9. [Nix] Saves stay separate across slots and `?seat=` links. No Debug panel on the plain URL. Continue loads a player save made on v1.311.
10. [Nix] Lodging at West India Docks and London Bridge Terminus after dark costs and works exactly as in v1.311.
