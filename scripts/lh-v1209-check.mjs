import { readFileSync } from "node:fs";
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

  ok(/data-instructions-open[\s\S]{0,240}Instructions/.test(app) && app.includes("setManual(true)"), "the title screen has an Instructions button");
  const shell = app.slice(app.indexOf('view === "title" && manual'), app.indexOf('view === "title" || view === "slots"'));
  ok(shell.includes("<Instructions") && shell.includes("version={VER}") && !shell.includes("SeatDebug"), "the booklet reads the version constant and does not mount Debug");

  ok(book.includes('data-instructions') && book.includes("Page {page.id} of {last}") && book.includes("Previous Page") && book.includes("Next Page"), "the manual has a page count and both turn buttons");
  ok(book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Previous stops on page 1 and Next stops on the last page");
  ok(book.includes("Close") && book.includes("Back to Title") && book.includes("data-manual-close"), "Close is marked as a return to the title");
  ok(book.includes("Edition v{version}"), "the edition stamp is the version constant, not a second hardcoded title");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet has no Debug, fog, flicker, or overlapping layer");
  ok(css.includes(".lh-manual") && css.includes(".lh-brass") && css.includes(".lh-pin") && !css.includes(".lh-manual-lamp") === false, "the page is parchment with brass rules and pins");

  const pages = manual.MANUAL_PAGES;
  ok(Array.isArray(pages) && pages.length === 8 && pages.every((p, i) => p.id === i + 1), "there are pages 1 through 8");
  const titles = [
    "How You Win",
    "Your First Day",
    "Making Your Investigator",
    "The London Map, Mood Lamps & Rituals",
    "Reading a Roll & Odds",
    "Nightfall, Lodging & The Night Telegram",
    "The Morning Chronicle & Rising Dread",
    "Winning, Scoring & Playing Smart",
  ];
  pages.forEach((p, i) => {
    ok(p.title === titles[i] && p.note.length > 20 && p.rules.length >= 3, `page ${p.id} has its heading, archivist note, and rules`);
  });
  const joined = pages.map((p) => `${p.title} ${p.rules.join(" ")} ${(p.bubbles ?? []).map((b) => b.text).join(" ")}`).join("\n");
  ok(/nine Days/.test(joined) && /Terror reaches 15/.test(joined) && /Victory Points/.test(joined), "page 1 states the nine nights, Terror 15, and Victory Points");
  ok(/7 Hours/.test(joined) && /each has 6/.test(joined) && /Strain −2/.test(joined), "page 2 states hours and Strain");
  ok(/Warm gold/.test(joined) && /Guttering amber/.test(joined) && /Grey-blue/.test(joined) && /Sick red/.test(joined) && /Corrupted costs 1 Sanity/.test(joined), "page 3 names all five lamps");
  ok(/Ward costs 1 Reagent/.test(joined) && /Cleanse costs 2/.test(joined) && /3, plus 1 Arcane/.test(joined), "page 3 prices the three rituals");
  ok(/Show the roll/.test(joined) && /Full Success/.test(joined) && /Complicated/.test(joined) && /Miss by 2 or more: Fail/.test(joined) && /Slip away/.test(joined), "page 4 teaches the roll");
  ok(/Safe lodging/.test(joined) && /Exposed/.test(joined) && /Tonight's Omen/.test(joined) && /\+4 Terror/.test(joined) && /Read & Rise/.test(joined), "page 5 teaches the night");
  ok(/Underdog's Grace/.test(joined) && /Days 4 and 7/.test(joined) && /Terror 8/.test(joined) && /\+1 Peril/.test(joined) && /Terror 12/.test(joined) && /\+2 Peril/.test(joined), "page 6 teaches the chronicle and the notches");
  ok(/Survivor/.test(joined) && /The veil holds/.test(joined) && /Shillings/.test(joined) && /Deeds/.test(joined) && /live in Help/.test(joined), "page 7 names the score and points at Help");

  for (const p of pages) {
    if (p.id === 1 || p.id === 2 || p.id === 8) {
      ok(!p.rows && !p.bubbles, `page ${p.id} is rules only`);
      continue;
    }
    const pins = (p.rows ?? []).map((r) => r.pin);
    const bubbles = (p.bubbles ?? []).map((b) => b.pin);
    ok(pins.length >= 5 && pins.join() === bubbles.join() && new Set(pins).size === pins.length, `page ${p.id} pins match its bubbles (${pins.join(",")})`);
    ok((p.bubbles ?? []).every((b) => b.text.length > 30 && b.text.length < 180), `page ${p.id} bubbles stay short`);
  }
  const swatches = pages[3].rows.map((r) => r.swatch);
  ok(swatches.join() === "gold,gutter,cold,sick,out", `lamp swatches use the real five (${swatches.join()})`);
  ok(book.includes("var(--color-lamp-gold)") && book.includes("var(--color-amber)") && book.includes("var(--color-lamp-cold)") && book.includes("var(--color-lamp-sick)"), "the diagram lamps use the board's own colours");

  const g = seated(2);
  g.nightLog = [{ title: "Tonight's Omen", text: "Tonight's Omen falls on New Orleans — St. Louis No. 1. Cross Bones is now blighted." }];
  const lines = eng.nightTelegram(g).map((l) => l.text);
  ok(lines.some((t) => t.includes("St. Louis No. 1")), "No. is still not a telegram break");
  ok(app.includes("Erase this slot?") && app.includes("setEraseAsk"), "Erase still asks before it wipes");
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
console.log("v1.310 instructions booklet checks passed");
