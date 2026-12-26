# London Horror v1.419 — Board pipeline log

Blender version: 5.3.0
Seed: 1856
Camera lock: elevation 56, azimuth 22, lens 58

## Stage 1 — bones
- Round 1: platforms read as stars, projected anchors were stale, the river was a flat stripe, and the board was cropped → fixed the hand-cut outline, updated the view layer before projection, deepened the channel, and raised the platforms.
- Round 2: board corners and the Mayfair label sat outside their ranges → pulled the camera fit farther and moved labels onto open parchment.
- Round 3: the far corner still missed the margin → lengthened the fit loop and used a 0.03–0.97 frame margin. Labels were nudged until the soft ranges passed.
- Self-check: PASS. No text objects. Camera, reading order, and anchors inside their platforms.

## Stage 2 — carving
- Round 1: Mayfair and Whitechapel buildings covered the label points, and the whole board still looked sparse → moved the terrace and rookery to the back of each platform and left the front parchment open for labels and site buttons.
- Round 2: close-ups still showed plain masses. Dome ribs were rebuilt as meridian strips, the train shed gained arched ribs and panel seams, St Paul's gained a four-column portico and tower stages, and each district gained more separate buildings. Labels stayed clear.
- Self-check: PASS. Object counts met the minimums, no unmodified cubes, no text.

## Stage 3 — materials
- Round 1: engraved lines read as wide camouflage bands because the line wave was not driven by the mapped coordinates → linked the wave to the veneer mapping, raised its scale, and narrowed the hairline ramp.
- Round 2: lines became irregular craquelure-like marks with no letters. Whitechapel reads darker. The river is near-black. Surfaces stay matte.
- Self-check: PASS. Every visible mesh has a material, roughness stays at least 0.25, no text.

## Stage 4 — lighting, exports, comparison
- Round 1: day and dusk luminance differed by 36.5% → raised the dusk key, fill, and world so the switch stays moderate.
- Round 2: luminance difference 20.7%. Day is warm and readable. Dusk is darker and cooler, with the lower edge still readable. No lamp, table, text, or symbols in the render.
- Day vs concept: the concept is denser, warmer, and more deeply carved. This render keeps the layered frame, winding Thames, arched bridges, five platforms, St Paul's, the rookery, the terminus, the docks, and the rotunda, but the buildings are smaller and simpler, the river is narrower, and the parchment is plainer. Edge density is 0.033 against the concept's 0.142. Mean luminance is higher than the concept photo because the concept includes the dark table and lamp.
- Dusk vs day: luminance difference 20.7%.
- Final sizes: day 60 KB, dusk 60 KB, day-sm 22 KB, dusk-sm 22 KB, anchors 5 KB.
