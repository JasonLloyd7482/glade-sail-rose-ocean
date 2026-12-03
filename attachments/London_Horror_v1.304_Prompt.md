# London Horror v1.304 — Final Two Core Callings, No-Repeat Encounters, "This Run" Stamp & Polish

**Goal:** Complete the 7-calling Core (★) roster by upgrading **Discreet Private Inquiry Agent** and **Stoic Asylum Keeper** with their uploaded **1856 Mourning Cabinet Card** portraits, add **No-Repeat Named Encounters**, **"This Run" Ending Stamp**, and **The Lamplighter's Call**, and ship the three small polish fixes from v1.303.

**Uploaded Artwork:** Use the two attached Mourning Cabinet Card portrait images — do not redraw or replace them:
- `01-discreet-private-inquiry-agent.jpg` → **Discreet Private Inquiry Agent** (*Mr. Jonah Pike*)
- `02-stoic-asylum-keeper.jpg` → **Stoic Asylum Keeper** (*Mr. Obadiah Stoke*)

---

## MUST 1 — Final Two Core Callings (4 Pasts · 5 Boons · 5 Banes) & Portraits
Use the v1.302–v1.303 Band I / Band II creation engine (1 of 4 Pasts, 1 Boon + 1 Bane, optional 2+2, Band II Boon requires Band II Bane, off-limits lock mark on 7+ Primary or 3+ Skill, portraits on the Calling browsing step & tap-to-expand sidebar thumbnail, every trigger prints its exact name). Add `?seat=` Debug trait-pinning for the new Boons and Banes.

1. **Discreet Private Inquiry Agent (*Mr. Jonah Pike*):**
   - **4 Pasts:** *Former Bow Street Runner* (`+1 STR, −1 Deception`, Gift: `1 T`), *Lloyd's Loss Assessor* (`+1 Forensics, +1 Navigation, −1 Streetwise`, Gift: `1 C`), *Stage-Door Foundling* (`+1 Seduction, +1 Intimidation, −1 Deception`, Gift: Smelling Salts), *Mesmerised as a Child* (`+2 Mesmerism, −1 Deception`, Gift: none).
   - **5 Boons:** *Plaster Casts* (I: `+1 Forensics` vs Humans), *Pocket Pistol* (I: `+1 Firearms`), *Honey and Gin* (II: once/Day reroll failed Seduction or Streetwise test — reads the skill actually tested, not a Deception swap), *Never Forgets a Face* (I: once/Act peek Antagonist/Companion Secret), *Always Knows the Hour* (II: `+1 Hr` on Day 1 of each Act).
   - **5 Banes:** *Seen at Too Many Keyholes* (I: `−1 Investigation` on **Encounter** tests at Society Sites — never on Personal Imperative stages), *Shadowed in Turn* (II: each Shadowing use rolls d6; on `1–2` spotted and gain no Expose success), *Keeps His Nightmares Private* (I: cannot recover Sanity from Companions, other investigators, or Calm the Raving; Items/Rest/lodging still heal; log `"Keeps His Nightmares Private"` on block), *In Debt: Whitechapel* (I: Market `+1s` in Whitechapel; *In Debt* is never Infamy so *False Identity* does not ignore it), *Marked by the Fog* (II: lodging Exposed at Night rolls d6; on `1–2` Fog-Wraith appears at your Site).
2. **Stoic Asylum Keeper (*Mr. Obadiah Stoke*):**
   - **4 Pasts:** *Hanwell Reformer* (`+1 Mesmerism, +1 Medicine, −1 Intimidation`, Gift: Smelling Salts), *Bethlem Dispensary Clerk* (`+1 INT, −1 Investigation`, Gift: `1 F`), *Recently Widowed* (`+1 LOR, +1 Investigation, −1 WIL`, Gift: none), *Disgraced* (`+2 LOR, +1 Deception, −2 WIL`, Gift: Laudanum Vial).
   - **5 Boons:** *A Keeper's Hold* (I: `+1 Intimidation` vs Humans), *The Patients' Scribblings* (I: `+1 Ancient Languages` at Institution Sites), *Casebook of the Mad* (II: once/Act after banishing a Manifestation gain `1 F`), *Can Taste Lies* (I: `+1 Investigation` vs Humans), *Quick Study* (II: Train academic/occult skills `−1 XP`, min 1; max 1 XP off total with Bethlem's discount; does not apply to Start XP).
   - **5 Banes:** *The Quiet Ward* (I: `−1 WIL` at Abandoned Sites), *Bound to Bethlem* (II: on Days 1, 4, and 7, first action must be at an Institution Site or `−1 Standing` in Southwark — reuse the Season's Calendar hook), *Carries the Madness Home* (II: each time you use Calm the Raving, lose `1 Sanity` after it resolves, including self-Calm so self-Calm shows `+2` then `−1`), *Sleepwalker* (I), *In Debt: Southwark* (I: Market `+1s` in Southwark).
   - **Shared Clause 6:** *"Suppress the Compulsion can't suspend your own Banes."*

---

## MUST 2 — No-Repeat Named Encounters, "This Run" Ending Stamp & Lamplighter's Call
1. **No-Repeat Named Encounters:** Track drawn named Encounter IDs for the current run so no named Encounter repeats during a 9-day game (only reshuffle a pool if every unique Encounter in it has already been seen).
2. **"This Run" Ending Stamp:** On both Victory and Defeat screens, display a compact ledger stamp summarizing **Scenario**, **Investigator · Calling · Past**, **Boons & Banes**, and **Final Day & Terror**.
3. **The Lamplighter's Call:** When Daylight crosses into After Dark, show a brief, non-blocking one-line gaslight dusk cue in the Day header/log (e.g., *"The lamplighters pass along the cobbles — London is After Dark."*).

---

## MUST 3 — v1.303 Carry-Forward Fixes, Instructions (`Edition v1.304`) & Version Stamp
1. **Inspector *Quick Study* on `Investigation 3`:** Keep `Investigation 3` **trainable at full 4 XP** when the player has 4+ XP (do not disable the button); simply omit the Quick Study `−1 XP` discount and keep the note `"Quick Study: not for skills you started at 3+"`.
2. **Walk button `"Delicate"` tag:** When Driving Rain and `Delicate Constitution` both add `+1 Hr` to a Walk, display `Delicate` alongside `+1 HR · RAIN` on the Walk button (e.g. `TRAVEL · 4H · +1 HR RAIN · DELICATE`).
3. **Portrait modal polish:** Tuck the `Close` cue cleanly inside the dark nameplate footer (with clean bottom padding so it doesn't sit over dimmed map lines) and close the modal when pressing `Escape`.
4. **Instructions & Version:** Add Shared Clause 6 (*Suppress the Compulsion*) to Instructions Traits page, stamp `Edition v1.304` on Instructions footer, and stamp `London Horror v1.304` once on browser tab, Title heading, and footer.

---

## Done-When Checks (Pass/Fail)
1. Tab, Title, footer show `London Horror v1.304` once; Instructions shows `Edition v1.304` with Shared Clause 6; normal URL has no Debug.
2. Inquiry Agent and Asylum Keeper show 4 Pasts, 5 Boons, 5 Banes (Band I/II), lock glyphs, and their uploaded portraits on the Calling browsing step and tap-to-expand sidebar modal (with `Close` tucked inside the nameplate footer and closing on `Escape`).
3. Inspector with *Quick Study* and 4 XP can train `Investigation 3 → 4` at full `4 XP` (not disabled); Society Darling under Driving Rain with `Delicate Constitution` shows `Delicate` on the Walk button alongside `+1 HR · RAIN`.
4. Crossing from Daylight to After Dark logs The Lamplighter's Call; Win/Loss screen shows the `"This Run"` ledger stamp (Scenario, Investigator/Past/Boons/Banes, Day/Terror); named Encounters do not repeat within a run.

## Regression Checklist
1. All 5 prior Core Callings (Strongman, Darling, Inspector, Urchin, Officer) keep their portraits, 4P/5B/5B, Band I/II hint, single Trait logs, and Officer's greyed `"Never Retreat"` Evade.
2. Random Scenario picker, Zero-Dump-Stat second Approaches, Cleanse LOR/WIL, Mastery at 6, and Night Telegram Antagonist site naming stay intact.
3. 3 Terror visual bands, 6 Weather overlays, framed HUD Weather card, Tense once, Thick Fog `−1 PER`, Warded Omen, `? Manual`, Night Telegram `+4` cap, Breach pause, Win VP/Veil Holds, Title `"Erase"`, and isolated save slots stay intact.
