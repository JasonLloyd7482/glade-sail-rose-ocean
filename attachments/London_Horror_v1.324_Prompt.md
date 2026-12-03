# London Horror v1.324 — Strongman and Start XP, Reading Room cost, Season clarity (2 Musts)

**Goal:** Restore the Thames Dock Strongman's rulebook line and give four high-value Callings a little Start XP; make the sure Arcane at the Reading Room and St Paul's cost 1 Sanity; and make each Season easy to see on the map, the play screen, the Chronicle, and the Loan. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.324` on every booklet page. Tab, Title and footer each show `London Horror v1.324` exactly once.

---

## MUST 1 — Strongman, Start XP, and the Arcane payment

Restore the Thames Dock Strongman to the rulebook line, and only that board: STR 8, CHA 4, LOR 5, PER 5, INT 5, WIL 5, Intimidation 3, Survival & Tracking 2, Streetwise 2, Firearms 1, Income 2, purse 8, Start XP 6.

Set Start XP to 2 on the Grizzled Retired Army Officer, the Cursed Naval Captain, the Spiritualist Medium and the Gothic Novelist if it is below 2. Change nothing else on those boards or any other board.

At the British Museum, **Read under the lamps** in the Reading Room was no roll, 2 Hours, once per Day, and +1 Arcane with no Sanity cost; now it is still no roll, 2 Hours, once per Day, +1 Arcane, then pay a flat 1 Sanity. Isolation does not add to that payment. The Case hint, identical on the booklet and the card, reads:

> Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane for 1 Sanity.

At St Paul's, **Walk the gallery**: was +2 Sanity and +1 Arcane; now +2 Sanity, +1 Arcane, then pay 1 Sanity, so the net is +1 Sanity and +1 Arcane. Isolation does not add. Public penance is unchanged.

Update the booklet pages that describe the Strongman, Start XP, the Reading Room, Walk the gallery, or the Need Arcane hint, to match these rules. Only the stamps change on other pages.

**Done when:**
- [ ] On a new Thames Dock Strongman, the sheet shows STR 8, CHA 4, LOR 5, PER 5, INT 5, WIL 5, Intimidation 3, Survival & Tracking 2, Streetwise 2, Firearms 1, Income 2, purse 8, and Start XP 6.
- [ ] The Grizzled Retired Army Officer, the Cursed Naval Captain, the Spiritualist Medium and the Gothic Novelist each show Start XP 2 if it was below 2. A board that already had 2 or more Start XP is unchanged. Nothing else on those boards, or on any other board, is changed.
- [ ] At the Reading Room, the sure +1 Arcane costs 1 Sanity, takes 2 Hours, has no roll, and Isolation does not add a further Sanity loss. It is available once per Day. The Case hint, with Arcane 0 and A Strange Phenomenon on the map, reads as quoted above. At St Paul's, Walk the gallery has no roll, costs 1 Sanity, and nets +1 Sanity and +1 Arcane. Public penance is unchanged.

---

## MUST 2 — Season marks, Loan stake, and Rob's text

Keep each Season's existing rules and numbers. No new Debug control; use **Set Season** already on `?seat=` links.

**Map tags.** In the rose event-mark style (the same style as `Riot at the Brink`), under the type line, and readable at 390 px, never covering a site name:
- On Docks & Limehouse, while The Fever Cordon is the Season: `Cordon: +1 Hr on foot`
- On Threadneedle Street / the Bank of England, while A Run on the Banks is the Season: `Run on the Banks: The City is Fearful`

The tags are gone when that Season is not in play, and when Season is None. The tag may wrap to two lines at 390 px.

**Loan.** Every Loan choice shows its own stake before it is taken. Under A Run on the Banks: `Repay 12s or lose 6 VP`. With no Season: `Repay 8s or lose 4 VP`.

**Choices.** The whole encounter choice row is clickable or tappable, not only the title. A disabled choice stays untappable, and tapping between rows selects nothing.

**Rob's text.** On the play screen only, the heading and the dateline show `April 1856` (The Fever Cordon) or `March 1856` (A Run on the Banks) in place of `Spring 1856`. The Tab, the Title screen and the footer version stamps do not change. With no Season, the play-screen heading is unchanged.

The Season card's first line is `Season: The Fever Cordon` or `Season: A Run on the Banks`, followed directly by the state and its meaning, for example `Abandoned: the doors are shut…`.

Replace the Dawn 1 Season Chronicle line with:

> The Fever Cordon. By order of the Board of Health, the river police have closed Docks & Limehouse until the fever passes. No one is to cross the cordon on foot without good cause.

> A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?

**Done when:**
- [ ] Set Season to The Fever Cordon: the Docks & Limehouse tag reads `Cordon: +1 Hr on foot` and is readable at 390 px, wrapping to two lines if needed. Set Season to A Run on the Banks: the Bank tag reads `Run on the Banks: The City is Fearful`. Set Season to None: both tags are gone.
- [ ] Under A Run on the Banks, the Loan choice shows `Repay 12s or lose 6 VP` before the Loan is taken. With Season None, the Loan choice shows `Repay 8s or lose 4 VP` before it is taken.
- [ ] Tapping or clicking anywhere on an encounter choice row, not only the title, selects that choice. A disabled choice stays untappable, and tapping between rows selects nothing.
- [ ] Under The Fever Cordon, the play-screen heading and the dateline show `April 1856`, the Season card's first line is `Season: The Fever Cordon` followed directly by the state and its meaning, and the Dawn 1 Chronicle uses the Fever Cordon line above. Under A Run on the Banks, the play-screen heading and dateline show `March 1856`, the Season card's first line is `Season: A Run on the Banks` followed directly by the state and its meaning, and the Dawn 1 Chronicle uses the Run line above. With Season None, take the Loan, don't repay, End voyage now: `Unpaid loan −4` with a true minus.

Booklet: only the stamps change, plus the MUST 1 pages.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links, setups batched. Early-days: only current saves need to work; an old save shows `This save can't be read. Start fresh.` A save made on v1.323 is current and loads unchanged.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.324`. Tab, Title and footer each show `London Horror v1.324` once. Page 4 still has the Season line, word for word, right after the Weather card lines.
2. [Pike] At 390 px, the Weather card and the Season card both fit, wrap and are never clipped, including the Fearful and Abandoned meanings. The VP bar is still a top bar in the normal page flow. Map tags do not cover site names and stay readable at 390 px.
3. [Nix] The v1.323 save-guard path still works on a `?seat=` link: **Break Slot 1** shows `This save can't be read. Start fresh.` and clears the slot; **Add unknown card** then reload drops the unknown id; **Open unknown card** closes it, logs `The docks have changed since you last walked them. A fresh card is drawn.`, and draws a fresh card; **Empty this deck** reshuffles the discard, and `Nothing new stirs here today.` appears only when deck and discard are both empty; **Fail next save** shows `The game could not be saved just now. Play goes on.`; **Fill log (310 lines)** keeps the newest 300. The plain URL has no Debug panel and no Save tests row.
4. [Nix] Under The Fever Cordon, a Walk from the British Museum or the Rookery into the Docks costs 1 more Hour than under None and shows `+1 Hr: the cordon`. A Walk from the Rookery to London Bridge Terminus that passes through the Docks does not add the cordon Hour and is back to `3H`. In-district walks, a Walk out, the River leg and the Steamship are unchanged. In Thick Fog, a Walk in still costs only 1 more Hour than clear weather, not 2.
5. [Nix] Continue on the plain URL loads a current save unchanged. A save made on v1.323 is current and loads unchanged. A Season already on a current save stays after Save, reload and Continue. An older save shows `This save can't be read. Start fresh.`
6. [Nix] End voyage now: the This Run stamp still shows the Season name. A true minus (−) is on any VP loss, including `Unpaid loan −6`.
7. [Nix] WATCH: the game does not drop back to the Title on its own, including after toggling the hansom box. If it does, log when and on which seat. This remains a watch item; do not treat a miss as a Must fail unless it is reproduced in this run.

---
