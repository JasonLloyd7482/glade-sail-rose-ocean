import { readFileSync } from "node:fs";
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

const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const QUICK = "Training Investigation, Forensics, Medicine, Navigation, Ancient Languages or Occult Rituals costs you 1 Experience less (minimum 1; never more than 1 Experience off from all sources).";
const LINE = "Band I is a modest gift or trouble; Band II is stronger. Training is spending Experience to raise a Skill.";
const GRIP = "+1 to Survival & Tracking scores at Necropolis and Wilderness Sites.";
const UNDOSED = "Undosed −1 (The sealed letter)";

ok(app.includes('const VER = "1.335"'), "edition source is 1.335");
ok(root.includes('const APP_NAME = "London Horror v1.335"'), "tab is 1.335");
ok((app.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.335"') && root.includes('g.displayVersion==="1."+"334"') && root.includes('g.displayVersion==="1."+"329"'), "boot keeps 1.335, 1.334 and 1.329");
ok(app.includes('v === "1." + "334"') && app.includes('v === "1." + "333"'), "loader keeps 1.334 and 1.333");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "every page stamps the edition from the version");
ok(manual.MANUAL_PAGES.length === 8, "booklet is 8 pages");

const page3 = manual.MANUAL_PAGES.find((p) => p.id === 3);
const quickClauses = page3.clauses.filter((c) => c.startsWith("Quick Study"));
ok(quickClauses.length === 2 && quickClauses[0].startsWith("Quick Study never") && quickClauses[1].startsWith("Quick Study only"), "the existing Quick Study clauses stay");
ok(page3.clauses.filter((c) => c === QUICK).length === 1, "page 3 has the Quick Study sentence once");
ok(page3.clauses.includes("If a Calling would start with no Experience, it starts with 2."), "the floor line stays");
ok(!book.includes("Using The Black Vial counts as that day's dose.") && !book.includes("Undosed"), "the booklet does not describe Undosed, so no vial sentence was added");

const at = app.indexOf("data-traits-line");
ok((app.match(/data-traits-line/g) ?? []).length === 1 && app.includes(LINE), "the explainer is one shared line");
ok(!app.slice(Math.max(0, at - 180), at).includes("smuggler"), "the explainer is not behind a Smuggler check");
ok(app.indexOf(LINE) < app.indexOf("Choose 1 Boon and 1 Bane"), "the explainer sits above the lists");

const grip = people.TRAITS.find((t) => t.id === "ap-grip");
ok(grip.name === "Gatherer's Grip" && grip.text === GRIP && !grip.text.includes("Strength"), "grip text has no Strength");
ok(!people.focusLocked("apothecary", grip) && (grip.names ?? []).every((n) => n.skill === "survival"), "grip still names only Survival");

function born(seed, id, past, traits, name = "Cornelius") {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  for (const t of traits) g = eng.draftTrait(g, t);
  return eng.confirmInvestigator(g);
}
function seat(seed, id, past, traits, name) {
  let g = born(seed, id, past, traits, name);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function peek(g, stat, skill) {
  const snap = JSON.parse(JSON.stringify(g));
  snap.modal = {
    kind: "roll",
    title: "A test",
    flavor: "",
    approaches: [{ id: "A", label: "Try", test: { stat, skill, diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  return eng.previewRoll(snap, "A", false);
}

let mud = seat(4, "apothecary", "ap-porter", ["ap-unlicensed", "ap-grip"]);
mud = eng.debugMove(mud, "L-DL3");
mud = eng.debugSite(mud, "L-DL3", "tense");
mud = eng.debugVitals(mud, { hours: 6 });
mud = eng.doAction(mud, "site");
const work = mud.modal?.approaches?.find((a) => a.label === "Work the mud");
ok(!!work && work.test?.stat === "PER" && work.test?.skill === "survival", "Work the mud is Perception + Survival & Tracking");
const shore = eng.previewRoll(mud, work?.id ?? "A", false);
ok(shore.forYou.some((l) => l === "FOR YOU · Gatherer's Grip +1"), `grip on the foreshore (${shore.forYou.join(" | ")})`);
mud.modal = null;
mud = eng.debugMove(mud, "L-WC2");
const hospital = peek(mud, "PER", "survival");
ok(!hospital.forYou.some((l) => l.includes("Gatherer's Grip")) && !hospital.against.some((l) => l.includes("Gatherer's Grip")), "no grip line away from necropolis and wilderness");

const fresh = born(2, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "");
const p0 = fresh.players[0];
ok(p0.name === "Mr. Cornelius Wren" && p0.maxHealth === 12 && p0.maxSanity === 11 && p0.shillings === 11 && p0.xp === 2, "porter still moves the live line, and the blank name stays");
ok(eng.professionXp(people.PROF_BY_ID.apothecary) === 2 && people.PROF_BY_ID.apothecary.purse === 8 && people.PROF_BY_ID.apothecary.income === 3, "calling purse, income and start XP stay");

let dose = seat(8, "apothecary", "ap-hedge", ["ap-tick", "ap-latin"]);
const beforeR = dose.players[0].reagents;
const beforeS = dose.players[0].sanity;
const open = peek(dose, "WIL");
ok(open.against.some((l) => l === UNDOSED), `undosed before a dose (${open.against.join(" | ")})`);
dose = eng.doAction(dose, "rite");
ok(dose.players[0].reagents === beforeR + 2 && dose.players[0].sanity === beforeS - 1 && dose.players[0].used.rite, `vial gives +2 reagents and −1 sanity (${dose.players[0].reagents}, ${dose.players[0].sanity})`);
const after = peek(dose, "WIL");
ok(!after.against.some((l) => l.includes("Undosed")), "the vial clears Undosed for the day");
const reagents = dose.players[0].reagents;
const sanity = dose.players[0].sanity;
dose = eng.doAction(dose, "rite");
ok(dose.players[0].reagents === reagents && dose.players[0].sanity === sanity, "the vial is once an Act");
dose = eng.debugJump(dose, 2, "day");
dose = eng.keepCommission(dose, null);
if (dose.modal?.kind === "dawn") dose = eng.dismissDawn(dose);
const nextDay = peek(dose, "WIL");
ok(nextDay.against.some((l) => l === UNDOSED), "the next day, with no dose, Undosed returns");

let laud = seat(9, "apothecary", "ap-hedge", ["ap-tick", "ap-latin"]);
laud = eng.debugGiveItem(laud, "laudanum");
const idx = laud.players[0].items.findIndex((i) => i.id === "laudanum");
laud = eng.useItem(laud, idx);
const dosed = peek(laud, "WIL");
ok(laud.players[0].flags.includes("dosed-today") && !dosed.against.some((l) => l.includes("Undosed")), "laudanum still clears Undosed");

let old = seat(11, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "Typed Wren");
old.players[0].xp = 4;
old.players[0].shillings = 4;
old.players[0].skills = { medicine: 3, occult: 2 };
old.displayVersion = "1.334";
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.players[0].name === "Typed Wren" && loaded.players[0].xp === 4 && loaded.players[0].shillings === 4 && loaded.players[0].skills.occult === 2, "a v1.334 save loads unchanged, typed name kept");
old.players[0].name = "Solomon" + " Gedge";
const renamed = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(renamed.players[0].name === "Mr. Cornelius Wren" && renamed.players[0].xp === 4, "Solomon Gedge renames once, stats stay");

await server.close();
if (fails) {
  console.error(`v1.335 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.335 check passed");
