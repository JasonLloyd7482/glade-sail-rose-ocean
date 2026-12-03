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

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const css = readFileSync("src/styles.css", "utf8");

  ok(app.includes('const VER = "1.316"') && engine.includes('displayVersion: "1.316"'), "edition is 1.316");
  ok((root.match(/London Horror v1\.316/g) || []).length === 1, "tab shows London Horror v1.316 once");
  ok((play.match(/London Horror v1\.316/g) || []).length === 1, "board title shows London Horror v1.316 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('"1." + "315"') && root.includes('"1."+"315"') && app.includes('"1." + "308"') && root.includes('"1."+"308"'), "v1.315 through v1.308 saves still load");
  ok(cards.ENCOUNTERS.filter((c) => c.title === "Hold your mind" && c.site === "L-DL3").length === 1, "one Hold your mind card, on the foreshore");

  const moon = css.slice(css.indexOf(".lh-strip-moon"), css.indexOf(".lh-strip-moon") + 80);
  ok(moon.includes("#1c140e") && !moon.includes("var(--color-copper)"), "the strip moon is soot ink");
  ok(css.includes(".lh-moon.is-lit") && css.slice(css.indexOf(".lh-moon.is-lit"), css.indexOf(".lh-moon-glyph")).includes("var(--color-copper)"), "the tile moon stays copper");

  const rare = ada();
  const beforeRare = eng.victoryLedger(rare);
  ok(beforeRare.total === 4 && beforeRare.rows.some((r) => r.label === "Shillings" && r.vp === 1) && beforeRare.rows.some((r) => r.label === "Survivor" && r.vp === 3), `day 1 sidebar is Shillings +1 and Survivor +3 (got ${beforeRare.total}: ${beforeRare.rows.map((r) => r.label + " " + r.vp).join(", ")})`);
  rare.relicDeck = [];
  const site = rare.players[0].site;
  rare.pressures = [{ uid: "rare-1", id: "P3", site, area: "whitechapel", deadline: 2 }];
  let opened = eng.doAction(rare, "pressure");
  ok(opened.modal?.kind === "fork", `A Rare Opportunity opens a confirm (${opened.modal?.kind})`);
  const answered = eng.fork(opened, "rare:rare-1");
  const rareLines = linesOf(answered.notice);
  ok(rareLines[0] === "+2 VP: A Rare Opportunity is answered." && rareLines[rareLines.length - 1] === "VP 4 → 6", `rare toasts the deed then the sidebar net (${answered.notice})`);
  ok(!rareLines.some((l) => /shillings/.test(l)), "spending 4s from 9s to 5s does not cross a band");
  ok(eng.victoryLedger(answered).total === 6, "sidebar Victory is 6");

  let book = ada();
  const who = book.players[0];
  who.evidence.T = 1;
  who.evidence.F = 1;
  who.evidence.A = 1;
  who.evidence.C = 1;
  book.pressures = [{ uid: "phen-1", id: "P8", site: who.site, area: "whitechapel", deadline: 3 }];
  const beforeBook = eng.victoryLedger(book);
  ok(beforeBook.total === 9 && beforeBook.rows.some((r) => r.label === "Casebooks" && r.vp === 5), `complete set is Victory 9 (${beforeBook.total})`);
  let phen = eng.doAction(book, "pressure");
  ok(phen.modal?.kind === "roll" && phen.modal.title === "A Strange Phenomenon", "the phenomenon opens a roll");
  const rolled = untilOutcome(phen, "A", "full") || untilOutcome(phen, "A", "complicated");
  ok(!!rolled, "the phenomenon can be answered");
  if (rolled) {
    const warned = eng.accept(rolled);
    ok(warned.modal?.text === "Spending this breaks your complete Casebook set (−5 VP).", "the break still warns before the spend");
    const spent = eng.fork(warned, "case-spend");
    const got = linesOf(spent.notice);
    const thread = cards.IMP_BY_ID[spent.imperatives[0].id].name;
    ok(got.includes("−5 VP: your Casebook set is no longer complete"), `toast names the broken set (${spent.notice})`);
    ok(got.includes("+3 VP: A Strange Phenomenon is answered."), `toast names the deed (${spent.notice})`);
    ok(got.includes(`+1 VP: a Seal on ${thread}`), `toast names the seal (${spent.notice})`);
    ok(got[got.length - 1] === "VP 9 → 8", `the net is the sidebar (${spent.notice})`);
    const led = eng.victoryLedger(spent);
    const deeds = led.rows.find((r) => r.label.startsWith("Deeds"));
    ok(deeds?.vp === 3 && !led.rows.some((r) => r.label === "Casebooks") && led.rows.some((r) => r.label === "Seals" && r.vp === 1) && led.total === 8, `sidebar deeds 3, no Casebooks, Seal +1, Victory 8 (${led.rows.map((r) => r.label + " " + r.vp).join(", ")} = ${led.total})`);
    ok(spent.log.some((e) => e.text === "You spent the last Arcane, and the Casebook fell open. A complete set is worth more than any single answer: −5."), "the break log line stays");
    ok(spent.players[0].vp === 3, "the −5 is not taken from Deeds");
  }

  let purse = ada();
  purse = eng.debugVitals(purse, { shillings: 5 });
  ok(!purse.notice, "moving the purse inside a band stays silent");
  purse.rows.market = ["salts"];
  const crossed = eng.buy(purse, 0);
  const crossLines = linesOf(crossed.notice);
  const crossLed = eng.victoryLedger(crossed);
  ok(crossed.players[0].shillings === 4 && crossLines.includes("−1 VP: shillings") && crossLines[crossLines.length - 1] === `VP ${crossLed.total + 1} → ${crossLed.total}`, `1s from 5s to 4s toasts the band and the sidebar net (${crossed.notice}; ledger ${crossLed.total})`);
  const quiet = eng.dismissNotice(crossed);
  quiet.rows.market = ["brandy"];
  const silent = eng.buy(quiet, 0);
  ok(silent.players[0].shillings === 3 && !silent.notice, "4s to 3s does not cross a band and stays silent");

  let inf = ada();
  inf = eng.debugMove(inf, "L-DL3");
  inf = eng.debugStanding(inf, 1, 2);
  inf = eng.debugScore(inf, 20);
  const ended = eng.debugEndVoyage(inf);
  const rows = ended.result?.scores?.[0]?.rows ?? [];
  const infamy = rows.find((r) => String(r.label).startsWith("Infamy"));
  const deeds20 = rows.find((r) => r.label.startsWith("Deeds"));
  ok(infamy?.label === "Infamy costs −2 VP" && infamy?.vp === -2, `Infamy row survives Set score and shows −N (${infamy?.label} / ${infamy?.vp})`);
  ok(deeds20?.vp === 20, "Deeds shows the set score, not a cap");
  ok(app.includes("<span>{r.vp > 0 ? `+${r.vp}` : r.vp}</span>") && !app.includes("named ? null"), "the end-screen column prints the Infamy number");
  let earned = eng.debugScore(ada(), 20);
  earned.relicDeck = [];
  earned.pressures = [{ uid: "rare-2", id: "P3", site: earned.players[0].site, area: "whitechapel", deadline: 2 }];
  earned = eng.fork(eng.doAction(earned, "pressure"), "rare:rare-2");
  const earnedDeeds = eng.victoryLedger(earned).rows.find((r) => r.label.startsWith("Deeds"));
  ok(earnedDeeds?.vp === 22 && earned.players[0].vp === 22, `deeds earned after Set score count (${earnedDeeds?.vp})`);

  const base = ada();
  const s74 = eng.debugEndVoyage(eng.debugVitals(eng.debugScore(base, 74), { terror: 0 }));
  const s75 = eng.debugEndVoyage(eng.debugVitals(eng.debugScore(base, 75), { terror: 0 }));
  ok(s74.result?.scores?.[0]?.total === 79 && s74.result?.scores?.[0]?.rank === "Lantern-Bearer", `set 74 is 79 Lantern-Bearer (${s74.result?.scores?.[0]?.total} ${s74.result?.scores?.[0]?.rank})`);
  ok(s75.result?.scores?.[0]?.total === 80 && s75.result?.scores?.[0]?.rank === "Legend of the Veil", `set 75 is 80 Legend of the Veil (${s75.result?.scores?.[0]?.total} ${s75.result?.scores?.[0]?.rank})`);
  ok(s74.result?.scores?.[0]?.rows?.find((r) => r.label.startsWith("Deeds"))?.vp === 74, "deeds are not capped at +20");

  const land = landHold();
  ok(land.modal?.title === "Hold your mind", "re-arm then travel still draws Hold your mind");
  const p = land.players[0];
  p.stats.WIL = 7;
  p.lastTest = null;
  p.traits = [...p.traits, "dreams"];
  land.antagonists.push({ id: "foe-test", site: "L-DL3", progress: 0, gone: 0 });
  const prev7 = eng.previewRoll(land, "A", false);
  const f7 = faces(prev7.odds);
  ok(!!f7 && f7.full === 6 && f7.costly === 2 && f7.fail === 4, `WIL 7, no Strain, is 6/2/4 (${prev7.odds})`);
  ok(!/Tense|Foe|drowning/i.test(prev7.odds) && !prev7.against.some((l) => /Tense|Foe|drowning/i.test(l)), `Tense, Foe and the dream are off the odds and Against you (${prev7.odds} | ${prev7.against.join("; ")})`);
  p.stats.WIL = 6;
  const prev6 = eng.previewRoll(land, "A", false);
  const f6 = faces(prev6.odds);
  ok(!!f6 && f6.full === 5 && f6.costly === 2 && f6.fail === 5, `WIL 6, no Strain, is 5/2/5 (${prev6.odds})`);
  p.stats.WIL = 7;
  p.lastTest = { stat: "WIL" };
  const strained = eng.previewRoll(land, "A", false);
  ok(/Strain −2/.test(strained.odds), `Strain is named on the odds line (${strained.odds})`);
  p.lastTest = null;
  p.flags.push("tide-live");
  const known = eng.previewRoll(land, "A", false);
  ok(/You know that voice now/.test(known.odds), `the seen-before easing is named (${known.odds})`);
  const bOdds = eng.previewRoll(land, "B", false).odds;
  const bStakes = eng.listedStakes(land, p, land.modal.approaches.find((a) => a.id === "B"));
  ok(bOdds === "No roll. Costs 1 Sanity. No reward.", `B odds are the cost line (${bOdds})`);
  ok(!/Full|success/i.test(bStakes), `B stakes have no Full or success wording (${bStakes})`);
  const faceA = eng.holdMindOption(land.modal.cardId, land.modal.approaches.find((a) => a.id === "A"));
  const faceB = eng.holdMindOption(land.modal.cardId, land.modal.approaches.find((a) => a.id === "B"));
  ok(faceA?.name === "Hold your mind" && faceA?.line === "Hold your mind. The tide says your name in your own voice.", "A heading is the short name, locked line beneath");
  ok(faceB?.name === "Look away and wade on" && faceB?.line.startsWith("Look away and wade on."), "B heading is the short name");
  ok(play.includes('style={{ fontVariant: "small-caps" }}>{face.name}'), "the short name is small caps, not a forced uppercase");

  p.flags = p.flags.filter((f) => f !== "tide-live");
  p.stats.WIL = 5;
  const full = untilOutcome(land, "A", "full");
  ok(!!full, "a full success can be rolled");
  if (full) {
    const done = eng.accept(full);
    ok(/mud gives something up/i.test(done.modal?.view?.prose ?? ""), "full says the mud gives something up");
    ok(done.players[0].xp === full.players[0].xp + 1 && done.players[0].reagents === full.players[0].reagents + 1, "full grants +1 XP and +1 Reagent");
  }
  const mid = untilOutcome(land, "A", "complicated");
  ok(!!mid, "a complicated success can be rolled");
  if (mid) {
    const snap = mid.players[0];
    const done = eng.accept(mid);
    ok(done.players[0].sanity === snap.sanity - 2, "isolated complicated is −2 Sanity");
    ok((done.modal?.view?.notes ?? []).includes("−2 Sanity (card −1, −1 more for being alone)"), `the result says why (${(done.modal?.view?.notes ?? []).join(" | ")})`);
  }
  const company = landHold();
  company.players[0].companion = { id: "eliza", bond: 1, emotion: "calm" };
  const midC = untilOutcome(company, "A", "complicated");
  if (midC) {
    const done = eng.accept(midC);
    ok(done.players[0].sanity === midC.players[0].sanity - 1, "complicated with company is −1 Sanity");
    ok(!(done.modal?.view?.notes ?? []).some((n) => /being alone/.test(n)), "company does not add the alone clause");
  }
  const fail = untilOutcome(land, "A", "failure");
  ok(!!fail, "a failure can be rolled");
  if (fail) {
    const fork = eng.accept(fail);
    const two = eng.fork(fork, "hold-2h");
    ok(fork.players[0].health - two.players[0].health === 2 && fork.players[0].sanity === two.players[0].sanity, "isolated fail, 2 Health, costs 2 Health only");
    ok(two.log.some((e) => e.text.includes("−2 Health")) && !two.log.some((e) => /hold-2h/.test(e.text) && /Sanity/.test(e.text) && /−2 Health/.test(e.text) && /alone/.test(e.text)), "the 2 Health result does not add Isolation's Sanity");
    const split = eng.fork(eng.accept(fail), "hold-1h1s");
    ok(fork.players[0].health - split.players[0].health === 1 && fork.players[0].sanity - split.players[0].sanity === 2, "isolated 1 and 1 becomes 1 Health and 2 Sanity");
    ok(split.log.some((e) => e.text.includes("−1 Health, −2 Sanity (card −1, −1 more for being alone)")), "the split names the card and the alone");
    const mind = eng.fork(eng.accept(fail), "hold-2s");
    ok(fork.players[0].health === mind.players[0].health && fork.players[0].sanity - mind.players[0].sanity === 3, "isolated 2 Sanity becomes 3");
    ok(mind.log.some((e) => e.text.includes("−3 Sanity (card −2, −1 more for being alone)")), "the sanity split names the card and the alone");
  }
  const beforeB = land.players[0].sanity;
  const paidB = eng.accept(eng.cast(land, "B", false));
  ok(paidB.players[0].sanity === beforeB - 1, "B, isolated, costs exactly 1 Sanity");
  const beforeC = company.players[0].sanity;
  const paidC = eng.accept(eng.cast(company, "B", false));
  ok(paidC.players[0].sanity === beforeC - 1, "B, with company, costs exactly 1 Sanity");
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
console.log("lh-v1316-check passed");
