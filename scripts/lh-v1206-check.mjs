import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const lamps = await server.ssrLoadModule("/src/game/map-lamps.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

function seated(seed = 7) {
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
  g = eng.dismissDawn(g);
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
  const css = readFileSync("src/styles.css", "utf8");
  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");

  ok(map.includes("data-london-map") && map.includes("data-oak") && map.includes("data-thames"), "the board is a London map on oak, with the Thames");
  ok(map.includes("data-site") && map.includes("data-area") && map.includes("data-you"), "districts and sites are tappable, and the investigator is marked");
  ok(css.includes(".lh-thames") && /pointer-events:\s*none/.test(css.slice(css.indexOf(".lh-thames"))), "the river is drawn and cannot block a tap");

  const kinds = { normal: "gold", sanctified: "gold", tense: "gutter", blighted: "cold", infested: "sick", corrupted: "out" };
  for (const [state, lamp] of Object.entries(kinds)) ok(lamps.lampOf(state) === lamp, `${state} lamp is ${lamp} (${lamps.lampOf(state)})`);
  ok(lamps.moodName("normal") === "Calm" && lamps.moodName("blighted") === "Blighted", "Calm is the name printed for a quiet site");
  ok(lamps.stateEffect("corrupted") === "Corrupted costs 1 Sanity at night.", "corrupted prints its night Sanity cost");
  ok(lamps.stateEffect("sanctified") === "Sanctified cancels 1 Omen or Breach Terror.", "sanctified prints its own effect line");
  ok(!/draw 2|keep 1/i.test(JSON.stringify(lamps.STREET) + Object.keys(lamps).join(" ")), "no fearful draw-2 rule was added");
  for (const area of ["whitechapel", "mayfair", "city", "docks", "southwark"]) {
    ok(typeof lamps.STREET[area] === "string" && lamps.STREET[area].length > 20, `${area} has its own street line`);
  }
  const streets = Object.values(lamps.STREET);
  ok(new Set(streets).size === streets.length, "street lines are not repeated");
  ok(map.includes("data-mood") && map.includes("data-effect") && map.includes("data-street") && map.includes("data-travel") && map.includes("data-site-action"), "a tap shows mood, effect, street, and travel or the site action");
  ok(play.includes("dusk") && map.includes("data-dusk") && css.includes(".lh-table.is-dusk") && css.includes(".is-dusk .lh-lamp"), "dusk dims the table and leaves the lamps lit");

  for (const day of [1, 2, 4]) {
    const g = eng.debugJump(seated(day), day, "dawn");
    const text = g.modal?.kind === "dawn" ? g.modal.lines.join("\n") : "";
    ok(text.includes(`Terror stands at ${g.terror}.`), `day ${day} Morning Chronicle says Terror stands at (${text.includes("Terror stands")})`);
  }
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
console.log("v1.310 map, lamps, and dusk checks passed");
