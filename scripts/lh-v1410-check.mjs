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
const cards = read("src/game/cards.ts");
const evidence = read("src/components/lh/EvidenceNote.tsx");

// 1. Stamps & saves
check("__root.tsx APP_NAME v1.410", rootTsx.includes('APP_NAME = "London Horror v1.410"'));
check("__root.tsx boot script accepts 1.410", rootTsx.includes('1."+"410"') || rootTsx.includes('"1.410"'));
check("__root.tsx boot script still accepts 1.326", rootTsx.includes("1.326") || rootTsx.includes('1."+"326"'));
check("GameApp.tsx VER 1.410", gameApp.includes('VER = "1.410"'));
check("GameApp.tsx loadableVersion accepts 1.410", gameApp.includes('v === "1." + "410"') || gameApp.includes('"1.410"'));
check("GameApp.tsx loadableVersion accepts 1.409", gameApp.includes('v === "1." + "409"') || gameApp.includes('"1.409"'));
check("engine.ts displayVersion 1.410", engine.includes('displayVersion: "1.410"'));
check("SeatDebug.tsx has v1.410 Helpers", seatDebug.includes("v1.410 Helpers"));
check("types.ts keeps version: 1", /version:\s*1;/.test(types));

// 2. Booklet
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions.tsx keeps exact 18 pages", pageCount === 18);
check("Instructions.tsx has data-edition footer", instr.includes("data-edition"));

// 3. FIX 1 masthead
const mastheadCount = (play.match(/data-chronicle-masthead=""/g) || []).length;
const mastheadBandCount = (play.match(/lh-chronicle-masthead/g) || []).length;
check("Play.tsx has two chronicle masthead containers", mastheadCount === 2);
check("both masthead containers carry lh-chronicle-masthead", mastheadBandCount === 2);
check("styles.css has parchment masthead band", styles.includes("[data-chronicle-masthead].lh-chronicle-masthead") && styles.includes("background: #efe3cd"));
check("Play.tsx still references chronicle-masthead.png", play.includes("/plates/chronicle-masthead.png"));
check("masthead image is not inverted", !/chronicle-masthead[\s\S]{0,240}invert\(/.test(play) && !/lh-chronicle-masthead[\s\S]{0,240}invert\(/.test(styles));

// 4. FIX 2 endings
check("rankOf no longer returns fog-remembers survivor phrase", !engine.includes("Survived, but the fog remembers you"));
check('rankOf returns "Survivor"', /function rankOf[\s\S]*return "Survivor";/.test(engine));
check("Instructions.tsx no longer has fog-remembers survivor phrase", !instr.includes("Survived, but the fog remembers you"));
check("Instructions.tsx lowest rank is Survivor", instr.includes("fewer than 40") && instr.includes("<em>Survivor</em>"));
check("GameApp.tsx has data-ending-tagline", gameApp.includes("data-ending-tagline"));
check("Lantern Held tagline present", engine.includes("London rallied in time; the veil holds.") || gameApp.includes("London rallied in time; the veil holds."));
check('debugPreviewEnding accepts "fog"', engine.includes('"fog"') && engine.includes("fog-remembers"));
check('debugPreviewEnding accepts "unproven"', engine.includes('"unproven"') && engine.includes("unproven-case"));
check("SeatDebug.tsx has Fog Remembers", seatDebug.includes("Fog Remembers"));
check("SeatDebug.tsx has Unproven", seatDebug.includes("Unproven"));

// 5. FIX 3 VP sweep
const scanFiles = [];
for (const dir of ["src/game", "src/components/lh", "src/routes"]) {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    if (/\.(ts|tsx)$/.test(name)) scanFiles.push(path.join(dir, name));
  }
}
const vpHits = [];
for (const rel of scanFiles) {
  const text = read(rel);
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!/\bVP\b/.test(line)) return;
    const allowed =
      line.includes("(?:VP|Deeds)") ||
      line.includes("|VP|") ||
      line.includes("deedsWording") ||
      line.includes("\\bVP\\b");
    if (!allowed) vpHits.push(`${rel}:${i + 1}: ${line.trim()}`);
  });
}
check("no leftover player-facing VP outside legacy regexes", vpHits.length === 0);
if (vpHits.length) vpHits.forEach((hit) => console.error("  VP hit:", hit));
check("cards.ts has no Reward: N VP", !/Reward:\s*\d+\s+VP/.test(cards));
check("engine.ts has no Reward: N VP", !/Reward:\s*\d+\s+VP/.test(engine));
check("cards.ts has no N VP and a pouch", !/\d+\s+VP and a pouch/.test(cards));
check("engine.ts has no N VP and a pouch", !/\d+\s+VP and a pouch/.test(engine));
check("deedsWording exists", evidence.includes("export function deedsWording"));
check("readLedger applies deedsWording", /export function readLedger[\s\S]*deedsWording\(text\)/.test(evidence));

// 6. FIX 4 title audio row
check("Title SoundToggles wrapper is not max-w-xs", /data-title-audio=""[\s\S]{0,80}max-w-sm|max-w-sm[\s\S]{0,80}data-title-audio=""/.test(gameApp));
check("Title SoundToggles wrapper dropped max-w-xs", !/max-w-xs flex-wrap justify-center gap-2">\s*<SoundToggles/.test(gameApp));
check("SoundToggles.tsx has Music: on / Music: off", toggles.includes("Music: on") && toggles.includes("Music: off"));

// 7. FIX 5 milestone toasts
check("engine.ts has pendingMilestoneNotices", engine.includes("pendingMilestoneNotices"));
check("engine.ts has flushMilestoneNotices", engine.includes("flushMilestoneNotices"));
check("syncDeedMilestones no longer gates on empty notice", !engine.includes("if (!g.notice) g.notice = msg;"));
check("quietLegacy path still present", engine.includes("quietLegacy"));
check("repairLoaded still quiet-syncs milestones", engine.includes("syncDeedMilestones(g, { quietLegacy: true })"));

// 8. FIX 6 favicon
const icoPath = path.join(root, "public/favicon.ico");
const svgPath = path.join(root, "public/favicon.svg");
check("public/favicon.ico exists", fs.existsSync(icoPath) && fs.statSync(icoPath).size > 0);
if (fs.existsSync(icoPath)) {
  const ico = fs.readFileSync(icoPath);
  check("public/favicon.ico is a real ICO", ico.length >= 4 && ico[0] === 0 && ico[1] === 0 && ico[2] === 1 && ico[3] === 0);
} else {
  check("public/favicon.ico is a real ICO", false);
}
check("public/favicon.svg still exists", fs.existsSync(svgPath));
check("__root.tsx links /favicon.ico", rootTsx.includes("/favicon.ico"));
check("__root.tsx keeps /favicon.svg", rootTsx.includes("/favicon.svg"));

// 9. Assets
const platesDir = path.join(root, "public/plates");
const portraitsDir = path.join(root, "public/portraits");
const plateEntries = fs.readdirSync(platesDir, { withFileTypes: true });
check("public/portraits has exactly 63 jpg", fs.readdirSync(portraitsDir).filter((f) => f.endsWith(".jpg")).length === 63);
check("public/plates has exactly 24 files", plateEntries.filter((e) => e.isFile()).length === 24);
check("public/plates has zero subfolders", plateEntries.every((e) => e.isFile()));
for (const f of [
  "ending-triumph.jpg",
  "ending-pyrrhic.jpg",
  "ending-breach.jpg",
  "ending-fallen.jpg",
  "season-gasworks.jpg",
  "season-freeze.jpg",
  "season-parliament.jpg",
  "chronicle-masthead.png",
]) {
  check(`Wave A asset present: public/plates/${f}`, fs.existsSync(path.join(platesDir, f)));
}

// 10. v1.409 regressions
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
for (const flag of ["deed-tier:1", "deed-tier:2", "deed-tier:3", "deed-called:act", "forced-reckoning"]) {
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
check("2-4P crown First Chronicler of the Veil", gameApp.includes("First Chronicler of the Veil") || engine.includes("First Chronicler of the Veil"));
check("UI has data-deeds-pill", play.includes("data-deeds-pill"));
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
check("UI has data-ending-plate", gameApp.includes("data-ending-plate"));
check("UI has data-season-plate", gameApp.includes("data-season-plate") || play.includes("data-season-plate"));

// 11. v1.408 regressions
check("v1.408 regression: repairCreationDraft intact", engine.includes("repairCreationDraft"));
check("v1.408 regression: Step I portrait CSS intact", styles.includes("v1.408 Step I portrait visibility"));
check("v1.408 regression: folioPast guard intact", gameApp.includes("folioPast"));

if (failed > 0) {
  console.error(`\nFAILED: ${failed} check(s).`);
  process.exit(1);
}
console.log("\nALL v1.410 CHECKS PASSED.");
