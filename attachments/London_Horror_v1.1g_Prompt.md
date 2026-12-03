# London Horror v1.1g — Fix Pass

Set the title screen heading, footer and browser tab to **London Horror v1.1g**. This pass is mainly bug fixes. Keep everything that works now exactly as it is.

## Must fix
1. **Show the night cards every night.** Show the Pressures card and the Antagonists card every night, Night 1 included, even when nothing happens ("The city is quiet tonight. Terror holds."). Every Terror change gets its own line on a card, with the amount and the reason. That includes Fog Hunts ending, a companion leaving, Night 1 Pressures and "the city notices". The side panel always matches the card. When an ease and an advance cancel out, show one net line. Never call it "A quiet night" when there was a Breach, and never say "sleeps safe" next to a blighting. Show one full line for each change, with no short "Terror holds" echoes after it.
2. **Show every cost.** Every spend appears on its button and in the log. That includes the Arcane that Great Cleansing spends, the shillings for each Rare Opportunity, and any Arcane spent on a failed crisis answer.
3. **Fog Hunts gets its own Answer button.** Add "Answer: banish the Fog-Wraith". Every live crisis has its own Answer, even when two crises are live at once. Only show "No crisis is waiting" when there truly isn't one.
4. **Greyed-out buttons keep their name and say why.** For example: "Ritual (needs 2 Reagents)", "Train (once per day, done)". This covers Ritual, Train, Hire, Doss-House and Acquire.
5. **Choosers never dump you out of the game.** Every pick-a-site or pick-an-option window gets a Close button. Pressing Escape or clicking outside a window only closes that window. It never goes back to the Title.

## Rules to keep (confirmed against the rulebook)
- **Ritual costs stay in Reagents.**
  - Buttons: "Cleanse (2 Reagents)", "Great Cleansing (3 Reagents + 1 Arcane)", "Ward (1 Reagent)".
  - At a Sacred Site, rituals cost 1 Reagent less (minimum 1) unless the site is Corrupted. Show it on the button, e.g. "Cleanse (1 Reagent, Sacred)".
  - Greyed out: "Cleanse (needs 2 Reagents)", "Great Cleansing (needs 3 Reagents + 1 Arcane)".
  - Log: "Spent 3 Reagents and 1 Arcane on the Great Cleansing."
  - Help: "Cleanse costs 2 Reagents. It improves this site one step, and a full success gives +1 VP. If it fails, you lose 2 Sanity and the Reagents. Great Cleansing costs 3 Reagents and 1 Arcane. It turns a Corrupted or Infested site Sanctified for 3 VP and +1 Standing. If it fails, you lose 3 Sanity, gain 1 Taint and lose the Reagents. Ward costs 1 Reagent. Rituals at a Sacred site cost 1 Reagent less (never below 1) unless the site is Corrupted. Buy Reagents at a Market for 2s."
- **The night roll stays a d20.**
  - Dice text: "Night Roll: d20 → 14. A quiet night…"
  - With Paranoia: "Night Roll (Paranoia, 2d20 keep lower): 17 and 3 → 3. +1 Terror, Dream Vision."
  - Help: "Each night the city rolls a d20. On 1–2, Terror +1. On 3, Terror +1 and you may glimpse a Dream Vision. On 4, a site where someone is sleeping worsens one step. On 5–20, a quiet night. After three nights in a row with no Terror rise from this roll, the next one rolls two d20s and keeps the lower. If a World Imperative stage was completed today, the roll is skipped."
- Don't change Reagent prices, Arcane sources or the night roll odds.

## Should fix
- Every crisis, building and monster result gets its own written line. Remove the stock "Full: … gives you the whole of what you asked" and "keeps the change" text.
- The dice text names the die that was actually rolled, and the face that actually counted on a disadvantage roll.
- Strain only applies when you repeat the same action, not to unrelated actions that use the same stat.
- Fix the Breach help and cards. Help should say "The list shows 2–4 sites; you pick one." It should also explain that a Breach with nowhere to spread adds +1 Terror. A Breach with nowhere to spread gets its own card that names the site and the cause.
- Spread should mostly stay in and around London. Overseas links are rare, and each one needs a story reason.
- The loss screen lists that night's Terror steps, not the last log line. The win screen plainly says "London endures. You have won."
- The board and the cards use the same words for site states. A site goes Normal, then blighted, then INFESTED, then Corrupted, with no skipped steps.
- Add a little early pressure on Nights 1–6. Make sure Paranoia actually happens (the 2d20-keep-lower roll after three quiet nights), and let the first crisis arrive a little sooner. Don't change the die. Careful players must still reach Day 9.
- The travel list notes when the weather is changing walk times.
- Remove "(2s)" from the free Penance button. Don't show "+ Peril 0".
- Small bugs to fix:
  - Old Terror toasts replay after a reload.
  - The Doss-House says lodging is free but you still sleep exposed. Lodging there should count as shelter.
  - Between the Bricks picks the site for you; let the player choose it.
  - The weather "turns" to the weather it already is.
  - In the successor flow, the Past step is skipped. Explain what to do there or enable it.
- When the per-night Terror cap stops a rise, say "Terror holds at the night's limit."

## Do not regress
- Continue works on every load.
- Erasing a save asks for confirmation.
- The full final night still plays out.
- The clock fills to 6/6.
- Calamities stay spread out.
- Crises and Ritual stay varied, with countdowns.
- The Breach announcement card and the labelled Breach choices stay as they are.
- Cleanse only works where it's needed.
- The loss screen still says "Terror reached 15. London is lost."
- The Market, the single Pass the day button, Rookery variety and the exposed-sleep warning all stay.
- The writing and mood stay as they are.

## Done when
- In a full game, every Terror change appears on a card with an amount and a reason. No change shows only in the journal.
- Every cost is visible.
- Every live crisis can be answered.
- No greyed-out button is missing its name.
- Escape and outside clicks never return you to the Title.
- Careful play still reaches Day 9.
