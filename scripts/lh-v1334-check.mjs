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
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const ALT = "A lean, mustachioed 1850s apothecary with unlabelled dark bottles in his pocket and a faintly smoking bottle beside him.";
const QUICK = "Training Investigation, Forensics, Medicine, Navigation, Ancient Languages or Occult Rituals costs you 1 Experience less (minimum 1; never more than 1 Experience off from all sources).";
const FLOOR = "If a Calling would start with no Experience, it starts with 2.";
const LOCK_TAIL = "The Apothecary starts at Perception 7, Intelligence 7 and Medicine 3.";
const DROP = "The Apothecary you were making can no longer be finished. Start a new investigator from the beginning.";
const NOW = "The Apothecary now starts with a fuller purse (8s, and Income 3) and 2 Experience rather than 4.";

ok(app.includes('const VER = "1.334"'), "edition source is 1.334");
ok(root.includes('const APP_NAME = "London Horror v1.334"'), "tab is 1.334");
ok((app.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.334"') && root.includes('g.displayVersion==="1."+"333"') && root.includes('g.displayVersion==="1."+"332"') && root.includes('g.displayVersion==="1."+"329"'), "boot keeps 1.334 through 1.329");
ok(app.includes('v === "1." + "333"') && app.includes('v === "1." + "332"') && app.includes('v === "1." + "329"'), "loader keeps 1.333, 1.332 and 1.329");
ok(book.includes(FLOOR), "page 3 still has the floor line");
ok(book.includes("Back-Alley Apothecary") && book.includes("Wily Thames Smuggler"), "the callings list names the Apothecary and the Smuggler");
ok(!book.includes(NOW) && !book.includes("The Smuggler now starts"), "the now-starts lines are not in the booklet");
ok(!book.includes("What's new") && !app.includes("What's new"), "there is no What's new panel");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "every page stamps the edition from the version");
ok(people.QUICK_STUDY_TEXT === QUICK, "Quick Study text is the v1.332 sentence");
ok(existsSync("public/portraits/apothecary.jpg"), "apothecary portrait file is present");
ok(people.PORTRAIT.apothecary === "/portraits/apothecary.jpg", "portrait path");
ok(people.PORTRAIT_ALT.apothecary === ALT, "portrait alt text");
ok(play.includes("PORTRAIT_ALT"), "the board card can show the alt above");
ok(app.includes(LOCK_TAIL), "traits screen names his locked starts");
ok(app.includes("Band I is a modest gift or trouble; Band II is stronger. Training is spending Experience to raise a Skill."), "the v1.332 training line stays");
ok(eng.APOTHECARY_DRAFT_RETIRED === DROP, "retired draft message");

const prof = people.PROF_BY_ID.apothecary;
ok(prof.sample === "Mr. Cornelius Wren" && prof.star === false && people.callingStars("apothecary") === 2, "name, no beginner tag, two stars");
ok(eng.professionXp(prof) === 2 && prof.purse === 8 && prof.income === 3 && prof.start === "L-DL2", `xp ${eng.professionXp(prof)} purse ${prof.purse} income ${prof.income}`);
ok(prof.stats.STR === 5 && prof.stats.CHA === 4 && prof.stats.LOR === 5 && prof.stats.PER === 7 && prof.stats.INT === 7 && prof.stats.WIL === 5, "primaries");
ok(prof.skills.medicine === 3 && prof.skills.occult === 1 && prof.skills.deception === 1 && prof.skills.streetwise === 1, "skills");
ok(prof.skills.occult !== 2, "occult rituals is not 2");
ok(!JSON.stringify(people.PROFESSIONS).includes("Solomon Gedge"), "a new calling list has no Solomon Gedge");
ok(people.PROF_BY_ID.smuggler.sample === "Mrs. Nell Tarrant" && eng.professionXp(people.PROF_BY_ID.smuggler) === 2, "smuggler line stays");
for (const id of ["officer", "captain", "medium", "novelist"]) ok(eng.professionXp(people.PROF_BY_ID[id]) === 2, `${id} still starts with 2`);

let draft = eng.fresh(3);
draft = eng.patch(draft, { playerCount: 1 });
draft = eng.beginCreation(draft);
draft = eng.draftProf(draft, "apothecary");
ok(draft.draft.xp === 2, `before a past, start XP is ${draft.draft.xp}`);
ok(draft.draft.backOptions.join(",") === "ap-porter,ap-hedge,missionary,ur-foundling", "four pasts");
const own = people.TRAITS.filter((t) => t.calling === "apothecary");
ok(own.filter((t) => t.kind === "boon").length === 5 && own.filter((t) => t.kind === "bane").length === 5, "5 boons and 5 banes");
ok(own.filter((t) => t.kind === "boon" && t.band === 1).length === 3 && own.filter((t) => t.kind === "boon" && t.band === 2).length === 2, "boon bands");
ok(own.filter((t) => t.kind === "bane" && t.band === 1).length === 3 && own.filter((t) => t.kind === "bane" && t.band === 2).length === 2, "bane bands");
ok(!own.some((t) => t.name === "Laudanum Dependence"), "Laudanum Dependence is not offered");
ok(own.some((t) => t.name === "Pack Mule"), "Pack Mule is on his list");
ok(own.filter((t) => t.kind === "boon").every((t) => !people.focusLocked("apothecary", t)), "no boon names Perception, Intelligence or Medicine");
ok(!people.focusLocked("apothecary", own.find((t) => t.id === "ap-latin")), "Occult Rituals is open");
ok(!people.focusLocked("apothecary", own.find((t) => t.id === "ap-grip")), "Survival is open");
ok(!people.focusLocked("apothecary", own.find((t) => t.id === "ap-name")), "Streetwise is open");
const alone = people.traitHint("apothecary", [], "ap-quick");
ok(alone === "You can't take this: A Band II Boon needs a Band II Bane.", `quick study alone (${alone})`);
ok(people.traitHint("apothecary", [], "ap-name") === "You can't take this: A Band II Boon needs a Band II Bane.", "a good name alone");
ok(people.canTakeTrait("apothecary", ["ap-batch"], "ap-quick") && people.canTakeTrait("apothecary", ["ap-marked"], "ap-name"), "band II pairs pass");
const occult = people.trainOffer("apothecary", ["ap-quick"], "occult", 1);
ok(occult.cost === 1 && occult.named && !occult.barred, `occult 1 → 2 costs 1 less (${occult.cost})`);
const med = people.trainOffer("apothecary", ["ap-quick"], "medicine", 3);
ok(med.barred && med.cost === 4, `medicine struck (${med.barred}, ${med.cost})`);
const capNav = people.trainOffer("captain", ["cp-quick"], "navigation", 3);
ok(capNav.barred && capNav.cost === 4, `captain navigation stays struck (${capNav.barred}, ${capNav.cost})`);
const smNav = people.trainOffer("smuggler", ["sg-quick"], "navigation", 2);
ok(smNav.cost === 2 && smNav.named && !smNav.barred, `smuggler navigation still discounted (${smNav.cost})`);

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
function seat(seed, id, past, traits, name = "Cornelius") {
  let g = born(seed, id, past, traits, name);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

const blank = born(4, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "");
const b = blank.players[0];
ok(b.name === "Mr. Cornelius Wren", `blank name becomes ${b.name}`);
ok(b.stats.STR === 6 && b.maxHealth === 12 && b.health === 12 && (b.skills.deception ?? 0) === 0 && b.shillings === 11 && b.xp === 2, `porter STR ${b.stats.STR} HP ${b.maxHealth} deception ${b.skills.deception ?? 0} purse ${b.shillings}`);
ok(b.reagents === 0 && !b.items.some((i) => i.id === "laudanum"), "no laudanum and no starting reagents");
ok(b.maxSanity === 11, `base sanity stays 11 on a past that does not touch will (${b.maxSanity})`);

const hedge = born(5, "apothecary", "ap-hedge", ["ap-unlicensed", "ap-grip"]).players[0];
ok(hedge.stats.LOR === 6 && (hedge.skills.streetwise ?? 0) === 0 && hedge.evidence.A === 1 && hedge.xp === 2, "grandchild past");

const miss = born(6, "apothecary", "missionary", ["ap-tick", "ap-latin"]).players[0];
ok(miss.stats.WIL === 6 && miss.maxSanity === 12 && miss.stats.CHA === 3 && (miss.skills.ancient ?? 0) === 1 && miss.items.some((i) => i.id === "holy") && miss.xp === 2, "missionary moves WIL and SAN, XP stays 2");

const found = born(7, "apothecary", "ur-foundling", ["ap-unlicensed", "ap-mule"]).players[0];
ok((found.skills.seduction ?? 0) === 1 && (found.skills.intimidation ?? 0) === 1 && (found.skills.deception ?? 0) === 0 && found.items.some((i) => i.id === "salts") && found.xp === 2, "foundling past");

let pinned = seat(9, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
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
let scored = seat(10, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
const hospital = rollAt(scored, "L-WC2", "INT", "medicine");
const salon = rollAt(scored, "L-MB1", "INT", "medicine");
const home = rollAt(scored, "L-DL2", "INT", "medicine");
ok(hospital.against.some((l) => l.includes("AGAINST YOU · Unlicensed −1")), `unlicensed at the hospital (${hospital.against.join(" | ")})`);
ok(salon.against.some((l) => l.includes("AGAINST YOU · Unlicensed −1")), "unlicensed at the salon");
ok(!home.against.some((l) => l.includes("Unlicensed")), "unlicensed does not print at home");
let latin = seat(11, "apothecary", "ap-hedge", ["ap-tick", "ap-latin"]);
const latinRoll = rollAt(latin, "L-DL2", "LOR", "occult");
ok(latinRoll.forYou.some((l) => l.includes("FOR YOU · Apothecary's Latin +1")), `latin (${latinRoll.forYou.join(" | ")})`);
let grip = seat(12, "apothecary", "ap-porter", ["ap-unlicensed", "ap-grip"]);
const grave = rollAt(grip, "L-SB3", "STR", "survival");
const mud = rollAt(grip, "L-DL3", "STR", "survival");
const den = rollAt(grip, "L-DL2", "STR", "survival");
ok(grave.forYou.some((l) => l.includes("FOR YOU · Gatherer's Grip +1")), "grip at a necropolis");
ok(mud.forYou.some((l) => l.includes("FOR YOU · Gatherer's Grip +1")), "grip at a wilderness");
ok(!den.forYou.some((l) => l.includes("Gatherer's Grip")), "grip does not print at the den");

function logs(g) {
  return g.log.map((l) => l.text).join("\n");
}
function payFriendly(g, shillings) {
  g.modal = {
    kind: "roll",
    title: "A kindness",
    flavor: "",
    category: "friendly",
    approaches: [{ id: "A", label: "Take the coin", full: shillings ? [{ op: "res", s: shillings }] : [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  let out = eng.cast(g, "A", false);
  out = eng.accept(out);
  return out;
}
let tick = seat(13, "apothecary", "ap-porter", ["ap-tick", "ap-latin"]);
tick = eng.debugVitals(tick, { shillings: 10 });
const purse0 = tick.players[0].shillings;
tick = payFriendly(tick, 2);
ok(logs(tick).includes("Sells on Tick −1s"), "sells on tick prints");
ok(tick.players[0].shillings === purse0 + 1, `first friendly full success pays 1s less (${tick.players[0].shillings}, from ${purse0})`);
tick = payFriendly(tick, 2);
ok((logs(tick).match(/Sells on Tick −1s/g) ?? []).length === 1, "the second friendly full success this day is not taxed");
ok(tick.players[0].shillings === purse0 + 3, `the second success pays in full (${tick.players[0].shillings})`);

let named = seat(14, "apothecary", "ap-porter", ["ap-batch", "ap-name"]);
named.modal = {
  kind: "roll",
  title: "A word in the alley",
  flavor: "",
  approaches: [{ id: "A", label: "Charm them", test: { stat: "CHA", skill: "streetwise", diff: 0 }, full: [], complicated: [], failure: [] }],
  ctx: { type: "encounter" },
};
eng.debugNextRoll("failure");
named = eng.cast(named, "A", false);
named = eng.reroll(named);
ok(logs(named).includes("A Good Name: reroll"), "a good name prints");
named.players[0].used.reroll = false;
named.modal = {
  kind: "roll",
  title: "Another word",
  flavor: "",
  approaches: [{ id: "A", label: "Charm them", test: { stat: "CHA", skill: "streetwise", diff: 0 }, full: [], complicated: [], failure: [] }],
  ctx: { type: "encounter" },
};
eng.debugNextRoll("failure");
named = eng.cast(named, "A", false);
named = eng.reroll(named);
ok((logs(named).match(/A Good Name: reroll/g) ?? []).length === 1, "a good name is once a day");

function faceOf(seed) {
  return rng.die(seed, 6).n;
}
const seeds = [];
for (let s = 1; s < 80; s++) seeds.push(s);
const face1 = seeds.find((s) => faceOf(s) === 1);
const face3 = seeds.find((s) => faceOf(s) === 3);
const face4 = seeds.find((s) => faceOf(s) === 4);
function wardAt(seed, terror) {
  let g = seat(20 + seed, "apothecary", "ap-porter", ["ap-batch", "ap-quick"]);
  g = eng.debugVitals(g, { hours: 4, terror, sanity: 11 });
  g.players[0].reagents = 2;
  g.seed = seed;
  return eng.performRitual(g, "ward");
}
const lowWard = wardAt(face1, 4);
const quietWard = wardAt(face4, 4);
const terrorWard = wardAt(face3, 10);
const terrorQuiet = wardAt(face4, 11);
ok(logs(lowWard).includes("A Bad Batch −1 S") && lowWard.players[0].sanity === 10, `bad batch on a 1 (${lowWard.players[0].sanity})`);
ok(!logs(quietWard).includes("A Bad Batch") && quietWard.players[0].sanity === 11, "a 4 does not spoil the batch");
ok(logs(terrorWard).includes("A Bad Batch −1 S"), "terror 10 spoils a 3");
ok(!logs(terrorQuiet).includes("A Bad Batch"), "terror 10 does not spoil a 4");

let debt = seat(16, "apothecary", "ap-porter", ["ap-debt", "ap-latin"]);
debt = eng.debugMove(debt, "L-DL2");
debt = eng.doAction(debt, "market");
ok(logs(debt).includes("In Debt +1s"), "in debt prints at the Limehouse Opium Den");
ok(eng.reagentCost(debt) === 2 && eng.reagentReading(debt).includes("Back Shelf 1s · In Debt +1s"), `reagents read ${eng.reagentReading(debt)}`);
debt = eng.debugMove(debt, "L-DL1");
debt = eng.doAction(debt, "market");
ok(logs(debt).includes("In Debt +1s") && eng.reagentCost(debt) === 2, "in debt prints at West India Docks and reagents are 2s");
let shore = seat(17, "apothecary", "ap-porter", ["ap-debt", "ap-latin"]);
shore = eng.debugMove(shore, "L-DL3");
const shoreBefore = logs(shore);
shore = eng.doAction(shore, "market");
ok(logs(shore) === shoreBefore, "no debt tag at the Foreshore");
let chapel = seat(18, "apothecary", "ap-porter", ["ap-debt", "ap-latin"]);
chapel = eng.debugMove(chapel, "L-WC1");
chapel = eng.doAction(chapel, "market");
ok(!logs(chapel).includes("In Debt +1s") && eng.reagentCost(chapel) === 1, `no debt tag in Whitechapel (${eng.reagentCost(chapel)})`);

function markedNight(seed, terror) {
  let g = seat(30 + seed, "apothecary", "ap-porter", ["ap-marked", "ap-latin"]);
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
const lowMark = markedNight(face1, 11);
const highMark = markedNight(face4, 11);
ok(logs(lowMark).includes("Marked by the Fog") && logs(lowMark).includes("A d6 shows 1"), "marked fires on 1 at terror 11");
ok(!logs(highMark).includes("Fog-Wraith") && !logs(highMark).includes("wraith"), "a 4 does not raise a wraith at terror 11");

let old = seat(40, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"], "Typed Wren");
const saved = old.players[0];
saved.stats = { STR: 5, CHA: 5, LOR: 6, PER: 6, INT: 6, WIL: 6 };
saved.health = 7;
saved.maxHealth = 11;
saved.sanity = 9;
saved.maxSanity = 12;
saved.xp = 4;
saved.shillings = 4;
saved.skills = { medicine: 3, occult: 2 };
saved.items = [{ id: "laudanum", uses: 2 }];
saved.traits = [...saved.traits, "no-such-trait"];
old.displayVersion = "1.333";
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
const lp = loaded.players[0];
ok(lp.name === "Typed Wren" && lp.health === 7 && lp.maxHealth === 11 && lp.sanity === 9 && lp.maxSanity === 12 && lp.xp === 4 && lp.shillings === 4, "a saved apothecary keeps stats, and a typed name");
ok(lp.stats.LOR === 6 && lp.stats.PER === 6 && lp.skills.occult === 2 && lp.items[0].id === "laudanum", "skills and items are not recalculated");
ok(lp.traits.includes("no-such-trait") && loaded.players.length === 1, "an unknown trait loads and the slot is not empty");

old.players[0].name = "Solomon" + " Gedge";
const renamed = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(renamed.players[0].name === "Mr. Cornelius Wren" && renamed.players[0].xp === 4 && renamed.players[0].shillings === 4 && renamed.players[0].skills.occult === 2, "Solomon Gedge is already Wren, old stats stay");

for (const v of ["1.332", "1.333"]) {
  const g = seat(50, "smuggler", "sg-wherry", ["sg-wherry", "sg-customs"], "Nell Typed");
  const snap = JSON.stringify({ name: g.players[0].name, xp: g.players[0].xp, stats: g.players[0].stats, skills: g.players[0].skills, shillings: g.players[0].shillings, health: g.players[0].maxHealth, sanity: g.players[0].maxSanity });
  g.displayVersion = v;
  const back = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  const now = JSON.stringify({ name: back.players[0].name, xp: back.players[0].xp, stats: back.players[0].stats, skills: back.players[0].skills, shillings: back.players[0].shillings, health: back.players[0].maxHealth, sanity: back.players[0].maxSanity });
  ok(now === snap && back.players.length === 1, `a ${v} smuggler save loads unchanged`);
}
for (const v of ["1.329", "1.330", "1.331", "1.332", "1.333"]) {
  const g = seat(60, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Josiah");
  g.displayVersion = v;
  const back = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  ok(back.players.length === 1 && back.players[0].name === "Josiah" && back.players[0].stats.PER === 7, `a ${v} save loads unchanged`);
}

const oldDraft = { screen: "create", displayVersion: "1.333", draft: { professionId: "apothecary" } };
const older = { screen: "create", displayVersion: "1.332", draft: { professionId: "apothecary" } };
const otherDraft = { screen: "create", displayVersion: "1.333", draft: { professionId: "smuggler" } };
const liveDraft = { screen: "create", displayVersion: "1.334", draft: { professionId: "apothecary" } };
const finished = { screen: "play", displayVersion: "1.333", draft: { professionId: "apothecary" } };
ok(eng.retiredApothecaryDraft(oldDraft) && eng.retiredApothecaryDraft(older) && !eng.retiredApothecaryDraft(otherDraft) && !eng.retiredApothecaryDraft(liveDraft) && !eng.retiredApothecaryDraft(finished), "only an unfinished pre-1.334 Apothecary draft is dropped");
ok(!eng.retiredSmugglerDraft({ screen: "create", displayVersion: "1.333", draft: { professionId: "smuggler" } }), "a v1.333 smuggler draft is kept");

await server.close();
if (fails) {
  console.error(`v1.334 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.334 check passed");
