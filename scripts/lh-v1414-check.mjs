import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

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

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const rootTsx = read("src/routes/__root.tsx");
const gameApp = read("src/components/lh/GameApp.tsx");
const engine = read("src/game/engine.ts");
const types = read("src/game/types.ts");
const sound = read("src/game/sound.ts");
const toggles = read("src/components/lh/SoundToggles.tsx");
const play = read("src/components/lh/Play.tsx");
const instr = read("src/components/lh/Instructions.tsx");
const people = read("src/game/people.ts");
const events = read("src/game/events.ts");
const styles = read("src/styles.css");
const seatDebug = read("src/components/lh/SeatDebug.tsx");
const articles = read("src/game/chronicleArticles.ts");

check('VER = "1.414"', gameApp.includes('VER = "1.414"'));
check('displayVersion: "1.414"', engine.includes('displayVersion: "1.414"'));
check('APP_NAME = "London Horror v1.414"', rootTsx.includes('APP_NAME = "London Horror v1.414"'));
check('loadableVersion contains "1." + "413"', gameApp.includes('v === "1." + "413"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

check("Instructions.tsx has id: 21,", instr.includes("id: 21,"));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("MANUAL_PAGES has 21 pages", pageCount === 21);
check("Page 21 title contains Edition v1.414", /id: 21,[\s\S]*?title: "[^"]*Edition v1\.414"/.test(instr));

check("sound.ts exports audioWasRunningBeforeGesture", /export function audioWasRunningBeforeGesture/.test(sound));
check(
  "SoundToggles.tsx uses audioWasRunningBeforeGesture() in Sound and Music wake branches",
  /if \(sound && !audioWasRunningBeforeGesture\(\)\)/.test(toggles) &&
    /if \(music && !audioWasRunningBeforeGesture\(\)\)/.test(toggles),
);

const debugJumpFn = engine.match(/export function debugJump[\s\S]*?\nexport function /);
check("debugJump calls stampChronicleFillers for non-dawn phases", !!debugJumpFn && debugJumpFn[0].includes("stampChronicleFillers(g)") && /phase === "day" \|\| phase === "night"/.test(debugJumpFn[0]));
const openPaperFn = engine.match(/export function openPaper[\s\S]*?\nexport function /);
check("openPaper calls stampChronicleFillers", !!openPaperFn && openPaperFn[0].includes("stampChronicleFillers(g)"));
const repairFn = engine.match(/export function repairLoaded[\s\S]*?\nexport function /);
check("repairLoaded does not rewrite chronicle filler fields", !!repairFn && !repairFn[0].includes("seenChronicleIds") && !repairFn[0].includes("chronicleFillers"));

const cc390 = styles.match(/@media \(max-width: 390px\) \{[\s\S]*?\/\* === v1\.409/);
check(
  "390px .lh-cc-shell uses overflow-x: clip and not overflow-x: hidden",
  !!cc390 && cc390[0].includes(".lh-cc-shell { overflow-x: clip;") && !cc390[0].includes("overflow-x: hidden"),
);

const beginCount = gameApp.split("Begin the First Dawn").length - 1;
const editCount = gameApp.split("← Edit Training").length - 1;
check("Begin the First Dawn appears exactly once in GameApp.tsx", beginCount === 1);
check("← Edit Training appears exactly once in GameApp.tsx", editCount === 1);

check("Day 1 Chronicle season plate carries lh-chronicle-season-plate", play.includes("lh-chronicle-season-plate"));
check("styles.css sets Chronicle season plate aspect-ratio: auto", /\[data-season-plate\]\.lh-chronicle-season-plate \{ aspect-ratio: auto; \}/.test(styles));
check("masthead img has width={1200} and height={240}", /src="\/plates\/chronicle-masthead\.png"[\s\S]{0,240}width=\{1200\}[\s\S]{0,80}height=\{240\}/.test(play));

const srcFiles = walk(path.join(root, "src"));
const tiltHits = srcFiles.filter((f) => fs.readFileSync(f, "utf8").includes("lh-tilt-3d"));
check("no file in src/ contains lh-tilt-3d", tiltHits.length === 0);
const callingCount = (people.match(/calling:/g) || []).length;
check("people.ts has 420 calling: entries", callingCount === 420);
const uns = events.match(/export const UNSETTLING_EVENTS[\s\S]*?=\s*\[([\s\S]*?)\];/);
const unsCount = uns ? (uns[1].match(/^\s*\{\s*id:/gm) || []).length : 0;
check("UNSETTLING_EVENTS has 24 entries", unsCount === 24);
for (let i = 1; i <= 50; i++) {
  const id = "mc" + String(i).padStart(2, "0");
  const hits = articles.split('"' + id + '"').length - 1;
  check(id + " appears exactly once", hits === 1);
}
const plates = fs.readdirSync(path.join(root, "public/plates"));
check("public/plates/ has 34 files", plates.length === 34);
const portraits = fs.readdirSync(path.join(root, "public/portraits")).filter((n) => n.endsWith(".jpg"));
check("public/portraits/ has 63 .jpg", portraits.length === 63);
for (const rel of [
  "public/assets/3d/gas-lantern-lit.webp",
  "public/assets/3d/gas-lantern-low.webp",
  "public/assets/3d/wax-seal.webp",
  "public/assets/3d/investigator-pawn.webp",
  "public/assets/3d/_proof/turnaround-proof.jpg",
]) {
  const p = path.join(root, rel);
  check(rel + " exists and is larger than 1000 bytes", fs.existsSync(p) && fs.statSync(p).size > 1000);
}
check("SeatDebug.tsx contains v1.414 Helpers", seatDebug.includes("v1.414 Helpers"));

function bundleEngine(outfile) {
  const require = createRequire(path.join(root, "package.json"));
  try {
    const esbuildPath = require.resolve("esbuild");
    const built = spawnSync(process.execPath, [esbuildPath, "src/game/engine.ts", "--bundle", "--platform=node", "--format=esm", "--outfile=" + outfile], {
      cwd: root,
      encoding: "utf8",
    });
    if (built.status === 0) return;
  } catch {
    /* Vite 8 ships rolldown rather than esbuild. */
  }
  const rolldownBin = path.join(root, "node_modules/.bin/rolldown");
  const built = spawnSync(rolldownBin, ["src/game/engine.ts", "-f", "esm", "-p", "node", "-o", outfile, "--no-codeSplitting"], {
    cwd: root,
    encoding: "utf8",
  });
  if (built.status !== 0) {
    throw new Error("Failed to bundle engine.ts\n" + (built.stderr || built.stdout || ""));
  }
}

function startRun(E, seed) {
  let g = E.newGame(1, "H1", "G1", seed);
  g = E.draftProf(g, "scholar");
  g = E.draftBack(g, g.draft.backOptions[0]);
  g = E.draftTrait(g, "sc-folio");
  g = E.draftTrait(g, "sc-fragile");
  g = E.confirmInvestigator(g);
  if (g.modal?.kind === "opening") g = E.keepCommission(g, g.modal.options[0]);
  return g;
}

function resolve(E, g, tag) {
  let guard = 0;
  while (guard++ < 120) {
    if (g.result) throw new Error(tag + " ended on day " + g.day);
    const k = g.modal?.kind;
    if (!k) return g;
    if (k === "dawn") {
      g = E.dismissDawn(g);
      continue;
    }
    if (k === "paper") {
      g = E.closePaper(g);
      continue;
    }
    if (k === "act") {
      g = E.advanceNight(g);
      continue;
    }
    if (k === "night") {
      if (g.flags.includes("telegram-ready")) return g;
      const snap = JSON.stringify({ q: g.nightQ, m: g.modal?.kind, t: g.flags.includes("telegram-ready") });
      g = E.advanceNight(g);
      const snap2 = JSON.stringify({ q: g.nightQ, m: g.modal?.kind, t: g.flags.includes("telegram-ready") });
      if (snap === snap2 && !g.flags.includes("telegram-ready")) throw new Error(tag + " night stuck");
      continue;
    }
    if (k === "fork") {
      const opt = g.modal.options.find((o) => !o.blocked && o.id === "watch-sleep") || g.modal.options.find((o) => !o.blocked);
      if (!opt) throw new Error(tag + " fork has no option");
      const next = E.fork(g, opt.id);
      if (next === g) throw new Error(tag + " fork did nothing");
      g = next;
      continue;
    }
    if (k === "choice") {
      g = E.chooseSpread(g, g.modal.sites[0]);
      continue;
    }
    if (k === "roll") {
      if (g.modal.view?.settled) {
        g = E.carryOn(g);
        continue;
      }
      if (g.modal.view) {
        g = E.accept(g);
        continue;
      }
      E.debugNextRoll("full");
      const ap = g.modal.approaches.find((a) => !a.blocked) || g.modal.approaches[0];
      const next = E.cast(g, ap.id, false);
      if (next === g) throw new Error(tag + " cast stuck");
      g = next;
      continue;
    }
    if (k === "final") {
      g = E.finalStand(g, "truth");
      continue;
    }
    throw new Error(tag + " unhandled modal " + k);
  }
  throw new Error(tag + " resolve guard");
}

function assertEdition(ids, seen, label) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 3) {
    throw new Error(label + " edition size " + JSON.stringify(ids));
  }
  for (const id of ids) {
    if (seen.includes(id)) throw new Error(label + " repeated " + id);
    seen.push(id);
  }
}

async function simulate() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1414-"));
  const outfile = path.join(tmpDir, "engine.mjs");
  bundleEngine(outfile);
  const E = await import(pathToFileURL(outfile).href);
  const seeds = [101, 202, 303, 404, 505];
  for (const seed of seeds) {
    let g = startRun(E, seed);
    const seen = [];
    for (let day = 1; day <= 6; day++) {
      if (g.day !== day) throw new Error("seed " + seed + " natural expected day " + day + " got " + g.day);
      assertEdition(E.chronicleFillerIds(g), seen, "seed " + seed + " natural day " + day);
      g = resolve(E, g, "dawn " + day);
      E.debugNightFace(20);
      g = E.doAction(g, "pass");
      g = resolve(E, g, "pass " + day);
      g = E.readAndRise(g);
      if (day < 6) g = resolve(E, g, "rise " + day);
    }

    g = startRun(E, seed);
    const jumpSeen = [];
    assertEdition(E.chronicleFillerIds(g), jumpSeen, "seed " + seed + " jump day 1");
    g = resolve(E, g, "jump dawn 1");
    for (let day = 2; day <= 6; day++) {
      g = E.debugJump(g, day, "day");
      g = E.openPaper(g);
      const ids = E.chronicleFillerIds(g);
      g = E.closePaper(g);
      g = E.openPaper(g);
      const again = E.chronicleFillerIds(g);
      if (JSON.stringify(ids) !== JSON.stringify(again)) throw new Error("seed " + seed + " same-Day re-read mismatch on day " + day);
      assertEdition(ids, jumpSeen, "seed " + seed + " jump day " + day);
      g = E.closePaper(g);
      g = JSON.parse(JSON.stringify(g));
      g = E.repairLoaded(g);
    }
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

try {
  await simulate();
  check("simulation: Days 1-6 natural dawns and debugJump mornings have 2-3 unique fillers, stable re-reads, and survive save/load", true);
} catch (err) {
  check("simulation: Days 1-6 natural dawns and debugJump mornings have 2-3 unique fillers, stable re-reads, and survive save/load", false);
  console.error(err && err.stack ? err.stack : err);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
