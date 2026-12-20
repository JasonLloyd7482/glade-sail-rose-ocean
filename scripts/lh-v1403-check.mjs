import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const faces = await server.ssrLoadModule("/src/game/faces.ts");
const veiled = await server.ssrLoadModule("/src/game/veiled.ts");
const glossary = await server.ssrLoadModule("/src/game/glossary.ts");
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
const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
const soundSrc = readFileSync("src/game/sound.ts", "utf8");
const hintsSrc = readFileSync("src/game/hints.ts", "utf8");
const engineSrc = readFileSync("src/game/engine.ts", "utf8");
const typesSrc = readFileSync("src/game/types.ts", "utf8");
const facesSrc = readFileSync("src/game/faces.ts", "utf8");
const veiledSrc = readFileSync("src/game/veiled.ts", "utf8");
const glossarySrc = readFileSync("src/game/glossary.ts", "utf8");
const sheetSrc = readFileSync("src/components/lh/GlossarySheet.tsx", "utf8");
const debugSrc = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
const css = readFileSync("src/styles.css", "utf8");

ok(root.includes('const APP_NAME = "London Horror v1.403"'), "tab is 1.403");
ok(src.includes('const VER = "1.403"'), "edition is 1.403");
ok(src.includes("version !== 1") && src.includes("g.version === 1"), "save version stays 1");
ok(eng.fresh(1).displayVersion === "1.403", "new games show 1.403");
ok(eng.fresh(1).version === 1, "g.version stays 1");

{
  const match = src.match(/function loadableVersion\(v: string \| undefined\) \{[\s\S]*?\n\}/);
  ok(!!match, "loadableVersion is present");
  const body = match[0].replace("v: string | undefined", "v");
  const loadableVersion = new Function("VER", `${body}; return loadableVersion;`)("1.403");
  for (const v of ["1.403", "1.402", "1.401", "1.371", "1.368", "1.326"]) {
    ok(loadableVersion(v) === true, `loadableVersion accepts ${v}`);
  }
}

ok(typesSrc.includes("faces?:"), "Game.faces is optional");
ok(typesSrc.includes("siteScars?:"), "Game.siteScars is optional");
ok(typesSrc.includes("veiledTruth?:"), "Game.veiledTruth is optional");
ok(typesSrc.includes('"cordon" | "banks" | "frost" | "gas"'), "season includes frost and gas");

ok(!/rollSig = `[^`]*settled/.test(play) && play.includes("const rollSig ="), "roll key omits settled");
ok(play.includes("function extractDeltaChips") && play.includes("data-lh-chips"), "delta chips render");
ok(hintsSrc.includes("export function hintsSnapshot") && typeof hints.hintsSnapshot === "function", "hintsSnapshot exported");
ok(play.includes("hintsSnapshot") && !play.includes('() => "h"'), "Play subscribes with hintsSnapshot");
ok(play.includes('a.id === "travel"') && play.includes('id="hint-travel"'), "travel hint sits by Travel");
ok(play.includes("(?:^|\\b)(\\d+)\\s*(?:h|hours?)\\b"), "actionHourCost matches hours");
ok(soundSrc.includes("246.94") && soundSrc.includes("185.0") && soundSrc.includes("t + 0.36"), "terror12 has two descending strikes");
ok(soundSrc.includes("523.25") && soundSrc.includes("498") && soundSrc.includes("740") && soundSrc.includes("1115"), "nat12 uses cracked partials");
ok(!engineSrc.includes('"+2 shillings"') && !play.includes('"+2 shillings"'), "commission buttons drop +2 shillings");
ok(play.includes("COMMISSION_PAYOUT_LINE") && (play.match(/COMMISSION_PAYOUT_LINE/g) ?? []).length >= 3, "payout line on opening and in-hand cards");
ok(play.includes("Weather:"), "paperLines includes Weather:");
ok(src.includes("Back to Save slots (keep draft)"), "creation can return to slots");

ok(soundSrc.includes("export function setAmbienceContext"), "setAmbienceContext exported");
ok(soundSrc.includes("export function setAmbienceWeather"), "setAmbienceWeather kept");
ok(soundSrc.includes('| "ward"') && soundSrc.includes('| "breach"') && soundSrc.includes('| "veiled"') && soundSrc.includes('| "face"'), "new Sfx names exist");
for (const id of ["peril", "terror", "breach", "ward", "omen", "standing", "commission", "pressure", "succession", "familiar_face"]) {
  ok(!!glossary.GLOSSARY[id] && glossarySrc.includes(`id: "${id}"`), `glossary has ${id}`);
}
ok(sheetSrc.includes("export function GlossarySheet") && sheetSrc.includes("export function TermPill"), "glossary sheet exports");
ok(map.includes("lh-map-lamp") && map.includes("lh-pulse-ward") && map.includes("lh-pulse-breach"), "map lamp and pulses");
ok(css.includes("prefers-reduced-motion"), "reduced-motion guards exist");

ok(facesSrc.includes('site: "L-SB1"') && facesSrc.includes('id: "crouch"'), "Crouch at L-SB1");
ok(facesSrc.includes('site: "L-MB1"') && facesSrc.includes('id: "finch"'), "Finch at L-MB1");
ok(facesSrc.includes('site: "L-WC3"') && facesSrc.includes('id: "holt"'), "Holt at L-WC3");
ok(facesSrc.includes('site: "L-DL1"') && facesSrc.includes('id: "brass"'), "Brass at L-DL1");
ok(facesSrc.includes("steadfast") && facesSrc.includes("desperate") && facesSrc.includes("compromised"), "three stances exist");
{
  const rolled = faces.initFaces(42);
  const stances = faces.FACE_IDS.map((id) => rolled.byId[id].stance);
  ok(stances.filter((s) => s === "steadfast").length === 2, "initFaces assigns 2 steadfast");
  ok(stances.filter((s) => s === "desperate").length === 1, "initFaces assigns 1 desperate");
  ok(stances.filter((s) => s === "compromised").length === 1, "initFaces assigns 1 compromised");
}
ok(debugSrc.includes("Familiar Faces") && debugSrc.includes("Reset Face cooldown") && debugSrc.includes("debugJumpFace"), "debug faces helpers");

ok(map.includes("data-omen-site") && map.includes("data-site-scars"), "map omen and scars");
ok(play.includes("function HauntedJournalText") && play.includes("data-terror-strike"), "haunted journal is display-only");
ok(play.includes("pressureRumourLine") || engineSrc.includes("pressureRumourLine"), "pressure rumour helper exists");
ok(engineSrc.includes("The Great Frost of Candlemas") && engineSrc.includes("The Gasworks Strike"), "new seasons named");
ok(engineSrc.includes('season === "frost"') && engineSrc.includes('season === "gas"'), "seasonCard/opening/assign cover frost and gas");

ok(veiled.ALL_VEILED_TRUTHS.length === 18, "18 veiled truths");
for (const id of ["H1", "H2", "H3", "G1", "G2", "G3"]) {
  ok(veiled.VEILED_TRUTHS[id].length === 3, `${id} has 3 twists`);
}
ok(engineSrc.includes("g.act >= 2 || g.terror >= 6"), "reveal at act 2 or terror 6");
ok(debugSrc.includes("Trigger Veiled Truth") && debugSrc.includes("Cycle Twist (1/2/3)"), "debug veiled controls");
ok(book.includes("Faces, Omens & The Veiled Truth") && (book.match(/id: 14/g) ?? []).length === 1, "booklet has page 14");

await server.close();
if (fails) {
  console.error(`${fails} check(s) failed`);
  process.exit(1);
}
console.log("PASS all v1.403 checks");
