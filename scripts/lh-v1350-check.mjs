import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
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
const uses = (g, id) => g.players[0].items.find((i) => i.id === id)?.uses;
const ready = (g) => g.players[0].flags.includes("salts");

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const engine = readFileSync("src/game/engine.ts", "utf8");

ok(src.includes('const VER = "1.350"'), "edition is 1.350");
ok(root.includes('const APP_NAME = "London Horror v1.350"'), "tab is 1.350");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.350"') && root.includes('g.displayVersion==="1."+"349"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.350 through 1.326");
ok(src.includes('v === "1." + "349"') && src.includes('v === "1." + "326"'), "loader keeps 1.349 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Sanity loss prevented") && !book.includes("Ship's Brandy: −1"), "the booklet was not given the new lines");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.350", "new games show 1.350 and still save as version 1");
ok(play.includes('it.uses === 1 ? "1 use"') && play.includes("uses"), "pockets say 1 use and N uses");
ok(engine.includes('lines.push("Ship\'s Brandy: −1")') && engine.includes("Glitch: your next test is disadvantaged."), "Brandy is labelled, and the glitch line is unchanged");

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

function readySalts(g) {
  const i = g.players[0].items.findIndex((it) => it.id === "salts");
  return eng.useItem(g, i);
}

let med = seat(3, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
const beforeUses = uses(med, "salts");
med = readySalts(med);
ok(beforeUses === 2 && uses(med, "salts") === 1 && ready(med) && med.log[0].text.includes("Smelling salts are ready."), "using the salts readies them and spends one");
const again = eng.useItem(med, med.players[0].items.findIndex((it) => it.id === "salts"));
ok(uses(again, "salts") === 1 && ready(again), "a second Use while readied spends nothing");

const button = cards.ENCOUNTERS.find((c) => c.title === "A Penny for the Drowned");
let quiet = eng.debugMove(again, "L-TC3");
quiet = eng.debugVitals(quiet, { hours: 8 });
eng.debugNextRoll("full");
const quietMark = quiet.log.length;
const quietSan = quiet.players[0].sanity;
quiet = eng.doAction(quiet, "site");
quiet = eng.cast(quiet, "A", false);
quiet = eng.accept(quiet);
ok(quiet.players[0].sanity === quietSan && ready(quiet) && !said(quiet, quietMark).includes("Smelling Salts:"), "a full success with no Sanity cost leaves the salts readied");

quiet = eng.carryOn(quiet);
quiet = eng.debugMove(quiet, "L-DLH");
quiet = eng.debugVitals(quiet, { hours: 8 });
eng.debugNextRoll("complicated");
const lossMark = quiet.log.length;
const lossSan = quiet.players[0].sanity;
quiet = eng.doAction(quiet, "site");
quiet = eng.cast(quiet, "A", false);
quiet = eng.accept(quiet);
const lossSaid = said(quiet, lossMark);
ok(
  quiet.players[0].sanity === lossSan &&
    !ready(quiet) &&
    lossSaid.includes("Smelling Salts: 2 Sanity loss prevented.") &&
    lossSaid.split("Smelling Salts:").length === 2,
  "Descend's −2 is cancelled, and the line is logged once",
);

let one = readySalts(seat(15, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
eng.debugNextRoll("full");
one = eng.debugDrawEncounter(one, button.id);
const oneMark = one.log.length;
const oneSan = one.players[0].sanity;
one = eng.cast(one, "B", false);
one = eng.accept(one);
const oneSaid = said(one, oneMark);
ok(one.players[0].sanity === oneSan && !ready(one) && oneSaid.includes("Smelling Salts: 1 Sanity loss prevented.") && oneSaid.split("Smelling Salts:").length === 2, "a 1-point loss is cancelled with one line");

let fail = readySalts(seat(4, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
fail = eng.debugCompanion(fail, "eliza");
fail = eng.debugMove(fail, "L-DLH");
fail = eng.debugVitals(fail, { hours: 8 });
const failSan = fail.players[0].sanity;
eng.debugNextRoll("failure");
fail = eng.doAction(fail, "site");
fail = eng.cast(fail, "A", false);
fail = eng.accept(fail);
ok(fail.players[0].sanity === failSan - 3 && ready(fail) && !said(fail, 0).includes("Smelling Salts:"), "a −3 loss is taken in full and the salts stay readied");

let alone = readySalts(seat(5, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
alone.players[0].companion = null;
alone = eng.debugMove(alone, "L-DLH");
alone = eng.debugVitals(alone, { hours: 8 });
const aloneSan = alone.players[0].sanity;
eng.debugNextRoll("complicated");
alone = eng.doAction(alone, "site");
alone = eng.cast(alone, "A", false);
alone = eng.accept(alone);
ok(alone.players[0].sanity === aloneSan - 3 && ready(alone), "being alone turns the printed −2 into 3, so the salts wait");

let zero = readySalts(seat(6, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
zero = eng.debugVitals(zero, { sanity: 0 });
zero = eng.debugCompanion(zero, "eliza");
zero = eng.debugMove(zero, "L-DLH");
zero = eng.debugVitals(zero, { hours: 8 });
eng.debugNextRoll("complicated");
const zeroMark = zero.log.length;
zero = eng.doAction(zero, "site");
zero = eng.cast(zero, "A", false);
zero = eng.accept(zero);
ok(zero.players[0].sanity === 0 && ready(zero) && !said(zero, zeroMark).includes("Smelling Salts:"), "Sanity already at 0 does not spend the salts");

let morning = readySalts(seat(7, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
const morningSan = morning.players[0].sanity;
morning.phase = "night";
morning.flags = [...morning.flags, "telegram-ready"];
morning.nightQ = [];
morning.modal = null;
morning.nightLog = [{ title: "The city", text: "The city is quiet." }];
morning = eng.readAndRise(morning);
ok(morning.day === 2 && ready(morning) && morning.players[0].sanity === morningSan, "the next morning still has the salts readied");
if (morning.modal?.kind === "dawn") morning = eng.dismissDawn(morning);
morning = eng.debugMove(morning, "L-DLH");
morning = eng.debugVitals(morning, { hours: 8 });
eng.debugNextRoll("complicated");
const dawnSan = morning.players[0].sanity;
morning = eng.doAction(morning, "site");
morning = eng.cast(morning, "A", false);
morning = eng.accept(morning);
ok(morning.players[0].sanity === dawnSan && !ready(morning), "after the night, the next −2 is still cancelled");

let old = seat(8, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
old.players[0].flags.push("salts");
old.players[0].xp = 0;
old.displayVersion = "1.349";
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.players[0].flags.includes("salts") && loaded.players[0].xp === 0 && loaded.version === 1, "a v1.349 save keeps the readied salts and its XP");
let kept = eng.debugCompanion(loaded, "eliza");
kept = eng.debugMove(kept, "L-DLH");
kept = eng.debugVitals(kept, { hours: 8 });
const keptSan = kept.players[0].sanity;
eng.debugNextRoll("complicated");
kept = eng.doAction(kept, "site");
kept = eng.cast(kept, "A", false);
kept = eng.accept(kept);
ok(kept.players[0].sanity === keptSan && !kept.players[0].flags.includes("salts"), "that old flag cancels the next 2-point loss");

let foundling = seat(9, "apothecary", "ur-foundling", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
ok(foundling.players[0].items.filter((i) => i.id === "salts").length === 1, "Stage-Door Foundling still starts with the salts");
foundling = readySalts(foundling);
foundling = eng.debugCompanion(foundling, "eliza");
foundling = eng.debugMove(foundling, "L-DLH");
foundling = eng.debugVitals(foundling, { hours: 8 });
const foundSan = foundling.players[0].sanity;
eng.debugNextRoll("complicated");
foundling = eng.doAction(foundling, "site");
foundling = eng.cast(foundling, "A", false);
foundling = eng.accept(foundling);
ok(foundling.players[0].sanity === foundSan && !ready(foundling), "the foundling's salts cancel a 2-point loss the same way");

let rain = seat(10, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"], "Mrs. Nell Tarrant");
rain = eng.debugWeather(rain, "rain");
rain = eng.useItem(rain, rain.players[0].items.findIndex((i) => i.id === "brandy"));
ok(rain.players[0].flags.includes("brandy-1"), "the brandy is readied");
eng.debugNextRoll("full");
rain = eng.debugDrawEncounter(rain, button.id);
rain = eng.cast(rain, "B", false);
const view = rain.modal.view;
ok(
  view.formula.includes("− 1 − 1") &&
    view.againstLines.includes("Rain: −1") &&
    view.againstLines.includes("Ship's Brandy: −1") &&
    !rain.players[0].flags.includes("brandy-1"),
  "rain and brandy are both labelled, and the brandy flag clears on the roll",
);
rain = eng.accept(rain);
rain = eng.carryOn(rain);
eng.debugNextRoll("full");
rain = eng.debugDrawEncounter(rain, button.id);
rain = eng.cast(rain, "B", false);
ok(rain.modal.view.againstLines.includes("Rain: −1") && !rain.modal.view.againstLines.includes("Ship's Brandy: −1"), "the next test has rain and no brandy");

let both = seat(11, "apothecary", "ap-porter", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
both = eng.useItem(both, both.players[0].items.findIndex((i) => i.id === "laudanum"));
both = eng.debugGiveItem(both, "brandy");
both = eng.useItem(both, both.players[0].items.findIndex((i) => i.id === "brandy"));
const walk = cards.ENCOUNTERS.find((c) => c.title === "Sixpence for a Name");
eng.debugNextRoll("full");
both = eng.debugDrawEncounter(both, walk.id);
both = eng.cast(both, "B", false);
ok(both.modal.view.scoreLines.includes("The dose +2") && both.modal.view.againstLines.includes("Ship's Brandy: −1"), "laudanum's +2 and brandy's −1 both apply");

const surgeon = seat(12, "surgeon", "hs-dresser", ["hs-saw", "hs-nerves"], "Dr. Elias Thornwood");
let rested = eng.doAction(surgeon, "rest");
rested = eng.rest(rested, "health");
ok(uses(rested, "kit") === 3 && said(rested, 0).includes("Health already whole"), "a full Health rest still does not spend the Surgeon's Kit");

let darling = seat(13, "darling", "dl-banker", ["dl-hounds", "dl-press"], "Miss Lavinia Croft");
eng.debugNextRoll("complicated");
darling = eng.doAction(darling, "site");
darling = eng.cast(darling, "A", false);
darling = eng.presentLetter(darling);
ok(darling.modal?.view?.outcome === "full" && !darling.players[0].items.some((i) => i.id === "letter"), "the Letter still turns a complicated Society result into a full success");

const inspector = seat(14, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
const rode = eng.confirmTravel(inspector, "L-TC1", true, true);
ok(uses(rode, "pass") === 2 && said(rode, 0).includes("Hansom Pass: the cab is free (2 left)."), "the Hansom Pass still spends one use on a covered cab");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.350 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.350 check passed");
