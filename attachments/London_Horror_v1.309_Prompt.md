# London Horror v1.309 — Isolation cue, seat saves, Debug tools (3 Musts)

**Goal:** Give players a visible Crowded mark for Isolation, make Page 5 and the roll panel use the same words, fix seat saves so a seat never writes into the plain game, and add two Debug tools on tester seats only. Do not change game math or any page text this prompt does not name. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

Testers: first confirm a v1.308 plain-URL save still loads. Then clear site data once before the nixb check.

---

## MUST 1 — Isolation cue players can see, plus booklet match

### Site cards — a Crowded mark

Site cards show a visible **Crowded** mark on sites that count as populous for Isolation and for safe lodging that costs 1 shilling. Hide the mark while a site is Abandoned, Infested, or Corrupted. Keep the status line `The street is crowded enough.` as is.

For example, **The London Hospital** shows Crowded and **Cross Bones Graveyard** doesn't. The mark comes from each site's existing populous data; don't set it by site name.

### Page 5 — Isolation paragraph and Ada's line

Replace the whole Isolation paragraph with this:

> You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*.

Swap any remaining `Populous icon` wording for **Crowded** (player-facing text only; do not rename the game's internal populous data). Change nothing else on the page except Ada's italic line, which becomes:

> *Ada's first test is Forensics. The card tells her the odds before the die is cast.*

### Show the roll — Against you

When Isolation's +1 Peril applies, Show the roll's Against you line reads:

- After Dark: `Against you: Isolated after dark, +1 Peril`
- Clear & Cold: `Against you: Isolated in the cold, +1 Peril`

If both apply, it is a single +1 with the After Dark wording. If the investigator is not Isolated, keep `Nothing is against you.`

Do not change the math. A hired companion still keeps you from being Isolated, even in a Corrupted site. The game already pays *The veil holds* at +5 with a hired companion; leave that pay as it is.

### The Veil Holds bonus — Pages 1 and 8

On both Page 1 (**How You Win**) and Page 8 (**Winning, Scoring & Playing Smart**), put this full sentence in the body, word for word (not only in the VP Ledger table):

> Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.

The VP Ledger row becomes this short row:

> *The veil holds: +5 solo, +3 with two or more*

Leave the Page 1 and Page 8 definition of The Veil Holds unchanged:

> The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.

**Done when:**
- [ ] The London Hospital shows a visible **Crowded** mark on its card; Cross Bones Graveyard doesn't. The mark is hidden while The London Hospital is Abandoned, Infested, or Corrupted. If Debug can't set a site's state, that hiding check is a Nix watch item for when it comes up in play; do not add Debug tools for it. The line `The street is crowded enough.` is unchanged.
- [ ] Page 5 uses the Isolation paragraph and Ada Forensics line above, word for word. No page says `Populous icon`.
- [ ] On a `?seat=` link, remove the companion with Debug, go to Cross Bones Graveyard, spend down to 2 Hours, then roll. Isolated After Dark only: `Against you: Isolated after dark, +1 Peril`. Isolated in Clear & Cold only: `Against you: Isolated in the cold, +1 Peril`. Both at once: the After Dark wording, and Peril is still +1. Not Isolated: `Nothing is against you.` If Debug can't set Weather, the Clear & Cold check is a Nix watch item for when it comes up in play; do not add Debug tools for it.
- [ ] The full *The veil holds* sentence above is in the Page 1 body and the Page 8 body, word for word. The VP Ledger row is *The veil holds: +5 solo, +3 with two or more*. The Veil Holds definition is unchanged. A solo win with a hired companion still pays +5.

---

## MUST 2 — Seat save isolation

Read the `?seat=` value once when the page loads and use that same seat for every read and write (slots, drafts, in-memory cache) until a full reload. Never re-read the URL at save time. Stamp each saved slot and draft with its seat and ignore any whose seat doesn't match on load. A slot or draft with no seat stamp belongs to the plain game. Keep loading it on the plain URL, and never load it on a ?seat= link. New Game and Quit-to-Title clear the in-memory carry-over.

**Done when:**
- [ ] A plain-URL save made on v1.308 still loads on the plain URL after the update.
- [ ] After clearing site data once: play in `?seat=nixb`, open the booklet and go back, then load the plain URL in the same tab and in a new tab. The plain Title shows no stray `Resume Slot 1 · Unnamed` draft, and nixb keeps its own slot with no stray draft.

---

## MUST 3 — Tester Debug panel additions

On tester `?seat=` links only, never on the plain URL, add two controls to the existing Debug panel: a VP/score setter, and companion hire/remove. Also add *Delicate Constitution* to Debug's existing "Pin a trait" list, so testers can pin it without creating a Society Darling.

Stamp `Edition v1.309` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.309` exactly once.

**Done when:**
- [ ] On a `?seat=` link, Debug can set Victory Points / score, hire or remove a companion, and pin *Delicate Constitution*. All three take effect in the live game.
- [ ] The plain URL still has no Debug panel.
- [ ] Every page shows `Edition v1.309`; tab, Title, and footer each show `London Horror v1.309` once.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug. The halves run in parallel.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.309`.
2. [Pike] The Page 1 rank table is unchanged: fewer than 40 *Survived, but the fog remembers you*; 40–59 **Steadfast**; 60–79 **Lantern-Bearer**; 80 or more **Legend of the Veil**.
3. [Pike] Pages 1 and 8 both name the two wins — the Ninth Night and The Veil Holds — with the same locked Veil Holds definition. The full sentence "Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it." is in both bodies. The VP Ledger row is *The veil holds: +5 solo, +3 with two or more*.
4. [Pike] Page 3 still shows the six Trait clauses as a numbered list 1–6, wording unchanged (Clause 1 still ends "not to Start XP at creation."; Clause 6 still reads *Suppress the Compulsion can't suspend your own Banes.*). The HUD mini-diagram still has 5 numbered bubbles with captions.
5. [Pike] Every Evidence note (Pages 3 and 8) still opens on hover, keyboard focus, **and tap**, stays fully inside the card, and closes on a second tap, a tap elsewhere, or Escape. Wording of the note is unchanged.
6. [Pike] The Day 1 `?` Manual opens this same booklet, and Close returns to the board intact. The Walk tag still reads `TRAVEL · 4H · +1 HR RAIN · DELICATE`.
7. [Pike] The desktop booklet column is still about half the viewport, with the larger body type from v1.308. Phone width (390 px) layout is unchanged. Page 4's Travel paragraph, and Page 5's odds line, Score 9 and Score 7 examples, and 'You want the die low' rule are unchanged. The Clear & Cold card still reads *If you are Isolated, +1 Peril on every roll, all day.*
8. [Nix] A hansom cab skips the rain, fog, and Delicate extra Hours (the button drops those +1 Hour tags; the cost is 1 Hour and 1 shilling). After a site's deck is exhausted, No-Repeat still falls back to "Nothing new stirs here today." Use Debug to batch both checks.
9. [Nix] Victory and Defeat end screens use the same rank names; Defeat reads *Lost with the city*. The 79/80 boundary still holds: 79 = Lantern-Bearer, 80 = Legend of the Veil. Use Debug to set the score.
10. [Nix] No Debug panel on the plain URL. After MUST 2, saves stay separate across slots and `?seat=` links.
