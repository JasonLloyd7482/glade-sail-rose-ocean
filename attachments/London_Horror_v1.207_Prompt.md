# London Horror v1.207 — Weathered Parchment Tone

Set the title screen heading, footer and browser tab to **London Horror v1.207**, printed once. This is a quick visual-tone pass only: tone down the bright cream parchment on the drawn London map so it looks older, slightly darker, and more weathered to fit Victorian horror. Make the change, then run one quick visual check. Do not playtest the whole game. Rose's team will do the deep testing.

## Must change
1. **Darker, more weathered parchment on the London map.** Replace the bright cream parchment fill with a richer, aged sepia/tea-stained parchment tone (noticeably darker and warmer/more worn, with subtle aged edges or faint grain) so the map sits naturally on the dark oak table without glaring.
   - Keep all district labels, the Thames, and all five Mood gas-lamp states (warm gold, guttering, grey-blue, sick red, out) crisp and easy to read against the darker parchment.
   - Keep Dusk dimming clearly darker than daytime, with lit lamps still glowing warmly against the evening parchment.
   - Zero decorative grain or vignette layers may block clicks on any district or button.
   - Done when: Open Day 1 — the London map parchment is visibly darker and more weathered than v1.206's bright cream, every district label and lamp color remains high-contrast and legible, and Dusk (`Hours = 0`) still dims noticeably darker while keeping everything clickable.

If quick: stop Night Telegram from splitting abbreviations like `"St. Louis No. 1"` on `"No."`; make Save-slot **Erase** show a confirm dialog before wiping.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.207`.
2. All 5 Mood gas-lamp states, district detail + street line, and zero blocked clicks on the drawn map still work.
3. **The Morning Chronicle**, Tonight's Omen + Ward cancellation, Day-board HUD, and Win screen VP/Veil Holds breakdown still work.
4. Night Telegram, +4 cap (with blocked count), Breach pause, and mid-Telegram reload still work.
5. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
