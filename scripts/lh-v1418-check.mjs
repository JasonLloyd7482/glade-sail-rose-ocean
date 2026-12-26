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
const slotSeat = read("src/game/slotSeat.ts");

check('VER = "1.420"', gameApp.includes('VER = "1.420"'));
check('displayVersion: "1.420"', engine.includes('displayVersion: "1.420"'));
check('APP_NAME = "London Horror v1.420"', rootTsx.includes('APP_NAME = "London Horror v1.420"'));
check("SeatDebug.tsx contains v1.420 Helpers", seatDebug.includes("v1.420 Helpers"));
check('loadableVersion contains "1." + "417"', gameApp.includes('v === "1." + "417"'));
check('loadableVersion contains "1." + "416"', gameApp.includes('v === "1." + "416"'));
check('loadableVersion contains "1." + "415"', gameApp.includes('v === "1." + "415"'));
check('boot script lists "1."+"417"', rootTsx.includes('g.displayVersion==="1."+"417"'));
check('boot script lists "1."+"416"', rootTsx.includes('g.displayVersion==="1."+"416"'));
check('boot script lists "1."+"415"', rootTsx.includes('g.displayVersion==="1."+"415"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

check("Instructions.tsx has id: 21,", instr.includes("id: 21,"));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("MANUAL_PAGES has 21 pages", pageCount === 21);
check("Page 10 title contains Edition v1.420", /id: 10,[\s\S]*?title: "[^"]*Edition v1\.420"/.test(instr));
check("Page 21 title contains Edition v1.420", /id: 21,[\s\S]*?title: "[^"]*Edition v1\.420"/.test(instr));
check("Page 10 note is the v1.420 note", instr.includes("The interactive 3D London board, hover-only building cards, and Dusk/mobile polish in Edition v1.420."));
check("Page 21 note ends in Edition v1.420.", instr.includes("The interactive 3D London board, hover-only building cards, and Dusk/mobile polish in Edition v1.420."));
check("Page 10 no longer says New depth added in Edition v1.415.", !instr.includes("New depth added in Edition v1.415."));
check(
  "Page 10 Prepare text includes the Cold Clarity reroll sentence",
  instr.includes("Other once-only bonuses and penalties on that test, such as Cold Clarity +1, also stay if you reroll that same test, and are used when you accept the result."),
);

check("GameApp.tsx has backup key ${activeKey()}.bak", gameApp.includes("`${activeKey()}.bak`"));
check("GameApp.tsx has evidence key ${activeKey()}.bad", gameApp.includes("`${activeKey()}.bad`"));
const readStoreFn = gameApp.match(/function readStore\(\): SlotRec\[] \{[\s\S]*?\nfunction writeStore/);
check("readStore restores from .bak when a slot is judged bad", !!readStoreFn && readStoreFn[0].includes('kind === "bad"') && readStoreFn[0].includes("readBackup()"));
check("readStore restores from .bak when a slot is empty with the unreadable note", !!readStoreFn && readStoreFn[0].includes("notes[i] === UNREADABLE") && readStoreFn[0].includes("readBackup()"));
const autosaveFn = gameApp.match(/if \(view !== "table"\) return;[\s\S]*?\}, \[game, view, slotIndex\]\);/);
check("autosave reads back after writing and after stampFlags", !!autosaveFn && autosaveFn[0].includes("writeStore(next)") && autosaveFn[0].includes("stampFlags()") && autosaveFn[0].includes("slotWriteVerified(slotIndex)"));
const saveReturnFn = gameApp.match(/const saveAndReturn = \(\) => \{[\s\S]*?\n  \};/);
check("saveAndReturn reads back after writing and after stampFlags", !!saveReturnFn && saveReturnFn[0].includes("writeStore(next)") && saveReturnFn[0].includes("stampFlags()") && saveReturnFn[0].includes("slotWriteVerified(index)"));
check("pending-save write reads back after writing and after stampFlags", gameApp.includes("pendingSave && dawnBegun(game)") && gameApp.includes("slotWriteVerified(i)"));
const breakFn = gameApp.match(/const breakSlot1 = \(\) => \{[\s\S]*?\n  \};/);
check("breakSlot1 clears that slot's .bak", !!breakFn && breakFn[0].includes(".bak"));
check("dropSeatKeys removes that seat's .bak and .bad", seatDebug.includes("londonhorror.seat.v1.${id}.bak") && seatDebug.includes("londonhorror.seat.v1.${id}.bad"));

const castFn = engine.match(/export function cast[\s\S]*?\nexport function rerollReady/);
check("cast body no longer sets freeze-clarity", !!castFn && !castFn[0].includes("freeze-clarity"));
check("cast body no longer consumes brandy-1", !!castFn && !castFn[0].includes("brandy-1"));
check("cast body no longer pushes lead-used", !!castFn && !castFn[0].includes('p.flags.push("lead-used")'));
const acceptFn = engine.match(/function acceptNow[\s\S]*?\nexport function carryOn/);
check("acceptNow spends Cold Clarity beside Prepare", !!acceptFn && (acceptFn[0].includes("spendColdClarity(g, p, approach)") || acceptFn[0].includes("spendAcceptedRoll(g, p, modal, approach)")));
check("acceptNow still spends Prepare", !!acceptFn && (acceptFn[0].includes("spendPrepared(p, approach)") || acceptFn[0].includes("spendAcceptedRoll(g, p, modal, approach)")));

check("Play.tsx deed note condition includes canCallDeed", /data-roll-deed-note=""[\s\S]{0,40}Spends 3 Deeds/.test(play) && /m\.view\.outcome === "failure"\) && canCallDeed\(game, p\)\.ok \? \(\s*<p data-roll-deed-note=""/.test(play));

check("Character Creation portraits do not use decoding sync", !/loading="eager" decoding="sync"/.test(gameApp) && !gameApp.includes('img.decoding = "sync"'));
check("Character Creation portraits use decoding async", gameApp.includes('loading="eager" decoding="async"'));
const preloadFx = gameApp.match(/useEffect\(\(\) => \{\s*const id = activeProf\?\.id;[\s\S]*?\}, \[activeProf\?\.id, activeVariant\]\);/);
check("preload effect does not loop over every variant of every shown Calling", !!preloadFx && !preloadFx[0].includes("shown.map") && !preloadFx[0].includes("PORTRAIT_VARIANTS"));
check("Step II dossier portrait is fetchPriority high", gameApp.includes('src={portraitThumbFor(activeProf.id, activeVariant)}') && gameApp.includes('fetchPriority="high"'));
check("styles.css still gives creation portraits the parchment placeholder", styles.includes(".lh-step1-portrait") && styles.includes("background-color: #e7d7bc") && styles.includes(".lh-cc-portrait"));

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

check("GameApp.tsx imports from @/game/slotSeat", gameApp.includes('from "@/game/slotSeat"'));
check("belongsHere calls belongsInStore", /function belongsHere\([\s\S]*?belongsInStore\(/.test(gameApp));
check("autosave write site calls stampForStore", /next\[slotIndex\] = stampForStore\(\{ game: stamped, savedAt: Date\.now\(\) \}, seatNow\(\)\)/.test(gameApp));
check("saveAndReturn write site calls stampForStore", /next\[index\] = stampForStore\(\{ game: stamped, savedAt: Date\.now\(\) \}, seatNow\(\)\)/.test(gameApp));
check("pending-save write site calls stampForStore", /next\[i\] = stampForStore\(\{ game: stamped, savedAt: Date\.now\(\) \}, seatNow\(\)\)/.test(gameApp));
check("keepableRec or persistSlots calls decideSlotWrite", gameApp.includes("decideSlotWrite("));
check("boot script mine accepts missing, null, or empty stamp on a seat link", rootTsx.includes('if(seat)return stamp===seat||stamp==null||stamp==="";'));
const slotWriteFn = gameApp.match(/function slotWriteVerified\(index: number\) \{[\s\S]*?\nfunction storedSlotKeepable/);
check("slotWriteVerified requires the stored seat to be this seat on a seat link", !!slotWriteFn && slotWriteFn[0].includes("seatNow()") && slotWriteFn[0].includes(".seat !== mine"));
const emptySlotFn = gameApp.match(/export function emptySlot\([\s\S]*?\n\}/);
check("startNew and freshSlot do not pick an index whose raw stored record is stamped for another seat", !!emptySlotFn && emptySlotFn[0].includes("readRawSlots()") && emptySlotFn[0].includes("foreignSeatRecord") && gameApp.includes("const index = emptySlot(live)") && gameApp.includes("const empty = emptySlot(live)"));
check("slotSeat.ts has no React, DOM, or localStorage imports", !/from ["']react["']/.test(slotSeat) && !slotSeat.includes("localStorage") && !slotSeat.includes("document.") && !slotSeat.includes("window."));

const thumbsDir = path.join(root, "public/portraits/thumbs");
const thumbs = fs.existsSync(thumbsDir) ? fs.readdirSync(thumbsDir).filter((n) => n.endsWith(".webp")) : [];
check("public/portraits/thumbs/ has 63 .webp", thumbs.length === 63);
const jpgStems = new Set(portraits.map((n) => n.replace(/\.jpg$/, "")));
const thumbMatch = thumbs.length === 63 && thumbs.every((n) => jpgStems.has(n.replace(/\.webp$/, "")));
check("each thumbnail matches an original .jpg name", thumbMatch);
const thumbSigOk = thumbs.every((n) => {
  const buf = fs.readFileSync(path.join(thumbsDir, n));
  return buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
});
check("each thumbnail starts with the WebP signature", thumbSigOk);
check("Step I Calling cards use portraitThumbFor", /lh-step1-portrait[\s\S]{0,220}portraitThumbFor|portraitThumbFor[\s\S]{0,220}lh-step1-portrait/.test(gameApp));
check("switcher thumbnails use portraitThumbFor", gameApp.includes("portraitThumbFor(activeProf.id, v)"));
check("lower Step I cards use loading eager and fetchPriority low", gameApp.includes('loading="eager" decoding="async" fetchPriority="low"'));
check("first Step I cards use fetchPriority high", gameApp.includes('data-cc-eager-portrait=""') && gameApp.includes('loading="eager" decoding="async" fetchPriority="high"'));
check("preload effect no longer reads document.readyState", !!preloadFx && !preloadFx[0].includes("document.readyState") && !preloadFx[0].includes("window.addEventListener(\"load\""));
check("preload effect waits for on-screen Step I portrait load events", !!preloadFx && preloadFx[0].includes("data-cc-eager-portrait") && preloadFx[0].includes('addEventListener("load"') && preloadFx[0].includes('addEventListener("error"'));
check("people.ts exports portraitThumbFor", people.includes("export function portraitThumbFor"));
check("Step I hero shows portraitThumbFor first and upgrades to portraitFor", gameApp.includes("function Step1HeroPortrait") && gameApp.includes("portraitThumbFor(id, variant)") && gameApp.includes("portraitFor(id, variant)"));
check("Step II dossier uses portraitThumbFor", gameApp.includes("src={portraitThumbFor(activeProf.id, activeVariant)}") && gameApp.includes("fallbackThumb(e, portraitFor(activeProf.id, activeVariant))"));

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

function bundleEngine(outfile) {
  bundleEntry("src/game/engine.ts", outfile);
}

async function checkSlotSeat() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1418-seat-"));
  const outfile = path.join(tmpDir, "slotSeat.mjs");
  bundleEntry("src/game/slotSeat.ts", outfile);
  const S = await import(pathToFileURL(outfile).href);
  const game = { version: 1, displayVersion: "1.418", screen: "play", sites: { a: 1 }, players: [{}] };
  const readable = { game, savedAt: 1 };
  const keep = () => true;

  const unstamped = S.decideSlotWrite(readable, "rose", keep);
  check("seat link stamps an unstamped readable record", !!unstamped && unstamped.seat === "rose");
  const emptyStamp = S.decideSlotWrite({ ...readable, seat: "" }, "rose", keep);
  check("seat link stamps a record with seat empty string", !!emptyStamp && emptyStamp.seat === "rose");
  check("belongsInStore(undefined, rose) is true", S.belongsInStore(undefined, "rose") === true);
  check("belongsInStore(rose, rose) is true", S.belongsInStore("rose", "rose") === true);

  const foreign = { ...readable, seat: "anna" };
  const stampedForeign = S.stampForStore(foreign, "rose");
  check("seat link does not re-stamp another seat's record", stampedForeign.seat === "anna");
  check("belongsInStore(anna, rose) is false", S.belongsInStore("anna", "rose") === false);
  check("decideSlotWrite returns null for another seat's record", S.decideSlotWrite(foreign, "rose", keep) == null);

  const plain = S.decideSlotWrite(readable, "", keep);
  check("plain URL leaves an unstamped record unchanged", !!plain && plain.seat == null && plain === readable);
  check("belongsInStore(rose, empty) is false", S.belongsInStore("rose", "") === false);

  check(
    "seat recovery restores live copy only when view is table and slotIndex matches",
    S.recoverEmptySeatSlot({ stored: null, live: { view: "table", slotIndex: 1 }, bakReadable: false, mine: "rose", index: 1 }) === "live",
  );
  check(
    "seat recovery does not restore a live copy on title",
    S.recoverEmptySeatSlot({ stored: null, live: { view: "title", slotIndex: 1 }, bakReadable: false, mine: "rose", index: 1 }) == null,
  );
  check(
    "seat recovery does not restore a live copy on slots",
    S.recoverEmptySeatSlot({ stored: null, live: { view: "slots", slotIndex: 1 }, bakReadable: false, mine: "rose", index: 1 }) == null,
  );
  check(
    "seat recovery does not overwrite a readable stored slot",
    S.recoverEmptySeatSlot({ stored: readable, live: { view: "table", slotIndex: 1 }, bakReadable: true, mine: "rose", index: 1 }) == null,
  );
  check(
    "seat recovery does not restore a deleted slot",
    S.recoverEmptySeatSlot({ stored: null, live: { view: "table", slotIndex: 1 }, bakReadable: true, deleted: true, mine: "rose", index: 1 }) == null,
  );
  check(
    "null incoming slot keeps a readable stored record for this seat",
    S.keepRawWhenIncomingNull(unstamped, "rose", false, () => true) === unstamped,
  );
  check(
    "null incoming slot clears a readable stored record when the index is forceEmpty",
    S.keepRawWhenIncomingNull(unstamped, "rose", true, () => true) == null,
  );
  check("a record that fails the keep test returns null", S.decideSlotWrite(readable, "rose", () => false) == null);

  fs.rmSync(tmpDir, { recursive: true, force: true });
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

function freezeRun(E, seed) {
  let g = startRun(E, seed);
  g = resolve(E, g, "freeze " + seed);
  g = withCompanion(g);
  g = E.debugSetSeason(g, "freeze");
  g = E.debugDrawEncounter(g, "wc2");
  return g;
}

function cabFlag(g) {
  return g.players[g.active].flags.find((f) => f.startsWith("syn-cab-cane:"));
}

function clarityFlag(g) {
  return g.players[g.active].flags.includes("freeze-clarity:" + g.day);
}

async function simulate() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-v1417-"));
  const outfile = path.join(tmpDir, "engine.mjs");
  bundleEngine(outfile);
  const E = await import(pathToFileURL(outfile).href);

  let g = freezeRun(E, 1417);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  if (g.modal?.view?.outcome !== "failure") throw new Error("forced Fail did not land");
  if (!g.modal?.view?.formula?.includes("Cold Clarity +1") && !g.modal?.view?.scoreLines?.includes("Cold Clarity +1")) {
    throw new Error("held Fail missing Cold Clarity: " + g.modal?.view?.formula);
  }
  if (clarityFlag(g)) throw new Error("cast spent Cold Clarity");
  if (!E.rerollReady(g)) throw new Error("rerollReady false with companion Bond 2");
  const held = JSON.parse(JSON.stringify(g));
  const loaded = E.repairLoaded(held);
  if (loaded.version !== 1) throw new Error("round trip version " + loaded.version);
  if (clarityFlag(loaded)) throw new Error("reload invented freeze-clarity");
  E.debugNextRoll("full");
  g = E.reroll(g);
  if (clarityFlag(g)) throw new Error("reroll spent Cold Clarity");
  if (!g.modal?.view?.formula?.includes("Cold Clarity +1") && !g.modal?.view?.scoreLines?.includes("Cold Clarity +1")) {
    throw new Error("reroll lost Cold Clarity: " + g.modal?.view?.formula);
  }
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (!clarityFlag(g)) throw new Error("accept did not spend Cold Clarity");
  g.players[g.active].lastTest = null;
  g = E.debugDrawEncounter(g, "wc2");
  const nextCard = E.rollCard(g, "B", false);
  if (nextCard?.helps?.some((l) => l === "Cold Clarity +1")) throw new Error("next Investigation test still showed Cold Clarity");

  g = freezeRun(E, 1418);
  g = E.debugAddDeeds(g, 3);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  g = E.callDeed(g, "roll");
  if (clarityFlag(g)) throw new Error("Deed reroll spent Cold Clarity");
  if (!g.modal?.view?.formula?.includes("Cold Clarity +1") && !g.modal?.view?.scoreLines?.includes("Cold Clarity +1")) {
    throw new Error("Deed reroll lost Cold Clarity: " + g.modal?.view?.formula);
  }

  g = freezeRun(E, 1419);
  g.players[g.active].flags.push("brandy-1");
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  if (!g.players[g.active].flags.includes("brandy-1")) throw new Error("cast spent Ship's Brandy");
  E.debugNextRoll("full");
  g = E.reroll(g);
  if (!g.players[g.active].flags.includes("brandy-1")) throw new Error("reroll spent Ship's Brandy");
  if (!g.modal?.view?.formula?.includes("Ship's Brandy") && !JSON.stringify(g.modal?.view).includes("Ship's Brandy")) {
    throw new Error("reroll lost Ship's Brandy: " + g.modal?.view?.formula);
  }
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (g.players[g.active].flags.includes("brandy-1")) throw new Error("accept left brandy-1");

  g = preparedRun(E, 1420);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  if (!E.rerollReady(g)) throw new Error("prepare rerollReady false");
  E.debugNextRoll("full");
  g = E.reroll(g);
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("reroll spent Prepare");
  if (!g.modal?.view?.formula?.includes("Prepared: Investigation +1")) throw new Error("reroll formula lost Prepared: " + g.modal?.view?.formula);
  g = E.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = E.carryOn(g);
  if (g.players[g.active].flags.includes("prepared:investigation")) throw new Error("accept left prepared:investigation");

  g = preparedRun(E, 1421);
  g = E.debugAddDeeds(g, 3);
  E.debugNextRoll("failure");
  g = E.cast(g, "B", false);
  g = E.callDeed(g, "roll");
  if (!g.players[g.active].flags.includes("prepared:investigation")) throw new Error("Deed reroll spent Prepare");
  if (!g.modal?.view?.formula?.includes("Prepared: Investigation +1")) throw new Error("Deed reroll lost Prepared: " + g.modal?.view?.formula);

  g = startRun(E, 1422);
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

  const round = E.repairLoaded(JSON.parse(JSON.stringify(g)));
  if (round.version !== 1) throw new Error("save round trip version " + round.version);

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

try {
  await checkSlotSeat();
} catch (err) {
  check("slotSeat decision and recovery execute", false);
  console.error(err && err.stack ? err.stack : err);
}

try {
  await simulate();
  check("simulation: Cold Clarity, Prepare, and Sword-Cane survive reroll, spend on accept, and save round-trip", true);
} catch (err) {
  check("simulation: Cold Clarity, Prepare, and Sword-Cane survive reroll, spend on accept, and save round-trip", false);
  console.error(err && err.stack ? err.stack : err);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
