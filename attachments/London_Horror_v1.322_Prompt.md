# London Horror v1.322 — Season of London: one city event per game (3 Musts)

**Goal:** Every new game draws one Season, a London event for that run, which changes how the map starts and adds one rule. Ship two Seasons: The Fever Cordon and A Run on the Banks. The player never tracks more than 1 Weather, 1 Season and the Scenario goal. Add no new tracks, keywords, locations or currencies. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.322` on every booklet page. Tab, Title and footer each show `London Horror v1.322` exactly once.

---

## MUST 1 — Each new game draws one Season

When a new game starts, pick one of the two Seasons at random, 50/50, and store it with the save. Continue and reload keep the same Season.

A game saved before v1.322 loads with no Season and plays exactly as before. Saving or reloading an older game keeps it with no Season; never draw one for it. With no Season, there is no Season card, the dateline is exactly as in v1.321, and the This Run stamp is unchanged.

Show the Season on a small card directly under the Weather card, in the same style. The card shows the Season name, its month, and its rule line, word for word:

**The Fever Cordon**
- Name: `Season: The Fever Cordon`
- Month: `April 1856`
- Rule: `The river is under quarantine. Walking into Docks & Limehouse costs 1 extra Hour (still only 1 in fog or rain). A hansom cab gets through. The Limehouse Opium Den starts Abandoned, so its doors are shut.`
- Dawn 1 Chronicle line: *By order of the Board of Health, the river police have closed the East End until the fever passes. No one is to cross the cordon on foot without good cause.*

**A Run on the Banks**
- Name: `Season: A Run on the Banks`
- Month: `March 1856`
- Rule: `The City is Fearful. The Bank will lend you 9s, which you repay as 12s. A loan left unpaid costs 6 VP.`
- Dawn 1 Chronicle line: *Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?*

Every Morning Chronicle dateline shows the Season's month. Keep the existing dateline text and day count; add the month to it. Change nothing else on the Chronicle. The Season's Chronicle line appears on Dawn 1 only. The This Run stamp on Victory and Defeat adds the Season name.

On booklet Page 4, directly after the lines about the Weather card, add:
> Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.

A Season never changes where an investigator starts. The Weather card and the Calling sheets carry no Season text.

**Debug (hidden `?seat=` only):** add **Set Season** with None, The Fever Cordon, and A Run on the Banks. It applies at once to the map state, rules, Season card and Chronicle dateline. Set Season adds or removes only that Season's own setup change and rule. If the Limehouse Opium Den or The City's Mood has changed since setup for another reason, leave it. A Loan already taken keeps the terms it was taken on. If Debug has no Set Weather yet, add one beside Set Season, seat-only, listing the existing Weather cards. It changes only the Weather card and its effects. Neither control ever appears on the plain URL or touches plain-URL saves. Done-when checks use Set Season on Day 1 of a new game.

**Done when:**
- [ ] Start 4 new games on a `?seat=` link. Each shows exactly one Season card directly under the Weather card, with name, month and rule word for word. Across tries, both Seasons appear.
- [ ] On Dawn 1, the Morning Chronicle dateline keeps its text and day count and adds the Season's month, and the Season's Chronicle line shows. On Day 2, the dateline still shows the month and the Chronicle line is gone.
- [ ] Save, reload, Continue: the same Season is shown.
- [ ] Booklet Page 4 has the new line, word for word, right after the Weather card lines.

---

## MUST 2 — The Fever Cordon

At setup, the Limehouse Opium Den starts Abandoned, using the existing Abandoned state. If an investigator starts there, skip this.

A Walk from another district into Docks & Limehouse costs +1 Hour. A Walk between two sites inside the district is unchanged. A hansom cab ignores it. It does not add to Weather: if Fog or Rain already adds +1 to that Walk, the total extra is still +1, not +2. A Calling that ignores Weather Hours still pays the cordon Hour. Leaving the district, the River leg between Southwark and the Docks, and the Steamship are unchanged. A Walk still costs at most 4 Hours.

The travel button names the extra Hour, the way it does for Fog: `+1 Hr: the cordon`. When Weather and the cordon both apply: `+1 Hr: weather or cordon (only 1)`.

**Done when:**
- [ ] On a `?seat=` link, set Season to The Fever Cordon. The Limehouse Opium Den shows Abandoned: Crowded mark hidden, Action Space closed.
- [ ] From a site outside Docks & Limehouse, a Walk into Docks & Limehouse costs 1 more Hour than without the Season, and the button says `+1 Hr: the cordon`. A hansom costs the same as without the Season, and so does a Walk between two Docks & Limehouse sites.
- [ ] Set Weather to Thick Fog: that Walk costs only 1 more Hour than clear weather, not 2, and the button shows `+1 Hr: weather or cordon (only 1)`.
- [ ] A Walk out of Docks & Limehouse, the River leg and the Steamship cost the same as without the Season.

---

## MUST 3 — A Run on the Banks

At setup, The City's Mood starts Fearful, using the existing Fearful Mood.

The Bank of England Loan becomes: take 9s, repay 12s by game end, or −6 VP at final scoring if unpaid (normally 6s, 8s and −4). The Scoring line reads `Unpaid loan −6`, with a true minus. The Loan stays optional. Deposit is unchanged. Borrowed shillings never count toward the 10s vault deed.

**Done when:**
- [ ] On a `?seat=` link, set Season to A Run on the Banks. The City shows Fearful.
- [ ] At the Bank of England, the Loan offers 9s. Take it: purse +9s. Press End voyage now on a scratch slot: the ledger shows `Unpaid loan −6`, with a true minus. In a fresh Run game, take the Loan, use Set stats to bring the purse to 12s, repay at the Bank, then End voyage now: there is no loan row.
- [ ] Use Set stats for 1s, then take the Loan (purse 10s): the 10s vault deed is not earned.
- [ ] On Day 1 of a new game, set Season to None: the Loan is back to 6s, 8s and −4, The City's Mood is back to its normal start, the Limehouse Opium Den is no longer Abandoned by the Season, and the Season card is gone.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links, setups batched.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8. Every page shows `Edition v1.322`. Tab, Title and footer each show `London Horror v1.322` once.
2. [Pike] At 390 px, the Weather card and the Season card both fit, wrap and are never clipped. The VP bar is still a top bar in the normal page flow.
3. [Nix] Without a Season (Set Season None), a Walk into Docks & Limehouse in Thick Fog costs the same as in v1.321.
4. [Nix] On A Strange Phenomenon, with Arcane 0, the Case panel still shows `Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.`
5. [Nix] Victory or Defeat (End voyage now): the This Run stamp shows the Season name with the rest of the stamp unchanged. A true minus (−) is on any VP loss. With the Captain (or any Calling that ignores Weather Hours), the Cordon still adds its Hour; NR if Debug can't set the Calling.
6. [Nix] The plain URL has no Debug panel. Continue on the plain URL loads Slot 1, the seed named `Seed Nix`, with its content unchanged and no Season card. Then Save, reload and Continue: still no Season card.
