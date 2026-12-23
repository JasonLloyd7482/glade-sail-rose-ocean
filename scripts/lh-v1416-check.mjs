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

check('VER = "1.416"', gameApp.includes('VER = "1.416"'));
check('displayVersion: "1.416"', engine.includes('displayVersion: "1.416"'));
check('APP_NAME = "London Horror v1.416"', rootTsx.includes('APP_NAME = "London Horror v1.416"'));
check("SeatDebug.tsx contains v1.416 Helpers", seatDebug.includes("v1.416 Helpers"));
check('loadableVersion contains "1." + "415"', gameApp.includes('v === "1." + "415"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

check("Instructions.tsx has id: 21,", instr.includes("id: 21,"));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("MANUAL_PAGES has 21 pages", pageCount === 21);
check("Page 10 title contains Edition v1.416", /id: 10,[\s\S]*?title: "[^"]*Edition v1\.416"/.test(instr));
check("Page 21 title contains Edition v1.416", /id: 21,[\s\S]*?title: "[^"]*Edition v1\.416"/.test(instr));
check(
  "Page 10 Prepare text ends with the reroll sentence",
  instr.includes("If you reroll that same test, the +1 stays; it is used when you accept the result."),
);

const castFn = engine.match(/export function cast[\s\S]*?\nexport function rerollReady/);
check("cast body no longer removes prepared:", !!castFn && !castFn[0].includes("prepared:${test.skill}") && !castFn[0].includes('f !== `prepared:'));
check("cast body no longer removes syn-cab-cane:", !!castFn && !castFn[0].includes("syn-cab-cane:"));
const acceptFn = engine.match(/function acceptNow[\s\S]*?\nexport function carryOn/);
check("acceptNow calls spendPrepared and spendCabCane", !!acceptFn && acceptFn[0].includes("spendPrepared(p, approach)") && acceptFn[0].includes("spendCabCane(g, p, modal.ctx, approach)"));

check("Play.tsx card branch renders one Phenomenon stake or warning", play.includes("{phen ? <p>{phen.warn || phen.stake}</p> : null}"));
check("Play.tsx card branch does not print both Phenomenon warnings", !play.includes("{phen ? <p>{phen.stake}</p> : null}\n                        {phen?.warn ? <p>{phen.warn}</p> : null}"));

const tileImg = /lh-step1-portrait[\s\S]{0,80}loading="eager"|loading="eager"[\s\S]{0,80}lh-step1-portrait/;
check("Step I tile portrait is eager sync", gameApp.includes('normalizePortraitVariant(p.id, v))} alt="" loading="eager" decoding="sync"'));
check("Step I hero portrait is eager sync", /portraitAltFor\(activeProf\.id, activeVariant\)\} loading="eager" decoding="sync" className="lh-step1-portrait/.test(gameApp));
check("Step I switcher portrait is eager sync block", gameApp.includes('src={portraitFor(activeProf.id, v)} alt="" loading="eager" decoding="sync" className="lh-cc-portrait block"'));
check("Step II dossier portrait is eager sync", /lh-cc-portrait aspect-\[3\/4\] w-full object-cover object-top/.test(gameApp) && gameApp.includes('loading="eager" decoding="sync" className="lh-cc-portrait'));
check("styles.css gives creation portraits the parchment placeholder", styles.includes(".lh-step1-portrait") && styles.includes("background-color: #e7d7bc") && styles.includes(".lh-cc-portrait"));
void tileImg;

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
check("styles.css still paints .lh-chronicle-skyline", styles.includes(".lh-chronicle-skyline") && styles.includes('url("/plates/chronicle-masthead.png")'));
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

function withCompanion(g) {
  g.players[g.active].companion = { id: "eliza", bond: 2, emotion: "calm" };
  return g;
}

function preparedRun(E, seed) {
  let g = startRun(E, seed);
  g = resolve(E, g, "prep " + seed);
  g = withCompanion(g);
  g = E.doAction(g, "prepare");
  g = E.prepareSkill(g, "investigation");
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("prepare did not set prepared:investigation");
  g = E.debugDrawEncounter(g, "wc2");
  return g;
}

function cabFlag(g) {
  return g.players[g.active].flags.find((f) => f.startsWith("syn-cab-cane:"));
}

function formulaWord(formula) {
  if (!formula) return "";
  if (formula.includes("Full Success")) return "Full Success";
  if (/\bComplicated\b/.test(formula) && !formula.includes("Full Success")) return "Complicated";
  if (/\bFail\b/.test(formula)) return "Fail";
  return "";
}

async function simulate() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1416-"));
  const outfile = path.join(tmpDir, "engine.mjs");
  bundleEngine(outfile);
  const E = await import(pathToFileURL(outfile).href);

  let g = preparedRun(E, 1416);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  if (g.modal?.view?.outcome !== "failure") throw new Error("forced Fail did not land");
  if (!E.rerollReady(g)) throw new Error("rerollReady false with companion Bond 2");
  const held = JSON.parse(JSON.stringify(g));
  const loaded = E.repairLoaded(held);
  if (loaded.version !== 1) throw new Error("round trip version " + loaded.version);
  if (!loaded.players[loaded.active].flags.includes("prepared:investigation")) throw new Error("reload lost prepared:investigation");
  E.debugNextRoll("full");
  g = E.reroll(g);
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("reroll spent Prepare");
  if (!g.modal?.view?.formula?.includes("Prepared: Investigation +1")) throw new Error("reroll formula lost Prepared: " + g.modal?.view?.formula);
  if (!g.modal?.view?.scoreLines?.includes("Prepared: Investigation +1")) throw new Error("reroll Helps lost Prepared");
  if (formulaWord(g.modal.view.formula) !== "Full Success" || g.modal.view.outcome !== "full") {
    throw new Error("reroll formula word mismatch: " + g.modal.view.formula);
  }
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (g.players[g.active].flags.includes("prepared:investigation")) throw new Error("accept left prepared:investigation");
  g.players[g.active].lastTest = null;
  g = E.debugDrawEncounter(g, "wc2");
  const nextCard = E.rollCard(g, "B", false);
  if (nextCard?.helps?.some((l) => l === "Prepared: Investigation +1")) throw new Error("next Investigation test still showed Prepare");
  g.modal = null;
  const again = E.actions(g).find((a) => a.id === "prepare");
  if (!again || again.enabled || again.detail !== "Once a day, already used.") throw new Error("Prepare not disabled after use: " + JSON.stringify(again));
  E.debugNightFace(20);
  g = E.doAction(g, "pass");
  g = resolve(E, g, "prep pass");
  g = E.readAndRise(g);
  g = resolve(E, g, "prep rise");
  if (g.players[g.active].flags.some((f) => f.startsWith("prepare-used:") || f.startsWith("prepared:"))) throw new Error("Dawn did not clear Prepare");

  g = preparedRun(E, 1417);
  g = E.debugAddDeeds(g, 3);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  g = E.callDeed(g, "roll");
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("Deed reroll spent Prepare");
  if (!g.modal?.view?.formula?.includes("Prepared: Investigation +1")) throw new Error("Deed reroll lost Prepared: " + g.modal?.view?.formula);

  g = preparedRun(E, 1418);
  E.debugNextRoll("full");
  g = E.cast(g, "B", false);
  g = E.parkEncounter(g);
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("park spent Prepare");
  g = E.resumeEncounter(g);
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("resume spent Prepare");

  g = startRun(E, 1419);
  g = resolve(E, g, "cab");
  g = withCompanion(g);
  g = E.debugGiveItem(g, "cane");
  g = E.debugGiveItem(g, "pass");
  const pCab = g.players[g.active];
  pCab.flags.push("syn-cab-cane:" + g.day + ":" + pCab.site);
  g = E.debugSpawnHorror(g, "chuckling");
  g = E.openConfront(g);
  if (g.modal?.kind !== "roll") throw new Error("confront did not open");
  const fightId = g.modal.approaches.find((a) => a.test)?.id;
  E.previewRoll(g, fightId, false);
  E.rollCard(g, fightId, false);
  if (!cabFlag(g)) throw new Error("preview spent syn-cab-cane");
  E.debugNextRoll("failure");
  g = E.cast(g, fightId, false);
  if (!cabFlag(g)) throw new Error("cast spent syn-cab-cane");
  if (!E.rerollReady(g)) throw new Error("confront rerollReady false");
  E.debugNextRoll("full");
  g = E.reroll(g);
  if (!g.modal?.view?.formula?.includes("Sword-Cane + Hansom Pass +1") && !g.modal?.view?.scoreLines?.includes("Sword-Cane + Hansom Pass +1")) {
    throw new Error("reroll lost Sword-Cane + Hansom Pass +1: " + g.modal?.view?.formula);
  }
  if (!cabFlag(g)) throw new Error("reroll spent syn-cab-cane");
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (g.modal?.kind === "fork") {
    g = E.fork(g, g.modal.options.find((o) => !o.blocked)?.id);
  }
  if (cabFlag(g)) throw new Error("accept left syn-cab-cane");

  g = startRun(E, 1420);
  g = resolve(E, g, "phen");
  const p = g.players[g.active];
  p.evidence.A = Math.max(1, p.evidence.A);
  g.pressures.push({ uid: "check-p8", id: "P8", site: p.site, area: "city", deadline: 3 });
  g = E.doAction(g, "pressure:check-p8");
  if (g.modal?.kind !== "roll" || g.modal.title !== "A Strange Phenomenon") throw new Error("Phenomenon did not open: " + g.modal?.kind + " " + g.modal?.title);
  for (const a of g.modal.approaches.filter((x) => x.test)) {
    const card = E.rollCard(g, a.id, false);
    if (!card) throw new Error("Phenomenon rollCard null");
    for (const row of card.rows) {
      if (!row.consequence) throw new Error("Phenomenon row missing consequence " + row.outcome);
    }
  }
  const phenPlayer = g.players[g.active];
  phenPlayer.evidence.T = Math.max(1, phenPlayer.evidence.T);
  phenPlayer.evidence.F = Math.max(1, phenPlayer.evidence.F);
  phenPlayer.evidence.A = 1;
  phenPlayer.evidence.C = Math.max(1, phenPlayer.evidence.C);
  const phen = E.phenomenonCopy(g, g.modal.approaches.find((a) => a.test).id);
  if (!phen || !phen.stake.includes("−3 Deeds") || !phen.warn.includes("−3 Deeds")) {
    throw new Error("phenomenonCopy last Arcane warnings missing: " + JSON.stringify(phen));
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

try {
  await simulate();
  check("simulation: Prepare and Sword-Cane survive reroll, spend on accept, park/resume, save round-trip, and Phenomenon rows", true);
} catch (err) {
  check("simulation: Prepare and Sword-Cane survive reroll, spend on accept, park/resume, save round-trip, and Phenomenon rows", false);
  console.error(err && err.stack ? err.stack : err);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
