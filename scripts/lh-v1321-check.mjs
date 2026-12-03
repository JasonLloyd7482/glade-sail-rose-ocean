import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const labels = await server.ssrLoadModule("/src/game/labels.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const PHEN_TAIL = "Full: +3 VP, a Seal, and a look at what comes next. Complicated: +2 VP and −1 Health, no Seal. Either one answers it. Fail: −2 Health, and it stays.";
const PHEN_LAST = "This stakes your last Arcane: a Full or Complicated result breaks your complete Casebook set (−5 VP).";
const PHEN_SOME = "This stakes 1 Arcane, spent only on a Full or Complicated result.";
const PHEN_WARN = "A Full or Complicated result spends your last Arcane and breaks your complete Casebook set (−5 VP). A Fail keeps both, but costs 2 Health.";
const FAIL_PROSE = "Fail: it keeps its teeth. −2 Health. Your Arcane stays in the bag.";
const MID_PROSE = "Complicated: it gives way, but not cleanly. Answered, but no Seal. −1 Health. 1 Arcane spent.";
const MID_JOURNAL = "A Strange Phenomenon: answered, not cleanly. −1 Arcane, −1 Health, +2 VP, +1 Standing. No Seal.";
const LOOKED = "Hold your mind — Looked away. −1 Sanity.";
const NO_TEST = "No roll. Costs 1 Sanity. No reward.";
const BOOK_LINE = "On A Strange Phenomenon, the Arcane is spent only on a Full or Complicated result. A Fail keeps the Arcane and your Casebook set.";
const CASE_LOG = "You spent the last Arcane, and the Casebook fell open. A complete set is worth more than any single answer: −5.";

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

function linesOf(notice) {
  return String(notice ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}

function ledger(g) {
  const led = eng.victoryLedger(g);
  return { total: led.total, rows: led.rows.map((r) => `${r.label} ${r.vp}`).join(", ") };
}

function placePhen(g, uid = "phen-1") {
  const p = g.players[0];
  g.pressures = [{ uid, id: "P8", site: p.site, area: "whitechapel", deadline: 3 }];
  g.modal = null;
  g.pending = null;
  return eng.doAction(g, "pressure");
}

function rollPhen(g, tier) {
  eng.debugNextRoll(tier);
  const asked = eng.cast(g, "A", false);
  if (asked.modal?.kind !== "fork") return asked;
  return eng.fork(asked, "phen-roll");
}

function topHold(g) {
  const id = cards.ENCOUNTERS.find((c) => c.title === "Hold your mind")?.id;
  if (!id) return g;
  const deck = g.decks["L-DL3"] ?? [];
  g.decks["L-DL3"] = [id, ...deck.filter((x) => x !== id)];
  g.discards["L-DL3"] = (g.discards["L-DL3"] ?? []).filter((x) => x !== id);
  return g;
}

function landHold() {
  let g = ada();
  g = eng.debugWeather(g, "fog");
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugCompanion(g, null);
  g = eng.debugVitals(g, { hours: 12, health: 99, sanity: 99 });
  g = eng.debugSite(g, "L-DL3", "Tense");
  for (const a of g.antagonists) if (a.site === "L-DL3") a.site = "L-DL2";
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

try {
  eng.debugNextRoll(null);
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const cardSrc = readFileSync("src/game/cards.ts", "utf8");

  ok(app.includes('const VER = "1.321"') && engine.includes('displayVersion: "1.321"'), "edition is 1.321");
  ok((root.match(/London Horror v1\.321/g) || []).length === 1, "tab shows London Horror v1.321 once");
  ok((play.match(/London Horror v1\.321/g) || []).length === 1, "board title shows London Horror v1.321 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(book.includes("Edition v{version}") && (book.match(/\bid: [1-8],/g) || []).length === 8, "booklet still has 8 pages, each stamped Edition v");
  ok(book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Previous is disabled on Page 1 and Next on the last page");
  ok((book.match(new RegExp(BOOK_LINE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length === 1, "the phenomenon booklet line is present once");
  ok(book.includes(`EVIDENCE_NOTE,\n      "${BOOK_LINE}"`), "the new line sits on the Evidence and Casebooks page");
  const chain = ["320", "319", "318", "317", "316", "315", "314", "313", "312", "311", "310", "309", "308"];
  ok(chain.every((v) => app.includes(`"1." + "${v}"`) && root.includes(`"1."+"${v}"`)), "v1.320 through v1.308 saves still load");
  ok(cardSrc.includes('text: "Investigate here. A full success and 1 Arcane evidence will do."'), "the phenomenon card text is unchanged");
  ok(engine.includes('return { odds: "No roll. It succeeds."'), "other no-test cards are unchanged");

  const gate = debug.indexOf("if (!seat) return null");
  const button = debug.indexOf('{open ? "Close" : "Debug"}');
  ok(gate >= 0 && button > gate && !play.includes("debugEvidence") && !play.includes("debugNextRoll"), "the plain URL has no Debug panel and no Next roll");
  ok(debug.includes('["full", "Full"]') && debug.includes('["complicated", "Complicated"]') && debug.includes('["failure", "Fail"]') && debug.includes("data-next-roll={id}") && debug.includes("Not armed") && debug.includes("Armed:"), "Next roll is on the seat panel and shows what is armed");
  ok(!engine.includes("armedRoll") || engine.includes("let armedRoll"), "Next roll is a module variable");
  ok(!engine.slice(engine.indexOf("function debugNextRoll"), engine.indexOf("function debugNextRoll") + 180).includes("flags.push"), "Next roll writes no Debug flag");

  const asideAt = play.indexOf("<aside");
  const portalAt = play.indexOf("createPortal(vpToast, phoneSlot)");
  const scrollAt = play.indexOf("lh-sidebar-scroll");
  const ledgerAt = play.indexOf("data-vp-ledger");
  const phoneAt = play.indexOf('className="lh-vp-phone"');
  const gridAt = play.indexOf("lh-play-scroll");
  ok(play.includes("game.notice && !isVpNotice(game.notice)") && asideAt >= 0 && portalAt > asideAt && scrollAt > portalAt && ledgerAt > scrollAt, "other toasts stay in the top banner, and the desktop stack stays above the scrolling sidebar");
  ok(play.includes("lg:overflow-hidden") && play.includes("lg:overflow-y-auto") && phoneAt >= 0 && phoneAt < gridAt, "desktop pins the stack above the scrolling sidebar, and the phone slot is at the top of the page");
  ok(css.includes(".lh-vp-stack") && css.includes("background: #1c140e"), "the stack is charcoal");
  ok(css.includes(".lh-vp-phone .lh-vp-stack") && !css.includes("--lh-vp-band") && !css.includes("z-index: 35") && css.includes("prefers-reduced-motion: reduce"), "the phone bar is in normal flow, not a bottom dock");
  ok(css.includes(".lh-vp-stack[data-vp-faded]") && css.includes("display: none !important") && !css.includes("opacity: 1 !important"), "reduced motion cannot paint a faded stack back");
  const fadedAt = play.indexOf('setAttribute("data-vp-faded"');
  const noneAt = play.indexOf('pointerEvents = "none"');
  ok(fadedAt > 0 && noneAt > fadedAt && noneAt - fadedAt < 240 && play.includes("if (gone.current) return") && play.includes("motion.matches"), "Noted stays tappable until the fade finishes, and a faded stack is not restored");
  ok(play.includes("prefers-reduced-motion: reduce") && play.includes("paused.current") && play.includes("5000 + 1000"), "the fade holds, pauses on hover or focus, and reduced motion skips it");
  ok(play.includes("scrollTop <= 0.5") && play.includes("style.height") && play.includes("style.padding") && play.includes("style.margin") && play.includes("shrink = atTop()"), "at scroll 0 the phone bar shrinks with the fade, and only then");
  const hint = "Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.";
  ok(play.includes(hint) && play.includes('pr.id === "P8" && p.evidence.A === 0'), "the case panel hints where a sure Arcane is, only at 0 Arcane while the phenomenon is up");
  ok(!book.includes("Need Arcane?") && !cardSrc.includes("Need Arcane?") && !engine.includes("Need Arcane?") && !debug.includes("Need Arcane?"), "the Arcane hint is not in the booklet, the card, the engine, or Debug");
  ok(app.includes("`−${Math.abs(r.vp)}`") && engine.includes('"Infamy costs −"'), "Infamy uses a true minus in the label and the end-screen figure");

  const fresh = ada();
  const hours = fresh.players[0].hours;
  const day = fresh.day;
  const notice = fresh.notice;
  const logLen = fresh.log.length;
  const flags = JSON.stringify(fresh.flags);
  const set = eng.debugEvidence(fresh, { T: 1, F: 1, A: 1, C: 1 });
  ok(ledger(set).rows.includes("Casebooks 5"), `one of each kind is Casebooks +5 (${ledger(set).rows})`);
  ok(set.notice === notice && set.players[0].hours === hours && set.day === day, "Set shows no toast and does not move Hours or the Day");
  ok(set.log.length === logLen && JSON.stringify(set.flags) === flags && set.pending === null && set.modal == null, "Set writes no log, no Debug flag, and does not open an event");
  const clamped = eng.debugEvidence(set, { T: 12, F: -3, A: 1.8, C: 0 });
  ok(clamped.players[0].evidence.T === 9 && clamped.players[0].evidence.F === 0 && clamped.players[0].evidence.A === 1 && clamped.players[0].evidence.C === 0, "counts clamp to whole numbers 0–9");

  const seven = ada();
  seven.players[0].health = 12;
  seven.players[0].sanity = 6;
  let bag7 = eng.debugEvidence(seven, { T: 1, F: 1, A: 1, C: 1 });
  ok(ledger(bag7).total === 7 && bag7.players[0].vp === 0 && bag7.players[0].evidence.A === 1, `Victory 7 bag (${ledger(bag7).total}: ${ledger(bag7).rows})`);
  let opened = placePhen(bag7);
  ok(opened.modal?.title === "A Strange Phenomenon", "the phenomenon card opens");
  const preview = eng.previewRoll(opened, "A", false);
  const copy = eng.phenomenonCopy(opened, "A");
  ok(!!copy && copy.odds === `Odds: ${preview.odds.replace(/\.$/, "")}. ${PHEN_TAIL}`, `odds line matches (${copy?.odds})`);
  ok(copy?.stake === PHEN_LAST && copy?.warn === PHEN_WARN, `last-Arcane stake and warning match (${copy?.stake} | ${copy?.warn})`);
  eng.debugNextRoll("failure");
  const armedOdds = eng.phenomenonCopy(opened, "A");
  ok(armedOdds?.odds === copy.odds && eng.nextRollArmed() === "failure", "arming Next roll does not change the odds");
  const asked = eng.cast(opened, "A", false);
  ok(asked.modal?.kind === "fork" && asked.modal?.text === PHEN_WARN && asked.modal?.options?.some((o) => o.label === "Roll") && asked.modal?.options?.some((o) => o.label === "Back out"), `the confirm is before the die (${asked.modal?.kind}: ${asked.modal?.text})`);
  ok(eng.nextRollArmed() === "failure" && asked.players[0].hours === opened.players[0].hours && asked.players[0].evidence.A === 1 && !asked.modal?.view, "the warning spends nothing and does not consume Next roll");
  const backed = eng.fork(asked, "phen-back");
  ok(backed.modal?.kind === "roll" && !backed.modal?.view && eng.nextRollArmed() === "failure" && backed.players[0].hours === opened.players[0].hours && backed.players[0].evidence.A === 1 && backed.pressures.some((pr) => pr.id === "P8"), "Back out rolls nothing, spends nothing, and keeps Next roll armed");
  const failed = eng.fork(eng.cast(backed, "A", false), "phen-roll");
  ok(failed.modal?.view?.outcome === "failure" && eng.nextRollArmed() === null, `the forced Fail applies once (${failed.modal?.view?.outcome})`);
  const beforeHealth = failed.players[0].health;
  const beforeHours = failed.players[0].hours;
  const beforeTerror = failed.terror;
  const doneFail = eng.accept(failed);
  ok(doneFail.modal?.view?.prose === FAIL_PROSE, `Fail result (${doneFail.modal?.view?.prose})`);
  ok(doneFail.players[0].evidence.A === 1 && doneFail.players[0].health === beforeHealth - 2 && doneFail.players[0].hours === beforeHours - 1, `Fail keeps Arcane, spends the hour, and costs 2 Health (${doneFail.players[0].evidence.A} A, health ${doneFail.players[0].health}, hours ${doneFail.players[0].hours})`);
  ok(doneFail.pressures.some((pr) => pr.id === "P8") && doneFail.players[0].vp === 0 && ledger(doneFail).total === 7 && ledger(doneFail).rows.includes("Casebooks 5"), `Fail leaves Victory 7, deeds 0, and the Pressure (${ledger(doneFail).rows})`);
  ok(!String(doneFail.notice ?? "").includes("Casebook") && !String(doneFail.notice ?? "").includes("−5") && doneFail.terror === beforeTerror, `Fail has no Casebook toast and no Terror (${doneFail.notice})`);

  const spareOpen = placePhen(eng.debugEvidence(ada(), { T: 1, F: 1, A: 2, C: 1 }));
  const spareCopy = eng.phenomenonCopy(spareOpen, "A");
  ok(spareCopy?.stake === PHEN_SOME && spareCopy?.warn === "" && eng.cast(spareOpen, "A", false).modal?.kind === "roll", "a second Arcane is staked without the warning");

  let nine = eng.debugCompanion(eng.debugEvidence(ada(), { T: 1, F: 1, A: 1, C: 1 }), "eliza");
  ok(ledger(nine).total === 9 && nine.players[0].health === nine.players[0].maxHealth && (nine.players[0].companion?.bond ?? 0) === 1, `9-point bag (${ledger(nine).total}: ${ledger(nine).rows})`);
  const midOpen = placePhen(nine);
  const mid = eng.accept(rollPhen(midOpen, "complicated"));
  const midLines = linesOf(mid.notice);
  ok(JSON.stringify(midLines) === JSON.stringify([
    "−5 VP: your Casebook set is no longer complete",
    "+2 VP: A Strange Phenomenon is answered.",
    "Standing in Whitechapel 0 → 1",
    "VP 9 → 6",
  ]), `Complicated toasts (${mid.notice})`);
  ok(mid.modal?.view?.prose === MID_PROSE, `Complicated result (${mid.modal?.view?.prose})`);
  ok(mid.players[0].journal.some((e) => e.text === MID_JOURNAL), `Complicated journal (${mid.players[0].journal.slice(0, 2).map((e) => e.text).join(" | ")})`);
  ok(mid.players[0].vp === 2 && !ledger(mid).rows.includes("Casebooks") && !(mid.imperatives[0].seals[mid.players[0].id] > 0), `sidebar deeds 2, Casebooks gone, no Seal (${ledger(mid).rows})`);
  ok((mid.standing.whitechapel?.[mid.players[0].id] ?? 0) === 1 && !mid.pressures.some((pr) => pr.id === "P8") && mid.players[0].health === nine.players[0].health - 1 && mid.players[0].evidence.A === 0, "Standing 0→1, Pressure gone, −1 Health, Arcane spent");
  ok(mid.log.filter((e) => e.text === CASE_LOG).length === 1 && !mid.log.some((e) => e.text.includes("Spending this breaks")), "the set breaks once, and the generic Casebook warning does not also fire");
  ok(eng.nextRollArmed() === null, "the forced Complicated is consumed");

  let nineFull = eng.debugCompanion(eng.debugEvidence(ada(), { T: 1, F: 1, A: 1, C: 1 }), "eliza");
  const fullOpen = placePhen(nineFull, "phen-full");
  const terror = fullOpen.terror;
  const full = eng.accept(rollPhen(fullOpen, "full"));
  const thread = cards.IMP_BY_ID[full.imperatives[0].id].name;
  ok(thread === "The Drowned King", `the seal names the heart thread (${thread})`);
  ok(JSON.stringify(linesOf(full.notice)) === JSON.stringify([
    "−5 VP: your Casebook set is no longer complete",
    "+3 VP: A Strange Phenomenon is answered.",
    `+1 VP: a Seal on ${thread}`,
    "VP 9 → 8",
  ]), `Full toasts (${full.notice})`);
  ok(!String(full.notice).includes("Standing") && full.terror === terror, "Full logs Standing and does not reduce Terror, so the net stays last");
  ok(full.modal?.view?.prose === `Full: it is answered. +3 VP, a Seal, and a look at what comes next. Next of ${thread}: The Deepening.`, `Full prose (${full.modal?.view?.prose})`);
  ok(full.players[0].journal.some((e) => e.text === `A Strange Phenomenon is answered. Next of ${thread}: The Deepening.`), "Full journal names the next stage");
  ok(full.players[0].vp === 3 && (full.imperatives[0].seals[full.players[0].id] ?? 0) === 1 && ledger(full).total === 8 && !full.pressures.length, `Full sidebar is deeds 3, one Seal, Victory 8 (${ledger(full).rows})`);

  let again = eng.debugEvidence(ada(), { T: 1, F: 1, A: 2, C: 1 });
  again = placePhen(again, "phen-again");
  eng.debugNextRoll("full");
  const forced = eng.cast(again, "A", false);
  ok(forced.modal?.view?.outcome === "full" && forced.seed === again.seed && eng.nextRollArmed() === null, "a forced roll does not draw on the seed, and then clears");
  let natural = null;
  for (let seed = 1; seed <= 40 && !natural; seed++) {
    const trial = eng.cast({ ...again, seed, modal: again.modal }, "A", false);
    if (trial.modal?.view?.outcome && trial.modal.view.outcome !== "full") natural = { seed, outcome: trial.modal.view.outcome };
  }
  ok(!!natural, "a later unforced roll can miss Full");
  if (natural) {
    const second = eng.cast({ ...again, seed: natural.seed, modal: again.modal }, "A", false);
    ok(second.modal?.view?.outcome === natural.outcome && eng.nextRollArmed() === null, `the roll after a forced one is normal (${second.modal?.view?.outcome} vs ${natural.outcome})`);
  }
  const saved = JSON.stringify(again);
  ok(!saved.includes("armedRoll") && !again.flags.some((f) => /next-roll|phen-go/.test(f)), "a save does not carry Next roll");

  let cross = ada();
  cross.players[0].health = 12;
  cross.players[0].sanity = 8;
  cross = eng.debugEvidence(cross, { T: 1, F: 1, A: 1, C: 1 });
  ok(ledger(cross).total === 9, `Survivor band bag is 9 before the Fail (${ledger(cross).rows})`);
  const crossed = eng.accept(rollPhen(placePhen(cross, "phen-cross"), "failure"));
  ok(JSON.stringify(linesOf(crossed.notice)) === JSON.stringify(["−3 VP: Survivor", "+1 VP: Still standing", "VP 9 → 7"]), `a Survivor-band Fail toasts the band and the net (${crossed.notice})`);
  ok(crossed.players[0].evidence.A === 1 && !String(crossed.notice).includes("Casebook"), "that Fail still keeps the Arcane and the Casebook");

  let firstToast = eng.debugVitals(ada(), { sanity: 6 });
  const replaced = eng.debugVitals(firstToast, { health: 1, sanity: 1 });
  ok(!String(replaced.notice).includes("Survivor") && linesOf(replaced.notice).at(-1)?.startsWith("VP "), `a new VP stack replaces the one still showing (${replaced.notice})`);

  const land = landHold();
  ok(land.modal?.title === "Hold your mind", "travel still draws Hold your mind");
  ok(eng.previewRoll(land, "B", false).odds === NO_TEST, "B odds stay the no-test line");
  const looked = eng.accept(eng.cast(land, "B", false));
  ok(looked.players[0].journal[0]?.text === LOOKED && looked.log[0]?.text === LOOKED, `Look away journal and log (${looked.players[0].journal[0]?.text})`);
  const fullA = untilOutcome(land, "A", "full");
  if (fullA) ok(/mud gives something up/i.test(eng.accept(fullA).modal?.view?.prose ?? ""), "full on A still says the mud gives something up");
  const midA = untilOutcome(land, "A", "complicated");
  if (midA) {
    const isolated = eng.accept(midA);
    ok(isolated.players[0].sanity === midA.players[0].sanity - 2 && (isolated.modal?.view?.notes ?? []).includes("−2 Sanity (card −1, −1 more for being alone)"), "isolated complicated is still −2 Sanity");
  }

  const london = world.SITES.filter((s) => labels.LONDON.includes(s.area) && !s.hidden);
  const dayGame = ada();
  ok(london.filter((s) => eng.crowdNow(s, dayGame.sites[s.id]?.state, 7)).length === 15, "by day there are 15 crowded marks");
  ok(london.filter((s) => eng.crowdNow(s, dayGame.sites[s.id]?.state, 2)).length === 10 && london.filter((s) => eng.moonMark(s, dayGame.sites[s.id]?.state)).length === 5, "with 2 hours left, 10 marks remain and the moons still show");

  let enc = eng.debugVitals(ada(), { hours: 7 });
  enc = eng.doAction(enc, "investigate");
  if (enc.modal?.kind === "fork") enc = eng.fork(enc, "case");
  ok(enc.modal?.ctx?.type === "encounter", "an encounter card still opens");
  if (enc.modal?.ctx?.type === "encounter") {
    const ap = enc.modal.approaches.find((a) => !a.blocked) ?? enc.modal.approaches[0];
    enc = eng.cast(enc, ap.id, false);
    const die = enc.modal?.view?.die;
    enc = eng.parkEncounter(enc);
    ok(eng.doAction(enc, "travel").notice === "Finish the encounter first.", "Encounter Close still only hides the card and blocks Travel");
    enc = eng.resumeEncounter(enc);
    ok(enc.modal?.view?.die === die, "Return reopens the same card");
    const dumped = JSON.parse(JSON.stringify(eng.parkEncounter(enc)));
    ok(eng.resumeEncounter(dumped).modal?.view?.die === die, "a pending card survives a reload");
  }

  let lodge = eng.debugMove(ada(), "L-DL1");
  lodge = eng.debugVitals(lodge, { hours: 2, shillings: 5, health: 12, sanity: 11 });
  lodge.phase = "night";
  lodge.modal = null;
  lodge.nightQ = [{ t: "lodging" }];
  const night = eng.advanceNight(lodge);
  const nightText = night.nightLog.map((e) => e.text).join(" ");
  ok(/Pays 1s/.test(nightText) && night.players[0].shillings === 4, `West India Docks after dark still lodges for 1s (${nightText.slice(0, 180)})`);

  let inf = ada();
  inf = eng.debugMove(inf, "L-DL3");
  inf = eng.debugStanding(inf, 1, 2);
  const ended = eng.debugEndVoyage(inf);
  const rows = ended.result?.scores?.[0]?.rows ?? [];
  const infamy = rows.find((r) => String(r.label).startsWith("Infamy"));
  const veilAt = rows.findIndex((r) => r.label === "The veil holds");
  ok(infamy?.label === "Infamy costs −2 VP" && infamy?.vp === -2 && veilAt === rows.length - 1 && veilAt > rows.indexOf(infamy), `Infamy stays above The veil holds with a true minus (${infamy?.label} / ${infamy?.vp})`);
  const s74 = eng.debugEndVoyage(eng.debugScore(ada(), 74));
  const s75 = eng.debugEndVoyage(eng.debugScore(ada(), 75));
  ok(s74.result.scores[0].total === 79 && s74.result.scores[0].rank === "Lantern-Bearer", `74 → 79 Lantern-Bearer (${s74.result.scores[0].total} ${s74.result.scores[0].rank})`);
  ok(s75.result.scores[0].total === 80 && s75.result.scores[0].rank === "Legend of the Veil", `75 → 80 Legend of the Veil (${s75.result.scores[0].total} ${s75.result.scores[0].rank})`);
  const order = eng.debugEndVoyage(mid).result.scores[0].rows.map((r) => r.label);
  ok(order[0] === "Deeds already counted" && order.at(-1) === "The veil holds", `end voyage order starts with Deeds and ends on The veil holds (${order.join(" > ")})`);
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
console.log("lh-v1321-check passed");
