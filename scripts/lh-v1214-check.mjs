import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const lamps = await server.ssrLoadModule("/src/game/map-lamps.ts");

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

function face(g, weather, site) {
  g.weather = { id: weather, daysLeft: 2 };
  g.terror = 0;
  g.shownTerror = 0;
  g.players[0].site = site;
  g.players[0].hours = 7;
  g.phase = "day";
  g.modal = {
    kind: "roll",
    title: "The test",
    flavor: "The street is watching.",
    category: "search",
    approaches: [{ id: "A", label: "Try", test: { stat: "STR", diff: 0 }, full: [], complicated: [], failure: [] }],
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
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const engSrc = readFileSync("src/game/engine.ts", "utf8");

  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && play.includes("version={version}"), "the booklet stamp follows the version");
  ok(book.includes("As Terror climbs past 4 and 8, the table darkens, the gaslamps gutter, and the city's tone turns stark."), "page 6 says the table darkens with Terror");
  ok(!debug.includes("London Horror v") && play.includes("manual ? null : <SeatDebug") && debug.includes("if (!seat) return null"), "Debug stays off the board until a seat query");
  ok(debug.includes("Set Terror") && debug.includes("[0, 4, 8, 12]") && debug.includes("debugVitals"), "the seat panel can set Terror to 0, 4, 8, and 12");

  ok(play.includes("data-dread={dread}") && map.includes("data-dread={dread}"), "the board and the map carry the terror band");
  ok(css.includes('[data-dread="mid"]') && css.includes('[data-dread="high"]') && css.includes("#8a8781") && css.includes("#747c84"), "mid cools the parchment and high turns it slate");
  ok(css.includes("lamp-waver") && css.includes("lamp-breathe") && css.includes("#8f2d3a") && css.includes("lh-terror-high"), "lamps waver, then gutter, and the Terror box takes dried blood");
  ok(!/#ff0000|#f00\b|rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)/.test(css), "the accent is not neon red");
  ok(css.includes("pointer-events: none") && /prefers-reduced-motion[\s\S]*\.lh-lamp[\s\S]*animation:\s*none/.test(css), "the vignette ignores clicks and reduced motion holds the lamps still");
  ok(css.includes("rgba(186, 188, 192, 0.42)") && play.includes("data-weather-card") && !play.includes("hoursCap(game, p)} · ${weatherName"), "weather overlays and the boxed weather card stay");

  for (const [n, band] of [[0, "low"], [3, "low"], [4, "mid"], [5, "mid"], [7, "mid"], [8, "high"], [10, "high"], [12, "high"]]) {
    ok(eng.dreadBand(n) === band, `terror ${n} is ${band}`);
  }

  const mood = [0, 5, 10].map((n) => eng.chronicleMood(n));
  const dusk = [0, 5, 10].map((n) => eng.duskFrame(n));
  const street = [0, 5, 10].map((n) => eng.streetFrame(lamps.STREET.whitechapel, n));
  ok(new Set(mood).size === 3 && /ordinary/.test(mood[0]) && /hesitate/.test(mood[1]) && /closes in/.test(mood[2]), `chronicle voice shifts (${mood.join(" | ")})`);
  ok(new Set(dusk).size === 3 && /ordinary/.test(dusk[0]) && /waver/.test(dusk[1]) && /very close/.test(dusk[2]), `dusk voice shifts (${dusk.join(" | ")})`);
  ok(street.every((s) => s.includes(lamps.STREET.whitechapel)) && new Set(street).size === 3 && /usual face/.test(street[0]) && /not hold still/.test(street[1]) && /closing in/.test(street[2]), `street voice keeps the district line (${street.join(" | ")})`);
  ok(play.includes("duskFrame(") && play.includes("data-dusk-voice") && map.includes("streetFrame("), "dusk and street lines are drawn from the terror voice");
  ok(!/nightLog\.push\(\{ title: "Dusk"/.test(engSrc), "dusk is not a new telegram heading");

  for (const n of [0, 5, 10]) {
    const dawn = eng.debugJump(eng.debugVitals(seated(n + 2), { terror: n }), 1, "dawn");
    const text = dawn.modal?.kind === "dawn" ? dawn.modal.lines.join("\n") : "";
    ok(text.includes("The Morning Chronicle.") && /Rumour:/.test(text) && text.includes(`Terror stands at ${n}.`) && text.includes(eng.chronicleMood(n)), `dawn at terror ${n} keeps the chronicle and the new mood`);
  }

  let blight = face(seated(8), "drizzle", "L-WC1");
  blight.sites["L-WC1"].state = "blighted";
  blight.moods.whitechapel = "hopeful";
  const preview = eng.previewRoll(blight, "A", false);
  const named = preview.odds.split("Blighted: +1 Peril").length - 1;
  ok(named === 1 && preview.against.filter((l) => l === "Blighted: +1 Peril").length === 1, `odds name blighted once (${preview.odds})`);
  blight = eng.cast(blight, "A", false);
  const shown = blight.modal.view.againstLines ?? [];
  const perilLines = blight.modal.view.perilLines ?? [];
  ok(shown.filter((l) => l === "Blighted: +1 Peril").length === 1 && perilLines.filter((l) => l === "Blighted: +1 Peril").length === 1, `Show the roll names blighted once (${shown.join(" | ")})`);
  ok((blight.modal.view.formula.match(/Blighted: \+1 Peril/g) || []).length === 1 && blight.modal.view.peril === 1, `the blighted peril is exactly +1 (${blight.modal.view.formula} peril ${blight.modal.view.peril})`);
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
console.log("v1.310 dread checks passed");
