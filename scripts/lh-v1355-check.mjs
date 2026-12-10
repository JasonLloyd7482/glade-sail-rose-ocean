import { existsSync, readFileSync } from "node:fs";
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
const ALT = "A plump, fussy white-haired Victorian antiquarian with side-whiskers and pince-nez, in a brocade dressing gown, with a loupe on a cord and a small weeping mask at his chest.";
const BLURB = "A loupe on a cord, and a small weeping mask at his chest.";

ok(src.includes('const VER = "1.355"'), "edition is 1.355");
ok(root.includes('const APP_NAME = "London Horror v1.355"'), "tab is 1.355");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.355"') && root.includes('g.displayVersion==="1."+"354"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.355 through 1.326");
ok(src.includes('v === "1." + "354"') && src.includes('v === "1." + "326"'), "loader keeps 1.354 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(BLURB) && !book.includes(ALT), "the booklet was not given Antiquarian text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.355", "new games show 1.355 and still save as version 1");

const prof = people.PROF_BY_ID.antiquarian;
ok(prof.sample === "Mr. Horace Quill" && prof.blurb === BLURB, "the name stays and the blurb matches the portrait");
ok(prof.purse === 6 && prof.income === 3 && prof.start === "L-TC4" && eng.professionXp(prof) === 4, "purse, income, start and start XP stay");
ok(people.PORTRAIT.antiquarian === "/portraits/antiquarian.jpg" && people.PORTRAIT_ALT.antiquarian === ALT, "the portrait and its alt text are the Antiquarian's");
ok(existsSync("public/portraits/antiquarian.jpg") && readFileSync("public/portraits/antiquarian.jpg").length > 10000, "the attached picture is saved, not a placeholder");
ok(!people.PORTRAIT.siren && !people.PORTRAIT.aristocrat, "the Siren and the Aristocrat still have no portrait");
for (const id of ["scholar", "medium", "vicar", "reporter", "barrister", "smuggler", "apothecary"]) {
  ok(people.PORTRAIT[id] === `/portraits/${id}.jpg`, `${id} portrait is unchanged`);
}
ok(play.includes("PORTRAIT_ALT[p.professionId]") && play.includes('uses >= 99 ? "no limit"'), "the expanded card captions the alt text, and a lantern row says no limit");
ok(src.includes('p.id === "reporter" || p.id === "antiquarian" ? <p>Starts with: Bull\'s-Eye Lantern</p>') && src.includes('(prof.id === "reporter" || prof.id === "antiquarian")'), "the Calling card and the review sheet name the lantern");
ok(readFileSync("src/game/people.ts", "utf8").includes('bits.push("Starts with: Bull\'s-Eye Lantern")'), "Gamekeeper's Child keeps its own lantern line");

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
const count = (g, id) => g.players[0].items.filter((i) => i.id === id).length;
const ids = (g) => g.players[0].items.map((i) => i.id).sort().join(",");

const peer = seat(6, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill");
const p = peer.players[0];
ok(peer.screen === "play" && ids(peer) === "lantern,letter" && count(peer, "lantern") === 1, "Second Son of a Peer starts with one lantern and one Letter");
ok(p.stats.STR === 4 && p.stats.CHA === 4 && p.stats.LOR === 8 && p.stats.PER === 5 && p.stats.INT === 7 && p.stats.WIL === 5, "Second Son stats stay");
ok(p.site === "L-TC4" && p.xp === 4 && p.shillings === prof.purse + prof.income, "he still starts at the Museum, with his start XP, after the dawn income");

const mission = seat(7, "antiquarian", "missionary", ["steady", "marked"], "Mr. Horace Quill");
ok(mission.screen === "play" && ids(mission) === "holy,lantern" && count(mission, "lantern") === 1, "Former Missionary starts with one lantern and one Holy Water");
ok(mission.players[0].stats.CHA === 3 && mission.players[0].stats.WIL === 6, "Former Missionary stats stay");

let night = eng.debugVitals(peer, { hours: 2 });
night = eng.debugDrawEncounter(night, "tc1");
const dark = eng.previewRoll(night, "A", false);
let day = eng.debugVitals(seat(8, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill"), { hours: 8 });
day = eng.debugDrawEncounter(day, "tc1");
const light = eng.previewRoll(day, "A", false);
ok(dark.forYou.includes("Bull's-Eye Lantern +1"), "after dark, For you lists Bull's-Eye Lantern +1");
ok(light.tested && !light.forYou.some((l) => l.includes("Lantern")), "the same test in daylight does not");

let clue = eng.debugVitals(seat(9, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill"), { hours: 8 });
eng.debugNextRoll("full");
clue = eng.debugDrawEncounter(clue, "eu2");
clue = eng.cast(clue, "A", false);
const clueMark = clue.log.length;
clue = eng.accept(clue);
ok(said(clue, clueMark).includes("The Free Clue: +1 Arcane Evidence."), "The Free Clue still yields Arcane on a full Ancient Languages success");

const reporter = seat(10, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill");
ok(count(reporter, "lantern") === 1, "the Reporter still starts with one lantern");
const darling = seat(11, "darling", "gamekeeper", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
ok(count(darling, "lantern") === 1, "the Darling still starts with one lantern");
const barrister = seat(12, "barrister", "peer", ["steady", "marked"], "Mr. Crispin Holt");
ok(count(barrister, "letter") === 1 && !barrister.players[0].items.some((i) => i.id === "lantern"), "the Barrister still has one Letter and no lantern");

const saved = JSON.parse(JSON.stringify(peer));
saved.displayVersion = "1.354";
saved.players[0].items = saved.players[0].items.filter((i) => i.id !== "lantern");
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.354" && loaded.players[0].xp === p.xp && !loaded.players[0].items.some((i) => i.id === "lantern"), "a v1.354 Antiquarian save loads with no new lantern");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.355 check passed");
await server.close();
