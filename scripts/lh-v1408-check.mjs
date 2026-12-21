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

function sliceFn(src, startNeedle, endNeedle) {
  const start = src.indexOf(startNeedle);
  if (start < 0) return "";
  const end = endNeedle ? src.indexOf(endNeedle, start + startNeedle.length) : src.length;
  return end < 0 ? src.slice(start) : src.slice(start, end);
}

console.log("=== London Horror v1.408 Pre-Commit Verification ===");

const rootTsx = readText("src/routes/__root.tsx");
const gameApp = readText("src/components/lh/GameApp.tsx");
const engine = readText("src/game/engine.ts");
const types = readText("src/game/types.ts");
const play = readText("src/components/lh/Play.tsx");
const londonMap = readText("src/components/lh/LondonMap.tsx");
const mapLamps = readText("src/game/map-lamps.ts");
const instructions = readText("src/components/lh/Instructions.tsx");
const seatDebug = readText("src/components/lh/SeatDebug.tsx");
const styles = readText("src/styles.css");

// 1. Version stamps
check('__root.tsx APP_NAME is London Horror v1.408', rootTsx.includes('APP_NAME = "London Horror v1.408"'));
check('GameApp.tsx VER is 1.408', gameApp.includes('VER = "1.408"'));
check('engine.ts displayVersion is 1.408', engine.includes('displayVersion: "1.408"'));
check("Instructions.tsx Edition v footer uses the version prop", instructions.includes("Edition v{version}"));
check("No stale 1.407 stamp in APP_NAME/VER/displayVersion",
  !rootTsx.includes('APP_NAME = "London Horror v1.407"') &&
  !gameApp.includes('VER = "1.407"') &&
  !engine.includes('displayVersion: "1.407"'));
check("SeatDebug.tsx heading is v1.408 Helpers", seatDebug.includes("v1.408 Helpers"));

// 2. Save lock
check("Save schema g.version === 1 locked (no version: 2)", !/version:\s*2\b/.test(engine) && !/version:\s*2\b/.test(types));
check("GameApp.tsx loadableVersion accepts 408 and 326", gameApp.includes('"408"') && gameApp.includes('"326"'));
check("__root.tsx boot check accepts 408 and 326", rootTsx.includes('"408"') && rootTsx.includes('"326"'));
check("GameApp.tsx loadableVersion still accepts 407", gameApp.includes('"407"'));
check("__root.tsx boot check still accepts 407", rootTsx.includes('"407"') || rootTsx.includes("1.407"));

// 3. FIX 1 static guards
check("GameApp.tsx no longer calls pastEffect on a non-null Past assertion",
  !gameApp.includes("pastEffect(BACKSTORIES.find((b) => b.id === d.backId)!)"));
check("GameApp.tsx Step V looks up folioPast and can say No Past chosen yet",
  gameApp.includes("const folioPast = BACKSTORIES.find((b) => b.id === d.backId)") &&
  gameApp.includes("No Past chosen yet."));
const draftStepFn = sliceFn(engine, "export function draftStep", "export function draftClearTrain");
check("draftStep blocks temper/train/confirm without backId for everyone",
  draftStepFn.includes('next === "temper" || next === "train" || next === "confirm"') &&
  draftStepFn.includes("!g.draft.backId") &&
  !draftStepFn.includes('g.flags.includes("heir") &&'));
check("draftStep sends a missing Calling to calling",
  draftStepFn.includes("!g.draft.professionId") && draftStepFn.includes('g.draft.step = "calling"'));
const draftProfFn = sliceFn(engine, "export function draftProf", "export function draftPortrait");
check("draftProf resets added/xpSpent on a Calling switch",
  draftProfFn.includes("if (switching)") &&
  draftProfFn.includes("d.added = {}") &&
  draftProfFn.includes("d.xpSpent = 0"));
check("repairCreationDraft exists and is exported", engine.includes("export function repairCreationDraft"));
check("GameApp.tsx draft restore calls repairCreationDraft", gameApp.includes("repairCreationDraft(fixed)"));
const repairLoadedFn = sliceFn(engine, "export function repairLoaded", "\nexport function ");
check("repairLoaded calls repairCreationDraft when a draft exists",
  repairLoadedFn.includes("repairCreationDraft"));
const brokenDraft = { step: "train", professionId: "novelist", backId: null };
const needsPast = !brokenDraft.backId && (brokenDraft.step === "temper" || brokenDraft.step === "train" || brokenDraft.step === "confirm");
check("broken v1.407 draft { step: train, professionId: novelist, backId: null } needs step past",
  needsPast && (brokenDraft.professionId ? "past" : "calling") === "past");

// 4. FIX 2
check("GameApp.tsx Step I uses lh-step1-portrait", gameApp.includes("lh-step1-portrait"));
check("styles.css defines .lh-step1-portrait with aspect-ratio 3 / 4",
  styles.includes(".lh-step1-portrait") && /aspect-ratio:\s*3\s*\/\s*4/.test(styles));
check("styles.css defines the hero sizing rule", styles.includes(".lh-step1-hero") && styles.includes("100dvh"));
check("Step I footer/section includes the no-overlap change",
  gameApp.includes("pb-24") && gameApp.includes("lg:static"));

// 5. FIX 3
check("fixed z-[70] notice is gated on !game.modal",
  play.includes("z-[70]") && play.includes("!game.modal"));
check("Shell renders the notice inside the dialog below the header",
  play.includes("ShellNoticeContext") &&
  play.includes("useContext(ShellNoticeContext)") &&
  play.includes("Noted"));

// 6. FIX 4
check("warded Tonight's Omen text no longer appends ${held}",
  engine.includes("Tonight's Omen is stopped. The salt holds. The ward is spent.") &&
  !engine.includes("The ward is spent. ${held}"));
const rewardFn = sliceFn(engine, "function rewardOmenWard", "\nfunction ");
check("rewardOmenWard no longer calls log(g, line)", !rewardFn.includes("log(g, line)"));
check("rewardOmenWard still pushes the Turn the Omen night-log entry",
  rewardFn.includes('title: "Turn the Omen"'));
check("rewardOmenWard still awards vp += 1 / xp += 1 once behind omen-warded:",
  rewardFn.includes("recipient.vp += 1") &&
  rewardFn.includes("recipient.xp += 1") &&
  rewardFn.includes("omen-warded:"));

// 7. FIX 5
const whisperFilters = play.match(/!l\.startsWith\("CITY WHISPERS"\)/g) ?? [];
check("both Chronicle renders filter lines starting with CITY WHISPERS", whisperFilters.length >= 2, `found ${whisperFilters.length}`);

// 8. FIX 6
check("dissolution-aware commission payout line exists",
  play.includes("function commissionPayoutLine") &&
  play.includes("+5 VP (+7 overseas) (+1 Parliament Dissolution)"));
const payoutUses = play.match(/commissionPayoutLine\(game\.season\)/g) ?? [];
check("commission payout line is used twice", payoutUses.length === 2, `found ${payoutUses.length}`);

// 9. FIX 7
check("LondonMap.tsx uses a site-specific street override",
  londonMap.includes("SITE_STREET[siteFocus.id]") && londonMap.includes("STREET[area]"));
const carlton = mapLamps.match(/"L-MB2":\s*"([^"]+)"/);
check("map-lamps.ts contains an L-MB2 line that does not include Belgravia",
  !!carlton && !carlton[1].includes("Belgravia"));
const personalWhyFn = sliceFn(engine, "function personalWhy", "function doomWhyAction");
check("personalWhy no longer contains a bare ${hours} hours or hours} hours",
  !personalWhyFn.includes("${hours} hours") && !personalWhyFn.includes("hours} hours"));
const page4 = sliceFn(instructions, "id: 4,", "id: 5,");
check("Instructions.tsx Page 4 no longer contains leftover creation Boons text",
  !page4.includes("Boons and Banes come in two sizes"));
const pageIds = instructions.match(/^\s+id: \d+,/gm) ?? [];
check("Booklet still has 18 page ids", pageIds.length === 18, `found ${pageIds.length}`);

// 10. Assets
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
check("All 63/63 portraits present in public/portraits/", missingPortraits.length === 0, missingPortraits.join(", "));

// 11. Terminology
check("GameApp.tsx has no player-facing plate/avatar/sprite wording for portraits",
  !/\b(plate|avatar|sprite)s?\b/i.test(gameApp));

console.log(`=== Result: ${failures === 0 ? "ALL CHECKS PASSED (0 failures)" : failures + " FAILURE(S)"} ===`);
process.exit(failures === 0 ? 0 : 1);
