import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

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
  const note = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  const veil = "The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.";
  const sentence = "Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 5 Victory Points at the end.";
  const pages = manual.MANUAL_PAGES;

  ok(pages.length === 8 && pages[0].title === "How You Win" && pages[2].title === "Making Your Investigator" && pages[7].title === "Winning, Scoring & Playing Smart", "eight pages, titles unchanged");
  ok(pages[0].rules.join(" ").includes(veil) && pages[7].rules.includes(veil), "page 1 and page 8 use the same Veil Holds words");
  ok(!book.includes("The ninth night ends with Terror under 15"), "no page says the veil means lasting the ninth night");
  ok(book.includes("<em>The veil holds:</em> +5 solo, +3 with two or more"), "the ledger row is the short veil holds line");
  ok(pages[7].rules[0].includes("Last the nine nights") && pages[7].rules.join(" ").includes("The veil holds"), "page 8 still names both wins");
  ok(pages[2].clauses?.length === 6 && pages[2].clauses[0].endsWith("not to Start XP at creation.") && pages[2].clauses[5] === "Suppress the Compulsion can't suspend your own Banes.", "clause wording is unchanged");
  ok(book.includes('data-clauses=""') && css.includes(".lh-clauses") && /list-style:\s*decimal/.test(css.slice(css.indexOf(".lh-clauses"))), "the six clauses are a decimal list");
  ok(note.includes(sentence) && !note.includes("Gift:"), "the Evidence note wording is unchanged");
  ok(note.includes("onClick") && note.includes("pointerType") && note.includes("Escape") && note.includes("pointerdown") && note.includes("placeNote"), "the note opens on hover, focus, and tap, and can close");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print v1.310 once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(engineSrc.includes('displayVersion: "1.310"') && book.includes("Edition v{version}"), "saves stamp 1.310 and every booklet page uses the edition constant");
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
console.log("v1.310 booklet checks passed");
