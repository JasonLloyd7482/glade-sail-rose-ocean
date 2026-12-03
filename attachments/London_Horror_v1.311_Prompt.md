# London Horror v1.311 — Crowds thin at night (3 Musts)

**Goal:** After Dark, five Crowded sites empty, so going alone after the lamps pass is a real choice; a Full Success on a Site Action or Search while Isolated After Dark can pay +1 Evidence once a day. Do not change game math or any page text this prompt does not name, except as these Musts say. Fix each item, run its one quick check, and stop. The playtest team does the deep testing.

---

## MUST 1 — Empties after dark

Give five sites a per-site data flag (never choose them by site name in the logic). The flag belongs on **West India Docks**, **London Bridge Terminus**, **The Bank of England**, **The British Museum**, and **London Stone**. The other ten Crowded sites stay Crowded after dark: **The Rookery**; **Limehouse Opium Den**; **The London Hospital**; **Harley Street**; **Bethlem Royal Hospital**; **Christ Church, Spitalfields**; **St Paul's Cathedral**; **The Belgravia Salon**; **The Carlton Club**; and **Borough Music Hall**.

By day, each flagged site shows a small moon beside `CROWDED`, captioned `Empties after dark`. Their tap note, word for word, is:

> Crowded by day: the crowd goes home after dark, and you can be Isolated here.

After Dark (2 Hours or fewer left) those five lose Crowded. The `CROWDED` word hides; the moon stays so the emptied site can still be read. The moon and its caption `Empties after dark` stay, and tapping the moon opens the same note. The street line becomes:

> The crowd has gone home. The street is empty now.

Crowded returns at Dawn, and the street line is again `The street is crowded enough.` A stay-Crowded site (for example The London Hospital) still shows `CROWDED` after dark, with no moon.

Lodging rules are unchanged. The night change applies only to Isolation and the shown mark. Lodging still uses each site's daytime populous data. Do not change the populous data itself; add the After Dark check on top. Work it out from the current Hours; don't store it, so a reload is always right. A companion or another investigator still breaks Isolation. Abandoned, Infested, or Corrupted still hide the Crowded mark. The Against you lines are unchanged.

**Page 4 (The London Map, Mood Lamps & Rituals).** Keep the current teaching line and add Rob's half-line, so it reads:

> Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.

Change nothing else on Page 4.

**Page 5 (Reading a Roll & Odds).** After the Isolation paragraph, add these two sentences, and change nothing in the Isolation paragraph itself:

> A Crowded mark with a moon empties After Dark. Once a day, a Full Success on a Site Action or Search while Isolated After Dark earns +1 Evidence of that site's kind.

Stamp `Edition v1.311` on every booklet page. Tab, Title heading, and footer each show `London Horror v1.311` exactly once.

**Done when:**
- [ ] By day, all five flagged sites show `CROWDED` with a moon and the caption `Empties after dark`, and their tap note is the line above. The London Hospital shows `CROWDED` with no moon.
- [ ] With 2 Hours left, those five have lost `CROWDED`; The London Hospital still has it; the Docks street line is *The crowd has gone home. The street is empty now.* With 2 Hours left, tap the Docks moon and the note opens. At Dawn, Crowded and `The street is crowded enough.` return.
- [ ] Page 4 has the half-line, and Page 5 has the two new sentences after the Isolation paragraph. Every page shows `Edition v1.311`; tab, Title, and footer each show `London Horror v1.311` once.

---

## MUST 2 — Braving the dark

Once per Day per investigator, a Full Success on a Site Action or Search while Isolated After Dark gives +1 Evidence of that site's kind. The bonus pays at any site where you are Isolated After Dark. Encounters, Confrontations, and Rituals never trigger it. If a card or encounter line already rewards being Isolated, this bonus does not add on top. The once-a-Day limit resets at Dawn and survives a reload.

Toast, word for word:

> +1 Evidence: you braved the dark

The log reads `+1` then the site's real Evidence kind, then `Evidence. You braved the dark, and it gave something up.` Never print brackets.

**Done when:**
- [ ] Alone at West India Docks with 2 Hours left, the roll shows Isolated +1 Peril. Use a high-Score action, for example Ada's Forensics with Debug Pin a trait. If no Full Success comes up, Nix logs it as a watch item. A Full Success on the Site Action or Search gives the toast and the log once, with the real kind name. A second Full Success that same Day gives none. Reload after the bonus; a second Full Success that Day still gives none. Next Day, it can pay again.
- [ ] With a companion there, the roll is not Isolated and there is no bonus.

---

## MUST 3 — Crowded-note polish and end-screen order

On a phone, the first tap outside an open Crowded note only closes the note and never selects the site underneath.

On desktop, the note opens above the tile, or flips near the bottom, so it does not hide the title below.

On a phone, the note stays inside the board frame.

The end-screen ledger reads top-down: Deeds already counted, then the veil line, then the total and rank at the bottom.

**Done when:**
- [ ] At 390 px, an open Crowded note closes on a tap outside it, and that tap does not select the site under the finger. The note stays inside the board frame.
- [ ] On desktop, the open note does not cover the tile title below it.
- [ ] On a setter win, the end screen shows Deeds already counted, then the veil line, then the total and rank at the bottom.

---

## Regressions (must still pass)

Pike handles screen and booklet checks. Nix handles play-state checks using Debug **Set site**, the VP setter, and `?seat=` links, with setups batched.

1. [Pike] The booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list jumps and never covers buttons. Every page shows `Edition v1.311`.
2. [Pike] Page 5 still has this Isolation block, word for word, with only the two new nightfall sentences added after it: "You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*."
3. [Pike] At 390 px, a tile reading `… · CROWDED ☾ Empties after dark` wraps but is never clipped, by day and After Dark.
4. [Nix] By day, using **Set site** so every populous site is Normal or Tense, there are exactly 15 `CROWDED` marks. Using **Set site**, Infested still hides the mark (The London Hospital or The Bank of England).
5. [Nix] Against you lines are unchanged: at Cross Bones Graveyard, alone, with 2 Hours left, `Against you: Isolated after dark, +1 Peril`. In Clear & Cold only (not After Dark): `Against you: Isolated in the cold, +1 Peril`. With a companion present: `Nothing is against you.`
6. [Nix] Encounter Close still only hides the dialog: Travel is blocked with `Finish the encounter first.`; Return to encounter reopens the same card; roll, Close, reopen, and the die is unchanged; a pending card survives a reload.
7. [Nix] Solo win with the VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil.
8. [Nix] Saves stay separate across slots and `?seat=` links. No Debug panel on the plain URL. Continue still loads a player save made on v1.308, v1.309 or v1.310.
9. [Nix] Watch: on a new game's first dawn, the opening-commission card must not bounce to Title.
10. [Nix] Lodging at West India Docks and London Bridge Terminus after dark costs and works exactly as in v1.310.
