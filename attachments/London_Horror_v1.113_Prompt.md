# London Horror v1.113 — Draft Cleanup

Set the title screen heading, footer and browser tab to **London Horror v1.113**, printed once. This pass tidies unfinished-character drafts only. Make each fix, then run one quick check per Must. Do not playtest the whole game. Rose's team will do the deep testing.

## Must fix

1. **A draft can be discarded for good.** Beside each "Resume your investigator" offer, show "Discard draft". It asks "Discard this investigator?" and, on yes, deletes that draft permanently. The Cancel tab inside character creation asks the same question and also deletes the draft on yes. Deleting a slot also deletes any draft on that slot. A discarded draft never comes back after a reload.

   Done when: on a seat link, Slot 1 > New > pick a name, calling, past and two traits > stop on Train > reload. Click Discard draft and confirm: the offer disappears, and after a reload it is still gone. Repeat, but click Resume, then Cancel, then confirm: after a reload, no Resume offer appears.

2. **Drafts are clearly labelled.** Each Resume offer names its slot and investigator, for example "Resume Slot 2 · Eliza Marsh". Show one offer per draft. In Save slots, a slot holding a draft reads "Draft · name" with Resume and Discard instead of "empty".

   Done when: start drafts on Slot 1 and Slot 2 with different names, then reload. The Title shows two labelled offers, and Save slots shows both slots as Draft with their names.

3. **No stale Resume.** Once a draft is begun with "Begin the first dawn", its Resume offer disappears at once and only Continue remains.

   Done when: resume a draft, finish it, click Begin the first dawn, then Save and return to Title. Only Continue appears, with no Resume.

## Do not regress
1. The Title version is printed once in the heading, footer and tab.
2. Drafts resume with the same choices and step, and are never re-rolled.
3. Drafts and saves stay private to their own seat and slot.
4. No game save is written before "Begin the first dawn".
5. A begun game resumes in place after a reload, with the same dialog and hours.
6. Title Continue with one filled slot resumes on the first click; with two or more, it opens the list.
7. Delete confirms, Overwrite warns, and Save and return to Title works.
8. Night cards still come in order, and a mid-night reload repeats no Terror line.
