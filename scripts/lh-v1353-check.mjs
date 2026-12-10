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
const said = (g, mark) => g.log.slice(0, g.log.length - mark).map((e) => e.text).join(" | ");

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const ALT = "A severe Victorian barrister in a curled horsehair wig and black gown, with the smoky shadow of a toothed gavel behind him.";
const BLURB = "Horsehair, a gown, and a gavel's shadow that has too many teeth.";

ok(src.includes('const VER = "1.353"'), "edition is 1.353");
ok(root.includes('const APP_NAME = "London Horror v1.353"'), "tab is 1.353");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.353"') && root.includes('g.displayVersion==="1."+"352"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.353 through 1.326");
ok(src.includes('v === "1." + "352"') && src.includes('v === "1." + "326"'), "loader keeps 1.352 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(ALT) && !book.includes("Shadowed Barrister"), "the booklet was not given Barrister text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.353", "new games show 1.353 and still save as version 1");

const prof = people.PROF_BY_ID.barrister;
ok(prof.sample === "Mr. Crispin Holt" && prof.blurb === BLURB, "name and blurb stay");
ok(prof.purse === 8 && prof.income === 3 && prof.start === "L-TC1" && eng.professionXp(prof) === 4, "purse, income, start and start XP stay");
ok(people.PORTRAIT.barrister === "/portraits/barrister.jpg" && people.PORTRAIT_ALT.barrister === ALT, "the portrait and its alt text are the Barrister's");
ok(existsSync("public/portraits/barrister.jpg") && readFileSync("public/portraits/barrister.jpg").length > 10000, "the attached picture is saved, not a placeholder");
ok(!people.PORTRAIT.antiquarian, "the Antiquarian still has no portrait");
ok(people.PORTRAIT.reporter === "/portraits/reporter.jpg" && people.PROF_BY_ID.reporter.blurb.includes("plain closed notebook"), "the Reporter portrait and blurb stay");
for (const id of ["scholar", "medium", "vicar", "smuggler", "apothecary"]) {
  ok(people.PORTRAIT[id] === `/portraits/${id}.jpg`, `${id} portrait is unchanged`);
}
ok(play.includes("PORTRAIT_ALT[p.professionId]") && play.includes("Present your Letter of Introduction: make it a full success"), "the expanded card captions the alt text, and the result offers the Letter");
ok(src.includes('p.id === "darling" || p.id === "barrister" ? <p>Starts with: Letter of Introduction</p>') && src.includes('(prof.id === "darling" || prof.id === "barrister")'), "the Calling card and the review sheet name the Letter once");

const letter = world.ITEMS.find((i) => i.id === "letter");
ok(letter?.name === "Letter of Introduction" && letter?.text === "Turn a Society complicated success into a full success." && letter?.cost === 3 && letter?.uses === 1, "the Letter item is unchanged");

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
const stand = (g) => g.standing.mayfair?.[g.players[0].id] ?? 0;

const disgrace = seat(7, "barrister", "disgraced", ["steady", "marked"], "Mr. Crispin Holt");
const d = disgrace.players[0];
ok(disgrace.screen === "play" && ids(disgrace) === "laudanum,letter" && count(disgrace, "letter") === 1, "Disgraced starts with one Letter and one Laudanum Vial");
ok(d.stats.STR === 4 && d.stats.CHA === 6 && d.stats.LOR === 8 && d.stats.PER === 5 && d.stats.INT === 7 && d.stats.WIL === 3, "Disgraced stats stay");
ok(d.site === "L-TC1" && d.xp === 4 && d.shillings === prof.purse + prof.income, "he still starts at the Bank, with his start XP, after the dawn income");

const peer = seat(8, "barrister", "peer", ["steady", "marked"], "Mr. Crispin Holt");
ok(peer.screen === "play" && ids(peer) === "letter" && count(peer, "letter") === 1, "Second Son of a Peer still has one Letter");

const darling = seat(9, "darling", "dl-banker", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
ok(darling.screen === "play" && count(darling, "letter") === 1 && darling.players[0].site === "L-MB1", "the Society Darling still starts with one Letter");

let salon = eng.debugMove(disgrace, "L-MB1");
eng.debugNextRoll("complicated");
salon = eng.doAction(salon, "site");
salon = eng.cast(salon, "A", false);
ok(salon.modal?.view?.outcome === "complicated" && count(salon, "letter") === 1, "a complicated chair at the Salon still holds the Letter");
const mark = salon.log.length;
salon = eng.presentLetter(salon);
ok(
  salon.modal?.view?.outcome === "full" && count(salon, "letter") === 0 && stand(salon) === 1 && said(salon, mark).includes("Letter of Introduction: the complicated success becomes a full success."),
  `presenting the Letter makes a full success, spends it, and Salon Standing is 1 (${stand(salon)})`,
);

let counsel = eng.debugMove(seat(11, "barrister", "disgraced", ["steady", "marked"], "Mr. Crispin Holt"), "L-MB1");
eng.debugNextRoll("full");
counsel = eng.debugDrawEncounter(counsel, "mb1");
counsel = eng.cast(counsel, "A", false);
const counselMark = counsel.log.length;
counsel = eng.accept(counsel);
ok(stand(counsel) === 1 && said(counsel, counselMark).includes("Learned Counsel: +1 Standing"), "Learned Counsel still grants 1 Standing on a full Charm success");

const reporter = seat(12, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill");
ok(count(reporter, "lantern") === 1 && reporter.players[0].site === "L-SB1", "the Reporter still starts with one Lantern");

const saved = JSON.parse(JSON.stringify(disgrace));
saved.displayVersion = "1.352";
saved.players[0].items = saved.players[0].items.filter((i) => i.id !== "letter");
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.352" && loaded.players[0].xp === d.xp && !loaded.players[0].items.some((i) => i.id === "letter"), "a v1.352 Barrister save loads with no new Letter");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.353 check passed");
await server.close();
