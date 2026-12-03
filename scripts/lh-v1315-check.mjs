import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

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

function clearProphet(g) {
  for (const a of g.antagonists) if (a.site === "L-DL3") a.site = "L-DL2";
  return g;
}

function topHold(g) {
  const id = cards.ENCOUNTERS.find((c) => c.title === "Hold your mind")?.id;
  if (!id) return g;
  const deck = g.decks["L-DL3"] ?? [];
  g.decks["L-DL3"] = [id, ...deck.filter((x) => x !== id)];
  g.discards["L-DL3"] = (g.discards["L-DL3"] ?? []).filter((x) => x !== id);
  return g;
}

function landHold(companion) {
  let g = ada();
  g = eng.debugWeather(g, "fog");
  g = eng.debugMove(g, "L-DL1");
  g = eng.debugCompanion(g, companion);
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

function toDawn(g) {
  g = eng.doAction(g, "pass");
  for (let i = 0; i < 80; i++) {
    if (g.result || g.modal?.kind === "dawn") return g;
    const sig = `${g.modal?.kind}|${g.nightQ?.length}|${g.flags?.includes("telegram-ready")}`;
    if (g.modal?.kind === "fork") g = eng.fork(g, g.modal.options[0].id);
    else if (g.modal?.kind === "choice" && g.modal.sites?.[0]) g = eng.chooseSpread(g, g.modal.sites[0]);
    else if (g.flags?.includes("telegram-ready")) g = eng.readAndRise(g);
    else g = eng.advanceNight(g);
    const next = `${g.modal?.kind}|${g.nightQ?.length}|${g.flags?.includes("telegram-ready")}`;
    if (sig === next && g.modal?.kind !== "dawn") break;
  }
  return g;
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const seat = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");

  ok(app.includes('const VER = "1.315"') && engine.includes('displayVersion: "1.315"'), "edition is 1.315");
  ok((root.match(/London Horror v1\.315/g) || []).length === 1, "tab shows London Horror v1.315 once");
  ok((play.match(/London Horror v1\.315/g) || []).length === 1, "board title shows London Horror v1.315 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('"1." + "314"') && root.includes('"1."+"314"') && app.includes('"1." + "308"') && root.includes('"1."+"308"'), "v1.314 through v1.308 saves still load");
  ok(!engine.includes("25/17/58") && !engine.includes("0/17/83"), "odds are not hard-coded");
  ok(manual.MANUAL_PAGES.length === 8, "the booklet still has 8 pages");

  const strip = css.slice(css.indexOf(".lh-crowd-strip"));
  ok(strip.includes("#c4a574") && strip.includes("#b08958") && strip.includes("#9a7648") && strip.includes("font-size: 0.75rem"), "strip fill is darker sepia and type is tile-subline size");
  ok(css.includes(".lh-strip-moon") && css.slice(css.indexOf(".lh-strip-moon"), css.indexOf(".lh-strip-moon") + 120).includes("var(--color-copper)"), "the strip moon is the tile copper");
  const lit = css.slice(css.indexOf(".lh-crowded.is-lit"), css.indexOf(".lh-moon-glyph"));
  ok(lit.includes("text-decoration-line: underline") && lit.includes("text-decoration-color: var(--color-copper)") && lit.includes("background: none") && lit.includes("box-shadow: none"), "the lit word is a slim copper underline, not a box");
  ok(map.includes("grid items-start gap-3 sm:grid-cols-3") && map.includes("grid items-start gap-3 sm:grid-cols-5") && !map.includes("absolute") && !map.includes("-mt-") && !map.includes("margin-top: -"), "only the open district grows; tiles align at the top without overlap tricks");
  ok(notes.includes('document.addEventListener("click", swallow, true)') && notes.includes("data-crowded") && notes.includes("data-empties"), "a title tap while a strip is open is swallowed, and only the words open one");

  const gate = seat.indexOf("if (!seat) return null");
  ok(gate > 0 && seat.indexOf("Set Standing/Infamy") > gate && seat.includes("debugStanding") && seat.includes("data-set-standing"), "Set Standing/Infamy is inside the seat debug panel");
  ok(app.includes('r.label.startsWith("Infamy costs")'), "the end-screen ledger does not print the Infamy number twice");

  const hold = cards.ENCOUNTERS.filter((c) => c.title === "Hold your mind");
  ok(hold.length === 1 && hold[0].site === "L-DL3", "one landing card is titled Hold your mind, and it is the foreshore card");
  const harsh = cards.ENCOUNTERS.filter((c) => c.title === "Hold your mind" && c.approaches.some((a) => JSON.stringify(a.failure).includes('"health":-2') && JSON.stringify(a.failure).includes('"sanity":-2')));
  ok(harsh.length === 0, "no card titled Hold your mind fails for 2 Health and 2 Sanity");
  ok(engine.includes('apx("A", "Hold your mind", "WIL", undefined, 0)'), "the horror approach that shares the words is unchanged");
  const a = hold[0].approaches.find((x) => x.id === "A");
  const b = hold[0].approaches.find((x) => x.id === "B");
  ok(a?.label === "Hold your mind. The tide says your name in your own voice." && a.test?.stat === "WIL" && a.test?.diff === 0 && !a.test?.skill, "A keeps Willpower, no skill, printed Standard");
  ok(b?.label === "Look away and wade on. It costs you a little, and nothing more." && !b.test && b.stakeText?.full === "−1 Sanity. No reward.", "B is the wade-on line, with no test");

  const first = landHold(null);
  const p0 = first.players[0];
  ok(first.modal?.kind === "roll" && !first.modal.view && first.modal.title === "Hold your mind", "landing on the foreshore draws the card before any roll");
  ok(p0?.stats?.WIL === 5 && first.weather.id === "fog" && (p0?.hours ?? 0) > 2 && !p0?.companion, "by day, alone, Willpower 5, fog, not after dark");
  ok(!first.antagonists.some((x) => x.gone === 0 && x.site === "L-DL3"), "the Prophet is not on the mud for this odds check");
  const approaches = first.modal?.approaches ?? [];
  ok(approaches.length === 2, "A and B both show");
  const prevA = eng.previewRoll(first, "A", false);
  const prevB = eng.previewRoll(first, "B", false);
  const fa = faces(prevA.odds);
  ok(!!prevA.tested && !!fa && fa.die === 12 && fa.full === 3 && fa.costly === 2 && fa.fail === 7, `A odds come from Score minus Peril (got ${prevA.odds})`);
  ok(fa && fa.full + 1 === 4, "that spread is margin 4, which is 25/17/58, and the margin is not hard-coded");
  ok(!prevB.tested && /no roll/i.test(prevB.odds), "B has no test");
  const stakesB = eng.listedStakes(first, p0, approaches.find((x) => x.id === "B"));
  ok(/−1 Sanity/.test(stakesB) && /No reward/.test(stakesB), "B lists the 1 Sanity cost and no reward");
  ok(!String(first.modal.flavor).includes("You know that voice now.") && !prevA.forYou.includes("You know that voice now."), "the first meeting does not claim you know the voice");

  const beforeB = { h: p0.health, s: p0.sanity, xp: p0.xp, r: p0.reagents };
  const acceptedB = eng.accept(eng.cast(first, "B", false));
  const pb = acceptedB.players[0];
  ok(pb.sanity === beforeB.s - 1 && pb.health === beforeB.h && pb.xp === beforeB.xp && pb.reagents === beforeB.r, "B, while Isolated, costs exactly 1 Sanity and grants nothing");
  const afterB = eng.carryOn(acceptedB);

  let again = eng.doAction(afterB, "investigate");
  if (again.modal?.kind === "fork") again = eng.fork(again, "case");
  ok(again.modal?.title !== "Hold your mind", `the named encounter does not repeat until the site pool is exhausted (drew ${again.modal?.title})`);
  again = topHold(eng.debugRearm(afterB));
  again = eng.debugSite(again, "L-DL3", "Tense");
  again = eng.debugWeather(again, "fog");
  again = eng.doAction(again, "investigate");
  if (again.modal?.kind === "fork") again = eng.fork(again, "case");
  const prev2 = eng.previewRoll(again, "A", false);
  const f2 = faces(prev2.odds);
  ok(again.modal?.title === "Hold your mind" && String(again.modal.flavor).includes("You know that voice now."), "re-arm draws it again and shows you know that voice now");
  ok(!!f2 && f2.full === 4 && f2.costly === 2 && f2.fail === 6 && f2.full + 1 === 5 && prev2.forYou.includes("You know that voice now."), `a second meeting raises the margin by 1 (got ${prev2.odds})`);

  const withCompany = landHold("eliza");
  const pc = withCompany.players[0];
  ok(!!pc.companion && eng.listedStakes(withCompany, pc, withCompany.modal.approaches.find((x) => x.id === "B")).includes("−1 Sanity"), "B still lists 1 Sanity when not Isolated");
  const beforeC = pc.sanity;
  const paid = eng.accept(eng.cast(withCompany, "B", false));
  ok(paid.players[0].sanity === beforeC - 1 && paid.players[0].health === pc.health, "B, with company, still costs exactly 1 Sanity");

  const fullG = landHold(null);
  const fullRoll = untilOutcome(fullG, "A", "full");
  ok(!!fullRoll, "a full success can be rolled");
  if (fullRoll) {
    const snap = fullRoll.players[0];
    const done = eng.accept(fullRoll);
    const q = done.players[0];
    ok(q.health === snap.health && q.sanity === snap.sanity && q.xp === snap.xp + 1 && q.reagents === snap.reagents + 1, "full costs nothing and grants +1 XP and +1 Reagent");
    ok(/mud gives something up/i.test(done.modal?.view?.prose ?? ""), "full says the mud gives something up");
  }

  const midAlone = untilOutcome(landHold(null), "A", "complicated");
  ok(!!midAlone, "a complicated success can be rolled alone");
  if (midAlone) {
    const snap = midAlone.players[0];
    const done = eng.accept(midAlone);
    ok(done.players[0].sanity === snap.sanity - 2 && done.players[0].health === snap.health, "complicated while Isolated is −1 Sanity plus Isolation's +1");
  }
  const midCompany = untilOutcome(landHold("eliza"), "A", "complicated");
  if (midCompany) {
    const snap = midCompany.players[0];
    const done = eng.accept(midCompany);
    ok(done.players[0].sanity === snap.sanity - 1 && done.players[0].health === snap.health, "complicated with company is −1 Sanity");
  }

  const failAlone = untilOutcome(landHold(null), "A", "failure");
  ok(!!failAlone, "a failure can be rolled alone");
  if (failAlone) {
    const opts = eng.accept(failAlone).modal?.options?.map((o) => o.id).join(",");
    ok(opts === "hold-2h,hold-1h1s,hold-2s", "fail offers the three splits");
    const expect = [
      ["hold-2h", 2, 1],
      ["hold-1h1s", 1, 2],
      ["hold-2s", 0, 3],
    ];
    for (const [id, dh, ds] of expect) {
      const fork = eng.accept(failAlone);
      const snap = fork.players[0];
      const done = eng.fork(fork, id);
      const q = done.players[0];
      const lostH = snap.health - q.health;
      const lostS = snap.sanity - q.sanity;
      ok(lostH === dh && lostS === ds && lostH + lostS === 3, `Isolated ${id} loses ${lostH} Health and ${lostS} Sanity`);
    }
  }
  const failCompany = untilOutcome(landHold("eliza"), "A", "failure");
  if (failCompany) {
    const expect = [
      ["hold-2h", 2, 0],
      ["hold-1h1s", 1, 1],
      ["hold-2s", 0, 2],
    ];
    for (const [id, dh, ds] of expect) {
      const fork = eng.accept(failCompany);
      const snap = fork.players[0];
      const done = eng.fork(fork, id);
      const q = done.players[0];
      ok(snap.health - q.health === dh && snap.sanity - q.sanity === ds, `with company ${id} stays inside a loss of 2`);
    }
  }

  let stage = ada();
  stage = eng.debugMove(stage, "L-DL3");
  stage = eng.debugVitals(stage, { hours: 8, health: 99, sanity: 99 });
  stage = eng.debugCompanion(stage, null);
  const heart = stage.imperatives.find((i) => i.id === "H1");
  ok(!!heart, "the heart is The Drowned King");
  if (heart) heart.clock = 4;
  stage.modal = null;
  stage = eng.doAction(stage, "imp");
  ok(stage.modal?.ctx?.type === "imp", "the foreshore doom stage can be attempted");
  const complicated = untilOutcome(stage, "A", "complicated");
  ok(!!complicated, "the stage can finish on a complicated success");
  if (complicated) {
    let done = eng.carryOn(eng.accept(complicated));
    const notice = done.notice || "";
    const clock = "The Drowned King clock 4/6 → 0/6: you finished its The Spark";
    const half = "Even a stage half-won still counts. The The Drowned King's clock falls back to nothing, and for one night London holds its breath.";
    ok(notice.includes(clock) && notice.includes("Breathing Room: no Night Roll tonight"), "the toast names the clock and Breathing Room");
    ok(/VP \d+ → \d+/.test(notice) && notice.includes("+2 VP: The Spark") && notice.includes("+1 VP: a Seal on The Drowned King"), "VP toasts name the deed and the seal, then a net line");
    const logged = done.log.map((e) => e.text);
    ok(logged.includes(clock) && logged.includes(half), "the log has the clock line and the half-won sentence");
    ok(done.imperatives.find((i) => i.id === "H1")?.clock === 0 && done.breathing === true, "the clock falls to 0 and Breathing Room is live");
    const dawn = toDawn(done);
    const lines = (dawn.modal?.kind === "dawn" ? dawn.modal.lines : []).join("\n");
    ok(dawn.modal?.kind === "dawn" && lines.includes(clock) && lines.includes(half), `Dawn Chronicle repeats the clock and the half-won sentence (modal ${dawn.modal?.kind})`);
    const nightText = [...(dawn.nightLog ?? []), ...(dawn.log ?? [])].map((e) => e.text).join("\n");
    ok(/does not roll its die/i.test(nightText), "the night roll is skipped after the finished stage");
  }

  let book = ada();
  book = eng.debugMove(book, "L-TC2");
  book = eng.debugVitals(book, { hours: 4 });
  const who = book.players[0];
  who.evidence.T = 1;
  who.evidence.F = 1;
  who.evidence.A = 1;
  who.evidence.C = 1;
  who.commissions = ["C6"];
  if (!who.flags.includes("great-sacred")) who.flags.push("great-sacred");
  const vp0 = who.vp;
  let warned = eng.deliver(book, "C6");
  ok(warned.modal?.kind === "fork" && warned.modal.text === "Spending this breaks your complete Casebook set (−5 VP).", "a breaking spend warns before it spends");
  ok(warned.players[0].evidence.A === 1 && warned.players[0].vp === vp0, "backing is still possible; nothing is spent yet");
  const backed = eng.fork(warned, "case-back");
  ok(backed.players[0].evidence.A === 1 && backed.players[0].vp === vp0, "backing out keeps the set");
  warned = eng.deliver(backed, "C6");
  const spent = eng.fork(warned, "case-deliver");
  const spentNotice = spent.notice || "";
  ok(spentNotice.includes("−5 VP: your Casebook set is no longer complete"), `after the break, the toast names the set (${spentNotice})`);
  ok(/VP -?\d+ → -?\d+/.test(spentNotice), `the net line follows (${spentNotice})`);
  ok(spent.log.some((e) => e.text === "You spent the last Arcane, and the Casebook fell open. A complete set is worth more than any single answer: −5."), "the log names the spent Arcane");
  ok(spent.players[0].evidence.A === 0, "the Arcane is spent only after confirm");

  let inf = ada();
  inf = eng.debugMove(inf, "L-DL3");
  const white = inf.infamy.whitechapel?.[inf.players[0].id] ?? 0;
  inf = eng.debugStanding(inf, 1, 2);
  ok(inf.standing.docks?.[inf.players[0].id] === 1 && inf.infamy.docks?.[inf.players[0].id] === 2, "Set Standing/Infamy changes the current district");
  ok((inf.infamy.whitechapel?.[inf.players[0].id] ?? 0) === white && (inf.standing.mayfair?.[inf.players[0].id] ?? 0) === 0, "other districts are left alone");
  ok(!inf.flags.some((f) => f.startsWith("debug")), "standing writes no debug flag");
  const ended = eng.debugEndVoyage(inf);
  const rows = ended.result?.scores?.[0]?.rows ?? [];
  const infamy = rows.find((r) => String(r.label).startsWith("Infamy"));
  const veilAt = rows.findIndex((r) => r.label === "The veil holds");
  ok(infamy?.label === "Infamy costs −2 VP" && veilAt > rows.indexOf(infamy), "the ledger reads Infamy costs −[N] VP, above The veil holds");

  const london = world.SITES.filter((s) => String(s.id).startsWith("L-") && s.populous);
  const day = ada();
  ok(london.filter((s) => eng.crowdNow(s, day.sites[s.id]?.state, 7)).length === 15, "by day there are still 15 crowded marks");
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
console.log("lh-v1315-check passed");
