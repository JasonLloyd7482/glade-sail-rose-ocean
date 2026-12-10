import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const rng = await server.ssrLoadModule("/src/game/rng.ts");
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
const engine = readFileSync("src/game/engine.ts", "utf8");
const worldSrc = readFileSync("src/game/world.ts", "utf8");
const SLIP = "At Terror 10 and above, a natural 12 also lets the city slip. The test fails as usual, and one more thing happens: your next test is at a disadvantage, you lose 2 Sanity, you lose 1 Standing here, or the World Imperative's next page opens. The Gothic Novelist's weakness lets the city slip on a natural 12 at any Terror.";
const MIRROR = "Once per Day, when the city slips, the mirror takes it: the roll still fails, but nothing else goes wrong.";
const WEAK = "Your weakness: a natural 12 lets the city slip.";
const HIGH = "A natural 12 at Terror 10 or more. The city slips.";
const BOOK = "Material for the book: +1 XP.";
const STRONG = "The first time each day you gain Standing or a Contact, or grow a Bond, gain 1 XP.";

ok(src.includes('const VER = "1.361"'), "edition is 1.361");
ok(root.includes('const APP_NAME = "London Horror v1.361"'), "tab is 1.361");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.361"') && root.includes('g.displayVersion==="1."+"360"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.361 through 1.326");
ok(src.includes('v === "1." + "360"') && src.includes('v === "1." + "326"'), "loader keeps 1.360 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.361", "new games show 1.361 and still save as version 1");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, one stamp from the edition");
ok(manual.MANUAL_PAGES.find((p) => p.id === 7).rules.includes(SLIP) && book.split(SLIP).length === 2, "the Terror page has the one new line");
ok(!engine.includes("Reality Glitch") && !worldSrc.includes("Reality Glitch") && !book.includes("Reality Glitch") && !play.includes("Reality Glitch") && !src.includes("Reality Glitch"), "Reality Glitch is not in the game text");
ok(!engine.includes("The day misfires.") && !engine.includes("Glitch:"), "the old misfire and Glitch lines are gone");

const novelist = people.PROF_BY_ID.novelist;
const occultist = people.PROF_BY_ID.occultist;
const smuggler = people.PROF_BY_ID.smuggler;
ok(novelist.strength.text === STRONG && novelist.strength.id === "s_journal_xp", "her strength text is unchanged");
ok(src.includes('prof.strength.id === "s_journal_xp"') && src.includes("Material for the book. ") && src.includes(">Strength.</span>") && src.includes(">Weakness.</span>"), "the card and the review name Strength, Weakness, and Material for the book");
ok(src.includes("{prof.strength.text}") && src.includes("{prof.weakness.text}"), "the lines are read from the same text, not copied");
ok(play.includes('prof?.strength.id === "s_journal_xp"') && play.includes(">Strength.</span>") && play.includes(">Weakness.</span>") && play.includes("Face down. The weakness is already at work.") && play.includes("Look, and lose 1 Sanity"), "the opened Sheet uses the same words, and Look still waits");
ok(occultist.strength.text && smuggler.strength.text && occultist.strength.text !== STRONG && smuggler.weakness.text !== novelist.weakness.text, "the Occultist and the Smuggler keep their own texts");
ok(world.RELICS.find((r) => r.id === "mirror").text === MIRROR, "the Mirror says the city slip in plain words");
ok(play.includes('uses >= 99 ? "always on"') && !play.includes("no limit") && !src.includes("no limit") && play.includes('id !== "pass" && uses < 99'), "unlimited rows say always on, and the Pass still has no Use");
ok(engine.includes('lines.push("Ship\'s Brandy: −1")') && engine.includes("Smelling Salts: ") && src.includes("THE VEIL HOLDS"), "Brandy, Salts, and the veil heading stay");

function seat(seed, id, past, traits, name) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  g = eng.draftStep(g, "temper");
  for (const t of traits) g = eng.draftTrait(g, t);
  const drafted = g.players.length;
  const before = g.players[0]?.sanity;
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return { g, drafted, before };
}
function seedFor(n) {
  for (let s = 1; s < 400000; s++) {
    const face = rng.d12(s);
    if (face.n !== 12) continue;
    if (rng.int(face.seed, 4).n === n) return s;
  }
  throw new Error(`no seed for slip ${n}`);
}
function roll12(g, seed) {
  g = eng.debugDrawEncounter(g, "tc2");
  g.seed = seed;
  return eng.cast(g, "A", false);
}

const made = seat(6, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury");
const widow = made.g;
const wp = widow.players[0];
ok(widow.screen === "play" && !wp.revealed && wp.sanity === wp.maxSanity && made.drafted === 0, "creation charges no Sanity and does not open the letter");
const opened = eng.reveal(widow);
ok(opened.players[0].revealed && opened.players[0].sanity === wp.maxSanity - 1, "in play, Look still costs 1 Sanity and reveals");

const seeds = [0, 1, 2, 3].map(seedFor);
let low = seat(21, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
low = eng.debugVitals(low, { terror: 4 });
const weakRoll = roll12(low, seeds[0]);
ok(weakRoll.modal.view.die === 12 && weakRoll.modal.view.glitch === WEAK, "a Novelist natural 12 below Terror 10 names her weakness");
const san0 = weakRoll.players[0].sanity;
const mark0 = weakRoll.log.length;
const slipped = eng.accept(weakRoll);
ok(said(slipped, mark0).includes("The city slips: your next test is disadvantaged.") && slipped.players[0].flags.includes("disadvantage") && slipped.players[0].sanity === san0 - 2, "Accept logs the city slip, disadvantages the next test, and the card's loss is unchanged");

let fog = seat(22, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
fog = eng.debugVitals(fog, { terror: 4 });
fog = roll12(fog, seeds[1]);
const san1 = fog.players[0].sanity;
fog = eng.accept(fog);
ok(fog.players[0].sanity === san1 - 4 && said(fog, 0).includes("The city slips: the fog speaks your name. −2 Sanity."), "the fog still costs 2 Sanity on top of the card");

let place = seat(23, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
place = eng.debugVitals(place, { terror: 4 });
place = roll12(place, seeds[2]);
const stood = place.players[0] ? (place.standing?.city?.[place.players[0].id] ?? 0) : 0;
place = eng.accept(place);
ok(said(place, 0).includes("The city slips: this place forgets you. −1 Standing.") && (place.standing.city?.[place.players[0].id] ?? 0) <= stood, "a standing slip still takes standing and does not grant the book");

let page = seat(24, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
page = eng.debugVitals(page, { terror: 4 });
const imp = page.imperatives[0];
const def = cards.IMP_BY_ID[imp.id];
const nextTitle = def.stages[Math.min(def.stages.length - 1, imp.stage + 1)]?.title;
const stageBefore = imp.stage;
page = roll12(page, seeds[3]);
page = eng.accept(page);
ok(said(page, 0).includes(`The city slips: a locked page opens. Next of ${def.name}: ${nextTitle}.`) && page.imperatives[0].stage === stageBefore, "the locked page is still named, and nothing else about it changed");

let high = seat(25, "occultist", "mesmer", ["steady", "marked"], "Mordecai Vetch").g;
high = eng.debugVitals(high, { terror: 10 });
high = roll12(high, seeds[0]);
ok(high.modal.view.die === 12 && high.modal.view.glitch === HIGH, "Terror 10 or more names the city, for any investigator");
let quiet = seat(26, "occultist", "mesmer", ["steady", "marked"], "Mordecai Vetch").g;
quiet = eng.debugVitals(quiet, { terror: 4 });
quiet = roll12(quiet, seeds[0]);
ok(quiet.modal.view.die === 12 && !quiet.modal.view.glitch, "without the weakness, Terror 4 does not slip");
let both = seat(27, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
both = eng.debugVitals(both, { terror: 10 });
both = roll12(both, seeds[0]);
ok(both.modal.view.glitch === HIGH, "at Terror 10 her weakness does not replace the city's line");

let material = seat(11, "novelist", "widowed", ["steady", "marked"], "Mrs. Eleanor Drury").g;
const xp0 = material.players[0].xp;
material = eng.debugStanding(material, 1, 0);
ok(material.players[0].xp === xp0 && !material.players[0].flags.includes("novel-xp"), "Debug Set Standing still grants no book XP");
eng.debugNextRoll("full");
material = eng.debugMove(material, "L-MB1");
material = eng.doAction(material, "site");
material = eng.cast(material, "A", false);
const roseMark = material.log.length;
material = eng.accept(material);
ok(material.players[0].xp === xp0 + 1 && said(material, roseMark).includes(BOOK), "Material for the book still fires once");
eng.debugNextRoll("full");
material = eng.debugDrawEncounter(material, "mb2");
material = eng.cast(material, "A", false);
material = eng.accept(material);
ok(!said(material, roseMark).includes(BOOK) || material.log.filter((e) => e.text === BOOK).length === 1, "a second rise the same day still gives none");

const occult = seat(13, "occultist", "mesmer", ["steady", "marked"], "Mordecai Vetch").g;
eng.debugNextRoll("full");
let ash = eng.debugDrawEncounter(occult, "tc2");
ash = eng.cast(ash, "A", false);
const ashMark = ash.log.length;
ash = eng.accept(ash);
ok(said(ash, ashMark).includes("Names in the Ash: +1 Arcane Evidence."), "Names in the Ash still fires");
eng.debugNextRoll("full");
ash = eng.debugDrawEncounter(ash, "tc2");
ash = eng.cast(ash, "A", false);
ash = eng.accept(ash);
ok(ash.log.filter((e) => e.text.includes("Names in the Ash")).length === 1, "Names in the Ash still fires only once a day");

const saved = JSON.parse(JSON.stringify(widow));
saved.displayVersion = "1.360";
saved.players[0].name = "Mrs. Catherine Lloyd";
saved.players[0].flags = ["novel-xp"];
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.360" && loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.players[0].flags.includes("novel-xp") && loaded.players[0].items.some((i) => i.id === "laudanum"), "a v1.360 save loads unchanged");

const ended = eng.debugEndVoyage(widow);
ok(ended.result?.veil === true && ended.result?.reason === "London endures. You have won.", "End voyage still holds the veil");

const cane = eng.debugGiveItem(widow, "cane");
const compass = eng.debugGiveItem(widow, "compass");
ok(cane.players[0].items.some((i) => i.id === "cane" && i.uses >= 99) && compass.players[0].items.some((i) => i.id === "compass" && i.uses >= 99), "a Sword-Cane and a Pocket Compass are still unlimited");

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.361 check passed");
