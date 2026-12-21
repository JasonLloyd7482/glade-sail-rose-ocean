#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

function check(label, cond, detail = "") {
  if (cond) {
    console.log(`  PASS  ${label}`);
  } else {
    failures++;
    console.error(`  FAIL  ${label}${detail ? " — " + detail : ""}`);
  }
}

function readText(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("=== London Horror v1.407 Pre-Commit Verification ===");

// 1. All 63 portraits exist and are non-empty JPGs
const callings = [
  "scholar", "inspector", "surgeon", "vicar", "occultist", "urchin", "reporter",
  "officer", "medium", "antiquarian", "apothecary", "agent", "keeper", "smuggler",
  "darling", "novelist", "barrister", "siren", "strongman", "captain", "aristocrat",
];
const portraitDir = path.join(root, "public/portraits");
const missingPortraits = [];
for (const id of callings) {
  for (const suffix of ["", "-2", "-3"]) {
    const f = `${id}${suffix}.jpg`;
    const p = path.join(portraitDir, f);
    if (!fs.existsSync(p) || fs.statSync(p).size < 20000) missingPortraits.push(f);
  }
}
check("All 63/63 portraits present in public/portraits/ (>=20KB each)", missingPortraits.length === 0, missingPortraits.join(", "));

// 2. Version stamps & save schema lock
const rootTsx = readText("src/routes/__root.tsx");
const gameApp = readText("src/components/lh/GameApp.tsx");
const engine = readText("src/game/engine.ts");
const types = readText("src/game/types.ts");
const people = readText("src/game/people.ts");
const play = readText("src/components/lh/Play.tsx");
const londonMap = readText("src/components/lh/LondonMap.tsx");
const instructions = readText("src/components/lh/Instructions.tsx");
const seatDebug = readText("src/components/lh/SeatDebug.tsx");
const styles = readText("src/styles.css");

check("__root.tsx APP_NAME is London Horror v1.407", rootTsx.includes('APP_NAME = "London Horror v1.407"'));
check("__root.tsx boot script accepts 1.407 and 1.326", rootTsx.includes('"407"') && rootTsx.includes('"326"'));
check("GameApp.tsx VER is 1.407", gameApp.includes('VER = "1.407"'));
check("engine.ts displayVersion is 1.407", engine.includes('displayVersion: "1.407"'));
check("Save schema g.version === 1 locked (no version: 2)", !/version:\s*2\b/.test(engine) && !/version:\s*2\b/.test(types));

// 3. Portrait Batch 3 wired in people.ts
for (const id of ["darling", "novelist", "barrister", "siren", "strongman", "captain", "aristocrat"]) {
  check(`people.ts wires ${id}-2.jpg and ${id}-3.jpg`, people.includes(`/portraits/${id}-2.jpg`) && people.includes(`/portraits/${id}-3.jpg`));
}

// 4. Character Creation 5-step Casebook + 4 Locked Calls
check("people.ts defines all 3 CALLING_CIRCLES (Law & Street, Medicine & Lore, Society & Sea)",
  people.includes("Law & Street") && people.includes("Medicine & Lore") && people.includes("Society & Sea"));
check("people.ts exports traitDisableReason", people.includes("export function traitDisableReason"));
check("GameApp.tsx has 5-step labels (I. Calling & Portrait .. V. Casebook Folio)",
  gameApp.includes("Calling & Portrait") && gameApp.includes("Name & Past") &&
  gameApp.includes("Boons & Banes") && gameApp.includes("Training") && gameApp.includes("Casebook Folio"));
check("GameApp.tsx has Inspect Full Portrait, Edit name & First Dawn Note",
  gameApp.includes("Inspect Full Portrait") && gameApp.includes("Edit name") &&
  gameApp.includes("Opening Commission is chosen on Day 1 Dawn"));
check("GameApp.tsx normalizes legacy step: name drafts", gameApp.includes("normalizeDraftStep"));
check("styles.css includes .lh-wax-seal, .lh-mat-dark, .lh-mat-parchment, .lh-circle-strip",
  styles.includes(".lh-wax-seal") && styles.includes(".lh-mat-dark") &&
  styles.includes(".lh-mat-parchment") && styles.includes(".lh-circle-strip"));
check("GameApp.tsx has zero player-facing 'Plate 1 of 3' / 'Inspect Full Plate' / 'mourning plate' strings",
  !/Plate\s+[123I]|Inspect Full Plate|mourning plate/i.test(gameApp));

// 5. MUST 3 Core Gameplay Upgrades
check("engine.ts awards Turn the Omen ward payoff (+1 VP, +1 XP)", engine.includes("turned the Omen aside") && engine.includes("omen-warded:"));
check("engine.ts supports Stand the Watch on Omen", engine.includes("watch-omen:"));
check("engine.ts exports isDistrictLockedDown & District Held", engine.includes("export function isDistrictLockedDown") && engine.includes("District Held:"));
check("types.ts & engine.ts include freeze and dissolution seasons",
  types.includes('"freeze"') && types.includes('"dissolution"') &&
  engine.includes("The Thames Freeze") && engine.includes("The Parliament Dissolution"));
check("engine.ts exports hasSetAsideEncounter and gates actions", engine.includes("hasSetAsideEncounter") && engine.includes("Finish the encounter first."));

// 6. MUST 4 Living Ink Scars & Narrative Suite
check("engine.ts exports livingScarsForSite & LondonMap.tsx renders lockdown + scars",
  engine.includes("export function livingScarsForSite") && londonMap.includes("data-lockdown") && londonMap.includes("data-living-scars"));
check("engine.ts exports faceMemoryLine & Play.tsx renders it", engine.includes("export function faceMemoryLine") && play.includes("faceMemoryLine"));
check("engine.ts exports formatJournalEntry & Play.tsx renders <del> strikes at Terror 10+",
  engine.includes("export function formatJournalEntry") && play.includes("formatJournalEntry") && play.includes("data-terror-strike"));
check("engine.ts exports cityWhisper & Play.tsx renders CITY WHISPERS",
  engine.includes("export function cityWhisper") && play.includes("CITY WHISPERS"));

// 7. MUST 5 Booklet 18 pages & SeatDebug helpers
const pageTitleMatches = instructions.match(/\btitle:\s*"/g) ?? [];
check("Instructions.tsx has 18 booklet pages", pageTitleMatches.length >= 18, `found ${pageTitleMatches.length}`);
check("Instructions.tsx mentions v1.407", instructions.includes("v1.407"));
check("SeatDebug.tsx includes v1.407 helper triggers", seatDebug.includes("Freeze") && seatDebug.includes("Lockdown"));

console.log(`=== Result: ${failures === 0 ? "ALL CHECKS PASSED (0 failures)" : failures + " FAILURE(S)"} ===`);
process.exit(failures === 0 ? 0 : 1);
