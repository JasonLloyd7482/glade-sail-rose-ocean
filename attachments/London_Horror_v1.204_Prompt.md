# London Horror v1.204 — The Morning Chronicle, HUD, and Pacing

Set the title screen heading, footer and browser tab to **London Horror v1.204**, printed once. This pass adds the **Morning Chronicle** Dawn paper, **HUD upgrades** (VP ledger, Terror gauge, Pass-the-day odds), and **front-loaded night pacing**. Make each change, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must build
1. **The Morning Chronicle (Dawn paper).** Replace the plain Dawn notice with a printed **Morning Chronicle** page each morning (never called Evening Standard, and never mentioning the Ten Bells) showing:
   - A **rumour headline** that escalates in dread across the Days and Acts.
   - Any **live crises** with their available **Answers**.
   - **Underdog's Grace** at Dawn on **Day 4** and **Day 7** (when the investigator qualifies, print it clearly in the paper and apply its relief).
   - **Tonight's Omen**, naming the specific London Site that will worsen tonight. If the player places a **Ward** on that named Site during the Day, the Omen is stopped that night and logged cleanly in the Night Telegram.
   - Done when: Open Dawn on Day 1, Day 4, and Day 7 (using Debug Jump to Day) — each Dawn shows **The Morning Chronicle** with a distinct rumour headline, any live crises, Underdog's Grace on Days 4 and 7 when eligible, and **Tonight's Omen** naming a real Site. Warding that named Site cancels its Omen worsening that night.
2. **HUD: VP ledger, Terror gauge with notches, and Pass-the-day odds.**
   - Add a compact **VP ledger** to the HUD showing current victory points and their breakdown, including **Veil Holds** scoring when the player wins.
   - Upgrade the **Terror gauge** (0–15) with clear visual notches at **8** and **12**.
   - On the **Pass the day** button (or right beside it), show tonight's odds in plain words (safe vs exposed lodging, Tonight's Omen status, and night-roll risk).
   - Done when: On the main Day board, the VP ledger is visible and updates when VP changes; the Terror bar clearly marks **8** and **12**; **Pass the day** shows plain-English tonight's odds that update if you secure lodging or Ward the Omen site.
3. **Front-loaded pacing and +4 per-night Terror cap.**
   - Remove any artificial Act II or Act III Terror floor.
   - Shift early pressure into **Nights 1–5** (via Tonight's Omen and early threats) so dread builds steadily from Night 1 rather than staying flat until a sudden Night 6 spike.
   - Cap total Terror gained in any single Night at **+4** (note on the Night Telegram if the cap prevented extra Terror that night).
   - Done when: Even on a heavy Night 6 with a Calamity plus Breach/Omen triggers (testable via Debug), total Terror gained in that single night never exceeds **+4**, and Nights 1–5 show active Omen/night pressure.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.204`.
2. District-specific Encounter decks, tailored result prose (story first, cost second, zero generic fallbacks), and plain odds line + **Show the roll** still work.
3. Night Telegram still shows one dispatch page per night, pauses on Breach choices before **Read & Rise**, and restores cleanly on reload.
4. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
5. All 3 player save slots, private `?seat=` saves, Safe lodging + Escape, Slip away, and per-site actions still work.
