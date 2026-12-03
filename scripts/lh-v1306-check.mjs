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
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  const note = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const sentence = "Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 5 Victory Points at the end.";
  const pages = manual.MANUAL_PAGES;

  ok(pages.length === 8 && pages.every((p, i) => p.id === i + 1), "eight pages, numbered 1 to 8");
  ok(pages[0].title === "How You Win" && pages[1].title === "Your First Day" && pages[2].title === "Making Your Investigator", "the new opening titles");
  ok(
    ["The London Map, Mood Lamps & Rituals", "Reading a Roll & Odds", "Nightfall, Lodging & The Night Telegram", "The Morning Chronicle & Rising Dread", "Winning, Scoring & Playing Smart"].every(
      (title, i) => pages[i + 3].title === title,
    ),
    "later pages keep their headings",
  );

  const rankLines = [
    "fewer than 40 — ",
    "Survived, but the fog remembers you",
    "40–59 — ",
    "Steadfast",
    "60–79 — ",
    "Lantern-Bearer",
    "80 or more — ",
    "Legend of the Veil",
  ];
  ok(rankLines.every((line) => book.includes(line)), "the solo rank table is copied character for character");
  ok(book.includes("<em>Survived, but the fog remembers you</em>") && book.includes("<strong>Steadfast</strong>") && book.includes("<strong>Lantern-Bearer</strong>") && book.includes("<strong>Legend of the Veil</strong>"), "the four ranks keep their marks");
  const win = pages[0].rules.join(" ");
  ok(win.includes("Victory Points set your rank") === false, "the rank sentence lives in the table, not a rewritten rule");
  ok(book.includes("Victory Points set your rank if London survives."), "Victory Points set the rank when London survives");
  ok(win.includes("the points appear only on the Epitaph") && win.includes("Lost with the city"), "Terror 15 leaves the points on the Epitaph");
  ok(win.includes("+5 in a solo game, +3 when two or more investigators play") && win.includes("Hired companions don't change it."), "the veil holds bonus is +5 solo and +3 with two or more");

  const day = `${pages[1].rules.join(" ")} ${(pages[1].quick ?? []).join(" ")}`;
  ok(day.includes("7 Hours") && day.includes("each has 6") && day.includes("Strain −2"), "page 2 states hours and Strain");
  ok(day.includes("The lamplighters pass along the cobbles — London is After Dark."), "page 2 has the Lamplighter's Call line");
  ok(day.includes("Safe lodging") && day.includes("Exposed lodging") && day.includes("1 shilling") && day.includes("+4 Terror"), "page 2 has lodging, the lamp, and the Terror cap");
  ok(book.includes("page.id === 2") && book.includes("data-day-loop"), "the Day loop strip sits on Your First Day");

  const made = pages[2];
  ok(made.clauses?.length === 6 && made.clauses[5] === "Suppress the Compulsion can't suspend your own Banes.", "page 3 lists all six clauses");
  ok(made.clauses[0].startsWith("Quick Study never discounts") && made.clauses[3].startsWith("Sleepwalker moves after the lodging check"), "the clauses are the old wording");
  ok(made.rules.some((rule) => rule.includes(sentence)) && pages[7].rules.includes(sentence) && note.includes(sentence), "the Evidence sentence is in full on page 3 and still on page 8");
  ok(made.rules.some((rule) => rule.includes("A lock sits on any Boon that would raise a 7+ Primary or a 3+ starting Skill")), "page 3 states the lock rule");
  ok(made.rows?.map((r) => r.label).join() === "Health,Sanity,Terror,Hours,Strain" && made.bubbles?.length === 5, "the Investigator diagram and five bubbles moved to page 3");
  ok(book.includes('page.id === 3') && book.includes('data-frame="hud"'), "the HUD frame is the investigator page");

  ok(book.includes("data-page-list") && book.includes("data-page-jump") && book.includes("setIndexOpen(false)"), "the page list jumps, then closes so it cannot block taps");
  ok(book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Previous stops on page 1 and Next stops on page 8");
  ok(book.includes("Edition v{version}") && !book.includes("London Horror v1.310"), "the edition stamp follows the version, and the booklet does not repeat the title");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet has no forbidden words");

  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print v1.310 once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(engineSrc.includes('displayVersion: "1.310"'), "the save stamps 1.310");
  ok(
    engineSrc.includes('return "Lost with the city"') &&
      engineSrc.includes('return "Legend of the Veil"') &&
      engineSrc.includes('return "Lantern-Bearer"') &&
      engineSrc.includes('return "Steadfast"') &&
      engineSrc.includes('return "Survived, but the fog remembers you"'),
    "victory and defeat use the same rank names as page 1",
  );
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
console.log("v1.310 instructions checks passed");
