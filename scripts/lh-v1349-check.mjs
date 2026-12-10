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
const said = (g, mark) => g.log.slice(0, g.log.length - mark).map((e) => e.text).join(" | ");

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");

ok(src.includes('const VER = "1.349"'), "edition is 1.349");
ok(root.includes('const APP_NAME = "London Horror v1.349"'), "tab is 1.349");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.349"') && root.includes('g.displayVersion==="1."+"348"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.349 through 1.326");
ok(src.includes('v === "1." + "348"') && src.includes('v === "1." + "347"') && src.includes('v === "1." + "326"'), "loader keeps 1.348 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Surgeon's Kit: +2 Health") && !book.includes("Present your Letter of Introduction") && !book.includes("free with your Hansom Pass"), "the booklet was not given the kit rules");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.349", "new games show 1.349 and still save as version 1");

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

const surgeon = seat(11, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
ok(count(surgeon, "kit") === 1 && uses(surgeon, "kit") === 3 && surgeon.players[0].health === surgeon.players[0].maxHealth, "the Surgeon still starts with one kit, 3 uses, Health whole");
let full = surgeon;
const fullMark = full.log.length;
full = eng.doAction(full, "rest");
full = eng.rest(full, "health");
ok(uses(full, "kit") === 3 && said(full, fullMark).includes("Health already whole") && !said(full, fullMark).includes("Surgeon's Kit"), "a full Health rest does not spend the kit");

let mend = seat(12, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
mend = eng.debugVitals(mend, { health: mend.players[0].maxHealth - 5, hours: 8 });
const mendMark = mend.log.length;
const beforeKit = uses(mend, "kit");
mend = eng.doAction(mend, "rest");
mend = eng.rest(mend, "health");
ok(beforeKit === 3 && uses(mend, "kit") === 2 && mend.players[0].health === mend.players[0].maxHealth && said(mend, mendMark).includes("Surgeon's Kit: +2 Health."), "a rest that can take the +2 spends one use");

let partial = seat(13, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
partial = eng.debugVitals(partial, { health: partial.players[0].maxHealth - 4, hours: 8 });
const partMark = partial.log.length;
partial = eng.rest(partial, "health");
ok(uses(partial, "kit") === 2 && said(partMark && partial, partMark).includes("Surgeon's Kit: +1 Health."), "only the Health that fits is named");

let capped = seat(14, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
capped = eng.debugVitals(capped, { health: capped.players[0].maxHealth - 3, hours: 8 });
capped = eng.rest(capped, "health");
ok(uses(capped, "kit") === 3 && capped.players[0].health === capped.players[0].maxHealth, "a rest the kit cannot raise does not spend a use");

const kitIdx = surgeon.players[0].items.findIndex((i) => i.id === "kit");
const unused = eng.useItem(surgeon, kitIdx);
ok(uses(unused, "kit") === 3 && !unused.players[0].flags.includes("letter"), "the kit has no Use action");

let darling = seat(21, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft");
ok(count(darling, "letter") === 1 && uses(darling, "letter") === 1 && darling.players[0].site === "L-MB1", "the Darling still starts with one Letter, at the Salon");
ok(play.includes("Present your Letter of Introduction: make it a full success") && play.includes('it.id === "kit" || it.id === "letter"'), "the result screen offers the Letter, and the Sheet hides Use on the kit and the Letter");

function chair(g, tier) {
  eng.debugNextRoll(tier);
  let n = eng.doAction(g, "site");
  n = eng.cast(n, "A", false);
  return n;
}
const purse = (g) => g.players[0].shillings;
const stand = (g) => g.standing.mayfair?.[g.players[0].id] ?? 0;

let offered = chair(darling, "complicated");
ok(offered.modal?.kind === "roll" && offered.modal.view?.outcome === "complicated" && count(offered, "letter") === 1, "a complicated Salon result still holds the Letter");
const purseBefore = purse(offered);
const presentMark = offered.log.length;
offered = eng.presentLetter(offered);
ok(
  offered.modal?.view?.outcome === "full" &&
    count(offered, "letter") === 0 &&
    !offered.players[0].flags.includes("letter") &&
    purse(offered) === purseBefore &&
    stand(offered) === 1 &&
    said(offered, presentMark).includes("Letter of Introduction: the complicated success becomes a full success.") &&
    (said(offered, presentMark).match(/The Room Agrees/g) ?? []).length <= 1,
  `presenting the Letter makes a full success, spends it, and Standing stays 1 (${stand(offered)}, purse ${purse(offered)})`,
);

let kept = chair(seat(22, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft"), "complicated");
const keptPurse = purse(kept);
kept = eng.accept(kept);
ok(kept.modal?.view?.outcome === "complicated" && count(kept, "letter") === 1 && purse(kept) === keptPurse - 1 && stand(kept) === 0, "Accept without the Letter keeps the complicated result and charges the weakness");

let elsewhere = seat(23, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft");
elsewhere = eng.debugMove(elsewhere, "L-WC2");
eng.debugNextRoll("complicated");
elsewhere = eng.doAction(elsewhere, "site");
elsewhere = eng.cast(elsewhere, "B", false);
const away = eng.presentLetter(elsewhere);
ok(away.modal?.view?.outcome === "complicated" && count(away, "letter") === 1, "a complicated result away from Society does not take the Letter");

let fullRoll = chair(seat(24, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft"), "full");
fullRoll = eng.presentLetter(fullRoll);
ok(fullRoll.modal?.view?.outcome === "full" && !fullRoll.modal.view.settled && count(fullRoll, "letter") === 1, "a full success does not offer the Letter away");
let failRoll = chair(seat(25, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft"), "failure");
failRoll = eng.presentLetter(failRoll);
ok(failRoll.modal?.view?.outcome === "failure" && count(failRoll, "letter") === 1, "a failure does not take the Letter");

let favour = seat(26, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft");
const kindness = cards.ENCOUNTERS.find((c) => c.title === "A Kindness with a Hook");
eng.debugNextRoll("complicated");
favour = eng.debugDrawEncounter(favour, kindness.id);
favour = eng.cast(favour, "A", false);
const favourPurse = purse(favour);
const favourMark = favour.log.length;
favour = eng.presentLetter(favour);
const favourSaid = said(favour, favourMark);
ok(
  favour.modal?.view?.outcome === "full" &&
    stand(favour) === 1 &&
    (favourSaid.match(/The Room Agrees: \+1 Standing/g) ?? []).length === 1 &&
    favourSaid.includes("Favours: +1s.") &&
    purse(favour) === favourPurse + 1,
  "The Room Agrees and Favours each fire once on the converted full success",
);

let old = seat(27, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft");
old.players[0].items = old.players[0].items.filter((i) => i.id !== "letter");
old.players[0].flags.push("letter");
old.displayVersion = "1.348";
old.players[0].xp = 0;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(count(loaded, "letter") === 0 && loaded.players[0].xp === 0 && loaded.version === 1, "a v1.348 save is not given a new Letter");
let legacy = chair(loaded, "complicated");
legacy = eng.accept(legacy);
ok(legacy.modal?.view?.outcome === "full" && !legacy.players[0].flags.includes("letter") && count(legacy, "letter") === 0, "an old letter flag converts the next complicated Society result once");

const inspector = seat(31, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(count(inspector, "pass") === 1 && uses(inspector, "pass") === 3 && play.includes("free with your Hansom Pass"), "the Inspector still starts with a Hansom Pass, and Travel names it");
let cab = inspector;
const cabPurse = purse(cab);
const cabHours = cab.players[0].hours;
const cabMark = cab.log.length;
cab = eng.confirmTravel(cab, "L-TC1", true, true);
ok(
  cab.players[0].site === "L-TC1" &&
    purse(cab) === cabPurse &&
    uses(cab, "pass") === 2 &&
    cab.players[0].hours === cabHours - 1 &&
    said(cab, cabMark).includes("Hansom Pass: the cab is free (2 left)."),
  `a cab between districts is free and spends one use (${cabHours} → ${cab.players[0].hours} hours)`,
);
let local = seat(32, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
const localMark = local.log.length;
local = eng.confirmTravel(local, "L-WC1", true, true);
ok(local.players[0].site === "L-WC1" && uses(local, "pass") === 3 && !said(local, localMark).includes("Hansom Pass"), "a cab inside one district spends nothing");
let walked = seat(33, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
const walkMark = walked.log.length;
walked = eng.confirmTravel(walked, "L-TC1", false, true);
ok(walked.players[0].site === "L-TC1" && uses(walked, "pass") === 3 && !said(walked, walkMark).includes("Hansom Pass"), "walking spends no pass");

const medium = seat(41, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
const salted = eng.useItem(medium, medium.players[0].items.findIndex((i) => i.id === "salts"));
ok(salted.players[0].flags.includes("salts") && uses(salted, "salts") === 1, "Smelling Salts still Use");
const vicar = seat(42, "vicar", "missionary", ["steady", "marked"], "Rev. Arthur Pym");
const watered = eng.useItem(vicar, vicar.players[0].items.findIndex((i) => i.id === "holy"));
ok(watered.players[0].flags.includes("holy") && uses(watered, "holy") === 1, "Holy Water still Uses");
const smuggler = seat(43, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"], "Mrs. Nell Tarrant");
const sipped = eng.useItem(smuggler, smuggler.players[0].items.findIndex((i) => i.id === "brandy"));
ok(sipped.players[0].flags.includes("brandy-1") && count(sipped, "brandy") === 0, "Brandy still Uses");
const apothecary = seat(44, "apothecary", "ap-porter", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
ok(count(apothecary, "laudanum") === 1, "the Apothecary still starts with the Vial");
const dosed = eng.useItem(apothecary, apothecary.players[0].items.findIndex((i) => i.id === "laudanum"));
ok(dosed.players[0].flags.includes("dose") && uses(dosed, "laudanum") === 2, "the Vial still Uses");

ok(people.PROF_BY_ID.surgeon.passives.some((p) => p.name === "Do No Harm, Mostly"), "Do No Harm, Mostly stays");
ok(people.PROF_BY_ID.inspector.passives.map((p) => p.name).join(", ") === "The Notebook, The Dead-House Eye", "The Notebook and The Dead-House Eye stay");
ok(people.PROF_BY_ID.darling.passives.map((p) => p.name).join(", ") === "The Room Agrees, Favours", "The Room Agrees and Favours stay");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.349 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.349 check passed");
