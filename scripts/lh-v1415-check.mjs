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

function judgeFace(score, peril, face) {
  const total = face + peril;
  let outcome = score > total ? "full" : score === total || score === total - 1 ? "complicated" : "failure";
  if (face === 1 && outcome === "failure") outcome = "complicated";
  if (face === 12) outcome = "failure";
  return outcome;
}

function countFaces(score, peril) {
  const counts = { full: 0, complicated: 0, failure: 0 };
  for (let face = 1; face <= 12; face++) counts[judgeFace(score, peril, face)] += 1;
  return counts;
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
const veiled = read("src/game/veiled.ts");

check('VER = "1.415"', gameApp.includes('VER = "1.415"'));
check('displayVersion: "1.415"', engine.includes('displayVersion: "1.415"'));
check('APP_NAME = "London Horror v1.415"', rootTsx.includes('APP_NAME = "London Horror v1.415"'));
check("SeatDebug.tsx contains v1.415 Helpers", seatDebug.includes("v1.415 Helpers"));
check('loadableVersion contains "1." + "414"', gameApp.includes('v === "1." + "414"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

check("Instructions.tsx has id: 21,", instr.includes("id: 21,"));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("MANUAL_PAGES has 21 pages", pageCount === 21);
check("Page 5 title Reading a Roll: Odds, Peril & Strain", /id: 5,[\s\S]*?title: "Reading a Roll: Odds, Peril & Strain"/.test(instr));
check("Page 10 title A London That Remembers, Mastery & Preparation — Edition v1.415", instr.includes('title: "A London That Remembers, Mastery & Preparation — Edition v1.415"'));
check("Page 21 title contains Edition v1.415", /id: 21,[\s\S]*?title: "[^"]*Edition v1\.415"/.test(instr));
check("Instructions.tsx has no Clean success", !instr.includes("Clean success"));
check("Instructions.tsx has no costly", !/\bcostly\b/.test(instr));

const enginePlayer = engine.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
check("engine.ts has no player-facing Complicated Success except the Call a Deed rewrite", (enginePlayer.match(/Complicated Success/g) || []).length === 1 && enginePlayer.includes('replace(/Complicated Success/g, "Full Success")'));
check('engine.ts has no player-facing "Failure" string', !enginePlayer.includes('"Failure"'));
check('Play.tsx has no player-facing "Failure" string', !play.includes('"Failure"'));
check("Play.tsx first-roll regex still matches older log words", play.includes("/Full Success|Complicated Success|Complicated|Failure|Fail/"));
check("veiled.ts uses Complicated at Terror 6+", veiled.includes("Complicated at Terror 6+ costs −1 Sanity."));

check("engine.ts exports rollCard", /export function rollCard\(/.test(engine));
check("Play.tsx uses data-roll-card-test", play.includes("data-roll-card-test"));
check("Play.tsx uses data-roll-helps", play.includes("data-roll-helps"));
check("Play.tsx uses data-roll-hurts", play.includes("data-roll-hurts"));
check("Play.tsx uses data-roll-outcome", play.includes("data-roll-outcome"));

const prepFn = engine.match(/function prepareTest[\s\S]*?\nfunction namedWeatherMood/);
check("prepareTest body no longer spends the Sword-Cane flag", !!prepFn && !prepFn[0].includes("p.flags = p.flags.filter((f) => f !== cabCane)"));
check("prepareTest still uses the Strain rule", !!prepFn && prepFn[0].includes("prev.stat === test.stat || (!!test.skill && prev.skill === test.skill)"));
const previewFn = engine.match(/export function previewRoll[\s\S]*?\nexport function rollAnatomy/);
const anatomyFn = engine.match(/export function rollAnatomy[\s\S]*?\nconst PHEN_TAIL/);
const basisFn = engine.match(/function previewBasis[\s\S]*?\nfunction countOutcomes/);
check("previewRoll uses clone(g) for basis", !!previewFn && (previewFn[0].includes("clone(g)") || previewFn[0].includes("previewBasis(")) && !!basisFn && basisFn[0].includes("clone(g)"));
check("rollAnatomy uses clone(g) for basis", !!anatomyFn && (anatomyFn[0].includes("clone(g)") || anatomyFn[0].includes("previewBasis(")) && !!basisFn && basisFn[0].includes("clone(g)"));

check("PHEN_LAST uses −3 Deeds", engine.includes("breaks your complete Casebook set (−3 Deeds)."));
check("PHEN_WARN uses −3 Deeds", engine.includes("breaks your complete Casebook set (−3 Deeds). A Fail keeps both"));
check("case-spend uses −3 Deeds", engine.includes('detail: "The set breaks. −3 Deeds."'));
check("−5 Deeds: the final stand remains", engine.includes("−5 Deeds: the final stand"));
check("no remaining Casebook −5 Deeds lines", !engine.includes("Casebook set (−5 Deeds)") && !engine.includes("The set breaks. −5 Deeds."));

check("engine.ts stores face-mem:", engine.includes("face-mem:"));
check("engine.ts stores mood-spread:", engine.includes("mood-spread:"));
check("engine.ts stores mastery:", engine.includes("mastery:"));
check("engine.ts stores prepared:", engine.includes("prepared:"));
check("engine.ts stores prepare-used:", engine.includes("prepare-used:"));
check("engine.ts has Prepare (1h)", engine.includes("Prepare (1h)"));

check("styles.css paints .lh-chronicle-skyline from the masthead PNG", styles.includes(".lh-chronicle-skyline") && styles.includes('url("/plates/chronicle-masthead.png")'));
check("Play.tsx contains data-chronicle-skyline", play.includes("data-chronicle-skyline"));

check("sound.ts exports audioWasRunningBeforeGesture", /export function audioWasRunningBeforeGesture/.test(sound));
check(
  "SoundToggles.tsx uses audioWasRunningBeforeGesture() in Sound and Music wake branches",
  /if \(sound && !audioWasRunningBeforeGesture\(\)\)/.test(toggles) &&
    /if \(music && !audioWasRunningBeforeGesture\(\)\)/.test(toggles),
);
const cc390 = styles.match(/@media \(max-width: 390px\) \{[\s\S]*?\/\* === v1\.409/);
check(
  "390px .lh-cc-shell uses overflow-x: clip and not overflow-x: hidden",
  !!cc390 && cc390[0].includes(".lh-cc-shell { overflow-x: clip;") && !cc390[0].includes("overflow-x: hidden"),
);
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

function cabFlag(g) {
  return g.players[g.active].flags.find((f) => f.startsWith("syn-cab-cane:"));
}

async function simulate() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1415-"));
  const outfile = path.join(tmpDir, "engine.mjs");
  bundleEngine(outfile);
  const E = await import(pathToFileURL(outfile).href);

  let g = startRun(E, 1415);
  g = resolve(E, g, "open");
  const freshFlags = [...g.flags, ...g.players[0].flags];
  const loaded = E.repairLoaded(JSON.parse(JSON.stringify(g)));
  const loadedFlags = [...loaded.flags, ...loaded.players[0].flags];
  const invented = loadedFlags.filter((f) => /^(face-mem:|mood-spread:|mastery:|prepared:|prepare-used:)/.test(f) && !freshFlags.includes(f));
  if (invented.length) throw new Error("repairLoaded added " + invented.join(", "));
  if (loaded.version !== 1) throw new Error("loaded version " + loaded.version);

  g = E.debugDrawEncounter(g, "wc1");
  if (g.modal?.kind !== "roll") throw new Error("wc1 did not open a roll");
  for (const a of g.modal.approaches.filter((x) => x.test)) {
    const card = E.rollCard(g, a.id, false);
    if (!card) throw new Error("rollCard null for " + a.id);
    const expect = countFaces(card.score, card.peril);
    if (card.adv || card.dis) {
      if (card.shown.full + card.shown.complicated + card.shown.failure !== 12) throw new Error("two-dice shown odds do not add to 12");
    } else {
      if (card.counts.full !== expect.full || card.counts.complicated !== expect.complicated || card.counts.failure !== expect.failure) {
        throw new Error("rollCard counts mismatch " + JSON.stringify({ card: card.counts, expect }));
      }
      if (card.shown.full + card.shown.complicated + card.shown.failure !== 12) throw new Error("shown odds do not add to 12");
    }
    const listed = E.listedStakes(g, g.players[g.active], a);
    for (const row of card.rows) {
      if (row.consequence && !listed.includes(row.consequence.replace(/\.$/, ""))) {
        throw new Error("consequence mismatch " + row.outcome + " :: " + row.consequence + " :: " + listed);
      }
    }
    const preview = E.previewRoll(g, a.id, false);
    if (preview.odds.includes("144") || preview.odds.includes("Clean success") || preview.odds.includes("costly")) {
      throw new Error("preview odds still use old vocabulary: " + preview.odds);
    }
  }

  g = startRun(E, 1416);
  g = resolve(E, g, "cab");
  g = E.debugGiveItem(g, "cane");
  g = E.debugGiveItem(g, "pass");
  const pCab = g.players[g.active];
  pCab.flags.push("syn-cab-cane:" + g.day + ":" + pCab.site);
  g = E.debugSpawnHorror(g, "chuckling");
  g = E.openConfront(g);
  if (g.modal?.kind !== "roll") throw new Error("confront did not open");
  const fightId = g.modal.approaches.find((a) => a.test)?.id;
  E.previewRoll(g, fightId, false);
  E.rollAnatomy(g, fightId, false);
  E.rollCard(g, fightId, false);
  g.flags = g.flags.filter((f) => f !== "seen-term:peril");
  g = E.notePreviewTerms(g);
  if (!cabFlag(g)) throw new Error("preview spent syn-cab-cane");
  E.debugNextRoll("full");
  g = E.cast(g, fightId, false);
  if (!g.modal?.view?.scoreLines?.includes("Sword-Cane + Hansom Pass +1")) throw new Error("cast missed Sword-Cane +1");
  if (!cabFlag(g)) throw new Error("cast spent syn-cab-cane");
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (cabFlag(g)) throw new Error("accept left syn-cab-cane");

  g = startRun(E, 1417);
  g = resolve(E, g, "mood");
  for (let day = 2; day <= 6; day++) {
    g.moods.whitechapel = "desperate";
    const before = { ...g.moods };
    g = E.debugJump(g, day, "dawn");
    const changed = Object.keys({ ...before, ...g.moods }).filter((k) => before[k] !== g.moods[k]);
    if (changed.length > 1) throw new Error("day " + day + " spread changed " + changed.join(","));
    const lines = (g.dawnPaper?.lines || []).filter((l) => /^The unease of /.test(l));
    if (lines.length > 1) throw new Error("day " + day + " printed spread twice");
    if (changed.length === 1 && lines.length !== 1) throw new Error("day " + day + " spread without Chronicle line");
    if (!g.flags.includes("mood-spread:" + day)) throw new Error("day " + day + " missing mood-spread");
    const againMoods = { ...g.moods };
    g = E.debugJump(g, day, "dawn");
    const changedAgain = Object.keys({ ...againMoods, ...g.moods }).filter((k) => againMoods[k] !== g.moods[k]);
    if (changedAgain.length) throw new Error("day " + day + " second Dawn stamp spread again");
    g = resolve(E, g, "mood dawn " + day);
  }

  g = startRun(E, 1418);
  g = resolve(E, g, "mastery");
  g.players[g.active].skills.investigation = 3;
  g.players[g.active].lastTest = null;
  const xp0 = g.players[g.active].xp;
  g = E.debugDrawEncounter(g, "wc2");
  E.debugNextRoll("full");
  g = E.cast(g, "B", false);
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  const xp1 = g.players[g.active].xp;
  if (!g.players[g.active].flags.includes("mastery:investigation:" + g.day)) throw new Error("first Full Success did not record mastery");
  if (xp1 < xp0 + 1) throw new Error("mastery XP missing");
  g.players[g.active].lastTest = null;
  g = E.debugDrawEncounter(g, "wc2");
  E.debugNextRoll("full");
  g = E.cast(g, "B", false);
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  const masteryNotes = g.players[g.active].flags.filter((f) => f.startsWith("mastery:investigation:"));
  if (masteryNotes.length !== 1) throw new Error("mastery awarded twice");
  E.debugNightFace(20);
  g = E.doAction(g, "pass");
  g = resolve(E, g, "mastery pass");
  g = E.readAndRise(g);
  g = resolve(E, g, "mastery rise");
  if (g.players[g.active].flags.some((f) => f.startsWith("mastery:"))) throw new Error("Dawn did not clear mastery");

  g = startRun(E, 1419);
  g = resolve(E, g, "prepare");
  const hours0 = g.players[g.active].hours;
  const acts = E.actions(g);
  if (!acts.some((a) => a.id === "prepare" && a.label === "Prepare (1h)" && a.enabled)) throw new Error("Prepare action missing");
  g = E.doAction(g, "prepare");
  if (g.modal?.kind !== "prepare") throw new Error("Prepare modal missing");
  g = E.prepareSkill(g, "investigation");
  if (g.players[g.active].hours !== hours0 - 1) throw new Error("Prepare did not spend 1 Hour");
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("prepared flag missing");
  g = E.debugDrawEncounter(g, "wc2");
  const plain = E.rollCard(g, "A", false);
  const ready = E.rollCard(g, "B", false);
  if (!ready.helps.some((l) => l === "Prepared: Investigation +1")) throw new Error("card missing Prepared line");
  g.players[g.active].flags = g.players[g.active].flags.filter((f) => f !== "prepared:investigation");
  const bare = E.rollCard(g, "B", false);
  g.players[g.active].flags.push("prepared:investigation");
  if (ready.score !== bare.score + 1) throw new Error("Prepare did not add +1");
  void plain;
  E.debugNextRoll("full");
  g = E.cast(g, "B", false);
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("cast spent Prepare");
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (g.players[g.active].flags.includes("prepared:investigation")) throw new Error("accept did not spend Prepare");
  const again = E.actions(g).find((a) => a.id === "prepare");
  if (!again || again.enabled || again.detail !== "Once a day, already used.") throw new Error("second Prepare not disabled: " + JSON.stringify(again));
  E.debugNightFace(20);
  g = E.doAction(g, "pass");
  g = resolve(E, g, "prepare pass");
  g = E.readAndRise(g);
  g = resolve(E, g, "prepare rise");
  if (g.players[g.active].flags.some((f) => f.startsWith("prepare-used:") || f.startsWith("prepared:"))) throw new Error("Dawn did not clear Prepare");

  g = startRun(E, 1420);
  g = resolve(E, g, "face");
  g = E.debugJumpFace(g, "crouch");
  g.players[g.active].shillings = Math.max(2, g.players[g.active].shillings);
  g.players[g.active].flags.push("face-mem:crouch:warm");
  g = E.doAction(g, "face");
  if (E.faceRegardLine(g.players[g.active], "crouch") !== "Barnaby Crouch remembers your kindness.") throw new Error("warm regard line");
  const t0 = g.players[g.active].evidence.T;
  g = E.faceFavour(g);
  if (g.players[g.active].evidence.T !== t0 + 2) throw new Error("warm Crouch favour was " + (g.players[g.active].evidence.T - t0));
  g = startRun(E, 1421);
  g = resolve(E, g, "face cold");
  g = E.debugJumpFace(g, "crouch");
  g.players[g.active].shillings = Math.max(2, g.players[g.active].shillings);
  g.players[g.active].flags.push("face-mem:crouch:cold");
  g = E.doAction(g, "face");
  if (E.faceRegardLine(g.players[g.active], "crouch") !== "Barnaby Crouch remembers how you pressed.") throw new Error("cold regard line");
  const t1 = g.players[g.active].evidence.T;
  g = E.faceFavour(g);
  if (g.players[g.active].evidence.T !== t1) throw new Error("cold Crouch still gave Testimony");

  const seeds = [101, 202, 303, 404, 505];
  for (const seed of seeds) {
    let run = startRun(E, seed);
    const seen = [];
    for (let day = 1; day <= 6; day++) {
      if (run.day !== day) throw new Error("seed " + seed + " natural expected day " + day + " got " + run.day);
      assertEdition(E.chronicleFillerIds(run), seen, "seed " + seed + " natural day " + day);
      run = resolve(E, run, "dawn " + day);
      E.debugNightFace(20);
      run = E.doAction(run, "pass");
      run = resolve(E, run, "pass " + day);
      run = E.readAndRise(run);
      if (day < 6) run = resolve(E, run, "rise " + day);
    }

    run = startRun(E, seed);
    const jumpSeen = [];
    assertEdition(E.chronicleFillerIds(run), jumpSeen, "seed " + seed + " jump day 1");
    run = resolve(E, run, "jump dawn 1");
    for (let day = 2; day <= 6; day++) {
      run = E.debugJump(run, day, "day");
      run = E.openPaper(run);
      const ids = E.chronicleFillerIds(run);
      run = E.closePaper(run);
      run = E.openPaper(run);
      const againIds = E.chronicleFillerIds(run);
      if (JSON.stringify(ids) !== JSON.stringify(againIds)) throw new Error("seed " + seed + " same-Day re-read mismatch on day " + day);
      assertEdition(ids, jumpSeen, "seed " + seed + " jump day " + day);
      run = E.closePaper(run);
      run = JSON.parse(JSON.stringify(run));
      run = E.repairLoaded(run);
    }
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

try {
  await simulate();
  check("simulation: roll card, preview safety, mood spread, mastery, Prepare, Face memory, save round-trip, and Chronicle notices", true);
} catch (err) {
  check("simulation: roll card, preview safety, mood spread, mastery, Prepare, Face memory, save round-trip, and Chronicle notices", false);
  console.error(err && err.stack ? err.stack : err);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
