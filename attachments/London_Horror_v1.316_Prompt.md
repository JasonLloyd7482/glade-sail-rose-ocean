# London Horror v1.316 — One Victory total, Hold your mind fixes, soot-ink moon (3 Musts)

**Goal:** Make every VP toast use one Victory total, the same number as the sidebar; fix Hold your mind's Peril stack, Full line and option layout; and draw the moon-strip ☾ in soot ink. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.316` on every booklet page. Tab, Title and footer each show `London Horror v1.316` exactly once. Only the stamps change in the booklet.

---

## MUST 1 — One Victory total

The net toast is always the sidebar Victory total, never the Deeds counter. One toast per cause that actually changes that total, then the net, always last. The same lines go to the log. Keep the v1.315 warning and break log line.

| Cause | Toast |
|---|---|
| Deed | `+[N] VP: [deed name]` |
| Seal | `+1 VP: a Seal on [thread name]` |
| Set broken | `−5 VP: your Casebook set is no longer complete` |
| Shillings band | `+1 VP: shillings` or `−1 VP: shillings` |
| Anything else | `−[N] VP: [cause in plain words]` |
| Net (always last) | `VP [sidebar old] → [sidebar new]` |

Shillings toast only when they cross a 5-shilling band (1 VP per 5 shillings). Do not toast a shilling move that does not change VP. Other sidebar causes that change Victory also get their own toast.

A broken Casebook set costs exactly 5, once. Casebooks VP is 5 × the fewest of any one Evidence kind (T, F, A, C), recomputed fresh from the current bag every time, with no stale flag. If a later piece restores a set, +5 may return. The −5 is never taken from Deeds, and a broken set does not score at the end.

The end-screen ledger row `Infamy costs −[N] VP` shows −N in the right-hand column, like other rows. After Debug **Set score**, that Infamy row must not vanish. Deeds must not cap at +20: Debug-set deeds and earned deeds both count.

**Done when:**
- [ ] On a Day 1 start whose sidebar already shows Shillings +1 and Survivor +3 (Victory 4), answering A Rare Opportunity toasts `+2 VP: A Rare Opportunity is answered.` then `VP 4 → 6`.
- [ ] With a complete set (each kind at least 1; Victory 9 from Casebooks +5, Shillings +1, Survivor +3, deeds 0), spend the last Arcane answering A Strange Phenomenon. Toasts include `−5 VP: your Casebook set is no longer complete`, `+3 VP: A Strange Phenomenon is answered.`, and `+1 VP: a Seal on [thread name]`, then `VP 9 → 8`. The sidebar shows deeds 3 (not −2), Casebooks gone, Seal +1, and Victory 8. Debug may be used to set the bag.
- [ ] Spending 1s from 5s to 4s toasts `−1 VP: shillings` and a net that matches the sidebar. A shilling move that does not cross a band is silent.
- [ ] Use **Set Standing/Infamy**, then **Set score** 20, then **End voyage now**: the Infamy row is still there, reading `Infamy costs −[N] VP` with −N in the right-hand column. Deeds shows the full sum, not capped at +20.

---

## MUST 2 — Hold your mind fixes

Change only the encounter drawn on landing at Thames Foreshore, titled Hold your mind, whose two options are Hold your mind and Look away and wade on, and whose Fail splits a loss of 2 between Health and Sanity. If more than one card matches, change none and say so in your reply. Do not change any other card, even one that shares the title.

On this landing only, Tense, Foe present and The drowning dream add no Peril. Strain still applies, and the seen-before easing stays. Isolation is as shipped: Isolated Complicated is −2 Sanity; B still costs exactly 1 Sanity, Isolated or not. Do not change Tense or Foe on any other card.

The odds line names every modifier that still applies (Strain, *You know that voice now*). There are no hidden +1s. Tense, Foe present and The drowning dream do not appear on this card's odds line or Against you.

A Full Success still grants +1 XP and +1 Reagent, and shows *the mud gives something up*.

Isolated Complicated stays −2 Sanity, and the result reads exactly `−2 Sanity (card −1, −1 more for being alone)`. Use the same pattern wherever Isolation adds to a loss on this card (Fail included).

On Isolated Fail, the 2 Health option costs 2 Health only. Isolation's +1 applies only when Sanity is lost (1 Health and 1 Sanity becomes 1 Health and 2 Sanity; 2 Sanity becomes 3).

Each option shows its short name in small caps (`Hold your mind` / `Look away and wade on`), with the locked line in italic beneath. The card's flavour line is not repeated as A's heading.

> Hold your mind. The tide says your name in your own voice.

> Look away and wade on. It costs you a little, and nothing more.

B shows `No roll. Costs 1 Sanity. No reward.` with no success or Full wording.

**Done when:**
- [ ] By day, a WIL 7 character with no Strain shows 6/2/4 in 12 on A, and the odds line does not list Tense or Foe. A WIL 6 character with no Strain shows 5/2/5. Every remaining modifier is named on the odds line.
- [ ] A Full Success shows *the mud gives something up*. Isolated Complicated resolves at −2 Sanity and says why. Isolated Fail, 2 Health, costs 2 Health only. B still costs exactly 1 Sanity, Isolated or not.
- [ ] Each option's heading is the short name in small caps, not the flavour line, with the locked line in italic beneath. B shows `No roll. Costs 1 Sanity. No reward.` and no Full wording.
- [ ] If Debug **Move to site** or **Set site** onto the Foreshore can draw the card, use that. If not, leave those controls; use **Re-arm site**, then travel, and the card still appears.

---

## MUST 3 — Moon-strip ☾ in soot ink

Inside the moon strip only, draw the ☾ in the strip's soot ink. The tile mark stays copper. Do not move the Thames band; a shift of about 30 px when a top-row strip makes one district taller is accepted.

**Done when:**
- [ ] Open a moon strip: the ☾ inside the strip is soot ink, and the tile's moon mark is still copper.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list covers no buttons. Every page shows `Edition v1.316`. Tab, Title and footer each show `London Horror v1.316` once.
2. [Pike] Open the Limehouse strip: West India Docks' name and `CROWDED` line stay fully visible, and the strip stays inside the frame. One tap on Bethlem's `CROWDED` switches strips, and tapping `CROWDED` never selects the site. Only the opened district box grows.
3. [Pike] At 390 px, with Harley Street's strip open, a tap on The Carlton Club's title only folds, opens nothing and selects nothing. The end-screen ledger, This Run and rank wrap without clipping, and *The veil holds* is last before the gold rule.
4. [Nix] By day, using **Set site**, there are exactly 15 `CROWDED` marks. With 2 Hours left, 10 remain and the moon still shows on the five emptied sites. Moon strips still open the moon note.
5. [Nix] On the Search card, both `Full:` lines end at `West India Docks yields.` A paying Full Success shows the toast `+1 Evidence: you braved the dark` above the result modal, and the exact log with the real kind.
6. [Nix] Discovery and encounter Close still only hide the card: Travel is blocked with `Finish the encounter first.`; Return reopens the same card; a pending card survives a reload; Hours and Evidence are paid once.
7. [Nix] **Re-arm site** / **Reset daily bonus** still work. The plain URL has no Debug panel.
8. [Nix] Solo win with the VP setter: set 74 → 79 Lantern-Bearer; set 75 → 80 Legend of the Veil.
9. [Nix] Saves stay separate across slots and `?seat=` links. Continue on the plain URL loads Slot 1, the v1.315 plain seed `Seed Nix`. Lodging at West India Docks after dark is unchanged.
