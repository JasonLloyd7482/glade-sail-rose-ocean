# London Horror v1.213 — Weather & Mood Modifier Fix + Subtle Polish

**Goal:** Fix two modifier bugs found in v1.212 (Tense Mood double-counting on Hostile Encounters and Thick Fog's leftover `+1 Stealth` bonus) and apply two quick visual polish tweaks to the Weather overlays and HUD Weather card. Keep everything else untouched.

## MUST 1 — Fix Mood Double-Count & Leftover Fog Stealth Bonus
1. **Tense Mood counts once (`+1 Peril`, not `+2`):** On Hostile Encounters at a Tense site, list and apply Tense **exactly once** (`Tense: +1 Peril`) in both the upfront odds line and `Show the roll` — never both `"Tense site: +1 Peril"` and `"Tense: +1 Peril"`. Confirm no other site Mood is ever counted twice.
2. **Thick Fog has one rule only (`−1 to PER scores`):** Remove the leftover `Fog: +1 Stealth` bonus so Thick Fog does not grant `+1 Stealth` under `FOR YOU` on Perception/Stealth checks.

## MUST 2 — Quick Weather Visual & HUD Card Polish
1. **Make three subtle map overlays ~15–20% more visible at a glance** (staying quiet, gothic, click-through, and never strobing):
   - **Thick Fog:** slightly heavier pale-grey mist/haze around the map edges.
   - **Clear & Cold:** slightly clearer pale frost in all four map corners.
   - **Lightning Storm:** slightly darker bruised-slate cast over the map.
2. **Frame the HUD Weather card cleanly:** Put the Weather name, days left, and single rule line inside a subtle thin-bordered box matching the Health/Sanity/Terror boxes above it, and remove the duplicate weather name from the `Day · Act · Hours` line right above it.
3. **Version stamp:** Update once everywhere to `London Horror v1.213` (tab, Title heading, footer) and `Edition v1.213` in the Instructions booklet.

## Done-When Checks (Pass/Fail)
1. Title, tab, footer show `London Horror v1.213` once; Instructions shows `Edition v1.213`; normal URL has no Debug.
2. At a **Tense** site, a Hostile Encounter lists and applies `Tense: +1 Peril` **once** (not twice) in both the upfront odds line and `Show the roll`.
3. Under **Thick Fog**, a Perception + Stealth roll shows `Fog: −1 PER` under `AGAINST YOU` and does **not** add `Fog: +1 Stealth` under `FOR YOU`.
4. Switching all 6 Weathers in `?seat=` Debug shows visibly distinct Thick Fog, Clear & Cold, and Lightning Storm layers with zero blocked map clicks, and the HUD Weather box is cleanly bordered without a duplicate name on the Day line.

## Regression Checklist
1. Driving Rain (`+1 Hr · Rain` on Walk, Cab exempt), Lightning Storm (d6 Terror check), and Yellow Smog (`−1 Health` outside shelter) still show upfront warnings and resolve properly.
2. Warded Omen site stays protected (unwarded still worsens).
3. Seamless Damask & Dark Worn Oak, `? Manual` (`Edition v1.213`), Night Telegram `+4` cap, Breach pause, Win screen VP/Veil Holds, and isolated save slots stay intact.
