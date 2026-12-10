import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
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
const LINE = "Do No Harm, Mostly: +1 Health.";
const KIT = "Starts with: Surgeon's Kit";
const KINDNESS = "Sanity (The First Kindness): the first healing of the day";

ok(src.includes('const VER = "1.342"'), "edition is 1.342");
ok(root.includes('const APP_NAME = "London Horror v1.342"'), "tab is 1.342");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.342"') && root.includes('g.displayVersion==="1."+"341"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.342 through 1.326");
ok(src.includes('v === "1." + "341"'), "loader keeps 1.341");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Surgeon's Kit") && !book.includes("Do No Harm, Mostly"), "the booklet was not given the kit or the passive");
ok(src.includes('p.id === "surgeon" ? <p>Starts with: Surgeon\'s Kit</p>') && src.includes('Starts with: Surgeon\'s Kit.'), "the Calling card and the review sheet name the kit");

const kitDef = world.ITEMS.find((i) => i.id === "kit");
ok(kitDef?.name === "Surgeon's Kit" && kitDef.uses === 3 && kitDef.text === "Rest restores 2 extra Health." && kitDef.cost === 3, "the kit's name, text, cost and uses are unchanged");
const surgeon = people.PROF_BY_ID.surgeon;
ok(surgeon.purse === 8 && surgeon.income === 3 && eng.professionXp(surgeon) === 4, "purse, income and start XP stay");
ok(people.TRAITS.filter((t) => t.calling === "surgeon").length === 10, "the Surgeon still has 10 traits");
ok(surgeon.passives.find((p) => p.id === "medicine_heal")?.text === "A full success on Medicine restores 1 Health.", "the passive text is unchanged");

function born(seed, id, past, traits, name = "Typed Wren") {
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
function kits(g) {
  return g.players[0].items.filter((i) => i.id === "kit");
}
function mentions(g, text) {
  return g.log.filter((e) => e.text.includes(text)).length;
}
function play(g, title, approach, tier) {
  const card = cards.ENCOUNTERS.find((c) => c.title === title);
  g = eng.debugDrawEncounter(g, card.id);
  if (tier) eng.debugNextRoll(tier);
  g = eng.cast(g, approach, false);
  g = eng.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = eng.carryOn(g);
  return g;
}

for (const past of ["hs-dresser", "hs-pump", "widowed", "missionary"]) {
  const made = seat(3, "surgeon", past, ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
  const row = kits(made);
  ok(row.length === 1 && row[0].uses === 3, `${past} starts with one Surgeon's Kit, 3 uses (${row.length})`);
  ok(made.players[0].shillings === 11, `${past} still starts from purse 8s, plus the day's income (${made.players[0].shillings})`);
}

let doc = seat(4, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
const beforeFail = doc.players[0].health;
doc = play(doc, "A Scar With No Wound", "A", "failure");
ok(doc.players[0].health === beforeFail - 2, `a failed test costs Health (${beforeFail} → ${doc.players[0].health})`);
const hurt = doc.players[0].health;
const sanity = doc.players[0].sanity;
doc = play(doc, "A Dose with Your Name", "A", "full");
ok(doc.players[0].health === hurt + 1 && mentions(doc, LINE) === 1 && doc.players[0].sanity === sanity && !doc.players[0].used.healTax, `a full Medicine success heals 1 and does not tax Sanity (${doc.players[0].health}, tax ${doc.players[0].used.healTax})`);
const afterFull = doc.players[0].health;
doc = play(doc, "A Dose with Your Name", "A", "complicated");
ok(doc.players[0].health === afterFull && mentions(doc, LINE) === 1, "a complicated Medicine test heals nothing");
doc = play(doc, "A Dose with Your Name", "A", "failure");
ok(doc.players[0].health === afterFull && mentions(doc, LINE) === 1, "a failed Medicine test heals nothing");
doc = eng.debugVitals(doc, { health: doc.players[0].maxHealth });
doc = play(doc, "A Dose with Your Name", "A", "full");
ok(doc.players[0].health === doc.players[0].maxHealth && mentions(doc, LINE) === 1, "full Health prints no line");

doc = eng.debugVitals(doc, { health: doc.players[0].maxHealth - 6, hours: 6 });
const sanityBeforeSite = doc.players[0].sanity;
doc = eng.doAction(doc, "site");
doc = eng.cast(doc, "B", false);
doc = eng.accept(doc);
if (doc.modal?.kind === "roll" && doc.modal.view?.settled) doc = eng.carryOn(doc);
ok(doc.players[0].sanity === sanityBeforeSite - 1 && doc.players[0].used.healTax && mentions(doc, KINDNESS) === 1, `The Surgeon's Price still costs 1 Sanity (${sanityBeforeSite} → ${doc.players[0].sanity})`);
const taxed = doc.players[0].sanity;
const low = doc.players[0].health;
doc = play(doc, "A Dose with Your Name", "A", "full");
ok(doc.players[0].health === low + 1 && doc.players[0].sanity === taxed && mentions(doc, LINE) === 2, "a later Medicine heal still has no Sanity cost and no daily cap");

let chem = seat(9, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "Mr. Cornelius Wren");
chem = eng.debugVitals(chem, { health: chem.players[0].maxHealth - 3 });
const chemHealth = chem.players[0].health;
chem = play(chem, "A Dose with Your Name", "A", "full");
ok(chem.players[0].health === chemHealth && mentions(chem, LINE) === 0 && kits(chem).length === 0, "the Apothecary has no Medicine heal and no kit");

const quarter = seat(10, "officer", "of-quarter", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
ok(kits(quarter).length === 1 && kits(quarter)[0].uses === 3, "the Quartermaster still starts with one kit");
const topo = seat(11, "officer", "of-topo", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
ok(kits(topo).length === 0, "another Officer past gains no kit");

let resting = seat(12, "surgeon", "hs-pump", ["hs-saw", "hs-voice"], "Dr. Elias Thornwood");
resting = eng.debugVitals(resting, { health: 1, hours: 6 });
const bare = JSON.parse(JSON.stringify(resting));
bare.players[0].items = bare.players[0].items.filter((i) => i.id !== "kit");
const without = eng.rest(bare, "health").players[0].health - 1;
resting = eng.rest(resting, "health");
ok(resting.players[0].health - 1 === without + 2 && kits(resting)[0].uses === 2, `Rest includes the kit's +2 and leaves 2 uses (${resting.players[0].health}, uses ${kits(resting)[0]?.uses})`);

const old = seat(13, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Typed Wren");
old.players[0].items = old.players[0].items.filter((i) => i.id !== "kit");
old.displayVersion = "1.341";
old.players[0].xp = 4;
old.players[0].shillings = 8;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].xp === 4 && loaded.players[0].shillings === 8 && loaded.players[0].items.every((i) => i.id !== "kit"), "a v1.341 Surgeon save loads with no new kit");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.342", "new games show 1.342 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");
ok(src.includes("#e7d7bc"), "the portrait frame still waits on parchment");

await server.close();
if (fails) {
  console.error(`v1.342 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.342 check passed");
