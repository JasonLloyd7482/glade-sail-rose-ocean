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
const ALT = "A grave, haunted Victorian widow in her forties in a high-necked black dress and small widow's cap, with a raven-feather quill and a blot of dripping ink on her bodice.";
const BLURB = "A raven-feather quill at her breast, and ink that will not stop running.";
const WEAK = "A natural 12 lets the city slip, as if the Terror were already at 10.";
const STRONG = "The first time each day you gain Standing or a Contact, or grow a Bond, gain 1 XP.";
const BOOK = "Material for the book: +1 XP.";

ok(src.includes('const VER = "1.359"'), "edition is 1.359");
ok(root.includes('const APP_NAME = "London Horror v1.359"'), "tab is 1.359");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.359"') && root.includes('g.displayVersion==="1."+"358"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.359 through 1.326");
ok(src.includes('v === "1." + "358"') && src.includes('v === "1." + "326"'), "loader keeps 1.358 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(BLURB) && !book.includes(ALT) && !book.includes(WEAK) && !book.includes(STRONG), "the booklet was not given Novelist text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.359", "new games show 1.359 and still save as version 1");

const prof = people.PROF_BY_ID.novelist;
ok(prof.sample === "Mrs. Eleanor Drury" && prof.blurb === BLURB, "the offered name and the blurb are the new ones");
ok(prof.purse === 5 && prof.income === 2 && prof.start === "L-TC2" && eng.professionXp(prof) === 2, "purse, income, start and start XP stay");
ok(prof.stats.STR === 4 && prof.stats.CHA === 5 && prof.stats.LOR === 7 && prof.stats.PER === 6 && prof.stats.INT === 6 && prof.stats.WIL === 7, "stats stay");
ok(prof.passives.map((x) => x.name).join(",") === "Field Notes,A Line in the Margin" && prof.rite.name === "A Chapter the Fog Wrote", "Field Notes, A Line in the Margin and the rite stay");
ok(prof.weakness.text === WEAK && !prof.weakness.text.includes("Reality Glitch") && !prof.weakness.text.includes("Ripple"), "the weakness is the new line, with no Reality Glitch");
ok(prof.strength.text === STRONG && !prof.strength.text.includes("Ripple"), "the strength is the new line, with no Ripple");
ok(readFileSync("src/game/engine.ts", "utf8").includes('novelist: ["widowed", "mesmer"]'), "she still has two Pasts");
ok(people.PORTRAIT.novelist === "/portraits/novelist.jpg" && people.PORTRAIT_ALT.novelist === ALT, "the portrait and its alt text are the Novelist's");
ok(existsSync("public/portraits/novelist.jpg") && readFileSync("public/portraits/novelist.jpg").length > 10000, "the attached picture is saved, not a placeholder");
for (const id of Object.keys(people.PROF_BY_ID)) ok(!!people.PORTRAIT[id], `${id} has a portrait`);
ok(play.includes("PORTRAIT_ALT[p.professionId]") && play.includes('uses >= 99 ? "no limit"') && play.includes('id !== "pass"'), "the expanded card captions the alt text, and unlimited rows have no Use button");
ok(src.includes('p.id === "apothecary" || p.id === "novelist" ? <p>Starts with: Laudanum Vial</p>') && src.includes('(prof.id === "apothecary" || prof.id === "novelist")'), "the Calling card and the review sheet name the vial");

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
function full(g, card, approach) {
  eng.debugNextRoll("full");
  g = eng.debugDrawEncounter(g, card);
  g = eng.cast(g, approach, false);
  const mark = g.log.length;
  g = eng.accept(g);
  return { g, line: said(g, mark) };
}
function dawn(g) {
  g = eng.debugTriggerNight(g);
  if (g.modal?.kind === "fork") g = eng.fork(g, "watch-sleep");
  if (g.modal?.kind === "night") g = eng.readAndRise(g);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
const count = (g, id) => g.players[0].items.filter((i) => i.id === id).length;
const uses = (g, id) => g.players[0].items.find((i) => i.id === id)?.uses ?? 0;
const ready = (g) => g.players[0].flags.includes("salts");
const ids = (g) => g.players[0].items.map((i) => i.id).sort().join(",");
const books = (g) => g.log.filter((e) => e.text === BOOK).length;

const widow = seat(6, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
const wp = widow.players[0];
ok(widow.screen === "play" && ids(widow) === "laudanum" && uses(widow, "laudanum") === 3, "Recently Widowed starts with one Laudanum Vial, three uses");
ok(wp.stats.LOR === 8 && wp.stats.WIL === 6 && wp.site === "L-TC2" && wp.xp === 2 && wp.shillings === prof.purse + prof.income, "Widowed stats, site, start XP and dawn purse stay");

const child = seat(7, "novelist", "mesmer", ["steady", "marked"], "Mrs. Eleanor Drury");
ok(ids(child) === "laudanum" && count(child, "laudanum") === 1 && child.players[0].stats.PER === 7, "Mesmerised as a Child starts with one Vial, and her stats stay");

let dose = seat(8, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
dose = eng.useItem(dose, dose.players[0].items.findIndex((it) => it.id === "laudanum"));
ok(uses(dose, "laudanum") === 2 && dose.players[0].flags.includes("dose"), "Use leaves 2 uses and readies the dose");
dose = eng.debugDrawEncounter(dose, "tc2");
const dosed = eng.previewRoll(dose, "A", false);
const other = eng.previewRoll(dose, "B", false);
ok(dosed.forYou.includes("The dose +2"), "the next Willpower test lists The dose +2");
ok(!other.forYou.some((l) => l.includes("The dose")) && !other.against.some((l) => l.includes("The dose")), "another approach does not");

let notes = eng.debugMove(seat(9, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury"), "L-DLH");
notes = eng.debugDrawEncounter(notes, "eu2");
ok(eng.previewRoll(notes, "A", false).forYou.includes("Ruin lore +1"), "Field Notes still adds Lore at a ruin");
eng.debugNextRoll("full");
notes = eng.cast(notes, "A", false);
const noteMark = notes.log.length;
notes = eng.accept(notes);
ok(said(notes, noteMark).includes("A Line in the Margin: +1 Arcane Evidence."), "A Line in the Margin still yields Arcane");

let chapter = seat(10, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
chapter = eng.doAction(chapter, "rite");
ok(chapter.players[0].evidence.A === 1 && chapter.players[0].evidence.T === 1, "A Chapter the Fog Wrote still grants Arcane and Testimony");

let material = seat(11, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
const xp0 = material.players[0].xp;
material = eng.debugStanding(material, 1, 0);
ok(material.players[0].xp === xp0 && !material.players[0].flags.includes("novel-xp") && books(material) === 0, "Debug Set Standing writes the number and grants no XP");
eng.debugNextRoll("full");
material = eng.debugMove(material, "L-MB1");
material = eng.doAction(material, "site");
material = eng.cast(material, "A", false);
const roseMark = material.log.length;
material = eng.accept(material);
ok(material.players[0].xp === xp0 + 1 && said(material, roseMark).includes(BOOK) && material.players[0].flags.includes("novel-xp"), "a Standing rise gives Material for the book: +1 XP");
let rose = full(material, "mb2", "A");
material = rose.g;
ok(!rose.line.includes(BOOK) && books(material) === 1, "a second rise the same day gives none");
material = dawn(material);
ok(material.day === 2 && !material.players[0].flags.includes("novel-xp"), "dawn clears the strength");
let lost = full(material, "as2", "A");
material = lost.g;
ok(!lost.line.includes(BOOK) && !material.players[0].flags.includes("novel-xp"), "a Standing loss gives none");
material = eng.debugStanding(material, 3, 0);
let capped = full(material, "mb2", "A");
material = capped.g;
ok(!capped.line.includes(BOOK) && !material.players[0].flags.includes("novel-xp"), "Standing already at 3 gives none");
material = eng.debugStanding(material, 0, 0);
let again = full(material, "st2", "A");
material = again.g;
ok(again.line.includes(BOOK) && material.players[0].flags.includes("novel-xp"), "after dawn, a real rise gives it again");

let grown = seat(24, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
const bond0 = grown.players[0].companion.bond;
const bondXp = grown.players[0].xp;
grown = eng.doAction(grown, "confidence");
ok(grown.players[0].companion.bond === bond0 + 1 && grown.players[0].xp === bondXp + 1 && books(grown) === 1, "growing a Bond gives the XP");

let touch = seat(12, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
let firstContact = full(touch, "st1", "A");
touch = firstContact.g;
ok(touch.players[0].contacts === 1 && firstContact.line.includes(BOOK), "the first Contact gives the XP");
let secondContact = full(touch, "oc1", "A");
touch = secondContact.g;
ok(touch.players[0].contacts === 2 && !secondContact.line.includes(BOOK), "the next Contact the same day gives none");

const saved = JSON.parse(JSON.stringify(widow));
saved.displayVersion = "1.358";
saved.players[0].name = "Mrs. Catherine Lloyd";
saved.players[0].items = [];
saved.players[0].flags = ["novel-xp"];
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.358" && loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.players[0].xp === wp.xp && !loaded.players[0].items.some((i) => i.id === "laudanum") && loaded.players[0].flags.includes("novel-xp"), "a v1.358 Novelist save keeps her name, her flag, and gains no vial");

const occult = seat(13, "occultist", "mesmer", ["steady", "marked"], "Mordecai Vetch");
ok(people.PORTRAIT.occultist === "/portraits/occultist.jpg" && ids(occult) === "chalk" && occult.players[0].reagents === 2, "the Occultist still has his portrait, one Chalk & Salt, and 2 Reagents");
let ash = full(occult, "tc2", "A");
ok(ash.line.includes("Names in the Ash: +1 Arcane Evidence."), "Names in the Ash still fires");
let ashAgain = full(ash.g, "tc2", "A");
ok(!ashAgain.line.includes("Names in the Ash"), "the Occultist still fires only once a day");

const scholar = seat(14, "scholar", "missionary", ["steady", "marked"], "Dr. Adelina Crowe");
let letter = full(scholar, "tc2", "A");
ok(letter.line.includes("The sealed letter: +1 Arcane Evidence."), "the Scholar's sealed letter still fires");
let letterAgain = full(letter.g, "tc2", "A");
ok(!letterAgain.line.includes("The sealed letter"), "the Scholar still fires only once a day");

ok(people.PROF_BY_ID.aristocrat.sample === "Lady Honoria Ashcombe" && count(seat(15, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe"), "cane") === 1, "the Aristocrat is still Lady Honoria Ashcombe and still has one Sword-Cane");
ok(count(seat(16, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh"), "salts") === 1, "the Siren still starts with one Salts");
ok(count(seat(17, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill"), "lantern") === 1, "the Antiquarian still starts with one lantern");
const chemist = seat(18, "apothecary", "ap-porter", ["ap-latin", "ap-unlicensed"], "Mr. Cornelius Wren");
ok(count(chemist, "laudanum") === 1 && chemist.players[0].reagents === 2, "the Apothecary still has one Vial and 2 Reagents");

let loss = seat(19, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
loss = eng.useItem(loss, loss.players[0].items.findIndex((it) => it.id === "salts"));
loss = eng.debugMove(loss, "L-DLH");
loss = eng.debugVitals(loss, { hours: 8 });
eng.debugNextRoll("complicated");
const lossSan = loss.players[0].sanity;
const lossMark = loss.log.length;
loss = eng.doAction(loss, "site");
loss = eng.cast(loss, "A", false);
loss = eng.accept(loss);
ok(loss.players[0].sanity === lossSan && !ready(loss) && said(loss, lossMark).includes("Smelling Salts: 2 Sanity loss prevented."), "a −2 loss is cancelled once");

let fail = seat(20, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
fail = eng.useItem(fail, fail.players[0].items.findIndex((it) => it.id === "salts"));
fail = eng.debugMove(fail, "L-DLH");
fail = eng.debugVitals(fail, { hours: 8 });
eng.debugNextRoll("failure");
const failSan = fail.players[0].sanity;
fail = eng.doAction(fail, "site");
fail = eng.cast(fail, "A", false);
fail = eng.accept(fail);
ok(fail.players[0].sanity === failSan - 3 && ready(fail), "a −3 loss is taken and the salts stay readied");

let brandy = seat(21, "smuggler", "sg-wherry", ["sg-tide", "sg-customs"], "Mrs. Nell Tarrant");
brandy = eng.useItem(brandy, brandy.players[0].items.findIndex((it) => it.id === "brandy"));
brandy = eng.debugDrawEncounter(brandy, "tc1");
ok(eng.previewRoll(brandy, "A", false).against.includes("Ship's Brandy: −1"), "the next test shows Ship's Brandy: −1");

let cab = seat(22, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
const cabMark = cab.log.length;
cab = eng.confirmTravel(cab, "L-TC1", true, true);
ok(uses(cab, "pass") === 2 && said(cab, cabMark).includes("Hansom Pass: the cab is free"), "a covered cab spends one Hansom Pass");

const veil = eng.debugEndVoyage(seat(23, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury"));
ok(veil.screen === "epilogue" && veil.result?.veil === true && veil.result?.defeat !== true && src.includes("THE VEIL HOLDS"), "End voyage shows THE VEIL HOLDS");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.359 check passed");
await server.close();
