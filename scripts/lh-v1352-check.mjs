import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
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
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const ALT = "A sharp young Victorian Fleet Street reporter in a dark boater hat and tweed jacket, ink on her collar, a pencil behind her ear and a plain notebook at her chest.";
const BLURB = "A pencil behind the ear, ink on her collar, and a plain closed notebook at her chest.";

ok(src.includes('const VER = "1.352"'), "edition is 1.352");
ok(root.includes('const APP_NAME = "London Horror v1.352"'), "tab is 1.352");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.352"') && root.includes('g.displayVersion==="1."+"351"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.352 through 1.326");
ok(src.includes('v === "1." + "351"') && src.includes('v === "1." + "326"'), "loader keeps 1.351 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(BLURB) && !book.includes("Bull's-Eye Lantern") && !book.includes(ALT), "the booklet was not given Reporter text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.352", "new games show 1.352 and still save as version 1");

const prof = people.PROF_BY_ID.reporter;
ok(prof.blurb === BLURB && prof.sample === "Margaret Quill", "the Calling card uses the new blurb and the same name");
ok(prof.purse === 5 && prof.income === 3 && prof.start === "L-SB1" && eng.professionXp(prof) === 2, "purse, income, start and start XP stay");
ok(people.PORTRAIT.reporter === "/portraits/reporter.jpg" && people.PORTRAIT_ALT.reporter === ALT, "the portrait and its alt text are the Reporter's");
ok(existsSync("public/portraits/reporter.jpg") && readFileSync("public/portraits/reporter.jpg").length > 10000, "the attached picture is saved, not a placeholder");
ok(!people.PORTRAIT.antiquarian && !people.PORTRAIT_ALT.antiquarian, "the Antiquarian still has no portrait");
for (const id of ["scholar", "medium", "vicar", "smuggler", "apothecary", "surgeon", "inspector", "darling", "captain"]) {
  ok(people.PORTRAIT[id] === `/portraits/${id}.jpg`, `${id} portrait is unchanged`);
}
ok(play.includes("PORTRAIT_ALT[p.professionId]"), "the expanded card captions the alt text");
ok(src.includes('p.id === "reporter" ? <p>Starts with: Bull\'s-Eye Lantern</p>') && src.includes('Starts with: Bull\'s-Eye Lantern.'), "the Calling card and the review sheet name the lantern");
ok(readFileSync("src/game/people.ts", "utf8").includes('bits.push("Starts with: Lantern")'), "Gamekeeper's Child still says Lantern");

const lantern = world.ITEMS.find((i) => i.id === "lantern");
ok(lantern?.name === "Bull's-Eye Lantern" && lantern?.text === "+1 Investigation after dark." && lantern?.cost === 2 && lantern?.uses === 99, "the lantern item is unchanged");
ok(!world.ITEMS.some((i) => /daguerreotype|camera/i.test(`${i.id} ${i.name}`)), "there is no Daguerreotype Camera to grant");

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

const disgrace = seat(4, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill");
const d = disgrace.players[0];
ok(disgrace.screen === "play" && ids(disgrace) === "lantern,laudanum" && count(disgrace, "lantern") === 1, "Disgraced starts with one lantern and one Laudanum Vial");
ok(d.stats.STR === 4 && d.stats.CHA === 7 && d.stats.LOR === 7 && d.stats.PER === 6 && d.stats.INT === 6 && d.stats.WIL === 3, "Disgraced stats stay");
ok(d.site === "L-SB1", "she still starts at London Bridge Terminus");
ok(d.xp === 2 && d.shillings === prof.purse + prof.income, `start XP stays 2 and the first dawn pays her income (purse ${d.shillings}, xp ${d.xp})`);

const peer = seat(5, "reporter", "peer", ["steady", "marked"], "Margaret Quill");
ok(peer.screen === "play" && ids(peer) === "lantern,letter" && count(peer, "lantern") === 1, "Second Son of a Peer starts with one lantern and one Letter");

function roll(g, hours) {
  const set = eng.debugVitals(g, { hours });
  const open = eng.debugDrawEncounter(set, "tc1");
  return eng.previewRoll(open, "A", false);
}
const night = roll(disgrace, 2);
const day = roll(disgrace, 8);
ok(night.tested && night.forYou.includes("Lantern +1"), "after dark, For you lists Lantern +1");
ok(day.tested && !day.forYou.includes("Lantern +1"), "the same test in daylight does not");

const keeper = seat(6, "darling", "gamekeeper", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
const keeperPast = people.pastEffect(people.BACKSTORIES.find((b) => b.id === "gamekeeper"));
ok(keeper.screen === "play" && count(keeper, "lantern") === 1 && keeperPast.includes("Starts with: Lantern") && !keeperPast.includes("Bull's-Eye"), "Gamekeeper's Child still grants one Lantern, on its own line");

const saved = JSON.parse(JSON.stringify(disgrace));
saved.displayVersion = "1.351";
saved.players[0].items = saved.players[0].items.filter((i) => i.id !== "lantern");
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.351" && loaded.players[0].xp === d.xp && !loaded.players[0].items.some((i) => i.id === "lantern"), "a v1.351 Reporter save loads with no new lantern");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.352 check passed");
await server.close();
