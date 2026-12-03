import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const LINE = "Hold your mind — Looked away. −1 Sanity.";
const ODDS = "No roll. Costs 1 Sanity. No reward.";
const SUCCESS = /Full Success|\bFull\b|It succeeds|success/i;

function ada() {
  let g = eng.fresh(9);
  g = eng.patch(g, { playerCount: 1, screen: "play", phase: "day" });
  g = eng.beginCreation(g);
  g = eng.draftName(g, "Ada");
  g = eng.draftProf(g, "inspector");
  g = eng.draftBack(g, "in-clerk");
  g = eng.draftTrait(g, "in-face");
  g = eng.draftTrait(g, "in-tunnel");
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  g = eng.dismissDawn(g);
  g = eng.debugCompanion(g, null);
  return g;
}

function faces(odds) {
  const m = String(odds).match(/Clean success (\d+) in (\d+), costly (\d+) in \d+, fail (\d+)/);
  if (!m) return null;
  return { full: Number(m[1]), die: Number(m[2]), costly: Number(m[3]), fail: Number(m[4]) };
}

function topHold(g) {
  const id = cards.ENCOUNTERS.find((c) => c.title === "Hold your mind")?.id;
  if (!id) return g;
  const deck = g.decks["L-DL3"] ?? [];
  g.decks["L-DL3"] = [id, ...deck.filter((x) => x !== id)];
  g.discards["L-DL3"] = (g.discards["L-DL3"] ?? []).filter((x) => x !== id);
  return g;
}

function clearProphet(g) {
  for (const a of g.antagonists) if (a.site === "L-DL3") a.site = "L-DL2";
  return g;
}

function landHold() {
  let g = ada();
  g = eng.debugWeather(g, "fog");
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugCompanion(g, null);
  g = eng.debugVitals(g, { hours: 12, health: 99, sanity: 99 });
  g = eng.debugSite(g, "L-DL3", "Tense");
  g = clearProphet(g);
  g = topHold(g);
  return eng.confirmTravel(g, "L-DL3", false, false, false);
}

function untilOutcome(g, id, want) {
  for (let seed = 1; seed <= 400; seed++) {
    g.seed = seed;
    const rolled = eng.cast(g, id, false);
    if (rolled.modal?.view?.outcome === want) return rolled;
  }
  return null;
}

function linesOf(notice) {
  return String(notice ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}

function looked(g) {
  const casted = eng.cast(g, "B", false);
  const beforeLog = casted.log.length;
  const beforeJournal = casted.players[0].journal.length;
  const paid = eng.accept(casted);
  const addedLog = paid.log.slice(0, paid.log.length - beforeLog).map((e) => e.text);
  const addedJournal = paid.players[0].journal.slice(0, paid.players[0].journal.length - beforeJournal).map((e) => e.text);
  return { casted, paid, addedLog, addedJournal };
}

function blob(view) {
  if (!view) return "";
  return [view.formula, view.prose, ...(view.notes ?? []), ...(view.scoreLines ?? []), ...(view.againstLines ?? [])].join("\n");
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");

  ok(app.includes('const VER = "1.317"') && engine.includes('displayVersion: "1.317"'), "edition is 1.317");
  ok((root.match(/London Horror v1\.317/g) || []).length === 1, "tab shows London Horror v1.317 once");
  ok((play.match(/London Horror v1\.317/g) || []).length === 1, "board title shows London Horror v1.317 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(book.includes("Edition v{version}") && (book.match(/\bid: [1-8],/g) || []).length === 8, "booklet still has 8 pages, each stamped Edition v");
  ok(book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Previous is disabled on Page 1 and Next on the last page");
  ok(app.includes('"1." + "316"') && root.includes('"1."+"316"') && app.includes('"1." + "308"') && root.includes('"1."+"308"'), "v1.316 through v1.308 saves still load");
  ok(debug.includes("if (!seat) return null") && debug.includes("debugEvidence") && debug.includes("data-set-evidence") && debug.includes("Testimony") && debug.includes("Arcane"), "Evidence setter is on the seat Debug panel");
  const gate = debug.indexOf("if (!seat) return null");
  const button = debug.indexOf('{open ? "Close" : "Debug"}');
  ok(!play.includes("debugEvidence") && gate >= 0 && button > gate, "the plain URL has no Debug panel");

  const land = landHold();
  ok(land.modal?.title === "Hold your mind", "travel still draws Hold your mind");
  const shown = eng.previewRoll(land, "B", false);
  ok(shown.odds === ODDS, `B odds stay the no-test line (${shown.odds})`);
  const casted = eng.cast(land, "B", false);
  ok(casted.modal?.view?.formula === ODDS, `the result modal shows the no-test line (${casted.modal?.view?.formula})`);
  ok(!SUCCESS.test(blob(casted.modal?.view)), `the unaccepted result has no success wording (${blob(casted.modal?.view)})`);
  const beforeSanity = casted.players[0].sanity;
  const isolated = looked(land);
  ok(isolated.paid.players[0].sanity === beforeSanity - 1, "isolated Look away costs exactly 1 Sanity");
  ok(isolated.paid.modal?.view?.formula === ODDS && (isolated.paid.modal?.view?.notes ?? []).includes("−1 Sanity"), `accepted result still shows the cost (${isolated.paid.modal?.view?.formula} | ${(isolated.paid.modal?.view?.notes ?? []).join(", ")})`);
  ok(!SUCCESS.test(blob(isolated.paid.modal?.view)), `accepted result has no success wording (${blob(isolated.paid.modal?.view)})`);
  ok(!SUCCESS.test(isolated.addedLog.join("\n") + isolated.addedJournal.join("\n")), `B writes no success tier (${isolated.addedLog.join(" | ")} / ${isolated.addedJournal.join(" | ")})`);
  ok(isolated.addedJournal.length === 1 && isolated.addedJournal[0] === LINE, `journal reads the looked-away line (${isolated.addedJournal.join(" | ")})`);
  ok(isolated.addedLog.length === 1 && isolated.addedLog[0] === LINE, `log reads the looked-away line (${isolated.addedLog.join(" | ")})`);
  ok(!isolated.paid.notice || !SUCCESS.test(isolated.paid.notice), `no success toast (${isolated.paid.notice})`);
  const reloaded = JSON.parse(JSON.stringify(isolated.paid));
  ok(reloaded.players[0].journal[0].text === LINE, "reload keeps the journal line");

  const company = landHold();
  company.players[0].companion = { id: "eliza", bond: 1, emotion: "calm" };
  const withCompany = looked(company);
  ok(withCompany.paid.players[0].sanity === company.players[0].sanity - 1, "Look away with company still costs exactly 1 Sanity");
  ok(withCompany.addedJournal[0] === LINE && withCompany.addedLog[0] === LINE, "company uses the same journal and log line");
  ok(withCompany.paid.modal?.view?.formula === ODDS && !SUCCESS.test(blob(withCompany.paid.modal?.view)), "company result modal stays no-test");

  const p = land.players[0];
  p.stats.WIL = 7;
  p.lastTest = null;
  const full = untilOutcome(land, "A", "full");
  ok(!!full, "a full success on A can still be rolled");
  if (full) {
    const done = eng.accept(full);
    ok(/mud gives something up/i.test(done.modal?.view?.prose ?? ""), "full on A still says the mud gives something up");
    ok(done.log.some((e) => e.text.includes("Full Success")), "A still uses the success tier");
  }
  const mid = untilOutcome(land, "A", "complicated");
  if (mid) {
    const done = eng.accept(mid);
    ok(done.players[0].sanity === mid.players[0].sanity - 2, "isolated complicated is still −2 Sanity");
    ok((done.modal?.view?.notes ?? []).includes("−2 Sanity (card −1, −1 more for being alone)"), "isolated complicated still says why");
  }
  const odds = eng.previewRoll(land, "A", false);
  const f7 = faces(odds.odds);
  ok(!!f7 && f7.full === 6 && f7.costly === 2 && f7.fail === 4, `A odds are unchanged (${odds.odds})`);

  const fresh = ada();
  const hours = fresh.players[0].hours;
  const day = fresh.day;
  const notice = fresh.notice;
  const logLen = fresh.log.length;
  const flags = JSON.stringify(fresh.flags);
  const pending = fresh.pending;
  const set = eng.debugEvidence(fresh, { T: 1, F: 1, A: 1, C: 1 });
  const led = eng.victoryLedger(set);
  ok(led.rows.some((r) => r.label === "Casebooks" && r.vp === 5), `one of each kind is Casebooks +5 (${led.rows.map((r) => r.label + " " + r.vp).join(", ")})`);
  ok(set.notice === notice && set.players[0].hours === hours && set.day === day, "Set shows no toast and does not move Hours or the Day");
  ok(set.log.length === logLen && JSON.stringify(set.flags) === flags && set.pending === pending, "Set writes no log, no Debug flag, and does not touch a pending card");
  ok(set.modal == null, "Set does not open an event");
  const clamped = eng.debugEvidence(set, { T: 12, F: -3, A: 1.8, C: 0 });
  ok(clamped.players[0].evidence.T === 9 && clamped.players[0].evidence.F === 0 && clamped.players[0].evidence.A === 1 && clamped.players[0].evidence.C === 0, "counts clamp to whole numbers 0–9");

  const open = landHold();
  const hoursOpen = open.players[0].hours;
  const kept = eng.debugEvidence(open, { T: 1, F: 1, A: 1, C: 1 });
  ok(kept.modal?.title === "Hold your mind" && kept.players[0].hours === hoursOpen && kept.day === open.day, "Set leaves a pending card, the clock, and the day alone");

  let bookGame = eng.debugEvidence(ada(), { T: 1, F: 1, A: 1, C: 1 });
  const who = bookGame.players[0];
  const before = eng.victoryLedger(bookGame).total;
  bookGame.pressures = [{ uid: "phen-1", id: "P8", site: who.site, area: "whitechapel", deadline: 3 }];
  let phen = eng.doAction(bookGame, "pressure");
  const rolled = untilOutcome(phen, "A", "full") || untilOutcome(phen, "A", "complicated");
  ok(!!rolled && rolled.modal?.title === "A Strange Phenomenon", "the phenomenon can be answered");
  if (rolled) {
    const warned = eng.accept(rolled);
    const spent = eng.fork(warned, "case-spend");
    const got = linesOf(spent.notice);
    const thread = cards.IMP_BY_ID[spent.imperatives[0].id].name;
    const minus = got.filter((l) => l === "−5 VP: your Casebook set is no longer complete");
    ok(minus.length === 1, `exactly one broken-set toast (${spent.notice})`);
    ok(got.includes("+3 VP: A Strange Phenomenon is answered."), `toast names the deed (${spent.notice})`);
    ok(got.includes(`+1 VP: a Seal on ${thread}`), `toast names the seal (${spent.notice})`);
    const after = eng.victoryLedger(spent).total;
    ok(got[got.length - 1] === `VP ${before} → ${after}`, `the net matches the sidebar (${spent.notice} vs ${before} → ${after})`);
    ok(!eng.victoryLedger(spent).rows.some((r) => r.label === "Casebooks"), "Casebooks drops off the sidebar");
    ok(spent.players[0].vp === 3, "the −5 is not taken from Deeds");
    const ended = eng.debugEndVoyage(spent);
    const rows = ended.result?.scores?.[0]?.rows ?? [];
    ok(!rows.some((r) => r.label === "Casebooks"), "End voyage now shows no Casebooks points");
  }

  let inf = ada();
  inf = eng.debugMove(inf, "L-DL3");
  inf = eng.debugStanding(inf, 1, 2);
  inf = eng.debugScore(inf, 20);
  const ended = eng.debugEndVoyage(inf);
  const rows = ended.result?.scores?.[0]?.rows ?? [];
  const infamy = rows.find((r) => String(r.label).startsWith("Infamy"));
  const veilAt = rows.findIndex((r) => r.label === "The veil holds");
  ok(infamy?.label === "Infamy costs −2 VP" && infamy?.vp === -2 && veilAt > rows.indexOf(infamy), `Infamy stays above The veil holds with −N (${infamy?.label} / ${infamy?.vp})`);
  ok(engine.includes('return { odds: "No roll. It succeeds."'), "other no-test cards are unchanged");
} catch (err) {
  fails += 1;
  console.error("FAIL threw", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("lh-v1317-check passed");
