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
const play = readFileSync("src/components/lh/Play.tsx", "utf8");

ok(src.includes('const VER = "1.363"'), "edition constant is 1.363");
ok(root.includes('const APP_NAME = "London Horror v1.363"'), "tab is London Horror v1.363");
ok((root.match(/London Horror v1\.363/g) ?? []).length === 1, "tab shows London Horror v1.363 once");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer each show the version once");
ok(!play.includes("London Horror v1.363"), "the board heading does not hard-code the edition");
ok(root.includes('g.displayVersion==="1.363"') && root.includes('g.displayVersion==="1."+"362"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.363 through 1.326");
ok(src.includes('v === "1." + "362"') && src.includes('v === "1." + "326"'), "loader keeps 1.362 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.363", "new games stamp 1.363 and still save as version 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("horror-seen") && !book.includes("turns elsewhere") && !book.includes("has chosen") && !book.includes("keeps its word"), "booklet gains no line; the one edition stamp stays");
ok(!engine.includes("The Omen turns elsewhere"), "The Omen turns elsewhere is gone");
ok(engine.includes("The Omen has chosen") && engine.includes("The Omen keeps its word"), "the dawn and night lines use Rob's words");
ok((engine.match(/assignOmen\(g\)/g) ?? []).length === 2 && (engine.match(/omenPaper\(g\)/g) ?? []).length === 2, "the omen is drawn in the dawn jump and the Chronicle builder");
ok(engine.includes("applyDawnGuarantee(g)") && engine.includes("omenWouldSpare(g, id)"), "both draws share the guarantee, and it reuses the Mayfair and City spare");
ok(src.includes("THE VEIL HOLDS"), "the veil heading stays");

const LONDON = new Set(["whitechapel", "mayfair", "city", "docks", "southwark"]);
const named = (id) => world.SITES.find((s) => s.id === id).name;
const chosen = (id) => `The Omen has chosen ${named(id)}, and it will not be refused.`;
const kept = (id) => `The Omen keeps its word: a horror settles at ${named(id)}.`;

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

function flattenLondon(g) {
  for (const s of world.SITES) {
    if (!s.id.startsWith("L-")) continue;
    if (s.hidden && !g.hidden[s.id]) continue;
    const rt = g.sites[s.id];
    if (!rt) continue;
    rt.state = "normal";
    rt.manifestation = null;
    rt.ward = false;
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
  g.players[0].health = g.players[0].maxHealth;
  g.players[0].sanity = g.players[0].maxSanity;
  g.terror = Math.min(g.terror, 3);
  g.quietStreak = 0;
  g.cityIgnore = false;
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

function rawOmen(g) {
  const pool = world.SITES.filter((s) => {
    if (!LONDON.has(s.area)) return false;
    if (s.hidden && !g.hidden[s.id]) return false;
    const st = g.sites[s.id]?.state;
    if (!st || st === "corrupted") return false;
    if (s.area === "mayfair" && g.terror < 8 && st === "tense") return false;
    if (s.area === "city" && st === "tense" && !g.cityIgnore) return false;
    return true;
  }).map((s) => s.id);
  const fallback = world.SITES.filter((s) => LONDON.has(s.area) && !(s.hidden && !g.hidden[s.id])).map((s) => s.id);
  const choices = pool.length ? pool : fallback;
  if (!choices.length) return "L-WC1";
  const salt = (Math.imul(g.day, 0x9e3779b1) ^ g.seed ^ 0x85ebca6b) >>> 0;
  return rng.pick(salt || 1, choices).item;
}

function withDraw(g, day, pred) {
  for (let s = 1; s < 200000; s++) {
    g.seed = s;
    const ghost = { ...g, day, seed: s };
    const id = rawOmen(ghost);
    if (pred(id)) return id;
  }
  throw new Error("no omen draw");
}

function horrors(g) {
  return Object.entries(g.sites).filter(([, s]) => s.manifestation).map(([id]) => id);
}

function paper(g) {
  return g.modal?.kind === "dawn" ? g.modal.lines.join(" ") : "";
}

function playNight(g, burns = 0) {
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = Math.max(1, g.players[0].hours);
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

function seatEvent(g, siteId) {
  g.omenDiscard = [siteId];
  g.phase = "night";
  g.nightBase = g.terror;
  g.nightLog = [];
  g.nightQ = [{ t: "event" }, { t: "done" }];
  g.modal = { kind: "night" };
  g.players[0].passed = true;
  g.seed = seedForEvent(20, 0);
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  let guard = 0;
  while (g.phase === "night" && !g.flags.includes("telegram-ready") && !g.result && guard++ < 8) {
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  return g;
}

// 1. A world Blighted site does not fire the guarantee, and the next dawn does not claim one.
{
  let g = ready(seat(4), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "N3", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  g.omen = ["L-MB2", "L-TC2", "L-DL4", "L-SB1"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = eng.debugJump(g, 4, "dawn");
  ok(!paper(g).includes("The Omen has chosen") && g.omenSite?.startsWith("L-"), "day 4 with only St. Louis No. 1 Blighted does not name an Omen choice");
  const terror = g.terror;
  g = playNight(g);
  ok(horrors(g).length === 0 && !g.sites["N3"].manifestation, "that Night seats no horror anywhere");
  ok(g.modal?.kind === "dawn" && !paper(g).includes("The Omen has chosen"), "the next dawn's Chronicle has no The Omen has chosen line");
  ok(g.terror === terror, "the quiet night adds no Terror");
}

// 2. A world horror sets horror-seen only when someone is standing there, or when they confront it.
{
  let g = ready(seat(5), 4);
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugSite(g, "N3", "Blighted");
  g = seatEvent(g, "N3");
  ok(!!g.sites["N3"].manifestation && !g.flags.includes("horror-seen"), "a world horror with no investigator leaves horror-seen unset");
}

{
  let g = ready(seat(6), 4);
  g = eng.debugMove(g, "N3");
  g = eng.debugSite(g, "N3", "Blighted");
  g = seatEvent(g, "N3");
  ok(!!g.sites["N3"].manifestation && g.flags.includes("horror-seen"), "a world horror with an investigator standing there sets horror-seen");
}

{
  let g = ready(seat(7), 4);
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugSite(g, "N3", "Blighted");
  g = seatEvent(g, "N3");
  ok(!g.flags.includes("horror-seen") && !!g.sites["N3"].manifestation, "the confront setup starts with the flag unset");
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = Math.max(1, g.players[0].hours);
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  g = eng.debugMove(g, "N3");
  eng.debugNextRoll("full");
  g = eng.doAction(g, "confront");
  if (g.modal?.kind !== "roll") console.error("confront modal", g.modal?.kind, g.notice, g.players[0].site, g.players[0].passed, g.players[0].hours);
  g = eng.cast(g, "evade", false);
  g = eng.accept(g);
  if (!g.flags.includes("horror-seen")) console.error("confront flag", { modal: g.modal?.kind, settled: g.modal?.kind === "roll" ? g.modal.view?.settled : null, site: g.players[0].site, man: g.sites["N3"].manifestation });
  ok(g.flags.includes("horror-seen"), "confronting a horror on a world site sets horror-seen");
}

{
  let g = ready(seat(8), 4);
  g.pressures = [{ uid: "p12", id: "P12", site: "E10", area: "europe", deadline: 3 }];
  g = eng.debugMove(g, "E10");
  g.phase = "day";
  g.modal = null;
  g = eng.doAction(g, "pressure");
  ok(g.sites["E10"].manifestation?.id === "wraith" && g.flags.includes("horror-seen"), "the other placing function sets horror-seen when an investigator is standing on the world site");
}

// 3. The only Blighted London site is not picked when someone stands on it, or when it is already warded.
{
  let g = ready(seat(9), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC1");
  const drawn = withDraw(g, 4, (id) => id !== "L-WC1");
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === drawn && g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation, "a Blighted London site with an investigator standing on it is not picked");
  ok(!paper(g).includes("The Omen has chosen"), "standing there adds no chosen line");
}

{
  let g = ready(seat(10), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g.sites["L-WC1"].ward = true;
  g = eng.debugMove(g, "L-WC1");
  const drawn = withDraw(g, 4, (id) => id !== "L-WC1");
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === drawn && g.sites["L-WC1"].ward === true, "a warded Blighted site someone is standing on is not picked, and the ward is not spent");
  ok(!paper(g).includes("The Omen has chosen"), "that ward adds no chosen line");
}

{
  let g = ready(seat(11), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g.sites["L-WC1"].ward = true;
  g = eng.debugMove(g, "L-WC2");
  const drawn = withDraw(g, 4, (id) => id !== "L-WC1");
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === drawn && g.sites["L-WC1"].ward === true && g.sites["L-WC1"].state === "blighted", "a Blighted London site already warded at dawn is not picked, and the ward is not spent");
  g.omen = ["L-MB2", "L-TC2", "L-DL4"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = playNight(g);
  ok(g.sites["L-WC1"].ward === true && !g.sites["L-WC1"].manifestation, "the night does not spend the ward the guarantee refused");
}

// 4. One Blighted London site is named at dawn and becomes Infested with a horror that night. Night 5 is ordinary.
{
  let g = ready(seat(12), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === "L-WC1" && paper(g).includes(chosen("L-WC1")), "day 4 Chronicle names the Blighted site with The Omen has chosen");
  const terror = g.terror;
  g = playNight(g);
  ok(g.sites["L-WC1"].state === "infested" && !!g.sites["L-WC1"].manifestation, "that Night the site is Infested with a horror");
  ok(g.flags.includes("horror-seen") && g.terror === terror, "the horror is recorded and the guarantee adds no Terror");
  ok(!said(g).includes("The Omen turns elsewhere") && !said(g).includes("keeps its word"), "the Blighted night uses the ordinary Omen");
  ok(g.modal?.kind === "dawn" && !paper(g).includes("The Omen has chosen"), "Night 5's dawn does not choose again");
  const before = horrors(g).slice();
  g = eng.dismissDawn(g);
  g.omenSite = "L-SB3";
  g.omen = ["L-TC2", "L-DL4"];
  g.sites["L-SB3"].state = "tense";
  g.sites["L-TC2"].state = "normal";
  g.sites["L-DL4"].state = "normal";
  g = playNight(g);
  if (horrors(g).join() !== before.join() || g.sites["L-SB3"].state !== "blighted") {
    console.error("night5", { before, horrors: horrors(g), sb3: g.sites["L-SB3"].state, omen: g.omenSite, result: g.result?.reason, night: g.nightLog.map((e) => e.title + ": " + e.text) });
  }
  ok(horrors(g).join() === before.join() && g.sites["L-SB3"].state === "blighted", "Night 5 is a normal Omen and adds no horror");
  ok(!said(g).includes("keeps its word") && !said(g).includes("turns elsewhere"), "Night 5 keeps the old log");
}

// 5. The normal draw misses the Blighted site. Dawn still names the Blighted one.
{
  let g = ready(seat(13), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  const drawn = withDraw(g, 4, (id) => id !== "L-WC1" && g.sites[id]?.state !== "blighted");
  g = eng.debugJump(g, 4, "dawn");
  ok(drawn !== "L-WC1" && g.omenSite === "L-WC1", "when the draw is not Blighted, the dawn Omen site is the Blighted one");
  ok(paper(g).includes(chosen("L-WC1")), "the Chronicle names that Blighted site");
}

// 6. No Blighted London site, one empty Infested London site: dawn names it, and the night seats a horror without worsening the draw.
{
  let g = ready(seat(14), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-DL2", "Infested");
  ok(!g.sites["L-DL2"].manifestation && !g.flags.includes("horror-seen"), "Debug Set site Infested places no horror");
  g = eng.debugMove(g, "L-WC2");
  const drawn = withDraw(g, 4, (id) => id !== "L-DL2");
  const drawnBefore = g.sites[drawn].state;
  g.omen = ["L-MB2", "L-TC2", "L-SB1"].filter((id) => id !== drawn);
  for (const id of g.omen) g.sites[id].state = "normal";
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === "L-DL2" && paper(g).includes(chosen("L-DL2")), "the dawn Chronicle names the empty Infested site");
  g = playNight(g);
  ok(said(g).includes(kept("L-DL2")), "the night log says the Omen keeps its word");
  ok(g.sites["L-DL2"].state === "infested" && !!g.sites["L-DL2"].manifestation, "a horror settles and the site is not worsened");
  ok(g.sites[drawn].state === drawnBefore, "the drawn site is not worsened");
  ok(!said(g).includes("turns elsewhere"), "the old swap line is not used");
}

// 7. Ward the named Blighted site during the day. The ward is spent, no horror, and the next dawn names a site again.
{
  let g = ready(seat(15), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugJump(g, 4, "dawn");
  ok(g.omenSite === "L-WC1" && paper(g).includes(chosen("L-WC1")), "the morning names the Blighted site before it is warded");
  g = eng.dismissDawn(g);
  g = eng.debugMove(g, "L-WC1");
  const chalk = g.players[0].items.findIndex((i) => i.id === "chalk");
  ok(chalk >= 0, "the occultist is holding Chalk & Salt");
  g = eng.useItem(g, chalk);
  ok(g.sites["L-WC1"].ward === true && !g.players[0].items.some((i) => i.id === "chalk"), "Use spends the chalk and wards the site");
  g = eng.debugMove(g, "L-WC2");
  g.omen = ["L-MB2", "L-TC2", "L-DL4"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = playNight(g);
  ok(g.sites["L-WC1"].ward === false && g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation && !g.flags.includes("horror-seen"), "the ward is spent and no horror appears that night");
  ok(said(g).includes("was warded") && said(g).includes("The salt holds. The ward is spent."), "the ward uses the Omen's normal line");
  ok(g.modal?.kind === "dawn" && g.omenSite === "L-WC1" && paper(g).includes(chosen("L-WC1")), "the next dawn names a site again");
}

// 8. Days 1 to 3 keep the old draw. Mayfair and the City still spare their first omen.
{
  let g = ready(seat(16), 3);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  const drawn = withDraw(g, 3, (id) => id !== "L-WC1");
  g = eng.debugJump(g, 3, "dawn");
  ok(g.omenSite === drawn && !paper(g).includes("The Omen has chosen"), "day 3 keeps the ordinary draw and the old Chronicle line");
  g.omen = ["L-MB2", "L-TC2"];
  g.sites["L-MB2"].state = "normal";
  g.sites["L-TC2"].state = "normal";
  g = playNight(g);
  ok(g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation && !g.flags.includes("horror-seen"), "Night 3 does not force a horror");
  ok(!said(g).includes("The Omen turns elsewhere") && !said(g).includes("has chosen"), "Night 3 keeps the old log");
}

{
  let g = ready(seat(17), 2);
  g = eng.debugSite(g, "L-MB1", "Tense");
  g.omenSite = "L-MB1";
  g.terror = 3;
  g = playNight(g);
  ok(g.sites["L-MB1"].state === "tense" && said(g).includes("Mayfair insists"), "Mayfair's first-omen exception still holds");
}

{
  let g = ready(seat(18), 2);
  g = eng.debugSite(g, "L-TC1", "Tense");
  g.omenSite = "L-TC1";
  g.cityIgnore = false;
  g = playNight(g);
  ok(g.sites["L-TC1"].state === "tense" && g.cityIgnore === true && said(g).includes("ignores the Act's first omen"), "the City's first omen is still ignored");
}

// 9. A breach still places one horror. A world Omen still worsens a world site.
{
  let g = ready(seat(19), 2);
  g = eng.debugSite(g, "L-WC1", "Corrupted");
  g = eng.debugSite(g, "L-WC2", "Blighted");
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Corrupted");
  g = eng.debugSite(g, "L-WC2", "Blighted");
  g.omenSite = "L-WC1";
  g = playNight(g);
  ok(g.sites["L-WC2"].state === "infested" && horrors(g).filter((id) => id === "L-WC2").length === 1, "a breach that reaches Infested still places one horror");
}

{
  let g = ready(seat(20), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "N3", "Tense");
  g.omenSite = "L-MB2";
  g.sites["L-MB2"].state = "normal";
  g.omen = ["N3", "L-TC2"];
  g.sites["L-TC2"].state = "normal";
  g = eng.debugMove(g, "L-WC2");
  g = playNight(g);
  ok(g.sites["N3"].state === "blighted" && !g.sites["N3"].manifestation, "a world Omen still worsens a world site");
  ok(g.sites["L-MB2"].state === "tense", "the named London Omen still worsens its own site");
}

// 10. Banish, Cleanse, and Sanctify still clear a horror. Debug Set site still places none.
{
  let g = ready(seat(21), 2);
  g = eng.debugMove(g, "L-WC1");
  g.sites["L-WC1"].state = "infested";
  g.sites["L-WC1"].manifestation = { id: "wraith", hits: 0 };
  eng.debugNextRoll("full");
  g = eng.doAction(g, "confront");
  g = eng.cast(g, "force", false);
  g = eng.accept(g);
  ok(!g.sites["L-WC1"].manifestation, "a manifestation can still be banished");
}

{
  let g = ready(seat(22), 2);
  g = eng.debugMove(g, "L-SB2");
  g.sites["L-SB2"].state = "infested";
  g.sites["L-SB2"].manifestation = { id: "mourners", hits: 0 };
  g.players[0].reagents = 5;
  g.players[0].hours = 6;
  eng.debugNextRoll("full");
  g = eng.performRitual(g, "cleanse");
  g = eng.cast(g, "A", false);
  g = eng.accept(g);
  ok(!g.sites["L-SB2"].manifestation && g.sites["L-SB2"].state === "blighted", "Cleanse still clears the horror");
}

{
  let g = ready(seat(23), 2);
  g = eng.debugMove(g, "L-DL2");
  g.sites["L-DL2"].state = "infested";
  g.sites["L-DL2"].manifestation = { id: "mourners", hits: 0 };
  g.players[0].reagents = 5;
  g.players[0].hours = 6;
  g.players[0].evidence.A = 2;
  eng.debugNextRoll("full");
  g = eng.performRitual(g, "great");
  g = eng.cast(g, "A", false);
  g = eng.accept(g);
  ok(g.sites["L-DL2"].state === "sanctified" && !g.sites["L-DL2"].manifestation, "Sanctify still clears the horror");
}

{
  let g = ready(seat(24), 4);
  g = eng.debugSite(g, "L-WC1", "Infested");
  ok(!g.sites["L-WC1"].manifestation, "Debug Set site Infested still places no horror");
  g.sites["L-WC1"].manifestation = { id: "wraith", hits: 0 };
  g = eng.debugSite(g, "L-WC1", "Calm");
  ok(g.sites["L-WC1"].state === "normal" && !g.sites["L-WC1"].manifestation, "Debug Set site to Calm still clears a horror");
}

// 11. Saves from v1.329 through v1.362 load unchanged. A v1.362 horror-seen flag stays, and that game gets no guarantee.
{
  for (const v of ["1.329", "1.345", "1.362"]) {
    let g = seat(25);
    g.displayVersion = v;
    g.players[0].name = "Mrs. Catherine Lloyd";
    g.sites["L-SB2"].state = "blighted";
    g.flags = g.flags.filter((f) => f !== "horror-seen");
    if (v === "1.362") {
      g.flags.push("horror-seen");
      g.sites["N3"].manifestation = { id: "wraith", hits: 0 };
    }
    const snap = JSON.parse(JSON.stringify(g));
    const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
    ok(loaded.version === 1 && loaded.displayVersion === v, `a v${v} save keeps version 1 and its stamp`);
    ok(loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.sites["L-SB2"].state === "blighted", `a v${v} save keeps the investigator and the board`);
    ok(JSON.stringify(loaded.flags) === JSON.stringify(snap.flags), `a v${v} save adds nothing to the flags on load`);
    ok(JSON.stringify(loaded.sites) === JSON.stringify(snap.sites), `a v${v} save recalculates no site on load`);
    if (v === "1.362") {
      flattenLondon(loaded);
      loaded.sites["L-WC1"].state = "blighted";
      loaded.sites["N3"].manifestation = { id: "wraith", hits: 0 };
      const dawn = eng.debugJump(loaded, 4, "dawn");
      ok(dawn.flags.includes("horror-seen") && !paper(dawn).includes("The Omen has chosen"), "a v1.362 save that already has horror-seen gets no guarantee");
    }
  }
}

{
  const ended = eng.debugEndVoyage(seat(26));
  ok(ended.result?.veil === true && ended.result?.reason === "London endures. You have won.", "End voyage still holds the veil");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.363 check passed");
