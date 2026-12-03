# London Horror v1.1j — Save Slots Fix

Set the title screen heading, footer and browser tab to **London Horror v1.1j**, printed once. This pass fixes saves only. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix

1. **Seat links.** A link with ?seat= followed by a name of letters or numbers (up to 10 different seats) opens the normal Title, including the Save slots button, wired to that seat's own private save store. That store is separate from the three player slots and from every other seat. Seat saves never appear in the player list. The seat name never appears on screen.

   Done when: Open ?seat=a and ?seat=b in two tabs. In each, start a different named character, click Begin the first dawn, and reload. Each tab Continues its own run. The plain link, with no seat name, still shows three empty player slots and does not list either seat's game.

2. **No save before the first dawn.** Write no save until the player clicks "Begin the first dawn". A character left on "Before the first dawn" is not stored. A deleted slot stays empty after a reload and never reappears in another slot.

   Done when: On the plain link, open Save slots, choose Slot 2, click New, create a character as far as "Before the first dawn", and reload without clicking Begin. Save slots shows Slot 2 empty, with no "Unnamed" entry. Then fill Slot 1, click Delete, confirm, and reload: Slot 1 is empty, and the deleted save does not appear in Slot 2 or Slot 3.

3. **Retired-save notice.** One click on "Clear it" removes the old data for good. The notice does not return after a reload, during play, or after a win.

   Done when: If the Title shows "This save is from an older version of London Horror. It has been retired.", click Clear it. The notice hides. Reload: it is still gone. Start a short game and return to the Title (and after a win, if you reach one): the notice is still gone.

Filled slots offer View, Continue, Overwrite (with a warning) and Delete (with a confirm). Empty slots offer New.

## Do not regress
1. The Title version is printed once in the heading, footer and tab.
2. Character creation still works, including choosing a calling and beginning the first dawn.
3. Reaching Terror 15 still ends the game at once, with no further night cards.
4. A site still Breaches at most once per night.
5. Night cards still come in order: Pressures, then Antagonists, then any Breach.
6. Opening the Whispering Gallery, the Train or Answer Riot still spends nothing.
7. The Vicar, Market and Sacred labels on ritual and stall buttons stay as they are.
8. Escape still never closes an Encounter or Confrontation, and never drops you to the Title.
9. A finished game (a win, a loss, or Leave the table) still frees its slot, with no stale Continue.
10. Delete and Overwrite still ask for confirmation, and Cancel leaves the slot unchanged.
