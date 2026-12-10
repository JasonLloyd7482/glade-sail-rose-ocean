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
const engineSrc = readFileSync("src/game/engine.ts", "utf8");
const peopleSrc = readFileSync("src/game/people.ts", "utf8");
const ALT = "A lively young Victorian music-hall performer with a knowing smile, ostrich plumes in her piled ringlets, pearls over a high lace collar and a brocade bodice with ribbon rosettes, lit by a soft limelight.";
const BLURB = "Limelight, and a balcony that applauds whether or not she has sung.";

ok(src.includes('const VER = "1.356"'), "edition is 1.356");
ok(root.includes('const APP_NAME = "London Horror v1.356"'), "tab is 1.356");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.356"') && root.includes('g.displayVersion==="1."+"355"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.356 through 1.326");
ok(src.includes('v === "1." + "355"') && src.includes('v === "1." + "326"'), "loader keeps 1.355 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes(ALT) && !book.includes("Music Hall Siren"), "the booklet was not given Siren text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.356", "new games show 1.356 and still save as version 1");

const prof = people.PROF_BY_ID.siren;
ok(prof.sample === "Miss Delphine Marsh" && prof.blurb === BLURB, "the name and blurb stay");
ok(prof.purse === 6 && prof.income === 3 && prof.start === "L-SB2" && eng.professionXp(prof) === 2, "purse, income, start and start XP stay");
ok(prof.stats.STR === 4 && prof.stats.CHA === 8 && prof.stats.LOR === 4 && prof.stats.PER === 6 && prof.stats.INT === 5 && prof.stats.WIL === 6, "stats stay");
ok(prof.passives.map((x) => x.name).join(",") === "They Lean In,Encore" && prof.rite.name === "The Bow" && prof.weakness.text === "The first Testimony you gain each day costs 1 Sanity.", "Encore, They Lean In and The Bow stay");
ok(engineSrc.includes('siren: ["peer", "rookery"]'), "she still has two Pasts");
ok(people.PORTRAIT.siren === "/portraits/siren.jpg" && people.PORTRAIT_ALT.siren === ALT, "the portrait and its alt text are the Siren's");
ok(existsSync("public/portraits/siren.jpg") && readFileSync("public/portraits/siren.jpg").length > 10000, "the attached picture is saved, not a placeholder");
ok(!people.PORTRAIT.aristocrat, "the Aristocrat still has no portrait");
ok(people.PORTRAIT.medium === "/portraits/medium.jpg" && people.PORTRAIT_ALT.medium.startsWith("A pale young Victorian"), "the Medium's portrait is unchanged");
ok(play.includes("PORTRAIT_ALT[p.professionId]"), "the expanded card captions the alt text");
ok(src.includes('p.id === "medium" || p.id === "siren" ? <p>Starts with: Smelling Salts</p>') && src.includes('(prof.id === "medium" || prof.id === "siren")'), "the Calling card and the review sheet name the salts");
ok(peopleSrc.includes('bits.push("Starts with: Smelling Salts")'), "the Past screen keeps its own salts line");
ok(!engineSrc.includes('if (!p.flags.includes("salts"))'), "the daily cost no longer skips readied salts");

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

const rook = seat(6, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh");
const rp = rook.players[0];
ok(rook.screen === "play" && ids(rook) === "salts" && uses(rook, "salts") === 2, "Born in the Rookery starts with one Smelling Salts, two uses");
ok(rp.stats.STR === 5 && rp.stats.CHA === 8 && rp.site === "L-SB2" && rp.xp === 2 && rp.shillings === prof.purse + prof.income, "Rookery stats, site, start XP and dawn purse stay");
ok(rp.traits.includes("steady") && rp.traits.includes("marked"), "shared traits still take");

const peer = seat(7, "siren", "peer", ["steady", "marked"], "Miss Delphine Marsh");
ok(ids(peer) === "letter,salts" && count(peer, "salts") === 1 && count(peer, "letter") === 1, "Second Son of a Peer starts with one Salts and one Letter");

let used = seat(8, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh");
const useMark = used.log.length;
used = eng.useItem(used, used.players[0].items.findIndex((it) => it.id === "salts"));
ok(ready(used) && uses(used, "salts") === 1 && said(used, useMark).endsWith("Smelling Salts are ready."), "Use readies the salts and the log ends there");

let tax = eng.debugMove(used, "L-MB2");
const taxSan = tax.players[0].sanity;
const taxMark = tax.log.length;
tax = eng.doAction(tax, "site");
ok(tax.players[0].sanity === taxSan && !ready(tax) && uses(tax, "salts") === 1 && said(tax, taxMark).includes("Smelling Salts: 1 Sanity loss prevented."), "readied salts cancel the daily Testimony cost and are spent");

let morning = seat(9, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh");
morning = eng.debugTriggerNight(morning);
if (morning.modal?.kind === "fork") morning = eng.fork(morning, "watch-sleep");
if (morning.modal?.kind === "night") morning = eng.readAndRise(morning);
if (morning.modal?.kind === "dawn") morning = eng.dismissDawn(morning);
ok(morning.day === 2 && !morning.players[0].flags.includes("t-tax"), "the next day the daily cost is due again");
morning = eng.debugMove(morning, "L-MB2");
const bareSan = morning.players[0].sanity;
const bareMark = morning.log.length;
morning = eng.doAction(morning, "site");
ok(morning.players[0].sanity === bareSan - 1 && said(morning, bareMark).includes("first Testimony today costs −1 Sanity"), "without readied salts the first Testimony costs 1 Sanity");

const saved = JSON.parse(JSON.stringify(rook));
saved.displayVersion = "1.355";
saved.players[0].items = saved.players[0].items.filter((i) => i.id !== "salts");
const loaded = eng.repairLoaded(saved);
ok(loaded.version === 1 && loaded.displayVersion === "1.355" && loaded.players[0].xp === rp.xp && !loaded.players[0].items.some((i) => i.id === "salts"), "a v1.355 Siren save loads with no new salts");

const medium = seat(10, "medium", "mesmer", ["steady", "marked"], "Madame Elise Vane");
ok(count(medium, "salts") === 1 && uses(medium, "salts") === 2, "the Medium still starts with one bottle");

let lean = eng.dismissCompanion(seat(11, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh"));
lean = eng.hire(lean, "kit");
ok(lean.players[0].companion?.id === "kit" && lean.players[0].companion.bond === 1, "They Lean In still starts a hired companion at Bond 1");
let plain = eng.dismissCompanion(seat(22, "barrister", "peer", ["steady", "marked"], "Mr. Crispin Holt"));
plain = eng.debugMove(plain, "L-SB2");
plain = eng.hire(plain, "kit");
ok(plain.players[0].companion?.id === "kit" && plain.players[0].companion.bond === 0, "a Calling without They Lean In still hires at Bond 0");

let bow = seat(12, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh");
const bowPurse = bow.players[0].shillings;
const bowSan = bow.players[0].sanity;
bow = eng.doAction(bow, "rite");
ok(bow.players[0].shillings === bowPurse + 2 && (bow.standing.southwark?.[bow.players[0].id] ?? 0) === 1 && bow.players[0].sanity === bowSan, "The Bow pays 2s and 1 Standing, and costs no Sanity below Terror 8");

let high = eng.debugVitals(seat(13, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh"), { terror: 8 });
const highSan = high.players[0].sanity;
high = eng.doAction(high, "rite");
ok(high.players[0].sanity === highSan - 1, "The Bow still costs 1 Sanity at Terror 8");

let encore = seat(14, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh");
eng.debugNextRoll("full");
encore = eng.doAction(encore, "site");
encore = eng.cast(encore, "A", false);
const encoreMark = encore.log.length;
encore = eng.accept(encore);
ok(said(encore, encoreMark).includes("Encore: +1 Standing"), "Encore still grants Standing on a full Charm success");

let clue = eng.debugVitals(seat(15, "antiquarian", "peer", ["steady", "marked"], "Mr. Horace Quill"), { hours: 8 });
ok(count(clue, "lantern") === 1 && people.PORTRAIT.antiquarian === "/portraits/antiquarian.jpg", "the Antiquarian still has one lantern and his portrait");
eng.debugNextRoll("full");
clue = eng.debugDrawEncounter(clue, "eu2");
clue = eng.cast(clue, "A", false);
const clueMark = clue.log.length;
clue = eng.accept(clue);
ok(said(clue, clueMark).includes("The Free Clue: +1 Arcane Evidence."), "The Free Clue still yields Arcane");

let loss = seat(16, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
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

let fail = seat(17, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
fail = eng.useItem(fail, fail.players[0].items.findIndex((it) => it.id === "salts"));
fail = eng.debugMove(fail, "L-DLH");
fail = eng.debugVitals(fail, { hours: 8 });
eng.debugNextRoll("failure");
const failSan = fail.players[0].sanity;
fail = eng.doAction(fail, "site");
fail = eng.cast(fail, "A", false);
fail = eng.accept(fail);
ok(fail.players[0].sanity === failSan - 3 && ready(fail) && !said(fail, 0).includes("Smelling Salts:"), "a −3 loss is taken and the salts stay readied");

let brandy = seat(18, "smuggler", "sg-wherry", ["sg-tide", "sg-customs"], "Mrs. Nell Tarrant");
brandy = eng.useItem(brandy, brandy.players[0].items.findIndex((it) => it.id === "brandy"));
brandy = eng.debugDrawEncounter(brandy, "tc1");
const preview = eng.previewRoll(brandy, "A", false);
ok(preview.against.includes("Ship's Brandy: −1"), "the next test shows Ship's Brandy: −1");

const inspector = seat(19, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Thaddeus Grimshaw");
ok(uses(inspector, "pass") === 3 && play.includes('id !== "pass"') && play.includes('uses >= 99 ? "no limit"'), "a Hansom Pass is 3 uses, with no Use button, and a lantern still says no limit");

let letter = seat(20, "barrister", "peer", ["steady", "marked"], "Mr. Crispin Holt");
eng.debugNextRoll("complicated");
letter = eng.debugMove(letter, "L-MB1");
letter = eng.doAction(letter, "site");
letter = eng.cast(letter, "A", false);
letter = eng.accept(letter);
ok(count(letter, "letter") === 1, "Accept keeps the Letter");

let end = eng.debugVitals(seat(21, "siren", "rookery", ["steady", "marked"], "Miss Delphine Marsh"), { terror: 15 });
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
  if (end.modal?.kind === "dawn") {
    end = eng.dismissDawn(end);
    continue;
  }
  break;
}
ok(end.screen === "epilogue" && Array.isArray(end.result?.scores) && end.result.scores.length > 0, "an ending still plays, with scores");

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.356 check passed");
await server.close();
