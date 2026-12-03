import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");
const world = await server.ssrLoadModule("/src/game/world.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

try {
  const pages = manual.MANUAL_PAGES;
  const p4 = pages[3];
  const p5 = pages[4];
  const p8 = pages[7];
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const veil = "The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.";
  const travel =
    "Travel spends Hours, and sometimes a fare. You stop only where you end up. You can't act at sites you pass through. Walking to a neighbouring district costs 2 Hours. Moving to another site in the same district costs 1 Hour. A River crossing costs 1 Hour and 1 shilling. A hansom cab makes a Walk 1 Hour and 1 shilling, and ignores the extra Hour that rain, fog, or a Delicate Constitution would add. The travel button names the Hours before you go. Each site's card names one Site Action, the work you can do there.";
  const band = "Boons and Banes come in two sizes (you chose these at creation). Band I is small. Band II is strong. If you take a Band II Boon, you must also take a Band II Bane.";
  const ritual = "Ward costs 1 Reagent. Cleanse costs 2. Great Cleansing costs 3, plus 1 Arcane. A Reagent is bought at Market. Arcane is the rarer stock.";
  const lamps = [
    "Warm gold. Calm has no extra peril. Sanctified cancels 1 Omen or Breach Terror.",
    "Guttering amber. Tense. Hostile encounters here are one harder.",
    "Grey-blue. Blighted. Tests are one harder.",
    "Sick red. Infested. Tests are one harder, and a manifestation keeps the place.",
    "Out. Corrupted costs 1 Sanity at night. Travel and the Site Action sit on the card below.",
  ];

  ok(pages.length === 8 && p4.title === "The London Map, Mood Lamps & Rituals" && p5.title === "Reading a Roll & Odds", "pages 4 and 5 keep their titles");
  ok(p4.note === "She taps the map. The lamp on the corner is already guttering.", "Ada's map line");
  ok(p4.rules[0] === band && p4.rules[3] === travel && p4.rules.at(-1) === ritual, "page 4 opens with the Band gloss, then the Travel paragraph, and keeps the ritual line");
  ok(p4.rules[1].startsWith("Tap a district") && p4.rules[2].includes("The map wears that weather as a light."), "page 4 keeps the district and weather lines");
  ok(book.includes('className="lh-mini-kicker">LONDON'), "the map example is headed LONDON");
  ok(p4.rows.map((r) => r.label).join("|") === "British Museum|London Stone|Music Hall|Limehouse|Bank", "the five London sites stay on the diagram");
  ok(lamps.every((line, i) => p4.bubbles[i].text === line), "the five lamp captions are word for word");
  ok(!p4.rules.join(" ").includes("Whitechapel") && !p4.note.includes("Whitechapel"), "page 4 does not name a Whitechapel example");
  ok(p5.note.startsWith("Ada's first test is Forensics"), "Ada's roll line names Forensics");
  ok(p5.rules[0] === "Clean success 8 in 12, costly 2 in 12, fail 2 in 12", "live odds line");
  ok(p5.rules[1] === "(These are the odds for Ada's Score 9 test below.)", "odds belong to the Score 9 test");
  ok(p5.rules[2].startsWith("Clean success is a Full Success"), "costly means Complicated");
  ok(p5.rules[3].includes("Score is your Primary") && p5.rules[3].includes("A Primary is a stat") && p5.rules[3].indexOf("Score is") < p5.rules.findIndex((r) => r.startsWith("INT 7")), "Score, Target, Primary, and Skill come before the worked example");
  ok(p5.rules.filter((r) => r.includes("INT stands for Intelligence")).length === 1, "INT is spelled out once");
  ok(p5.rules.includes("INT 7 + Forensics +1 + Police Surgeon's Friend +1 = Score 9 vs Target 3 (die 3): Full Success"), "Score 9 line");
  ok(p5.rules.includes("Score 7 vs Target 5 (die 4 + Peril 1): Full Success"), "Score 7 line");
  ok(p5.rules.some((r) => r.startsWith("You want the die low:")) && !book.includes("miss by 1"), "the low-die rule is the live wording, not miss by 1");
  ok(p5.rules.some((r) => r.includes("isn't marked **Crowded**") && r.includes("Nothing is against you")) && !book.includes("Populous icon"), "Isolation is explained with the Crowded mark");
  ok(world.WEATHER.filter((w) => w.id === "clear").every((w) => w.text === "If you are Isolated, +1 Peril on every roll, all day."), "Clear & Cold card");
  ok(p8.rules[0].startsWith("Last the nine nights") && p8.rules.filter((r) => r === veil).length === 1, "page 8 body states The Veil Holds once, beside the Ninth Night");
  ok(!book.includes("The ninth night ends with Terror") && book.includes("<em>The veil holds:</em> +5 solo, +3 with two or more"), "the ledger row is the short veil holds line");
  ok(pages[2].clauses?.length === 6 && pages[2].clauses[5] === "Suppress the Compulsion can't suspend your own Banes.", "page 3 clauses stay frozen");
  ok(/@media \(min-width: 901px\)[\s\S]*\.lh-manual \{[\s\S]*font-size: 1\.25rem;[\s\S]*\.lh-manual-book \{[\s\S]*width: 50vw;/.test(css), "desktop column is half the window and one type size larger");
  ok(css.includes("width: min(42rem, 100%);") && !css.includes(".lh-manual {\n    font-size: 1.25rem;\n  }\n\n.lh-manual-book {\n  width: min(42rem"), "phone column and type stay on the old rule");
  ok(app.includes('const VER = "1.310"') && (root.match(/London Horror v1\.309/g) || []).length === 1 && (play.match(/London Horror v1\.309/g) || []).length === 1, "tab, title, and the board name v1.310 once");
  ok(engine.includes('displayVersion: "1.310"') && book.includes("Edition v{version}"), "saves and every booklet page stamp 1.310");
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
