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

  ok(app.includes('const VER = "1.322"') && engine.includes('displayVersion: "1.322"'), "edition is 1.322");
  ok((root.match(/London Horror v1\.322/g) || []).length === 1, "tab shows London Horror v1.322 once");
  ok((play.match(/London Horror v1\.322/g) || []).length === 1, "board title shows London Horror v1.322 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(book.includes("Edition v{version}") && (book.match(/\bid: [1-8],/g) || []).length === 8, "booklet still has 8 pages, each stamped Edition v");
  ok(book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Previous is disabled on Page 1 and Next on the last page");
  ok((book.match(new RegExp(BOOK_LINE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length === 1, "the phenomenon booklet line is present once");
  ok(book.includes(`EVIDENCE_NOTE,\n      "${BOOK_LINE}"`), "the new line sits on the Evidence and Casebooks page");
  const chain = ["321", "320", "319", "318", "317", "316", "315", "314", "313", "312", "311", "310", "309", "308"];
  ok(chain.every((v) => app.includes(`"1." + "${v}"`) && root.includes(`"1."+"${v}"`)), "v1.321 through v1.308 saves still load");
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
  const denShut = dayGame.sites["L-DL2"]?.state === "abandoned";
  const crowdedDay = denShut ? 14 : 15;
  const crowdedNight = denShut ? 9 : 10;
  ok(london.filter((s) => eng.crowdNow(s, dayGame.sites[s.id]?.state, 7)).length === crowdedDay, `by day there are ${crowdedDay} crowded marks`);
  ok(london.filter((s) => eng.crowdNow(s, dayGame.sites[s.id]?.state, 2)).length === crowdedNight && london.filter((s) => eng.moonMark(s, dayGame.sites[s.id]?.state)).length === 5, `with 2 hours left, ${crowdedNight} marks remain and the moons still show`);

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

  const SEASON_LINE = "Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.";
  const CORDON_DAWN = "By order of the Board of Health, the river police have closed the East End until the fever passes. No one is to cross the cordon on foot without good cause.";
  const BANKS_DAWN = "Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?";
  ok(book.includes(SEASON_LINE), "page 4 names the Season");
  ok(play.includes("data-season-card") && play.includes("data-season-name") && play.includes("data-season-month") && play.includes("data-season-rule"), "the Season card sits under the weather");
  ok(play.includes("London{season ? ` · ${season.month}` : \"\"} · Day {game.day} · Act {game.act}"), "the dateline adds the month only when a Season is drawn");
  ok(debug.includes('aria-label="Set Season"') && debug.includes(">None<") && debug.includes("The Fever Cordon") && debug.includes("A Run on the Banks"), "Set Season is on the seat panel");
  ok(debug.indexOf("if (!seat) return null") >= 0 && debug.indexOf('aria-label="Set Season"') > debug.indexOf("if (!seat) return null"), "Set Season is behind the seat gate");
  ok(app.includes("data-season-stamp") && app.includes("seasonStamp(game.season)"), "This Run adds the Season name");
  ok(engine.includes('"+1 Hr: the cordon"') && engine.includes('"+1 Hr: weather or cordon (only 1)"') && engine.includes('"+1 HR FOG"') && engine.includes('"+1 HR RAIN"'), "travel names the cordon and still names fog and rain");

  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    let g = eng.fresh(seed);
    g = eng.patch(g, { playerCount: 1 });
    g = eng.beginCreation(g);
    g = eng.draftName(g, "Ada");
    g = eng.draftProf(g, "inspector");
    g = eng.draftBack(g, "in-clerk");
    g = eng.draftTrait(g, "in-face");
    g = eng.draftTrait(g, "in-tunnel");
    g = eng.confirmInvestigator(g);
    seen.add(g.season);
  }
  ok(seen.has("cordon") && seen.has("banks"), `new games draw both Seasons (${[...seen].join(", ")})`);

  let kept = eng.fresh(9);
  kept = eng.patch(kept, { playerCount: 1 });
  kept = eng.beginCreation(kept);
  kept = eng.draftName(kept, "Ada");
  kept = eng.draftProf(kept, "inspector");
  kept = eng.draftBack(kept, "in-clerk");
  kept = eng.draftTrait(kept, "in-face");
  kept = eng.draftTrait(kept, "in-tunnel");
  kept = eng.confirmInvestigator(kept);
  const drawn = kept.season;
  const reloaded = JSON.parse(JSON.stringify(kept));
  ok(reloaded.season === drawn && reloaded.season, `a save keeps the Season it drew (${drawn})`);
  delete reloaded.season;
  const old = JSON.parse(JSON.stringify(reloaded));
  ok(!old.season, "an older save still has no Season after a reload");

  function dawnOf(seed) {
    let g = eng.fresh(seed);
    g = eng.patch(g, { playerCount: 1 });
    g = eng.beginCreation(g);
    g = eng.draftName(g, "Ada");
    g = eng.draftProf(g, "inspector");
    g = eng.draftBack(g, "in-clerk");
    g = eng.draftTrait(g, "in-face");
    g = eng.draftTrait(g, "in-tunnel");
    g = eng.confirmInvestigator(g);
    return eng.keepCommission(g, null);
  }
  const dawn = dawnOf(9);
  const wantDawn = dawn.season === "cordon" ? CORDON_DAWN : BANKS_DAWN;
  ok(dawn.modal?.kind === "dawn" && dawn.modal.lines.includes(wantDawn), "Dawn 1 carries the Season's Chronicle line");
  const day2 = eng.debugJump(dawn, 2, "dawn");
  ok(day2.season === dawn.season && day2.modal?.kind === "dawn" && !day2.modal.lines.includes(CORDON_DAWN) && !day2.modal.lines.includes(BANKS_DAWN), "Day 2 keeps the Season and drops the Chronicle line");

  let cord = eng.debugSeason(ada(), "cordon");
  ok(cord.season === "cordon" && cord.sites["L-DL2"]?.state === "abandoned", `The Fever Cordon abandons the den (${cord.sites["L-DL2"]?.state})`);
  let plain = eng.debugSeason(cord, "");
  ok(!plain.season && plain.sites["L-DL2"]?.state === "tense" && plain.moods.city === "tense", `Set Season None restores the den and the City (${plain.sites["L-DL2"]?.state} / ${plain.moods.city})`);
  let banks = eng.debugSeason(plain, "banks");
  ok(banks.season === "banks" && banks.moods.city === "fearful" && banks.sites["L-DL2"]?.state === "tense", `A Run on the Banks starts the City Fearful (${banks.moods.city})`);
  const touched = eng.debugSite(eng.debugSeason(ada(), "cordon"), "L-DL2", "Blighted");
  const left = eng.debugSeason(touched, "");
  ok(left.sites["L-DL2"]?.state === "blighted", "Set Season None leaves a den that changed for another reason");

  let apo = eng.fresh(3);
  apo = eng.patch(apo, { playerCount: 1 });
  apo = eng.beginCreation(apo);
  apo = eng.draftName(apo, "Sol");
  apo = eng.draftProf(apo, "apothecary");
  apo = eng.draftBack(apo, "orphan");
  apo = eng.draftTrait(apo, "hour");
  apo = eng.draftTrait(apo, "cold");
  apo = eng.confirmInvestigator(apo);
  apo = eng.debugSeason(apo, "cordon");
  ok(apo.players[0].site === "L-DL2" && apo.sites["L-DL2"]?.state !== "abandoned", `an investigator who starts at the den keeps its doors (${apo.sites["L-DL2"]?.state})`);

  function leg(g, from, to, cab) {
    let next = eng.debugMove(g, from);
    next = eng.debugVitals(next, { hours: 12, shillings: 30 });
    const plan = eng.plans(next, cab).find((pl) => pl.site === to && !pl.overnight);
    return plan ? { hours: plan.hours, fare: plan.fare, label: eng.travelLabel(plan.hours, plan.legs, next.weather.id, next.players[0].traits, cab, next.season) } : null;
  }
  const base = eng.debugSeason(eng.debugWeather(ada(), "clear"), "");
  const fever = eng.debugSeason(eng.debugWeather(ada(), "clear"), "cordon");
  const into = leg(base, "L-WC1", "L-DL1", false);
  const intoC = leg(fever, "L-WC1", "L-DL1", false);
  ok(into && intoC && intoC.hours === into.hours + 1 && intoC.label.includes("+1 Hr: the cordon"), `a walk into the Docks pays the cordon (${into?.hours} → ${intoC?.hours} ${intoC?.label})`);
  const cabA = leg(base, "L-WC1", "L-DL1", true);
  const cabC = leg(fever, "L-WC1", "L-DL1", true);
  ok(cabA && cabC && cabA.hours === cabC.hours && cabA.fare === cabC.fare && !cabC.label.includes("cordon"), `a hansom ignores the cordon (${cabC?.hours}h ${cabC?.fare}s)`);
  const insideA = leg(base, "L-DL1", "L-DL3", false);
  const insideC = leg(fever, "L-DL1", "L-DL3", false);
  ok(insideA && insideC && insideA.hours === insideC.hours, `a walk inside the Docks is unchanged (${insideC?.hours})`);
  const outA = leg(base, "L-DL1", "L-WC1", false);
  const outC = leg(fever, "L-DL1", "L-WC1", false);
  ok(outA && outC && outA.hours === outC.hours, `leaving the Docks is unchanged (${outC?.hours})`);
  const riverA = leg(base, "L-DL1", "L-SB1", false);
  const riverC = leg(fever, "L-DL1", "L-SB1", false);
  ok(riverA && riverC && riverA.hours === riverC.hours && riverA.fare === riverC.fare, `the river leg is unchanged (${riverC?.hours}h ${riverC?.fare}s)`);
  const steamA = leg(base, "L-DL1", "N1", false);
  const steamC = leg(fever, "L-DL1", "N1", false);
  ok(steamA && steamC && steamA.hours === steamC.hours && steamA.fare === steamC.fare, `the steamship is unchanged (${steamC?.hours}h ${steamC?.fare}s)`);
  const fog = eng.debugWeather(base, "fog");
  const fogC = eng.debugWeather(fever, "fog");
  const fogA = leg(fog, "L-WC1", "L-DL1", false);
  const fogBoth = leg(fogC, "L-WC1", "L-DL1", false);
  ok(fogA && fogBoth && fogBoth.hours === fogA.hours && fogBoth.hours === into.hours + 1 && fogBoth.label.includes("+1 Hr: weather or cordon (only 1)") && !fogBoth.label.includes("+1 HR FOG"), `fog and the cordon share one Hour (${fogBoth?.hours} ${fogBoth?.label})`);
  ok(fogA.label.includes("+1 HR FOG") && !fogA.label.includes("cordon"), `without a Season, Thick Fog still names itself (${fogA?.label})`);
  const caller = eng.debugSeason(eng.debugWeather(ada(), "fog"), "cordon");
  caller.players[0].traits = [...caller.players[0].traits, "weather_hours"];
  const ignored = leg(caller, "L-WC1", "L-DL1", false);
  const clearCaller = eng.debugWeather(caller, "clear");
  const still = leg(clearCaller, "L-WC1", "L-DL1", false);
  ok(ignored && still && ignored.hours === still.hours && ignored.hours === into.hours + 1, `a Calling that ignores Weather Hours still pays the cordon (${ignored?.hours})`);

  function openBank(g) {
    let next = eng.debugMove(g, "L-TC1");
    next = eng.debugRearm(next);
    next = eng.debugVitals(next, { hours: 6 });
    next.phase = "day";
    next.modal = null;
    return eng.doAction(next, "site");
  }
  function finishApproach(g, id) {
    let next = eng.cast(g, id, false);
    next = eng.accept(next);
    return eng.carryOn(next);
  }
  let loanGame = eng.debugSeason(ada(), "banks");
  loanGame = eng.debugVitals(loanGame, { shillings: 1 });
  const offer = openBank(loanGame);
  ok(offer.modal?.flavor?.includes("9s") && offer.modal?.approaches?.some((a) => a.id === "B"), `the Bank offers 9s (${offer.modal?.flavor})`);
  let took = finishApproach(offer, "B");
  ok(took.players[0].shillings === 10 && took.players[0].loan === 12 && took.players[0].loanDue === 6, `the loan is 9s, owed as 12s (${took.players[0].shillings}s / ${took.players[0].loan})`);
  const unpaid = eng.debugEndVoyage(took);
  const loanRow = unpaid.result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(loanRow?.label === "Unpaid loan −6" && loanRow?.vp === -6, `an unpaid Banks loan scores Unpaid loan −6 (${loanRow?.label} / ${loanRow?.vp})`);
  let repaid = eng.debugVitals(took, { shillings: 12, hours: 6 });
  repaid.players[0].used.siteIds = [];
  repaid = finishApproach(openBank(repaid), "repay");
  const cleared = eng.debugEndVoyage(repaid);
  ok(repaid.players[0].loan === 0 && !cleared.result?.scores?.[0]?.rows?.some((r) => String(r.label).startsWith("Unpaid")), "repaying the loan removes the row");
  let ordinary = eng.debugSeason(ada(), "");
  ordinary = eng.debugVitals(ordinary, { shillings: 1 });
  const oldOffer = openBank(ordinary);
  ok(oldOffer.modal?.flavor?.includes("6s") && oldOffer.modal?.flavor?.includes("8s"), `with no Season the loan is 6s repaid as 8s (${oldOffer.modal?.flavor})`);
  const oldTook = finishApproach(oldOffer, "B");
  const oldRow = eng.debugEndVoyage(oldTook).result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(oldTook.players[0].shillings === 7 && oldTook.players[0].loan === 8 && oldRow?.label === "Unpaid loan" && oldRow?.vp === -4, `the ordinary loan stays 6s, 8s, and −4 (${oldTook.players[0].shillings} / ${oldRow?.label} ${oldRow?.vp})`);
  const keptTerms = eng.debugSeason(took, "");
  ok(keptTerms.players[0].loan === 12 && keptTerms.players[0].loanDue === 6, "a loan already taken keeps its terms");

  let bar = eng.fresh(4);
  bar = eng.patch(bar, { playerCount: 1 });
  bar = eng.beginCreation(bar);
  bar = eng.draftName(bar, "Holt");
  bar = eng.draftProf(bar, "barrister");
  bar = eng.draftBack(bar, "orphan");
  bar = eng.draftTrait(bar, "hour");
  bar = eng.draftTrait(bar, "cold");
  bar = eng.confirmInvestigator(bar);
  bar = eng.keepCommission(bar, null);
  bar = eng.dismissDawn(bar);
  bar = eng.debugSeason(bar, "banks");
  bar = eng.debugVitals(bar, { shillings: 1, hours: 6 });
  const borrowed = finishApproach(openBank(bar), "B");
  ok(borrowed.players[0].shillings === 10 && (borrowed.players[0].floated ?? 0) === 9, `borrowed shillings are marked (${borrowed.players[0].floated})`);
  let deposited = eng.debugMove(borrowed, "L-TC1");
  deposited.players[0].used.siteIds = [];
  deposited = eng.debugVitals(deposited, { hours: 6 });
  deposited.phase = "day";
  deposited.modal = null;
  deposited = finishApproach(eng.doAction(deposited, "site"), "A");
  ok(deposited.players[0].banked === 10 && (deposited.players[0].loanVault ?? 0) === 9, `the vault keeps the borrowed shillings aside (${deposited.players[0].banked} / ${deposited.players[0].loanVault})`);
  deposited.day = 3;
  deposited.phase = "night";
  deposited.modal = { kind: "night" };
  deposited.nightQ = [{ t: "act" }, { t: "done" }];
  deposited.nightLog = [];
  const acted = eng.advanceNight(deposited);
  const deed = acted.log.map((l) => l.text).join(" ");
  ok(!/banked purse pays a deed/.test(deed) && acted.players[0].vp === borrowed.players[0].vp, "borrowed shillings do not pay the 10s vault deed");
  let own = eng.debugSeason(ada(), "");
  own = eng.debugMove(own, "L-TC1");
  own.players[0].professionId = "barrister";
  own.players[0].shillings = 10;
  own.players[0].floated = 0;
  own.players[0].loanVault = 0;
  own.players[0].banked = 0;
  own = eng.debugRearm(own);
  own = eng.debugVitals(own, { hours: 6, shillings: 10 });
  own.phase = "day";
  own.modal = null;
  own = finishApproach(eng.doAction(own, "site"), "A");
  const beforeDeed = own.players[0].vp;
  own.day = 3;
  own.phase = "night";
  own.modal = { kind: "night" };
  own.nightQ = [{ t: "act" }, { t: "done" }];
  own.nightLog = [];
  const earned = eng.advanceNight(own);
  ok(earned.players[0].banked === 10 && earned.players[0].vp === beforeDeed + 1, `the barrister's own 10s still pays the deed (${earned.players[0].vp - beforeDeed})`);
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
console.log("lh-v1322-check passed");
