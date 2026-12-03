# London Horror v1.112 — Screens Hold Still

Set the title screen heading, footer and browser tab to **London Horror v1.112**, printed once. This pass fixes one problem: the game dropping to the Title on its own. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix

1. **The screen never changes without the player's input.** No timer, idle pause, background tab, focus change, or save activity in another tab or seat may send the player to the Title or to any other screen. This covers every screen: character creation (The Deal, Name, Calling, Past, Traits, Train, Review), Save slots, the Day board, and every result or confirm dialog.

   Done when: open a seat link, go to Slot 1 > New and stop on the Name step. Leave it untouched for 3 minutes, then switch to another browser tab for 2 minutes and come back. It is still on the Name step. Repeat on the Traits step and on an open result dialog on the Day board: each is still there.

2. **An unfinished character survives a reload.** While a character is being created, keep the choices made so far (calling, past, traits, name, training) in that slot's own temporary draft. If the page reloads or is reopened, offer "Resume your investigator" and return to the same step with the same choices, with no re-rolled traits. The draft is not a save: it does not appear in Save slots as a game, it is cleared when the player clicks "Begin the first dawn" or cancels, and it belongs only to that seat or slot.

   Done when: Slot 1 > New > pick a calling, a past and two traits, then stop on Train. Reload. "Resume your investigator" appears, and choosing it returns to Train with the same calling, past and traits. Save slots still shows Slot 1 empty. Cancel, then reload: the draft is gone.

3. **A begun game resumes in place.** If the page reloads mid-day or on a dialog, Continue returns to that exact screen with the same hours and site (as now).

   Done when: on the Day board with an open result dialog, reload and click Continue. The same dialog opens with the same hours left.

## Do not regress
1. The Title version is printed once in the heading, footer and tab.
2. Each ?seat= link keeps its own private saves, and two tabs run two games at once.
3. No game save is written before "Begin the first dawn".
4. Title Continue with one filled slot resumes on the first click; with two or more, it opens the list.
5. "Save and return to Title" and Abandon > Save / Wipe / Stay still work.
6. A deleted slot stays empty after a reload.
7. Character creation rules hold: the Inspector lock, and each calling's own pasts.
8. Night cards still come in order, and a mid-night reload repeats no Terror line.
