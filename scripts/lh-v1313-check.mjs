import { readFileSync } from "node:fs";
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

function openSearch(g) {
  let n = eng.doAction(g, "investigate");
  if (n.modal?.kind === "fork") n = eng.fork(n, "discover");
  return n;
}

function braveCount(g) {
  return g.log.filter((l) => /braved the dark/i.test(l.text)).length;
}

function findFull(base, site) {
  for (let seed = 1; seed <= 400; seed++) {
    let g = at(base, site, 4);
    g.modal = null;
    g.pending = null;
    g.seed = seed;
    g = openSearch(g);
    const approach = (g.modal?.approaches ?? []).find((a) => a.test?.skill === "investigation");
    if (g.modal?.kind !== "roll" || g.modal.ctx?.type !== "discovery" || !approach) continue;
    const rolled = eng.cast(g, approach.id, false);
    if (rolled.modal?.view?.outcome !== "full") continue;
    return rolled;
  }
  return null;
}

try {
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const tip = notes.slice(notes.indexOf("function CrowdTip"), notes.indexOf("export function CrowdedWord"));
  const place = notes.slice(notes.indexOf("function placeCrowded"), notes.indexOf("function CrowdTip"));
  ok(!tip.includes("onPointerEnter") && !tip.includes("setHover"), "a Crowded note does not open on hover");
  ok(tip.includes('addEventListener("resize"') && tip.includes('addEventListener("scroll"'), "an open note closes on resize and on scroll");
  ok(place.includes("data-london-map") && place.includes("previousElementSibling") && place.includes("hitsName") && place.includes("tileBox.left") && !place.includes("for (let d"), "each note anchors to its own tile");
  ok(tip.includes("pointerdown") && tip.includes("stopPropagation"), "a phone tap outside still closes the note before the site underneath");

  const pages = manual.MANUAL_PAGES;
  ok(pages.length === 8, "the booklet still has 8 pages");
  ok(pages[3].rules[1] === "Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.", "Page 4 is unchanged");
  ok(pages[4].rules.some((r) => r.startsWith("You are Isolated when you are alone")) && pages[4].rules.some((r) => r.startsWith("A Crowded mark with a moon empties After Dark.")), "Page 5 keeps the Isolation rule and the moon sentence");

  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  ok(app.includes('const VER = "1.313"') && engine.includes('displayVersion: "1.313"'), "the edition is 1.313");
  ok((root.match(/London Horror v1\.313/g) || []).length === 1 && (play.match(/London Horror v1\.313/g) || []).length === 1, "tab and board name v1.313 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('"1." + "312"') && app.includes('"1." + "311"') && root.includes('"1."+"312"') && root.includes('"1."+"311"'), "saves from v1.312 and v1.311 still load");
  ok(app.includes("text-base") && app.includes("border-t border-copper") && app.includes("text-3xl") && app.indexOf("data-vp-breakdown") < app.indexOf("data-final-vp") && app.indexOf("data-final-vp") < app.indexOf("data-final-rank"), "the ledger is body size, ruled, and the rank sits at the bottom");
  ok(debug.includes("Re-arm site") && debug.includes("Reset daily bonus") && debug.includes("End voyage now") && debug.includes("if (!seat) return null"), "the new controls live only on a seat link");
  ok(!engine.includes("debug-rearm") && !engine.includes("debug-bonus") && !engine.includes("debug-voyage"), "the new controls do not write a Debug field");

  const london = world.SITES.filter((s) => String(s.id).startsWith("L-") && s.populous);
  ok(MOON.every((id) => london.find((s) => s.id === id)?.emptiesAfterDark) && london.filter((s) => s.emptiesAfterDark).length === 5, "the five moon sites are unchanged");

  const base = ada();
  let preview = at(base, "L-DL1", 4);
  preview.seed = 1;
  preview = openSearch(preview);
  const card = JSON.stringify({ title: preview.modal?.title, flavor: preview.modal?.flavor, approaches: preview.modal?.approaches });
  ok(preview.modal?.kind === "roll" && !/braved the dark/i.test(card) && !/\+1 Evidence/.test(card), "before the roll, the card does not name the bonus");
  const fullOf = (g) => (g.modal?.approaches ?? []).map((a) => {
    const text = eng.listedStakes(g, g.players[0], a);
    const m = text.match(/Full: (.*?) Complicated:/);
    return (m ? m[1] : text).trim();
  });
  const fulls = fullOf(preview);
  ok(fulls.length === 2 && fulls.every((line) => line.endsWith("West India Docks yields.") && !/braved the dark/i.test(line) && !/\+1 Evidence/.test(line)), "both Full lines end at West India Docks yields. (" + fulls.join(" | ") + ")");
  const spent = JSON.parse(JSON.stringify(preview));
  spent.players[0].flags.push("braved-dark");
  const spentFulls = fullOf(spent);
  ok(spentFulls.every((line) => line.endsWith("West India Docks yields.") && !/braved the dark/i.test(line)), "Reset still leaves the Full lines at the yields sentence");
  ok(play.includes("z-[70]") && play.includes("fixed inset-x-0 top-0"), "the toast sits above the result modal");

  const rolled = findFull(base, "L-DL1");
  ok(!!rolled, "a Full Success came up on the docks Search");
  if (rolled) {
    const before = rolled.players[0].evidence.C;
    const got = eng.accept(rolled);
    const line = got.log.map((l) => l.text).find((t) => /braved the dark/i.test(t));
    ok(got.notice === eng.BRAVE_TOAST && line === "Ada: +1 Chart Evidence. You braved the dark, and it gave something up." && !/\[|\]/.test(line ?? "x"), "a paying Full Success shows the toast and the Chart log");
    ok(got.players[0].evidence.C === before + 1, "the bonus is one Chart");
    const noted = eng.dismissNotice(got);
    ok(noted.notice == null, "Noted closes the toast");

    const held = eng.carryOn(got);
    const ev = held.players[0].evidence.C;
    const armed = eng.debugRearm(held);
    ok(armed.notice !== "Finish the encounter first." && armed.hidden["L-DLH"] === false && armed.players[0].evidence.C === ev && armed.players[0].flags.includes("braved-dark"), "Re-arm site restores the Search and leaves Evidence and the limit");

    const quiet = eng.dismissNotice(armed);
    const second = findFull(quiet, "L-DL1");
    const paid2 = second ? eng.accept(second) : null;
    ok(!!paid2 && paid2.players[0].evidence.C === ev && braveCount(paid2) === braveCount(quiet) && paid2.notice !== eng.BRAVE_TOAST, `a second Full Success the same day still pays nothing (${paid2 ? `C${paid2.players[0].evidence.C} vs ${ev} logs ${braveCount(paid2)} notice ${paid2.notice}` : "none"})`);
    if (paid2) {
      const saved = eng.dismissNotice(JSON.parse(JSON.stringify(paid2)));
      const again = findFull(saved, "L-SB3");
      const kept = again ? eng.accept(again) : null;
      ok(!!kept && kept.notice !== eng.BRAVE_TOAST && kept.players[0].flags.includes("braved-dark") && braveCount(kept) === braveCount(saved) && kept.players[0].evidence.F === saved.players[0].evidence.F, "reload keeps the spent limit");
      const reset = eng.debugResetBonus(saved);
      ok(!reset.players[0].flags.includes("braved-dark") && reset.players[0].evidence.C === saved.players[0].evidence.C, "Reset daily bonus clears only the limit");
      const third = findFull(reset, "L-SB3");
      const paid3 = third ? eng.accept(third) : null;
      ok(!!paid3 && paid3.notice === eng.BRAVE_TOAST && /Forensic Evidence\. You braved the dark/.test(paid3.log.map((l) => l.text).join(" ")), "after the reset, the bonus pays again");
    }
  }

  let pending = at(base, "L-WC2", 4);
  pending = eng.doAction(pending, "investigate");
  if (pending.modal?.kind === "fork") pending = eng.fork(pending, "case");
  if (pending.modal?.kind === "roll") pending = eng.parkEncounter(pending);
  const hiddenBefore = pending.hidden["L-WCH"];
  const blocked = eng.debugRearm(pending);
  ok(blocked.notice === "Finish the encounter first." && blocked.pending && blocked.hidden["L-WCH"] === hiddenBefore, "a pending card stops Re-arm site");

  let jumped = eng.debugVitals(base, { hours: 1 });
  jumped = eng.debugJump(jumped, 4, "day");
  ok(jumped.day === 4 && jumped.phase === "day" && jumped.players[0].hours === 7 && !jumped.result, "Jump to day restores a full day of Hours and runs no ending");

  let voyage = eng.debugScore(base, 74);
  voyage = eng.debugVitals(voyage, { terror: 0 });
  voyage = eng.debugEndVoyage(voyage);
  const score = voyage.result?.scores?.[0];
  ok(voyage.screen === "epilogue" && voyage.result && !voyage.result.defeat && voyage.result.veil, "End voyage now is a Veil Holds win");
  ok(score?.rows?.[0]?.label === "Deeds already counted" && score.rows[0].vp === 74 && score.rows.at(-1)?.label === "The veil holds" && score.rows.at(-1).vp === 5 && score.total === 79 && score.rank === "Lantern-Bearer", `74 is Deeds, then the veil, then 79 Lantern-Bearer (${score?.total} ${score?.rank})`);
  let legend = eng.debugEndVoyage(eng.debugVitals(eng.debugScore(base, 75), { terror: 0 }));
  const row80 = legend.result?.scores?.[0];
  ok(row80?.total === 80 && row80?.rank === "Legend of the Veil", `75 is 80 Legend (${row80?.total} ${row80?.rank})`);

  let dawn = at(base, "L-DL1", 2);
  dawn.notice = eng.BRAVE_TOAST;
  dawn.phase = "night";
  dawn.modal = { kind: "night" };
  dawn.nightQ = [];
  dawn.nightLog = [{ title: "The city", text: "The city is quiet." }];
  dawn.flags = [...dawn.flags, "telegram-ready"];
  dawn = eng.debugVitals(dawn, { terror: 0 });
  dawn.notice = eng.BRAVE_TOAST;
  const rose = eng.readAndRise(dawn);
  const chronicle = (rose.modal?.lines ?? []).join(" ");
  ok(rose.phase === "dawn" && rose.notice !== eng.BRAVE_TOAST && !/braved the dark/i.test(chronicle), "Dawn clears the toast and leaves it out of the chronicle");

  let comp = at(base, "L-DL1", 4);
  comp = eng.debugCompanion(comp, "eliza");
  comp.seed = 2;
  comp = openSearch(comp);
  const against = (eng.previewRoll(comp, comp.modal?.approaches?.[0]?.id, false).against ?? []).join(" ");
  ok(comp.modal?.kind === "roll" && !/Isolated/.test(against) && !eng.isolated(comp, comp.players[0]), "a companion at the docks is not Isolated");

  for (const id of ["L-DL1", "L-SB1"]) {
    let lodge = at(base, id, 2);
    lodge = eng.debugVitals(lodge, { hours: 2, shillings: 5, health: 99, sanity: 99 });
    lodge.phase = "night";
    lodge.modal = null;
    lodge.nightQ = [{ t: "lodging" }];
    const night = eng.advanceNight(lodge);
    const text = night.log.map((l) => l.text).join(" ");
    ok(/Pays 1s/.test(text), `${id} after dark still lodges for 1s`);
  }
} catch (err) {
  fails += 1;
  console.error("FAIL", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.313 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.313 checks passed");
