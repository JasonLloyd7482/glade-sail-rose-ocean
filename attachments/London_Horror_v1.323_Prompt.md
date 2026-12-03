# London Horror v1.323 — Save guard and Season clarity (2 Musts)

**Goal:** Make saves safe to load and write, and make each Season's rule visible on the card, the map, and the travel button. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.323` on every booklet page. Tab, Title and footer each show `London Horror v1.323` exactly once.

---

## MUST 1 — Save guard

Wrap the save load and the version check in error handling. An outdated or unreadable slot shows a plain start-fresh message and is cleared. No partial load. The message is:

> This save can't be read. Start fresh.

Only current saves need to keep working. A save made on v1.322 is current and loads unchanged.

On load, quietly drop any unknown card id from every deck and discard pile. An unknown id is any card id not in this build's card list. Do not add, remove or rename any card in this build. The street deck `st1`–`st4` stays at 4 cards.

If an unknown card is open on screen, close it, add `The docks have changed since you last walked them. A fresh card is drawn.` to the log, and draw a fresh card from the same deck.

Replace `A dealt card had no text. The meeting is declined.` with a silent redraw from the same deck. The silent redraw tries each card at most once, so it can never loop.

No card is ever a fallback; remove any fallback to `st1` or another named card. When a deck is empty, shuffle its discard pile back in and keep drawing. Only when the deck and its discard are both empty, show `Nothing new stirs here today.`

On failure, show `The game could not be saved just now. Play goes on.` The in-game log keeps the newest 300 lines; older lines drop off.

Hidden `?seat=` Debug only, never on the plain URL: add a **Save tests** row with **Break Slot 1**, **Add unknown card**, **Open unknown card**, **Empty this deck**, **Fail next save**, and **Fill log (310 lines)**. It never appears or works on the plain URL, and never touches plain-URL saves.

**Done when:**
- [ ] **Break Slot 1:** the slot shows `This save can't be read. Start fresh.` and is cleared. The game does not load a partial state.
- [ ] **Add unknown card**, then reload: any unknown card id is gone from every deck and discard.
- [ ] **Open unknown card:** the open card is closed, the log shows `The docks have changed since you last walked them. A fresh card is drawn.`, and a fresh card is drawn from the same deck.
- [ ] **Empty this deck:** when a deck is empty, its discard is shuffled back in and drawing continues. Only when the deck and its discard are both empty, `Nothing new stirs here today.` is shown. No fallback to `st1` or another named card. The silent redraw tries each card at most once.
- [ ] **Fail next save:** the game shows `The game could not be saved just now. Play goes on.` and play continues.
- [ ] **Fill log (310 lines):** the log keeps the newest 300 lines; older lines drop off.

---

## MUST 2 — Season clarity

Keep each Season's existing rule and numbers. Make the states readable, mark them on the map, and apply the cordon Hour only when the destination is in Docks & Limehouse.

**Fearful and Abandoned.** Show the meaning on the Season card under the state's name; it wraps at 390 px.

> Fearful: +2 Peril on Charm tests. Investigate draws 2, keeps 1.

> Abandoned: the doors are shut. No crowd gathers here.

**Map marks.** In the existing map-tag style, never covering a site name: a tag `Run on the Banks` on Threadneedle Street / the Bank of England, and `Cordon` on Docks & Limehouse. The tags are gone when that Season is not in play, and when Season is None.

**Cordon travel.** A Walk from another district into Docks & Limehouse still costs +1 Hour, with the same labels as v1.322: `+1 Hr: the cordon`, or `+1 Hr: weather or cordon (only 1)` when Fog or Rain also applies. A hansom still ignores the cordon Hour. The cordon applies only when the destination is in Docks & Limehouse.

No new Debug control. Use **Set Season** and **Set Weather** already on `?seat=` links.

**Done when:**
- [ ] Set Season to A Run on the Banks: the Season card defines Fearful as above, and the tag `Run on the Banks` is on Threadneedle Street / the Bank of England. Set Season to The Fever Cordon: Abandoned is defined as above, and the tag `Cordon` is on Docks & Limehouse. Set Season to None: both tags are gone.
- [ ] A Walk from the British Museum into the Docks costs 1 more Hour than the same Walk with Season set to None, and the button shows `+1 Hr: the cordon` (or `+1 Hr: weather or cordon (only 1)` in Fog or Rain). A Walk from the Rookery into the Docks likewise shows the tag and the extra Hour. A hansom on those routes costs the same as with Season None.
- [ ] A Walk from the Rookery to London Bridge Terminus that passes through the Docks does not add the cordon Hour and shows no cordon tag (in v1.322 it went `3H·1s` to `4H`; it should be back to `3H`). A route whose destination is in the Docks does add the cordon Hour.

Booklet: only the stamps change; Page 4's Season line stays word for word.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links, setups batched.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.323`. Tab, Title and footer each show `London Horror v1.323` once. Page 4 still has the v1.322 Season line, word for word, right after the Weather card lines.
2. [Pike] At 390 px, the Weather card and the Season card both fit, wrap and are never clipped, including the Fearful and Abandoned lines. The VP bar is still a top bar in the normal page flow. The map tags do not cover site names.
3. [Nix] Set Season to The Fever Cordon: the Limehouse Opium Den is Abandoned (Crowded mark hidden, Action Space closed). A Walk between two sites inside Docks & Limehouse, a Walk out of the district, the River leg and the Steamship cost the same as with Season None. In Thick Fog, a Walk in still costs only 1 more Hour than clear weather, not 2.
4. [Nix] Set Season to A Run on the Banks: The City is Fearful. The Loan offers 9s, unpaid End voyage now shows `Unpaid loan −6` with a true minus, and a repaid loan has no loan row. Borrowed shillings do not earn the 10s vault deed. Set Season to None: the Loan is back to 6s, 8s and −4, The City's Mood is back to its normal start, and the Season card is gone.
5. [Nix] On A Strange Phenomenon, with Arcane 0, the Case panel still shows `Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.`
6. [Nix] Victory or Defeat (End voyage now): the This Run stamp still shows the Season name. A true minus (−) is on any VP loss.
7. [Nix] The plain URL has no Debug panel and shows no Save tests row. Continue on the plain URL loads a v1.322 Slot 1 save unchanged. A Season already on a current save is unchanged after Save, reload and Continue.
8. [Nix] A new game still draws one Season at random; Continue and reload keep it. Dawn 1 still shows the month and the Season Chronicle line; on Day 2 the month stays and the line is gone.
