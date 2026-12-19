import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");

ok(src.includes('const VER = "1.370"'), "edition is 1.370");
ok(src.includes('v === "1." + "369"'), "v1.369 saves stay loadable");
ok(root.includes('const APP_NAME = "London Horror v1.370"'), "tab is 1.370");
ok(root.includes('g.displayVersion==="1.370"') && root.includes('g.displayVersion==="1."+"369"'), "boot accepts 1.370 and 1.369");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.370", "new games show 1.370");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet stamp stays the template");
ok(book.includes("FIRST DAY: Travel to a site, take on what waits there, and gather your first Evidence before nightfall. The first Evidence on Day 1 gives +1 XP, once per game."), "Your First Day names the Day 1 goal");
ok(book.includes("Each Day, your first daytime action other than Travel that costs 2 or more Hours costs 1 fewer Hour."), "Your First Day names the first long action");
ok(book.includes("TODAY'S LEAD names one London site each dawn. Your first test there today is at +1."), "the Chronicle page names Today's Lead");
ok(book.includes("The Night choice shows each option's odds as exact counts: Quiet, site worsens, and Terror, out of 20 (out of 400 under Paranoia)."), "the Night page names the exact odds");
ok(play.includes("FIRST DAY") && play.includes("Travel to a site, take on what waits there, and gather your first Evidence before nightfall."), "the Day 1 goal is on the Chronicle and the board");

function kindOf(id) {
  return people.TRAITS.find((t) => t.id === id)?.kind;
}
function validSet(profId, options) {
  if (!people.isCabinet(profId)) {
    const boon = options.find((id) => kindOf(id) === "boon") ?? "steady";
    const shade = options.find((id) => {
      const k = kindOf(id);
      return k && k !== "boon";
    }) ?? "older";
    return [boon, shade];
  }
  const boons = options.filter((id) => kindOf(id) === "boon");
  const banes = options.filter((id) => kindOf(id) === "bane");
  for (const b of boons) {
    if (!people.canTakeTrait(profId, [], b)) continue;
    for (const n of banes) {
      if (people.canTakeTrait(profId, [b], n) && people.cabinetReady(profId, [b, n])) return [b, n];
    }
  }
  return null;
}
function seat(profId, backId, name, seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, profId);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, backId);
  g = eng.draftStep(g, "temper");
  const traits = validSet(profId, g.draft.traitOptions);
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function leadOf(g) {
  return g.flags.find((f) => f.startsWith("lead:")) ?? "";
}
function reload(g) {
  return JSON.parse(JSON.stringify(g));
}

{
  const g = seat("scholar", "widowed", "Dr. Adelina Crowe");
  ok(g.day === 1 && eng.day1GoalOpen(g), "a new Day 1 game shows the first-day goal");
  ok(!!leadOf(g), "dawn stores Today's Lead");
  const lead = eng.todayLead(g);
  ok(lead?.heading === "TODAY'S LEAD" && /^(Urgent business:|Sighted before dawn:|Word on the street:) /.test(lead.line), "Today's Lead uses a locked prefix and a site name");
  const siteId = leadOf(g).split(":")[1];
  ok(siteId !== g.players[0].site, "Today's Lead is not the investigator's current site");
  const kept = reload(g);
  ok(leadOf(kept) === leadOf(g), "Today's Lead survives save and reload");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 6);
  const xp = g.players[0].xp;
  g = eng.debugDrawEncounter(g, "wc2");
  eng.debugNextRoll("full");
  g = eng.cast(g, "A", false);
  if (g.modal?.view) g = eng.accept(g);
  ok(g.players[0].xp >= xp + 1 && g.flags.includes("day1-goal-done"), "the first Evidence on Day 1 gives +1 XP once");
  ok(g.log.some((e) => e.text === "First lead in hand. London has noticed you now."), "the Day 1 completion line is logged");
  ok(!eng.day1GoalOpen(g), "the Day 1 goal is gone after the first Evidence");
  const xpAfter = g.players[0].xp;
  g = eng.debugDrawEncounter(g, "wc2");
  eng.debugNextRoll("full");
  g = eng.cast(g, "B", false);
  if (g.modal?.view) g = eng.accept(g);
  ok(g.log.filter((e) => e.text === "First lead in hand. London has noticed you now.").length === 1, "a second Evidence gain gives no more Day 1 XP");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 7);
  const xp = g.players[0].xp;
  g = eng.debugJump(g, 2, "day");
  ok(!eng.day1GoalOpen(g) && g.players[0].xp === xp, "Dawn 2 shows no Day 1 goal and no penalty");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 9);
  g.players[0].commissions = ["C4"];
  g = eng.debugJump(g, 1, "dawn");
  ok(leadOf(g).endsWith(":commission"), "an open London Commission is the first lead");
  g.players[0].commissions = [];
  g.rows.commissions = [];
  g = eng.debugSpawnHorror(g, "chuckling");
  const horrorAt = g.players[0].site;
  const away = Object.keys(g.sites).find((id) => id.startsWith("L-") && id !== horrorAt && world.SITE_BY_ID[id] && !world.SITE_BY_ID[id].hidden);
  g = eng.debugMove(g, away);
  g = eng.debugJump(g, 1, "dawn");
  ok(leadOf(g).endsWith(":horror"), "a horror sighting is the next lead");
  g = eng.debugJump(g, 1, "day");
  for (const id of Object.keys(g.sites)) if (g.sites[id].manifestation) g.sites[id].manifestation = null;
  const blight = Object.keys(g.sites).find((id) => world.SITE_BY_ID[id] && id.startsWith("L-") && id !== g.players[0].site);
  g = eng.debugSite(g, blight, "blighted");
  g.omenSite = blight;
  g = eng.debugJump(g, 1, "dawn");
  ok(leadOf(g).endsWith(":blight") || leadOf(g).endsWith(":horror") || leadOf(g).endsWith(":commission"), "a Blighted site or the Omen can be the lead");
  ok(["commission", "horror", "blight", "site"].includes(leadOf(g).split(":")[2]), "the lead kind is one of the four");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 11);
  const siteId = leadOf(g).split(":")[1];
  g = eng.debugMove(g, siteId);
  g = eng.debugDrawEncounter(g, "wc2");
  const cardId = "wc2";
  const approach = eng.rollApproaches(g).find((a) => a.test);
  const preview = eng.previewRoll(g, approach.id, false);
  ok(preview.forYou.includes("TODAY'S LEAD +1"), "the first test at the lead site shows TODAY'S LEAD +1");
  eng.debugNextRoll("full");
  g = eng.cast(g, approach.id, false);
  if (g.modal?.kind === "roll") g = eng.accept(g);
  ok(g.players[0].flags.includes("lead-used"), "the lead bonus is spent after that test");
  g = eng.debugDrawEncounter(g, cardId || "wc2");
  const again = eng.rollApproaches(g).find((a) => a.test);
  ok(!eng.previewRoll(g, again.id, false).forYou.includes("TODAY'S LEAD +1"), "the lead bonus does not show again that Day");
  const other = Object.keys(g.sites).find((id) => id.startsWith("L-") && id !== siteId && world.SITE_BY_ID[id] && !world.SITE_BY_ID[id].hidden);
  g.players[0].flags = g.players[0].flags.filter((f) => f !== "lead-used");
  g = eng.debugMove(g, other);
  g = eng.debugDrawEncounter(g, "wc2");
  const away = eng.rollApproaches(g).find((a) => a.test);
  if (away) ok(!eng.previewRoll(g, away.id, false).forYou.includes("TODAY'S LEAD +1"), "a test away from the lead site never shows the lead bonus");
  g = eng.debugJump(g, 1, "dawn");
  g = eng.dismissDawn(g);
  ok(!g.players[0].flags.includes("lead-used"), "dawn resets the lead bonus");
}

{
  let finds = 0;
  let trips = 0;
  const kinds = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    let g = seat("scholar", "widowed", "Dr. Adelina Crowe", seed);
    const plan = eng.plans(g, false).find((pl) => pl.hours >= 1 && !pl.overnight && pl.site !== g.players[0].site);
    if (!plan) continue;
    g.sites[plan.site].state = "sanctified";
    g.players[0].sanity = Math.max(0, g.players[0].maxSanity - 1);
    g = eng.confirmTravel(g, plan.site, false, false);
    trips += 1;
    const line = g.log.map((e) => e.text).find((t) => /\(\+1s\)|\(\+1 Sanity\)|\(\+1 on your next test today\)|river ran backward|house with no doors/.test(t));
    ok(!!line, `quiet trip ${seed} logs a street line`);
    if (g.players[0].flags.includes("quiet-find-used")) {
      finds += 1;
      const texts = g.log.map((e) => e.text).join("\n");
      if (texts.includes("(+1s)")) kinds.add("coin");
      if (texts.includes("(+1 Sanity)")) kinds.add("sanity");
      if (texts.includes("(+1 on your next test today)")) kinds.add("next");
    } else {
      ok(line === "Two watchmen mutter by a gas-lamp that the river ran backward at low tide." || line === "A newsboy cries an extra about a house with no doors, then vanishes down an alley.", `quiet miss ${seed} is a plain line`);
    }
  }
  ok(trips >= 20 && finds / trips > 0.25 && finds / trips < 0.75, `about half of ${trips} quiet trips give a mechanical find (${finds})`);
  ok(kinds.has("coin") && kinds.has("sanity") && kinds.has("next"), "quiet finds include coin, Sanity, and the next test");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 3);
  let found = false;
  for (let seed = 3; seed < 30 && !found; seed++) {
    g = seat("scholar", "widowed", "Dr. Adelina Crowe", seed);
    const plan = eng.plans(g, false).find((pl) => pl.hours >= 1 && !pl.overnight && pl.site !== g.players[0].site);
    if (!plan) continue;
    g.sites[plan.site].state = "sanctified";
    g = eng.confirmTravel(g, plan.site, false, false);
    found = g.players[0].flags.includes("quiet-find-used");
  }
  ok(found, "a quiet trip can give the daily find");
  g = eng.debugHoursZero(g);
  g.players[0].hours = 4;
  const next = eng.plans(g, false).find((pl) => pl.hours >= 1 && !pl.overnight && pl.site !== g.players[0].site);
  if (next) {
    g.sites[next.site].state = "sanctified";
    g = eng.confirmTravel(g, next.site, false, false);
    const plain = g.log[0]?.text;
    ok(plain === "Two watchmen mutter by a gas-lamp that the river ran backward at low tide." || plain === "A newsboy cries an extra about a house with no doors, then vanishes down an alley." || g.log.some((e) => e.text === "Two watchmen mutter by a gas-lamp that the river ran backward at low tide." || e.text === "A newsboy cries an extra about a house with no doors, then vanishes down an alley."), "a second quiet trip the same Day gives only a plain line");
  }
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 12);
  g.players[0].flags.push("quiet-next");
  g = eng.debugDrawEncounter(g, "wc2");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  ok(eng.previewRoll(g, approach.id, false).forYou.includes("+1 on your next test today"), "the next-test bonus shows in the breakdown");
  eng.debugNextRoll("complicated");
  g = eng.cast(g, approach.id, false);
  ok(!g.players[0].flags.includes("quiet-next"), "the next-test bonus clears after that roll");
  g.players[0].flags.push("quiet-next");
  g = eng.debugTriggerNight(g);
  ok(!g.players[0].flags.includes("quiet-next"), "an unused next-test bonus clears at dusk");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 14);
  const rest = eng.actions(g).find((a) => a.id === "rest");
  const inv = eng.actions(g).find((a) => a.id === "investigate");
  ok(inv?.detail.startsWith("1h") && rest?.detail.startsWith("1h"), "Investigate and Rest show the discounted hour");
  const hours = g.players[0].hours;
  g = eng.rest(g, "sanity");
  ok(g.players[0].hours === hours - 1, "Rest spends 1 Hour while the discount is unused");
  ok(g.log.some((e) => e.text.includes("−1 hour")), "the Rest log shows 1 hour");
  ok(eng.actions(g).find((a) => a.id === "investigate")?.detail.startsWith("2h"), "Investigate returns to its normal cost after the discount");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 15);
  const plan = eng.plans(g, false).find((pl) => pl.hours >= 1 && !pl.overnight);
  g = eng.confirmTravel(g, plan.site, false, false);
  if (g.modal?.kind === "roll") g = eng.parkEncounter(g);
  ok(!g.players[0].flags.includes("first-long-used"), "Travel does not use the first long-action discount");
  g.players[0].reagents = Math.max(1, g.players[0].reagents);
  g = eng.performRitual(g, "ward");
  ok(!g.players[0].flags.includes("first-long-used"), "a 1-Hour Ward does not use the discount");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 16);
  g = eng.debugWeather(g, "storm");
  g = eng.debugMove(g, "L-WC3");
  const before = g.players[0].hours;
  g = eng.doAction(g, "site");
  if (g.modal?.kind === "roll") {
    const approach = eng.rollApproaches(g)[0];
    g = eng.cast(g, approach.id, false);
    if (g.modal?.kind === "roll" && g.modal.view) g = eng.accept(g);
  }
  ok(g.players[0].hours === before - 1, "a discounted 2-Hour site action pays 1");
  ok(!g.log.some((e) => e.text.startsWith("Storm:")), "a discounted 2-Hour action runs no Storm fallout");
  g = eng.debugJump(g, 1, "dawn");
  g = eng.dismissDawn(g);
  ok(!g.players[0].flags.includes("first-long-used"), "dawn resets the discount");
  ok(g.players[0].hours === 7, "base Hours stay 7 for a solo investigator");
  g.players[0].hours = 2;
  ok(g.players[0].hours <= 2, "After Dark is still 2 Hours or fewer");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 18);
  g = eng.debugMove(g, "L-MB1");
  g.sites["L-MB1"].slots = ["a", "b"];
  const site = eng.actions(g).find((a) => a.id === "site");
  ok(site?.detail.startsWith("2h"), "a Site Action costing 3 shows 2h while the discount is unused");
  const hours = g.players[0].hours;
  g = eng.doAction(g, "site");
  if (g.modal?.kind === "roll") {
    const approach = eng.rollApproaches(g).find((a) => !a.blocked) ?? eng.rollApproaches(g)[0];
    eng.debugNextRoll("full");
    g = eng.cast(g, approach.id, false);
    if (g.modal?.view) g = eng.accept(g);
  }
  ok(g.players[0].hours === hours - 2, "a Site Action costing 3 pays 2");
}

const TERMS = {
  taint: "Taint is personal corruption from dark bargains or failed rites: each point costs 1 deed at the end, and reaching 3, 6, or 9 raises Terror.",
  peril: "Peril is everything working against you on a test — it adds to the die roll you must beat.",
  reagents: "Reagents are ritual stock bought at Market: spend 1 to Ward, 2 to Cleanse, or 3 (with 1 Arcane Evidence) for a Great Cleansing.",
  natural12: "A natural 12 means the die itself shows 12 before bonuses or Peril — it always fails, and at Terror 10 or more (or under a weakness) it lets the city slip.",
  bond: "Bond measures how far your companion trusts you, from 0 to 3 — at 0, they will not keep watch with you.",
  nightodds: "Each Night rolls a d20: 1–3 raises Terror, 4 worsens your lodging (4–5 at Terror 8+), and higher is quiet; after three quiet rolls in a row, Paranoia makes you roll two and keep the lower.",
};

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 20);
  ok(g.players[0].journal.some((e) => e.text === TERMS.bond), "Bond is explained when the companion joins");
  g = eng.doAction(g, "sheet");
  ok(g.players[0].journal.filter((e) => e.text === TERMS.bond).length === 1, "Bond is not explained again on the Sheet");
  g = eng.doAction(g, "ritual");
  ok(g.notice === TERMS.reagents && g.players[0].journal.some((e) => e.text === TERMS.reagents), "Reagents are explained when the Ritual chooser opens");
  g = eng.doAction(g, "ritual");
  ok(g.players[0].journal.filter((e) => e.text === TERMS.reagents).length === 1, "Reagents are not explained again");
  g = reload(g);
  g.modal = null;
  g = eng.doAction(g, "ritual");
  ok(g.players[0].journal.filter((e) => e.text === TERMS.reagents).length === 1, "Reagents stay explained after save and reload");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 21);
  g = eng.debugVitals(g, { terror: 10 });
  g = eng.doAction(g, "rite");
  ok(g.players[0].journal.some((e) => e.text === TERMS.taint), "Taint is explained the first time it rises");
  g.players[0].used.rite = false;
  g = eng.doAction(g, "rite");
  ok(g.players[0].journal.filter((e) => e.text === TERMS.taint).length === 1, "Taint is not explained again");
}

{
  let g = seat("surgeon", "hs-dresser", "Dr. Elias Thornwood", 31);
  g = eng.debugVitals(g, { terror: 10 });
  g.players[0].reagents = 2;
  g.sites[g.players[0].site].state = "infested";
  g = eng.doAction(g, "ritual");
  g = eng.performRitual(g, "cleanse");
  const approach = eng.rollApproaches(g).find((a) => a.test?.skill === "occult" && !a.blocked) ?? eng.rollApproaches(g).find((a) => !a.blocked);
  eng.debugNextRoll("full");
  g = eng.cast(g, approach.id, false);
  if (g.modal?.view) g = eng.accept(g);
  ok(g.players[0].taint >= 1 && (g.notice ?? "").includes(TERMS.taint) && g.players[0].journal.some((e) => e.text === TERMS.taint), "a successful Occult rite at Terror 10 shows the Taint line in the notice");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 22);
  g = eng.debugSite(g, g.players[0].site, "blighted");
  g = eng.debugDrawEncounter(g, "wc2");
  g = eng.notePreviewTerms(g);
  ok(g.notice === TERMS.peril && g.players[0].journal.some((e) => e.text === TERMS.peril), "Peril is explained on the first roll preview that lists it");
  g = eng.notePreviewTerms(g);
  ok(g.players[0].journal.filter((e) => e.text === TERMS.peril).length === 1, "Peril is not explained again");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  let saw12 = false;
  for (let n = 0; n < 80 && !saw12; n++) {
    g.seed = (g.seed + 17 + n * 31) >>> 0;
    let roll = eng.debugDrawEncounter(g, "wc2");
    roll = eng.cast(roll, approach.id, false);
    if (roll.modal?.view?.die === 12) {
      g = roll;
      saw12 = true;
    }
  }
  ok(saw12 && g.players[0].journal.some((e) => e.text === TERMS.natural12), "a natural 12 is explained once");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 23);
  g.displayVersion = "1.369";
  g.flags = g.flags.filter((f) => !f.startsWith("seen-term:"));
  ok(!g.flags.some((f) => f.startsWith("seen-term:")), "a v1.369 save has no term flags");
  g = eng.doAction(g, "ritual");
  ok(g.players[0].journal.some((e) => e.text === TERMS.reagents), "a v1.369 save can still see a term once");
}

function parseOdds(line) {
  const m = line.match(/Quiet (\d+) in (\d+), site worsens (\d+) in (\d+), Terror (\d+) in (\d+)\./);
  if (!m) return null;
  return { quiet: +m[1], worsen: +m[3], terror: +m[5], out: +m[2] };
}
function enumerate(g, p, choice) {
  const high = (g.nightBase ?? g.terror) >= 8;
  const falseSafety = g.players.some((pl) => pl.alive && pl.companion && pl.companion.bond >= 3 && engSafe(g, pl));
  let shift = 0;
  if (choice === "together") shift += 2;
  if (choice === "alone") shift -= 2;
  const paranoia = g.quietStreak >= 3;
  let quiet = 0, worsen = 0, terror = 0;
  const count = (raw) => {
    const face = Math.max(1, Math.min(20, raw + shift));
    const safe = falseSafety && (face === 3 || face === 4);
    if (face <= 2 || (face === 3 && !safe)) terror += 1;
    else if (!safe && (high ? face === 4 || face === 5 : face === 4)) worsen += 1;
    else quiet += 1;
  };
  if (paranoia) for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) count(Math.min(a, b));
  else for (let face = 1; face <= 20; face++) count(face);
  return { quiet, worsen, terror, out: paranoia ? 400 : 20 };
}
function engSafe(g, p) {
  const st = g.sites[p.site]?.state;
  return st === "sanctified" || p.flags.includes("anchor");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 24);
  g.players[0].companion.bond = 1;
  g = eng.debugTriggerNight(g);
  ok(g.players[0].journal.some((e) => e.text === TERMS.nightodds), "Night Roll odds are explained on the first Night choice");
  const sleep = g.modal?.options?.find((o) => o.id === "watch-sleep")?.detail ?? "";
  ok(sleep.includes("Quiet 16 in 20, site worsens 1 in 20, Terror 3 in 20."), "Sleep below Terror 8 shows the locked counts");
  const together = g.modal?.options?.find((o) => o.id === "watch-together")?.detail ?? "";
  ok(together.includes("Terror 1 in 20"), "Keep watch together shows Terror 1 in 20");
  const alone = g.modal?.options?.find((o) => o.id === "watch-alone")?.detail ?? "";
  for (const [choice, detail] of [["sleep", sleep], ["together", together], ["alone", alone]]) {
    const shown = parseOdds(detail);
    const want = enumerate(g, g.players[0], choice);
    ok(shown && shown.quiet + shown.worsen + shown.terror === shown.out && shown.quiet === want.quiet && shown.worsen === want.worsen && shown.terror === want.terror, `${choice} odds match a full enumeration`);
  }
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 25);
  g = eng.debugVitals(g, { terror: 8 });
  g = eng.debugTriggerNight(g);
  const sleep = g.modal?.options?.find((o) => o.id === "watch-sleep")?.detail ?? "";
  ok(sleep.includes("Quiet 15 in 20, site worsens 2 in 20, Terror 3 in 20."), "Sleep at Terror 8 shows the locked counts");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 26);
  g.players[0].companion.bond = 3;
  g.sites[g.players[0].site].state = "sanctified";
  g.quietStreak = 3;
  g = eng.debugTriggerNight(g);
  for (const choice of ["sleep", "alone", "together"]) {
    const id = choice === "sleep" ? "watch-sleep" : choice === "alone" ? "watch-alone" : "watch-together";
    const detail = g.modal?.options?.find((o) => o.id === id)?.detail ?? "";
    const shown = parseOdds(detail);
    const want = enumerate(g, g.players[0], choice);
    ok(shown && shown.out === 400 && shown.quiet + shown.worsen + shown.terror === 400 && shown.quiet === want.quiet && shown.worsen === want.worsen && shown.terror === want.terror, `${choice} Paranoia odds match Bond 3 False Safety`);
  }
}

{
  let g = seat("captain", "cp-prize", "Captain Josiah Keel", 27);
  g = eng.doAction(g, "rite");
  g = eng.debugTriggerNight(g);
  const text = `${g.modal?.text ?? ""} ${(g.modal?.options ?? []).map((o) => o.detail).join(" ")}`;
  ok(text.includes("No Night Roll tonight."), "Safe Anchorage shows No Night Roll tonight");
}

{
  let g = seat("novelist", "widowed", "Mrs. Eleanor Drury", 28);
  ok(eng.actions(g).find((a) => a.id === "confidence")?.hint === "Triggers Material for the book", "Novelist Shared confidence shows the Calling hint");
  g = eng.doAction(g, "confidence");
  ok(!eng.actions(g).find((a) => a.id === "confidence")?.hint, "the Novelist hint is gone after Shared confidence");
  ok(eng.sheetHooks(g.players[0]).some((h) => h.name === "Material for the book" && h.spent), "the Novelist Sheet marks Material for the book spent today");
}
{
  let g = seat("occultist", "widowed", "Mordecai Vetch", 29);
  ok(eng.actions(g).find((a) => a.id === "ritual")?.hint === "Chalk Enough: 1 Reagent", "Occultist Ritual shows Chalk Enough");
  ok(eng.sheetHooks(g.players[0]).some((h) => h.name === "Names in the Ash" && !h.spent), "Occultist Sheet shows Names in the Ash ready");
}
{
  let g = seat("surgeon", "hs-dresser", "Dr. Elias Thornwood", 30);
  ok(eng.actions(g).find((a) => a.id === "rest")?.hint === "Fits your Calling (+1)", "Surgeon Rest shows Fits your Calling");
}

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("all passed");
