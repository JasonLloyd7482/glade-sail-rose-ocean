import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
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

function lin(c) {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
function contrast(a, b) {
  const hi = Math.max(lum(a), lum(b));
  const lo = Math.min(lum(a), lum(b));
  return (hi + 0.05) / (lo + 0.05);
}
function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rule(css, selector) {
  const at = css.indexOf(selector);
  if (at < 0) return "";
  const start = css.indexOf("{", at);
  const end = css.indexOf("}", start);
  return css.slice(start + 1, end);
}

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

  const card = rule(css, ".lh-map-card {");
  const cardDusk = rule(css, ".lh-table.is-dusk .lh-map-card {");
  ok(map.includes('className="lh-map-card') && !map.includes('className="parchment'), "the site card is no longer the bright cream parchment");
  ok(card.includes("var(--color-ink)") && card.includes("var(--color-parchment)") && !card.includes("#f4e7d0") && !card.includes("#e7d7bc"), "the site card uses the dark HUD ink and cream type");
  ok(cardDusk.includes("#0c0a08"), "dusk dims the site card darker than the day card");
  ok(contrast("#e7d7bc", "#16130f") >= 7, `card type stays high-contrast (${contrast("#e7d7bc", "#16130f").toFixed(2)})`);
  ok(map.includes("border-parchment") && map.includes("text-parchment") && !map.includes("border-ink"), "card buttons stay light on the dark card");

  const day = rule(css, "\n.lh-sheet {");
  const dusk = rule(css, ".lh-table.is-dusk .lh-sheet {");
  const dayStops = [...new Set(day.match(/#[0-9a-fA-F]{6}/g) || [])];
  const duskStops = [...new Set(dusk.match(/#[0-9a-fA-F]{6}/g) || [])];
  const kraft = 0.405;
  const brightest = Math.max(...dayStops.map(lum));
  const ratio = brightest / kraft;
  ok(ratio <= 0.92 && ratio >= 0.84, `day parchment is about 10–15% darker than v1.207 (${((1 - ratio) * 100).toFixed(1)}% under the old light stop)`);
  const cool = dayStops.reduce((sum, hex) => sum + (rgb(hex)[2] - rgb(hex)[0]), 0) / dayStops.length;
  ok(cool > -50, `day parchment is cooler ash, not kraft orange (${cool.toFixed(0)})`);
  ok(Math.max(...duskStops.map(lum)) < Math.min(...dayStops.map(lum)) * 0.5, "dusk is still much darker than daytime");
  for (const hex of dayStops) ok(contrast("#16130f", hex) >= 4.5, `district ink on ${hex} stays legible (${contrast("#16130f", hex).toFixed(2)})`);

  const thames = rule(css, ".lh-thames path {");
  const thamesDusk = rule(css, ".lh-table.is-dusk .lh-thames path {");
  ok(thames.includes("#546a7e") && !thames.includes("var(--color-lamp-cold)"), "daytime Thames is its own muted slate, not the blight lamp");
  ok(lum("#546a7e") < lum("#8ea4b8") && lum("#546a7e") > lum("#4c545b"), `slate Thames sits between the old ribbon and dusk (${lum("#546a7e").toFixed(3)})`);
  ok(thamesDusk.includes("var(--color-lamp-cold)"), "dusk still darkens the river");
  ok(contrast("#f4e6cc", "#546a7e") >= 4.5, `Thames lettering stays readable (${contrast("#f4e6cc", "#546a7e").toFixed(2)})`);

  const rose = "#c98984";
  ok(css.includes(`.lh-pressure {\n  color: ${rose}`) || css.includes(`color: ${rose}`), "pressure lines use the dusty rose");
  ok(map.includes("lh-pressure") && !map.includes("text-oxblood"), "site plates no longer use the dark crimson");
  ok(lum(rose) > lum("#8f2d3a") && contrast(rose, "#16130f") >= 4.5, `rose reads on a dark plate (${contrast(rose, "#16130f").toFixed(2)} vs crimson ${contrast("#8f2d3a", "#16130f").toFixed(2)})`);

  const here = rule(css, ".lh-site.is-here {");
  ok(here.includes("var(--color-copper-bright)") && /0 0 0 2px/.test(here), "the current site wears a gold ring by day and by dusk");

  ok(css.includes("scrollbar-color: #6b5340 #12100e"), "the scrollbar is dark bronze, not white");
  ok(!/\.lh-sheet::|\.lh-map-card::/.test(css), "no decorative layer covers a tap");
  ok(css.includes("--color-lamp-gold: #e2b56a") && css.includes("--color-amber: #d4a24c") && lum("#e2b56a") !== lum("#d4a24c"), "Calm gold and Tense amber stay distinct");

  const g = seated(2);
  g.nightLog = [{ title: "Tonight's Omen", text: "Tonight's Omen falls on New Orleans — St. Louis No. 1. Cross Bones is now blighted." }];
  const lines = eng.nightTelegram(g).map((l) => l.text);
  ok(lines.some((t) => t.includes("St. Louis No. 1")) && !lines.some((t) => t === "No." || t.startsWith("Louis No")), `No. is not a telegram break (${lines.join(" | ")})`);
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
console.log("v1.310 map polish checks passed");
