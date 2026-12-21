import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
let failed = 0;

function check(label, cond) {
  if (cond) console.log("PASS:", label);
  else {
    console.error("FAIL:", label);
    failed++;
  }
}

const rootTsx = read("src/routes/__root.tsx");
const gameApp = read("src/components/lh/GameApp.tsx");
const engine = read("src/game/engine.ts");
const types = read("src/game/types.ts");
const sound = read("src/game/sound.ts");
const toggles = read("src/components/lh/SoundToggles.tsx");
const play = read("src/components/lh/Play.tsx");
const instr = read("src/components/lh/Instructions.tsx");
const seatDebug = read("src/components/lh/SeatDebug.tsx");
const styles = read("src/styles.css");
const labels = read("src/game/labels.ts");

// 1. Version & Save Lock
check("__root.tsx APP_NAME v1.409", rootTsx.includes('APP_NAME = "London Horror v1.409"'));
check("__root.tsx boot script accepts 1.409", rootTsx.includes('1."+"409"') || rootTsx.includes('"1.409"'));
check("GameApp.tsx VER 1.409", gameApp.includes('VER = "1.409"'));
check("GameApp.tsx loadableVersion accepts 1.409", /1.409/.test(gameApp));
check("types.ts keeps version: 1", /version:\s*1;/.test(types));

// 2. Wave A Art Manifest & Existing Asset Integrity
const platesDir = path.join(root, "public/plates");
const portraitsDir = path.join(root, "public/portraits");
const plateEntries = fs.readdirSync(platesDir, { withFileTypes: true });
check("public/plates has zero subfolders", plateEntries.every((e) => e.isFile()));
const waveAFiles = [
  "ending-triumph.jpg",
  "ending-pyrrhic.jpg",
  "ending-breach.jpg",
  "ending-fallen.jpg",
  "season-gasworks.jpg",
  "season-freeze.jpg",
  "season-parliament.jpg",
  "chronicle-masthead.png",
];
for (const f of waveAFiles) {
  const p = path.join(platesDir, f);
  check(`Wave A asset present: public/plates/${f}`, fs.existsSync(p) && fs.statSync(p).size > 10000);
}
check("public/plates total >= 24 (16 prior + 8 Wave A)", plateEntries.filter((e) => e.isFile()).length >= 24);
check("public/portraits keeps all 63 files", fs.readdirSync(portraitsDir).filter((f) => f.endsWith(".jpg")).length === 63);
for (const cap of [
  "ending-triumph",
  "ending-pyrrhic",
  "ending-breach",
  "ending-fallen",
  "season-gasworks",
  "season-freeze",
  "season-parliament",
  "chronicle-masthead",
]) {
  check(`WAVE_A_PLATE_ALT has ${cap}`, labels.includes(`"${cap}"`) && labels.includes("WAVE_A_PLATE_ALT"));
}

// 3. Pillar 1 — Deeds & Win/Loss
for (const sym of [
  "deedThresholds",
  "tableDeeds",
  "syncDeedMilestones",
  "canCallDeed",
  "callDeed",
  "endingForecast",
  "resolveEndingTier",
  "finishWithTier",
]) {
  check(`engine.ts has ${sym}`, engine.includes(sym));
}
for (const flag of ["deed-tier:1", "deed-tier:2", "deed-tier:3", "deed-called:act", "forced-reckoning", "calamity-hit:"]) {
  check(`engine.ts has ${flag}`, engine.includes(flag));
}
for (const tier of [
  "lantern-held",
  "fog-remembers",
  "quiet-survival",
  "london-goes-dark",
  "lamp-passes",
  "unproven-case",
]) {
  check(`engine.ts defines ending tier ${tier}`, engine.includes(tier));
}
check("Casebook rebalanced to +3 Deeds", engine.includes("sets * 3"));
check("Turn the Omen rebalanced to +2 Deeds", /recipient\.vp\s*\+=\s*2/.test(engine));
check("District Held rebalanced to +2 Deeds", /pl\.vp\s*\+=\s*2/.test(engine));
check("2-4P crown First Chronicler of the Veil", gameApp.includes("First Chronicler of the Veil") || engine.includes("First Chronicler of the Veil"));
check("UI has data-deeds-pill", play.includes("data-deeds-pill"));
check("UI has data-ending-plate", gameApp.includes("data-ending-plate"));
check("UI has data-season-plate", gameApp.includes("data-season-plate") || play.includes("data-season-plate"));
check("UI has data-chronicle-masthead", play.includes("data-chronicle-masthead"));

// 4. Pillar 2 — Theo Adaptive Score
for (const sym of [
  "DAY_PIANO_SCORE",
  "NIGHT_PIANO_SCORE",
  "RAIN_DAY_PIANO_SCORE",
  "RAIN_NIGHT_PIANO_SCORE",
  "HIGH_TERROR_PIANO_SCORE",
  "HIGH_TERROR_VIOLIN_SCORE",
  "setMusicContext",
  "playViolinPhrase",
]) {
  check(`sound.ts has ${sym}`, sound.includes(sym));
}
check("sound.ts Terror hysteresis >= 8", sound.includes("terror >= 8"));
check("sound.ts Terror hysteresis <= 6", sound.includes("terror <= 6"));
check("sound.ts Terror 12 escalation", sound.includes("terror >= 12") || sound.includes("(musicCtx.terror ?? 0) >= 12"));
check("SoundToggles.tsx has Music: on / Music: off", toggles.includes("Music: on") && toggles.includes("Music: off"));

// 5. Pillar 4 — Booklet, SeatDebug & v1.408 Regressions
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions.tsx keeps exact 18 pages", pageCount === 18);
check("SeatDebug.tsx updated to v1.409 Helpers", seatDebug.includes("v1.409 Helpers"));
check("v1.408 regression: repairCreationDraft intact", engine.includes("repairCreationDraft"));
check("v1.408 regression: Step I portrait CSS intact", styles.includes("v1.408 Step I portrait visibility"));
check("v1.408 regression: folioPast guard intact", gameApp.includes("folioPast"));

if (failed > 0) {
  console.error(`\nFAILED: ${failed} check(s).`);
  process.exit(1);
}
console.log("\nALL v1.409 CHECKS PASSED.");
