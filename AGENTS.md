# London Horror: Project Rules

Read this file before every task. These rules are locked unless Jason changes them.

## How we work
- Do only what the prompt asks: 1–3 related Musts per build. Don't refactor unrelated code.
- Find code by its behavior, not by guessing minified names.
- After the fix, run one quick check. Deep testing happens in the tester seats.
- Commit exactly as the prompt says (`London Horror v1.3xx`). Do not push or deploy; Jason does that.

## Versions
- Versions use two digits after the dot: 1.348, 1.349, 1.350. Never letters.
- Every build shows its version in the page `<title>`.

## Saves (never break them)
- 3 player save slots, each with view, continue, delete (after a confirm) and overwrite (after a warning).
- Hidden tester seats open with `?seat=<name>` and keep their own saves, never shown to normal players.
- Old saves must keep loading. Give any new save field a safe default.

## Debug panel
- Shows only in `?seat=` tester seats, never for normal players.

## Instructions booklet
- When a build adds or changes a player-facing rule, cost, threshold or HUD area, update the matching Instructions page and its edition stamp in the same build.

## Locked game rules
- Ship's Brandy: a flat −1 on the test (not disadvantage). The label reads "Ship's Brandy: −1".
- Smelling Salts: cancel the whole loss if it is 2 or less. On a loss of 3 or more they stay readied and are not used up. Readied Salts survive the night.
- Kits show their remaining uses (for example "1 use").

## Art
- Portraits are almost-monotone, realistic painted gothic portraits in one shared style: same frame, crop, eye line and brightness.
- Portrait files live at `/portraits/<calling>.jpg`.
