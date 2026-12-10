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
const peopleSrc = readFileSync("src/game/people.ts", "utf8");
const ALT = "A haughty Victorian lady in her fifties in faded silk and jet mourning jewellery, with the ghostly likeness of a powdered-wig ancestor looming behind her.";
const BLURB = "Faded silk and jet. The ancestor behind her has begun to watch the door.";

ok(src.includes('const VER = "1.357"'), "edition is 1.357");
ok(root.includes('const APP_NAME = "London Horror v1.357"'), "tab is 1.357");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.357"') && root.includes('g.displayVersion==="1."+"356"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.357 through 1.326");
ok(src.includes('v === "1." + "356"') && src.includes('v === "1." + "326"'), "loader keeps 1.356 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(BLURB) && !book.includes(ALT) && !book.includes("Lady Honoria Ashcombe"), "the booklet was not given Aristocrat text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.357", "new games show 1.357 and still save as version 1");

const prof = people.PROF_BY_ID.aristocrat;
ok(prof.sample === "Lady Honoria Ashcombe" && prof.blurb === BLURB, "the offered name and the blurb are the new ones");
ok(prof.purse === 12 && prof.income === 4 && prof.start === "L-MB2" && eng.professionXp(prof) === 6, "purse, income, start and start XP stay");
ok(prof.stats.STR === 4 && prof.stats.CHA === 7 && prof.stats.LOR === 6 && prof.stats.PER === 5 && prof.stats.INT === 5 && prof.stats.WIL === 5, "stats stay");
ok(prof.passives.map((x) => x.name).join(",") === "The Name Still Opens,Old Money" && prof.rite.name === "The Entail" && prof.strength.id === "s_purse", "The Name Still Opens, Old Money, The Entail and the dawn purse stay");
ok(readFileSync("src/game/engine.ts", "utf8").includes('aristocrat: ["peer", "widowed"]'), "she still has two Pasts");
ok(people.PORTRAIT.aristocrat === "/portraits/aristocrat.jpg" && people.PORTRAIT_ALT.aristocrat === ALT, "the portrait and its alt text are the Aristocrat's");
ok(existsSync("public/portraits/aristocrat.jpg") && readFileSync("public/portraits/aristocrat.jpg").length > 10000, "the attached picture is saved, not a placeholder");
ok(!people.PORTRAIT.occultist && !people.PORTRAIT.novelist, "the Occultist and the Novelist still have no portrait");
ok(people.PORTRAIT.siren === "/portraits/siren.jpg" && people.PORTRAIT.antiquarian === "/portraits/antiquarian.jpg", "the Siren and Antiquarian portraits stay");
ok(play.includes("PORTRAIT_ALT[p.professionId]") && play.includes('uses >= 99 ? "no limit"') && play.includes('id !== "pass"'), "the expanded card captions the alt text, and a cane or lantern row has no Use button");
ok(src.includes('p.id === "aristocrat" ? <p>Starts with: Sword-Cane</p>') && src.includes('prof.id === "aristocrat" && !effect.includes("Starts with: Sword-Cane")'), "the Calling card and the review sheet name the cane");
ok(peopleSrc.includes('bits.push("Starts with: Sword-Cane")'), "Boatswain's Mate keeps its own cane line");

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
const uses = (g, id) => g.players[0].items.find((i) => i.id === id)?.uses ?? 0;
const ready = (g) => g.players[0].flags.includes("salts");
const ids = (g) => g.players[0].items.map((i) => i.id).sort().join(",");

const widow = seat(6, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe");
const wp = widow.players[0];
ok(widow.screen === "play" && ids(widow) === "cane" && uses(widow, "cane") === 99, "Recently Widowed starts with one Sword-Cane");
ok(wp.stats.LOR === 7 && wp.stats.WIL === 4 && wp.site === "L-MB2" && wp.xp === 6 && wp.shillings === prof.purse + prof.income, "Widowed stats, site, start XP and dawn purse stay");
ok(wp.traits.includes("steady") && wp.traits.includes("marked"), "shared traits still take");

const peer = seat(7, "aristocrat", "peer", ["steady", "marked"], "Lady Honoria Ashcombe");
ok(ids(peer) === "cane,letter" && count(peer, "cane") === 1 && count(peer, "letter") === 1, "Second Son of a Peer starts with one Sword-Cane and one Letter");
ok(peer.players[0].stats.STR === 4 && peer.players[0].stats.CHA === 7, "Second Son stats stay");

let fight = seat(8, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe");
fight.sites[fight.players[0].site].manifestation = { id: "wraith", hits: 0 };
fight = eng.doAction(fight, "confront");
const force = eng.previewRoll(fight, "force", false);
const ward = eng.previewRoll(fight, "ward", false);
ok(force.forYou.includes("Sword-cane +1"), "Force it back lists Sword-cane +1");
ok(ward.tested && !ward.forYou.some((l) => l.includes("Sword-cane")) && !ward.against.some((l) => l.includes("Sword-cane")), "another approach does not");

let named = seat(9, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe");
eng.debugNextRoll("full");
named = eng.debugMove(named, "L-MB1");
named = eng.debugDrawEncounter(named, "mb3");
named = eng.cast(named, "B", false);
const nameMark = named.log.length;
const namePurse = named.players[0].shillings;
named = eng.accept(named);
ok(said(named, nameMark).includes("The Name Still Opens: +1 Standing") && said(named, nameMark).includes("Old Money: +1s.") && named.players[0].shillings === namePurse + 1, "The Name Still Opens and Old Money still fire");

let entail = seat(10, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe");
const entailPurse = entail.players[0].shillings;
const entailHand = entail.players[0].commissions.length;
entail = eng.doAction(entail, "rite");
ok(entail.players[0].shillings === entailPurse + 2 && entail.players[0].commissions.length === entailHand + 1, "The Entail still pays 2s and a commission");

let gift = seat(11, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe");
gift = eng.debugTriggerNight(gift);
if (gift.modal?.kind === "fork") gift = eng.fork(gift, "watch-sleep");
if (gift.modal?.kind === "night") {
  gift.players[0].shillings = -2;
  gift = eng.readAndRise(gift);
}
ok(gift.players[0].shillings === 3 && said(gift, 0).includes("old account pays"), "the dawn purse top-up still fires");

const saved = JSON.parse(JSON.stringify(widow));
saved.displayVersion = "1.356";
saved.players[0].name = "Lady Honoria Vane";
saved.players[0].items = [];
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.356" && loaded.players[0].name === "Lady Honoria Vane" && loaded.players[0].xp === wp.xp && !loaded.players[0].items.some((i) => i.id === "cane"), "a v1.356 Aristocrat save keeps her name and gains no cane");

ok(count(seat(12, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill"), "lantern") === 1, "the Antiquarian still starts with one lantern");
ok(count(seat(13, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh"), "salts") === 1, "the Siren still starts with one Salts");
ok(count(seat(14, "reporter", "disgraced", ["steady", "marked"], "Margaret Quill"), "lantern") === 1, "the Reporter still starts with one lantern");
const barrister = seat(15, "barrister", "peer", ["steady", "marked"], "Mr. Crispin Holt");
ok(count(barrister, "letter") === 1 && !barrister.players[0].items.some((i) => i.id === "lantern") && !barrister.players[0].items.some((i) => i.id === "cane"), "the Barrister still has one Letter and no cane");

const captain = seat(16, "captain", "cp-mate", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
ok(count(captain, "cane") === 1 && count(captain, "compass") === 1, "Boatswain's Mate still starts with exactly one Sword-Cane");

let loss = seat(17, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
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

let fail = seat(18, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
fail = eng.useItem(fail, fail.players[0].items.findIndex((it) => it.id === "salts"));
fail = eng.debugMove(fail, "L-DLH");
fail = eng.debugVitals(fail, { hours: 8 });
eng.debugNextRoll("failure");
const failSan = fail.players[0].sanity;
fail = eng.doAction(fail, "site");
fail = eng.cast(fail, "A", false);
fail = eng.accept(fail);
ok(fail.players[0].sanity === failSan - 3 && ready(fail), "a −3 loss is taken and the salts stay readied");

let brandy = seat(19, "smuggler", "sg-wherry", ["sg-tide", "sg-customs"], "Mrs. Nell Tarrant");
brandy = eng.useItem(brandy, brandy.players[0].items.findIndex((it) => it.id === "brandy"));
brandy = eng.debugDrawEncounter(brandy, "tc1");
ok(eng.previewRoll(brandy, "A", false).against.includes("Ship's Brandy: −1"), "the next test shows Ship's Brandy: −1");

let cab = seat(20, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
const cabMark = cab.log.length;
cab = eng.confirmTravel(cab, "L-TC1", true, true);
ok(uses(cab, "pass") === 2 && said(cab, cabMark).includes("Hansom Pass: the cab is free"), "a covered cab spends one Hansom Pass");

let end = eng.debugVitals(seat(21, "aristocrat", "widowed", ["steady", "marked"], "Lady Honoria Ashcombe"), { terror: 15 });
eng.debugNightFace(15);
end = eng.debugTriggerNight(end);
for (let i = 0; i < 12 && end.screen !== "epilogue"; i++) {
  if (end.modal?.kind === "fork") {
    end = eng.fork(end, "watch-sleep");
    continue;
  }
  if (end.modal?.kind === "night") {
    end = eng.readAndRise(end);
    continue;
  }
  break;
}
ok(end.screen === "epilogue" && Array.isArray(end.result?.scores) && end.result.scores.length > 0, "an ending still plays, with scores");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.357 check passed");
await server.close();
