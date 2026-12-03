import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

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
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");

  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");

  ok(existsSync("public/textures/victorian-damask.jpg") && existsSync("public/textures/worn-oak.jpg"), "both seamless textures are published");
  ok(css.includes('url("/textures/victorian-damask.jpg")') && css.includes('url("/textures/worn-oak.jpg")'), "CSS tiles the damask and the oak");
  ok(app.includes("lh-damask") && book.includes("lh-damask"), "title and the booklet use the damask");
  ok(play.includes("lh-board") && play.includes("data-board-oak"), "the live board sits on the oak");
  const table = rule(css, "\n.lh-table {");
  const manualBg = rule(css, "\n.lh-manual {");
  ok(!table.includes("repeating-linear-gradient") && !manualBg.includes("repeating-linear-gradient"), "the flat pinstripes are gone from the table and the booklet");
  ok(css.includes(".lh-board::before") && css.includes("pointer-events: none"), "the edge vignette cannot take a click");

  const header = play.slice(play.indexOf("The world"), play.indexOf("The world") + 500);
  ok(header.includes("data-manual-open") && header.includes("? Manual"), "the Manual button sits beside The world");
  ok(play.includes("version={version}") && play.includes('closeHint="Back to the board"') && play.includes("lh-manual-overlay"), "in-game Close returns to the same run");
  ok(app.includes("version={VER}") && play.includes("manual ? null : <SeatDebug"), "the booklet uses the version constant, and Debug is unmounted while it is open");
  ok(!/Debug|seat=/.test(book), "the booklet never mentions Debug");

  const pages = manual.MANUAL_PAGES;
  const joined = pages.map((p) => `${p.rules.join(" ")} ${(p.bubbles ?? []).map((b) => b.text).join(" ")}`).join("\n");
  ok(book.includes("Dawn") && book.includes("Spend Hours") && book.includes("Lamps Dim") && book.includes("Telegram") && book.includes("data-day-loop"), "page 1 has the day loop");
  ok(/An Act is 3 Days/.test(joined) && /doom clock/.test(joined) && /live in Help/.test(joined), "page 1 explains an Act, Terror, and Help");
  ok(/Sanity at 0 is the same end as Health at 0/.test(joined) && /two tests using the same stat or skill in a row/.test(joined), "page 2 explains Sanity 0 and Strain");
  ok(/bought at Market/.test(joined) && /Arcane is the rarer stock/.test(joined), "page 3 glosses Reagent and Arcane");
  ok(/Roll low: d12 \+ Peril below your Score = Full Success/.test(joined) && /costly means Complicated/.test(joined), "page 4 teaches roll low, and costly means Complicated");
  ok(/A Primary is a stat/.test(joined) && /A Skill is training/.test(joined) && /She rolls 4 with Peril 1/.test(joined) && !/Beat the Score/.test(book), "page 4 glosses the words and shows a worked roll");
  ok(/An Omen is the night naming one site/.test(joined) && /spreads to a neighboring site/.test(joined), "page 5 glosses Omen and Breach");
  ok(/lowest tally \+2 shillings and \+1 XP/.test(joined), "page 6 glosses Underdog's Grace");
  ok(book.includes("data-vp-ledger") && book.includes("Survivor.") && book.includes("The veil holds:") && book.includes("Shillings.") && book.includes("Deeds."), "page 7 has the VP ledger");
  ok(book.includes('data-frame="hud"') && book.includes('data-frame="map"') && book.includes('data-frame="roll"') && book.includes('data-frame="telegram"') && book.includes('data-frame="chronicle"'), "pages 2–6 use distinct mini frames");
  ok(/font-size:\s*1\.05rem/.test(rule(css, ".lh-bubbles li {")), "the legend type is a step larger");
  ok(book.includes("Edition v{version}"), "the edition stamp still follows the version constant");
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
console.log("v1.310 manual, textures, and board checks passed");
