# London Horror v1.302 — Richer Character Creation, Pilot Callings & First Mourning Cabinet Portraits

**Goal:** Upgrade Character Creation to meaningful choices (4 Pasts + 5 Boons + 5 Banes with Band I/II balance), ship the first two fully upgraded callings (**Thames Dock Strongman** & **Society Darling**) with their uploaded **1856 Mourning Cabinet Card** portraits, and keep every trait trigger visible in play.

**Uploaded Artwork:** Use the two attached Mourning Cabinet Card portrait images (`01-thames-dock-strongman.jpg` and `02-society-darling.jpg`) for Thames Dock Strongman and Society Darling — do not redraw or replace them.

---

## MUST 1 — 4-Past / 5-Boon / 5-Bane Creation Engine (No Invisible Math)
1. **Selection flow:** For upgraded callings, let players pick **1 of 4 Pasts**, then **1 Boon + 1 Bane** from **5 Boons & 5 Banes** (with an optional 2nd Boon **only** if taking a 2nd Bane, max 2+2).
2. **Band I / Band II balance:** Label each Boon and Bane `Band I` or `Band II`. Enforce that each Bane's band is at least its paired Boon's band (a Band II Boon requires a Band II Bane). Disallow picking a Boon and Bane naming the same Primary or Skill.
3. **Global caps & visible triggers:** Traits never add more than `+1` to a single test. Every active Past, Boon, or Bane must print its exact name and effect upfront, in `Show the roll` (`FOR YOU` / `AGAINST YOU`), or in the Night Telegram/Journal.
4. Keep all other callings playable as-is until their wave lands in v1.303+.

---

## MUST 2 — Pilot Callings + Mourning Cabinet Card Portraits
1. **Thames Dock Strongman:**
   - **4 Pasts:** *Lighterman's Son* (`+1 Navigation, +1 Survival & Tracking, −1 Streetwise`, Gift: 1 Clue), *Ratcliff Highway Prize-Fighter* (`+1 CHA, −1 Survival & Tracking`, Gift: 3s), *Cholera Orphan* (`+1 Medicine, +1 WIL, −1 CHA`, Gift: Smelling Salts), *Gamekeeper's Child* (`+1 Firearms, +1 Survival & Tracking, −1 Etiquette`, Gift: Lantern).
   - **5 Boons:** *River-Strong* (I: `+1 Navigation` in Docks & Limehouse / Southwark), *Lantern-Jawed Calm* (II: once/Day take Horror check with STR alone instead of WIL; cannot become auto Full Success), *Dockside Reputation* (II: once/Day reroll failed Streetwise or Navigation), *Pack Mule* (I: carry up to 5 Items max), *Night Owl* (I: `+1 PER` After Dark).
   - **5 Banes:** *Can't Read Well* (I: `−1 Ancient Languages`), *The River Calls* (I: ending Night at a Port or Thames Foreshore rolls d6: 1–3 lose 1 Sanity, or 2 at Terror 10+), *Heavy Tread* (II: cannot use Evade or decline a landing Encounter), *In Debt: Docks & Limehouse* (I: Market +1s there), *Known to the Peelers: Whitechapel* (II: start with 1 Infamy in Whitechapel).
2. **Society Darling:**
   - **4 Pasts:** *The Banker's Ward* (`+1 INT, −1 Seduction`, Gift: 3s), *Taught by a Spiritualist Aunt* (`+1 Mesmerism, +1 Occult Rituals, −1 Etiquette`, Gift: Smelling Salts), *Former Missionary* (`+1 WIL, +1 Ancient Languages, −1 CHA`, Gift: Holy Water), *Gamekeeper's Child*.
   - **5 Boons:** *Riding to Hounds* (I: `+1 Firearms & Survival` outside London), *Finishing-School Latin* (I: `+1 Ancient Languages` at Society/Institution Sites), *Diary of Every Ball* (II: once/Act at a Society Site gain 1 Forensic clue), *Quick Study* (II: Training academic/occult skills costs −1 XP, min 1), *Never Forgets a Face* (I: once/Act peek an Antagonist/Companion Secret).
   - **5 Banes:** *Followed by the Press* (I: first failed CHA test each Act loses 1 Standing there or +1 Infamy), *The Season's Calendar* (II: Days 1, 4, 7 first action must be at a Society Site or −1 Mayfair Standing), *Debts of the Season* (II: Income −1 until 3 Mayfair Standing), *Delicate Constitution* (I: Walks +1 Hour unless taking a Cab), *Cannot Stand Their Own Reflection* (I: `−1 WIL` at Ports, Foreshore, Cistern, Salon).
3. **Portrait UI:** Show the uploaded portrait as a framed Mourning Cabinet Card during Character Creation, and as a **compact tap-to-expand portrait thumbnail** in the Investigator sidebar (no extra sidebar scroll; subtly cools with Dread at High Terror).

---

## MUST 3 — Instructions (`Edition v1.302`), Version & Title Erase Tidy
1. Update Instructions Page 1–2 for the 4-Past / 5-Boon / 5-Bane Band I/II rule and `Edition v1.302`. Stamp `London Horror v1.302` once on tab, Title heading, and footer.
2. Ensure Title quick `"Erase"` clears Slot 1 cleanly after confirmation.

## Done-When Checks (Pass/Fail)
1. Title, tab, footer show `London Horror v1.302` once; Instructions shows `Edition v1.302`; normal URL has no Debug.
2. Strongman & Society Darling show 4 Pasts, 5 Boons, 5 Banes with Band I/II labels, enforce Band II Boon → Band II Bane, allow optional 2+2, and display their uploaded portraits in Creation and as a tap-to-expand sidebar thumbnail.
3. At least one picked Boon/Bane prints its exact name upfront or in `Show the roll` / Night Telegram (e.g., `Delicate Constitution` adding +1 Hr to Walk, or `Night Owl` / `River-Strong`).
4. Title `"Erase"` clears Slot 1 cleanly after reload.

## Regression Checklist
1. Random Scenario picker, Zero-Dump-Stat second Approaches, Cleanse LOR/WIL, Mastery at 6, and Night Telegram Antagonist site naming stay intact.
2. 3 Terror visual bands, 6 Weather overlays, framed HUD Weather card, Tense once, Thick Fog `−1 PER`, Warded Omen, `? Manual`, Night Telegram `+4` cap, Breach pause, Win VP/Veil Holds, and isolated save slots stay intact.
