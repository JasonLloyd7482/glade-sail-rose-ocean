# London Horror v1.303 — Three Core Callings, Mourning Cabinet Portraits & Creation Polish

**Goal:** Upgrade the next three Core (★) callings (**Scotland Yard Inspector**, **East End Street Urchin**, and **Grizzled Retired Army Officer**) to the 4-Past / 5-Boon / 5-Bane system with their uploaded **1856 Mourning Cabinet Card** portraits, tighten five shared Trait edge cases, and ship five small UI/log polish fixes from v1.302 playtesting.

**Uploaded Artwork:** Use the three attached Mourning Cabinet Card portrait images — do not redraw or replace them:
- `01-investigator-portrait-sample.jpg` → **Scotland Yard Inspector** (*Inspector Thaddeus Grimshaw*)
- `01-east-end-street-urchin.jpg` → **East End Street Urchin** (*Tobias "Sparrow" Nye*)
- `02-grizzled-retired-army-officer.jpg` → **Grizzled Retired Army Officer** (*Captain Rupert Ashdown*)

---

## MUST 1 — Three Core Callings (4 Pasts · 5 Boons · 5 Banes) & Shared Trait Rules
Use the same Band I / Band II creation engine from v1.302 (pick 1 of 4 Pasts, 1 Boon + 1 Bane, optional 2+2, Band II Boon requires Band II Bane, no Boon/Bane naming the same Primary or Skill, every trigger prints its exact name). Show a subtle lock mark on a calling's off-limits starting stats (7+ Primary or 3+ Skill) with tooltip *"No Boons for stats you start at 7+ or skills at 3+"*. Add `?seat=` Debug trait-pinning for the new Boons and Banes.

1. **Scotland Yard Inspector (*Inspector Thaddeus Grimshaw*):**
   - **4 Pasts:** *Detective Branch Clerk* (`+1 INT, −1 Streetwise`, Gift: `1 F`), *Thames Police Sergeant* (`+1 STR, −1 Intimidation`, Gift: `1 C`), *Ordnance Survey Chainman* (`+1 Navigation, +1 Survival & Tracking, −1 Streetwise`, Gift: Pocket Compass), *Disgraced* (`+2 LOR, +1 Deception, −2 WIL`, Gift: Laudanum Vial).
   - **5 Boons:** *Police Surgeon's Friend* (I: `+1 Forensics` at Institution & Necropolis Sites), *Cult Files* (I: `+1 Occult Rituals` vs Human Manifestations & Antagonists), *Collar and Cuffs* (II: once/Day reroll failed STR test vs Human), *Never Forgets a Face* (I: once/Act peek an Antagonist/Companion Secret), *Quick Study* (II: Train academic/occult skills `−1 XP`, min 1; Investigation struck/greyed out on Train panel with tooltip *"Quick Study: not for skills you started at 3+"*).
   - **5 Banes:** *Tunnel Vision* (I: `−1 PER` outside London), *Paper Trail* (II: using Warrant Card costs `+1 Hr`), *The Widow's Pension* (I: first Dawn of each Act pay `1s` or `−1 Sanity`), *Sleepwalker* (I: at Terror 10+, after each Night roll d6; on `1` move to a random connected Site, no Encounter), *Marked by the Fog* (II: lodging Exposed at Night rolls d6; on `1–2` a Fog-Wraith appears at your Site).
2. **East End Street Urchin (*Tobias "Sparrow" Nye*):**
   - **4 Pasts:** *Mudlark of the Foreshore* (`+1 Navigation, +1 Survival & Tracking, −1 Deception`, Gift: `1 C`), *Workhouse Runaway* (`+1 STR, −1 Streetwise`, Gift: `3s`), *Stage-Door Foundling* (`+1 Seduction, +1 Intimidation, −1 Deception`, Gift: Smelling Salts), *Mechanics' Institute Scholar* (`+1 INT, −1 Deception`, Gift: `1 F`).
   - **5 Boons:** *Climbs Like a Cat* (I: `+1 Survival & Tracking` when tested with STR; show only on that Approach), *Knows Every Alley* (I: `+1 Navigation` in London Districts), *Penny-Dreadful Charms* (II: once/Day reroll failed Occult Rituals at Rookery or Necropolis Sites), *Can Taste Lies* (I: `+1 Investigation` vs Humans), *Always Knows the Hour* (II: `+1 Hr` on Day 1 of each Act).
   - **5 Banes:** *Jumps at Shadows* (I: `−1 Stealth` After Dark), *Doss-House Thief* (II: lodging with Knows the Doss rolls d6; on `1–2` lose `1s` or 1 chosen Item), *The Workhouse Smell* (II: first action each Day at an Institution Site loses `1 Sanity`), *In Debt: Whitechapel* (I: Market `+1s` in Whitechapel), *Sleepwalker* (I).
3. **Grizzled Retired Army Officer (*Captain Rupert Ashdown*):**
   - **4 Pasts:** *Quartermaster at Scutari* (`+1 INT, −1 Intimidation`, Gift: Surgeon's Kit), *Topographical Officer* (`+1 Navigation, +1 Ancient Languages, −1 Survival & Tracking`, Gift: `1 C`), *Recently Widowed* (`+1 LOR, +1 Investigation, −1 WIL`, Gift: none), *Disgraced* (`+2 LOR, +1 Deception, −2 WIL`, Gift: Laudanum Vial).
   - **5 Boons:** *Read the Ground* (I: `+1 Navigation` outside London, **except** Expedition Hazard tests), *The Tatar Inscriptions* (I: `+1 Ancient Languages` at Ruin & Sacred Sites), *Scutari Nights* (II: once/Day reroll failed Medicine test), *Never Forgets a Face* (I), *Quick Study* (II).
   - **5 Banes:** *Shell-Shock* (I: `−1 WIL` in Lightning Storms), *Never Retreat* (II: cannot use Evade Approach in Confrontations, even with First to Fire — **grey out Evade with reason label `"Never Retreat"`**, never hide it), *The Men He Lost* (I: using The Command loses `1 Sanity`), *Half-Pay and Mess Bills* (I: each Act End pay `1s` or `−1 Standing` in Mayfair & Belgravia), *Marked by the Fog* (II).
4. **Shared Trait Clauses & Strongman Tidy:**
   - **5 Shared Clauses:** (a) *Quick Study* never discounts skills a calling starts at 3+, and applies only to the Train action (not Start XP at creation); (b) a score bonus never counts toward a skill-level requirement (e.g. *Knows Every Alley* never unlocks *Impossible Hiding Places* Navigation 4+); (c) effects that ignore Weather, Peril, or Night Table results (like *Campaigner* or *The Hidden Shortcut*) never cancel a Trait (so *Shell-Shock*, *Doss-House Thief*, and *Sleepwalker* still fire); (d) *Sleepwalker* moves after lodging checks and keeps your lodging; (e) on-fail triggers (*Knows a Liar*, *The Hunch*) read the final result **after** any reroll.
   - **Strongman v1.302 tidy:** Swap Thames Dock Strongman's shared Past *Gamekeeper's Child* to *Ordnance Survey Chainman* (`+1 Navigation, +1 Survival & Tracking, −1 Streetwise`, Gift: Pocket Compass), and label *Lighterman's Son*'s Gift `1 C (Chart)` instead of `1 Clue`.

---

## MUST 2 — Mourning Cabinet Card Portrait UI Polish
1. Display each upgraded calling's Mourning Cabinet Card portrait right on the **Calling browsing step** in Character Creation (not only on the final Confirm step), as well as the tap-to-expand sidebar thumbnail in play.
2. On the expanded portrait modal, add a quiet `Name · Calling` caption and a subtle `Close` cue underneath.

---

## MUST 3 — Creation/Log Polish, Instructions (`Edition v1.303`) & Version Stamp
1. **No duplicate Trait logs:** In `WHAT THE CITY KEEPS`, log each Boon/Bane trigger once (fix duplicate lines on `Delicate Constitution` and `The Season's Calendar`).
2. **Clear Walk tag:** Show `Delicate` on the Walk travel button alongside `+1 HR · RAIN` when both apply.
3. **Band II mismatch hint:** When a Band I Bane click is blocked because a Band II Boon is selected, show a brief inline note (*"Pick a Band II Bane to match your Band II Boon"*).
4. **Instructions & Version:** Add the 5 shared Trait clauses to the Instructions Traits page, update footer to `Edition v1.303`, and stamp `London Horror v1.303` once on browser tab, Title heading, and footer.

---

## Done-When Checks (Pass/Fail)
1. Tab, Title, footer show `London Horror v1.303` once; Instructions shows `Edition v1.303` with the 5 shared Trait clauses; normal URL has no Debug.
2. Inspector, Urchin, and Officer show their 4 Pasts, 5 Boons, 5 Banes (Band I/II), and uploaded portraits right on the Calling browsing step and in the sidebar tap-to-expand modal (with `Name · Calling` + `Close` cue).
3. Officer's *Never Retreat* greys out Evade with `"Never Retreat"` rather than hiding it; Inspector's *Quick Study* excludes Investigation on Train; Strongman shows *Ordnance Survey Chainman* and `1 C (Chart)`.
4. Picking a Band II Boon and clicking a Band I Bane shows the inline Band II hint; `Delicate Constitution` logs once (no duplicate) and tags Walk alongside `+1 HR · RAIN`.

## Regression Checklist
1. Strongman & Society Darling portraits, 4 Pasts / 5 Boons / 5 Banes, Band I/II enforcement, optional 2+2, and Title `"Erase"` stay intact.
2. Random Scenario picker, Zero-Dump-Stat second Approaches, Cleanse LOR/WIL, Mastery at 6, and Night Telegram Antagonist site naming stay intact.
3. 3 Terror visual bands, 6 Weather overlays, framed HUD Weather card, Tense once, Thick Fog `−1 PER`, Warded Omen, `? Manual`, Night Telegram `+4` cap, Breach pause, Win VP/Veil Holds, and isolated save slots stay intact.
