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
const UNDOSED = "Undosed −1 (The sealed letter)";
const BRANDY = "Ship's Brandy −1";

ok(src.includes('const VER = "1.345"'), "edition is 1.345");
ok(root.includes('const APP_NAME = "London Horror v1.345"'), "tab is 1.345");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.345"') && root.includes('g.displayVersion==="1."+"344"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.345 through 1.326");
ok(src.includes('v === "1." + "344"') && src.includes('v === "1." + "343"'), "loader keeps 1.344 and 1.343");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Starts with: Ship's Brandy") && !book.includes("Starts with: 2 Reagents") && !book.includes("Starts with: Laudanum Vial"), "the booklet was not given the kits");
ok(src.includes("Starts with: Laudanum Vial") && src.includes("Starts with: 2 Reagents") && src.includes("Starts with: Pocket Compass") && src.includes("Starts with: Ship's Brandy"), "the Calling cards and the review sheet name the kits");

const vial = world.ITEMS.find((i) => i.id === "laudanum");
const brandy = world.ITEMS.find((i) => i.id === "brandy");
const compass = world.ITEMS.find((i) => i.id === "compass");
ok(vial?.name === "Laudanum Vial" && vial.uses === 3 && vial.text === "+2 Willpower on your next test, then −1 Sanity." && vial.cost === 2, "the vial is unchanged");
ok(brandy?.name === "Ship's Brandy" && brandy.uses === 1 && brandy.cost === 1 && brandy.text === "Recover 2 Sanity. Your next test is at −1.", "the brandy is unchanged");
ok(compass?.name === "Pocket Compass" && compass.text === "+2 on expedition hazards.", "the compass is unchanged");

const chem = people.PROF_BY_ID.apothecary;
const boat = people.PROF_BY_ID.smuggler;
const keel = people.PROF_BY_ID.captain;
ok(chem.purse === 8 && chem.income === 3 && eng.professionXp(chem) === 2, "the Apothecary's purse, income and start XP stay");
ok(boat.purse === 6 && eng.professionXp(boat) === 2, "the Smuggler's purse and start XP stay");
ok(keel.purse === 4 && eng.professionXp(keel) === 2, "the Captain's purse and start XP stay");
ok(people.TRAITS.filter((t) => t.calling === "apothecary").length === 10, "the Apothecary still has 10 traits");
ok(people.TRAITS.filter((t) => t.calling === "smuggler").length === 10, "the Smuggler still has 10 traits");
ok(people.TRAITS.filter((t) => t.calling === "captain").length === 10, "the Captain still has 10 traits");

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
function of(g, id) {
  return g.players[0].items.filter((i) => i.id === id);
}
function use(g, id) {
  return eng.useItem(g, g.players[0].items.findIndex((i) => i.id === id));
}
function roll(g, title, approach, tier) {
  const card = cards.ENCOUNTERS.find((c) => c.title === title);
  g = eng.debugDrawEncounter(g, card.id);
  eng.debugNextRoll(tier ?? null);
  g = eng.cast(g, approach, false);
  return g;
}
function said(g) {
  return `${g.modal?.view?.formula ?? ""} ${g.log.map((e) => e.text).join(" | ")}`;
}

for (const past of ["ap-porter", "ap-hedge", "missionary", "ur-foundling"]) {
  const made = seat(40 + past.length, "apothecary", past, ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
  const salts = past === "ur-foundling";
  ok(of(made, "laudanum").length === 1 && of(made, "laudanum")[0].uses === 3 && made.players[0].reagents === 2, `${past} starts with one vial and 2 reagents`);
  ok(!salts || of(made, "salts").length === 1, "the Stage-Door Foundling also has Smelling Salts");
}
const hedged = seat(3, "apothecary", "ap-hedge", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
ok(hedged.players[0].shillings === 11, `the Apothecary still starts from purse 8s (${hedged.players[0].shillings})`);

let dosed = seat(4, "apothecary", "ap-hedge", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
dosed = roll(dosed, "A Ticket You Did Not Buy", "B", "full");
ok(said(dosed).includes(UNDOSED), "a Willpower test before a dose shows Undosed");
dosed = use(dosed, "laudanum");
ok(dosed.players[0].flags.includes("dosed-today") && dosed.players[0].used.dose && of(dosed, "laudanum")[0].uses === 2, "the vial counts as the day's dose");
dosed = roll(dosed, "A Ticket You Did Not Buy", "B", "full");
ok(!said(dosed).includes(UNDOSED) && said(dosed).includes("The dose +2"), "later Willpower tests that day show the dose and no Undosed");

for (const past of ["sg-wherry", "sg-tally", "missionary", "ur-scholar"]) {
  const made = seat(50 + past.length, "smuggler", past, ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
  ok(of(made, "brandy").length === 1 && of(made, "brandy")[0].uses === 1 && of(made, "compass").length === 0, `${past} starts with one Ship's Brandy and no compass`);
}
const wherry = seat(5, "smuggler", "sg-wherry", ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
ok(wherry.players[0].shillings === 9, `the Smuggler still starts from purse 6s (${wherry.players[0].shillings})`);

let sip = seat(6, "smuggler", "sg-wherry", ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
sip = eng.debugVitals(sip, { sanity: sip.players[0].maxSanity - 4 });
const beforeSip = sip.players[0].sanity;
sip = use(sip, "brandy");
ok(sip.players[0].sanity === beforeSip + 2 && of(sip, "brandy").length === 0 && sip.log.some((e) => e.text.includes("+2 Sanity") && e.text.includes("Your next test is at −1.")), `brandy restores 2 Sanity (${sip.players[0].sanity})`);
sip = eng.debugGiveItem(sip, "brandy");
sip = roll(sip, "A Ticket You Did Not Buy", "A", "complicated");
ok(said(sip).includes(BRANDY) && !said(sip).includes("disadvantage") && (sip.modal.view.dice?.length ?? 0) === 1, "the next test shows −1 and no disadvantage");
ok(!sip.players[0].flags.includes("brandy-1"), "the brandy flag clears when the test resolves");
sip = roll(sip, "A Ticket You Did Not Buy", "A", "complicated");
ok(!said(sip).includes(BRANDY), "the test after that has no −1");

let full = seat(7, "smuggler", "sg-tally", ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
full = eng.debugVitals(full, { sanity: full.players[0].maxSanity });
full = use(full, "brandy");
ok(full.players[0].sanity === full.players[0].maxSanity && full.log.some((e) => e.text.includes("Sanity is already full.") && e.text.includes("Your next test is at −1.")), "brandy at full Sanity still arms the −1");
full = roll(full, "A Ticket You Did Not Buy", "A", "full");
ok(said(full).includes(BRANDY), "the next test after a full-Sanity brandy is still at −1");

let both = seat(8, "apothecary", "ap-porter", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
both = eng.debugGiveItem(both, "brandy");
both = use(both, "laudanum");
both = use(both, "brandy");
both = roll(both, "A Ticket You Did Not Buy", "B", "full");
ok(said(both).includes("The dose +2") && said(both).includes(BRANDY) && !said(both).includes("disadvantage"), "the vial's +2 and the brandy's −1 apply on the same test");

for (const past of ["cp-prize", "cp-mate", "widowed", "peer"]) {
  const made = seat(60 + past.length, "captain", past, ["cp-gun", "cp-legs"], "Captain Josiah Keel");
  ok(of(made, "compass").length === 1 && (past !== "cp-mate" || of(made, "cane").length === 1), `${past} starts with one Pocket Compass${past === "cp-mate" ? " and the Sword-Cane" : ""}`);
}
const widowed = seat(9, "captain", "widowed", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
ok(widowed.players[0].shillings === 7 && of(widowed, "brandy").length === 0, `the Captain still starts from purse 4s (${widowed.players[0].shillings})`);

const chain = seat(10, "inspector", "chainman", ["in-face", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(of(chain, "compass").length === 1 && of(chain, "pass").length === 1 && of(chain, "brandy").length === 0, "the Chainman Inspector still has one compass and the pass");
const strong = seat(11, "strongman", "chainman", ["sm-river", "sm-debt"], "Bartholomew Rook");
ok(of(strong, "compass").length === 1 && of(strong, "brandy").length === 0, "the Chainman Strongman still has one compass");
const doc = seat(12, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
ok(of(doc, "kit").length === 1 && of(doc, "laudanum").length === 0, "the Surgeon still starts with one kit");
const miss = seat(13, "darling", "dl-aunt", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
ok(of(miss, "letter").length === 1 && of(miss, "brandy").length === 0, "the Darling still starts with one letter");
const quarter = seat(14, "officer", "of-quarter", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
ok(of(quarter, "kit").length === 1 && of(quarter, "compass").length === 0, "the Quartermaster still starts with one kit");

function stripped(g, version) {
  g.displayVersion = version;
  g.version = 1;
  g.players[0].xp = 0;
  return eng.repairLoaded(JSON.parse(JSON.stringify(g)));
}
const oldChem = seat(15, "apothecary", "ap-hedge", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
oldChem.players[0].items = oldChem.players[0].items.filter((i) => i.id !== "laudanum");
oldChem.players[0].reagents = 0;
const loadedChem = stripped(oldChem, "1.344");
ok(loadedChem.players[0].items.every((i) => i.id !== "laudanum") && loadedChem.players[0].reagents === 0 && loadedChem.players[0].xp === 0, "a v1.344 Apothecary save gains no vial and no reagents");
const oldBoat = seat(16, "smuggler", "sg-wherry", ["sg-face", "sg-customs"], "Mrs. Nell Tarrant");
oldBoat.players[0].items = oldBoat.players[0].items.filter((i) => i.id !== "brandy");
const loadedBoat = stripped(oldBoat, "1.344");
ok(loadedBoat.players[0].items.every((i) => i.id !== "brandy") && loadedBoat.players[0].xp === 0, "a v1.344 Smuggler save gains no brandy");
const oldKeel = seat(17, "captain", "widowed", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
oldKeel.players[0].items = oldKeel.players[0].items.filter((i) => i.id !== "compass");
const loadedKeel = stripped(oldKeel, "1.344");
ok(loadedKeel.players[0].items.every((i) => i.id !== "compass"), "a v1.344 Captain save gains no compass");

let pending = seat(18, "officer", "of-topo", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
pending.players[0].flags.push("disadvantage");
pending.displayVersion = "1.344";
pending.version = 1;
const kept = eng.repairLoaded(JSON.parse(JSON.stringify(pending)));
ok(kept.players[0].flags.includes("disadvantage") && !kept.players[0].flags.includes("brandy-1"), "a pending disadvantage flag loads unchanged");
let disadvantaged = roll(kept, "A Ticket You Did Not Buy", "A");
ok(said(disadvantaged).includes("disadvantage") && !said(disadvantaged).includes(BRANDY) && disadvantaged.modal.view.dice.length === 2 && !disadvantaged.players[0].flags.includes("disadvantage"), "that next test is disadvantaged once, with no −1");
disadvantaged = roll(disadvantaged, "A Ticket You Did Not Buy", "A");
ok(!said(disadvantaged).includes("disadvantage") && disadvantaged.modal.view.dice.length === 1, "the test after the disadvantage is a single die");

ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.345", "new games show 1.345 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.345 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.345 check passed");
