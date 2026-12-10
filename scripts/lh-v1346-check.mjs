import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const app = await server.ssrLoadModule("/src/components/lh/GameApp.tsx");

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
const ALT = "A middle-aged Victorian scholar in spectacles, ink blots on her lace bodice, holding a plain dark folio at her chest with a wisp of smoke rising from it.";
const MARGINALIA = "Marginalia: +1 Arcane Evidence.";
const LETTER = "The sealed letter: +1 Arcane Evidence.";

ok(existsSync("public/portraits/scholar.jpg"), "the Scholar portrait is the attached picture");
ok(people.PORTRAIT.scholar === "/portraits/scholar.jpg" && people.PORTRAIT_ALT.scholar === ALT, "her portrait and alt text are registered");
ok(people.PORTRAIT.smuggler === "/portraits/smuggler.jpg" && people.PORTRAIT.apothecary === "/portraits/apothecary.jpg" && people.PORTRAIT_ALT.smuggler.startsWith("A weathered Thames smuggler"), "the Smuggler and Apothecary portraits are unchanged");
ok(!people.isCabinet("scholar") && people.isCabinet("smuggler") && people.isCabinet("apothecary"), "she stays off the new creation engine");
ok(src.includes("pictured && d.professionId") && src.includes("cabinet && d.professionId ? <MourningCard"), "Past, Traits and review show any portrait; the Calling list keeps its own card");
ok(!src.includes(ALT) && play.includes("{PORTRAIT_ALT[p.professionId]}</figcaption>"), "creation screens do not caption it; the in-play card does");
ok(people.PROF_BY_ID.scholar.blurb === "Ink, Latin, and a plain dark folio with a wisp of smoke rising from it.", "her blurb is the folio line");
ok(src.includes("Starts with: 1 Arcane Evidence"), "the Calling card and the review sheet name the kit");

ok(src.includes('const VER = "1.346"'), "edition is 1.346");
ok(root.includes('const APP_NAME = "London Horror v1.346"'), "tab is 1.346");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.346"') && root.includes('g.displayVersion==="1."+"345"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.346 through 1.326");
ok(src.includes('v === "1." + "345"') && src.includes('v === "1." + "344"'), "loader keeps 1.345 and 1.344");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Starts with: 1 Arcane Evidence") && !book.includes(MARGINALIA), "the booklet was not given the kit or Marginalia");

const scholar = people.PROF_BY_ID.scholar;
ok(scholar.purse === 5 && scholar.income === 2 && eng.professionXp(scholar) === 4 && scholar.start === "L-TC4", "purse 5s, Income 2, Start XP 4, British Museum");
ok(scholar.stats.STR === 4 && scholar.stats.CHA === 4 && scholar.stats.LOR === 8 && scholar.stats.PER === 5 && scholar.stats.INT === 7 && scholar.stats.WIL === 6, "her stats are unchanged");
ok(scholar.passives.map((p) => p.name).join(",") === "Marginalia,Dust of Empires" && scholar.rite.name === "Ash Circle" && scholar.strength.text === "The first full Occult success each day yields 1 Arcane evidence.", "Dust of Empires, Ash Circle and the strength text stay");
ok(people.TRAITS.every((t) => t.calling !== "scholar"), "she still uses the shared traits");

function born(seed, id, past, traits, name) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  g = eng.draftStep(g, "temper");
  for (const t of traits) g = eng.draftTrait(g, t);
  return g;
}
function seat(seed, id, past, traits, name) {
  let g = born(seed, id, past, traits, name);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function card(title) {
  return cards.ENCOUNTERS.find((c) => c.title === title);
}
function played(g, title, approach, tier) {
  const before = g.players[0].evidence.A;
  const mark = g.log.length;
  g = eng.debugDrawEncounter(g, card(title).id);
  eng.debugNextRoll(tier);
  g = eng.cast(g, approach, false);
  g = eng.accept(g);
  g = eng.carryOn(g);
  return { g, rose: g.players[0].evidence.A - before, said: g.log.slice(0, g.log.length - mark).map((e) => e.text).join(" | ") };
}
function ley(g, tier) {
  const before = g.players[0].evidence.A;
  const mark = g.log.length;
  g = eng.debugMove(g, "L-TC3");
  g = eng.doAction(g, "site");
  eng.debugNextRoll(tier);
  g = eng.cast(g, "A", false);
  g = eng.accept(g);
  g = eng.carryOn(g);
  return { g, rose: g.players[0].evidence.A - before, said: g.log.slice(0, g.log.length - mark).map((e) => e.text).join(" | ") };
}

for (const past of ["disgraced", "missionary"]) {
  const made = seat(20 + past.length, "scholar", past, ["steady", "marked"], "Dr. Adelina Crowe");
  ok(made.players[0].evidence.A === 1 && made.players[0].site === "L-TC4", `${past} starts with 1 Arcane Evidence at the Museum`);
}
const hedged = seat(3, "scholar", "missionary", ["steady", "marked"], "Dr. Adelina Crowe");
ok(hedged.players[0].shillings === 7, `she still starts from purse 5s (${hedged.players[0].shillings})`);

let study = seat(4, "scholar", "disgraced", ["steady", "marked"], "Dr. Adelina Crowe");
let miss = played(study, "A Colour Not in the Catalogue", "A", "complicated");
ok(miss.rose === 0 && !miss.said.includes(MARGINALIA), "a complicated Ancient Languages test adds no Arcane");
study = miss.g;
miss = played(study, "A Colour Not in the Catalogue", "A", "failure");
ok(miss.rose === 0 && !miss.said.includes(MARGINALIA), "a failed Ancient Languages test adds no Arcane");
study = miss.g;
const read = played(study, "A Colour Not in the Catalogue", "A", "full");
ok(read.rose === 1 && read.said.includes(MARGINALIA), `a full Ancient Languages test is Arcane +1 (${read.rose})`);
study = read.g;

const hum = ley(study, "full");
ok(hum.rose === 2 && hum.said.includes(LETTER) && hum.g.players[0].flags.includes("occult-a"), `The Ley Hum is Arcane +2, printed plus the strength (${hum.rose})`);
study = hum.g;
const bells = played(study, "A Service No One Scheduled", "A", "full");
ok(bells.rose === 1 && !bells.said.includes(LETTER), `the second Occult success that day adds no extra Arcane (${bells.rose})`);
study = bells.g;

eng.debugNightFace(15);
study = eng.debugTriggerNight(study);
for (let i = 0; i < 8 && study.phase !== "dawn"; i++) {
  if (study.modal?.kind === "fork" && study.modal.title === "Night") {
    eng.debugNightFace(15);
    study = eng.fork(study, "watch-sleep");
    continue;
  }
  if (study.modal?.kind === "night") {
    study = eng.readAndRise(study);
    continue;
  }
  break;
}
if (study.modal?.kind === "dawn") study = eng.dismissDawn(study);
ok(study.phase === "day" && study.day === 2 && !study.players[0].flags.includes("occult-a"), `dawn clears the strength (${study.phase} day ${study.day})`);
const again = ley(study, "full");
ok(again.rose === 2 && again.said.includes(LETTER), "the next day the strength fires again");

let chem = seat(8, "apothecary", "ap-porter", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
const chemRead = played(chem, "A Colour Not in the Catalogue", "A", "full");
ok(chemRead.rose === 0 && !chemRead.said.includes("Arcane Evidence"), "an Apothecary's Ancient Languages success adds no Arcane");
const chemHum = ley(chemRead.g, "full");
ok(chemHum.rose === 1 && !chemHum.said.includes(LETTER), `an Apothecary's Ley Hum is only the printed Arcane (${chemHum.rose})`);

const quill = seat(9, "antiquarian", "missionary", ["steady", "marked"], "Mr. Horace Quill");
const free = played(quill, "A Colour Not in the Catalogue", "A", "full");
ok(free.rose === 1 && free.said.includes("The Free Clue: +1 Arcane Evidence."), "the Antiquarian's Free Clue yields the Arcane");
const lloyd = seat(10, "novelist", "widowed", ["steady", "marked"], "Mrs. Catherine Lloyd");
const line = played(lloyd, "A Colour Not in the Catalogue", "A", "full");
ok(line.rose === 2 && line.said.includes("A Line in the Margin: +1 Arcane Evidence."), "the Novelist's Line in the Margin yields the Arcane");

const old = seat(11, "scholar", "disgraced", ["steady", "marked"], "Dr. Adelina Crowe");
old.players[0].evidence.A = 0;
old.players[0].xp = 0;
old.displayVersion = "1.345";
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.players[0].evidence.A === 0 && loaded.players[0].xp === 0 && loaded.version === 1, "a v1.345 Scholar save gains no Evidence");

const vial = seat(12, "apothecary", "ap-hedge", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
ok(vial.players[0].items.some((i) => i.id === "laudanum") && vial.players[0].reagents === 2, "the Apothecary still starts with the vial and 2 reagents");
const boat = seat(13, "smuggler", "sg-wherry", ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
ok(boat.players[0].items.some((i) => i.id === "brandy") && !boat.players[0].items.some((i) => i.id === "compass"), "the Smuggler still starts with the brandy");
const keel = seat(14, "captain", "cp-mate", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
ok(keel.players[0].items.filter((i) => i.id === "compass").length === 1 && keel.players[0].items.some((i) => i.id === "cane"), "the Captain still starts with the compass");

ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.346", "new games show 1.346 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.346 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.346 check passed");
