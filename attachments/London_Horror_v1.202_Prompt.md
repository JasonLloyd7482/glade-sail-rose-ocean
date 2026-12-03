# London Horror v1.202 — Cards That Speak Where You Stand

Set the title screen heading, footer and browser tab to **London Horror v1.202**, printed once. This pass upgrades Encounters and pre-roll readability only: district-specific Encounter decks, tailored result text (result first, cost second), and a plain-English odds line before every roll. Make each change, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must build
1. **District-specific Encounter decks.** Encounters draw from a deck belonging to the investigator's current district/site, so each district has its own grounded London scenes (for example, mudlarks and tide-lines at the Thames Foreshore; manifests and cargo at West India Docks; back alleys and fences in The Rookery; parlours and carriages in Belgravia; wards and bells at Bethlem; instruments and fog at Greenwich). Never draw an Encounter written for another district.
   - Done when: Trigger Encounters at two different districts (e.g. Thames Foreshore and The Rookery) — each Encounter's title and scene text clearly belong to that district, not a generic or mismatched district.
2. **Tailored Encounter results — result first, cost second.** Every Encounter choice has its own written outcome line for **Full Success**, **Complicated Success**, **Failure**, and **After Dark** (when resolved late/at dusk), rather than generic fallback text. On the result card, always show the story outcome first, then the mechanical gain or cost underneath.
   - Done when: Resolve an Encounter on Full Success and another on Complicated Success or Failure — the result card prints a specific story line matching that Encounter first, followed by the stat/item/hour change below it.
3. **Plain odds line before every roll.** On every Encounter, Confrontation, and Doom test choice, display one plain-English odds line before the player rolls (for example: `Clean success 6 in 12, costly 2 in 12, fail 4 in 12.`). Tuck the full stat, skill, and modifier breakdown behind a collapsible **Show the roll** toggle so the card stays clean until opened.
   - Done when: Open any Encounter or Confrontation test — a plain odds line (out of 12, or matching the roll's exact chances) is visible immediately without expanding anything; clicking **Show the roll** reveals the full modifier breakdown.

If quick: list negative modifiers (`Wounded −1`, `Fog −2`, `Strain −2`) under `"Against you"` inside **Show the roll**; keep Night Telegram sections in order (Night Roll, Omens, Site Changes, Breaches, Calamities) without splitting Site Changes into two blocks.

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.202`.
2. Night Telegram still shows one dispatch page per night, pauses on Breach choices before **Read & Rise**, and restores cleanly on reload.
3. Hidden `?seat=` Debug panel still appears only on `?seat=` URLs and never on normal URLs or in Help.
4. All 3 player save slots, private `?seat=` saves, Continue, Discard draft, Delete, and Overwrite confirms still work.
5. Safe lodging recovery still opens before Night and Escape never skips recovery.
6. Slip away (Stealth 4+, once per day) still offers on landing Encounters and never on Manifestations.
7. Site actions still track per site, and arrival Encounters never mark them already used today.
