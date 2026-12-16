import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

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

ok(src.includes('const VER = "1.368"'), "edition is 1.368");
ok(root.includes('const APP_NAME = "London Horror v1.368"'), "tab is 1.368");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.368", "new games show 1.368");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("heir-offer"), "the booklet gains no line and the stamp stays the template");
ok(src.includes("The deeds come with you ({Math.max(0, fallen.vp)})."), "confirm prints the deeds that carry");
ok(src.includes("Choose a calling") && src.includes("Choose a different calling"), "new-game calling buttons stay in the page");

function seat(seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, "occultist");
  g = eng.draftName(g, "Mordecai Vetch");
  g = eng.draftBack(g, "mesmer");
  g = eng.draftStep(g, "temper");
  g = eng.draftTrait(g, "steady");
  g = eng.draftTrait(g, "older");
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

function throughNight(g) {
  let guard = 0;
  while (guard++ < 48 && !g.result && !g.flags.includes("telegram-ready") && g.modal?.kind !== "heir") {
    if (g.modal?.kind === "fork") {
      const sleep = g.modal.options.find((o) => o.id === "watch-sleep" && !o.blocked);
      const opt = sleep ?? g.modal.options.find((o) => !o.blocked) ?? g.modal.options[0];
      g = eng.fork(g, opt.id);
      continue;
    }
    if (g.modal?.kind === "final") {
      g = eng.finalStand(g, "truth");
      continue;
    }
    if (g.modal?.kind === "choice" && g.modal.sites?.length) {
      g = eng.chooseSpread(g, g.modal.sites[0]);
      continue;
    }
    if (g.phase === "night") {
      const next = eng.advanceNight(g);
      if (next === g) break;
      g = next;
      continue;
    }
    break;
  }
  return g;
}

function kindOf(id) {
  return people.TRAITS.find((t) => t.id === id)?.kind;
}

function validSet(profId, options) {
  if (!people.isCabinet(profId)) {
    const boon = options.find((id) => kindOf(id) === "boon");
    const shade = options.find((id) => {
      const k = kindOf(id);
      return k && k !== "boon";
    });
    return boon && shade ? [boon, shade] : null;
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

function newSheet(id) {
  let g = eng.fresh(3);
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  return g.draft;
}

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function offerFlags(g) {
  return g.flags.filter((f) => f.startsWith("heir-offer:"));
}

function nightHeir(seed = 4) {
  let g = seat(seed);
  g = eng.debugMove(g, "L-MBH");
  g = eng.debugVitals(g, { health: 1, sanity: 1, shillings: 0 });
  g = eng.debugTriggerNight(g);
  g = throughNight(g);
  g = eng.readAndRise(g);
  return g;
}

function coat(g, vp) {
  g = JSON.parse(JSON.stringify(g));
  g.players[g.createIndex].vp = vp;
  const id = g.draft.professionId;
  g.draft.traitIds = validSet(id, g.draft.traitOptions);
  g.draft.backId = g.draft.backOptions[0];
  if (!g.draft.name) g.draft.name = "Ada Crowe";
  const seated = eng.confirmInvestigator(g);
  const journal = seated.players.map((p) => p.journal.map((e) => e.text).join(" ")).join("\n");
  return { seated, journal };
}

let waiting = nightHeir(4);
ok(waiting.modal?.kind === "heir" && waiting.modal.options.length === 2, "a night death offers two callings");
const [a, b] = waiting.modal.options;
ok(waiting.flags.includes(`heir-offer:${a}:${b}`) && offerFlags(waiting).length === 1, "the offer flag matches the two shown callings");

let draft = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), a);
ok(same(eng.heirOffers(draft), [a, b]), "the draft reads the saved offers");
ok(draft.draft.name === people.PROF_BY_ID[a].sample, "the first calling keeps its sample name");

const outside = people.PROFESSIONS.find((p) => p.id !== a && p.id !== b).id;
ok(eng.draftProf(draft, outside) === draft, "a calling outside the two offers changes nothing");
ok(eng.draftProf(draft, "") === draft, "an empty calling id changes nothing");

let switched = eng.draftProf(draft, b);
ok(switched.draft.professionId === b, "the other offered calling can be chosen");
ok(switched.draft.name === people.PROF_BY_ID[b].sample, "an untouched name follows the new calling");
ok(same(switched.draft.backOptions, newSheet(b).backOptions), "switching applies that calling's pasts");
if (people.isCabinet(b)) ok(same(switched.draft.traitOptions, newSheet(b).traitOptions), "switching applies that calling's traits");
else ok(!switched.draft.traitOptions.some((t) => people.TRAITS.find((x) => x.id === t)?.calling), "switching a plain calling keeps generic traits");

let back = eng.draftProf(switched, a);
ok(back.draft.professionId === a && back.draft.name === people.PROF_BY_ID[a].sample && same(back.draft.backOptions, newSheet(a).backOptions), "switching back restores the first calling");

let typed = eng.draftName(switched, "Anna Crowe");
typed = eng.draftProf(typed, a);
ok(typed.draft.name === "Anna Crowe" && typed.draft.professionId === a, "a typed name stays when the calling changes");

const savedFlag = offerFlags(draft)[0];
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(draft)));
ok(loaded.flags.includes(savedFlag) && same(eng.heirOffers(loaded), [a, b]) && loaded.draft.professionId === a, "a reload mid-draft keeps the same two offers");
ok(eng.draftProf(loaded, outside) === loaded, "a reloaded draft still refuses an outside calling");

{
  const low = coat(draft, -3);
  ok(low.journal.includes("The deeds come with me (0)."), "a loss of deeds is carried as 0");
  ok(!offerFlags(low.seated).length && !low.seated.flags.includes("heir") && low.seated.players.some((p) => p.alive), "Take up the coat drops the offer flag");
  const high = coat(draft, 5);
  ok(high.journal.includes("The deeds come with me (5)."), "deeds of 5 are carried as 5");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), "surgeon");
  ok(same(g.draft.backOptions, newSheet("surgeon").backOptions) && same(g.draft.traitOptions, newSheet("surgeon").traitOptions), "a Surgeon successor still gets the Surgeon's own pasts and traits");
  const seated = coat(g, 0).seated;
  ok(seated.players.some((p) => p.alive && p.professionId === "surgeon"), "the Surgeon can still take up the coat");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), b);
  g.flags = g.flags.filter((f) => !f.startsWith("heir-offer:"));
  g.displayVersion = "1.367";
  const snap = JSON.parse(JSON.stringify(g));
  const kept = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
  ok(kept.draft.professionId === b && kept.draft.name === snap.draft.name && !offerFlags(kept).length && same(kept.draft.traitOptions, snap.draft.traitOptions), "a v1.367 mid-draft with no offer flag loads as it is");
  const third = people.PROFESSIONS.find((p) => p.id !== b && p.id !== "occultist").id;
  const moved = eng.draftProf(kept, third);
  ok(moved.draft.professionId === third, "without an offer flag any calling can still be chosen");
  const cleared = eng.draftProf(moved, "");
  ok(cleared.draft.professionId === null && cleared.draft.name === "", "clearing a sample name forgets it");
  const named = eng.draftProf(cleared, "vicar");
  ok(named.draft.name === people.PROF_BY_ID.vicar.sample, "the next calling supplies its own sample name");
  let plain = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), b);
  plain.flags = plain.flags.filter((f) => !f.startsWith("heir-offer:"));
  const done = coat(plain, 1);
  ok(done.seated.players.some((p) => p.alive && p.professionId === b), "a v1.367 mid-draft with no flag can still be finished");
}

{
  let g = seat(9);
  g.flags.push("heir-offer:not-real:vicar:extra");
  g.flags.push("heir-offer:surgeon:surgeon");
  ok(eng.heirOffers(g) === null, "a stale offer flag with no successor draft is ignored");
  eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  let made = eng.beginCreation(eng.fresh(2));
  made.flags.push("heir-offer:surgeon:vicar");
  ok(eng.heirOffers(made) === null && eng.draftProf(made, "scholar").draft.professionId === "scholar", "a new game ignores a leftover offer flag");
  const created = eng.draftProf(eng.beginCreation(eng.fresh(2)), "keeper");
  ok(created.draft.professionId === "keeper" && created.draft.name === "" && eng.draftProf(created, "").draft.professionId === null, "new-game creation can still choose and clear any calling");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), a);
  g.flags = g.flags.filter((f) => !f.startsWith("heir-offer:"));
  g.flags.push("heir-offer:surgeon");
  ok(eng.heirOffers(g) === null && eng.draftProf(g, "vicar").draft.professionId === "vicar", "a malformed offer flag is ignored");
  g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), a);
  g.flags.push("heir-offer:inspector:officer");
  ok(offerFlags(g).length === 2 && eng.heirOffers(g) === null && eng.draftProf(g, "vicar").draft.professionId === "vicar", "a doubled offer flag is ignored");
  g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), a);
  g.flags = g.flags.filter((f) => !f.startsWith("heir-offer:"));
  g.flags.push("heir-offer:surgeon:surgeon");
  ok(eng.heirOffers(g) === null && eng.draftProf(g, outside).draft.professionId === outside, "an offer of the same calling twice is ignored");
}

{
  let g = seat(5);
  const twin = JSON.parse(JSON.stringify(g.players[0]));
  twin.id = "p2";
  twin.name = "Ivy";
  twin.professionId = "surgeon";
  g.players.push(twin);
  g.playerCount = 2;
  for (const p of g.players) {
    p.site = "L-MBH";
    p.health = 1;
    p.sanity = 1;
    p.shillings = 0;
    p.passed = false;
  }
  g = eng.debugTriggerNight(g);
  g = throughNight(g);
  g = eng.readAndRise(g);
  ok(g.modal?.kind === "heir", "the first of two successors opens");
  const first = offerFlags(g)[0];
  ok(first === `heir-offer:${g.modal.options[0]}:${g.modal.options[1]}`, "the first night writes its own offers");
  g = eng.chooseHeir(g, g.modal.options[0]);
  g.draft.traitIds = validSet(g.draft.professionId, g.draft.traitOptions);
  g.draft.backId = g.draft.backOptions[0];
  g = eng.confirmInvestigator(g);
  ok(g.modal?.kind === "heir" && !g.flags.includes(first), "the second successor does not keep the first offers");
  const second = offerFlags(g)[0];
  ok(second && second !== first && second === `heir-offer:${g.modal.options[0]}:${g.modal.options[1]}`, "the second successor gets its own offers");
  g = eng.chooseHeir(g, g.modal.options[0]);
  g.draft.traitIds = validSet(g.draft.professionId, g.draft.traitOptions);
  g.draft.backId = g.draft.backOptions[0];
  const day = g.day;
  g = eng.confirmInvestigator(g);
  ok(g.modal?.kind === "dawn" && g.day === day + 1 && g.players.every((p) => p.alive) && !offerFlags(g).length, "two successors then one dawn, and no offer flag remains");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.368 check passed");
