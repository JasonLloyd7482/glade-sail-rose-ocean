# London Horror v1.206 — The Drawn Map and Its Lamps

Set the title screen heading, footer and browser tab to **London Horror v1.206**, printed once. This pass upgrades the London board into a drawn tabletop parchment map with Mood gas-lamps and dusk lighting. Every visual layer must leave all map shapes and buttons cleanly tappable. Make each change, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must build
1. **Parchment London map on a dark oak table.** Present the London board as a drawn parchment map resting on a dark oak tabletop, with the Thames curving across it and every London district/Site rendered as a distinct, tappable shape with a readable label and clear marker for the investigator's current location. No decorative overlay may block clicks on any district or button.
   - Done when: Open Day 1 on the main board — London renders as a parchment map on dark oak with the Thames and clickable district shapes. Clicking any district selects it cleanly and allows Travel or inspecting actions with zero blocked clicks.
2. **District gas-lamps showing Mood, one effect line, and a street line.** Give each district on the map a visible gas-lamp whose light reflects its current Mood/state:
   - **Warm gold** (Calm / Sanctified)
   - **Guttering** (Tense)
   - **Grey-blue** (Blighted)
   - **Sick red** (Infested)
   - **Out** (Corrupted — unlit)
   Tapping any district displays its **Mood name**, its **one short mechanical effect line** (for example: Corrupted costs Sanity at night; Sanctified cancels 1 Omen or Breach Terror, shown on its own line; do not add a Fearful draw-2-keep-1 rule), and a **one-line street detail** unique to that district, alongside its Travel/Action buttons.
   - Done when: Using Debug (`?seat=test`), set different sites to Calm, Tense, Blighted, Infested, and Corrupted — each district's lamp visibly matches its state (gold, guttering, grey-blue, sick red, out). Tapping a district shows its Mood name, its one effect line, and a street line, and Travel/Actions remain clickable.
3. **Dusk dimming.** When the day reaches Dusk / After Dark (e.g. 0 hours left or dusk threshold), dim the tabletop lamp so the dark oak table and parchment fall into evening shadow while the lit district lamps remain glowing on the map. All text, map shapes, and action buttons stay legible and clickable.
   - Done when: Use Debug to set Hours to 0 (or spend hours down to dusk) — the table/parchment visibly dims into dusk while district lamps stay lit, and every district and button remains easy to read and click.

If quick: include the `"Terror stands at…"` line consistently on Day 4's Morning Chronicle (matching Days 1–2).

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.206`.
2. Win screen still shows the non-zero final VP total and itemized breakdown (including Survivor, The veil holds, and Shillings/Deeds).
3. **The Morning Chronicle** Dawn paper, Tonight's Omen + Ward cancellation, HUD VP ledger, Terror gauge (8 & 12 notches), and **Pass the day** plain odds still work.
4. Night Telegram one-page dispatch, +4 per-night Terror cap (with blocked count), Breach pause, and reload safety still work.
5. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
6. District Encounter decks, tailored result prose, plain odds + **Show the roll**, and all 3 save slots still work.
