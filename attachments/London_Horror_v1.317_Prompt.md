# London Horror v1.317 — B's no-test log, Debug Evidence setter (2 Musts)

**Goal:** Stop Look away and wade on from being written as a Full Success, and add a seat-only Debug Evidence setter so a Casebook break can be checked. Do not change game math or any page text this prompt does not name, except as these Musts say.

Stamp `Edition v1.317` on every booklet page. Tab, Title and footer each show `London Horror v1.317` exactly once. Only the stamps change in the booklet.

---

## MUST 1 — Look away is never a success

When the player chooses **Look away and wade on**, every place that outcome is written — the result modal, the journal, the log, and any toast — uses no-test wording. Nothing on the B path is routed through the success-tier text. Do not write `Full Success`, `Full`, `It succeeds`, or any other success wording on that path.

The journal and log line is, word for word:

> Hold your mind — Looked away. −1 Sanity.

Use the same minus sign (−) as the result modal, not a hyphen.

The result modal still shows `No roll. Costs 1 Sanity. No reward.` B still costs exactly 1 Sanity, Isolated or not. Do not change option A, the odds, or any other card.

**Done when:**
- [ ] On a `?seat=` link: Debug **Set site** to the Thames Foreshore, **Re-arm site**, **Move to site** to West India Docks, then Travel to the Thames Foreshore; **Re-arm site** and travel again until Hold your mind is drawn. Choose Look away and wade on. The result modal still shows `No roll. Costs 1 Sanity. No reward.` and has no success or Full wording. The journal and the log each read `Hold your mind — Looked away. −1 Sanity.` Nothing on the B path, including any toast, says Full Success or uses success-tier text.
- [ ] Do it again while Isolated: same modal, same journal line, Sanity drops by exactly 1. Reload the page: the journal line is unchanged.

---

## MUST 2 — Debug Evidence setter

Hidden `?seat=` Debug only, never on the plain URL: add an Evidence setter with counts for **Testimony**, **Forensic**, **Arcane**, and **Chart**, and a **Set** button. Counts are whole numbers 0–9. Set only changes the counts and recomputes the sidebar. It shows no VP toast, and it does not move Hours or the Day, run an event, or touch a pending card. It never touches plain-URL saves, never writes a Debug flag, and never appears or works on the plain URL.

**Done when:**
- [ ] On a `?seat=` link, set exactly 1 of each kind and press **Set**: the sidebar shows Casebooks +5. Spend one piece in play (for example, answer a card that costs Arcane): there is exactly one toast `−5 VP: your Casebook set is no longer complete`, and the `VP [old] → [new]` line matches the sidebar. **End voyage now** shows no Casebooks points in the ledger.
- [ ] The plain URL has no Debug panel, and Continue loads the plain save unchanged.

---

## Regressions (must still pass)

Pike: screen and booklet. Nix: play states via Debug on `?seat=` links.

1. [Pike] Booklet still has 8 pages, `Page X of 8`; Previous is disabled on Page 1, Next on Page 8; the page list covers no buttons. Every page shows `Edition v1.317`. Tab, Title and footer each show `London Horror v1.317` once.
2. [Pike] At 390 px, the Hold your mind card (A and B, including B's no-test line) wraps and is never clipped.
3. [Pike] After **Set Standing/Infamy** and **End voyage now**, the ledger still shows `Infamy costs −[N] VP` with −N in the right-hand column, above *The veil holds*.
4. [Nix] Using the Evidence setter, set Arcane to exactly 1 and the other three kinds as needed for a complete set, then **Set site** plus **Re-arm site** to draw A Strange Phenomenon. Spend the last Arcane answering it. Toasts include `−5 VP: your Casebook set is no longer complete`, `+3 VP: A Strange Phenomenon is answered.`, and `+1 VP: a Seal on [thread name]` if a Seal is earned. The net line reads `VP [sidebar before] → [sidebar after]`. Casebooks drops by exactly 5, once, and that −5 is not taken from Deeds.
5. [Nix] On Hold your mind, a Full Success on A still shows *the mud gives something up*. B still costs exactly 1 Sanity, Isolated or not. Isolated Complicated still reads `−2 Sanity (card −1, −1 more for being alone)`.
6. [Nix] The plain URL has no Debug panel.
