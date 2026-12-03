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

  const day = rule(css, "\n.lh-sheet {");
  const dusk = rule(css, ".lh-table.is-dusk .lh-sheet {");
  const dayStops = day.match(/#[0-9a-fA-F]{6}/g) || [];
  const duskStops = dusk.match(/#[0-9a-fA-F]{6}/g) || [];
  const cream = ["#f4e7d0", "#e7d7bc", "#d7c09a"];
  ok(dayStops.length >= 3 && duskStops.length >= 2, `sheet names its own stops (${dayStops.join(" ")} | ${duskStops.join(" ")})`);
  const brightestDay = Math.max(...dayStops.map(lum));
  const darkestCream = Math.min(...cream.map(lum));
  ok(brightestDay < darkestCream, `day parchment is darker than v1.206 cream (${brightestDay.toFixed(3)} < ${darkestCream.toFixed(3)})`);
  ok(Math.max(...duskStops.map(lum)) < Math.min(...dayStops.map(lum)), "dusk parchment is darker than the day sheet");
  ok(!day.includes("var(--color-parchment)") && !day.includes("#f4e7d0") && !dusk.includes("var(--color-parchment)"), "the map sheet no longer uses the bright cream token");
  for (const hex of dayStops) ok(contrast("#16130f", hex) >= 4.5, `ink on ${hex} stays legible (${contrast("#16130f", hex).toFixed(2)})`);
  for (const hex of duskStops) ok(contrast("#f4e6cc", hex) >= 4.5, `dusk labels on ${hex} stay legible (${contrast("#f4e6cc", hex).toFixed(2)})`);
  ok(css.includes(".lh-table.is-dusk .lh-district-name") && css.includes("#f4e6cc"), "dusk district names switch to a light ink");
  ok(!/\.lh-sheet::|\.lh-district::/.test(css), "grain and age are painted in the background, not a covering layer");
  ok(/pointer-events:\s*none/.test(rule(css, ".lh-thames {")) && /pointer-events:\s*none/.test(rule(css, ".lh-compass {")), "the river and compass cannot take a click");
  ok(css.includes("--color-lamp-gold: #e2b56a") && css.includes("--color-lamp-cold: #8ea4b8") && css.includes("--color-lamp-sick: #c45a4a"), "the five lamp colours are unchanged");
  ok(css.includes('.lh-lamp[data-lamp="gold"]') && css.includes('.lh-lamp[data-lamp="gutter"]') && css.includes('.lh-lamp[data-lamp="cold"]') && css.includes('.lh-lamp[data-lamp="sick"]') && css.includes('.lh-lamp[data-lamp="out"]'), "every lamp state still has its own paint");
  ok(map.includes("data-site") && map.includes("data-area") && map.includes("<button"), "districts and sites stay real buttons");

  const g = seated(3);
  g.nightLog = [
    { title: "Tonight's Omen", text: "Tonight's Omen falls on New Orleans — St. Louis No. 1. Cross Bones is now blighted." },
    { title: "Lodging", text: "Mr. Rook waits at the door. He does not knock." },
  ];
  const lines = eng.nightTelegram(g);
  const joined = lines.map((l) => l.text).join(" | ");
  ok(lines.some((l) => l.text.includes("St. Louis No. 1")), `St. Louis No. 1 stays in one line (${joined})`);
  ok(!lines.some((l) => l.text === "No." || l.text.startsWith("Louis No") || l.text.startsWith("1. Cross")), `No. is not a break (${joined})`);
  ok(lines.some((l) => l.text.includes("Mr. Rook waits at the door.")), `Mr. is not a break (${joined})`);
  ok(lines.some((l) => /Cross Bones is now blighted/.test(l.text)), "the following sentence is still its own fact");

  const erase = app.slice(app.indexOf("lh-slot-erase"));
  ok(erase.includes("setEraseAsk(i)") && erase.includes("Erase this slot? The saved investigation will be gone."), "Erase asks before it wipes a slot");
  ok(!/onClick=\{\(\) => eraseSlot\(/.test(erase), "the Erase button does not wipe on the first click");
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
console.log("v1.310 weathered parchment checks passed");
