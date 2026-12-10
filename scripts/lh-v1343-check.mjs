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
const EYE = "The Dead-House Eye: +1 Forensic Evidence.";
const NOTE = "The Notebook: +1 Testimony Evidence.";
const SOURCES = "Sources: +1 Testimony Evidence.";
const NOTES = "Case Notes: +1 Testimony Evidence.";
const HEAL = "Do No Harm, Mostly: +1 Health.";

ok(src.includes('const VER = "1.343"'), "edition is 1.343");
ok(root.includes('const APP_NAME = "London Horror v1.343"'), "tab is 1.343");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.343"') && root.includes('g.displayVersion==="1."+"342"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.343 through 1.326");
ok(src.includes('v === "1." + "342"') && src.includes('v === "1." + "341"'), "loader keeps 1.342 and 1.341");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Hansom Pass") && !book.includes("The Dead-House Eye") && !book.includes("The Notebook"), "the booklet was not given the pass or the passives");
ok(src.includes('p.id === "inspector" ? <p>Starts with: Hansom Pass</p>') && src.includes('Starts with: Hansom Pass.'), "the Calling card and the review sheet name the pass");

const passDef = world.ITEMS.find((i) => i.id === "pass");
ok(passDef?.name === "Hansom Pass" && passDef.uses === 3 && passDef.text === "Your next cab costs nothing." && passDef.cost === 2, "the pass's name, text, cost and uses are unchanged");
const inspector = people.PROF_BY_ID.inspector;
ok(inspector.purse === 6 && inspector.income === 3 && inspector.start === "L-WC2" && eng.professionXp(inspector) === 4, "purse, income, start and start XP stay");
ok(people.TRAITS.filter((t) => t.calling === "inspector").length === 10, "the Inspector still has 10 traits");
ok(inspector.passives.find((p) => p.id === "investigation_plus")?.text === "A full success on Investigation gains one extra evidence of the site's kind.", "The Notebook text is unchanged");
ok(inspector.passives.find((p) => p.id === "forensics_plus")?.text === "A full success on Forensics gains 1 Forensic evidence.", "The Dead-House Eye text is unchanged");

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
function inspectorAt(seed, site) {
  let g = seat(seed, "inspector", "chainman", ["in-face", "in-tunnel"], "Inspector Thaddeus Grimshaw");
  if (site) g = eng.debugMove(g, site);
  return g;
}

for (const past of ["in-clerk", "in-sergeant", "chainman", "sv-disgraced"]) {
  const made = seat(20 + past.length, "inspector", past, ["in-face", "in-tunnel"], "Inspector Thaddeus Grimshaw");
  const row = of(made, "pass");
  ok(row.length === 1 && row[0].uses === 3, `${past} starts with one Hansom Pass, 3 uses (${row.length})`);
  ok(made.players[0].shillings === 9, `${past} still starts from purse 6s, plus the day's income (${made.players[0].shillings})`);
}
const chained = seat(3, "inspector", "chainman", ["in-face", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(of(chained, "compass").length === 1 && of(chained, "pass").length === 1, "the Chainman still has the Compass, and only one Pass");

let ward = inspectorAt(4);
ward = siteRoll(ward, "B", "full");
ok(ward.players[0].evidence.F === 3 && mentions(ward, EYE) === 1, `a full Forensics success is 2 printed plus the Eye (${ward.players[0].evidence.F})`);
let mid = inspectorAt(5);
mid = siteRoll(mid, "B", "complicated");
ok(mid.players[0].evidence.F === 1 && mentions(mid, EYE) === 0, `a complicated Forensics test keeps only the printed Forensic (${mid.players[0].evidence.F})`);
let miss = inspectorAt(6);
miss = siteRoll(miss, "B", "failure");
ok(miss.players[0].evidence.F === 0 && mentions(miss, EYE) === 0, "a failed Forensics test gains no Eye");

let ticket = inspectorAt(7, "L-SB2");
ticket = play(ticket, "A Ticket You Did Not Buy", "A", "full");
ok(ticket.players[0].evidence.T === 3 && mentions(ticket, NOTE) === 1, `Borough Testimony is the printed 1, the place's 1, and the Notebook (${ticket.players[0].evidence.T})`);
let ticketMid = inspectorAt(8, "L-SB2");
ticketMid = play(ticketMid, "A Ticket You Did Not Buy", "A", "complicated");
ok(ticketMid.players[0].evidence.T === 1 && mentions(ticketMid, NOTE) === 0, "a complicated Investigation test gains no Notebook");

let charm = inspectorAt(9, "L-SB2");
charm = siteRoll(charm, "A", "full");
ok(charm.players[0].evidence.T === 1 && mentions(charm, NOTE) === 0 && mentions(charm, EYE) === 0, `a Charm test adds no passive evidence (${charm.players[0].evidence.T})`);
let guns = inspectorAt(10);
guns = play(guns, "erebus", "B", "full");
ok(guns.players[0].evidence.F === 0 && guns.players[0].evidence.T === 0 && mentions(guns, EYE) === 0 && mentions(guns, NOTE) === 0, "a Firearms test adds no passive evidence");

let foeEye = inspectorAt(11);
foeEye = play(foeEye, "hierophant", "A", "full");
ok(foeEye.players[0].evidence.F === 1 && mentions(foeEye, EYE) === 1, `a Forensics foe grants the Eye (${foeEye.players[0].evidence.F})`);
let foeNote = inspectorAt(12, "L-SB2");
foeNote = play(foeNote, "gale", "B", "full");
ok(foeNote.players[0].evidence.T === 1 && mentions(foeNote, NOTE) === 1, `an Investigation foe grants the Notebook (${foeNote.players[0].evidence.T})`);

let chem = seat(13, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "Mr. Cornelius Wren");
chem = eng.debugMove(chem, "L-WC2");
chem = siteRoll(chem, "B", "full");
ok(chem.players[0].evidence.F === 2 && mentions(chem, EYE) === 0 && of(chem, "pass").length === 0, "the Apothecary's dead-house gains only the printed Forensic, and no pass");
chem = eng.debugMove(chem, "L-SB2");
chem = play(chem, "A Ticket You Did Not Buy", "A", "full");
ok(chem.players[0].evidence.T === 2 && mentions(chem, NOTE) === 0 && mentions(chem, SOURCES) === 0, `the Apothecary's ticket gains no Notebook (${chem.players[0].evidence.T})`);

let press = seat(14, "reporter", "disgraced", ["hour", "marked"], "Margaret Quill");
press = eng.debugMove(press, "L-SB2");
press = play(press, "A Ticket You Did Not Buy", "A", "full");
ok(press.players[0].evidence.T === 3 && mentions(press, SOURCES) === 1 && of(press, "pass").length === 0, `the Reporter's Sources line is her own (${press.players[0].evidence.T})`);

let agent = seat(15, "agent", "ag-mesmer", ["ag-face", "ag-private"], "Mr. Jonah Pike");
agent = eng.debugMove(agent, "L-SB2");
agent = play(agent, "A Ticket You Did Not Buy", "A", "full");
ok(agent.players[0].evidence.T === 3 && mentions(agent, NOTES) === 1 && of(agent, "pass").length === 0, `the Agent's Case Notes line is his own (${agent.players[0].evidence.T})`);

const officer = seat(16, "officer", "of-topo", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
ok(of(officer, "pass").length === 0 && of(officer, "kit").length === 0, "an Officer gains no pass");

let cab = inspectorAt(17);
const purse = cab.players[0].shillings;
const ride = eng.plans(cab, true).find((pl) => pl.legs.some((l) => l.type === "walk"));
cab = eng.confirmTravel(cab, ride.site, true, false);
ok(cab.players[0].shillings === purse && of(cab, "pass")[0].uses === 2 && cab.players[0].site === ride.site, `a cab from the start costs nothing and spends one use (${cab.players[0].shillings}, uses ${of(cab, "pass")[0]?.uses})`);

let walked = inspectorAt(18);
const onFoot = eng.plans(walked, false).find((pl) => pl.legs.some((l) => l.type === "walk"));
walked = eng.confirmTravel(walked, onFoot.site, false, false);
ok(of(walked, "pass")[0].uses === 3 && walked.players[0].site === onFoot.site, "walking does not spend a use");

let rail = inspectorAt(19, "L-SB1");
const beforeRail = rail.players[0].shillings;
const train = eng.plans(rail, false).find((pl) => pl.legs.some((l) => l.type === "rail"));
rail = eng.confirmTravel(rail, train.site, false, false);
ok(of(rail, "pass")[0].uses === 3 && rail.players[0].site === train.site && rail.players[0].shillings === beforeRail - train.fare, `rail does not spend a use (${of(rail, "pass")[0]?.uses}, fare ${train.fare})`);

let doc = seat(21, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
ok(of(doc, "kit").length === 1 && of(doc, "kit")[0].uses === 3 && of(doc, "pass").length === 0, "the Surgeon still starts with the kit and no pass");
doc = play(doc, "A Scar With No Wound", "A", "failure");
const hurt = doc.players[0].health;
doc = play(doc, "A Dose with Your Name", "A", "full");
ok(doc.players[0].health === hurt + 1 && mentions(doc, HEAL) === 1, "Do No Harm, Mostly still heals 1");

const old = inspectorAt(22);
old.players[0].items = old.players[0].items.filter((i) => i.id !== "pass");
old.displayVersion = "1.342";
old.players[0].xp = 4;
old.players[0].shillings = 6;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].xp === 4 && loaded.players[0].shillings === 6 && loaded.players[0].items.every((i) => i.id !== "pass"), "a v1.342 Inspector save loads with no new pass");
const floored = eng.repairLoaded(JSON.parse(JSON.stringify({ ...old, players: [{ ...old.players[0], xp: 0 }] })));
ok(floored.players[0].xp === 0, "loading does not raise XP");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.343", "new games show 1.343 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.343 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.343 check passed");
