# London Horror v1.208 — Map and Site Card Visual Polish

Set the title screen heading, footer and browser tab to **London Horror v1.208**, printed once. This is a quick visual-polish pass based on Art & UI review of v1.207: lock the daytime palette into a cooler, almost-monotone Victorian gothic tone, unify the bottom site detail card, and improve red sub-line legibility. Make each change, then run one quick visual check. Do not playtest the whole game. Rose and Dylan will verify.

## Must change
1. **Unify the bottom site detail card (no bright cream box).** Replace the bright cream background on the bottom selected-site detail card (for example, `"THE LONDON HOSPITAL"` panel below the map) with dark charcoal and warm cream ink matching the right-hand HUD panel — or a deeply weathered dark-sepia card that dims smoothly at Dusk — so it never acts like a bright white/cream rectangle under the dark board.
   - Done when: Select any district in both daytime and Dusk (`Hours = 0`) — the bottom site detail card blends seamlessly with the dark tabletop and HUD, with crisp, high-contrast text and buttons.
2. **Cooler, slightly darker daytime parchment & slate-blue Thames.** Pull the daytime map parchment roughly 10–15% darker and cooler (toward aged ash-umber rather than warm kraft-tan), and mute the daytime Thames ribbon toward a darker slate-blue so daytime matches Dusk's cohesive, almost-monotone gothic look. Keep Dusk (`Hours = 0`) noticeably darker than daytime with glowing lamps.
   - Done when: Open Day 1 — daytime parchment reads as aged ash-umber with a muted slate-blue Thames, all district labels and all 5 Mood gas-lamps stay crisp (with Tense clearly distinct from Calm), and Dusk still dims noticeably darker.
3. **Readable crimson Pressure sub-lines & clear daytime location border.**
   - Lift the dark crimson Pressure/event sub-lines on site plates (such as `"Riot at the Brink"` or `"The Drowned Prophet"`) to a slightly brighter, dusty muted rose-red so they read effortlessly on dark plates without losing their gothic tone.
   - Make the gold current-location border clearly visible in daytime as well as Dusk.
   - Done when: View a site plate with a Pressure/event sub-line and the investigator's current site in daytime — the rose-red sub-line is immediately legible and the gold current-location border stands out cleanly.

If quick: mute the bright white scrollbar next to the right-hand HUD panel into dark bronze/charcoal; stop Night Telegram from splitting abbreviations like `"St. Louis No. 1"` on `"No."`.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.208`.
2. Zero decorative overlays blocking clicks on any district, Travel, Ritual, or Pass the day button.
3. All 5 Mood gas-lamp states, district detail + street line, and Dusk dimming still work.
4. **The Morning Chronicle**, Omen + Ward, Day-board HUD, Win screen VP/Veil Holds, Night Telegram (+4 cap, Breach pause, reload), and hidden `?seat=` Debug panel (absent on normal URL/Help) still work.
