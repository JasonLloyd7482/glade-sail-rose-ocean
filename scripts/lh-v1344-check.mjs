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
const ROOM = "The Room Agrees: +1 Standing in Southwark & the Borough.";
const MAYFAIR = "The Room Agrees: +1 Standing in Mayfair & Belgravia.";
const FAVOUR = "Favours: +1s.";

ok(src.includes('const VER = "1.344"'), "edition is 1.344");
ok(root.includes('const APP_NAME = "London Horror v1.344"'), "tab is 1.344");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.344"') && root.includes('g.displayVersion==="1."+"343"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.344 through 1.326");
ok(src.includes('v === "1." + "343"') && src.includes('v === "1." + "342"'), "loader keeps 1.343 and 1.342");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Letter of Introduction") && !book.includes("The Room Agrees") && !book.includes("Favours:"), "the booklet was not given the letter or the passives");
ok(src.includes('p.id === "darling" ? <p>Starts with: Letter of Introduction</p>') && src.includes('Starts with: Letter of Introduction.'), "the Calling card and the review sheet name the letter");

const letterDef = world.ITEMS.find((i) => i.id === "letter");
ok(letterDef?.name === "Letter of Introduction" && letterDef.uses === 1 && letterDef.text === "Turn a Society complicated success into a full success." && letterDef.cost === 3, "the letter's name, text, cost and uses are unchanged");
const darling = people.PROF_BY_ID.darling;
ok(darling.purse === 10 && darling.income === 4 && darling.start === "L-MB1" && eng.professionXp(darling) === 4, "purse, income, start and start XP stay");
ok(people.TRAITS.filter((t) => t.calling === "darling").length === 10, "the Darling still has 10 traits");
ok(darling.passives.find((p) => p.id === "society_standing")?.text === "A full Charm success at a Society site grants 1 Standing.", "The Room Agrees text is unchanged");
ok(darling.passives.find((p) => p.id === "friendly_coin")?.text === "Friendly full successes pay 1 extra shilling.", "Favours text is unchanged");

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
function mentions(g, text) {
  return g.log.filter((e) => e.text.includes(text)).length;
}
function stood(g, area) {
  return g.standing[area]?.[g.players[0].id] ?? 0;
}
function play(g, title, approach, tier) {
  const card = cards.ENCOUNTERS.find((c) => c.title === title);
  g = eng.debugDrawEncounter(g, card?.id ?? title);
  if (tier) eng.debugNextRoll(tier);
  g = eng.cast(g, approach, false);
  g = eng.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = eng.carryOn(g);
  return g;
}
function siteRoll(g, approach, tier) {
  g = eng.debugVitals(g, { hours: 6 });
  g.players[0].used.site = false;
  g.players[0].used.siteIds = [];
  g = eng.doAction(g, "site");
  if (tier) eng.debugNextRoll(tier);
  g = eng.cast(g, approach, false);
  g = eng.accept(g);
  if (g.modal?.kind === "roll" && g.modal.view?.settled) g = eng.carryOn(g);
  return g;
}
function darlingAt(seed, site) {
  let g = seat(seed, "darling", "dl-aunt", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
  if (site) g = eng.debugMove(g, site);
  return g;
}

for (const past of ["dl-banker", "dl-aunt", "dl-mission", "gamekeeper"]) {
  const made = seat(30 + past.length, "darling", past, ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
  ok(of(made, "letter").length === 1 && of(made, "letter")[0].uses === 1, `${past} starts with one Letter of Introduction (${of(made, "letter").length})`);
}
const aunt = seat(3, "darling", "dl-aunt", ["dl-face", "dl-delicate"], "Miss Lavinia Croft");
ok(aunt.players[0].shillings === 14, `purse stays 10s, plus the day's income (${aunt.players[0].shillings})`);

let hall = darlingAt(4, "L-SB2");
const purseBeforeStage = hall.players[0].shillings;
hall = siteRoll(hall, "A", "full");
ok(stood(hall, "southwark") === 1 && mentions(hall, ROOM) === 1 && hall.players[0].shillings === purseBeforeStage + 3, `Limelight full grants 1 Standing and the card's 3s (${stood(hall, "southwark")}, ${hall.players[0].shillings})`);
let mid = darlingAt(5, "L-SB2");
const midPurse = mid.players[0].shillings;
mid = siteRoll(mid, "A", "complicated");
ok(stood(mid, "southwark") === 0 && mentions(mid, ROOM) === 0 && mid.players[0].shillings === midPurse - 1, "a complicated Charm success grants no Standing and still costs the weakness's 1s");
let miss = darlingAt(6, "L-SB2");
miss = siteRoll(miss, "A", "failure");
ok(stood(miss, "southwark") === 0 && mentions(miss, ROOM) === 0, "a failed Charm success grants no Standing");

let elsewhere = darlingAt(7, "L-WC2");
elsewhere = play(elsewhere, "The Empty Chair", "A", "full");
ok(stood(elsewhere, "whitechapel") === 0 && mentions(elsewhere, "The Room Agrees:") === 0, "a Charm success away from Society grants no Standing");
let quiet = darlingAt(8, "L-SB2");
quiet = play(quiet, "A Ticket You Did Not Buy", "A", "full");
ok(stood(quiet, "southwark") === 0 && mentions(quiet, ROOM) === 0 && mentions(quiet, FAVOUR) === 1 && quiet.players[0].shillings === 15, `an Investigation success at Society grants no Standing, and Favours pays 1s (${quiet.players[0].shillings})`);

let salon = darlingAt(9);
salon = siteRoll(salon, "A", "full");
ok(stood(salon, "mayfair") === 1 && mentions(salon, MAYFAIR) === 0 && mentions(salon, "Standing in Mayfair & Belgravia 0 → 1") === 1, `the salon's card Standing is the only Standing (${stood(salon, "mayfair")})`);

let other = darlingAt(10, "L-SB2");
const otherPurse = other.players[0].shillings;
other = play(other, "A Ticket You Did Not Buy", "B", "full");
ok(other.players[0].shillings === otherPurse + 1 && mentions(other, FAVOUR) === 1, "the other Friendly approach also pays 1s");
let lamp = darlingAt(11, "L-WC2");
const lampPurse = lamp.players[0].shillings;
lamp = play(lamp, "The Dead-House Lamp", "A", "full");
ok(lamp.players[0].shillings === lampPurse && mentions(lamp, FAVOUR) === 0, "an Unfavorable full success pays no extra coin");

let chem = seat(12, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "Mr. Cornelius Wren");
chem = eng.debugMove(chem, "L-SB2");
const chemPurse = chem.players[0].shillings;
chem = siteRoll(chem, "A", "full");
ok(stood(chem, "southwark") === 0 && mentions(chem, "The Room Agrees:") === 0, "the Apothecary gains no Standing");
chem = play(chem, "A Ticket You Did Not Buy", "A", "full");
ok(chem.players[0].shillings === chemPurse + 3 && mentions(chem, FAVOUR) === 0 && of(chem, "letter").length === 0, "the Apothecary gains no Favours coin and no letter");

let introduced = darlingAt(13, "L-SB2");
const introducedPurse = introduced.players[0].shillings;
introduced = eng.useItem(introduced, introduced.players[0].items.findIndex((i) => i.id === "letter"));
introduced = siteRoll(introduced, "A", "complicated");
ok(of(introduced, "letter").length === 0 && stood(introduced, "southwark") === 1 && mentions(introduced, ROOM) === 1 && introduced.players[0].shillings === introducedPurse + 3, `the Letter makes the success full, spends itself, and the weakness does not charge (${introduced.players[0].shillings})`);

const peer = seat(14, "aristocrat", "peer", ["hour", "marked"], "Lady Honoria Vane");
ok(of(peer, "letter").length === 1, "the Peer's Past still gives one Letter");
const plain = seat(15, "aristocrat", "widowed", ["hour", "marked"], "Lady Honoria Vane");
ok(of(plain, "letter").length === 0, "another Aristocrat Past gains no Letter");

let counsel = seat(16, "barrister", "disgraced", ["hour", "marked"], "Mr. Crispin Holt");
counsel = eng.debugMove(counsel, "L-SB2");
counsel = siteRoll(counsel, "A", "full");
ok(stood(counsel, "southwark") === 1 && mentions(counsel, "Learned Counsel: +1 Standing in Southwark & the Borough.") === 1, "Learned Counsel grants the Standing");
let encore = seat(17, "siren", "rookery", ["hour", "marked"], "Miss Delphine Marsh");
encore = eng.debugMove(encore, "L-SB2");
encore = siteRoll(encore, "A", "full");
ok(stood(encore, "southwark") === 1 && mentions(encore, "Encore: +1 Standing in Southwark & the Borough.") === 1, "Encore grants the Standing");
let name = seat(18, "aristocrat", "widowed", ["hour", "marked"], "Lady Honoria Vane");
name = eng.debugMove(name, "L-SB2");
name = siteRoll(name, "A", "full");
ok(stood(name, "southwark") === 1 && mentions(name, "The Name Still Opens: +1 Standing in Southwark & the Borough.") === 1, "The Name Still Opens grants the Standing");
const namePurse = name.players[0].shillings;
name = play(name, "A Ticket You Did Not Buy", "A", "full");
ok(name.players[0].shillings === namePurse + 1 && mentions(name, "Old Money: +1s.") === 1, "Old Money pays the shilling");

let sparrow = seat(19, "urchin", "ur-runaway", ["ur-alley", "ur-jumps"], "Tobias Nye");
sparrow = eng.debugMove(sparrow, "L-SB2");
const sparrowPurse = sparrow.players[0].shillings;
sparrow = play(sparrow, "A Ticket You Did Not Buy", "A", "full");
ok(sparrow.players[0].shillings === sparrowPurse + 1 && mentions(sparrow, "A Penny for the Living: +1s.") === 1, "A Penny for the Living pays the shilling");
let boat = seat(20, "smuggler", "sg-wherry", ["sg-face", "sg-customs"], "Nell Ketch");
boat = eng.debugMove(boat, "L-SB2");
const boatPurse = boat.players[0].shillings;
boat = play(boat, "A Ticket You Did Not Buy", "A", "full");
ok(boat.players[0].shillings === boatPurse + 1 && mentions(boat, "A Cut of the Cargo: +1s.") === 1, "A Cut of the Cargo pays the shilling");

let doc = seat(21, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
ok(of(doc, "kit").length === 1 && of(doc, "letter").length === 0, "the Surgeon still starts with the kit");
doc = play(doc, "A Scar With No Wound", "A", "failure");
const hurt = doc.players[0].health;
doc = play(doc, "A Dose with Your Name", "A", "full");
ok(doc.players[0].health === hurt + 1 && mentions(doc, "Do No Harm, Mostly: +1 Health.") === 1, "Do No Harm, Mostly still heals 1");
let yard = seat(22, "inspector", "chainman", ["in-face", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(of(yard, "pass").length === 1 && of(yard, "compass").length === 1 && of(yard, "letter").length === 0, "the Inspector still starts with the pass and the compass");
yard = siteRoll(yard, "B", "full");
ok(yard.players[0].evidence.F === 3 && mentions(yard, "The Dead-House Eye: +1 Forensic Evidence.") === 1, "The Dead-House Eye still grants Forensic evidence");

const old = darlingAt(23);
old.players[0].items = old.players[0].items.filter((i) => i.id !== "letter");
old.displayVersion = "1.343";
old.players[0].xp = 4;
old.players[0].shillings = 10;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].xp === 4 && loaded.players[0].shillings === 10 && loaded.players[0].items.every((i) => i.id !== "letter"), "a v1.343 Darling save loads with no new letter");
const floored = eng.repairLoaded(JSON.parse(JSON.stringify({ ...old, players: [{ ...old.players[0], xp: 0 }] })));
ok(floored.players[0].xp === 0, "loading does not raise XP");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.344", "new games show 1.344 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.344 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.344 check passed");
