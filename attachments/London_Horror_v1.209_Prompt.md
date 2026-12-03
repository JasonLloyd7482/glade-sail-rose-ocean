# London Horror v1.209 — Title-Screen Illustrated Instructions Booklet

Set the title screen heading, footer and browser tab to **London Horror v1.209**, printed once. This pass adds a non-interactive, paged, illustrated **Instructions** booklet on the Title screen. Make each change, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must build
1. **Title-screen Instructions button & 1856 field manual shell.** Add an **Instructions** button on the Title screen opening a non-interactive, paged booklet styled like a worn 1856 field manual on the dark oak table:
   - Still, high-contrast parchment page with sepia serif headings and thin brass rules (no fog, vignette, or flickering lamps over text).
   - Top bar: **Page X of 7** and **Close** (Back to Title).
   - Fixed bottom bar: **Previous Page** and **Next Page** buttons (Previous disabled on Page 1; Next disabled on Page 7; each page fits cleanly without a long scroll wall).
   - Footer stamp: **Edition v1.209** (read from the game's version constant so future updates stay synced).
   - Done when: Click **Instructions** on Title — Page 1 of 7 opens cleanly, **Previous Page** is disabled, **Next Page** steps cleanly through Pages 1–7 and back, **Close** returns to Title, and **Edition v1.209** shows in the footer.
2. **7 clear pages with live-styled UI diagrams & numbered info bubbles.** Write plain, scannable rules first, plus one short Victorian archivist margin note per page, threading one tiny investigator's first-day case across the examples. On Pages 2–6, draw simplified miniature UI diagrams directly using the game's real colors, icons, and labels, marked with small brass numbered pins (**1, 2, 3…**) paired with a keyed list of short 1–2 sentence info bubbles beside or below the diagram so nothing overlaps:
   - **Page 1 — Goal & The Nine Nights:** Survive 9 Days (3 Acts) before Terror hits 15 while earning Victory Points.
   - **Page 2 — Your Investigator, Hours & Strain:** Annotated HUD diagram (Health, Sanity, Shillings, daily Hours 7 solo / 6 multiplayer, Strain −2 on back-to-back same Primary/Skill tests).
   - **Page 3 — The London Map, Mood Lamps & Rituals:** Annotated map & real lamp legend (Warm gold = Calm/Sanctified, Guttering = Tense, Grey-blue = Blighted, Sick red = Infested, Out = Corrupted), tapping districts, Travel, Site Actions, and Rituals (Ward 1R, Cleanse 2R, Great Cleansing 3R + 1 Arcane).
   - **Page 4 — Reading a Roll & Odds:** Annotated Encounter test card (plain odds line, **Show the roll**, 1d12 + Peril vs Score: beat = Full Success, tie/miss by 1 = Complicated, miss by 2+ = Fail, Slip away).
   - **Page 5 — Nightfall, Lodging & The Night Telegram:** Annotated Pass-the-day & Night Telegram diagram (Safe vs Exposed lodging, Tonight's Omen & Warding it, +4 per-night Terror cap, Breach pause, **Read & Rise**).
   - **Page 6 — The Morning Chronicle & Rising Dread:** Annotated Morning Chronicle & Terror gauge (rumours, live Crises + Answers, Underdog's Grace on Days 4 & 7, Terror notches **8** +1 Peril and **12** +2 Peril).
   - **Page 7 — Winning, Scoring & Playing Smart:** Compact VP overview (Survivor, The veil holds, Shillings, Deeds), smart-play tips, note that full lookup tables live in in-game **Help**, and a one-line atmospheric push into Day 1.
   - Done when: Every page 1–7 renders cleanly with heading, archivist note, concise rules, and (Pages 2–6) a readable live-styled diagram whose numbered pins match its keyed callout bubbles, with zero overlapping text.

If quick: stop Night Telegram from splitting abbreviations like `"St. Louis No. 1"` on `"No."`; make Save-slot **Erase** show a confirm dialog before wiping.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.209`.
2. Drawn parchment London map on dark oak, all 5 Mood gas-lamps, district detail + street line, and dusk dimming still work with zero blocked clicks.
3. **The Morning Chronicle**, Omen + Ward, Day-board HUD (VP ledger, Terror 8 & 12 notches, **Pass the day** odds), and Win screen VP/Veil Holds breakdown still work.
4. Night Telegram, +4 cap (with blocked count), Breach pause, and mid-Telegram reload still work.
5. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs, Help, or Instructions.
6. District Encounter decks, tailored prose, plain odds + **Show the roll**, and all 3 save slots still work.
