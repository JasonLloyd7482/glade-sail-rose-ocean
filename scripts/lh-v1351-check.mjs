import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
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

ok(src.includes('const VER = "1.351"'), "edition is 1.351");
ok(root.includes('const APP_NAME = "London Horror v1.351"'), "tab is 1.351");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.351"') && root.includes('g.displayVersion==="1."+"350"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.351 through 1.326");
ok(src.includes('v === "1." + "350"') && src.includes('v === "1." + "326"'), "loader keeps 1.350 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, stamps still from the edition");
ok(!book.includes("Sanity loss prevented") && !book.includes("Smelling Salts"), "the booklet was not given Salts text");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.351", "new games show 1.351 and still save as version 1");
ok(play.includes('? "readied"') && play.includes("Smelling Salts · readied"), "pockets say readied, including after the bottle is gone");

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
  return eng.useItem(g, g.players[0].items.findIndex((it) => it.id === "salts"));
}

let med = seat(3, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
const beforeUses = uses(med, "salts");
med = readySalts(med);
ok(beforeUses === 2 && uses(med, "salts") === 1 && ready(med), "using the salts readies them and spends one");
const againMark = med.log.length;
const again = eng.useItem(med, med.players[0].items.findIndex((it) => it.id === "salts"));
ok(uses(again, "salts") === 1 && ready(again) && said(again, againMark).includes("Your salts are already ready."), "a second Use while readied spends nothing and says so");

let quiet = eng.debugVitals(again, { hours: 8 });
eng.debugNextRoll("full");
const quietMark = quiet.log.length;
const quietSan = quiet.players[0].sanity;
quiet = eng.doAction(quiet, "site");
quiet = eng.cast(quiet, "A", false);
quiet = eng.accept(quiet);
ok(quiet.players[0].sanity === quietSan && ready(quiet) && !said(quiet, quietMark).includes("Smelling Salts:"), "a full success with no Sanity cost leaves the salts readied");

let plain = seat(31, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
plain = eng.debugVitals(plain, { hours: 8 });
eng.debugNextRoll("full");
const plainSan = plain.players[0].sanity;
plain = eng.doAction(plain, "site");
plain = eng.cast(plain, "A", false);
plain = eng.accept(plain);
ok(plain.players[0].sanity === plainSan - 1 && !ready(plain), "without the salts, the first Testimony of the day still costs 1 Sanity");

const walk = cards.ENCOUNTERS.find((c) => c.title === "Sixpence for a Name");
let one = readySalts(seat(15, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
eng.debugNextRoll("complicated");
one = eng.debugDrawEncounter(one, walk.id);
const oneMark = one.log.length;
const oneSan = one.players[0].sanity;
one = eng.cast(one, "B", false);
one = eng.accept(one);
const oneSaid = said(one, oneMark);
ok(one.players[0].sanity === oneSan && !ready(one) && oneSaid.includes("Smelling Salts: 1 Sanity loss prevented.") && oneSaid.split("Smelling Salts:").length === 2, "a 1-point loss is cancelled with one line");

const patient = cards.ENCOUNTERS.find((c) => c.title === "The Patient Who Knows Your Name");
let rose = readySalts(seat(32, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
rose = eng.debugVitals(rose, { sanity: 9, hours: 8 });
eng.debugNextRoll("complicated");
rose = eng.debugDrawEncounter(rose, patient.id);
const roseMark = rose.log.length;
rose = eng.cast(rose, "A", false);
rose = eng.accept(rose);
const roseSaid = said(rose, roseMark);
ok(rose.players[0].sanity === 9 && !ready(rose) && roseSaid.includes("Smelling Salts: 1 Sanity loss prevented.") && !/ −1 Sanity/.test(roseSaid), "a −1 that also grants Testimony does not still fall");

let loss = readySalts(seat(4, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
loss = eng.debugMove(loss, "L-DLH");
loss = eng.debugVitals(loss, { hours: 8 });
eng.debugNextRoll("complicated");
const lossMark = loss.log.length;
const lossSan = loss.players[0].sanity;
loss = eng.doAction(loss, "site");
loss = eng.cast(loss, "A", false);
loss = eng.accept(loss);
const lossSaid = said(loss, lossMark);
ok(loss.players[0].sanity === lossSan && !ready(loss) && lossSaid.includes("Smelling Salts: 2 Sanity loss prevented.") && lossSaid.split("Smelling Salts:").length === 2, "Descend's −2 is cancelled once");

let fail = readySalts(seat(5, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
fail = eng.debugMove(fail, "L-DLH");
fail = eng.debugVitals(fail, { hours: 8 });
eng.debugNextRoll("failure");
const failSan = fail.players[0].sanity;
fail = eng.doAction(fail, "site");
fail = eng.cast(fail, "A", false);
fail = eng.accept(fail);
ok(fail.players[0].sanity === failSan - 3 && ready(fail) && !said(fail, 0).includes("Smelling Salts:"), "a −3 loss is taken in full and the salts stay readied");

let alone = readySalts(seat(6, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
alone.players[0].companion = null;
alone = eng.debugMove(alone, "L-DLH");
alone = eng.debugVitals(alone, { hours: 8 });
eng.debugNextRoll("complicated");
const aloneSan = alone.players[0].sanity;
alone = eng.doAction(alone, "site");
alone = eng.cast(alone, "A", false);
alone = eng.accept(alone);
ok(alone.players[0].sanity === aloneSan - 3 && ready(alone), "being alone turns the printed −2 into 3, so the salts wait");

let zero = readySalts(seat(7, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
zero = eng.debugVitals(zero, { sanity: 0 });
zero = eng.debugMove(zero, "L-DLH");
zero = eng.debugVitals(zero, { hours: 8 });
eng.debugNextRoll("complicated");
const zeroMark = zero.log.length;
zero = eng.doAction(zero, "site");
zero = eng.cast(zero, "A", false);
zero = eng.accept(zero);
ok(zero.players[0].sanity === 0 && ready(zero) && !said(zero, zeroMark).includes("Smelling Salts:"), "Sanity already at 0 does not spend the salts");

let low = readySalts(seat(33, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
low = eng.debugVitals(low, { sanity: 2 });
low = eng.debugMove(low, "L-DLH");
low = eng.debugVitals(low, { hours: 8 });
eng.debugNextRoll("failure");
const lowSan = low.players[0].sanity;
low = eng.doAction(low, "site");
low = eng.cast(low, "A", false);
low = eng.accept(low);
ok(low.players[0].sanity === lowSan && !ready(low) && said(low, 0).includes("Smelling Salts: 2 Sanity loss prevented."), "a hit that would only drop Sanity by 2 is cancelled whole");

let morning = readySalts(seat(19, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
const morningUses = uses(morning, "salts");
const morningSan = morning.players[0].sanity;
morning = eng.debugTriggerNight(morning);
ok(morning.modal?.kind === "fork", "the night offers Sleep");
morning = eng.fork(morning, "watch-sleep");
morning = eng.readAndRise(morning);
ok(morning.day === 2 && ready(morning) && uses(morning, "salts") === morningUses && morning.players[0].sanity === morningSan, "a quiet Sleep does not spend the salts or Sanity");
if (morning.modal?.kind === "dawn") morning = eng.dismissDawn(morning);
const wakeMark = morning.log.length;
morning = eng.useItem(morning, morning.players[0].items.findIndex((it) => it.id === "salts"));
ok(uses(morning, "salts") === morningUses && ready(morning) && said(morning, wakeMark).includes("Your salts are already ready."), "the next morning Use still does not spend a charge");

let spent = readySalts(seat(34, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane"));
eng.debugNextRoll("complicated");
spent = eng.debugDrawEncounter(spent, walk.id);
spent = eng.cast(spent, "B", false);
spent = eng.accept(spent);
ok(!ready(spent) && uses(spent, "salts") === 1, "cancelling a loss leaves the remaining use");
spent = eng.useItem(spent, spent.players[0].items.findIndex((it) => it.id === "salts"));
ok(!spent.players[0].items.some((it) => it.id === "salts") && ready(spent), "the last use leaves the bottle readied after the row would have gone");

let old = seat(8, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
old.players[0].flags.push("salts");
old.players[0].xp = 0;
old.displayVersion = "1.350";
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.players[0].flags.includes("salts") && loaded.players[0].xp === 0 && loaded.version === 1 && loaded.displayVersion === "1.350", "a v1.350 save keeps the readied salts");
let kept = eng.debugMove(loaded, "L-DLH");
kept = eng.debugVitals(kept, { hours: 8 });
eng.debugNextRoll("complicated");
const keptSan = kept.players[0].sanity;
kept = eng.doAction(kept, "site");
kept = eng.cast(kept, "A", false);
kept = eng.accept(kept);
ok(kept.players[0].sanity === keptSan && !kept.players[0].flags.includes("salts"), "that old flag cancels the next 2-point loss");

await server.close();
if (fails) {
  console.error(`v1.351 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.351 check passed");
