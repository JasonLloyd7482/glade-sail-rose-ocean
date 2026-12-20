import { readFileSync, statSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails += 1; console.error("FAIL", msg); } else console.log("PASS", msg); };

const [appSrc, rootSrc, bookSrc, playSrc, debugSrc, cssSrc, engineSrc] = [
  "src/components/lh/GameApp.tsx", "src/routes/__root.tsx", "src/components/lh/Instructions.tsx",
  "src/components/lh/Play.tsx", "src/components/lh/SeatDebug.tsx", "src/styles.css", "src/game/engine.ts",
].map((p) => readFileSync(p, "utf8"));

// 1. All 17 Batch 2 portrait JPGs exist (> 10 KB)
for (const file of [
  "officer.jpg", "agent.jpg", "keeper.jpg",
  "officer-2.jpg", "officer-3.jpg", "medium-2.jpg", "medium-3.jpg",
  "antiquarian-2.jpg", "antiquarian-3.jpg", "apothecary-2.jpg", "apothecary-3.jpg",
  "agent-2.jpg", "agent-3.jpg", "keeper-2.jpg", "keeper-3.jpg", "smuggler-2.jpg", "smuggler-3.jpg",
]) {
  let size = 0;
  try { size = statSync(`public/portraits/${file}`).size; } catch {}
  ok(size > 10 * 1024, `public/portraits/${file} exists (> 10 KB)`);
}

// 2. Callings 8–14: 3 portraits, isCabinet, 8+8 traits, 0 focusLocked, Signature Art
const batch2 = ["officer", "medium", "antiquarian", "apothecary", "agent", "keeper", "smuggler"];
for (const id of batch2) {
  const variants = people.PORTRAIT_VARIANTS[id] ?? [];
  ok(variants.length === 3 && variants.every((v) => v.src && v.alt), `${id} has 3 valid portrait variants`);
  ok(people.isCabinet(id) === true, `${id} is a full Cabinet calling`);
  const boons = people.TRAITS.filter((t) => t.calling === id && t.kind === "boon");
  const banes = people.TRAITS.filter((t) => t.calling === id && t.kind === "bane");
  ok(boons.length === 8 && banes.length === 8, `${id} has 8 boons + 8 banes (${boons.length}/${banes.length})`);
  ok(boons.filter((b) => people.focusLocked(id, b)).length === 0, `${id} has 0 focusLocked boons`);
  ok(people.callingArtFor(id)?.callingId === id, `${id} has a Signature Calling Art`);
}

// 3. All 7 Batch 2 Calling Arts fire, mark spent, and reset cleanly
for (const id of batch2) {
  let g = eng.draftProf(eng.newGame(1, "H1", "G1", 1405), id);
  const boons = people.TRAITS.filter((t) => t.calling === id && t.kind === "boon" && (t.band ?? 1) === 1);
  const banes = people.TRAITS.filter((t) => t.calling === id && t.kind === "bane" && (t.band ?? 1) === 1);
  g.draft.traits = [boons[0].id, (banes.find((b) => !people.focusClash(boons[0], b)) ?? banes[0]).id];
  g.draft.pastId = people.BACKSTORIES[0].id;
  g.draft.name = people.PROF_BY_ID[id].sample;
  g = eng.finishDraft(g);
  g.phase = "day"; g.modal = null;
  const p = g.players[0];
  p.shillings = Math.max(p.shillings, 5); p.reagents = Math.max(p.reagents, 2); p.sanity = Math.max(p.sanity, 4);
  ok(eng.callingArtState(g, p)?.ready === true, `${id} Calling Art ready`);
  const gAfter = eng.useCallingArt(g);
  ok(eng.callingArtState(gAfter, gAfter.players[0])?.spent === true, `${id} Calling Art spends`);
  const gReset = eng.debugResetCallingArt(gAfter);
  ok(eng.callingArtState(gReset, gReset.players[0])?.spent === false, `${id} Calling Art resets`);
}

// 4. Mourning Inheritance Telegram: successorCandidates, inheritanceSummary, debugTriggerInheritance
{
  let g = eng.draftProf(eng.newGame(1, "H1", "G1", 40501), "officer");
  g.draft.traits = ["of-ground", "of-shock"]; g.draft.pastId = people.BACKSTORIES[0].id; g.draft.name = "Captain Rupert Ashdown";
  g = eng.finishDraft(g); g.phase = "day"; g.modal = null;
  g.players[0].shillings = 7; g.players[0].banked = 3; g.players[0].evidence = { T: 3, F: 2, A: 1, C: 0 };
  const l = eng.inheritanceSummary(g.players[0]);
  ok(l.evidence.T === 2 && l.evidence.F === 1 && l.evidence.A === 1 && l.evidence.C === 0, "inheritanceSummary rounds half evidence up");
  const gDead = eng.debugTriggerInheritance(g);
  ok(gDead.modal?.kind === "heir" && gDead.modal.options.length === 2 && gDead.modal.options[0] !== gDead.modal.options[1] && !gDead.modal.options.includes("officer"), "successorCandidates returns 2 distinct non-fallen Callings");
}

// 5. Bloc Tension: setup roll, Chronicle wire, Standing ripple without Infamy
{
  let g = eng.newGame(1, "H1", "G1", 40502);
  ok(g.blocTension?.active === true && eng.blocTensionPaperLine(g)?.includes("BLOC TENSION"), "Bloc Tension active + Chronicle wire");
  g = eng.draftProf(g, "agent"); g.draft.traits = ["ag-plaster", "ag-debt"]; g.draft.pastId = people.BACKSTORIES[0].id; g.draft.name = "Mr. Jonah Pike";
  g = eng.finishDraft(g);
  const { a, b } = g.blocTension;
  g.standing[b] = { [g.players[0].id]: 2 }; g.infamy[b] = { [g.players[0].id]: 0 };
  g = eng.debugStanding(g, a, 1);
  ok((g.standing[b]?.[g.players[0].id] ?? 0) === 1 && (g.infamy[b]?.[g.players[0].id] ?? 0) === 0, "Bloc Tension ripples -1 Standing without Infamy");
}

// 6. All 6 Seasons (including cholera & comet)
for (const s of ["cordon", "banks", "frost", "gas", "cholera", "comet"]) {
  const c = eng.seasonCard(s);
  ok(!!c?.stamp && !!c?.dawn, `seasonCard("${s}") valid`);
}

// 7. Fight Tells & Pre-Roll Stances (press / hold / give-ground)
for (const m of world.MANIFESTS) ok(eng.fightTellFor(m.id, 1).length > 20, `fightTellFor("${m.id}") valid`);
{
  let g = eng.draftProf(eng.newGame(1, "H1", "G1", 40503), "officer");
  g.draft.traits = ["of-ground", "of-shock"]; g.draft.pastId = people.BACKSTORIES[0].id; g.draft.name = "Captain Rupert Ashdown";
  g = eng.finishDraft(g); g.phase = "day"; g.modal = null;
  g = eng.openConfront(eng.debugSpawnHorror(g, g.players[0].site, "wraith"));
  const app = g.modal?.approaches?.find((a) => a.test && a.id !== "evade");
  ok(!!app, "Confrontation has testable combat approach");
  if (app) {
    const h = eng.rollAnatomy(g, app.id, false, "hold").score;
    ok(eng.rollAnatomy(g, app.id, false, "press").score === h + 1 && eng.rollAnatomy(g, app.id, false, "give-ground").score === h - 1, "Press (+1) & Give Ground (-1) live odds");
  }
}

// 8. Booklet (16 pages, Edition v1.405), version stamps, UI hooks & save compatibility
ok(rootSrc.includes('const APP_NAME = "London Horror v1.405"') && rootSrc.includes('"404"'), "__root.tsx 1.405 + 1.404 boot");
ok(appSrc.includes('const VER = "1.405"') && appSrc.includes('"404"'), "GameApp.tsx 1.405 + 1.404 loadableVersion");
ok(engineSrc.includes('displayVersion: "1.405"'), "engine.ts displayVersion 1.405");
ok((bookSrc.match(/title:\s*"/g) ?? []).length === 16, "Instructions.tsx has 16 pages");
ok(playSrc.includes("data-inheritance-telegram") && playSrc.includes("data-fight-stance") && playSrc.includes("data-pending-encounter"), "Play.tsx v1.405 hooks present");
ok(appSrc.includes("data-calling-hook") && appSrc.includes('loading="lazy"'), "GameApp.tsx hooks + lazy portraits");
ok(cssSrc.includes("lh-brass-pulse") && cssSrc.includes("#dfd3be"), "styles.css brass pulse + parchment cabinet");
ok(debugSrc.includes("debugTriggerInheritance") && debugSrc.includes("cholera") && debugSrc.includes("comet"), "SeatDebug.tsx v1.405 controls");

await server.close();
if (fails > 0) { console.error(`\nFAILED: ${fails} checks.`); process.exit(1); }
console.log("\nALL v1.405 CHECKS PASSED.");
