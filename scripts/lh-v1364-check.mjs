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
const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");

const EASE = "The Rookery eases from infested to tense: a stall stays open there, so reagents can still be bought.";
const WARD = "The Rookery was warded. Tonight's Omen is stopped. The salt holds. The ward is spent.";
const CHOSEN = "The Omen has chosen The Rookery, and it will not be refused.";
const KEPT = "The Omen keeps its word: a horror settles at The Rookery.";
const SCHEME = "The Drowned Prophet infests The Rookery, which is now infested.";

ok(src.includes('const VER = "1.364"'), "edition is 1.364");
ok(root.includes('const APP_NAME = "London Horror v1.364"'), "tab is 1.364");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.364"') && root.includes('g.displayVersion==="1."+"363"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.364 through 1.326");
ok(src.includes('v === "1." + "363"') && src.includes('v === "1." + "326"'), "loader keeps 1.363 through 1.326");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.364", "new games show 1.364 and still save as version 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1 && !book.includes("eases from") && !book.includes("which is now") && !book.includes("keeps its word"), "the booklet gains no line and the stamp stays the template");
ok(src.includes("THE VEIL HOLDS"), "the veil heading stays");
ok(src.includes("return [null, null, null]") && src.includes("TITLE_DELETE") && src.includes("Overwrite Slot"), "three save slots still view, continue, delete, and overwrite");
ok(debug.includes("if (!seat) return null"), "the Debug panel stays on seat links");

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
  for (const site of Object.values(g.sites)) site.manifestation = null;
  g.flags = g.flags.filter((f) => f !== "horror-seen");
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
  g.players[0].health = g.players[0].maxHealth;
  g.players[0].sanity = g.players[0].maxSanity;
  g.terror = Math.min(g.terror, 3);
  g.cityIgnore = false;
  g.nightQ = [];
  g.flags = g.flags.filter((f) => f !== "telegram-ready" && !f.startsWith("omen-held:"));
  return g;
}

function seedForEvent(face) {
  for (let s = 1; s < 200000; s++) if (rng.die(s, 20).n === face) return s;
  throw new Error("no event seed");
}

function paper(g) {
  return g.modal?.kind === "dawn" ? g.modal.lines.join(" ") : "";
}

function said(g) {
  return [...g.log.map((e) => e.text), ...g.players[0].journal.map((e) => e.text), ...g.nightLog.map((e) => e.text)].join(" | ");
}

function playNight(g) {
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  g.phase = "day";
  g.modal = null;
  g.players[0].passed = false;
  g.players[0].hours = Math.max(1, g.players[0].hours);
  g.seed = seedForEvent(6);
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

{
  let g = ready(seat(4), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Infested");
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugJump(g, 4, "dawn");
  ok(paper(g).includes(CHOSEN) && !g.sites["L-WC1"].manifestation, "day 4 Chronicle names the empty Infested Rookery");
  g = eng.dismissDawn(g);
  g = eng.debugMove(g, "L-WC1");
  const chalk = g.players[0].items.findIndex((i) => i.id === "chalk");
  g = eng.useItem(g, chalk);
  ok(g.sites["L-WC1"].ward === true && said(g).includes("The Rookery is warded."), "Chalk & Salt wards The Rookery");
  g = eng.debugMove(g, "L-WC2");
  g.omen = ["L-MB2", "L-TC2", "L-DL4"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = playNight(g);
  const word = (said(g).match(/The Omen keeps its word/g) ?? []).length;
  ok(said(g).includes(WARD) && word === 0 && !g.sites["L-WC1"].manifestation && g.sites["L-WC1"].ward === false && g.sites["L-WC1"].state === "infested", "the ward is spent, no horror is seated, and the guarantee line is absent");
  ok(g.modal?.kind === "dawn" && paper(g).includes(CHOSEN), "the next dawn names The Rookery again");
  g = eng.dismissDawn(g);
  g = eng.debugMove(g, "L-WC2");
  g.omen = ["L-MB2", "L-TC2", "L-DL4"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = playNight(g);
  ok(g.log.filter((e) => e.text === KEPT).length === 1 && !!g.sites["L-WC1"].manifestation, "the unwarded night seats the horror once");
}

{
  let g = ready(seat(5), 4);
  flattenLondon(g);
  g = eng.debugSite(g, "L-WC1", "Blighted");
  g = eng.debugMove(g, "L-WC2");
  g = eng.debugJump(g, 4, "dawn");
  ok(paper(g).includes(CHOSEN) && g.omenSite === "L-WC1", "a Blighted Rookery is still the guarantee");
  g = eng.dismissDawn(g);
  g = eng.debugMove(g, "L-WC1");
  g = eng.useItem(g, g.players[0].items.findIndex((i) => i.id === "chalk"));
  g = eng.debugMove(g, "L-WC2");
  g.omen = ["L-MB2", "L-TC2", "L-DL4"];
  for (const id of g.omen) g.sites[id].state = "normal";
  g = playNight(g);
  ok(said(g).includes(WARD) && g.sites["L-WC1"].ward === false && g.sites["L-WC1"].state === "blighted" && !g.sites["L-WC1"].manifestation, "a warded Blighted site still stops the Omen and spends the ward");
}

{
  let g = ready(seat(6), 2);
  g = eng.debugMove(g, "L-WC2");
  for (const s of world.SITES) if (s.market) g.sites[s.id].state = "infested";
  g.sites["L-WC1"].manifestation = { id: "wraith", hits: 1 };
  g.phase = "night";
  g.modal = { kind: "night" };
  g.nightQ = [];
  g.flags.push("telegram-ready");
  g = eng.readAndRise(g);
  ok(paper(g).includes(EASE) && said(g).includes(EASE), "dawn says the stall eases from infested to tense");
  ok(g.sites["L-WC1"].state === "tense" && g.sites["L-WC1"].manifestation?.id === "wraith", "a horror standing on the eased site is left where it was");
}

{
  let g = ready(seat(7), 2);
  g.sites["L-WC1"].state = "blighted";
  g.sites["L-WC1"].manifestation = null;
  g.antagonists = [{ id: "prophet", site: "L-WC1", progress: 0, gone: 0 }];
  for (let s = 1; s < 50; s++) if (rng.die(s, 6).n <= 4) {
    g.seed = s;
    break;
  }
  g.phase = "night";
  g.modal = { kind: "night" };
  g.nightLog = [];
  g.nightQ = [{ t: "antagonists" }, { t: "done" }];
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  let guard = 0;
  while (g.phase === "night" && !g.flags.includes("telegram-ready") && guard++ < 6) {
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  const body = g.nightLog.find((e) => e.title === "Antagonists")?.text ?? "";
  const hits = body.split(SCHEME).length - 1;
  ok(hits === 1 && !body.includes("The Drowned Prophet infests The Rookery.") && g.sites["L-WC1"].state === "infested", "a scheme that worsens a site writes one line");
}

{
  let g = ready(seat(8), 2);
  g.nightLog = [
    { title: "Omen 1", text: "The Rookery is now tense." },
    { title: "Omen 2", text: "The Rookery is now blighted." },
  ];
  g.terror = 1;
  g.nightBase = 1;
  const tel = eng.nightTelegram(g).filter((l) => l.text.includes("The Rookery"));
  ok(tel.length === 1 && tel[0].text === "The Rookery is now blighted." && !tel[0].text.includes(" and "), "two changes in one night show only the end");
}

{
  let g = ready(seat(9), 2);
  g.sites["L-WC1"].state = "normal";
  g.sites["L-WC1"].manifestation = null;
  g.pressures = [{ uid: "p6", id: "P6", site: "L-WC1", area: "whitechapel", deadline: 1 }];
  g.phase = "night";
  g.modal = { kind: "night" };
  g.nightLog = [];
  g.nightQ = [{ t: "deadlines" }, { t: "done" }];
  g.flags = g.flags.filter((f) => f !== "telegram-ready");
  let guard = 0;
  while (g.phase === "night" && !g.flags.includes("telegram-ready") && guard++ < 6) {
    const next = eng.advanceNight(g);
    if (next === g) break;
    g = next;
  }
  const body = g.nightLog.find((e) => e.title === "Pressures")?.text ?? "";
  ok(body.includes("The Rookery is now blighted.") && !body.includes(" and ") && g.sites["L-WC1"].state === "blighted", "an expired crisis that worsens a site twice shows only the end");
}

{
  let g = seat(10);
  g.displayVersion = "1.363";
  g.players[0].name = "Mrs. Catherine Lloyd";
  g.flags.push("horror-seen");
  const snap = JSON.parse(JSON.stringify(g));
  const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(snap)));
  ok(loaded.version === 1 && loaded.displayVersion === "1.363" && loaded.players[0].name === "Mrs. Catherine Lloyd" && loaded.flags.includes("horror-seen"), "a v1.363 save loads unchanged");
}

{
  const ended = eng.debugEndVoyage(seat(11));
  ok(ended.result?.veil === true, "End voyage still holds the veil");
}

await server.close();
if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.364 check passed");
