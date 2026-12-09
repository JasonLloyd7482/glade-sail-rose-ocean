import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const app = await server.ssrLoadModule("/src/components/lh/GameApp.tsx");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
const engine = readFileSync("src/game/engine.ts", "utf8");
const ANCHOR_SLEEP = "You rest as usual. You ride at anchor, so the night does not roll.";
const PLAIN_SLEEP = "You rest as usual. The Night Roll is unchanged.";
const QUIET = "The risk line shows how many quiet nights in a row have passed.";
const HOLDS = "Paranoia holds until a Night Roll raises Terror.";
const UNDOSED = "Undosed −1 (The sealed letter)";
const LAMP = "The first to pass takes the lamp and 1s.";

ok(src.includes('const VER = "1.338"'), "edition is 1.338");
ok(root.includes('const APP_NAME = "London Horror v1.338"'), "tab is 1.338");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.338"') && root.includes('g.displayVersion==="1."+"337"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.338 through 1.326");
ok(src.includes('v === "1." + "337"') && src.includes('v === "1." + "326"'), "loader keeps 1.337 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok((book.match(/The risk line shows how many quiet nights in a row have passed\./g) ?? []).length === 1, "the Night page adds the quiet-night sentence once");
ok(book.includes(`It ends when a Night Roll raises Terror. ${QUIET}`), "the sentence follows the Paranoia rule");
ok(!/save slot|Overwrite Slot/i.test(book), "the booklet does not describe saving, so nothing else was added");

ok(world.ITEMS.filter((item) => item.name === "Opium Tincture").length === 1, "the item table lists Opium Tincture once");
ok(debug.includes("all.findIndex((other) => other.id === item.id)") && debug.includes("giftId.current === id"), "Give item shows each item once and ignores a second change");

function born(seed, id, past, traits, name = "Typed Wren") {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  for (const t of traits) g = eng.draftTrait(g, t);
  return eng.confirmInvestigator(g);
}
function seat(seed, id, past, traits, name) {
  let g = born(seed, id, past, traits, name);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function peek(g, stat, skill) {
  const snap = JSON.parse(JSON.stringify(g));
  snap.modal = {
    kind: "roll",
    title: "A test",
    flavor: "",
    approaches: [{ id: "A", label: "Try", test: { stat, skill, diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  return eng.previewRoll(snap, "A", false);
}
function passLine(g) {
  return eng.actions(g).find((a) => a.id === "pass")?.detail ?? "";
}
function sleepLine(g) {
  return g.modal?.kind === "fork" ? g.modal.options.find((o) => o.id === "watch-sleep")?.detail ?? "" : "";
}
function throughNight(g0) {
  let g = g0;
  let guard = 0;
  while (g.phase === "night" && !g.result && guard < 48) {
    guard += 1;
    const m = g.modal;
    if (m?.kind === "fork") {
      const id = m.title === "Night" ? "watch-sleep" : m.options.find((o) => !o.blocked)?.id;
      if (!id) break;
      const next = eng.fork(g, id);
      if (next === g) break;
      g = next;
      continue;
    }
    if (m?.kind === "choice" && m.sites?.length) {
      g = eng.chooseSpread(g, m.sites[0]);
      continue;
    }
    if (g.flags.includes("telegram-ready")) {
      g = eng.readAndRise(g);
      continue;
    }
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

let dose = seat(8, "apothecary", "ap-hedge", ["ap-tick", "ap-latin"]);
ok(dose.players[0].items.length === 0, "pockets start empty");
const held = dose.players[0].items.length;
dose = eng.debugGiveItem(dose, "revolver");
dose = eng.debugGiveItem(dose, "opium");
const pockets = dose.players[0].items;
ok(pockets.filter((i) => i.id === "opium").length === 1 && pockets.find((i) => i.id === "opium")?.uses === 2, "one Opium Tincture, two uses");
ok(pockets.filter((i) => i.id === "revolver").length === 1 && pockets.length === held + 2, "the revolver stays, and nothing already held is merged away");
const open = peek(dose, "WIL");
ok(open.against.some((l) => l === UNDOSED), "giving the tincture does not dose the day");
const at = pockets.findIndex((i) => i.id === "opium");
dose = eng.useItem(dose, at);
const used = dose.players[0].items.find((i) => i.id === "opium");
const after = peek(dose, "WIL");
ok(used?.uses === 1 && dose.players[0].flags.includes("dosed-today") && !after.against.some((l) => l.includes("Undosed")), "Use leaves 1 use and clears Undosed");

let plain = seat(3, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
ok(plain.quietStreak === 0 && passLine(plain).includes("Quiet nights in a row: 0 of 3.") && passLine(plain).includes("Night-roll risk: one die.") && passLine(plain).includes(LAMP), `a new night counts 0 of 3 (${passLine(plain)})`);
plain.players[0].hours = 0;
plain = eng.doAction(plain, "pass");
ok(sleepLine(plain) === PLAIN_SLEEP, `an ordinary night still says the Night Roll is unchanged (${sleepLine(plain)})`);

let captain = seat(5, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
captain.quietStreak = 2;
captain = eng.doAction(captain, "rite");
ok(captain.players[0].flags.includes("anchor"), "Safe Anchorage is up");
const anchored = passLine(captain);
ok(!anchored.includes("Night-roll risk") && /lodging at /.test(anchored) && anchored.includes("Tonight's Omen") && anchored.endsWith(LAMP), `an anchor day leaves out the risk line (${anchored})`);
captain.players[0].hours = 0;
captain = eng.doAction(captain, "pass");
ok(sleepLine(captain) === ANCHOR_SLEEP && captain.modal?.text?.includes("No Night Roll tonight."), `anchor Sleep is the new sentence (${sleepLine(captain)})`);
const before = captain.quietStreak;
captain = throughNight(captain);
ok(captain.phase === "day" && captain.quietStreak === before && passLine(captain).includes("Quiet nights in a row: 2 of 3.") && passLine(captain).includes("Night-roll risk"), `the next night still counts 2 (${captain.quietStreak}; ${passLine(captain)})`);

let nights = seat(7, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
for (const n of [1, 2]) {
  eng.debugNightFace(10);
  nights.players[0].hours = 0;
  nights = eng.doAction(nights, "pass");
  nights = throughNight(nights);
  ok(nights.quietStreak === n && passLine(nights).includes(`Quiet nights in a row: ${n} of 3.`), `after ${n} quiet night${n === 1 ? "" : "s"}: ${n} of 3 (${passLine(nights)})`);
}
eng.debugNightFace(10);
nights.players[0].hours = 0;
nights = eng.doAction(nights, "pass");
nights = throughNight(nights);
const paranoia = "Night-roll risk: Paranoia, two dice, keep the lower. A low face raises Terror. Paranoia holds until a Night Roll raises Terror.";
ok(nights.quietStreak >= 3 && passLine(nights).includes(paranoia), `three quiet nights name Paranoia (${passLine(nights)})`);
ok(!engine.includes("A high face is a quiet night."), "the old quiet-night clause is gone from the risk line");
ok(engine.includes(HOLDS) && engine.includes(ANCHOR_SLEEP) && engine.includes(PLAIN_SLEEP), "both Sleep sentences and the Paranoia hold line are in the night text");

const body = "Mrs. Nell Tarrant · Day 1 · Act 1 · v1.337 · 9 Dec";
ok(app.filledSlotLine(1, body) === `Slot 1 · ${body}`, "a filled row starts with its slot number");
ok(app.SLOT_HINT === "Choose a slot to continue, overwrite, or delete.", "the instruction line is unchanged");
ok(app.TITLE_DELETE === "Delete this slot? The saved investigation will be gone.", "Title still says Delete");
ok(app.draftSlotLine(2, people.PROF_BY_ID.captain.name) === "Slot 2 · Draft · Cursed Naval Captain", "a draft row still names the Calling");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");
ok(app.overwriteLine("Captain Josiah Keel", 1, 1) === "Overwrite Slot 1 (Captain Josiah Keel, Act 1)? The one in the slot will be gone.", "the overwrite warning is unchanged");

const old = born(11, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
old.displayVersion = "1.337";
old.players[0].xp = 4;
old.players[0].shillings = 4;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].name === "Typed Wren" && loaded.players[0].xp === 4 && loaded.players[0].shillings === 4, "a v1.337 save loads unchanged");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.338", "new games show 1.338 and still save as version 1");

await server.close();
if (fails) {
  console.error(`v1.338 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.338 check passed");
