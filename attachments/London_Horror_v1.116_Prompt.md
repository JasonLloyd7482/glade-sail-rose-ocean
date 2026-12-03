# London Horror v1.116 — Actions and Costs

Set the title screen heading, footer and browser tab to **London Horror v1.116**, printed once. This pass fixes action costs and site actions only. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix
1. **Rare Opportunity and Thread Tugs.** Answer Rare Opportunity opens a confirm window, like Answer Riot, and spends nothing on open. Thread Tugs still costs 2 hours, logged once in those words.
   Done when: At West India Docks, with a Rare Opportunity live, click Answer ("4s and 1 hour") — a window opens with no spend; close, still no spend; confirm, 4s and 1 hour are spent and logged once. Separately, Day 1 with 7 hours, open Thread Tugs and confirm — one log line ("spends 2 hours. Hours left 5."), not a second "−2 hours" line.
2. **Confront costs.** Confront and each approach button show their hour cost. Charge exactly that total, not a second hidden hour. If Confront says "Spend an hour", the whole Confront costs 1 hour unless an approach button says otherwise.
   Done when: At Greenwich or the Rookery, with a Fog-Wraith present, click Confront, then Ward it. If Confront promised 1 hour, exactly 1 hour is spent and the log matches. Approach buttons show their cost.
3. **Site actions and the Ancient Amulet.** An arrival Encounter does not mark the site's action as already used. Buying the Ancient Amulet works.
   Done when: Travel from Bethlem to the Thames Foreshore, resolve the arrival Encounter — Mudlarking is available, not greyed as "already used today". The same at West India Docks for the Docks action. In the Rookery Market, click Ancient Amulet (5s) — the item is gained, 5s are spent, and the log records the purchase.

If quick: cost lines in the log print once, not twice; the Great Cleansing fail preview matches Help (−3 Sanity, not −4); after a failed Cleanse, do not say the site was already cleansed today; options marked "No test" do not list Fail or Complicated outcomes.

## Do not regress
1. Title version printed once in the heading, footer and tab.
2. Opening the Whispering Gallery, the Train or Answer Riot still spends nothing.
3. The Vicar, Market and Sacred labels on ritual and stall buttons stay as they are.
4. Hire still works, and Travel still shows its cost on every destination.
5. A finished game still frees its slot, with no stale Continue.
6. Delete and Overwrite still confirm; Cancel leaves the slot unchanged.
