import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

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
  return g;
}

function dayBoard(seed = 3) {
  const g = eng.dismissDawn(seated(seed));
  g.phase = "day";
  g.modal = null;
  g.players[0].hours = 7;
  g.players[0].shillings = 20;
  g.players[0].items = [];
  return g;
}

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const RULES = {
  fog: "−1 to PER scores",
  rain: "London Walks +1 Hour (Cab ignores)",
  clear: "If you are Isolated, +1 Peril on every roll, all day.",
  storm: "After Extended action, d6: on 1, +1 Terror (1 in 6)",
  smog: "After Extended action outside Institution/Society/Sacred Site, −1 Health",
  drizzle: "Sleeping Exposed costs +1 Sanity",
};

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const engSrc = readFileSync("src/game/engine.ts", "utf8");
  ok(seated().displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}"), "the booklet stamp follows the version");
  ok(play.includes("data-weather") && play.includes("data-weather-rule") && play.includes("weatherRule"), "the HUD prints the weather rule");
  ok(map.includes("data-weather-layer") && map.includes("lh-weather") && css.includes(".lh-weather") && css.includes("pointer-events: none"), "the map layer does not take clicks");
  ok(/prefers-reduced-motion[\s\S]*\.lh-weather[\s\S]*animation:\s*none/.test(css), "reduced motion keeps the weather still");
  for (const [id, rule] of Object.entries(RULES)) {
    ok(world.WEATHER.some((w) => w.id === id && w.text === rule), `${id} keeps its one rule`);
    ok(debug.includes(`"${id}"`), `debug can set ${id}`);
  }
  ok(debug.includes("debugWeather") && debug.includes("Set Weather"), "the seat panel has Set Weather");
  ok(book.includes("names the weather") && book.includes("named before you roll or act"), "the booklet teaches weather and modifiers");
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  ok(engineSrc.includes("+1 HR RAIN") && engineSrc.includes('weatherId === "rain"') && play.includes("travelLabel"), "Walk, not Cab, names the rain hour");
  ok(map.includes("travelLabel"), "the map walk button names the rain hour");

  let rain = dayBoard(2);
  rain.players[0].site = "L-WC1";
  rain.weather = { id: "rain", daysLeft: 2 };
  const wet = eng.plans(rain, false).flatMap((pl) => pl.legs).filter((l) => l.type === "walk");
  const cab = eng.plans(rain, true).flatMap((pl) => pl.legs).filter((l) => l.type === "walk");
  ok(wet.length > 0 && wet.every((l) => l.hours >= 3), `rain walk is an hour longer (${wet.map((l) => l.hours).join(",") || "none"})`);
  ok(cab.length > 0 && cab.every((l) => l.hours === 1), `a cab ignores the rain (${cab.map((l) => l.hours).join(",") || "none"})`);

  let fog = dayBoard(6);
  fog.weather = { id: "fog", daysLeft: 2 };
  fog.modal = {
    kind: "roll",
    title: "Peer",
    flavor: "Fog.",
    approaches: [{ id: "A", label: "Peer", test: { stat: "PER", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "site" },
  };
  const preview = eng.previewRoll(fog, "A", false);
  ok(preview.odds.includes("Fog: −1 PER") && preview.against.some((l) => l.includes("Fog: −1 PER")), `odds name the fog (${preview.odds})`);
  fog = eng.cast(fog, "A", false);
  ok(/Fog: −1 PER/.test(fog.modal.view.formula) && (fog.modal.view.againstLines ?? []).some((l) => l.includes("Fog: −1 PER")), `Show the roll names the fog (${fog.modal.view.formula})`);

  let storm = dayBoard(4);
  storm.weather = { id: "storm", daysLeft: 2 };
  storm.players[0].sanity = Math.max(1, storm.players[0].maxSanity - 2);
  const stormBtn = eng.actions(storm).find((a) => a.id === "rest");
  ok(stormBtn?.enabled && /Storm: 1 in 6 Terror \+1/.test(stormBtn.detail), `rest warns about the storm (${stormBtn?.detail})`);
  let struck = null;
  let quiet = null;
  for (let seed = 1; seed < 80 && (!struck || !quiet); seed++) {
    storm.seed = seed;
    const after = eng.rest(storm, "sanity");
    const text = after.log.map((l) => l.text).join(" | ");
    if (/Storm: d6 → 1\b/.test(text)) struck = after;
    else if (/Storm: d6 →/.test(text)) quiet = after;
  }
  ok(!!quiet && quiet.terror === storm.terror, `a storm die above 1 does not raise Terror (${quiet?.terror})`);
  ok(!!struck && struck.terror === storm.terror + 1 && struck.log.some((l) => /Lightning Storm/.test(l.text)), `a storm 1 raises Terror (${struck?.terror}, ${storm.terror})`);

  let smog = dayBoard(8);
  smog.weather = { id: "smog", daysLeft: 2 };
  smog.players[0].site = "L-WC1";
  smog.players[0].health = 6;
  smog.players[0].companion = null;
  const rook = eng.actions(smog).find((a) => a.id === "rest");
  ok(/Smog: −1 Health outside shelter/.test(rook?.detail ?? ""), `the rookery warns about smog (${rook?.detail})`);
  const smoked = eng.rest(smog, "sanity");
  ok(smoked.players[0].health === 5 && smoked.log.some((l) => /Smog: −1 Health/.test(l.text)), `smog takes 1 Health outside shelter (${smoked.players[0].health})`);
  smog.players[0].site = "L-TC4";
  const museumBtn = eng.actions(smog).find((a) => a.id === "rest");
  ok(!/Smog:/.test(museumBtn?.detail ?? ""), `the museum does not warn about smog (${museumBtn?.detail})`);
  const sheltered = eng.rest(smog, "sanity");
  ok(sheltered.players[0].health === 6, `an institution ignores the smog (${sheltered.players[0].health})`);

  function exposed(id) {
    const g = dayBoard(9);
    g.weather = { id, daysLeft: 2 };
    g.players[0].site = "L-TC3";
    g.players[0].health = g.players[0].maxHealth;
    g.players[0].sanity = g.players[0].maxSanity;
    g.phase = "night";
    g.modal = { kind: "night" };
    g.nightBase = g.terror;
    g.nightLog = [];
    g.nightQ = [{ t: "lodging" }];
    g.flags = g.flags.filter((f) => f !== "telegram-ready");
    return eng.advanceNight(g);
  }
  const dryNight = exposed("clear");
  const wetNight = exposed("drizzle");
  const lost = (g) => g.players[0].maxSanity - g.players[0].sanity;
  const wetText = wetNight.nightLog.map((l) => l.text).join(" ");
  ok(lost(wetNight) === lost(dryNight) + 1 && /Light Drizzle/.test(wetText), `drizzle exposed lodging costs one more Sanity (${lost(dryNight)} → ${lost(wetNight)}; ${wetText})`);

  let lingered = "";
  let turned = "";
  for (let seed = 1; seed < 80 && (!lingered || !turned); seed++) {
    let g = dayBoard(seed + 20);
    g.day = 1;
    g.weather = { id: "fog", daysLeft: 1 };
    g.phase = "night";
    g.modal = { kind: "night" };
    g.nightQ = [];
    g.terror = Math.min(g.terror, 8);
    g.flags = g.flags.filter((f) => f !== "telegram-ready" && !f.startsWith("doom:"));
    g.flags.push("telegram-ready");
    g.seed = seed;
    const dawn = eng.readAndRise(g);
    const text = (dawn.modal?.kind === "dawn" ? dawn.modal.lines : []).join(" ");
    if (text.includes("The fog does not lift.")) lingered = text;
    else if (/The weather turns: (?!Thick Fog)/.test(text)) turned = text;
  }
  ok(!!lingered && !lingered.includes("The weather turns: Thick Fog"), `the same fog lingers (${lingered.slice(0, 180)})`);
  ok(/The weather turns: /.test(turned) && !turned.includes("The weather turns: Thick Fog"), `a different draw still turns (${turned.slice(0, 180)})`);
  ok(engSrc.includes("The fog does not lift."), "the linger line lives in the dawn");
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
console.log("v1.310 weather checks passed");
