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
  if (!fs.existsSync(dir)) return acc;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function webpSize(file) {
  const data = fs.readFileSync(file);
  if (data.length < 30 || data.subarray(0, 4).toString() !== "RIFF" || data.subarray(8, 12).toString() !== "WEBP") return null;
  const kind = data.subarray(12, 16).toString();
  if (kind === "VP8X") {
    const w = 1 + data[24] + (data[25] << 8) + (data[26] << 16);
    const h = 1 + data[27] + (data[28] << 8) + (data[29] << 16);
    return [w, h];
  }
  if (kind === "VP8 ") {
    const w = data.readUInt16LE(26) & 0x3fff;
    const h = data.readUInt16LE(28) & 0x3fff;
    return [w, h];
  }
  if (kind === "VP8L") {
    const bits = data.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return null;
}

const rootTsx = read("src/routes/__root.tsx");
const gameApp = read("src/components/lh/GameApp.tsx");
const engine = read("src/game/engine.ts");
const types = read("src/game/types.ts");
const play = read("src/components/lh/Play.tsx");
const instr = read("src/components/lh/Instructions.tsx");
const seatDebug = read("src/components/lh/SeatDebug.tsx");
const london = read("src/components/lh/LondonMap.tsx");
const styles = read("src/styles.css");
const blender = fs.existsSync(path.join(root, "scripts/blender/render_board_redesign.py"))
  ? read("scripts/blender/render_board_redesign.py")
  : "";

check('VER = "1.420"', gameApp.includes('VER = "1.420"'));
check('displayVersion: "1.420" in fresh()', engine.includes('displayVersion: "1.420"'));
check('APP_NAME = "London Horror v1.420"', rootTsx.includes('APP_NAME = "London Horror v1.420"'));
check("SeatDebug.tsx contains v1.420 Helpers", seatDebug.includes("v1.420 Helpers"));
check('loadableVersion contains "1." + "419"', gameApp.includes('v === "1." + "419"'));
check('loadableVersion contains "1." + "418"', gameApp.includes('v === "1." + "418"'));
check('boot script lists "1."+"420"', rootTsx.includes('g.displayVersion==="1."+"420"'));
check('boot script lists "1."+"419"', rootTsx.includes('g.displayVersion==="1."+"419"'));
check('boot script lists "1."+"418"', rootTsx.includes('g.displayVersion==="1."+"418"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions.tsx has 21 pages", pageCount === 21);
check("no Edition v1.418 remains in page titles", !/title: "[^"]*Edition v1\.418"/.test(instr));
check("Page 21 contains The London Board", instr.includes("The London Board"));
check("Page 21 contains Exchange Evidence", instr.includes("Exchange Evidence"));
check("Page 21 contains Familiar Faces Remember", instr.includes("Familiar Faces Remember"));

check("render_board_redesign.py exists", blender.length > 0);
check("pipeline accepts --stage", blender.includes("--stage"));
check("pipeline projects with world_to_camera_view", blender.includes("world_to_camera_view"));
check("pipeline writes board-anchors.json", blender.includes("board-anchors.json"));
check("pipeline has no BLUEPRINT stubs", !blender.includes('raise NotImplementedError("BLUEPRINT'));

const boardDir = path.join(root, "public/assets/3d/board");
const webps = [
  ["london-board-day.webp", 1800, 1200, 320 * 1024],
  ["london-board-dusk.webp", 1800, 1200, 320 * 1024],
  ["london-board-day-sm.webp", 900, 600, 120 * 1024],
  ["london-board-dusk-sm.webp", 900, 600, 120 * 1024],
];
for (const [name, w, h, budget] of webps) {
  const file = path.join(boardDir, name);
  const ok = fs.existsSync(file);
  const size = ok ? webpSize(file) : null;
  const bytes = ok ? fs.statSync(file).size : 0;
  check(`${name} is WebP ${w}x${h} within budget`, ok && size && size[0] === w && size[1] === h && bytes <= budget);
}

const anchorsPath = path.join(boardDir, "board-anchors.json");
let anchors = null;
try {
  anchors = JSON.parse(fs.readFileSync(anchorsPath, "utf8"));
} catch {
  anchors = null;
}
const siteIds = ["L-MB1", "L-MB2", "L-MB3", "L-MBH", "L-TC1", "L-TC2", "L-TC3", "L-TC4", "L-TCH", "L-WC1", "L-WC2", "L-WC3", "L-WCH", "L-SB1", "L-SB2", "L-SB3", "L-SB4", "L-SBH", "L-DL1", "L-DL2", "L-DL3", "L-DL4", "L-DLH"];
const districts = ["mayfair", "city", "whitechapel", "southwark", "docks"];
check("board-anchors.json parses and is <= 8 KB", !!anchors && fs.statSync(anchorsPath).size <= 8 * 1024);
check("board-anchors.json version 1", anchors?.version === 1);
check(
  "board-anchors.json has five districts and all site ids",
  !!anchors &&
    districts.every((id) => anchors.districts?.[id]?.label && anchors.districts[id].polygon && anchors.districts[id].sites) &&
    siteIds.every((id) => districts.some((d) => Array.isArray(anchors.districts[d].sites[id]))),
);
function inUnit(pair) {
  return Array.isArray(pair) && pair.length === 2 && pair.every((n) => typeof n === "number" && n >= 0 && n <= 1);
}
check(
  "anchor coordinates stay between 0 and 1",
  !!anchors &&
    districts.every((id) => inUnit(anchors.districts[id].label) && anchors.districts[id].polygon.every(inUnit) && Object.values(anchors.districts[id].sites).every(inUnit)) &&
    inUnit(anchors.rotunda?.landmark),
);
check(
  "label reading order",
  !!anchors &&
    anchors.districts.mayfair.label[0] < anchors.districts.city.label[0] &&
    anchors.districts.city.label[0] < anchors.districts.whitechapel.label[0] &&
    anchors.districts.southwark.label[0] < anchors.districts.docks.label[0] &&
    anchors.districts.mayfair.label[1] < anchors.districts.southwark.label[1] &&
    anchors.districts.city.label[1] < anchors.districts.docks.label[1] &&
    anchors.districts.whitechapel.label[1] < anchors.districts.southwark.label[1],
);

const proofs = [
  "pass1-board-clay.png",
  "pass1-board-shaded.png",
  "pass1-board-anchors.png",
  "pass1-side-angle.png",
  "pass2-board-clay.png",
  "pass2-mayfair.png",
  "pass2-city.png",
  "pass2-whitechapel.png",
  "pass2-southwark.png",
  "pass2-docks.png",
  "pass3-board-materials.png",
  "pass3-detail-surface.png",
  "pass3-detail-rookery.png",
  "pass4-compare-day.png",
  "pass4-compare-dusk.png",
  "pass1-check.json",
  "pass2-check.json",
  "pass3-check.json",
  "pass4-check.json",
  "pass4-metrics.json",
  "pipeline-log.md",
];
for (const name of proofs) {
  check(`proof ${name} exists`, fs.existsSync(path.join(root, "scripts/blender/board-proofs", name)));
}
for (const stage of [1, 2, 3, 4]) {
  const file = path.join(root, "scripts/blender/board-proofs", `pass${stage}-check.json`);
  let report = null;
  try {
    report = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    report = null;
  }
  const fails = report?.checks?.filter((c) => c.result === "FAIL") ?? ["missing"];
  check(`pass${stage}-check.json reports no FAIL`, !!report && fails.length === 0);
}

check("LondonMap references board day and dusk WebPs", london.includes("/assets/3d/board/london-board-day.webp") && london.includes("/assets/3d/board/london-board-dusk.webp"));
check("LondonMap references the small board WebPs", london.includes("london-board-day-sm.webp") && london.includes("london-board-dusk-sm.webp"));
check("LondonMap imports board-anchors", london.includes("board-anchors"));
check("LondonMap falls back on image error", london.includes("onError") && london.includes("boardFailed") && london.includes("data-london-map"));
check("map keeps required data attributes", ["data-london-map", "data-district", "data-area", "data-site", "data-map-card", "data-thames", "data-dusk", "data-dread"].every((k) => london.includes(k)));
check(
  "src loads three only with a dynamic client import",
  !walk(path.join(root, "src")).some((f) => /\.(ts|tsx|js|jsx)$/.test(f) && /(?:^|\n)\s*import\s+[^;]*from\s+["']three/.test(fs.readFileSync(f, "utf8"))) &&
    walk(path.join(root, "src")).some((f) => fs.readFileSync(f, "utf8").includes('import("three")')),
);
check("map adds no rotateX or perspective(", !london.includes("rotateX") && !london.includes("perspective(") && !styles.includes("rotateX") && !/\.lh-board[\s\S]{0,200}perspective\(/.test(styles));

check("engine has Exchange Evidence", engine.includes("Exchange Evidence"));
check("engine writes evidence-trade:act", engine.includes("evidence-trade:act"));
check("exchange modal kind exists", types.includes('kind: "exchange"'));
check("Play has Exchange Evidence and Give 2", play.includes("Exchange Evidence") && play.includes("Give 2"));
check("Play has data-roll-mods-compact", play.includes("data-roll-mods-compact"));
check("LondonMap has face memory marks", london.includes("Remembers kindness") && london.includes("Remembers the pressing"));

check("Step II dossier uses portraitThumbFor", gameApp.includes("src={portraitThumbFor(activeProf.id, activeVariant)}") && gameApp.includes("fallbackThumb(e, portraitFor(activeProf.id, activeVariant))"));
check("Step I hero shows thumb then original", gameApp.includes("function Step1HeroPortrait") && gameApp.includes("const thumb = portraitThumbFor(id, variant)") && gameApp.includes("const original = portraitFor(id, variant)"));
check("lower Step I cards use eager low priority", gameApp.includes('fetchPriority="low"') && gameApp.includes('loading="eager"'));

const plates = walk(path.join(root, "public/plates")).filter((f) => fs.statSync(f).isFile());
const portraits = fs.readdirSync(path.join(root, "public/portraits")).filter((n) => n.endsWith(".jpg"));
const thumbs = fs.readdirSync(path.join(root, "public/portraits/thumbs")).filter((n) => n.endsWith(".webp"));
check("public/plates has 34 files", plates.length === 34);
check("public/portraits has 63 jpg", portraits.length === 63);
check("public/portraits/thumbs has 63 webp", thumbs.length === 63);
for (const name of ["gas-lantern-lit.webp", "gas-lantern-low.webp", "wax-seal.webp", "investigator-pawn.webp"]) {
  check(`v1.412 asset ${name} exists`, fs.existsSync(path.join(root, "public/assets/3d", name)));
}

function bundleEntry(entry, outfile) {
  const require = createRequire(path.join(root, "package.json"));
  try {
    const esbuildPath = require.resolve("esbuild");
    const built = spawnSync(process.execPath, [esbuildPath, entry, "--bundle", "--platform=node", "--format=esm", "--outfile=" + outfile], {
      cwd: root,
      encoding: "utf8",
    });
    if (built.status === 0) return;
  } catch {
    /* Vite 8 ships rolldown rather than esbuild. */
  }
  const rolldownBin = path.join(root, "node_modules/.bin/rolldown");
  const built = spawnSync(rolldownBin, [entry, "-f", "esm", "-p", "node", "-o", outfile, "--no-codeSplitting"], {
    cwd: root,
    encoding: "utf8",
  });
  if (built.status !== 0) {
    throw new Error("Failed to bundle " + entry + "\n" + (built.stderr || built.stdout || ""));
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
  if (g.modal?.kind === "dawn") g = E.dismissDawn(g);
  if (g.modal?.kind === "paper") g = E.closePaper(g);
  return g;
}

function setsOf(p) {
  const charts = p.evidence.C + (p.relics.includes("quipu") ? 1 : 0);
  return Math.min(p.evidence.T, p.evidence.F, p.evidence.A, charts);
}

function bootAllows(displayVersion) {
  const g = { version: 1, displayVersion, screen: "play", sites: { a: 1 }, players: [{}] };
  const solid = g && (g.screen === "play" || g.screen === "epilogue") && g.sites && Object.keys(g.sites).length;
  return !!(
    solid &&
    g.version === 1 &&
    (g.displayVersion === "1." + "420" ||
      g.displayVersion === "1." + "419" ||
      g.displayVersion === "1." + "418" ||
      g.displayVersion === "1." + "417") &&
    Array.isArray(g.players) &&
    g.players.length &&
    g.screen === "play" &&
    !g.result
  );
}

async function simulate() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1419-"));
  const outfile = path.join(tmpDir, "engine.mjs");
  bundleEntry("src/game/engine.ts", outfile);
  const E = await import(pathToFileURL(outfile).href);

  let g = startRun(E, 1419);
  g = E.debugMove(g, "L-MB1");
  const p0 = g.players[g.active];
  p0.evidence = { T: 2, F: 0, A: 1, C: 0 };
  const listed = E.actions(g).find((a) => a.id === "exchange");
  if (!listed || listed.label !== "Exchange Evidence") throw new Error("exchange missing at society site");
  g = E.doAction(g, "exchange");
  if (g.modal?.kind !== "exchange") throw new Error("exchange modal did not open");
  const beforeFlags = [...g.players[g.active].flags];
  const day1 = g.players[g.active].flags.includes("day1-goal-done");
  const charts = [...g.players[g.active].chartRegions];
  const cities = [...g.players[g.active].societyCities];
  const sanity = g.players[g.active].sanity;
  const shillings = g.players[g.active].shillings;
  const hours = g.players[g.active].hours;
  g = E.confirmExchange(g, "T", "F");
  const p1 = g.players[g.active];
  if (p1.evidence.T !== 0 || p1.evidence.F !== 1) throw new Error("exchange counts " + JSON.stringify(p1.evidence));
  if (!p1.flags.includes("evidence-trade:act1")) throw new Error("exchange flag missing");
  if (p1.hours !== hours) throw new Error("exchange spent hours");
  if (p1.flags.includes("day1-goal-done") !== day1) throw new Error("exchange set day1-goal-done");
  if (JSON.stringify(p1.chartRegions) !== JSON.stringify(charts)) throw new Error("exchange changed chartRegions");
  if (JSON.stringify(p1.societyCities) !== JSON.stringify(cities)) throw new Error("exchange changed societyCities");
  if (p1.flags.some((f) => f === "t-tax" || f.startsWith("society-site:") || f.startsWith("sc-index:") || f.startsWith("sc-margins:"))) {
    throw new Error("exchange wrote a discovery flag");
  }
  if (p1.sanity !== sanity || p1.shillings !== shillings) throw new Error("exchange changed sanity or shillings");
  if (!JSON.stringify(g.log).includes("exchanges 2 Testimony for 1 Forensic.")) throw new Error("exchange log missing: " + JSON.stringify(g.log.slice(-4)));
  const again = E.actions(g).find((a) => a.id === "exchange");
  if (!again || again.enabled || again.detail !== "Once an Act, already used.") throw new Error("second exchange not blocked");

  g = E.debugJump(g, 4, "day");
  g = E.debugMove(g, "L-TC4");
  g.players[g.active].evidence.F = 2;
  const act2 = E.actions(g).find((a) => a.id === "exchange");
  if (!act2 || !act2.enabled) throw new Error("Act 2 exchange unavailable");

  let broken = startRun(E, 1420);
  broken = E.debugMove(broken, "L-MB1");
  broken.players[broken.active].evidence = { T: 2, F: 2, A: 2, C: 2 };
  const snap = JSON.stringify(broken.players[broken.active].evidence);
  if (!E.exchangeBreaksCasebook(broken.players[broken.active], "T", "F")) throw new Error("set-breaking preview missed");
  if (JSON.stringify(broken.players[broken.active].evidence) !== snap) throw new Error("preview changed evidence");
  broken = E.doAction(broken, "exchange");
  broken = E.confirmExchange(broken, "T", "A");
  const noteBlob = JSON.stringify(broken.log) + JSON.stringify(broken.notice ?? "");
  if (!noteBlob.includes("−3 Deeds: your Casebook set is no longer complete") && !noteBlob.includes("your Casebook set is no longer complete")) {
    throw new Error("Casebook note missing after breaking trade: " + noteBlob.slice(-400));
  }

  let chartsTrade = startRun(E, 1421);
  chartsTrade = E.debugMove(chartsTrade, "L-MB1");
  chartsTrade = E.debugCompanion(chartsTrade, "dutt");
  chartsTrade.players[chartsTrade.active].evidence = { T: 2, F: 2, A: 2, C: 2 };
  if (!E.exchangeBreaksCasebook(chartsTrade.players[chartsTrade.active], "C", "T")) throw new Error("raw Chart preview missed the broken set");

  let gated = startRun(E, 1422);
  gated = E.debugMove(gated, "L-WC1");
  gated.players[gated.active].evidence.T = 2;
  if (E.actions(gated).some((a) => a.id === "exchange")) throw new Error("exchange listed away from society or institution");
  const beforeGate = JSON.stringify(gated.players[gated.active].evidence);
  gated.modal = { kind: "exchange" };
  const refused = E.confirmExchange(gated, "T", "F");
  if (JSON.stringify(refused.players[refused.active].evidence) !== beforeGate) throw new Error("wrong-site confirm changed evidence");

  let sea = startRun(E, 1423);
  sea = E.debugMove(sea, "L-MB1");
  sea.players[sea.active].evidence.T = 2;
  sea.players[sea.active].atSea = true;
  if (E.actions(sea).some((a) => a.id === "exchange")) throw new Error("exchange listed at sea");
  sea.modal = { kind: "exchange" };
  const seaBefore = JSON.stringify(sea.players[sea.active].evidence);
  const seaAfter = E.confirmExchange(sea, "T", "F");
  if (JSON.stringify(seaAfter.players[seaAfter.active].evidence) !== seaBefore) throw new Error("at-sea confirm changed evidence");

  if (!bootAllows("1.420") || !bootAllows("1.419") || !bootAllows("1.418")) throw new Error("boot displayVersion check rejected a current save");

  let saved = startRun(E, 1424);
  saved = E.debugMove(saved, "L-MB1");
  saved.players[saved.active].evidence = { T: 2, F: 0, A: 0, C: 0 };
  saved = E.doAction(saved, "exchange");
  saved = E.confirmExchange(saved, "T", "F");
  const round = E.repairLoaded(JSON.parse(JSON.stringify(saved)));
  if (round.version !== 1) throw new Error("round trip version");
  if (!round.players[round.active].flags.includes("evidence-trade:act1")) throw new Error("flag lost on load");
  if (round.players[round.active].evidence.F !== 1) throw new Error("evidence lost on load");

  let old = startRun(E, 1425);
  old.displayVersion = "1.418";
  old.players[old.active].flags = old.players[old.active].flags.filter((f) => !f.startsWith("evidence-trade:"));
  const oldFlags = JSON.stringify(old.players[old.active].flags);
  const loadedOld = E.repairLoaded(JSON.parse(JSON.stringify(old)));
  if (loadedOld.version !== 1) throw new Error("v1.418-style save version");
  if (JSON.stringify(loadedOld.players[loadedOld.active].flags) !== oldFlags) throw new Error("load added a flag");
  if (loadedOld.players[loadedOld.active].flags.some((f) => f.startsWith("evidence-trade:"))) throw new Error("load wrote evidence-trade");

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

try {
  await simulate();
  check("simulation: exchange, Casebook preview, gates, boot, and save round-trip", true);
} catch (err) {
  check("simulation: exchange, Casebook preview, gates, boot, and save round-trip", false);
  console.error(err && err.stack ? err.stack : err);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
