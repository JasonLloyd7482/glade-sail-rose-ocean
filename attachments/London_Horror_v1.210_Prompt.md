# London Horror v1.210 — Deeper Instructions, In-Game Manual Button & Seamless Gothic Backgrounds

Set the title screen heading, footer and browser tab to **London Horror v1.210**, printed once. This pass upgrades the 7-page Instructions booklet for brand-new players, adds an in-game Manual button on the main board, and replaces the flat striped widescreen background with two seamless Victorian gothic textures (attached alongside this prompt). Make each change, then run one quick check per Must. Do not playtest the whole game. Rose and Dylan will verify.

## Must build
1. **Replace the flat striped widescreen background with the two attached seamless textures.**
   - **Title screen & Instructions booklet background:** Use the attached **Aged Victorian Damask Wallpaper** (`01-victorian-damask`) tiled seamlessly behind the Title screen and the Instructions booklet.
   - **Live London Board background:** Use the attached **Dark Worn Oak Tabletop Planks** (`02-worn-oak-tabletop`) tiled seamlessly behind the live London map and HUD at all monitor sizes (replacing the flat vertical pinstripes).
   - Keep a subtle edge vignette if helpful so the board feels grounded on the desk, and never let any background layer block clicks or lower text contrast.
   - Done when: View the Title screen, Instructions booklet, and live Day 1 board at widescreen resolution — zero flat pinstripes remain; Title/Instructions sit over seamless Victorian damask, and the live board sits over seamless dark worn oak planks.
2. **In-game Manual button on the main game screen.** Add a small, quiet brass-bordered **`?` Manual** button right beside **`THE WORLD`** at the top-right of the map header (matching its height and dark-bronze style). Clicking it opens the 7-page Instructions booklet right over the current run; clicking **Close** returns straight to your active game with zero lost progress.
   - Done when: During an active Day 1 run, click **`?` Manual** beside **`THE WORLD`** — the Instructions booklet opens cleanly at `Edition v1.210`; step a couple pages and click **Close** — you are right back on Day 1 with all stats and progress intact.
3. **Deeper, clearer Instructions pages & recognizable mini UI diagrams.** Upgrade all 7 pages while keeping each page still, high-contrast, and zero-scroll (update footer to **Edition v1.210**):
   - **Recognizable mini UI frames (Pages 2–6):** Replace identical stacked black text bars with true miniature frames of the real UI — Page 2: side-by-side Health/Sanity/Terror stat boxes; Page 3: dark map site plates + real gas-lamp colors; Page 4: mini Encounter test card; Page 5: mini Night Telegram slip; Page 6: mini Morning Chronicle + copper-notched Terror gauge. Bump up the 2-column keyed legend font size slightly so it reads comfortably on smaller screens.
   - **Newcomer-friendly clarity (using the lower space cleanly):**
     - **Page 1:** Add a simple 4-step **One Day Loop** strip (`Dawn: Chronicle` → `Day: Spend Hours` → `Dusk: Lamps Dim` → `Night: Telegram`), explain in one line what an **Act** (3 Days) and **Terror** (0–15 doom clock) are, and note that full lookup tables live in in-game **Help**.
     - **Page 2:** Explain what happens if **Sanity hits 0** (matching Health 0), and phrase **Strain** in plain English (*"two tests using the same stat or skill in a row"*).
     - **Page 4 (critical clarity fix):** Replace *"Beat the Score"* with **"Roll low: d12 + Peril below your Score = Full Success"**, tie `"costly"` = `"Complicated"`, gloss `Primary`, `Skill`, `Peril`, and `Score` in one line, and add a 1-line worked roll example.
     - **Pages 3, 5 & 6:** Briefly gloss `Reagent` (bought at Market) / `Arcane`, `Omen`, `Breach` (spreads to a neighboring site), and `Underdog's Grace` in plain English.
     - **Page 7:** Add a compact **VP Ledger** mini-box (Survivor, The veil holds, Shillings, Deeds with brief examples of what counts).
   - Done when: Step Pages 1–7 from both Title and the in-game **`?` Manual** button — every page shows `Edition v1.210`, readable mini UI diagrams, larger legend text, Page 1 Day Loop, Page 4 roll-low rule + worked example, and Page 7 VP Ledger box, with zero clipping or scroll walls.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.210`.
2. Unified dark site detail card, cooler ash-umber daytime parchment, muted slate-blue Thames, 5 Mood gas-lamps, dusty rose-red sub-lines, and Dusk dimming still work with zero blocked clicks.
3. **The Morning Chronicle**, Omen + Ward, Day-board HUD, and Win screen VP/Veil Holds breakdown still work.
4. Night Telegram, +4 cap (with blocked count), Breach pause, mid-Telegram reload, and finished game freeing its slot still work.
5. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs, Help, or Instructions.
