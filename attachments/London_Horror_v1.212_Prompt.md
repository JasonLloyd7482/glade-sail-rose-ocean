# London Horror v1.212 — Weather You Can See and Feel

**Goal:** Make London's Weather visible on the map and clear before you act: one rule line per Weather, one subtle click-through visual layer on the board, and every Weather or Mood modifier named upfront. Match the existing weathered parchment and dark oak look.

## MUST 1 — One-Line Weather Rules & Map Visual Layer
1. **HUD Weather card:** Show active Weather name, days left, and its one trimmed rule:
   - **Thick Fog** (×3): `−1 to PER scores` — slow grey mist drifts; softly muted edges.
   - **Driving Rain** (×2): `London Walks +1 Hour (Cab ignores)` — fine diagonal rain streaks; dampened darker parchment.
   - **Clear & Cold** (×2): `Isolation's +1 Peril applies all day` — crisp edges, faint pale frost in corners, stillness.
   - **Lightning Storm** (×2): `After Extended action, d6: on 1, +1 Terror (1 in 6)` — storm-slate tint; rare subtle pale-blue glow on upper horizon (never bright white or strobing).
   - **Smog / Yellow Fog** (×2): `After Extended action outside Institution/Society/Sacred Site, −1 Health` — low sickly yellow-green haze.
   - **Light Drizzle** (×1): `Sleeping Exposed costs +1 Sanity` — very faint cool mist sheen.
2. **Click-through & comfort:** One visual layer over the map, strictly non-blocking so every district stays tappable; static tint if reduced-motion is enabled.
3. **Lingers:** Drawing the same Weather again announces it **lingers** (*"The fog does not lift."*), never that it changed into itself.
4. **Tester Debug (`?seat=` only):** Add a **Set Weather** picker (all 6 Weathers) in the hidden `?seat=` Debug panel. Keep Debug hidden on normal URLs.

## MUST 2 — Name Weather & Mood Modifiers Upfront
1. **Before every test/Encounter roll:** Name active Weather/Mood modifiers right on the choice/odds readout (e.g., `Fog: −1 PER`, `Tense: +1 Peril`, `Clear & Cold: +1 Peril`) and include them in displayed Score, Peril, and plain odds.
2. **After the roll (`Show the roll`):** List each active Weather/Mood modifier by name beside the die face that counted.
3. **Travel & Extended buttons:** Under Driving Rain, Walk buttons show `+1 Hr · Rain` (Cab unchanged). Under Lightning Storm or Smog, Extended buttons show the risk upfront (`Storm: 1 in 6 Terror +1` / `Smog: −1 Health outside shelter`).

## MUST 3 — Instructions Booklet & Version (`v1.212`)
1. Update the matching Instructions pages (Map & Rolls) to note that Weather shows its one rule in the HUD and on the map, and active Weather/Mood modifiers are named before you roll or act.
2. Stamp `London Horror v1.212` once on tab, Title heading, and footer, and `Edition v1.212` in Instructions.

## Done-When Checks (Pass/Fail)
1. Title, tab, footer show `London Horror v1.212` once; Instructions shows `Edition v1.212`; normal URL has no Debug.
2. Switching all 6 Weathers in `?seat=` Debug updates the HUD rule line and map layer; every district stays tappable.
3. Thick Fog shows `Fog: −1 PER` before rolling and in `Show the roll`; Driving Rain adds `+1 Hr` to Walk (not Cab); Storm/Smog show upfront warning and trigger on Extended actions.
4. Same Weather drawn twice lingers instead of turning into itself.

## Regression Checklist
1. Warded Omen site stops Omen and does NOT worsen under `SITE CHANGES` or Dawn card; unwarded Omen still worsens.
2. Seamless Damask (Title/Instructions) and Dark Worn Oak (Board) intact.
3. In-game `? Manual` opens `Edition v1.212` and closes with exact state intact.
4. Unified dark site card, 5 Mood lamps, Dusk dimming, Night Telegram `+4` cap, Breach pause, and Win screen VP/Veil Holds intact.
5. 3 player save slots + hidden `?seat=` saves stay isolated.
