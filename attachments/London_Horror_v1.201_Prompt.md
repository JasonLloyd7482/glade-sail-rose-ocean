# London Horror v1.201 — The Night Telegram and Tester Debug Panel

Set the title screen heading, footer and browser tab to **London Horror v1.201**, printed once. This pass adds two things only: the one-page **Night Telegram** and a hidden **tester debug panel** for `?seat=` links. Make each change, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must build
1. **The Night Telegram (one page per night).** Replace the 8–10 click-through Night cards with a single **Night Telegram** dispatch page for the night:
   - List every night event in order: Night Roll, Omens, Site Changes, Breaches, and Calamities.
   - Every Terror change shows its exact amount and reason on its own line (e.g. `+1 Terror — Night Roll (2)`), matching the Terror side panel.
   - On nights where Terror does not rise, print `The city is quiet.` on its own line with a full stop at the bottom (never on a rise night).
   - Announce each site turning corrupted once, on the night it turns, with consistent wording (combine two changes on one site into one sentence, e.g. `Belgravia is now blighted and infested.`).
   - **Breach pause:** Stop at any Breach line until the player picks where it spreads. Show the rest of the dispatch and the **Read & Rise** button only after all Breach choices are made.
   - Reloading during the Night Telegram restores the same dispatch without re-rolling or repeating Terror changes.
   - Done when: Pass a Day into Night — one Night Telegram appears instead of 8–10 cards, with Terror lines matching the side panel. On a Breach night, it stops at the Breach choice and withholds **Read & Rise** until chosen; clicking **Read & Rise** opens Dawn cleanly.
2. **Hidden Tester Debug Panel (`?seat=` only).** When the URL includes `?seat=<name>`, show a small collapsible **Debug** button in the corner (never shown on normal URLs without `?seat=`, and never mentioned in Help). Inside it, provide four quick controls:
   - **Jump to Day** (1–9) and **Phase** (Dawn, Day, Night).
   - **Set stats** (Health, Sanity, Shillings, Hours left, Terror).
   - **Skip remaining hours / Trigger Night** (sets Hours to 0 or goes straight to Pass the day).
   - **Set a Site's state** (Calm, Tense, Blighted, Infested, Corrupted) and **Move to Site**.
   - Done when: Open the normal URL — no Debug button exists. Open with `?seat=test` — Debug appears, lets you jump to Day 5, set Terror to 6, and set Hours to 0, updating the board immediately.

If quick: keep negative modifiers like `Fog -2` out of `"For you"` on test breakdowns; do not offer `Ancient Amulet` again in the Rookery Market if already owned.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.201`.
2. Safe lodging recovery still opens before Night, and Escape never skips recovery or leaves a blank card.
3. All 3 player save slots, private `?seat=` saves, Continue, Discard draft, Delete, and Overwrite confirms still work.
4. Finished games still free their save slot with no stale Continue.
5. Night Roll table still matches Help (1–2 Terror +1; 3 Terror +1 + Dream Vision; 4 a lodging site worsens; 5–20 quiet).
6. Slip away (Stealth 4+, once per day) still offers on landing Encounters and never on Manifestations.
7. Site actions still track per site, and arrival Encounters never mark them already used today.
