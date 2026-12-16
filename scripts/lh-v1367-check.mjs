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
const engine = readFileSync("src/game/engine.ts", "utf8");

ok(src.includes('const VER = "1.367"'), "edition is 1.367");
ok(root.includes('const APP_NAME = "London Horror v1.367"'), "tab is 1.367");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.367", "new games show 1.367");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("Take up the coat"), "the booklet gains no line and the stamp stays the template");
ok(engine.includes("function applyCallingSheet") && engine.includes("applyCallingSheet(d, profId)") && engine.includes("applyCallingSheet(d, id)"), "chooseHeir and a new calling share one sheet");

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

let waiting = seat(4);
waiting = eng.debugMove(waiting, "L-MBH");
waiting = eng.debugVitals(waiting, { health: 1, sanity: 1, shillings: 0 });
waiting = eng.debugTriggerNight(waiting);
waiting = throughNight(waiting);
waiting = eng.readAndRise(waiting);
ok(waiting.modal?.kind === "heir", "a night death opens a successor choice");

for (const prof of people.PROFESSIONS) {
  const id = prof.id;
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), id);
  const fresh = newSheet(id);
  ok(g.screen === "create" && g.draft?.professionId === id, id + " is offered as the successor");
  ok(same(g.draft.backOptions, fresh.backOptions), id + " pasts match a new investigator");
  if (people.isCabinet(id)) {
    ok(same(g.draft.traitOptions, fresh.traitOptions), id + " traits match a new investigator");
  } else {
    const dealt = (g.draft.dealt ?? []).filter((t) => !people.TRAITS.find((x) => x.id === t)?.calling);
    ok(!g.draft.traitOptions.some((t) => people.TRAITS.find((x) => x.id === t)?.calling) && same(g.draft.traitOptions, dealt), id + " keeps the dealt generic traits");
  }
  const picked = validSet(id, g.draft.traitOptions);
  ok(!!picked && (people.isCabinet(id) ? people.cabinetReady(id, picked) : picked.length === 2), id + " has a set that passes the Traits check");
  if (!picked) continue;
  g.draft.backId = g.draft.backOptions[0];
  g.draft.traitIds = picked;
  g.draft.name = "Ada Crowe";
  const seated = eng.confirmInvestigator(g);
  const who = seated.players.find((p) => p.professionId === id && p.name === "Ada Crowe");
  ok(seated.screen === "play" && !!who?.alive, id + " can take up the coat");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), "surgeon");
  const generic = ["steady", "older", "marked"];
  g.displayVersion = "1.366";
  g.draft.backOptions = ["peer", "rookery"];
  g.draft.backId = "peer";
  g.draft.traitOptions = [...generic];
  g.draft.dealt = [...generic];
  g.draft.traitIds = ["steady", "marked"];
  const saved = JSON.parse(JSON.stringify(g));
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(saved)));
  const fresh = newSheet("surgeon");
  ok(loaded.displayVersion === "1.366" && loaded.flags.includes("heir") && loaded.draft.professionId === "surgeon", "a v1.366 successor save keeps its calling");
  ok(same(loaded.draft.backOptions, fresh.backOptions), "a v1.366 surgeon draft loads with the Surgeon's pasts");
  ok(same(loaded.draft.traitOptions, fresh.traitOptions), "a v1.366 surgeon draft loads with the Surgeon's traits");
  ok(!loaded.draft.traitIds.some((t) => generic.includes(t)), "picked generic traits are dropped");
  const picked = validSet("surgeon", loaded.draft.traitOptions);
  loaded.draft.backId = loaded.draft.backOptions[0];
  loaded.draft.traitIds = picked;
  loaded.draft.name = "Dr. Elias Thornwood";
  const seated = eng.confirmInvestigator(loaded);
  ok(seated.screen === "play" && seated.players.some((p) => p.alive && p.professionId === "surgeon"), "the loaded Surgeon can be finished");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), "inspector");
  g.displayVersion = "1.366";
  g.draft.backOptions = ["peer", "rookery"];
  g.draft.traitOptions = ["steady", "older", "marked"];
  g.draft.dealt = ["steady", "older", "marked"];
  g.draft.traitIds = ["steady"];
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  const fresh = newSheet("inspector");
  ok(same(loaded.draft.traitOptions, fresh.traitOptions) && !loaded.draft.traitIds.includes("steady"), "a v1.366 inspector draft loads with the Inspector's traits");
  const picked = validSet("inspector", loaded.draft.traitOptions);
  loaded.draft.backId = loaded.draft.backOptions[0];
  loaded.draft.traitIds = picked;
  const seated = eng.confirmInvestigator(loaded);
  ok(seated.players.some((p) => p.alive && p.professionId === "inspector"), "the loaded Inspector can be finished");
}

{
  let g = eng.chooseHeir(JSON.parse(JSON.stringify(waiting)), "surgeon");
  const picked = validSet("surgeon", g.draft.traitOptions);
  g.draft.traitIds = picked;
  g.draft.backId = g.draft.backOptions[0];
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  ok(same(loaded.draft.traitIds, picked) && same(loaded.draft.traitOptions, g.draft.traitOptions), "a successor draft that already matches its calling is left as it is");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.367 check passed");
