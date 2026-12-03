# London Horror v1.117 — Site Actions and Ancient Amulet

Set the title screen heading, footer and browser tab to **London Horror v1.117**, printed once. This pass fixes only the two misses from v1.116: site actions getting locked early, and the Ancient Amulet missing from the Rookery Market. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix
1. **Site actions track per site, and arrival Encounters never use them up.** Using a site's action at one site (such as Mudlarking at the Thames Foreshore) must not mark another site's action (such as Manifests & Imports at West India Docks) as "already used today". Resolving an arrival Encounter at any site — including West India Docks — must never mark that site's action as used.
   Done when: Start Day 1 at West India Docks without using Manifests & Imports → travel to the Thames Foreshore → resolve the arrival Encounter → use Mudlarking → travel back to West India Docks → resolve any arrival Encounter there. Manifests & Imports is still available to use, not greyed out as "already used today". After you actually use Manifests & Imports, it then shows as already used today.
2. **Ancient Amulet is available in the Rookery Market, and stall items do not duplicate.** Ensure the Ancient Amulet (5s) is in the Rookery Market stock and can be purchased cleanly. A single day's Rookery Market stall must never list the same item twice (for example, two Sword-Canes on the same day).
   Done when: Open the Rookery Market — all listed items are distinct (no duplicates). When Ancient Amulet (5s) is shown, click it with at least 5s — the investigator gains the Ancient Amulet, 5s are spent, and the log records the purchase once. (To make this reliable to test, include Ancient Amulet in the Rookery Market stock on Day 1 or keep it as a standing item in the stall.)

If quick: show the hour cost on the Doom action button and its approach buttons (just like Confront), and print "is cleansed." once instead of twice on a successful Cleanse.

## Do not regress
1. Title version printed once in the heading, footer and tab.
2. Answer Rare Opportunity still opens a confirm window with no spend on open or close, and spends 4s and 1 hour logged once on confirm.
3. Thread Tugs still costs 2 hours logged once, with no duplicate cost line.
4. Confront and its approach buttons still show their hour cost and charge that exact total.
5. "The city is quiet." still shows only on nights where Terror does not rise, and corruption is announced once on the night a site turns.
6. The naming step still asks "What is your name?".
7. Finished games still free their save slot, and Delete/Overwrite still confirm.
