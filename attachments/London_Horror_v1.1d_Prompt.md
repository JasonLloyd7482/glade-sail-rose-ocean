# London Horror v1.1d: Show the Player the Night

Version label: change the Title heading, footer, browser tab and in-game header to **London Horror v1.1d**.

This is a fix and tune pass. Add no new content. Keep everything that works now.

## Must fix
1. **Always play out the final night.** When Terror is going to hit 15, still show that night's cards: each Breach, clock move and Calamity, with Terror climbing step by step. Then show the end screen, with what pushed Terror over the edge. A loss should feel earned and understood, never sudden.
2. **Every Terror step and clock move shows on the card that causes it.** Show the amount and a named cause (for example "Breach at Cross Bones: Terror 9 → 10"), and add a log line. "Something terrible happened elsewhere" names what happened. Don't show no-op moves like "3/6 → 3/6".
3. **Careful players can reach Day 9.** A cautious player who keeps their health up and spreads Breaches should usually survive to the last day. Make sure there's always at least one reachable way to push Terror back each day (for example, a Ritual or Answer a crisis available somewhere on the map, with its location shown). Soften the Night 7–8 spike so one bad night can't jump Terror by 7 or more.
4. **Breaches work the same everywhere.** Every Breach offers the same where-to-spread choice.

## Should fix (small)
- The side panel updates to match the log as soon as the night is revealed.
- "Strain" belongs under Against you, with a one-line explanation.
- Greyed-out Investigate says why (for example "Needs 2 hours").
- Harley Street's "Unsent Bill: Pay it and read the notes" takes the shillings and shows real narration, not a template line.
- Don't show "+1 XP" twice in one result.
- The Infamy log line comes after the result that caused it.
- Night journal entries aren't cut off.
- Harley Street and the Museum need enough cards for a full 9-day game, so they don't run dry or keep alternating 2 cards.
- Remove the duplicate Pocket Compass from the Docks Market. Label the "11/12" in the At the table panel.
- Make the travel list easy to scroll.
- Cut dead clicks on the night popup so one click advances each card.

## Do not regress
Everything that passed in v1.1c, especially Continue on every load, the erase confirm, site cards rotating before repeats, stakes matching results, the clock reset at 6+, the full scrollback log, narration matching the chosen option, the writing and mood, and 21 callings.

## Done when
- Losing always shows the full final night before the end screen.
- Every Terror and clock change shows a number and a cause on its card and in the log.
- A careful run reaches Day 9 in at least 2 of 3 attempts.
