import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const rng = await server.ssrLoadModule("/src/game/rng.ts");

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

ok(src.includes('const VER = "1.362"'), "edition constant is 1.362");
ok(root.includes('const APP_NAME = "London Horror v1.362"'), "tab is London Horror v1.362");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer each show the version once");
ok(root.includes('g.displayVersion==="1.362"') && root.includes('g.displayVersion==="1."+"361"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.362 through 1.326");
ok(src.includes('v === "1." + "361"') && src.includes('v === "1." + "326"'), "loader keeps 1.361 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.362", "new games stamp 1.362 and still save as version 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("horror-seen") && !book.includes("turns elsewhere"), "booklet gains no line; the one edition stamp stays");
ok(engine.includes('if (!g.flags.includes("horror-seen")) g.flags.push("horror-seen")'), "horror-seen is the one new flag");
ok(src.includes("THE VEIL HOLDS"), "the veil heading stays");

function seat(seed = 3) {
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

function clearHorrors(g) {
  for (const site of Object.values(g.sites)) site.manifestation = null;
  g.flags = g.flags.filter((f) => f !== "horror-seen");
  return g;
}

function calmExtraBlight(g, keep) {
  for (const s of world.SITES) {
    if (s.id === keep) continue;
    if (s.hidden && !g.hidden[s.id]) continue;
    if (g.sites[s.id]?.state === "blighted") g.sites[s.id].state = "tense";
  }
  return g;
}

function ready(g, day) {
  clearHorrors(g);
  g.day = day;
  g.act = day <= 3 ? 1 : day <= 6 ? 2 : 3;
  g.phase = "day";
  g.modal = null;
  g.result = null;
  g.antagonists = [];
  g.pressures = [
    { uid: "hold-1", id: "P1", site: "L-WC2", area: "whitechapel", deadline: 5 },
    { uid: "hold-2", id: "P3", site: "L-DL1", area: "docks", deadline: 5 },
  ];
  g.imperatives = g.imperatives.map((imp) => ({ ...imp, clock: 0, stage: 0 }));
  g.omen = ["L-MB2", "L-TC2", "L-DL4", "L-SB1"];
  g.omenDiscard = ["L-DL4"];
  g.players[0].passed = false;
  g.players[0].hours = 6;
  g.players[0].shillings = Math.max(4, g.players[0].shillings);
  g.terror = Math.min(g.terror, 4);
  g.nightQ = [];
  g.flags = g.flags.filter((f) => f !== "telegram-ready" && !f.startsWith("omen-held:"));
  return g;
}
function seedForEvent(face, burns) {
  for (let s = 1; s < 500000; s++) {
    let seed = s;
    for (let i = 0; i < burns; i++) seed = rng.int(seed, 6).seed;
    if (rng.die(seed, 20).n === face) return s;
  }
  throw new Error(`no seed for event ${face}`);
}

function horrors(g) {
  return Object.entries(g.sites).filter(([, s]) => s.manifestation).map(([id]) => id);
}

function playNight(g, burns = 0) {
  g.seed = seedForEvent(6, burns);
  eng.debugNightFace(6);
  let guard = 0;
  if (g.phase === "day" && !g.modal) g = eng.doAction(g, "pass");
  while (guard++ < 48) {
    if (g.result) return g;
    const m = g.modal;
    if (m?.kind === "fork") {
      const prefer = m.options.find((o) => o.id === "watch-sleep" && !o.blocked);
      const opt = prefer ?? m.options.find((o) => !o.blocked) ?? m.options[0];
      if (!opt) break;
      const next = eng.fork(g, opt.id);
      if (next === g) break;
      g = next;
      continue;
    }
    if (m?.kind === "choice" && m.sites?.length) {
      g = eng.chooseSpread(g, m.sites[0]);
      continue;
    }
    if (m?.kind === "final" || m?.kind === "heir") return g;
    if (g.flags?.includes("telegram-ready")) return eng.readAndRise(g);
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

function said(g) {
  return [...g.log.map((e) => e.text), ...g.players[0].journal.map((e) => e.text), ...g.nightLog.map((e) => e.text)].join(" | ");
}

const named = (id) => world.SITES.find((s) => s.id === id).name;

// 1. Night 4, one Blighted site, no horror: that site becomes Infested with a horror.
{
  let g = ready(seat(4), 4);
  const site = "L-WC1";
  const drawn = "L-SB2";
  g = eng.debugSite(g, site, "Blighted");
  calmExtraBlight(g, site);
  g.omenSite = drawn;
  const drawnBefore = g.sites[drawn].state;
  const terrorBefore = g.terror;
  g = playNight(g, 1);
  const journal = g.players[0].journal.map((e) => e.text).join(" ");
  ok(g.sites[site].state === "infested" && !!g.sites[site].manifestation, "Night 4 puts a horror on the Blighted site");
  ok(journal.includes(named(site)) && /infested/i.test(journal), "the Journal names that site as infested");
  ok(g.flags.includes("horror-seen"), "placing the horror records horror-seen");
  ok(g.sites[drawn].state === drawnBefore, "the drawn site is not worsened that night");
  ok(said(g).includes(`The Omen turns elsewhere: ${named(site)}.`), "the swap is logged in the Omen's words");
  ok(!said(g).includes("Terror") || g.terror === terrorBefore || !/turns elsewhere[\s\S]{0,80}Terror/.test(said(g)), "the guarantee line adds no Terror");
  ok(g.sites[site].state !== "corrupted", "the site takes one step, to Infested");
}

// 2. The next night is a normal Omen: no second forced horror.
{
  let g = ready(seat(5), 4);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  calmExtraBlight(g, "L-WC1");
  g.omenSite = "L-SB2";
  g = playNight(g, 1);
  if (!(g.day === 5 && g.flags.includes("horror-seen") && horrors(g).length === 1)) {
    console.error("debug night4", { day: g.day, phase: g.phase, modal: g.modal?.kind, result: g.result?.reason, flag: g.flags.includes("horror-seen"), horrors: horrors(g), terror: g.terror, alive: g.players[0].alive, sanity: g.players[0].sanity, health: g.players[0].health });
  }
  ok(g.day === 5 && g.flags.includes("horror-seen") && horrors(g).length === 1, "Night 4 leaves one horror and advances to day 5");
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = 6;
  g.omenSite = "L-MB1";
  g.omen = ["L-MB2", "L-TC2"];
  const before = horrors(g).slice();
  const elsewhere = g.log.filter((e) => e.text.includes("The Omen turns elsewhere")).length;
  g = playNight(g);
  const turned = g.nightLog.some((e) => e.text.includes("The Omen turns elsewhere")) || g.log.filter((e) => e.text.includes("The Omen turns elsewhere")).length > elsewhere;
  ok(!turned && horrors(g).join() === before.join(), "Night 5 is the normal Omen and adds no horror");
}

// 3. A horror already on the board: Night 4 is the normal Omen.
{
  let g = ready(seat(6), 4);
  g.seed = seedForEvent(20, 0);
  g.omenDiscard = ["L-DL2"];
  g.phase = "night";
  g.nightBase = g.terror;
  g.nightLog = [];
  g.nightQ = [{ t: "event" }, { t: "done" }];
  g.modal = { kind: "night" };
  g.players[0].passed = true;
  g = eng.advanceNight(g);
  while (g.phase === "night" && !g.flags.includes("telegram-ready") && !g.result) {
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  ok(horrors(g).includes("L-DL2") && g.flags.includes("horror-seen"), "the night event places a horror and records it");
  if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = 6;
  g.antagonists = [];
  const blight = "L-WC1";
  g = eng.debugSite(g, blight, "Blighted");
  calmExtraBlight(g, blight);
  g.omenSite = "L-SB2";
  g.omen = ["L-MB2", "L-TC2", "L-DL4", "L-SB1"];
  const stateBefore = g.sites[blight].state;
  const count = horrors(g).length;
  g = playNight(g);
  if (!(g.sites[blight].state === stateBefore && horrors(g).length === count && !g.nightLog.some((e) => e.text.includes("The Omen turns elsewhere")))) {
    console.error("debug already", { state: g.sites[blight].state, before: stateBefore, horrors: horrors(g), count, turned: g.nightLog.filter((e) => /elsewhere/.test(e.text)).map((e) => e.text) });
  }
  ok(g.sites[blight].state === stateBefore && horrors(g).length === count && !g.nightLog.some((e) => e.text.includes("The Omen turns elsewhere")), "with a horror already out, Night 4 does not force another");
}

// 3b. The night event's horror earlier that same night: no second from the guarantee.
{
  let g = ready(seat(7), 4);
  const blight = "L-WC1";
  g = eng.debugSite(g, blight, "Blighted");
  calmExtraBlight(g, blight);
  g.omenSite = "L-SB2";
  g.omenDiscard = ["L-DL2"];
  g.players[0].passed = true;
  g.phase = "night";
  g.nightBase = g.terror;
  g.nightLog = [];
  g.nightQ = [
    { t: "event" },
    { t: "omen-named" },
    { t: "done" },
  ];
  g.modal = { kind: "night" };
  g.seed = seedForEvent(20, 0);
  g = eng.advanceNight(g);
  while (g.phase === "night" && !g.flags.includes("telegram-ready") && !g.result) {
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
  if (!(horrors(g).length === 1 && horrors(g)[0] === "L-DL2" && g.sites[blight].state === "blighted")) {
    console.error("debug earlier", { horrors: horrors(g), blight: g.sites[blight].state, night: g.nightLog.map((e) => e.title + ": " + e.text) });
  }
  ok(horrors(g).length === 1 && horrors(g)[0] === "L-DL2" && g.sites[blight].state === "blighted", "a horror placed earlier that night is not followed by a second");
}

// 4. Nights 1 to 3 do not force one. Mayfair and City exceptions still read the same.
{
  let g = ready(seat(8), 3);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  calmExtraBlight(g, "L-WC1");
  g.omenSite = "L-SB2";
  const before = g.sites["L-SB2"].state;
  g = playNight(g);
  ok(g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation && !g.flags.includes("horror-seen"), "Night 3 does not force a horror");
  ok(g.sites["L-SB2"].state !== before && !said(g).includes("The Omen turns elsewhere"), "Night 3 worsens the drawn site and keeps the old log");
}

{
  let g = ready(seat(9), 2);
  g = eng.debugSite(g, "L-MB1", "Tense");
  g.omenSite = "L-MB1";
  g.terror = 3;
  g = playNight(g);
  ok(g.sites["L-MB1"].state === "tense" && said(g).includes("Mayfair insists"), "Mayfair's first-omen exception still holds");
}

{
  let g = ready(seat(10), 2);
  g = eng.debugSite(g, "L-TC1", "Tense");
  g.omenSite = "L-TC1";
  g.cityIgnore = false;
  g = playNight(g);
  if (!(g.sites["L-TC1"].state === "tense" && g.cityIgnore === true && said(g).includes("ignores the Act's first omen"))) {
    console.error("debug city", { state: g.sites["L-TC1"].state, city: g.cityIgnore, omen: g.omenSite, day: g.day, phase: g.phase, modal: g.modal?.kind, bits: said(g).slice(0, 500) });
  }
  ok(g.sites["L-TC1"].state === "tense" && g.cityIgnore === true && said(g).includes("ignores the Act's first omen"), "the City's first omen is still ignored");
}

// 5. Ward the Blighted site while standing on it: ward spent, no horror; the next night places it once they are not standing there.
{
  let g = ready(seat(11), 4);
  const site = "L-WC1";
  g = eng.debugSite(g, site, "Blighted");
  calmExtraBlight(g, site);
  g.omenSite = "L-SB2";
  g = eng.debugMove(g, site);
  const chalk = g.players[0].items.findIndex((i) => i.id === "chalk");
  ok(chalk >= 0, "the occultist is holding Chalk & Salt");
  g = eng.useItem(g, chalk);
  ok(g.sites[site].ward === true && !g.players[0].items.some((i) => i.id === "chalk"), "Use spends the chalk and wards the site");
  g = playNight(g);
  if (!(g.sites[site].ward === false && g.sites[site].state === "blighted" && !g.sites[site].manifestation && !g.flags.includes("horror-seen"))) {
    console.error("debug ward", { ward: g.sites[site].ward, state: g.sites[site].state, man: g.sites[site].manifestation, flag: g.flags.includes("horror-seen"), horrors: horrors(g), day: g.day, where: g.players[0].site });
  }
  ok(g.sites[site].ward === false && g.sites[site].state === "blighted" && !g.sites[site].manifestation && !g.flags.includes("horror-seen"), "the ward is spent and no horror appears that night");
  ok(said(g).includes("was warded") && said(g).includes("The salt holds. The ward is spent."), "the ward uses the Omen's normal line");
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = 6;
  g.antagonists = [];
  g.pressures = [];
  g.omen = ["L-MB2", "L-TC2"];
  g.omenSite = "L-SB2";
  calmExtraBlight(g, site);
  g = eng.debugMove(g, "L-SB3");
  g.pressures = [
    { uid: "hold-1", id: "P1", site: "L-WC2", area: "whitechapel", deadline: 5 },
    { uid: "hold-2", id: "P3", site: "L-DL1", area: "docks", deadline: 5 },
  ];
  g = playNight(g, 1);
  if (!(g.sites[site].state === "infested" && !!g.sites[site].manifestation)) {
    console.error("debug next", { state: g.sites[site].state, man: !!g.sites[site].manifestation, flag: g.flags.includes("horror-seen"), horrors: horrors(g), where: g.players[0].site, day: g.day });
  }
  ok(g.sites[site].state === "infested" && !!g.sites[site].manifestation, "the next night places the horror on that site");
}

// 5b. Still standing the next night: that site is not picked; another Blighted site is.
{
  let g = ready(seat(12), 4);
  const stood = "L-WC1";
  const other = "L-DL2";
  g = eng.debugSite(g, stood, "Blighted");
  g = eng.debugSite(g, other, "Blighted");
  calmExtraBlight(g, stood);
  g = eng.debugSite(g, other, "Blighted");
  g.omenSite = "L-SB2";
  g = eng.debugMove(g, stood);
  g = playNight(g, 1);
  ok(g.sites[stood].state === "blighted" && !g.sites[stood].manifestation, "a Blighted site with a living investigator is not picked");
  ok(g.sites[other].state === "infested" && !!g.sites[other].manifestation, "another Blighted site is used");
}

// 6. No Blighted site, an Infested site with no horror gets one, and the drawn site is not worsened.
{
  let g = ready(seat(13), 4);
  for (const s of world.SITES) {
    if (g.sites[s.id]?.state === "blighted") g.sites[s.id].state = "tense";
  }
  const infested = "L-DL2";
  const drawn = "L-SB2";
  g = eng.debugSite(g, infested, "Infested");
  ok(!g.sites[infested].manifestation && !g.flags.includes("horror-seen"), "Debug Set site Infested places no horror");
  g.omenSite = drawn;
  const drawnBefore = g.sites[drawn].state;
  g = playNight(g, 1);
  ok(!!g.sites[infested].manifestation && g.sites[infested].state === "infested", "an Infested site with no horror receives one");
  ok(g.sites[drawn].state === drawnBefore, "that placement does not also worsen the drawn site");
}

// 6b. Neither Blighted nor an empty Infested site: the night is the normal Omen, and the next night tries again.
{
  let g = ready(seat(14), 4);
  for (const s of world.SITES) {
    if (!g.sites[s.id]) continue;
    if (g.sites[s.id].state === "blighted" || g.sites[s.id].state === "infested") g.sites[s.id].state = "tense";
  }
  const drawn = "L-SB2";
  g = eng.debugSite(g, drawn, "Calm");
  g.omenSite = drawn;
  g = playNight(g);
  ok(g.sites[drawn].state === "tense" && !g.flags.includes("horror-seen") && horrors(g).length === 0, "with neither, Night 4 is the normal Omen");
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = 6;
  g.antagonists = [];
  const site = "L-WC1";
  g = eng.debugSite(g, site, "Blighted");
  calmExtraBlight(g, site);
  g.omenSite = "L-MB1";
  g.omen = ["L-MB2", "L-TC2"];
  g = playNight(g, 1);
  ok(g.sites[site].state === "infested" && !!g.sites[site].manifestation, "the next night tries again and places the horror");
}

// 7. Occupied Blighted, no other Blighted, an empty Infested site is used.
{
  let g = ready(seat(15), 4);
  for (const s of world.SITES) if (g.sites[s.id]?.state === "blighted") g.sites[s.id].state = "tense";
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugSite(g, "L-DL2", "Infested");
  g = eng.debugMove(g, "L-WC1");
  g.omenSite = "L-SB2";
  const drawnBefore = g.sites["L-SB2"].state;
  g = playNight(g, 1);
  ok(g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation, "the occupied Blighted site is left alone");
  ok(!!g.sites["L-DL2"].manifestation && g.sites["L-SB2"].state === drawnBefore, "the empty Infested site gets the horror and the drawn site does not worsen");
}

// 8. A v1.361 save loads unchanged.
{
  let g = seat(16);
  g.displayVersion = "1.361";
  g.players[0].name = "Mrs. Catherine Lloyd";
  g.sites["L-SB2"].state = "blighted";
  g.flags = g.flags.filter((f) => f !== "horror-seen");
  const snap = JSON.parse(JSON.stringify(g));
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
  ok(loaded.version === 1 && loaded.displayVersion === "1.361", "a v1.361 save keeps version 1 and its stamp");
  ok(loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.sites["L-SB2"].state === "blighted", "the investigator and the board are unchanged");
  ok(!loaded.flags.includes("horror-seen") && JSON.stringify(loaded.flags) === JSON.stringify(snap.flags), "nothing is added to the flags on load");
  ok(JSON.stringify(loaded.sites) === JSON.stringify(snap.sites), "no site is recalculated on load");
}

// Regressions: debug site, breach once, end voyage, terror not raised by the swap itself.
{
  let g = ready(seat(17), 4);
  g = eng.debugSite(g, "L-WC1", "Infested");
  ok(!g.sites["L-WC1"].manifestation, "Debug Set site Infested still places no horror");
  g.sites["L-WC1"].manifestation = { id: "wraith", hits: 0 };
  g = eng.debugSite(g, "L-WC1", "Calm");
  ok(g.sites["L-WC1"].state === "normal" && !g.sites["L-WC1"].manifestation, "Debug Set site to Calm still clears a horror");
}

{
  let g = ready(seat(18), 2);
  g = eng.debugSite(g, "L-WC1", "Corrupted");
  g = eng.debugSite(g, "L-WC2", "Blighted");
  calmExtraBlight(g, "L-WC2");
  g = eng.debugSite(g, "L-WC1", "Corrupted");
  g.omenSite = "L-WC1";
  g = playNight(g);
  const choiceHit = g.sites["L-WC2"].state === "infested" && !!g.sites["L-WC2"].manifestation;
  ok(choiceHit && horrors(g).filter((id) => id === "L-WC2").length === 1, "a breach that reaches Infested still places one horror");
}

{
  const ended = eng.debugEndVoyage(seat(19));
  ok(ended.result?.veil === true && ended.result?.reason === "London endures. You have won.", "End voyage still holds the veil");
}

{
  let g = ready(seat(21), 4);
  g.omenSite = "L-SB2";
  g = playNight(g, 1);
  ok(horrors(g).length >= 1, "a quiet board has a horror by Night 4");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.362 check passed");
