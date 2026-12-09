import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const rng = await server.ssrLoadModule("/src/game/rng.ts");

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
const ALT = "A weathered Thames smuggler in a damp oilskin and knitted cap, a coil of rope over one shoulder, a scar on her cheek.";
const QUICK = "Training Investigation, Forensics, Medicine, Navigation, Ancient Languages or Occult Rituals costs you 1 Experience less (minimum 1; never more than 1 Experience off from all sources).";
const FLOOR = "If a Calling would start with no Experience, it starts with 2.";
const TRAITS_LINE = "Band I is a modest gift or trouble; Band II is stronger. Training is spending Experience to raise a Skill.";
const LOCK_TAIL = "The Smuggler starts at Perception 7 and Streetwise 4.";
const DROP = "The Smuggler you were making can no longer be finished. Start a new investigator from the beginning.";

ok(app.includes('const VER = "1.332"'), "edition source is 1.332");
ok(root.includes('const APP_NAME = "London Horror v1.332"'), "tab is 1.332");
ok((app.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.332"') && root.includes('g.displayVersion==="1."+"331"') && root.includes('g.displayVersion==="1."+"330"') && root.includes('g.displayVersion==="1."+"329"'), "boot keeps 1.332, 1.331, 1.330 and 1.329");
ok(app.includes('v === "1." + "331"') && app.includes('v === "1." + "330"') && app.includes('v === "1." + "329"'), "loader keeps 1.331, 1.330 and 1.329");
ok(book.includes(FLOOR), "page 3 has the floor line");
ok(book.includes("Wily Thames Smuggler"), "the callings list names the Smuggler");
ok(!book.includes("The Smuggler now starts"), "the now-starts line is not in the booklet");
ok(!book.includes("What's new") && !app.includes("What's new"), "there is no What's new panel");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "every page stamps the edition from the version");
ok(people.QUICK_STUDY_TEXT === QUICK, "Quick Study text is the named sentence");
ok(people.TRAITS.filter((t) => t.name === "Quick Study").every((t) => t.text === QUICK), "every Quick Study boon uses that sentence");
ok(existsSync("public/portraits/smuggler.jpg"), "smuggler portrait file is present");
ok(people.PORTRAIT.smuggler === "/portraits/smuggler.jpg", "portrait path");
ok(people.PORTRAIT_ALT.smuggler === ALT, "portrait alt text");
ok(app.includes(ALT) || app.includes("PORTRAIT_ALT"), "calling step can show the alt");
ok(app.includes(TRAITS_LINE) && app.includes(LOCK_TAIL), "traits screen lines");
ok(eng.SMUGGLER_DRAFT_RETIRED === DROP, "retired draft message");

const XP = {
  scholar: 4, inspector: 4, surgeon: 4, vicar: 4, occultist: 4, urchin: 2, reporter: 2, officer: 2, medium: 2,
  antiquarian: 4, apothecary: 4, agent: 2, keeper: 2, smuggler: 2, darling: 4, novelist: 2, barrister: 4, siren: 2,
  strongman: 6, captain: 2, aristocrat: 6,
};
for (const p of people.PROFESSIONS) {
  const got = eng.professionXp(p);
  ok(got === XP[p.id], `${p.id} start XP ${got} (wanted ${XP[p.id]})`);
}

const prof = people.PROF_BY_ID.smuggler;
ok(prof.sample === "Mrs. Nell Tarrant" && prof.star === false && people.callingStars("smuggler") === 2, "name, no beginner tag, two stars");
ok(prof.purse === 6 && prof.income === 3 && prof.start === "L-DL3", `purse ${prof.purse} income ${prof.income} start ${prof.start}`);
ok(prof.stats.STR === 6 && prof.stats.CHA === 5 && prof.stats.LOR === 5 && prof.stats.PER === 7 && prof.stats.INT === 5 && prof.stats.WIL === 4, "primaries");
ok(prof.skills.streetwise === 4 && prof.skills.stealth === 2 && prof.skills.navigation === 2 && prof.skills.survival === 1 && prof.skills.deception === 1, "skills");
ok(!JSON.stringify(people.PROFESSIONS).includes("Sal Hughes"), "a new calling list has no Sal Hughes");
ok(people.PROF_BY_ID.apothecary.sample === "Mr. Cornelius Wren" && eng.professionXp(people.PROF_BY_ID.apothecary) === 4 && people.PROF_BY_ID.apothecary.purse === 4 && people.PROF_BY_ID.apothecary.income === 2, "apothecary live line, new default name");

let draft = eng.fresh(3);
draft = eng.patch(draft, { playerCount: 1 });
draft = eng.beginCreation(draft);
draft = eng.draftProf(draft, "smuggler");
ok(draft.draft.xp === 2, `before a past, start XP is ${draft.draft.xp}`);
ok(draft.draft.backOptions.join(",") === "sg-wherry,sg-tally,missionary,ur-scholar", "four pasts");
const own = people.TRAITS.filter((t) => t.calling === "smuggler");
ok(own.filter((t) => t.kind === "boon").length === 5 && own.filter((t) => t.kind === "bane").length === 5, "5 boons and 5 banes");
ok(own.filter((t) => t.kind === "boon" && t.band === 1).length === 3 && own.filter((t) => t.kind === "boon" && t.band === 2).length === 2, "boon bands");
ok(own.filter((t) => t.kind === "bane" && t.band === 1).length === 3 && own.filter((t) => t.kind === "bane" && t.band === 2).length === 2, "bane bands");
ok(!own.some((t) => t.name === "Pack Mule"), "Pack Mule is not on her list");
ok(own.filter((t) => t.kind === "boon").every((t) => !people.focusLocked("smuggler", t)), "no boon names Perception or Streetwise");
ok(!people.focusLocked("smuggler", own.find((t) => t.id === "sg-tide")), "Navigation is open");
const alone = people.traitHint("smuggler", [], "sg-quick");
ok(alone === "You can't take this: A Band II Boon needs a Band II Bane.", `quick study alone (${alone})`);
ok(people.traitHint("smuggler", [], "sg-patter") === "You can't take this: A Band II Boon needs a Band II Bane.", "patter alone");
ok(people.canTakeTrait("smuggler", ["sg-excise"], "sg-quick") && people.canTakeTrait("smuggler", ["sg-marked"], "sg-patter"), "band II pairs pass");
const nav = people.trainOffer("smuggler", ["sg-quick"], "navigation", 2);
ok(nav.cost === 2 && nav.named && !nav.barred, `navigation 2 → 3 costs 1 less (${nav.cost})`);
const street = people.trainOffer("smuggler", ["sg-quick"], "streetwise", 4);
ok(street.barred && street.cost === 5, `streetwise struck (${street.barred}, ${street.cost})`);
const capNav = people.trainOffer("captain", ["cp-quick"], "navigation", 3);
ok(capNav.barred && capNav.cost === 4, `captain navigation stays struck (${capNav.barred}, ${capNav.cost})`);

function born(seed, id, past, traits, name = "Nell") {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  for (const t of traits) g = eng.draftTrait(g, t);
  return eng.confirmInvestigator(g);
}
function seat(seed, id, past, traits, name = "Nell") {
  let g = born(seed, id, past, traits, name);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

const blank = born(4, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"], "");
const b = blank.players[0];
ok(b.name === "Mrs. Nell Tarrant", `blank name becomes ${b.name}`);
ok(b.maxSanity === 10 && b.sanity === 10 && b.maxHealth === 12, `SAN ${b.sanity}/${b.maxSanity} HP ${b.health}/${b.maxHealth}`);
ok(b.xp === 2 && b.shillings === 6, `xp ${b.xp} purse ${b.shillings}`);
ok((b.skills.navigation ?? 0) === 3 && (b.skills.survival ?? 0) === 2 && (b.skills.deception ?? 0) === 0 && b.evidence.C === 1, "wherry-girl shifts");
ok(!b.items.some((i) => i.id === "compass"), "no pocket compass");

const miss = born(5, "smuggler", "missionary", ["sg-tide", "sg-customs"]).players[0];
ok(miss.stats.WIL === 5 && miss.maxSanity === 11 && miss.stats.CHA === 4 && (miss.skills.ancient ?? 0) === 1 && miss.items.some((i) => i.id === "holy") && miss.xp === 2, "missionary moves WIL and SAN, XP stays 2");

const tally = born(6, "smuggler", "sg-tally", ["sg-face", "sg-rent"]).players[0];
ok(tally.stats.LOR === 6 && (tally.skills.stealth ?? 0) === 1 && tally.shillings === 9 && tally.xp === 2, `tally LOR ${tally.stats.LOR} stealth ${tally.skills.stealth} purse ${tally.shillings}`);

const scholar = born(7, "smuggler", "ur-scholar", ["sg-wherry", "sg-customs"]).players[0];
ok(scholar.stats.INT === 6 && (scholar.skills.deception ?? 0) === 0 && scholar.evidence.F === 1 && scholar.xp === 2, "scholar past");

const apo = born(8, "apothecary", "orphan", ["steady", "marked"], "");
ok(apo.players[0].name === "Mr. Cornelius Wren" && apo.players[0].xp === 4 && apo.players[0].shillings === 4, "new apothecary name and live purse");

let pinned = seat(9, "smuggler", "sg-wherry", ["sg-face", "sg-rent"]);
for (const t of own) {
  const had = pinned.players[0].traits.includes(t.id);
  const next = eng.debugPinTrait(pinned, t.id);
  ok(next !== pinned && next.players[0].traits.includes(t.id) !== had, `pin ${t.name}`);
  pinned = next;
}

function rollAt(g, site, stat, skill) {
  const next = eng.debugMove(g, site);
  next.modal = {
    kind: "roll",
    title: "A test",
    flavor: "",
    approaches: [{ id: "A", label: "Try", test: { stat, skill, diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  return eng.previewRoll(next, "A", false);
}
let scored = seat(10, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"]);
const docks = rollAt(scored, "L-DL1", "PER", "stealth");
const shore = rollAt(scored, "L-DL3", "PER", "stealth");
ok(docks.against.some((l) => l.includes("AGAINST YOU · Customs Men Know That Face −1")), `customs at the docks (${docks.against.join(" | ")})`);
ok(!shore.against.some((l) => l.includes("Customs Men Know That Face")), "customs does not print at the Foreshore");
let backed = seat(11, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"]);
const back = rollAt(backed, "L-DL3", "STR", "survival");
ok(back.forYou.some((l) => l.includes("FOR YOU · The Wherry's Back +1")), `wherry (${back.forYou.join(" | ")})`);
let tided = seat(12, "smuggler", "sg-tally", ["sg-tide", "sg-customs"]);
const tide = rollAt(tided, "L-DL3", "INT", "navigation");
ok(tide.forYou.some((l) => l.includes("FOR YOU · Tide-Tables by Heart +1")), `tide tables (${tide.forYou.join(" | ")})`);

function logs(g) {
  return g.log.map((l) => l.text).join("\n");
}
let rent = seat(13, "smuggler", "sg-wherry", ["sg-wherry", "sg-rent"]);
rent = eng.debugMove(rent, "L-DL2");
rent = eng.debugSite(rent, "L-DL2", "tense");
rent = eng.debugTriggerNight(rent);
rent = eng.debugVitals(rent, { shillings: 6, health: 11 });
let guard = 0;
while (guard++ < 20 && !logs(rent).includes("Night lodging")) {
  const m = rent.modal;
  if (m?.kind === "fork") {
    const sleep = m.options.find((o) => o.id === "watch-sleep" && !o.blocked) ?? m.options.find((o) => !o.blocked);
    rent = eng.fork(rent, sleep.id);
  } else rent = eng.advanceNight(rent);
}
ok(logs(rent).includes("Rent for the Quay −1s"), "rent prints on a free rookery bed");
ok(rent.players[0].shillings === 5, `rent takes 1s (${rent.players[0].shillings})`);
let paid = seat(14, "smuggler", "sg-wherry", ["sg-wherry", "sg-rent"]);
paid = eng.debugMove(paid, "L-MB1");
paid = eng.debugVitals(paid, { shillings: 6 });
paid = eng.debugTriggerNight(paid);
guard = 0;
while (guard++ < 20 && !logs(paid).includes("Night lodging")) {
  const m = paid.modal;
  if (m?.kind === "fork") {
    const sleep = m.options.find((o) => o.id === "watch-sleep" && !o.blocked) ?? m.options.find((o) => !o.blocked);
    paid = eng.fork(paid, sleep.id);
  } else paid = eng.advanceNight(paid);
}
ok(logs(paid).includes("Pays 1s for the bed") && !logs(paid).includes("Rent for the Quay"), "a paid lodging does not trigger rent");

function river(g, to) {
  const plan = eng.plans(g, false).find((pl) => pl.site === to && pl.legs.some((l) => l.type === "river"));
  return plan ?? null;
}
let cut = seat(15, "smuggler", "sg-wherry", ["sg-wherry", "sg-excise"]);
cut = eng.debugMove(cut, "L-DL1");
const first = river(cut, "L-SB1");
ok(first && first.hours === 2, `first river leg is +1 Hr (${first?.hours})`);
cut = eng.confirmTravel(cut, "L-SB1", false, false);
ok(logs(cut).includes("Excise Cutter +1 Hr") && !logs(cut).includes("Excise Cutter +2 Hr"), "excise prints +1 Hr");
const second = river(cut, "L-DL1");
ok(second && second.hours === 1, `the next river leg this Act is not tolled (${second?.hours})`);
cut = eng.debugVitals(cut, { terror: 10 });
const still = river(cut, "L-DL1");
ok(still && still.hours === 1 && !logs(cut).includes("+2 Hr"), "terror 10 does not retoll a leg already stopped");
cut = eng.debugJump(cut, 4, "day");
cut = eng.keepCommission(cut, null);
if (cut.modal?.kind === "dawn") cut = eng.dismissDawn(cut);
cut = eng.debugVitals(cut, { terror: 10, hours: 7 });
cut = eng.debugMove(cut, "L-DL1");
const nextAct = river(cut, "L-SB1");
ok(nextAct && nextAct.hours === 3, `next Act at Terror 10 is +2 Hr (${nextAct?.hours})`);
cut = eng.confirmTravel(cut, "L-SB1", false, false);
ok(logs(cut).includes("Excise Cutter +2 Hr"), "the +2 Hr line prints");

let debt = seat(16, "smuggler", "sg-tally", ["sg-face", "sg-debt"]);
debt = eng.debugMove(debt, "L-SB1");
debt = eng.doAction(debt, "market");
ok(logs(debt).includes("In Debt +1s"), "in debt prints at London Bridge Terminus");
ok(eng.reagentCost(debt) === 3, `reagent is +1s (${eng.reagentCost(debt)})`);
debt = eng.debugMove(debt, "L-SB2");
const hall = eng.reagentCost(debt);
ok(hall === eng.reagentCost(eng.debugMove(seat(16, "smuggler", "sg-tally", ["sg-face", "sg-debt"]), "L-SB2")), "borough is a southwark market");
let docksDebt = seat(17, "smuggler", "sg-tally", ["sg-face", "sg-debt"]);
docksDebt = eng.debugMove(docksDebt, "L-DL1");
const before = logs(docksDebt);
docksDebt = eng.doAction(docksDebt, "market");
ok(!logs(docksDebt).slice(before.length).includes("In Debt +1s") && !logs(docksDebt).includes("In Debt +1s"), "in debt does not show in Docks & Limehouse");
ok(eng.reagentCost(docksDebt) === 1, `docks reagent stays the stall price (${eng.reagentCost(docksDebt)})`);

function faceOf(seed) {
  return rng.die(seed, 6).n;
}
const lowSeed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((s) => faceOf(s) <= 2);
const highSeed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((s) => faceOf(s) >= 3);
function markedNight(seed, terror) {
  let g = seat(20 + seed, "smuggler", "sg-wherry", ["sg-wherry", "sg-marked"]);
  g = eng.debugMove(g, "L-DL3");
  g = eng.debugVitals(g, { terror });
  g = eng.debugTriggerNight(g);
  g.seed = seed;
  const m = g.modal;
  if (m?.kind === "fork") {
    const sleep = m.options.find((o) => o.id === "watch-sleep" && !o.blocked) ?? m.options.find((o) => !o.blocked);
    g = eng.fork(g, sleep.id);
  }
  return g;
}
const low = markedNight(lowSeed, 11);
const high = markedNight(highSeed, 11);
ok(logs(low).includes("Marked by the Fog") && logs(low).includes(`A d6 shows ${faceOf(lowSeed)}`), `marked fires on ${faceOf(lowSeed)} at terror 11`);
ok(!logs(high).includes("Fog-Wraith") && !logs(high).includes("wraith"), `a ${faceOf(highSeed)} does not raise a wraith at terror 11`);

let old = seat(30, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"], "Nell Typed");
const saved = old.players[0];
saved.health = 3;
saved.maxHealth = 9;
saved.sanity = 4;
saved.maxSanity = 8;
saved.xp = 6;
saved.shillings = 11;
saved.skills = { navigation: 3, streetwise: 4, stealth: 1 };
saved.items = [{ id: "lantern", uses: 3 }];
saved.traits = [...saved.traits, "no-such-trait"];
old.displayVersion = "1.331";
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
const lp = loaded.players[0];
ok(lp.name === "Nell Typed" && lp.health === 3 && lp.maxHealth === 9 && lp.sanity === 4 && lp.maxSanity === 8 && lp.xp === 6 && lp.shillings === 11, "a saved smuggler keeps stats, and a typed name");
ok(lp.skills.navigation === 3 && lp.skills.streetwise === 4 && lp.skills.stealth === 1 && !lp.skills.survival && lp.items[0].id === "lantern", "skills and items are not recalculated");
ok(lp.traits.includes("no-such-trait") && loaded.players.length === 1, "an unknown trait loads and the slot is not empty");
ok(lp.xp === 6, "the floor does not rewrite a loaded Start XP");

old.players[0].name = "Sal" + " Hughes";
const renamed = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(renamed.players[0].name === "Mrs. Nell Tarrant" && renamed.players[0].xp === 6, "Sal Hughes renames once, stats stay");
ok(eng.shownName("smuggler", "Sal" + " Hughes") === "Mrs. Nell Tarrant", "the slot list shows the new name");
const again = eng.renameDefaults(eng.repairLoaded(JSON.parse(JSON.stringify(renamed))));
ok(again.players[0].name === "Mrs. Nell Tarrant", "running the rename again changes nothing");

let apoOld = seat(31, "apothecary", "orphan", ["steady", "marked"], "Solomon" + " Gedge");
apoOld.players[0].xp = 4;
apoOld.players[0].shillings = 4;
apoOld.displayVersion = "1.330";
const apoLoad = eng.repairLoaded(JSON.parse(JSON.stringify(apoOld)));
ok(apoLoad.players[0].name === "Mr. Cornelius Wren" && apoLoad.players[0].xp === 4 && apoLoad.players[0].shillings === 4, "Solomon Gedge renames, stats stay");

let cap = seat(32, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Captain Silas " + "Dunmore");
const capStats = JSON.stringify(cap.players[0].stats);
cap.displayVersion = "1.329";
const capLoad = eng.repairLoaded(JSON.parse(JSON.stringify(cap)));
ok(capLoad.players[0].name === "Captain Josiah Keel" && JSON.stringify(capLoad.players[0].stats) === capStats, "Silas Dunmore renames, captain stats stay");

for (const v of ["1.329", "1.330", "1.331"]) {
  const g = seat(40, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Josiah");
  const snap = JSON.stringify({ xp: g.players[0].xp, stats: g.players[0].stats, skills: g.players[0].skills, shillings: g.players[0].shillings });
  g.displayVersion = v;
  const back = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  const now = JSON.stringify({ xp: back.players[0].xp, stats: back.players[0].stats, skills: back.players[0].skills, shillings: back.players[0].shillings });
  ok(now === snap && back.players.length === 1, `a ${v} save loads unchanged`);
}

const oldDraft = { screen: "create", displayVersion: "1.331", draft: { professionId: "smuggler" } };
const otherDraft = { screen: "create", displayVersion: "1.331", draft: { professionId: "captain" } };
const liveDraft = { screen: "create", displayVersion: "1.332", draft: { professionId: "smuggler" } };
const finished = { screen: "play", displayVersion: "1.331", draft: { professionId: "smuggler" } };
ok(eng.retiredSmugglerDraft(oldDraft) && !eng.retiredSmugglerDraft(otherDraft) && !eng.retiredSmugglerDraft(liveDraft) && !eng.retiredSmugglerDraft(finished), "only an unfinished pre-1.332 Smuggler draft is dropped");

await server.close();
if (fails) {
  console.error(`v1.332 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.332 check passed");
