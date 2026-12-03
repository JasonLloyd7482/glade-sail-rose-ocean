# London Horror v1.211 — Warded Omen Site Protection Fix

Set the title screen heading, footer and browser tab to **London Horror v1.211**, printed once (and update the Instructions booklet footer stamp to **Edition v1.211**). This is a tiny fix-only pass for one regression caught in v1.210: a warded Omen site still worsening in the same Night Telegram. Make the fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will verify.

## Must fix
1. **Warding Tonight's Omen actually prevents that site from worsening from the Omen.** When the investigator places a **Ward** on the London site named by **Tonight's Omen**, the Night Telegram prints that Tonight's Omen is stopped and the ward is spent — and **must not** then worsen that site anyway under `SITE CHANGES` during the same night's Omen resolution.
   - Check why the site was still advancing one step (e.g. Tense → Blighted) after `"Tonight's Omen is stopped. The salt holds. The ward is spent."` — likely a second Omen or site-worsen pass still firing on the same site. Skip that site's Omen worsening completely when its ward stops the Omen.
   - (If a completely separate cause later affects the site, such as a Night Roll of 4 on a lodging site or an Antagonist/Pressure explicitly located there, that separate cause should clearly name itself; on a clean night roll with no other threat at that site, a warded Omen site must end the night in the exact same state it started.)
   - Done when: Start Day 1, read Tonight's Omen site (for example, `The Thames Foreshore` at Tense), Ward that exact site during Day 1, and pass into Night 1 (with no Pressure/Antagonist there and a non-4 Night Roll). The Night Telegram prints `"Tonight's Omen is stopped. The salt holds. The ward is spent."`, does **not** worsen that site under `SITE CHANGES`, and at Dawn 2 the site is still in its original state (e.g. still Tense, not Blighted).

## Do not regress
1. Title version printed once in the heading, footer and tab as `London Horror v1.211`, and Instructions booklet footer reads `Edition v1.211`.
2. Seamless Victorian Damask behind Title/Instructions and seamless Dark Worn Oak behind the live Board still render with zero seams and zero blocked clicks.
3. In-game **`?` Manual** button beside **`THE WORLD`** and all 7 upgraded Instructions pages (including Page 4 roll-low rule and Page 7 VP Ledger) still work cleanly.
4. Unified dark site card, ash-umber map, 5 Mood gas-lamps, Dusk dimming, Morning Chronicle, Day-board HUD, and Win screen VP/Veil Holds breakdown still work.
5. Night Telegram, +4 cap (with blocked count), Breach pause, mid-Telegram reload, and hidden `?seat=` Debug panel (absent on normal URL/Help/Instructions) still work.
