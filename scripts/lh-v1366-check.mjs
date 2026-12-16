import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");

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

ok(src.includes('const VER = "1.366"'), "edition is 1.366");
ok(root.includes('const APP_NAME = "London Horror v1.366"'), "tab is 1.366");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.366"') && root.includes('g.displayVersion==="1."+"365"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.366 through 1.326");
ok(src.includes('v === "1." + "365"') && src.includes('v === "1." + "326"'), "loader keeps 1.365 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.366", "new games show 1.366 and still save as version 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("Take up the coat"), "the booklet gains no line and the stamp stays the template");
ok(src.includes("THE VEIL HOLDS"), "the veil heading stays");
ok(src.includes("return [null, null, null]") && src.includes("TITLE_DELETE") && src.includes("Overwrite Slot"), "three save slots still view, continue, delete, and overwrite");
ok(debug.includes("if (!seat) return null") && debug.includes("Spawn horror"), "Debug and Spawn horror stay on seat links");

function seat(seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, "occultist");
  g = eng.draftName(g, "Mordecai Vetch");
  g = eng.draftBack(g, "mesmer");
  g = eng.draftStep(g, "temper");
  g = eng.draftTrait(g, "steady");
  g = eng.draftTrait(g, "older");
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

function keysOf(obj) {
  return Object.keys(obj).sort().join(",");
}

function exposeLine(g) {
  return [...g.nightLog.map((e) => e.text), ...eng.nightTelegram(g).map((l) => l.text)].join(" ");
}

function throughNight(g) {
  let guard = 0;
  while (guard++ < 48 && !g.result && !g.flags.includes("telegram-ready") && g.modal?.kind !== "heir") {
    if (g.modal?.kind === "fork") {
      const sleep = g.modal.options.find((o) => o.id === "watch-sleep" && !o.blocked);
      const opt = sleep ?? g.modal.options.find((o) => !o.blocked) ?? g.modal.options[0];
      g = eng.fork(g, opt.id);
      continue;
    }
    if (g.modal?.kind === "final") {
      g = eng.finalStand(g, "truth");
      continue;
    }
    if (g.modal?.kind === "choice" && g.modal.sites?.length) {
      g = eng.chooseSpread(g, g.modal.sites[0]);
      continue;
    }
    if (g.phase === "night") {
      const next = eng.advanceNight(g);
      if (next === g) break;
      g = next;
      continue;
    }
    break;
  }
  return g;
}

function takeCoat(g, name) {
  const id = g.modal?.kind === "heir" ? g.modal.options[0] : "";
  g = eng.chooseHeir(g, id);
  g.draft.backId = "widowed";
  g.draft.traitIds = ["steady", "older"];
  g.draft.name = name;
  g.draft.added = {};
  return eng.confirmInvestigator(g);
}

{
  let g = seat(4);
  const gameKeys = keysOf(g);
  const playerKeys = keysOf(g.players[0]);
  const flagsBefore = new Set(g.flags);
  g = eng.debugMove(g, "L-MBH");
  g = eng.debugVitals(g, { health: 1, sanity: 1, shillings: 0 });
  g = eng.debugTriggerNight(g);
  g = throughNight(g);
  const paper = exposeLine(g);
  ok(g.flags.includes("telegram-ready") && g.modal?.kind === "night" && g.modal?.kind !== "heir" && paper.includes("is exposed at The Sealed Library") && paper.includes("The night takes a tax"), "the Night Telegram shows the death line and no successor yet");
  const gained = keysOf(g).split(",").filter((k) => !gameKeys.split(",").includes(k));
  const extraFlags = g.flags.filter((f) => !flagsBefore.has(f));
  ok(gained.every((k) => k === "nightBase" || k === "nightCut") && keysOf(g.players[0]) === playerKeys && !extraFlags.some((f) => f.startsWith("successor")), "the fall adds no saved field or flag");
  const saved = JSON.parse(JSON.stringify(g));
  let loaded = eng.repairLoaded(JSON.parse(JSON.stringify(saved)));
  ok(loaded.flags.includes("telegram-ready") && loaded.modal?.kind === "night" && loaded.players[0].heir === true && loaded.players[0].alive === false, "a Telegram save reloads on the Telegram");
  loaded = eng.readAndRise(loaded);
  ok(loaded.modal?.kind === "heir" && !loaded.flags.includes("telegram-ready"), "Read & Rise opens the successor once");
  const again = eng.readAndRise(loaded);
  ok(again === loaded, "a second Read & Rise does not open another choice");
  g = eng.readAndRise(g);
  ok(g.modal?.kind === "heir", "the live night opens A successor from Read & Rise");
  const day = g.day;
  g = takeCoat(g, "Ada Crowe");
  const journal = g.players.map((p) => p.journal.map((e) => e.text).join(" ")).join(" ");
  ok(g.modal?.kind === "dawn" && g.day === day + 1 && g.players[0].alive && journal.includes("is exposed at The Sealed Library") && journal.includes("The night takes a tax") && !g.flags.includes("telegram-ready"), "Take up the coat reaches one dawn and the Journal keeps the line");
}

{
  let g = seat(5);
  const twin = JSON.parse(JSON.stringify(g.players[0]));
  twin.id = "p2";
  twin.name = "Ivy";
  twin.professionId = "surgeon";
  g.players.push(twin);
  g.playerCount = 2;
  for (const p of g.players) {
    p.site = "L-MBH";
    p.health = 1;
    p.sanity = 1;
    p.shillings = 0;
    p.passed = false;
  }
  g = eng.debugTriggerNight(g);
  g = throughNight(g);
  ok(g.flags.includes("telegram-ready") && g.players.filter((p) => p.heir && !p.alive).length === 2 && g.modal?.kind !== "heir", "two falls in one Night still reach one Telegram");
  g = eng.readAndRise(g);
  ok(g.modal?.kind === "heir", "the first successor opens after the Telegram");
  g = takeCoat(g, "Ada Crowe");
  ok(g.modal?.kind === "heir" && g.phase === "night", "the second successor opens before dawn");
  const day = g.day;
  g = takeCoat(g, "Nell");
  ok(g.modal?.kind === "dawn" && g.day === day + 1 && g.players.every((p) => p.alive) && !g.flags.includes("telegram-ready"), "two successors then one dawn");
}

{
  let g = seat(6);
  g.phase = "night";
  g.modal = { kind: "night" };
  g.nightQ = [{ t: "done" }];
  g.nightLog = [];
  g.nightBase = g.terror;
  g.players[0].health = 0;
  g = eng.advanceNight(g);
  ok(g.modal?.kind === "final" && !g.flags.includes("telegram-ready"), "a done-step fall opens the final stand before the Telegram");
  g = eng.finalStand(g, "truth");
  ok(g.flags.includes("telegram-ready") && g.modal?.kind === "night" && g.players[0].heir === true, "the done-step stand then shows the Telegram");
}

{
  let g = seat(7);
  g.phase = "day";
  g.modal = null;
  g = eng.debugVitals(g, { health: 0, hours: 0 });
  g = eng.doAction(g, "pass");
  ok(g.modal?.kind === "final", "a day at 0 Health reaches the final stand");
  g = eng.finalStand(g, "truth");
  ok(g.modal?.kind === "heir" && g.phase === "day" && !g.flags.includes("telegram-ready"), "a day death opens the successor at once");
}

{
  let g = seat(8);
  g.players[0].alive = false;
  g.players[0].heir = true;
  g.flags.push("heir");
  g.phase = "night";
  g.screen = "create";
  g.createIndex = 0;
  g.nightQ = [{ t: "done" }];
  g.nightLog = [];
  g.nightBase = g.terror;
  g.modal = null;
  g.draft = { professionId: "novelist", name: "Ada Crowe", backId: "widowed", traitIds: ["steady", "older"], step: "confirm", xp: 0, xpSpent: 0, added: {}, traitOptions: [], backOptions: [] };
  g = eng.confirmInvestigator(g);
  ok(g.phase === "night" && g.screen === "play" && g.modal?.kind !== "dawn" && g.players[0].alive && g.players[0].name === "Ada Crowe", "an old mid-Night successor save still finishes the Night");
}

{
  let g = seat(9);
  g.displayVersion = "1.365";
  g.players[0].name = "Mrs. Catherine Lloyd";
  const snap = JSON.parse(JSON.stringify(g));
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
  ok(loaded.version === 1 && loaded.displayVersion === "1.365" && loaded.players[0].name === "Mrs. Catherine Lloyd" && keysOf(loaded) === keysOf(snap), "a v1.365 save loads unchanged");
  g.displayVersion = "1.363";
  const older = JSON.parse(JSON.stringify(g));
  const kept = eng.repairLoaded(JSON.parse(JSON.stringify(older)));
  ok(kept.displayVersion === "1.363" && kept.players[0].name === "Mrs. Catherine Lloyd", "a v1.363 save loads unchanged");
}

{
  let g = seat(10);
  g = eng.debugTriggerNight(g);
  g = throughNight(g);
  ok(g.flags.includes("telegram-ready") && g.players.every((p) => p.alive), "a Night with no fall shows the Telegram");
  const day = g.day;
  g = eng.readAndRise(g);
  ok(g.modal?.kind === "dawn" && g.day === day + 1 && !g.flags.includes("telegram-ready"), "Read & Rise with no fall reaches one dawn");
}

{
  const ended = eng.debugEndVoyage(seat(11));
  ok(ended.result?.veil === true, "End voyage still holds the veil");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.366 check passed");
