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

const QUIET = new Set(["The Thames Foreshore", "Royal Observatory, Greenwich", "Cross Bones Graveyard"]);

try {
  const london = world.SITES.filter((s) => String(s.id).startsWith("L-"));
  const populous = london.filter((s) => s.populous);
  const hidden = london.filter((s) => s.hidden);
  ok(london.length === 23, `23 London sites (${london.length})`);
  ok(populous.length === 15, `15 populous London sites (${populous.length})`);
  ok(hidden.length === 5 && hidden.every((s) => !s.populous), "5 hidden sites, none populous");
  ok(QUIET.size === 3 && [...QUIET].every((name) => london.some((s) => s.name === name && !s.populous && !s.hidden)), "the three quiet visible sites are not populous");
  ok(populous.every((s) => !QUIET.has(s.name) && !s.hidden), "no quiet or hidden site is marked populous");

  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const pages = manual.MANUAL_PAGES;
  ok(map.includes("CrowdedWord") && map.includes("lh-subline") && notes.includes("data-crowded") && notes.includes("CROWDED"), "tiles and the panel share the CROWDED mark");
  ok(notes.includes("Crowded: people are about, so you are never Isolated here."), "the Crowded note is the named sentence");
  ok(pages[3].rules[1] === "Tap a district, then a site. The Crowded mark shows on the map tiles and on the card, then the card names the mood, its effect, and the street.", "Page 4 names the mark on tiles and the card");
  ok(pages[3].rules[0].startsWith("Boons and Banes come in two sizes") && pages[3].rules[2].startsWith("The investigator's card names the weather") && pages[3].rules[3].startsWith("Travel spends Hours"), "Page 4 band, weather, and travel lines are unchanged");
  ok(css.includes(".lh-subline") && css.includes("overflow-wrap: anywhere") && css.includes("@media (max-width: 480px)") && css.includes("position: static"), "sublines can wrap, and narrow Debug leaves the map");
  ok(play.includes("parkEncounter"), "the encounter dialog can close");
  ok(engine.includes("Finish the encounter first.") && engine.includes("Return to encounter") && engine.includes("g.pending = m"), "a closed encounter stays pending and blocks travel");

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

  const marksAt = (state) => {
    let next = g;
    for (const s of populous) next = eng.debugSite(next, s.id, state);
    return populous.filter((s) => {
      const st = next.sites[s.id]?.state;
      return !!s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted";
    }).length;
  };
  ok(marksAt("Calm") === 15, "Normal on every populous site shows 15 marks");
  ok(marksAt("Tense") === 15, "Tense on every populous site shows 15 marks");
  const hospital = world.SITES.find((s) => s.name === "The London Hospital");
  let infested = eng.debugSite(g, hospital.id, "Infested");
  const hospitalHidden = !(hospital.populous && !["abandoned", "infested", "corrupted"].includes(infested.sites[hospital.id].state));
  ok(hospitalHidden, "Infested hides the Hospital mark");
  let restored = eng.debugSite(infested, hospital.id, "Normal");
  ok(restored.sites[hospital.id].state === "normal" && hospital.populous, "Set site back to Normal returns the mark");

  const beforeHours = g.players[0].hours;
  let drawn = eng.doAction(g, "investigate");
  if (drawn.modal?.kind === "fork") drawn = eng.fork(drawn, "case");
  ok(drawn.modal?.kind === "roll" && drawn.modal.ctx?.type === "encounter", `investigate opens an encounter (${drawn.modal?.kind} ${drawn.modal?.title ?? ""})`);
  const cardId = drawn.modal?.cardId;
  const title = drawn.modal?.title;
  const hoursAfterDraw = drawn.players[0].hours;
  const parked = eng.parkEncounter(drawn);
  ok(!parked.modal && parked.pending?.cardId === cardId && parked.pending?.title === title, "Close keeps the same card pending");
  ok(parked.players[0].hours === hoursAfterDraw && hoursAfterDraw === beforeHours - 2, "Close does not give the hours back");
  const blocked = eng.doAction(parked, "travel");
  ok(blocked.notice === "Finish the encounter first." && blocked.players[0].site === parked.players[0].site && !blocked.modal, "Travel is blocked with the named sentence");
  const blockedMap = eng.confirmTravel(parked, "L-SB3", false, false, false);
  ok(blockedMap.notice === "Finish the encounter first." && blockedMap.players[0].site === parked.players[0].site, "the map Travel is blocked the same way");
  const act = eng.actions(parked);
  ok(act.some((a) => a.id === "return" && a.label === "Return to encounter" && a.enabled) && ["travel", "investigate", "rest", "pass"].every((id) => {
    const row = act.find((a) => a.id === id);
    return !row || (!row.enabled && row.detail === "Finish the encounter first.");
  }), "Return is offered, and Travel, Investigate, Rest, and Pass are unavailable");
  const back = eng.resumeEncounter(parked);
  ok(back.modal?.cardId === cardId && back.modal?.title === title && !back.pending, "Return to encounter reopens the same card");
  const rolled = eng.cast(back, back.modal.approaches[0].id, false);
  const face = rolled.modal?.view?.die;
  const seed = rolled.seed;
  const parkedRoll = eng.parkEncounter(rolled);
  const again = eng.resumeEncounter(parkedRoll);
  ok(again.modal?.view?.die === face && again.seed === seed && again.modal?.view?.settled !== true, "reopening shows the same die and does not roll again");
  const saved = JSON.parse(JSON.stringify(parkedRoll));
  ok(saved.pending?.cardId === cardId && saved.pending?.view?.die === face && !saved.modal, "a pending card survives a reload");

  let scored = eng.debugScore(g, 74);
  scored = eng.debugVitals(scored, { terror: 0 });
  scored = eng.debugJump(scored, 9, "night");
  const won = eng.readAndRise(scored);
  const row = won.result?.scores?.[0];
  ok(won.result && !won.result.defeat && row?.rows?.[0]?.label === "Deeds already counted" && row.rows[0].vp === 74, "the setter is Deeds already counted");
  ok(row?.rows?.some((r) => r.label === "The veil holds" && r.vp === 5), "the veil line is separate and +5 solo");
  ok(row?.total === 79 && row?.rank === "Lantern-Bearer", `74 deeds + veil is 79 Lantern-Bearer (${row?.total} ${row?.rank})`);
  let legend = eng.debugScore(g, 75);
  legend = eng.debugVitals(legend, { terror: 0 });
  legend = eng.debugJump(legend, 9, "night");
  const won80 = eng.readAndRise(legend);
  const row80 = won80.result?.scores?.[0];
  ok(row80?.total === 80 && row80?.rank === "Legend of the Veil" && row80?.rows?.some((r) => r.label === "The veil holds" && r.vp === 5), `75 deeds + veil is 80 Legend (${row80?.total} ${row80?.rank})`);
  ok(engine.includes("g.playerCount === 1 ? 5 : 3"), "the +5 / +3 pay is unchanged");

  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  ok(app.includes('const VER = "1.310"') && engine.includes('displayVersion: "1.310"'), "the edition is 1.310");
  ok((root.match(/London Horror v1\.310/g) || []).length === 1 && (play.match(/London Horror v1\.310/g) || []).length === 1, "tab and board name v1.310 once");
  ok(app.includes('"1." + "309"') && app.includes('"1." + "308"'), "the previous two editions still load");
} catch (err) {
  fails += 1;
  console.error("FAIL", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.310 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.310 checks passed");
