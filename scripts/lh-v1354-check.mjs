import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};
const said = (g, mark) => g.log.slice(0, g.log.length - mark).map((e) => e.text).join(" | ");

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");

ok(src.includes('const VER = "1.354"'), "edition is 1.354");
ok(root.includes('const APP_NAME = "London Horror v1.354"'), "tab is 1.354");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.354"') && root.includes('g.displayVersion==="1."+"353"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.354 through 1.326");
ok(src.includes('v === "1." + "353"') && src.includes('v === "1." + "326"'), "loader keeps 1.353 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes("already in hand") && !book.includes("no limit") && !book.includes("Bull's-Eye Lantern +1"), "the booklet was not given the new wording");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.354", "new games show 1.354 and still save as version 1");

ok(play.includes('uses >= 99 ? "no limit"') && play.includes('id !== "pass" && uses < 99'), "no-limit items and the Pass have no Use button");
ok(play.includes("It is used for you when you hire a hansom."), "the Pass row keeps its count and says it is used for you");
ok(play.includes('ready && uses === 1 ? "ready · 1 use"') && play.includes('ready && uses <= 0 ? "ready"'), "readied Salts say ready, and the last use drops the count");
ok(!play.includes("readied") && !play.includes("0 uses"), "Pockets no longer says readied or 0 uses");

function seat(seed, id, past, traits, name) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  g = eng.draftStep(g, "temper");
  for (const t of traits) g = eng.draftTrait(g, t);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
const uses = (g, id) => g.players[0].items.find((i) => i.id === id)?.uses;
const count = (g, id) => g.players[0].items.filter((i) => i.id === id).length;

let med = seat(3, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
const salts = med.players[0].items.findIndex((it) => it.id === "salts");
const readyMark = med.log.length;
med = eng.useItem(med, salts);
ok(uses(med, "salts") === 1 && med.players[0].flags.includes("salts") && said(med, readyMark).endsWith("Smelling Salts are ready."), "the first Use logs that the Salts are ready");
const againMark = med.log.length;
const again = eng.useItem(med, med.players[0].items.findIndex((it) => it.id === "salts"));
ok(uses(again, "salts") === 1 && said(again, againMark) === "Your Smelling Salts are already in hand. No use spent.", "a second Use spends nothing and says so");

let last = seat(4, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
last = eng.useItem(last, last.players[0].items.findIndex((it) => it.id === "salts"));
last.players[0].flags = last.players[0].flags.filter((f) => f !== "salts");
last = eng.useItem(last, last.players[0].items.findIndex((it) => it.id === "salts"));
ok(!last.players[0].items.some((it) => it.id === "salts") && last.players[0].flags.includes("salts") && !JSON.stringify(last.players[0].items).includes("0 uses"), "the last use leaves them ready with the bottle gone");

const keeperPast = people.pastEffect(people.BACKSTORIES.find((b) => b.id === "gamekeeper"));
ok(keeperPast.includes("Starts with: Bull's-Eye Lantern") && !keeperPast.includes("Starts with: Lantern."), "Gamekeeper's Child names the Bull's-Eye Lantern");

let night = seat(5, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill");
night = eng.debugVitals(night, { hours: 2 });
night = eng.debugDrawEncounter(night, "tc1");
const dark = eng.previewRoll(night, "A", false);
let day = eng.debugVitals(seat(5, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill"), { hours: 8 });
day = eng.debugDrawEncounter(day, "tc1");
const light = eng.previewRoll(day, "A", false);
ok(dark.forYou.includes("Bull's-Eye Lantern +1") && !dark.forYou.includes("Lantern +1"), "after dark, For you lists Bull's-Eye Lantern +1");
ok(light.tested && !light.forYou.some((l) => l.includes("Lantern")), "daylight has no Lantern line");

const inspector = seat(31, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(uses(inspector, "pass") === 3, "the Inspector still starts with 3 Pass uses");
const cabMark = inspector.log.length;
const cab = eng.confirmTravel(inspector, "L-TC1", true, true);
ok(uses(cab, "pass") === 2 && said(cab, cabMark).includes("Hansom Pass: the cab is free (2 left)."), "a covered cab spends one use and keeps the log line");

const darling = seat(9, "darling", "gamekeeper", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
ok(count(darling, "lantern") === 1, "Gamekeeper's Child still grants one lantern");
const reporter = seat(12, "reporter", "peer", ["steady", "marked"], "Margaret Quill");
ok(count(reporter, "lantern") === 1 && count(reporter, "letter") === 1, "the Reporter still starts with one lantern, plus her Past's Letter");

const saved = JSON.parse(JSON.stringify(med));
saved.displayVersion = "1.353";
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.353" && uses(loaded, "salts") === 1 && loaded.players[0].flags.includes("salts"), "a v1.353 save loads unchanged");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.354 check passed");
await server.close();
