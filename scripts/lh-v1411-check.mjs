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
const events = read("src/game/events.ts");
const world = read("src/game/world.ts");
const people = read("src/game/people.ts");
const londonMap = read("src/components/lh/LondonMap.tsx");

// 1. Stamps & saves
check("__root.tsx APP_NAME v1.411", rootTsx.includes('APP_NAME = "London Horror v1.411"'));
check("__root.tsx boot script accepts 1.411", rootTsx.includes('1."+"411"') || rootTsx.includes('"1.411"'));
check("__root.tsx boot script still accepts 1.410", rootTsx.includes('1."+"410"') || rootTsx.includes('"1.410"'));
check("__root.tsx boot script still accepts 1.326", rootTsx.includes("1.326") || rootTsx.includes('1."+"326"'));
check("GameApp.tsx VER 1.411", gameApp.includes('VER = "1.411"'));
check("GameApp.tsx loadableVersion accepts 1.410", gameApp.includes('v === "1." + "410"') || gameApp.includes('"1.410"'));
check("engine.ts displayVersion 1.411", engine.includes('displayVersion: "1.411"'));
check("types.ts keeps version: 1", /version:\s*1;/.test(types));
check("types.ts eventLedger optional", types.includes("eventLedger?:"));
check("types.ts witnessFlags optional", types.includes("witnessFlags?:"));
check("types.ts antagonistTelegraph optional", types.includes("antagonistTelegraph?:"));
check("types.ts antagonistTrace optional", types.includes("antagonistTrace?:"));
check("SeatDebug.tsx has v1.411 Helpers", seatDebug.includes("v1.411 Helpers"));
check("SeatDebug.tsx has Trigger Unsettling Event", seatDebug.includes("Trigger Unsettling Event"));

// 2. Booklet
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions.tsx has exact 19 pages", pageCount === 19);
check("Instructions.tsx has data-edition footer", instr.includes("data-edition"));
check("Instructions.tsx Page 19 covers Edition v1.411", instr.includes("id: 19") && instr.includes("Edition v1.411"));

// 3. Prologue
check("prologue heading present verbatim", events.includes("LONDON, AUTUMN 1856.") || instr.includes("LONDON, AUTUMN 1856.") || gameApp.includes("LONDON, AUTUMN 1856."));
check("GameApp.tsx has data-prologue-open", gameApp.includes("data-prologue-open"));
check("GameApp.tsx has data-prologue-modal", gameApp.includes("data-prologue-modal"));

// 4. Unsettling events engine
check("events.ts exists", fs.existsSync(path.join(root, "src/game/events.ts")));
check("events.ts exports UNSETTLING_EVENTS", events.includes("export const UNSETTLING_EVENTS"));
check("events.ts exports ledgerOf", events.includes("export function ledgerOf"));
check("events.ts exports ANTAGONIST_TRACES", events.includes("export const ANTAGONIST_TRACES"));
check("events.ts exports STREET_WITNESSES", events.includes("export const STREET_WITNESSES"));
for (const id of [
  "e1_lamplighters_ledger",
  "e2_unclaimed_trunk",
  "e3_knock_3am",
  "e4_physicians_carriage",
  "e5_pawnshop_bell",
  "e6_clock_thirteen",
  "r1_thirteenth_lamp",
  "r2_cab_no_driver",
  "r3_chalk_boy",
  "r4_parlour_clock_four",
  "r5_rivermans_bell",
  "r6_ledger_bank_queue",
  "r7_crowd_looking_up",
  "r8_logbook_written_ahead",
  "r9_passenger_never_eats",
  "r10_bell_buoy_calm_water",
  "r11_telegram_from_home",
  "r12_salt_library_steps",
]) {
  check(`events.ts has ${id}`, events.includes(id));
}
for (const plate of ["po1", "eu1", "sa2", "as1", "af1"]) {
  check(`events.ts wires abroad plate ${plate}`, events.includes(`plateId: "${plate}"`));
}
check("events.ts has 8 antagonist traces", (events.match(/A single black glove|Someone paid the corner cabman|Three parish notices|altar-wax and cold river-silt|painted-over crests|Every stray dog|pocket-watch sits stopped|fresh sprig of yew/g) || []).length === 8);
check("events.ts has barnaby", events.includes('id: "barnaby"'));
check("events.ts has minnie", events.includes('id: "minnie"'));
check("events.ts has pargeter", events.includes('id: "pargeter"'));

// 5. Weather & synergies
check("world.ts fog mentions Stealth/Slip-away", /id: "fog"[\s\S]{0,180}Stealth\/Slip-away/.test(world));
check("world.ts fog mentions Tense Ward", /id: "fog"[\s\S]{0,220}Tense/.test(world) && world.includes("Ward"));
check("world.ts rain mentions Cleanse", /id: "rain"[\s\S]{0,180}Cleanse/.test(world));
check("engine.ts exports activeSynergies", engine.includes("export function activeSynergies"));
check("engine.ts has syn-chalk-holy", engine.includes("syn-chalk-holy"));
check("engine.ts has syn-cab-cane", engine.includes("syn-cab-cane"));
check("engine.ts has syn-laud-relic", engine.includes("syn-laud-relic"));
check("engine.ts has Mirror+Salts Arcane synergy", engine.includes("Dejima Bronze Mirror + Smelling Salts"));
check("Play.tsx has data-synergies", play.includes("data-synergies"));
check("Play.tsx has data-weather-hook", play.includes("data-weather-hook"));

// 6. Caseboard, rumour, deeds popover
check("Play.tsx has data-caseboard-toggle", play.includes("data-caseboard-toggle"));
check("Play.tsx has data-caseboard-drawer", play.includes("data-caseboard-drawer"));
check("Play.tsx has data-call-deed-status", play.includes("data-call-deed-status"));
check("Play.tsx has data-roll-deed-note", play.includes("data-roll-deed-note"));
check("Play.tsx has data-unfinished-business", play.includes("data-unfinished-business"));
check("Play.tsx has data-antagonist-trace", play.includes("data-antagonist-trace"));
check("Play.tsx has data-witness-card", play.includes("data-witness-card"));
check("Play.tsx has Earn Deeds from Opening Commissions", play.includes("Earn Deeds from Opening Commissions"));
check("engine.ts has CITY RUMOUR", engine.includes("CITY RUMOUR"));

// 7. Wave B plates & assets
const platesDir = path.join(root, "public/plates");
const portraitsDir = path.join(root, "public/portraits");
const plateEntries = fs.readdirSync(platesDir, { withFileTypes: true });
check("public/plates has exactly 34 files", plateEntries.filter((e) => e.isFile()).length === 34);
check("public/plates has zero subfolders", plateEntries.every((e) => e.isFile()));
for (const f of ["tc2.jpg", "tc1.jpg", "sb1.jpg", "dl1.jpg", "dls2.jpg", "eu1.jpg", "as1.jpg", "sa2.jpg", "af1.jpg", "po1.jpg"]) {
  check(`Wave B asset present: public/plates/${f}`, fs.existsSync(path.join(platesDir, f)));
}
for (const key of ["tc2", "tc1", "sb1", "dl1", "dls2", "eu1", "as1", "sa2", "af1", "po1"]) {
  check(`Play.tsx PLATE_ALT has ${key}`, play.includes(`${key}:`));
}
check("public/portraits has exactly 63 jpg", fs.readdirSync(portraitsDir).filter((f) => f.endsWith(".jpg")).length === 63);
const icoPath = path.join(root, "public/favicon.ico");
check("public/favicon.ico exists", fs.existsSync(icoPath) && fs.statSync(icoPath).size > 0);
if (fs.existsSync(icoPath)) {
  const ico = fs.readFileSync(icoPath);
  check("public/favicon.ico is a real ICO", ico.length >= 4 && ico[0] === 0 && ico[1] === 0 && ico[2] === 1 && ico[3] === 0);
} else {
  check("public/favicon.ico is a real ICO", false);
}

// 8. Audio & polish
for (const name of ["deedMilestone", "waxSeal", "endingTriumph", "endingPyrrhic", "endingBreach", "endingFallen"]) {
  check(`sound.ts has ${name}`, sound.includes(name));
}
check("sound.ts playViolinPhrase has peaking filter", sound.includes("playViolinPhrase") && sound.includes('type = "peaking"'));
check("engine.ts exports isDistrictLockdownRisk", engine.includes("export function isDistrictLockdownRisk"));
check("LondonMap.tsx has data-lockdown-risk", londonMap.includes("data-lockdown-risk"));
check("GameApp.tsx has londonhorror.keepsake.v1", gameApp.includes("londonhorror.keepsake.v1"));
check("GameApp.tsx has data-keepsake-card", gameApp.includes("data-keepsake-card"));
check("GameApp.tsx has data-ending-deeds", gameApp.includes("data-ending-deeds"));
check("GameApp.tsx has data-season-rule", gameApp.includes("data-season-rule"));
check("people.ts exports PORTRAIT_NAMES", people.includes("export const PORTRAIT_NAMES"));

// 9. v1.410 / v1.409 / v1.408 regressions
const mastheadCount = (play.match(/data-chronicle-masthead=""/g) || []).length;
const mastheadBandCount = (play.match(/lh-chronicle-masthead/g) || []).length;
check("[Nix] Play.tsx has two chronicle masthead containers", mastheadCount === 2);
check("[Nix] both masthead containers carry lh-chronicle-masthead", mastheadBandCount === 2);
check("[Nix] styles.css has parchment masthead band", styles.includes("[data-chronicle-masthead].lh-chronicle-masthead") && styles.includes("background: #efe3cd"));
check("[Nix] masthead image is not inverted", !/chronicle-masthead[\s\S]{0,240}invert\(/.test(play) && !/lh-chronicle-masthead[\s\S]{0,240}invert\(/.test(styles));
check('[Nix] rankOf returns "Survivor"', /function rankOf[\s\S]*return "Survivor";/.test(engine));
check("[Nix] Lantern Held tagline present", engine.includes("London rallied in time; the veil holds.") || gameApp.includes("London rallied in time; the veil holds."));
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
check("[Nix] no leftover player-facing VP outside legacy regexes", vpHits.length === 0);
if (vpHits.length) vpHits.forEach((hit) => console.error("  VP hit:", hit));
check("[Nix] Title SoundToggles wrapper is not max-w-xs", /data-title-audio=""[\s\S]{0,80}max-w-sm|max-w-sm[\s\S]{0,80}data-title-audio=""/.test(gameApp));
check("[Nix] SoundToggles.tsx has Music: on / Music: off", toggles.includes("Music: on") && toggles.includes("Music: off"));
check("[Pike] engine.ts has pendingMilestoneNotices", engine.includes("pendingMilestoneNotices"));
check("[Pike] engine.ts has flushMilestoneNotices", engine.includes("flushMilestoneNotices"));
check("[Pike] quietLegacy path still present", engine.includes("quietLegacy"));
check("[Pike] repairCreationDraft intact", engine.includes("repairCreationDraft"));
check("[Pike] v1.408 Step I portrait CSS intact", styles.includes("v1.408 Step I portrait visibility"));
check("[Pike] folioPast guard intact", gameApp.includes("folioPast"));
check("[Pike] loadableVersion still accepts 1.326", gameApp.includes('v === "1." + "326"') || gameApp.includes('"1.326"'));
check("[Nix] /favicon.svg intact", fs.existsSync(path.join(root, "public/favicon.svg")));
check("[Nix] adaptive score symbols intact", ["DAY_PIANO_SCORE", "NIGHT_PIANO_SCORE", "RAIN_DAY_PIANO_SCORE", "RAIN_NIGHT_PIANO_SCORE", "HIGH_TERROR_PIANO_SCORE", "HIGH_TERROR_VIOLIN_SCORE"].every((sym) => sound.includes(sym)));
check("[Pike] SeatDebug hidden on plain URL", seatDebug.includes("if (!seat) return null"));
check("[Pike] ?seat= shows v1.411 Helpers", seatDebug.includes("v1.411 Helpers"));

if (failed > 0) {
  console.error(`\nFAILED: ${failed} check(s).`);
  process.exit(1);
}
console.log("\nALL v1.411 CHECKS PASSED.");
