import { readFileSync, statSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const veiled = await server.ssrLoadModule("/src/game/veiled.ts");
const omens = await server.ssrLoadModule("/src/game/overseas-omens.ts");
const hints = await server.ssrLoadModule("/src/game/hints.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("PASS", msg);
};

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const debugSrc = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
const css = readFileSync("src/styles.css", "utf8");
const engineSrc = readFileSync("src/game/engine.ts", "utf8");
const peopleSrc = readFileSync("src/game/people.ts", "utf8");

const portraits = [
  "inspector.jpg",
  "urchin.jpg",
  "scholar-2.jpg",
  "scholar-3.jpg",
  "inspector-2.jpg",
  "inspector-3.jpg",
  "surgeon-2.jpg",
  "surgeon-3.jpg",
  "vicar-2.jpg",
  "vicar-3.jpg",
  "occultist-2.jpg",
  "occultist-3.jpg",
  "urchin-2.jpg",
  "urchin-3.jpg",
  "reporter-2.jpg",
  "reporter-3.jpg",
];
for (const file of portraits) {
  const path = `public/portraits/${file}`;
  let size = 0;
  try {
    size = statSync(path).size;
  } catch {
    size = 0;
  }
  ok(size > 10 * 1024, `${file} exists and is > 10 KB`);
}

const batch = ["scholar", "inspector", "surgeon", "vicar", "occultist", "urchin", "reporter"];
for (const id of batch) {
  const variants = people.PORTRAIT_VARIANTS[id] ?? [];
  ok(variants.length === 3, `${id} has 3 portrait variants`);
  ok(variants.every((v) => v.src && v.alt), `${id} variants have src and alt`);
  ok(people.isCabinet(id) === true, `${id} is a cabinet calling`);
  const traits = people.TRAITS.filter((t) => t.calling === id);
  ok(traits.filter((t) => t.kind === "boon").length >= 8, `${id} has >= 8 boons`);
  ok(traits.filter((t) => t.kind === "bane").length >= 8, `${id} has >= 8 banes`);
  const locked = traits.filter((t) => t.kind === "boon" && people.focusLocked(id, t));
  ok(locked.length === 0, `${id} has 0 focusLocked boons`);
  ok(!!people.callingArtFor(id), `${id} has a calling art`);
}

const h4 = cards.IMPERATIVES.find((i) => i.id === "H4");
const g4 = cards.IMPERATIVES.find((i) => i.id === "G4");
ok(!!h4 && h4.name === "The Round Room" && h4.kind === "heart" && h4.stages.length === 4, "H4 The Round Room is a 4-stage heart");
ok(!!h4 && Array.isArray(h4.stages[1]?.parts) && h4.stages[1].parts.length === 2, "H4 stage 2 has 2 parts");
ok(!!g4 && g4.name === "The Acquisition" && g4.kind === "global" && g4.stages.length === 4, "G4 The Acquisition is a 4-stage global");
ok(!!g4 && Array.isArray(g4.stages[1]?.parts) && g4.stages[1].parts.length === 2, "G4 stage 2 has 2 parts");
ok(veiled.ALL_VEILED_TRUTHS.length === 24, "24 veiled truths");
for (const id of ["H1", "H2", "H3", "H4", "G1", "G2", "G3", "G4"]) {
  ok(veiled.VEILED_TRUTHS[id].length === 3, `${id} has 3 twists`);
}

ok(omens.OVERSEAS_OMENS.length >= 10, "at least 10 overseas omens");
ok(hints.HINTS.some((h) => h.id === "hint-guided-day"), "hint-guided-day exists");

ok(play.includes("data-calling-art") && play.includes("useCallingArt"), "Play has Calling Art button");
ok(play.includes("data-overseas-omen") && debugSrc.includes("Trigger Overseas Omen"), "Overseas Omen UI and debug trigger");
ok(play.includes("data-outcome-beat") && css.includes(".lh-outcome-beat.is-full") && css.includes("prefers-reduced-motion"), "result visual beats and reduced motion");
ok(play.includes("data-guided-day") && play.includes("data-guided-dismiss"), "Guided First Day bar");
ok(book.includes("id: 15"), "booklet has page 15");
ok(src.includes('const VER = "1.404"'), "edition is 1.404");
ok(root.includes('const APP_NAME = "London Horror v1.404"'), "tab is 1.404");
ok(eng.fresh(1).displayVersion === "1.404", "new games show 1.404");
ok(eng.fresh(1).version === 1, "g.version stays 1");
ok(engineSrc.includes('displayVersion: "1.404"') && engineSrc.includes("version: 1"), "engine stamps 1.404 and version 1");
ok(peopleSrc.includes("EXTRA_PORTRAITS") && peopleSrc.includes("CALLING_ARTS"), "people has extra portraits and calling arts");

{
  const match = src.match(/function loadableVersion\(v: string \| undefined\) \{[\s\S]*?\n\}/);
  ok(!!match, "loadableVersion is present");
  const body = match[0].replace("v: string | undefined", "v");
  const loadableVersion = new Function("VER", `${body}; return loadableVersion;`)("1.404");
  for (const v of ["1.404", "1.403", "1.402", "1.401", "1.371", "1.368", "1.326"]) {
    ok(loadableVersion(v) === true, `loadableVersion accepts ${v}`);
  }
}

await server.close();
if (fails) {
  console.error(`${fails} check(s) failed`);
  process.exit(1);
}
console.log("PASS all v1.404 checks");
