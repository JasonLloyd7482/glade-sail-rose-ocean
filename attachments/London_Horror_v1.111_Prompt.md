# London Horror v1.111 — Save Slots Polish

Set the title screen heading, footer and browser tab to **London Horror v1.111**, printed once. This pass polishes saves only. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix

1. **No unprompted drops to the Title.** A game in one tab must never be bounced to the Title because another tab or seat saved, loaded or reloaded. Each seat and each player slot listens only to its own save. An in-progress character creation is never thrown away by activity elsewhere.

   Done when: Open ?seat=a and ?seat=b in two tabs. In tab A, start character creation and stop halfway. In tab B, create a character, begin the first dawn and play two actions. Return to tab A: it is still on the same creation step with its choices kept. Then begin the first dawn in A, play one action in B, and return to A: A is still on the board.

2. **Continue works on the first click.** On the Title, when exactly one slot is filled, Continue resumes that game straight away. With two or more filled slots, Continue opens the Save slots list (as now).

   Done when: On a seat link with one filled slot, reload and click Continue once. The game board opens on the saved Day. Fill a second slot, reload, and click Continue: the Save slots list opens.

3. **Way back to the Title.** The in-game menu offers "Save and return to Title". It saves the current game first, so the slot can be continued later. Abandon still works as before.

   Done when: Mid-game, choose Save and return to Title. The Title opens, Save slots shows the game with the same Day, and Continue resumes it.

## Do not regress
1. The Title version is printed once in the heading, footer and tab.
2. Each ?seat= link keeps its own private saves, and the plain link shows three player slots with no seat games or names.
3. No save is written before "Begin the first dawn".
4. A deleted slot stays empty after a reload and never reappears in another slot or seat.
5. "Clear it" removes the retired-save notice for good.
6. Filled slots offer View, Continue, Overwrite (warns) and Delete (confirms). Empty slots offer New.
7. Character creation, Day 1 and the night cards play as before.
8. A finished game (win, loss or Leave the table) frees its slot.
