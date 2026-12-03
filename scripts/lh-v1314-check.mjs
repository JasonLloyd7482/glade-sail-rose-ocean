import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const MOON = ["L-DL1", "L-TC1", "L-TC3", "L-TC4", "L-SB1"];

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

function at(g, site, hours) {
  let n = eng.debugMove(g, site);
  n = eng.debugCompanion(n, null);
  n = eng.debugVitals(n, { hours, health: 99, sanity: 99 });
  return n;
}

function settle(g) {
  const london = world.SITES.filter((s) => String(s.id).startsWith("L-") && s.populous);
  for (const s of london) {
    const st = g.sites[s.id]?.state;
    if (st && st !== "normal" && st !== "tense") g = eng.debugSite(g, s.id, st === "blighted" ? "tense" : "normal");
  }
  return g;
}

function openSearch(g) {
  let n = eng.doAction(g, "investigate");
  if (n.modal?.kind === "fork") n = eng.fork(n, "discover");
  return n;
}

function evSum(p) {
  return p.evidence.T + p.evidence.F + p.evidence.A + p.evidence.C;
}

try {
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const crowd = notes.slice(notes.indexOf("export function CrowdStrips"));
  ok(notes.includes('const CROWDED_NOTE = "Crowded: people are about, so you are never Isolated here."'), "crowded wording is unchanged");
  ok(notes.includes('export const EMPTIES_NOTE = "Crowded by day: the crowd goes home after dark, and you can be Isolated here."'), "moon wording is unchanged");
  ok(!notes.includes("placeCrowded") && !notes.includes("lh-crowded-note") && !crowd.includes("createPortal") && !crowd.includes('addEventListener("scroll"') && !css.includes(".lh-crowded-note"), "the floating note is gone, and a strip does not close on scroll");
  ok(crowd.includes("data-crowd-strip") && css.includes("lh-strip-unfold") && css.includes("prefers-reduced-motion") && css.includes(".lh-strip-fold"), "the strip unfolds in the tile, and reduced motion snaps");
  ok(!crowd.includes("onPointerEnter") && !crowd.includes("setHover"), "hover opens nothing");
  ok(map.includes("CrowdStrips") && map.includes('place="tile"') && map.includes("emptiesAfterDark ? EMPTIES_NOTE") && map.includes("note={crowdNote}"), "moon sites pass the moon note to both words");
  ok(!css.includes("max-height:") || !map.includes("overflow-y-auto"), "the board is not given an inner scroll");

  const pages = manual.MANUAL_PAGES;
  ok(pages.length === 8, "the booklet still has 8 pages");
  ok(pages[3].rules[1] === "Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.", "Page 4 is unchanged");
  ok(pages[4].rules.some((r) => r.startsWith("You are Isolated when you are alone")) && pages[4].rules.some((r) => r.startsWith("A Crowded mark with a moon empties After Dark.")), "Page 5 keeps the Isolation rule and the moon sentence");

  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  ok(app.includes('const VER = "1.314"') && engine.includes('displayVersion: "1.314"'), "the edition is 1.314");
  ok((root.match(/London Horror v1\.314/g) || []).length === 1 && (play.match(/London Horror v1\.314/g) || []).length === 1, "tab and board name v1.314 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('"1." + "313"') && root.includes('"1."+"313"') && app.includes('"1." + "308"') && root.includes('"1."+"308"'), "a v1.313 save still loads, and so do v1.308 saves");
  ok(play.includes('m.ctx.type === "encounter" || m.ctx.type === "discovery"') && play.includes("parkEncounter"), "Discovery Close parks the card");

  const score = engine.slice(engine.indexOf("function scorePlayer"), engine.indexOf("export function victoryLedger"));
  const real = score.slice(score.indexOf("return rows;") + 1);
  ok(real.indexOf('add("Taint"') < real.indexOf('add("The veil holds"') && real.indexOf('add("Infamy"') < real.indexOf('add("The veil holds"') && real.indexOf('add("Unfinished commissions"') < real.indexOf('add("The veil holds"'), "the veil is added after Infamy");

  const london = world.SITES.filter((s) => String(s.id).startsWith("L-") && s.populous);
  ok(MOON.every((id) => london.find((s) => s.id === id)?.emptiesAfterDark) && london.filter((s) => s.emptiesAfterDark).length === 5, "the five moon sites are unchanged");
  const pay = engine.slice(engine.indexOf("function payLodging"), engine.indexOf("export function professionXp"));
  ok(pay.includes("s.populous") && !pay.includes("crowdNow"), "lodging still uses the daytime crowd");

  const base = ada();
  let day = settle(at(base, "L-WC1", 7));
  ok(london.filter((s) => eng.crowdNow(s, day.sites[s.id]?.state, 7)).length === 15, "by day there are 15 crowded marks");
  ok(london.filter((s) => eng.crowdNow(s, day.sites[s.id]?.state, 2)).length === 10 && london.filter((s) => eng.moonMark(s, day.sites[s.id]?.state)).length === 5, "after dark, 10 marks and 5 moons");

  let preview = at(base, "L-DL1", 4);
  preview.seed = 1;
  preview = openSearch(preview);
  const fullOf = (g) => (g.modal?.approaches ?? []).map((a) => {
    const text = eng.listedStakes(g, g.players[0], a);
    const m = text.match(/Full: (.*?) Complicated:/);
    return (m ? m[1] : text).trim();
  });
  const fulls = fullOf(preview);
  ok(fulls.length === 2 && fulls.every((line) => line.endsWith("West India Docks yields.") && !/braved the dark/i.test(line)), "both Full lines end at West India Docks yields.");

  let found = null;
  for (let seed = 1; seed <= 500 && !found; seed++) {
    let g = at(base, "L-DL1", 7);
    g.seed = seed;
    g = openSearch(g);
    const id = g.modal?.approaches?.[0]?.id;
    if (g.modal?.ctx?.type !== "discovery" || !id) continue;
    const rolled = eng.cast(g, id, false);
    const outcome = rolled.modal?.view?.outcome;
    if (outcome === "full" || outcome === "complicated") found = { seed, id };
  }
  ok(!!found, "a paying Search result came up");
  if (found) {
    let g = at(base, "L-DL1", 7);
    const beforeHours = g.players[0].hours;
    g.seed = found.seed;
    g = openSearch(g);
    const spent = beforeHours - g.players[0].hours;
    ok(spent === 2 && g.modal?.ctx?.type === "discovery", "the Search spends 2 hours once up front");
    const kept = eng.dismissChooser(g);
    ok(kept.modal?.ctx?.type === "discovery" && kept.players[0].hours === g.players[0].hours, "a stray dismiss does not skip the Search or refund the hours");
    const card = JSON.stringify(g.modal);
    g = eng.parkEncounter(g);
    ok(!g.modal && g.pending?.ctx?.type === "discovery" && g.players[0].hours === beforeHours - 2, "Close parks the Search");
    ok(["travel", "investigate", "rest", "pass"].every((id) => eng.doAction(g, id).notice === "Finish the encounter first."), "Travel, Investigate, Rest and Pass show Finish the encounter first.");
    ok(eng.confirmTravel(g, "L-DL2", false, false, false).notice === "Finish the encounter first.", "the map Travel button is blocked the same way");
    const blocked = eng.actions(g);
    ok(["travel", "investigate", "rest", "pass"].every((id) => {
      const a = blocked.find((x) => x.id === id);
      return a && !a.enabled && a.detail === "Finish the encounter first.";
    }), "the action list uses that same sentence");
    g = eng.resumeEncounter(g);
    ok(JSON.stringify(g.modal) === card, "Return to encounter reopens the same card");
    g = eng.cast(g, found.id, false);
    const die = g.modal?.view?.die;
    const rolled = JSON.stringify(g.modal);
    g = eng.parkEncounter(g);
    const revived = JSON.parse(JSON.stringify(g));
    g = eng.resumeEncounter(revived);
    ok(g.modal?.view?.die === die && JSON.stringify(g.modal) === rolled, "the same die survives a reload");
    const evBefore = evSum(g.players[0]);
    const hoursAtFinish = g.players[0].hours;
    g = eng.carryOn(eng.accept(g));
    const evAfter = evSum(g.players[0]);
    ok(g.players[0].hours === hoursAtFinish && evAfter - evBefore === 1 && !g.pending && !g.modal, "finishing pays the result's Evidence once and does not spend the hours again (" + (evAfter - evBefore) + ")");
  }

  let enc = at(base, "L-WC1", 7);
  enc = eng.doAction(enc, "investigate");
  if (enc.modal?.kind === "fork") enc = eng.fork(enc, "case");
  ok(enc.modal?.ctx?.type === "encounter", "an encounter card still opens");
  if (enc.modal?.ctx?.type === "encounter") {
    const ap = enc.modal.approaches.find((a) => !a.blocked) ?? enc.modal.approaches[0];
    enc = eng.cast(enc, ap.id, false);
    const die = enc.modal?.view?.die;
    enc = eng.parkEncounter(enc);
    ok(eng.doAction(enc, "travel").notice === "Finish the encounter first.", "Encounter Close still blocks Travel");
    enc = eng.resumeEncounter(enc);
    ok(enc.modal?.view?.die === die, "Return reopens the encounter on the same die");
    const dumped = JSON.parse(JSON.stringify(eng.parkEncounter(enc)));
    ok(eng.resumeEncounter(dumped).modal?.view?.die === die, "a pending encounter survives a reload");
  }

  let won = at(base, "L-DL1", 7);
  won.players[0].taint = 2;
  won.players[0].commissions = ["C1"];
  won.infamy = { docks: { [won.players[0].id]: 1 } };
  won = eng.debugEndVoyage(won);
  const labels = won.result.scores[0].rows.map((r) => r.label);
  ok(labels.at(-1) === "The veil holds" && labels.indexOf("Infamy") >= 0 && labels.indexOf("Infamy") < labels.indexOf("The veil holds") && labels.indexOf("Taint") < labels.indexOf("The veil holds") && labels.indexOf("Unfinished commissions") < labels.indexOf("The veil holds"), "Infamy and the other lines sit above The veil holds (" + labels.join(" > ") + ")");

  const s74 = eng.debugEndVoyage(eng.debugScore(at(base, "L-DL1", 7), 74));
  const s75 = eng.debugEndVoyage(eng.debugScore(at(base, "L-DL1", 7), 75));
  ok(s74.result.scores[0].total === 79 && s74.result.scores[0].rank === "Lantern-Bearer", "74 still totals 79 Lantern-Bearer");
  ok(s75.result.scores[0].total === 80 && s75.result.scores[0].rank === "Legend of the Veil", "75 still totals 80 Legend of the Veil");

  const pack = (g) => JSON.stringify({ slots: [{ game: g, savedAt: 1 }, null, null] });
  writeFileSync("/tmp/lh314-day.json", pack(day));
  writeFileSync("/tmp/lh314-dark.json", pack(settle(at(base, "L-DL1", 2))));
} finally {
  await server.close();
}

if (fails) {
  console.error(fails + " failed");
  process.exit(1);
}
console.log("v1.314 check passed");
