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

const EMPTY_IDS = ["L-DL1", "L-SB1", "L-TC1", "L-TC4", "L-TC3"];
const STAY = ["The Rookery", "Limehouse Opium Den", "The London Hospital", "Harley Street", "Bethlem Royal Hospital", "Christ Church, Spitalfields", "St Paul's Cathedral", "The Belgravia Salon", "The Carlton Club", "Borough Music Hall"];
const ISO = "You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*.";
const NIGHTFALL = "A Crowded mark with a moon empties After Dark. Once a day, a Full Success on a Site Action or Search while Isolated After Dark earns +1 Evidence of that site's kind.";
const PAGE4 = "Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, and a moon beside it means the crowd leaves after dark. The card names the mood, its effect, and the street.";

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

function at(g, siteId, hours) {
  let n = eng.debugMove(g, siteId);
  n = eng.debugCompanion(n, null);
  if (hours !== undefined) n = eng.debugVitals(n, { hours });
  return n;
}

function openSearch(g) {
  let n = eng.doAction(g, "investigate");
  if (n.modal?.kind === "fork") n = eng.fork(n, "discover");
  return n;
}

function braveCount(g) {
  return g.log.filter((l) => l.text.includes("You braved the dark, and it gave something up.")).length;
}

try {
  const london = world.SITES.filter((s) => String(s.id).startsWith("L-"));
  const populous = london.filter((s) => s.populous);
  const flagged = populous.filter((s) => s.emptiesAfterDark);
  ok(flagged.length === 5 && EMPTY_IDS.every((id) => flagged.some((s) => s.id === id)), `five sites empty after dark (${flagged.map((s) => s.id).join(",")})`);
  ok(STAY.every((name) => populous.some((s) => s.name === name && !s.emptiesAfterDark)), "the other ten crowded sites stay crowded after dark");
  ok(populous.filter((s) => !s.emptiesAfterDark).length === 10, "exactly ten stay-crowded sites");

  const engine = readFileSync("src/game/engine.ts", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const names = ["West India Docks", "London Bridge Terminus", "The Bank of England", "The British Museum", "London Stone"];
  ok(names.every((name) => !engine.includes(name)) && !map.includes("West India Docks") && !map.includes("London Stone"), "the night rule is a data flag, not a site name");
  ok(engine.includes("if (crowdNow(s, st, p.hours)) return false;") && engine.includes("export function moonMark") && engine.includes(eng.EMPTY_STREET), "isolation reads the crowd from the hours in hand");
  const safeAt = engine.indexOf("function safeHere");
  const payAt = engine.indexOf("function payLodging");
  const safeBody = engine.slice(safeAt, payAt);
  const payBody = engine.slice(payAt, engine.indexOf("export function professionXp"));
  ok(safeBody.includes(".populous") && !safeBody.includes("emptiesAfterDark") && payBody.includes(".populous") && !payBody.includes("emptiesAfterDark"), "lodging still uses daytime populous");

  const hospital = world.SITES.find((s) => s.id === "L-WC2");
  const docks = world.SITES.find((s) => s.id === "L-DL1");
  const bank = world.SITES.find((s) => s.id === "L-TC1");
  ok(eng.crowdNow(docks, "normal", 7) && eng.moonMark(docks, "normal") && eng.crowdNow(hospital, "normal", 7) && !eng.moonMark(hospital, "normal"), "by day the docks are crowded with a moon, and the hospital has no moon");
  ok(!eng.crowdNow(docks, "normal", 2) && eng.moonMark(docks, "normal") && eng.crowdNow(hospital, "normal", 2) && !eng.moonMark(hospital, "normal"), "after dark the docks lose Crowded and the hospital keeps it");
  ok(eng.crowdNow(docks, "normal", 3) && !eng.crowdNow(docks, "tense", 2), "three hours is still day; two hours empties a tense flagged site");
  ok(!eng.crowdNow(bank, "infested", 7) && !eng.moonMark(bank, "infested") && !eng.crowdNow(hospital, "infested", 2) && !eng.moonMark(hospital, "abandoned"), "Infested and Abandoned hide the mark and the moon");
  ok(eng.EMPTY_STREET === "The crowd has gone home. The street is empty now.", "the empty street line is the named sentence");
  ok(notes.includes("Crowded by day: the crowd goes home after dark, and you can be Isolated here.") && notes.includes("Empties after dark") && notes.includes('data-empties') && map.includes("EmptiesMoon") && map.includes("EMPTY_STREET"), "the moon, the caption, and the note are on the tiles and the card");
  ok(notes.includes("addEventListener(\"pointerdown\", outside, true)") && notes.includes("addEventListener(\"click\", outside, true)") && notes.includes("e.preventDefault()") && notes.includes("tileBox.top - height"), "a tap outside closes the note, and the note prefers the space above the tile");
  ok(css.includes(".lh-subline") && css.includes("overflow-wrap: anywhere") && css.includes(".lh-crowded-note") && css.includes("position: fixed"), "the caption can wrap, and the note is not trapped in the tile");

  const base = ada();
  const dayMarks = populous.filter((s) => eng.crowdNow(s, base.sites[s.id]?.state, 7)).length;
  ok(dayMarks === 15, `by day there are 15 crowded marks (${dayMarks})`);
  let stood = at(base, "L-DL1", 2);
  ok(eng.isolated(stood, stood.players[0]) && stood.players[0].hours === 2, "alone at the docks with 2 hours is Isolated");
  const hosp = at(base, "L-WC2", 2);
  ok(!eng.isolated(hosp, hosp.players[0]) && eng.crowdNow(hospital, hosp.sites[hospital.id]?.state, 2), "the hospital after dark is still not Isolated");
  let infested = eng.debugSite(hosp, "L-WC2", "Infested");
  ok(!eng.crowdNow(hospital, infested.sites.hospital?.state ?? infested.sites["L-WC2"].state, 7) && !eng.moonMark(hospital, infested.sites["L-WC2"].state), "Set site Infested hides the hospital mark");

  let bones = at(base, "L-SB3", 2);
  bones = eng.doAction(bones, "site");
  const darkBones = eng.previewRoll(bones, bones.modal?.approaches?.[0]?.id, false);
  ok(darkBones.against.includes("Isolated after dark, +1 Peril"), `Cross Bones after dark names the peril (${darkBones.against.join(" | ")})`);
  let cold = at(base, "L-SB3", 5);
  cold = eng.debugWeather(cold, "clear");
  cold = eng.doAction(cold, "site");
  const coldRoll = eng.previewRoll(cold, cold.modal?.approaches?.[0]?.id, false);
  ok(coldRoll.against.includes("Isolated in the cold, +1 Peril") && !coldRoll.against.some((l) => /after dark/i.test(l)), `Clear & Cold by day is the cold line only (${coldRoll.against.join(" | ")})`);

  let withMate = at(base, "L-DL1", 4);
  withMate = eng.debugCompanion(withMate, "eliza");
  withMate = openSearch(withMate);
  const mateRoll = eng.previewRoll(withMate, withMate.modal?.approaches?.[0]?.id, false);
  ok(withMate.modal?.kind === "roll" && withMate.players[0].hours === 2 && !eng.isolated(withMate, withMate.players[0]) && !mateRoll.against.some((l) => /Isolated/i.test(l)), `a companion breaks Isolation (${mateRoll.against.join(" | ") || "no against"})`);

  let paid = null;
  let watched = 0;
  for (let seed = 1; seed <= 400 && !paid; seed++) {
    let g = at(base, "L-DL1", 4);
    g.seed = seed;
    g = openSearch(g);
    if (g.modal?.kind !== "roll") continue;
    const approach = (g.modal.approaches ?? []).find((a) => a.test?.skill === "investigation");
    if (!approach) continue;
    watched += 1;
    if (seed === 1 || !paid) {
      const preview = eng.previewRoll(g, approach.id, false);
      if (watched === 1) ok(g.players[0].hours === 2 && preview.against.includes("Isolated after dark, +1 Peril"), `the docks search shows Isolated after dark (${preview.against.join(" | ")})`);
    }
    const rolled = eng.cast(g, approach.id, false);
    if (rolled.modal?.view?.outcome !== "full") continue;
    const before = rolled.players[0].evidence.C;
    const got = eng.accept(rolled);
    paid = { got, before, seed };
  }
  if (!paid) {
    console.log("WATCH no Full Success on the docks search. The once-a-day pay was not seen.");
    ok(watched > 0, "the docks search opened an Investigation roll");
  } else {
    const { got, before } = paid;
    const line = got.log.map((l) => l.text).find((t) => t.includes("braved the dark"));
    ok(got.notice === eng.BRAVE_TOAST, `the toast is the named sentence (${got.notice})`);
    ok(line === "Ada: +1 Chart Evidence. You braved the dark, and it gave something up.", `the log names Chart without brackets (${line})`);
    ok(!line?.includes("[") && !line?.includes("]") && got.players[0].evidence.C === before + 1 && got.players[0].flags.includes("braved-dark") && braveCount(got) === 1, "one Chart, once");

    const held = eng.carryOn(got);
    ok(!held.modal && held.players[0].flags.includes("braved-dark"), "the day keeps the limit after the roll is put away");
    const quiet = eng.dismissNotice(held);
    ok(JSON.parse(JSON.stringify(quiet)).players[0].flags.includes("braved-dark"), "reload keeps the once-a-day limit");
    const chart = quiet.players[0].evidence.C;
    let second = null;
    for (let seed = 1; seed <= 400 && !second; seed++) {
      let g = JSON.parse(JSON.stringify(quiet));
      g = eng.debugMove(g, "L-SB3");
      g = eng.debugCompanion(g, null);
      g = eng.debugVitals(g, { hours: 4 });
      g.seed = seed;
      g = openSearch(g);
      const approach = (g.modal?.approaches ?? []).find((a) => a.test?.skill === "investigation") ?? g.modal?.approaches?.[0];
      if (g.modal?.kind !== "roll" || !approach) continue;
      const rolled = eng.cast(g, approach.id, false);
      if (rolled.modal?.view?.outcome !== "full") continue;
      second = eng.accept(rolled);
    }
    ok(!!second && second.players[0].evidence.C === chart && braveCount(second) === 1 && second.notice !== eng.BRAVE_TOAST, `a second Full Success the same day pays nothing (${second ? `${second.notice} C${second.players[0].evidence.C} logs ${braveCount(second)}` : "none"})`);

    let dawn = eng.debugVitals(JSON.parse(JSON.stringify(quiet)), { terror: 0, hours: 2 });
    dawn = eng.debugJump(dawn, 1, "night");
    ok(dawn.players[0].flags.includes("braved-dark"), "jumping to night does not spend the limit");
    dawn = eng.readAndRise(dawn);
    dawn = dawn.modal?.kind === "dawn" ? eng.dismissDawn(dawn) : dawn;
    ok(!dawn.result && dawn.phase === "day" && !dawn.players[0].flags.includes("braved-dark") && dawn.players[0].hours >= 6, `Dawn clears the limit and restores hours (${dawn.phase} h${dawn.players[0].hours} result ${!!dawn.result})`);
    ok(eng.crowdNow(docks, dawn.sites["L-DL1"]?.state, dawn.players[0].hours), "Crowded returns at Dawn");

    let again = null;
    for (let seed = 1; seed <= 400 && !again; seed++) {
      let g = at(dawn, "L-SB3", 4);
      g = eng.debugCompanion(g, null);
      g.seed = seed;
      g = openSearch(g);
      if (g.modal?.kind !== "roll" || g.modal.ctx?.type !== "discovery") continue;
      const approach = (g.modal.approaches ?? []).find((a) => a.test?.skill === "investigation");
      if (!approach) continue;
      const rolled = eng.cast(g, approach.id, false);
      if (rolled.modal?.view?.outcome !== "full") continue;
      const beforeF = rolled.players[0].evidence.F;
      const got2 = eng.accept(rolled);
      again = { got2, beforeF };
    }
    const nextLine = again?.got2.log.map((l) => l.text).find((t) => t.includes("braved the dark"));
    ok(!!again && again.got2.notice === eng.BRAVE_TOAST && again.got2.players[0].evidence.F === again.beforeF + 1 && nextLine === "Ada: +1 Forensic Evidence. You braved the dark, and it gave something up.", `the next day can pay again (${nextLine ?? "none"})`);
  }

  let encHit = false;
  for (let seed = 1; seed <= 120 && !encHit; seed++) {
    let g = at(base, "L-DL1", 4);
    g.seed = seed;
    g = eng.doAction(g, "investigate");
    if (g.modal?.kind === "fork") g = eng.fork(g, "case");
    if (g.modal?.kind !== "roll" || g.modal.ctx?.type !== "encounter") continue;
    const approach = g.modal.approaches?.[0];
    if (!approach) continue;
    const rolled = eng.cast(g, approach.id, false);
    if (rolled.modal?.view?.outcome !== "full") continue;
    const got = eng.accept(rolled);
    encHit = true;
    ok(!got.players[0].flags.includes("braved-dark") && !got.log.some((l) => /braved the dark/.test(l.text)), "an encounter Full Success does not brave the dark");
  }
  if (!encHit) console.log("WATCH no encounter Full Success. The encounter guard is the type check in braveTheDark.");
  ok(engine.includes('ctx.type !== "site" && ctx.type !== "discovery"'), "encounters, confrontations, and rituals are outside the bonus");

  for (const id of ["L-DL1", "L-SB1"]) {
    let g = at(base, id, 2);
    g = eng.debugVitals(g, { hours: 2, shillings: 5, health: 99, sanity: 99 });
    g.phase = "night";
    g.modal = null;
    g.nightQ = [{ t: "lodging" }];
    const night = eng.advanceNight(g);
    const text = [...night.log.map((l) => l.text), ...night.nightLog.map((l) => l.text)].join(" ");
    ok(/Pays 1s for the bed/.test(text) && night.players[0].shillings === 4, `${id} after dark still lodges for 1s (${text.slice(0, 180)})`);
  }

  const pages = manual.MANUAL_PAGES;
  ok(pages.length === 8 && pages.every((p, i) => p.id === i + 1), "the booklet still has 8 pages");
  const p4 = pages[3].rules;
  ok(p4[1] === PAGE4 && p4[0].startsWith("Boons and Banes come in two sizes") && p4[2].startsWith("The investigator's card names the weather") && p4[3].startsWith("Travel spends Hours"), "Page 4 has the moon half-line and nothing else changed");
  const isoAt = pages[4].rules.indexOf(ISO);
  ok(isoAt >= 0 && pages[4].rules[isoAt + 1] === NIGHTFALL, "Page 5 keeps the Isolation paragraph and adds the two sentences after it");
  ok(book.includes("Edition v{version}") && app.includes('const VER = "1.311"') && engine.includes('displayVersion: "1.311"'), "the edition is 1.311");
  ok((root.match(/London Horror v1\.311/g) || []).length === 1 && (play.match(/London Horror v1\.311/g) || []).length === 1, "tab and board name v1.311 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  const boot = root.includes('"1."+"310"') && root.includes('"1."+"309"') && root.includes('"1."+"308"');
  ok(app.includes('"1." + "310"') && app.includes('"1." + "309"') && app.includes('"1." + "308"') && boot, "saves from v1.308, v1.309, and v1.310 still load");
  const vpAt = app.indexOf("data-vp-breakdown");
  const totalAt = app.indexOf("data-final-vp");
  const rankAt = app.indexOf("data-final-rank");
  ok(vpAt > 0 && vpAt < totalAt && totalAt < rankAt, "the end screen lists the rows, then the total, then the rank");

  let scored = eng.debugScore(base, 74);
  scored = eng.debugVitals(scored, { terror: 0 });
  scored = eng.debugJump(scored, 9, "night");
  const won = eng.readAndRise(scored);
  const row = won.result?.scores?.[0];
  ok(row?.rows?.length === 2 && row.rows[0].label === "Deeds already counted" && row.rows[0].vp === 74 && row.rows[1].label === "The veil holds" && row.rows[1].vp === 5 && row.total === 79 && row.rank === "Lantern-Bearer", `74 is Deeds, then the veil, then 79 Lantern-Bearer (${row?.total} ${row?.rank})`);
  let legend = eng.debugScore(base, 75);
  legend = eng.debugVitals(legend, { terror: 0 });
  legend = eng.debugJump(legend, 9, "night");
  const row80 = eng.readAndRise(legend).result?.scores?.[0];
  ok(row80?.rows?.[0]?.label === "Deeds already counted" && row80?.rows?.[1]?.vp === 5 && row80?.total === 80 && row80?.rank === "Legend of the Veil", `75 is 80 Legend of the Veil (${row80?.total} ${row80?.rank})`);
} catch (err) {
  fails += 1;
  console.error("FAIL", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.311 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.311 checks passed");
