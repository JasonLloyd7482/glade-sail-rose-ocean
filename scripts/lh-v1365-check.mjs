import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");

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
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const worldSrc = readFileSync("src/game/world.ts", "utf8");

const NAMES = ["The Chuckling Thing", "Fog-Wraith", "Black-Star Cultists", "The Hollow Mourners", "Herald of the Drowned King", "Grey Sailors of Erebus"];

ok(src.includes('const VER = "1.365"'), "edition is 1.365");
ok(root.includes('const APP_NAME = "London Horror v1.365"'), "tab is 1.365");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.365"') && root.includes('g.displayVersion==="1."+"364"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.365 through 1.326");
ok(src.includes('v === "1." + "364"') && src.includes('v === "1." + "326"'), "loader keeps 1.364 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.365", "new games show 1.365 and still save as version 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("Spawn horror"), "the booklet gains no line and the stamp stays the template");
ok(src.includes("THE VEIL HOLDS"), "the veil heading stays");
ok(src.includes("return [null, null, null]") && src.includes("TITLE_DELETE") && src.includes("Overwrite Slot"), "three save slots still view, continue, delete, and overwrite");
ok(debug.includes("if (!seat) return null") && debug.includes("Spawn horror") && debug.includes("MANIFESTS.map") && NAMES.every((name) => worldSrc.includes(name)) && !play.includes("Spawn horror"), "Spawn horror stays on the seat Debug panel");

function seat(seed = 3) {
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

{
  let g = seat(4);
  const here = g.players[0].site;
  const gameKeys = keysOf(g);
  const siteKeys = keysOf(g.sites[here]);
  g = eng.debugSpawnHorror(g, "wraith");
  const first = g.sites[here].manifestation;
  ok(first?.id === "wraith" && first.hits === 0 && g.sites[here].state === "infested", "Fog-Wraith is seated with no hits and the site is infested");
  ok(g.flags.filter((f) => f === "horror-seen").length === 1, "the seated horror is counted once");
  ok(keysOf(g) === gameKeys && keysOf(g.sites[here]) === siteKeys && keysOf(first) === "hits,id", "spawn adds no saved field");
  g = eng.debugSpawnHorror(g, "chuckling");
  const next = g.sites[here].manifestation;
  ok(next?.id === "chuckling" && next.hits === 0 && !Array.isArray(next), "The Chuckling Thing replaces the horror already there");
  ok(g.sites[here].manifestation?.id === "chuckling", "the site holds one horror");
  const card = cards.ENCOUNTERS[0].id;
  let blocked = eng.debugDrawEncounter(g, card);
  blocked = eng.debugSpawnHorror(blocked, "sailors");
  ok(blocked.notice === "Finish the encounter first." && blocked.sites[here].manifestation?.id === "chuckling", "an open encounter is left alone");
  g = eng.debugSite(g, here, "Calm");
  ok(!g.sites[here].manifestation, "Set site to Calm still clears a horror");
  g = eng.debugSite(g, here, "Infested");
  ok(!g.sites[here].manifestation && g.sites[here].state === "infested", "Set site to Infested still places no horror");
  g = eng.debugSpawnHorror(g, "chuckling");
  if (g.players[0].hours < 1) g = eng.debugVitals(g, { hours: 6 });
  g = eng.doAction(g, "confront");
  const labels = g.modal?.kind === "roll" ? g.modal.approaches.map((a) => a.label) : [];
  ok(g.modal?.title === "The Chuckling Thing" && labels.some((l) => l.startsWith("Force it back")) && labels.some((l) => l.startsWith("Ward it")) && labels.some((l) => l.startsWith("Evade")) && labels.filter((l) => /hour/.test(l)).length === 3, "Confront offers Force it back, Ward it and Evade, each with its hour cost");
  g = eng.debugGiveItem(g, "cane");
  eng.debugNextRoll("full");
  g = eng.cast(g, "force", false);
  ok(g.modal?.view?.scoreLines?.includes("Sword-cane +1"), "the Force breakdown lists Sword-cane +1");
  g = eng.accept(g);
  ok(g.sites[here].manifestation?.id === "chuckling" && g.sites[here].manifestation.hits === 1, "the horror takes its hit");
}

{
  let g = seat(5);
  const here = g.players[0].site;
  g.pending = { kind: "roll", title: "Held", flavor: "", approaches: [], ctx: { type: "encounter" } };
  const before = g.sites[here].manifestation?.id ?? null;
  g = eng.debugSpawnHorror(g, "wraith");
  ok(g.notice === "Finish the encounter first." && (g.sites[here].manifestation?.id ?? null) === before, "a held encounter is left alone");
}

{
  let g = seat(6);
  g.displayVersion = "1.364";
  g.players[0].name = "Mrs. Catherine Lloyd";
  g.flags.push("horror-seen");
  const snap = JSON.parse(JSON.stringify(g));
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
  ok(loaded.version === 1 && loaded.displayVersion === "1.364" && loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.flags.includes("horror-seen") && keysOf(loaded) === keysOf(snap), "a v1.364 save loads unchanged");
}

{
  const ended = eng.debugEndVoyage(seat(7));
  ok(ended.result?.veil === true, "End voyage still holds the veil");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.365 check passed");
