import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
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
const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");

ok(src.includes('const VER = "1.371"'), "edition is 1.371");
ok(src.includes('v === "1." + "370"'), "v1.370 saves stay loadable");
ok(root.includes('const APP_NAME = "London Horror v1.371"'), "tab is 1.371");
ok(root.includes('g.displayVersion==="1.371"') && root.includes('g.displayVersion==="1."+"370"'), "boot accepts 1.371 and 1.370");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.371", "new games show 1.371");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet stamp stays the template");
ok(book.includes("From Terror 5, or when your district has two or more worsened sites, the night may also touch your district: one effect only, named in the Night Telegram."), "Night page names the district night");
ok(book.includes("When you deliver a Commission, choose one reward: Take the deeds (+4 VP in London, +6 VP overseas), Take their favour (+2 Standing, +2s), or Claim the relic (1 Relic, +1 VP)."), "Winning page names the three-way reward");
ok(book.includes("Christ Church, the Rookery, the Carlton Club and London Bridge Terminus each offer a choice of Site Actions for the same Hours."), "Map page names the Site Action choices");
ok(book.includes("Some rewards offer a fork: Play it safe keeps the usual reward; Press your luck adds a bonus for the cost shown on the button."), "Roll page names the Safe/Bold fork");
ok(readFileSync("src/game/engine.ts", "utf8").includes('detail: "The card is still waiting."') && map.includes("The card is still waiting."), "both Return buttons name the waiting card");
ok(map.includes("border border-copper bg-panel-2") && map.includes("data-return-encounter"), "site-panel Return keeps the cue and the marker");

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
function costOf(effs, key) {
  return (effs ?? []).reduce((n, e) => n + (e.op === "res" && (e[key] ?? 0) < 0 ? -e[key] : 0), 0);
}
function calmLondon(g) {
  for (const s of world.SITES) {
    if (s.area === "whitechapel" || s.area === "mayfair" || s.area === "city" || s.area === "docks" || s.area === "southwark") {
      if (g.sites[s.id]) g.sites[s.id].state = "normal";
    }
  }
  return g;
}

const NEW = ["dl4", "dl5", "dl6", "dls1", "dls2", "dls3", "dls4", "dls5", "dls6", "xn1", "xn2", "xn3", "xn4", "xn5", "xn6"];
ok(NEW.every((id) => cards.ENCOUNTERS.some((c) => c.id === id)), "ENCOUNTERS has 15 new ids");
ok(cards.PRESSURES.length === 11, "PRESSURES has 11 entries");
ok(cards.COMMISSIONS.length === 13, "COMMISSIONS has 13 entries");
for (const id of NEW) {
  const card = cards.CARD_BY_ID[id];
  ok(!!card?.site, `${id} has a PLACED site`);
  ok(card.approaches.every((a) => !a.test || a.test.diff === 0), `${id} is Standard`);
  ok(card.approaches.every((a) => !(a.cost?.hours)), `${id} costs no Hours`);
  for (const a of card.approaches) {
    ok(costOf(a.failure, "health") <= 2 && costOf(a.failure, "sanity") <= 2, `${id} ${a.id} Fail stays within 2`);
    ok(costOf(a.complicated, "health") <= 1 && costOf(a.complicated, "sanity") <= 1, `${id} ${a.id} Complicated stays within 1`);
  }
}

{
  const g = seat("scholar", "widowed", "Dr. Adelina Crowe", 41);
  ok(g.flags.includes("content-1371"), "a new game sets content-1371");
  ok(!(g.decks["L-DL1"] ?? []).includes("dl1") && !(g.discards["L-DL1"] ?? []).includes("dl1"), "a new game leaves Manifest out of the decks");
  ok(!!cards.CARD_BY_ID.dl1, "Manifest stays in CARD_BY_ID");
  ok(Object.entries(g.decks).every(([key, ids]) => key === "street" || key === "companions" || ids.length <= 12), "no site deck has more than 12 cards");
  const opened = seat("scholar", "widowed", "Dr. Adelina Crowe", 41);
  void opened;
  let bootGame = eng.fresh(41);
  bootGame = eng.patch(bootGame, { playerCount: 1 });
  bootGame = eng.beginCreation(bootGame);
  bootGame = eng.draftProf(bootGame, "scholar");
  bootGame = eng.draftName(bootGame, "Dr. Adelina Crowe");
  bootGame = eng.draftBack(bootGame, "widowed");
  bootGame = eng.draftStep(bootGame, "temper");
  for (const id of validSet("scholar", bootGame.draft.traitOptions)) bootGame = eng.draftTrait(bootGame, id);
  bootGame = eng.confirmInvestigator(bootGame);
  const held = new Set([...(bootGame.commissionDeck ?? []), ...(bootGame.rows.commissions ?? []), ...((bootGame.modal?.kind === "opening" ? bootGame.modal.options : []) ?? [])]);
  ok(held.size === 12, "a new game's Commission deck holds 12 ids");
  const street = g.decks.street ?? [];
  ok(["st1", "st2", "st3", "st4"].every((id) => street.includes(id) || (g.discards.street ?? []).includes(id)), "street cards stay in the street deck");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 42);
  g = eng.debugMove(g, "L-DL1");
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    const id = (g.decks["L-DL1"] ?? [])[0];
    if (!id) break;
    seen.add(id);
    g.decks["L-DL1"] = g.decks["L-DL1"].slice(1);
  }
  ok([...seen].some((id) => NEW.includes(id)), "West India Docks can hold a new Docks card");
  ok(!seen.has("dl1"), "Manifest never appears in a new West India deck");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 43);
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugVitals(g, { shillings: 8, hours: 6 });
  g = eng.debugDrawEncounter(g, "dl4");
  const buy = eng.rollApproaches(g).find((a) => a.id === "B");
  const shot = eng.rollApproaches(g).find((a) => a.id === "A");
  ok(buy && !buy.test && buy.cost?.s === 2, "Buy them off shows no roll and costs 2s");
  ok(shot?.detail === "The shot will be heard, and costs 1 Infamy here, whether it serves you or not.", "A warning shot shows the stake line");
  ok(eng.previewRoll(g, "B", false).odds === "No roll. It succeeds.", "Buy them off shows no roll");
  const stakes = eng.listedStakes(g, g.players[0], buy);
  ok(!/Full:|Complicated:|Fail:/.test(stakes), "Buy them off uses only its fixed text");
  for (const tier of ["full", "complicated", "failure"]) {
    let h = seat("scholar", "widowed", "Dr. Adelina Crowe", 44);
    h = eng.debugMove(h, "L-DL1");
    h = eng.debugDrawEncounter(h, "dl4");
    eng.debugNextRoll(tier);
    h = eng.cast(h, "A", false);
    h = eng.accept(h);
    ok((h.infamy.docks?.[h.players[0].id] ?? 0) >= 1, `A warning shot adds Infamy on ${tier}`);
  }
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 45);
  const decks = JSON.stringify(g.decks);
  const discards = JSON.stringify(g.discards);
  g.flags = g.flags.filter((f) => f !== "content-1371");
  g.decks["L-DL1"] = ["dl1", ...(g.decks["L-DL1"] ?? [])];
  g.displayVersion = "1.370";
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
  ok(loaded.decks["L-DL1"].includes("dl1"), "a v1.370 save can still hold Manifest");
  ok(!loaded.flags.includes("content-1371"), "an old save does not gain content-1371 on load");
  const freshDecks = JSON.stringify(seat("scholar", "widowed", "Dr. Adelina Crowe", 45).decks);
  void decks;
  void discards;
  void freshDecks;
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 46);
  g = calmLondon(g);
  g.omen = ["E1", "E2", "E3", "E4", "E5"];
  g.omenSite = "E1";
  g = eng.debugVitals(g, { terror: 4 });
  eng.debugNightFace(15);
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.terror === 4, "the Terror 4 night stays at Terror 4");
  ok(!g.nightLog.some((e) => /First Market purchase|−1 Sanity|−1 Health|−1s|First Walk|First Whitechapel|First Docks/.test(e.text) && e.title === "The world moves" && /rookery alleys|silk curtains|Thames tide|Gas-lamps gutter|Laughter drifts|parish bell|parlour mirror|Fog-horns|London Stone|Cross Bones/.test(e.text)), "Terror 4 with fewer than 2 worsened sites fires no district event");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 47);
  g = calmLondon(g);
  g = eng.debugMove(g, "L-TC1");
  g.players[0].shillings = 0;
  g = eng.debugVitals(g, { terror: 5, shillings: 4 });
  g.players[0].site = "L-TC1";
  g = throughNight(eng.debugTriggerNight(g));
  const hits = g.nightLog.filter((e) => e.title === "The world moves" && e.text.includes("Gas-lamps gutter along Threadneedle Street"));
  ok(hits.length === 1, "Terror 5 fires the City district event once");
  ok(g.players[0].flags.includes("dist-market"), "the City sets the Market surcharge");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 48);
  g = calmLondon(g);
  g.sites["L-TC1"].state = "tense";
  g.sites["L-TC2"].state = "tense";
  g = eng.debugVitals(g, { terror: 3 });
  g.players[0].site = "L-TC1";
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.nightLog.some((e) => e.text.includes("Gas-lamps gutter along Threadneedle Street")), "2 worsened sites fire the district event below Terror 5");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 49);
  g = calmLondon(g);
  g = eng.debugVitals(g, { terror: 6 });
  g.players[0].atSea = true;
  g = throughNight(eng.debugTriggerNight(g));
  ok(!g.nightLog.some((e) => /rookery alleys|silk curtains|Thames tide|Gas-lamps gutter|Laughter drifts/.test(e.text)), "at sea the district event never fires");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 50);
  g = calmLondon(g);
  g = eng.debugCompanion(g, g.players[0].companion?.id ?? "gammage");
  g.players[0].site = "L-MB1";
  g.sites["L-MB1"].state = "sanctified";
  const purse = g.players[0].shillings;
  g = eng.debugVitals(g, { terror: 6 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(!g.nightLog.some((e) => e.text.includes("Behind drawn silk curtains")), "Safe lodging with a companion skips Mayfair");
  ok(g.players[0].shillings >= purse - 2, "Mayfair skip does not take the shilling");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 51);
  g = calmLondon(g);
  g.players[0].site = "L-MB1";
  g.players[0].companion = null;
  g.sites["L-MB1"].state = "normal";
  g.players[0].shillings = 0;
  g = eng.debugVitals(g, { terror: 6, shillings: 0 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.nightLog.some((e) => e.text.includes("−1 Standing in Mayfair & Belgravia") || e.text.includes("−1s")), "Mayfair applies its listed effect");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 52);
  g = calmLondon(g);
  g.players[0].site = "L-WC2";
  g.sites["L-WC2"].state = "corrupted";
  g.players[0].companion = null;
  const sanity = g.players[0].sanity;
  g = eng.debugVitals(g, { terror: 6 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.players[0].flags.includes("dist-peril:whitechapel") || g.players[0].sanity < sanity, "Whitechapel applies its listed effect");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 53);
  g = calmLondon(g);
  g.players[0].site = "L-SB2";
  g = eng.debugVitals(g, { terror: 6 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.players[0].flags.includes("dist-walk"), "Southwark sets the Walk surcharge");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 54);
  g = calmLondon(g);
  g.players[0].site = "L-DL1";
  g.sites["L-DL1"].state = "corrupted";
  g.players[0].companion = null;
  g = eng.debugVitals(g, { terror: 6 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.players[0].flags.includes("dist-peril:docks") || g.nightLog.some((e) => e.text.includes("−1 Health")), "Docks applies its listed effect");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 55);
  g = calmLondon(g);
  g.sites["L-WC1"].state = "blighted";
  g.sites["L-WC2"].state = "infested";
  g.players[0].site = "L-WC1";
  g = eng.debugVitals(g, { terror: 10 });
  g = throughNight(eng.debugTriggerNight(g));
  ok(g.nightLog.some((e) => e.text.includes("A parish bell tolls thirteen times over Spitalfields")), "Terror 10 uses the High line");
  ok(g.flags.includes("dist-warn:whitechapel") || (g.modal?.kind === "dawn" && (g.modal.lines ?? []).some((l) => l.includes("A parish bell tolls thirteen times"))), "the High line is stored for the Morning Chronicle");
  if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
  if (g.modal?.kind === "dawn") {
    ok((g.modal.lines ?? []).some((l) => l.includes("A parish bell tolls thirteen times over Spitalfields")), "the next Morning Chronicle shows the High line");
  }
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 56);
  g.players[0].flags.push("quiet-next");
  g = eng.debugDrawEncounter(g, "wc2");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  eng.debugNextRoll("complicated");
  g = eng.cast(g, approach.id, false);
  const formula = g.modal?.view?.formula ?? "";
  ok(formula.includes("Street rumour: +1") && !formula.includes("+ +1"), "the roll math line reads Street rumour: +1");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 57);
  g = throughNight(eng.debugTriggerNight(g));
  const lines = eng.nightTelegram(g);
  const last = lines[lines.length - 1];
  ok(last?.heading === "The city" && last.text === "The gas-lamps still hold the dark back, for tonight.", "Terror 0–4 ends with the Low line");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 58);
  g = eng.debugVitals(g, { terror: 6 });
  g = throughNight(eng.debugTriggerNight(g));
  const lines = eng.nightTelegram(g);
  ok(lines[lines.length - 1]?.text === "The fog sits heavier on the eaves, and the city has begun to listen.", "Terror 5–9 ends with the Mid line");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 59);
  g = eng.debugVitals(g, { terror: 10 });
  g = throughNight(eng.debugTriggerNight(g));
  const lines = eng.nightTelegram(g);
  ok(lines[lines.length - 1]?.text === "London no longer pretends to sleep; the streets are waiting for what comes next.", "Terror 10+ ends with the High line");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 60);
  g = eng.debugDrawEncounter(g, "wc2");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  eng.debugNextRoll("full");
  g = eng.cast(g, approach.id, false);
  g = eng.accept(g);
  const prose = g.modal?.view?.prose ?? g.log.map((e) => e.text).join(" ");
  ok(!/You keep the clue|The door shuts behind you|You walk away with what you came for|The street gives up its secret/.test(prose), "a clean Full Success never takes a closer");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 61);
  g = eng.debugDrawEncounter(g, "wc2");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  eng.debugNextRoll("failure");
  g = eng.cast(g, approach.id, false);
  g = eng.accept(g);
  const prose = `${g.modal?.view?.prose ?? ""} ${g.log.map((e) => e.text).join(" ")}`;
  ok(/You keep the clue|The door shuts behind you|You walk away with what you came for|The street gives up its secret/.test(prose), "a failed encounter can end with a closer");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 62);
  g = eng.debugDrawEncounter(g, "wc2");
  const approach = eng.rollApproaches(g).find((a) => a.test);
  eng.debugNextRoll("full");
  g = eng.cast(g, approach.id, false);
  g = eng.accept(g);
  if (g.modal?.kind === "roll") g = eng.carryOn(g);
  ok(g.flags.some((f) => f.startsWith("chron:1|")), "the first choice of the Day is stored");
  g = eng.debugEndVoyage(g);
  ok(eng.chronLines(g).length === 1, "the Chronicle has one line per stored Day");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 63);
  g.flags = g.flags.filter((f) => !f.startsWith("chron:"));
  g.displayVersion = "1.370";
  g = eng.debugEndVoyage(g);
  ok(eng.chronLines(g).length === 0, "a save with no stored choices has no Chronicle lines");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 64);
  const old = JSON.parse(JSON.stringify(g));
  old.flags = old.flags.filter((f) => f !== "content-1371");
  old.pressures = [{ uid: "P1-1-0", id: "P1", site: "L-WC1", area: "whitechapel", deadline: 2 }];
  old.rows.commissions = ["C4", "C8"];
  old.commissionDeck = ["C1"];
  old.displayVersion = "1.370";
  const loaded = eng.repairLoaded(old);
  ok(JSON.stringify(loaded.pressures) === JSON.stringify(old.pressures), "old pressures stay as saved");
  ok(JSON.stringify(loaded.rows.commissions) === JSON.stringify(old.rows.commissions), "old Commission row stays as saved");
  ok(JSON.stringify(loaded.commissionDeck) === JSON.stringify(old.commissionDeck), "old Commission deck stays as saved");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 65);
  let found = false;
  for (let day = 0; day < 6 && !found; day++) {
    if (g.pressures.some((p) => ["P13", "P14", "P15", "P16", "P17"].includes(p.id))) found = true;
    g = throughNight(eng.debugTriggerNight(g));
    if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
    if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  }
  ok(found || g.pressures.some((p) => ["P13", "P14", "P15", "P16", "P17"].includes(p.id)), "a new Pressure can appear across dawns");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 66);
  g.flags = g.flags.filter((f) => f !== "content-1371");
  g.pressures = [];
  g = throughNight(eng.debugTriggerNight(g));
  if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
  ok(!g.pressures.some((p) => ["P13", "P14", "P15", "P16", "P17"].includes(p.id)), "a save without content-1371 never draws P13–P17");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 67);
  g.pressures = [{ uid: "P13-1-0", id: "P13", site: "L-TC1", area: "city", deadline: 3 }];
  g = eng.debugMove(g, "L-TC1");
  g = eng.debugVitals(g, { hours: 4 });
  const hours = g.players[0].hours;
  const vp = g.players[0].vp;
  g = eng.doAction(g, "pressure:P13-1-0");
  ok(g.modal?.kind === "fork" && g.modal.options[0]?.detail === "1 hour, paid when you confirm.", "a new Pressure opens the confirm fork");
  g = eng.fork(g, "press:P13-1-0");
  ok(g.players[0].hours === hours - 1, "answering a new Pressure costs 1 Hour");
  ok(g.players[0].vp === vp + 3, "P13 pays 3 VP");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 68);
  g.players[0].commissions = ["C8"];
  g.players[0].necroT = ["L-SB3", "L-WCH"];
  g = eng.debugMove(g, "L-SB2");
  g = eng.debugVitals(g, { hours: 4 });
  g = eng.deliver(g, "C8");
  ok(g.modal?.kind === "fork" && g.modal.title === "Voices of the Dead", "delivery opens the reward fork");
  const labels = (g.modal?.options ?? []).map((o) => o.label);
  const details = (g.modal?.options ?? []).map((o) => o.detail);
  ok(labels[0] === "Take the deeds" && labels[1] === "Take their favour (+2 Standing, +2s)" && labels[2] === "Claim the relic", "the three reward labels match");
  ok(details[0] === "+4 VP" && details[1] === "+2 Standing here, clears 1 Infamy here, +2s" && details[2] === "1 Relic, +1 VP", "the three reward details match");
  const vp = g.players[0].vp;
  const perks = g.players[0].perks.length;
  g = eng.fork(g, "reward-deeds");
  ok(g.players[0].vp === vp + 4, "Take the deeds pays +4 VP in London");
  ok(g.players[0].perks.length === perks, "delivery gives no perk");
  ok(g.log.some((e) => e.text.startsWith("Delivered: Voices of the Dead.")), "the log reads Delivered plus the reward");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 69);
  g = eng.debugMove(g, "L-WC3");
  g = eng.debugVitals(g, { hours: 6 });
  g = eng.doAction(g, "site");
  const labels = eng.rollApproaches(g).map((a) => a.label);
  ok(labels.includes("Rest in the pews") && labels.includes("Bless your chalk"), "Christ Church opens Rob's labels");
  ok(eng.rollApproaches(g).some((a) => a.detail === "Sit until the bells steady your nerve."), "Christ Church shows Rob's line");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 70);
  g = eng.debugMove(g, "L-WC1");
  g = eng.doAction(g, "site");
  ok(eng.rollApproaches(g).some((a) => a.label === "Bolt the penny bed") && eng.rollApproaches(g).some((a) => a.label === "Buy a round for whispers"), "the Rookery opens Rob's labels");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 71);
  g = eng.debugMove(g, "L-MB2");
  g = eng.doAction(g, "site");
  ok(eng.rollApproaches(g).some((a) => a.label === "Hear the club gossip") && eng.rollApproaches(g).some((a) => a.label === "Copy the Admiralty charts"), "the Carlton opens Rob's labels");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 72);
  g = eng.debugMove(g, "L-SB1");
  g = eng.doAction(g, "site");
  ok(eng.rollApproaches(g).some((a) => a.label === "Copy the packet timetable") && eng.rollApproaches(g).some((a) => a.label === "Question the night porters"), "the Terminus opens Rob's labels");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 73);
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugVitals(g, { hours: 4 });
  const chart = g.players[0].evidence.C;
  g = eng.doAction(g, "site");
  ok(g.modal?.kind === "fork" && g.modal.options[0]?.label === "Play it safe" && g.modal.options[0]?.pills?.includes("Safe"), "Copy a manifest opens Safe");
  ok(g.modal.options[1]?.label === "Press your luck" && g.modal.options[1]?.pills?.includes("Bold") && g.modal.options[1]?.pills?.includes("Cost: −1 Sanity"), "Copy a manifest shows Bold and its cost");
  g = eng.fork(g, "c5-safe");
  ok(g.players[0].evidence.C === chart + 1, "Safe pays the old Chart reward");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 74);
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugVitals(g, { hours: 4, sanity: 6 });
  const chart = g.players[0].evidence.C;
  const sanity = g.players[0].sanity;
  g = eng.doAction(g, "site");
  g = eng.fork(g, "c5-bold");
  ok(g.players[0].evidence.C === chart + 2, "Bold pays the Chart reward plus one more");
  ok(g.players[0].sanity < sanity, "Bold pays the Sanity cost");
}

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("all passed");
