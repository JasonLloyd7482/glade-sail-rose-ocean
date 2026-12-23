import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
let failed = 0;

function check(label, cond) {
  if (cond) console.log("PASS:", label);
  else {
    console.error("FAIL:", label);
    failed++;
  }
}

const rootTsx = read("src/routes/__root.tsx");
const gameApp = read("src/components/lh/GameApp.tsx");
const engine = read("src/game/engine.ts");
const types = read("src/game/types.ts");
const sound = read("src/game/sound.ts");
const toggles = read("src/components/lh/SoundToggles.tsx");
const play = read("src/components/lh/Play.tsx");
const instr = read("src/components/lh/Instructions.tsx");
const seatDebug = read("src/components/lh/SeatDebug.tsx");
const people = read("src/game/people.ts");
const events = read("src/game/events.ts");
const glossary = read("src/game/glossary.ts");
const londonMap = read("src/components/lh/LondonMap.tsx");
const glossarySheet = read("src/components/lh/GlossarySheet.tsx");

const NEW_TRAITS = [
  "sm-ballast", "sm-lighter", "sm-knuckles", "sm-barge",
  "dl-fan", "dl-box", "dl-chaperone", "dl-heels",
  "in-constable", "in-warrant", "in-desk", "in-ledger",
  "ur-roof", "ur-whistle", "ur-boots", "ur-parlour",
  "of-volley", "of-mapcase", "of-cough", "of-pension",
  "ag-cabtail", "ag-ledger", "ag-trust", "ag-watchers",
  "kp-warder", "kp-tincture", "kp-echoes", "kp-keyring",
  "hs-autopsy", "hs-suture", "hs-smell", "hs-board",
  "cp-helm", "cp-quarterdeck", "cp-salt", "cp-manifest",
  "sg-fogboat", "sg-fence", "sg-saltburn", "sg-excise2",
  "ap-distill", "ap-vial", "ap-stain", "ap-glass",
  "sc-palimpsest", "sc-footnote", "sc-specs", "sc-chalk",
  "vc-bell", "vc-vestry", "vc-collar", "vc-tithe",
  "oc-chalk", "oc-dowsing", "oc-bells", "oc-soot",
  "rp-typeset", "rp-source", "rp-ink", "rp-editor",
  "md-pendulum", "md-bell", "md-glare", "md-shiver",
  "aq-hallmark", "aq-crate", "aq-asthma", "aq-bidder",
  "nv-penny", "nv-proofs", "nv-lamp", "nv-publisher",
  "br-alibi", "br-summons", "br-cobbles", "br-templedues",
  "sr-spotlight", "sr-wing", "sr-draft", "sr-stalker",
  "ar-crest", "ar-fencing", "ar-gout", "ar-bailiff",
];

const CALLINGS = [
  "strongman", "darling", "inspector", "urchin", "officer", "agent", "keeper",
  "surgeon", "captain", "smuggler", "apothecary", "scholar", "vicar", "occultist",
  "reporter", "medium", "antiquarian", "novelist", "barrister", "siren", "aristocrat",
];

// 1. Version & saves
check('VER = "1.412"', gameApp.includes('VER = "1.412"'));
check('displayVersion: "1.412"', engine.includes('displayVersion: "1.412"'));
check('APP_NAME = "London Horror v1.412"', rootTsx.includes('APP_NAME = "London Horror v1.412"'));
check('loadableVersion includes "1." + "411"', gameApp.includes('v === "1." + "411"'));
check("g.version === 1 locked", /version:\s*1;/.test(types) && engine.includes("version: 1"));
check("boot script accepts 1.412", rootTsx.includes('1."+"412"') || rootTsx.includes('"1.412"'));
check("boot script still accepts 1.326", rootTsx.includes("1.326") || rootTsx.includes('1."+"326"'));

// 2. Booklet
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions.tsx MANUAL_PAGES length === 20", pageCount === 20);
check("Instructions.tsx has Edition v1.412", instr.includes("Edition v1.412"));
check("Instructions.tsx has zero Edition v1.411", !instr.includes("Edition v1.411"));
check("Page 20 title present", instr.includes("Brass, Wax & Deeper Shadows — 1856 Craft & Expanded Callings"));

// 3. Title eyebrow
check("Title eyebrow AUTUMN 1856", gameApp.includes("AUTUMN 1856"));
check("Title has zero SPRING 1856", !gameApp.includes("SPRING 1856"));

// 4. Play polish & beats
const weatherCard = play.match(/data-weather-card=""[\s\S]{0,400}/);
const weatherRuleInCard = weatherCard ? (weatherCard[0].match(/weatherRule\(game\.weather\.id\)/g) || []).length : 0;
check("Play.tsx weatherRule once inside data-weather-card", weatherRuleInCard === 1);
check("Play.tsx has data-deeds-close", play.includes("data-deeds-close"));
check("Play.tsx has data-guided-day1", play.includes("data-guided-day1"));
check("Play.tsx has data-guided-day1-hide", play.includes("data-guided-day1-hide"));
check("Play.tsx has data-terror-strike", play.includes("data-terror-strike"));
check("Play.tsx has data-result-beat", play.includes("data-result-beat"));
check("Play.tsx has renderJournalText", play.includes("function renderJournalText"));

// 5. Sound toggles
check("SoundToggles.tsx uses flex-nowrap", toggles.includes("flex-nowrap"));

// 6. Title music unlock
check("sound.ts unlockAudio chains audio.resume().then", /audio\.resume\(\)\.then\(startAll\)/.test(sound));
check("sound.ts keeps unlock listeners until state === running", sound.includes('ctx.state === "running"') && sound.includes("detach()"));

// 7. Callings
check("people.ts has all 84 new trait IDs", NEW_TRAITS.every((id) => people.includes(`id: "${id}"`)));
check("engine.ts references all 84 new trait IDs", NEW_TRAITS.every((id) => engine.includes(`"${id}"`)));
const traitRe = /\{\s*id: "([^"]+)",\s*name: "[^"]+",\s*kind: "(boon|bane)",\s*band: \d+,\s*calling: "([^"]+)"/g;
const parsed = [...people.matchAll(traitRe)];
check("people.ts has >= 420 calling traits", parsed.length >= 420);
for (const calling of CALLINGS) {
  const boons = parsed.filter((m) => m[3] === calling && m[2] === "boon").length;
  const banes = parsed.filter((m) => m[3] === calling && m[2] === "bane").length;
  check(`${calling} has >= 10 Boons and >= 10 Banes`, boons >= 10 && banes >= 10);
}

// 8. Events
const eventIds = [...events.matchAll(/id: "([erc]\d+_[^"]+)"/g)].map((m) => m[1]);
check("events.ts UNSETTLING_EVENTS length === 24", eventIds.length === 24);
check('r1_thirteenth_lamp uses plateId: "season-gasworks"', /id: "r1_thirteenth_lamp"[\s\S]{0,400}plateId: "season-gasworks"/.test(events));
for (const id of ["c1_parlour_auction", "c2_red_chalk_door", "c3_parish_roll_erased", "c4_drowned_stair_bell", "c5_black_envelope", "c6_colony_manifest"]) {
  check(`events.ts has ${id}`, events.includes(`id: "${id}"`));
}
check("natural event cap lastEventDay === g.day", events.includes("ledger.lastEventDay === g.day"));

// 9. Glossary
const glossaryIds = [...glossary.matchAll(/id: "([a-z_]+)"/g)].map((m) => m[1]);
check("glossary.ts has >= 15 terms", new Set(glossaryIds).size >= 15);
for (const id of ["deeds", "cleanse", "taint", "lockdown", "veiled_truth"]) {
  check(`glossary.ts has ${id}`, glossary.includes(`id: "${id}"`));
}
check("GlossarySheet.tsx has data-glossary-pill", glossarySheet.includes("data-glossary-pill"));

// 10. Seasons
check('types.ts includes "equinox"', types.includes('"equinox"'));
check('types.ts includes "ninebells"', types.includes('"ninebells"'));
check('engine.ts includes "equinox"', engine.includes('"equinox"'));
check('engine.ts includes "ninebells"', engine.includes('"ninebells"'));
check("engine.ts seasonCard has Equinox Gale", engine.includes("Season: The Equinox Gale"));
check("engine.ts seasonCard has Fog of Nine Bells", engine.includes("Season: The Fog of Nine Bells"));
check("SeatDebug.tsx can force equinox", seatDebug.includes("equinox"));
check("SeatDebug.tsx can force ninebells", seatDebug.includes("ninebells"));

// 11. Map
check("LondonMap.tsx has data-gaslamp-spotlight", londonMap.includes("data-gaslamp-spotlight"));
check("LondonMap.tsx has data-ink-scar", londonMap.includes("data-ink-scar"));
check("LondonMap.tsx has investigator-pawn.webp", londonMap.includes("investigator-pawn.webp"));

// 12. Blender outputs
check("scripts/blender/render_v1412_assets.py exists", fs.existsSync(path.join(root, "scripts/blender/render_v1412_assets.py")));
const assets = [
  "public/assets/3d/gas-lantern-lit.webp",
  "public/assets/3d/gas-lantern-low.webp",
  "public/assets/3d/wax-seal.webp",
  "public/assets/3d/investigator-pawn.webp",
  "public/assets/3d/_proof/turnaround-proof.jpg",
];
for (const rel of assets) {
  const abs = path.join(root, rel);
  const ok = fs.existsSync(abs) && fs.statSync(abs).size > 1000;
  check(`${rel} exists and size > 1000`, ok);
}

// 13. Existing assets
const platesDir = path.join(root, "public/plates");
const portraitsDir = path.join(root, "public/portraits");
check("public/plates has 34 files", fs.readdirSync(platesDir).filter((f) => fs.statSync(path.join(platesDir, f)).isFile()).length === 34);
check("public/portraits has 63 jpg", fs.readdirSync(portraitsDir).filter((f) => f.endsWith(".jpg")).length === 63);
check("public/favicon.ico exists", fs.existsSync(path.join(root, "public/favicon.ico")) && fs.statSync(path.join(root, "public/favicon.ico")).size > 0);

// Extra wiring
check("GameApp.tsx has data-asset-3d lantern", gameApp.includes('asset="gas-lantern"') || gameApp.includes('data-asset-3d="gas-lantern"'));
check("GameApp.tsx has data-traits-footer", gameApp.includes("data-traits-footer"));
check("SeatDebug.tsx has v1.412 Helpers", seatDebug.includes("v1.412 Helpers"));
check("r1 plate is not tc2", !/id: "r1_thirteenth_lamp"[\s\S]{0,400}plateId: "tc2"/.test(events));

if (failed > 0) {
  console.error(`\nFAILED: ${failed} check(s).`);
  process.exit(1);
}
console.log("\nALL v1.412 CHECKS PASSED.");
