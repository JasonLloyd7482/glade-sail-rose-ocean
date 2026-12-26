# London Horror — Main Board Redesign · Multi-Pass Blender (bpy) Art Direction Spec

**Visual Director:** Dylan (Art & UI)
**Concept:** Hermes image 4, *layered parchment board*, chosen by Jason: `/workspace/london-horror-board-redesign/concept-board-layered-parchment.png` (same file beside this spec as `/workspace/london-horror-v1.4-prompts/concept-board-layered-parchment.png`)
**Director reference sheet (concept + district placement diagram):** `/workspace/london-horror-board-redesign/board-redesign-reference-sheet.png`
**Grounded on:** `/workspace/lh-1364/repo` at London Horror **v1.418** (`9e83f72`)
**Style precedent:** `/workspace/london-horror-v1.412-3d/BPY_3D_SPEC.md` and `scripts/blender/render_v1412_assets.py`
**Target:** the next London Horror build after v1.418, built with Grok Build *Build Locally* on Jason's iMac, where Blender is installed.

---

## 0. Plain-language notes for Hal and Jason (read first)

- Jason picked the **layered parchment wooden board**: a warm, antique wooden game board with the Thames cut into it as a dark river, low raised platforms for each district, and little carved wooden buildings standing on them. He wants it **very detailed and textured**, **antique and elegant**, and as close to the concept as Blender can get. It may take several rounds.
- So this plan is split into **four passes**. Each pass ends with a **proof picture** that Dylan checks. **The next pass does not start until Dylan passes the current one.** If something is off, Dylan calls a redo of that pass only.
- **Pass 1 is the only pass for the first build.** It makes the board's bones: the slab, the dark frame, the river channel, the five raised district platforms, the camera, and a placement map so the game's buttons and labels can later sit on top of the rendered board. No buildings yet.
- The game's current London map stays fully playable the whole time. The rendered board is a picture placed *behind* the existing district names, site buttons, lamps, pawn, mist and weather. If the picture is missing, players simply see today's 2D board.
- Nothing in the rendered board has words or letters. All names stay as normal game text on top.
- The oil lamp beside the board in the concept photo is only photo decoration. It is **not** part of the board.
- One small round domed building sits on the lower right of the concept. The game has only five London districts, so that rotunda becomes a **secondary landmark inside Docks & Limehouse** (read as the Royal Observatory, Greenwich). It is not a new district.
- Suggested order for Hal: fold **Section 10 (Pass 1 prompt)** into the first build prompt. Keep Sections 1–9 as the reference the later passes follow.

---

## 1. Visual lock

**Look:** an antique, elegant, layered, parchment-toned wooden board, photographed like an 1856 mourning cabinet card. Near-monotone Victorian gothic.

| Element | Direction |
|---|---|
| Board top | Warm parchment / pale boxwood veneer, fine engraved map lines, hairline cracks and craquelure, slight age staining at edges |
| District platforms | Low raised slabs of the same parchment wood, **beveled / ogee-molded edges**, a thin darker shadow line underneath so the layering reads |
| Buildings | Carved wood. Mayfair and the City in pale boxwood; Whitechapel and the docks soot-darkened; Southwark mid-tone with a soot-dark train-shed roof |
| Thames | Recessed channel, **nearly black** water with faint sepia ripple, worn banks with muddy edges |
| Bridges | Small wooden bridges with visible arches |
| Frame | Dark carved hardwood (ebony / dark walnut), molded profile, restrained corner carving. No faces, no figures, no symbols |
| Accents | Faint copper only, and only where the live UI already uses copper (hit-target highlights). No brass glare |
| Palette | Charcoal, soot ink, sepia, parchment. Rose stays reserved for live event marks in the HTML UI, never in the render |

**Quiet dread, elegant:** soot gathered in crevices and under eaves, the black river, slightly worn and chipped carving, one or two crooked chimneys in the rookery, faint water staining on the banks. **No gore.**

**Never:** occult symbols (no pentagrams, eyes, sigils, all-seeing marks, ritual circles), baked words, letters, numbers, compass lettering or map labels, gore, neon or saturated color, glossy plastic, chrome, mirror shine, cartoon outlines, the photo's oil lamp, the carved table under the board.

**Tone guardrail for later passes:** non-portrait art may grow a little more unsettling over time (Jason, 2026-12-10), but this board stays reverent and elegant. Any added unease comes from soot, shadow and wear, never from symbols or gore.

---

## 2. District-to-landmark mapping (from `src/game/world.ts` sites and `LondonMap.tsx` rows)

Live map order: `NORTH = ["mayfair", "city", "whitechapel"]`, `SOUTH = ["southwark", "docks"]`. The board keeps this reading order.

| Board position (concept) | District id | Player-facing name | Hero landmark on the platform | Sites that live here (buttons stay HTML) |
|---|---|---|---|---|
| Upper left | `mayfair` | Mayfair & Belgravia | Pale boxwood terrace of townhouses with many chimneys, iron railings, small portico doors | The Belgravia Salon, The Carlton Club, Harley Street, *(hidden)* The Sealed Library |
| Upper center | `city` | The City | St Paul's Cathedral: dome with ribs, drum with columns, west portico, twin west towers | The Bank of England, St Paul's Cathedral, London Stone, The British Museum, *(hidden)* The Vault Below Threadneedle |
| Upper right | `whitechapel` | Whitechapel | Dense soot-dark rookery of narrow leaning houses, crowded chimneys, washing lines as thin carved strips (optional) | The Rookery, The London Hospital, Christ Church, Spitalfields, *(hidden)* The Ossuary Beneath |
| Lower left | `southwark` | Southwark & the Borough | Railway terminus: arched train shed beside a gothic station front with pinnacles | London Bridge Terminus, Borough Music Hall, Cross Bones Graveyard, Bethlem Royal Hospital, *(hidden)* Beneath the Globe |
| Right side, reaching the lower right | `docks` | Docks & Limehouse | Dockyards: warehouses, cranes, masts, quay walls, a small tower; **plus the lower-right domed rotunda as a secondary landmark** (Royal Observatory, Greenwich) | West India Docks, Limehouse Opium Den, The Thames Foreshore, Royal Observatory, Greenwich, *(hidden)* The Drowned Stair |

**Why the rotunda goes to Docks & Limehouse:** it stands on its own small platform on the lower-right south bank, on the docks' side of the board. The docks district already owns Greenwich (L-DL4, Royal Observatory), whose Flamsteed House carries small domed turrets. Southwark's hero is the terminus on the lower left, so putting the rotunda there would crowd it. This keeps five districts.

**Hidden sites** never get a landmark model of their own. Their buttons appear through the existing `game.hidden[s.id]` rule and sit on the same platform.

---

## 3. Anti-boxy modeling rules (strict)

Jason has seen Blender output that was "very much a rectangle or square with lighting effects." That is an automatic redo. Every pass must show **real carved geometry**:

**Board and platforms (Pass 1)**
- Board slab: real thickness, a molded edge profile (not a flat box side), slightly eased corners.
- Frame: a swept or extruded **molding profile** (cove + bead + fillet) running around all four sides, mitered corners, shallow carved corner ornaments that are purely floral or scroll-like.
- Platforms: footprints drawn as **irregular polygons** matching the concept's slightly uneven, hand-cut outlines (City's platform has a rounded riverside lobe; the docks platform is stepped). Extrude, then **Bevel** the top edge with 3–4 segments, or apply a small ogee profile. Visible side thickness.
- River: a boolean-cut or carved channel with sloping banks, not a flat dark stripe. Bank edges slightly irregular.
- Bridges: each bridge has a deck with a slight camber, **arched openings** beneath (one or two arches), side parapets, and abutments meeting the banks.

**Buildings (Pass 2)**
- Every building is a separate object with its own footprint, height and roof. No repeated identical blocks in a row without variation.
- **Window recesses** cut or inset into walls (boolean or inset faces), with sills and lintels; door recesses with steps.
- **Chimneys** as separate stacks with pots; chimney counts vary.
- Roofs: pitched roofs with **roof-tile or slate rows** (arrayed thin strips or a tile-displacement pattern that reads at board scale), parapets, dormers on the Mayfair terrace.
- St Paul's: hemispheric dome on a **colonnaded drum**, visible **dome ribs**, lantern and ball finial (a plain ball and cross-less finial; no religious lettering), columned portico with separate columns and capitals, pediment, twin west towers with tiered stages.
- Southwark terminus: **arched train shed** roof with ribs and glazed-panel divisions, gothic station front with pointed window openings, pinnacles and a clock-less gable (no clock numerals).
- Docks: warehouse blocks with loading doors and hoist beams, **cranes** with jib, tie rods and base, ship hulls with **masts and yards**, quay walls with steps, a small square tower. Rotunda: round colonnade or pilastered drum, dome, small lantern.
- Whitechapel: narrow houses of varying heights, some leaning slightly, uneven rooflines, crowded chimneys.

**Forbidden shortcuts:** default cubes scaled into buildings, flat planes used as walls with a window texture only, a single merged blob per district, un-beveled cylinders for columns or domes, text objects of any kind.

---

## 4. Multiple passes and proof gates

Each pass writes its proof images to `public/assets/3d/board/_proof/`. **Dylan reviews each proof and answers PASS or REDO (with notes).** The next pass starts only after PASS. Proof renders can be reviewed in the browser at desktop and 390 px widths.

### Pass 1 — Board bones, camera, placement (first build)
**Build:** board slab, dark carved frame, recessed river channel, banks, three to four small bridges, five raised beveled district platforms placed as in Section 2, the small separate rotunda platform at the lower right (empty for now), the camera, neutral clay-plus-simple-wood shading.
**Also output:** the **anchor map** (Section 6.3) with projected positions of each district platform and each site anchor point.
**Proof gate files:**
- `pass1-board-clay.png` — clay render from the game camera, showing platform thickness and bevels.
- `pass1-board-shaded.png` — simple shaded render from the game camera.
- `pass1-board-anchors.png` — the shaded render with anchor markers and district ids drawn **on the proof only** (never on game assets).
- `board-anchors.json` — anchor data.
- Optional `pass1-side-angle.png` — a lower side angle proving slab, frame and platform thickness.

**Pass 1 review checklist (Dylan):**
1. Board reads as an antique layered wooden board with a dark frame, not a flat rectangle.
2. Five platforms in the right places: Mayfair upper left, City upper center, Whitechapel upper right, Southwark lower left, Docks right side. Rotunda platform lower right, clearly part of the docks side.
3. Platform edges are beveled or molded; platform thickness is visible from the game camera.
4. River is recessed, winding, nearly black, with visible banks; bridges have arches.
5. Camera is high three-quarter: tops and fronts both visible, all five districts readable, no district hidden behind another.
6. Whole board fits in frame with a small margin; no lamp, no table, no text.
7. `board-anchors.json` matches the render: each anchor falls on its platform.
8. Script runs headless with the documented Blender CLI and is repeatable.

### Pass 2 — Architectural carving
**Build:** all district buildings and landmarks from Section 3, on the approved Pass 1 platforms.
**Proof gate files:** `pass2-board-clay.png` (whole board, clay), plus one close-up clay crop per district: `pass2-mayfair.png`, `pass2-city.png`, `pass2-whitechapel.png`, `pass2-southwark.png`, `pass2-docks.png` (docks crop includes the rotunda).

**Pass 2 review checklist (Dylan):**
1. Silhouettes match the concept: terrace with chimneys, St Paul's dome/drum/portico, rookery mass, dockyard cranes and masts, terminus shed and gothic front, small rotunda.
2. Close-ups show window recesses, chimneys, columns, dome ribs, roof rows, arches, crane structure. No plain boxes.
3. Buildings vary in height and width; nothing looks like a repeated stamp.
4. Buildings stay low enough that the platform edges and the district shapes stay readable from the game camera.
5. Open parchment space remains on each platform for HTML site chips and the district label.
6. No symbols, no lettering, no clock numerals, no figures.

### Pass 3 — Materials and surface texture
**Build:** procedural materials (Section 5).
**Proof gate files:** `pass3-board-materials.png` (whole board), `pass3-detail-surface.png` (close crop of veneer, engraved lines, platform edge, river bank), `pass3-detail-rookery.png` (soot in recesses).

**Pass 3 review checklist (Dylan):**
1. Board top reads as parchment-toned wood veneer with grain and fibers, not paper or plastic.
2. Engraved street and map lines are fine, irregular, inked in sepia/soot, and contain **no letters**.
3. Wood grain direction differs between frame (dark, long grain) and platforms.
4. Soot sits in crevices, under eaves, around chimneys; Whitechapel and docks are darker overall.
5. River is nearly black with faint ripple, not blue.
6. Nothing glossy; roughness stays matte to satin.

### Pass 4 — Lighting, antique finish, comparison
**Build:** final lighting for **day** and **dusk**, antique finish, final WebP exports, comparison sheet.
**Proof gate files:** `pass4-compare-day.png` (concept left, render right, same framing), `pass4-compare-dusk.png`, `pass4-ingame-desktop.png` and `pass4-ingame-390.png` (screenshots of the board in the game with HTML labels on top).

**Pass 4 review checklist (Dylan):**
1. Side-by-side with the concept: same warmth, layering, elegance and detail level. Differences are listed honestly.
2. Day render is warm and readable; dusk render is darker and cooler with a faint warm lamp tint, matching the existing dusk mood, with no sudden brightness jump.
3. Labels and site chips on top stay legible on desktop and at 390 px.
4. File sizes within budget (Section 8).
5. No text, no symbols, no lamp in the render.

If a pass fails, redo only that pass. Extra polish rounds after Pass 4 are allowed and follow the same proof-gate rule.

---

## 5. Materials and surface detail (Pass 3 onward)

All procedural, built in shader nodes; no external texture downloads required. Existing `public/textures/worn-oak.jpg` may be used only as a subtle reference, not as the main board surface.

- **Parchment veneer (board top and platform tops):** pale warm tan base. Mix a stretched **Noise/Wave** wood grain (fine, low contrast) with a **Voronoi/Noise** fiber speckle for paper-like fibers. Add faint **craquelure** using Voronoi distance-to-edge, very low strength, as Bump and slight darkening. Roughness 0.62–0.74.
- **Engraved map lines:** a line pattern from distorted Voronoi edges or Wave bands, narrowed to hairlines, masked to the open board areas, used as shallow Bump (negative) and darkened sepia/soot in the grooves. Must never form readable letters or numbers.
- **Platform edges and sides:** slightly darker end-grain tone, fine **tool marks** (thin parallel scratches from a stretched Noise), worn lighter arrises on the bevels via `Pointiness`.
- **Dark frame:** deep walnut/ebony, strong long grain along each side, satin roughness 0.42–0.55, worn corners slightly lighter, dust/soot in the molding grooves via AO.
- **Buildings:** carved wood. Pale boxwood for Mayfair and City (fine tight grain), mid-tone for Southwark, soot-dark for Whitechapel and docks roofs. AO-driven soot in window recesses, under eaves and around chimneys. Slight edge wear.
- **River:** near-black with a faint sepia tint, roughness 0.25–0.4, subtle ripple Bump; a thin lighter muddy line along the banks. No mirror reflections of the photo lamp.
- **Bridges:** aged wood, darker than platforms, worn deck.

---

## 6. Camera, output and overlay anchors

### 6.1 Camera
- The concept is a steep oblique photo from the front-left. Use a **high three-quarter perspective camera**: elevation about **55–62° above the horizon**, azimuth about **20–30° from straight-on front**, lens about **50–70 mm** (moderate perspective, little distortion).
- It must show platform thickness and building fronts, yet be high enough that all five districts and their HTML labels stay readable and tappable.
- Frame the whole board including the frame, with a small even margin. Output aspect about **3:2** (concept is 16:9 but includes table and lamp; crop to the board).
- Lock the camera after Pass 1. Later passes must not move it, or the anchors will drift.
- **The in-game board stays flat in the page.** No CSS 3D page tilt, no `perspective` / `rotateX` on the board or its container. The depth comes only from the pre-rendered image.

### 6.2 Rendering in the game
- Pre-render to **WebP**. **Never run WebGL, three.js or a live Blender/3D canvas behind the main board.**
- Cycles (CPU or Metal) with denoise, or EEVEE with AO and soft shadows. AgX or Filmic view transform, muted sepia grade.

### 6.3 Anchor map (so HTML can sit on the render)
The script projects 3D points through the locked camera with `bpy_extras.object_utils.world_to_camera_view` and writes normalized coordinates (0–1, origin top-left) to `public/assets/3d/board/board-anchors.json`:

```json
{
  "version": 1,
  "image": { "width": 1800, "height": 1200 },
  "districts": {
    "mayfair":     { "label": [0.00, 0.00], "polygon": [[0.00, 0.00]], "sites": { "L-MB1": [0.00, 0.00], "L-MB2": [0.00, 0.00], "L-MB3": [0.00, 0.00], "L-MBH": [0.00, 0.00] } },
    "city":        { "label": [0.00, 0.00], "polygon": [], "sites": { "L-TC1": [], "L-TC2": [], "L-TC3": [], "L-TC4": [], "L-TCH": [] } },
    "whitechapel": { "label": [0.00, 0.00], "polygon": [], "sites": { "L-WC1": [], "L-WC2": [], "L-WC3": [], "L-WCH": [] } },
    "southwark":   { "label": [0.00, 0.00], "polygon": [], "sites": { "L-SB1": [], "L-SB2": [], "L-SB3": [], "L-SB4": [], "L-SBH": [] } },
    "docks":       { "label": [0.00, 0.00], "polygon": [], "sites": { "L-DL1": [], "L-DL2": [], "L-DL3": [], "L-DL4": [], "L-DLH": [] } }
  }
}
```

Site anchors are small empty spots on each platform kept clear of buildings, so HTML site chips can sit there from Pass 2 onward. Include hidden-site anchors too; the UI shows them only when revealed.

---

## 7. Integration with the existing interactive map

### 7.1 What exists today (v1.418)
- `LondonMap.tsx` renders `.lh-table` → `.lh-sheet` containing the Thames mist layer (`.lh-thames-mist`), the weather layer (`.lh-weather.is-<weather>`), a compass "N", a 3-column grid of north `District` cards, an SVG `.lh-thames` river (with the text "The Thames"), and a south row where Southwark spans 3 columns and Docks spans 2. The `.lh-map-card` sits below.
- Each `District` has a `.lh-district-name` button (`data-area`) that focuses the district's first site (or the player's site if there), optional LOCKDOWN / risk badges, and a list of `button.lh-site` (`data-site`).
- Site buttons carry: lamp dot (`.lh-lamp`, `data-lamp`), travel-lamp glow (`.lh-map-lamp`, `.is-travel`), gaslamp spotlight (`data-gaslamp-spotlight`), the brass pawn image when the player is there (`investigator-pawn.webp` with `.lh-pawn-halo`), ink scars (`data-ink-scar` ward / worsened / lockdown), living scars (ward-active, horror-smudge, banished, fallen-cross, riot), older scars (warded, breached, scarred), omen seal, familiar-face dot and stance pill, ward/breach pulse classes from `mapPulse`, "You" and other players present, crowded / empties-after-dark marks, season tags (cordon, banks), and notes.
- Dusk: `dusk = game.phase === "night" || (game.phase === "day" && p.hours <= 2)` in `Play.tsx`; adds `.is-dusk` and `data-dusk`.
- Dread: `data-dread` = `dreadBand(game.terror)` (low / mid / high) changes sheet tone and edge shadow.

### 7.2 Integration rules
1. **Preserve every existing interaction and marker listed in 7.1.** Do not remove or rename `data-london-map`, `data-district`, `data-area`, `data-site`, `data-map-card`, `data-thames`, `data-dusk`, `data-dread`, or the button handlers (`onFocus`, travel, site action). Keep keyboard focus and `aria-pressed`.
2. **Recommended layout: rendered board on top, site lists kept.** Place the rendered board as the background of `.lh-sheet`. Overlay the five **district name labels** on their platforms using the anchors. Keep each district's **site buttons** as the same real buttons, grouped under or inside its district area.
   - **Desktop:** district labels and compact site chips may sit on the board at their anchors. Each chip keeps the lamp dot, pawn, scars and badges. If chips cannot fit on a platform without covering the landmark, keep the site list as a parchment strip directly beneath that district's part of the board.
   - **390 px phone:** show the rendered board with district labels on it, then the existing site button lists **below the board, grouped by district**, in the current order. Do not force full site buttons onto the small board image; at 390 px the board is only about 360 px wide and site buttons carry several lines of text.
3. **Labels:** district labels on parchment use **dark soot ink**. At dusk the parchment darkens; keep labels legible (the current CSS switches `.lh-district-name` to light parchment at dusk). Keep whichever meets contrast, but never copper text on parchment.
4. **Dusk and dread:** swap to the dusk render when `dusk` is true. Dread mid/high can keep the existing CSS edge shading on `.lh-table`; do not add flashing or pulsing.
5. **Mist, weather, ink scars, pawn, lamps:** keep the existing overlay layers above the render, `pointer-events: none` on decorative layers so taps reach buttons.
6. **Fallback:** if the board WebP is missing or fails to load, show the current 2D board exactly as today. Use an `<img>` with `onError` (as `Asset3D` does) or a preload check that sets a class; never leave a broken image icon. Note that `Asset3D` returns `fallback` (default `null`) on error, so the fallback must be the existing 2D map markup, not nothing.
7. **390 px:** no horizontal overflow; board image scales with `width: 100%; height: auto`; tap targets stay at least 44 px tall.
8. **Reduced motion and photosensitivity:** static images only. No animated board transitions between day and dusk beyond the existing behavior; under `prefers-reduced-motion: reduce` nothing on the board animates. No flashing.
9. **Flat page:** no CSS 3D tilt on the board.
10. Player-facing wording stays "Portrait", never "Plate".

### 7.3 Integration risks found in the current code
- **Site buttons are text-heavy.** Each `button.lh-site` shows the site name, type, state, crowd/moon marks, presence, season tags and notes. Overlaying them directly on platforms will cover landmarks and collide at 390 px. Hence rule 7.2.2.
- **Hidden sites appear later.** Districts gain a fourth or fifth button when `game.hidden[s.id]` turns true, so overlay space must allow for the hidden site.
- **South row is uneven.** Southwark spans 3 of 5 columns and Docks 2, and on phones the grids stack into one column. Any absolutely positioned overlay must be computed from the rendered image box (percent of image width/height), and must be re-checked when the layout stacks.
- **District name is a button, not just a label.** `.lh-district-name` focuses a site. Moving it onto the board must keep it a button with its handler and badges.
- **Dusk label color conflict.** Labels on parchment should be dark soot ink, but the dusk CSS makes district names light. Needs a contrast check on the dusk render.
- **Existing SVG river contains text** ("The Thames"). That is live HTML/SVG, not the render; if the SVG river is hidden once the rendered river shows, make sure nothing else depended on it.
- **Fallback default.** `Asset3D`'s default fallback is `null`; using it unchanged for the board would show nothing if the image failed.
- **Compass "N"** is HTML text at the sheet's top right; keep it clear of the frame and Whitechapel label.
- **Board image weight** on phones: a detailed render can be large; follow the budgets in Section 8 and serve a smaller phone size.

---

## 8. Outputs, sizes, budgets, and Blender CLI

**Script:** `scripts/blender/render_board_redesign.py` (standalone, repeatable, uses built-in `bpy`, `bmesh`, `mathutils`, `bpy_extras`; may reuse helpers from `render_v1412_assets.py`). Accept an optional pass argument, e.g. `-- --pass 1`.

**macOS Blender CLI on Jason's iMac:**
```bash
BLENDER_BIN="$(command -v blender || echo /Applications/Blender.app/Contents/MacOS/Blender)"
if [ -x "$BLENDER_BIN" ]; then
  "$BLENDER_BIN" --background --factory-startup --python scripts/blender/render_board_redesign.py -- --pass 1
else
  echo "Blender CLI not found — keeping existing 2D board."
fi
```

**Output folder:** `public/assets/3d/board/`

| File | Size | Budget | Pass |
|---|---|---|---|
| `london-board-day.webp` | 1800×1200 | ≤ 320 KB | 4 (Pass 1 may write a placeholder shaded version) |
| `london-board-dusk.webp` | 1800×1200 | ≤ 320 KB | 4 |
| `london-board-day-sm.webp` | 900×600 | ≤ 120 KB | 4 (phones) |
| `london-board-dusk-sm.webp` | 900×600 | ≤ 120 KB | 4 (phones) |
| `board-anchors.json` | — | ≤ 8 KB | 1 |
| `_proof/*` | 1800×1200 or crops | proof only, not shipped to players | each pass |

Render masters at 2× (3600×2400) and downsample for crisp edges. WebP quality about 82–88; check the budget and lower quality slightly before lowering resolution.

---

## 9. Day and dusk lighting

- **Day:** soft warm window-light key from upper left, gentle fill, soft contact shadows under platforms, bridges and buildings. Matches the concept's warm sepia daylight.
- **Dusk:** lower, dimmer key, cooler shadows, slightly darker parchment, a faint warm lift on the lower edges, with no lamp modeled on the board. Should feel like the existing dusk sheet: darker, warmer at the lower edge, still readable.
- Day and dusk use the **same camera and geometry**, only lighting and grade change, so anchors stay valid for both.
- Keep the brightness difference between day and dusk moderate so switching never feels like a flash.

---

## 10. Paste-ready Grok Build prompt — Pass 1 only

```text
LONDON HORROR — MAIN BOARD REDESIGN, BLENDER PASS 1 ONLY (board bones, camera, placement)

Reference images (attach both):
- Concept chosen by Jason: concept-board-layered-parchment.png (layered parchment-toned wooden board, raised district platforms, recessed dark Thames, dark carved frame).
- Director reference sheet: board-redesign-reference-sheet.png (concept + district placement diagram; diagram labels are for us only).

Goal of this pass: build the board's base in Blender and prove its layout. Do NOT model buildings yet. Do NOT change gameplay, saves, or the current 2D London map behavior.

1. Create scripts/blender/render_board_redesign.py (standalone, repeatable, built-in bpy/bmesh/mathutils/bpy_extras only; reuse helpers from scripts/blender/render_v1412_assets.py where useful). Accept "-- --pass 1".
2. Model with real geometry, not plain boxes:
   - Board slab with real thickness and a molded edge.
   - Dark carved hardwood frame with a swept molding profile (cove + bead + fillet), mitered corners, shallow scroll-like corner carving. No faces, figures or symbols.
   - Recessed, winding Thames channel with sloping, slightly irregular banks, nearly black.
   - Three or four small wooden bridges with cambered decks, arched openings, parapets and abutments.
   - Five low raised district platforms with irregular hand-cut outlines and beveled/molded top edges, visible thickness:
       mayfair = upper left; city = upper center (rounded riverside lobe); whitechapel = upper right;
       southwark = lower left; docks = right side reaching the lower right.
   - One small separate round platform at the lower right, on the docks side, for the future domed rotunda (leave empty).
3. Camera: high three-quarter perspective, about 55–62° above the horizon, about 20–30° from straight front, 50–70 mm lens. Show platform thickness and fronts; keep all five districts readable. Frame the whole board with a small margin, aspect 3:2. Save the camera settings in the script so later passes reuse them exactly.
4. Shading for this pass: clay for the clay proof, simple matte parchment wood and dark frame for the shaded proof. No lamp, no table, no text, no letters, no symbols.
5. Anchors: project district label points, platform outline polygons and site anchor points through the camera (bpy_extras.object_utils.world_to_camera_view) and write public/assets/3d/board/board-anchors.json with normalized top-left coordinates for:
   mayfair L-MB1 L-MB2 L-MB3 L-MBH; city L-TC1 L-TC2 L-TC3 L-TC4 L-TCH; whitechapel L-WC1 L-WC2 L-WC3 L-WCH;
   southwark L-SB1 L-SB2 L-SB3 L-SB4 L-SBH; docks L-DL1 L-DL2 L-DL3 L-DL4 L-DLH.
6. Run on macOS:
   BLENDER_BIN="$(command -v blender || echo /Applications/Blender.app/Contents/MacOS/Blender)"
   "$BLENDER_BIN" --background --factory-startup --python scripts/blender/render_board_redesign.py -- --pass 1
   If Blender is missing, change nothing in the game and report it.
7. Proof gate outputs in public/assets/3d/board/_proof/:
   pass1-board-clay.png, pass1-board-shaded.png, pass1-board-anchors.png (markers and ids on the proof only), optional pass1-side-angle.png; plus public/assets/3d/board/board-anchors.json.
8. Do not wire the render into the game in Pass 1, except optionally behind a disabled flag. The live London map stays exactly as it is. No WebGL. No CSS 3D tilt.
9. Stop after Pass 1 and hand the proof images to Dylan for review. Passes 2–4 (buildings, materials, lighting) wait for Dylan's PASS.

Pass 1 is acceptable only if: the board looks like an antique layered wooden board with a dark frame; the five platforms and the small rotunda platform sit as listed; platform edges are beveled with visible thickness; the river is recessed and nearly black with arched bridges; the camera is high three-quarter and shows every district; there is no text, symbol, lamp or table; and the anchors line up with the platforms.
```

---

## 11. Later passes in brief (not for the first build)
- **Pass 2:** carve every district's buildings per Sections 2 and 3; keep clear anchor spots; proof with clay whole-board and per-district close-ups.
- **Pass 3:** procedural materials per Section 5; proof with surface and rookery detail crops.
- **Pass 4:** day and dusk lighting, antique finish, final WebP exports and budgets, side-by-side compare with the concept, then wire the board into `LondonMap.tsx` per Section 7 behind the fallback, and screenshot desktop and 390 px.
