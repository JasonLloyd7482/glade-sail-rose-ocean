import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

function seated(seed = 11) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1, heartId: "H1", globalId: "G1" });
  g = eng.beginCreation(g);
  const d = g.draft;
  const boonId = d.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon");
  const shadeId = d.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind !== "boon");
  g = eng.patch(g, {
    draft: { ...d, name: "Ada", professionId: people.PROFESSIONS[0].id, backId: d.backOptions[0], traitIds: [boonId, shadeId] },
  });
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  return eng.dismissDawn(g);
}

function face(g, weather, site, category, stat, skill) {
  g.weather = { id: weather, daysLeft: 2 };
  g.players[0].site = site;
  g.players[0].hours = 7;
  g.phase = "day";
  g.modal = {
    kind: "roll",
    title: "The test",
    flavor: "The street is watching.",
    ...(category ? { category } : {}),
    approaches: [{ id: "A", label: "Try", test: { stat, ...(skill ? { skill } : {}), diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  return g;
}

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const engSrc = readFileSync("src/game/engine.ts", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && play.includes("version={version}"), "the booklet stamp follows the version");
  ok(!debug.includes("London Horror v") && play.includes("manual ? null : <SeatDebug"), "Debug stays off the board until a seat query");
  ok(!engSrc.includes("Tense site:") && !engSrc.includes("Fog: +1 Stealth"), "the double tense line and the fog stealth bonus are gone");

  let tense = face(seated(3), "clear", "L-TC3", "hostile", "STR");
  tense.sites["L-TC3"].state = "tense";
  tense.moods.city = "tense";
  const preview = eng.previewRoll(tense, "A", false);
  const oddsCount = preview.odds.split("Tense: +1 Peril").length - 1;
  const againstCount = preview.against.filter((l) => l.includes("Tense")).length;
  ok(oddsCount === 1 && againstCount === 1 && !preview.odds.includes("Tense site"), `odds name tense once (${preview.odds})`);
  tense = eng.cast(tense, "A", false);
  const shown = (tense.modal.view.againstLines ?? []).filter((l) => l.includes("Tense"));
  const perilLines = (tense.modal.view.perilLines ?? []).filter((l) => l.includes("Tense"));
  ok(shown.length === 1 && shown[0] === "Tense: +1 Peril" && perilLines.length === 1 && tense.modal.view.peril >= 1, `Show the roll counts tense once (${shown.join(" | ")} peril ${tense.modal.view.peril})`);
  ok(!tense.modal.view.formula.includes("Tense site") && tense.modal.view.formula.includes("Tense: +1 Peril"), `the formula names tense once (${tense.modal.view.formula})`);

  let onlySite = face(seated(3), "clear", "L-TC3", "hostile", "STR");
  onlySite.sites["L-TC3"].state = "tense";
  onlySite.moods.city = "hopeful";
  onlySite = eng.cast(onlySite, "A", false);
  ok((onlySite.modal.view.perilLines ?? []).filter((l) => l.includes("Tense")).length === 1, "a tense site without a tense mood still counts once");

  let fog = face(seated(6), "fog", "L-TC4", null, "PER", "stealth");
  fog.sites["L-TC4"].state = "normal";
  const fogPreview = eng.previewRoll(fog, "A", false);
  ok(fogPreview.against.some((l) => l === "Fog: −1 PER") && !fogPreview.forYou.some((l) => /Fog/.test(l)) && !/Fog: \+1 Stealth/.test(fogPreview.odds), `fog is only −1 PER (${fogPreview.forYou.join(" | ")} // ${fogPreview.against.join(" | ")})`);
  fog = eng.cast(fog, "A", false);
  ok(!fog.modal.view.scoreLines.some((l) => /Fog/.test(l)) && fog.modal.view.againstLines.some((l) => l === "Fog: −1 PER") && !/Fog: \+1 Stealth/.test(fog.modal.view.formula), `Show the roll keeps fog off For you (${fog.modal.view.scoreLines.join(" | ")})`);

  let clear = face(seated(6), "clear", "L-TC4", null, "PER", "stealth");
  clear.sites["L-TC4"].state = "normal";
  clear = eng.cast(clear, "A", false);
  ok(fog.modal.view.score === clear.modal.view.score - 1, `fog lowers the score by 1 and no stealth bonus (${fog.modal.view.score} vs ${clear.modal.view.score})`);

  ok(play.includes("data-weather-card") && play.includes("border border-copper/40") && !play.includes("hoursCap(game, p)} · ${weatherName"), "the weather card is boxed and the day line does not repeat the name");
  ok(css.includes("rgba(186, 188, 192, 0.42)") && css.includes("rgba(236, 242, 246, 0.58)") && css.includes("rgba(28, 36, 50, 0.46)"), "fog, frost, and storm read a little stronger");
  ok(css.includes("pointer-events: none") && /prefers-reduced-motion[\s\S]*\.lh-weather[\s\S]*animation:\s*none/.test(css), "the stronger layers still ignore clicks and hold still");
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
console.log("v1.310 modifier and weather polish checks passed");
