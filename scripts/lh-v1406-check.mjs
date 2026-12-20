#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
let failures = 0;

function check(label, cond, detail = "") {
  if (cond) {
    console.log(`PASS  ${label}`);
  } else {
    failures++;
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

// 1. All 16 Gothic Plates on disk & in PLATE_ALT
const expectedPlates = [
  "dl2", "lamplighter", "mb2", "sb2", "st4",
  "wc4", "wc1", "dl3", "mb1", "st2", "po2",
  "prophet", "gentleman", "doctor", "gale", "erebus",
];
const playTsx = read("src/components/lh/Play.tsx");
for (const id of expectedPlates) {
  const fp = path.join(root, "public", "plates", `${id}.jpg`);
  let validJpg = false;
  if (fs.existsSync(fp)) {
    const buf = fs.readFileSync(fp);
    validJpg = buf.length > 35_000 && buf[0] === 0xff && buf[1] === 0xd8;
  }
  check(`Plate file public/plates/${id}.jpg valid JPEG`, validJpg);
  check(`PLATE_ALT contains "${id}"`, new RegExp(`\\b${id}\\s*:`).test(playTsx));
}
check("Updated wc4 caption mentions doss-house", /wc4\s*:[^\n]*doss-house/i.test(playTsx));
check("Revised gale caption mentions gilt mirror", /gale\s*:[^\n]*gilt mirror/i.test(playTsx));

// 2. Theo's v1.406 Audio Overhaul
const soundTs = read("src/game/sound.ts");
const gameAppTsx = read("src/components/lh/GameApp.tsx");
check("sound.ts exports setTitleMusic", /export\s+function\s+setTitleMusic\b/.test(soundTs));
check("sound.ts exports setTitleMusicDucked", /export\s+function\s+setTitleMusicDucked\b/.test(soundTs));
check("sound.ts defines pink-noise buffer", /getPinkNoiseBuffer/.test(soundTs));
check("sound.ts defines parlor room convolver", /getParlorReverb/.test(soundTs));
check("sound.ts defines natural decayGain helper", /function\s+decayGain\b/.test(soundTs));
check("sound.ts defines TITLE_PIANO_SCORE", /TITLE_PIANO_SCORE/.test(soundTs));
const telegraphSlice = soundTs.match(/case\s+"telegraph":[\s\S]*?break;/)?.[0] ?? "";
check("sound.ts telegraph has ZERO square waves", telegraphSlice.length > 0 && !/["']square["']/.test(telegraphSlice));
check("sound.ts keeps PREFS_KEY londonhorror.audio.v1", soundTs.includes("londonhorror.audio.v1"));
check("GameApp.tsx wires setTitleMusic & setTitleMusicDucked", gameAppTsx.includes("setTitleMusic") && gameAppTsx.includes("setTitleMusicDucked"));

// 3. Scroll Overhaul & 6 v1.405 Playtest Fixes
const stylesCss = read("src/styles.css");
const instTsx = read("src/components/lh/Instructions.tsx");
const peopleTs = read("src/game/people.ts");
check("styles.css defines .lh-scroll-body with overscroll-behavior: contain", stylesCss.includes(".lh-scroll-body") && stylesCss.includes("overscroll-behavior: contain") && stylesCss.includes("-webkit-overflow-scrolling: touch"));
check("Instructions.tsx has data-manual-scroll and Page 17", instTsx.includes("data-manual-scroll") && /id:\s*17\b/.test(instTsx));
check("Play.tsx has data-modal-scroll", playTsx.includes("data-modal-scroll"));
check("Play.tsx has data-hint-id and modal hint pacing", playTsx.includes("data-hint-id"));
check("Play.tsx has Heirloom Relic: none fallback", playTsx.includes("data-inheritance-heirloom") && playTsx.includes('?? "none"'));
check("Play.tsx has >=48px mobile Smelling Salts Use button", playTsx.includes("data-pocket-use") && playTsx.includes("min-h-12"));
check("GameApp.tsx has soot-ink portrait lightbox caption", gameAppTsx.includes("data-lightbox-caption") && gameAppTsx.includes("#1f1a16"));
check("people.ts Antiquarian default renamed to Mr. Barnaby Aldridge", peopleTs.includes('"Mr. Barnaby Aldridge"'));
check("people.ts Companion quill still Mr. Horace Quill", /id:\s*"quill"[^\n]*"Mr\. Horace Quill"/.test(peopleTs));

// 4. Second Calling Pass Part 3 (Callings 15-21: 82 new traits + 7 Arts)
const engineTs = read("src/game/engine.ts");
const newTraitIds = [
  "dl-coach","dl-opera","dl-patron","dl-scandal","dl-corset","dl-gossip",
  "nv-galley","nv-shorthand","nv-candle","nv-pseudonym","nv-correspondent","nv-occult-eye","nv-salon-reader","nv-epilogue",
  "nv-inkstained","nv-insomnia","nv-frail","nv-deadline","nv-haunted-pen","nv-bad-reviews","nv-clumsy","nv-obsession",
  "br-brief","br-cross","br-chambers","br-precedent","br-subpoena","br-bail","br-clerk","br-stoneface",
  "br-billable","br-paperwork","br-sceptic","br-enemies","br-wig","br-oath","br-gout","br-sealed",
  "sr-stage","sr-backstage","sr-encore","sr-breath","sr-eyes","sr-understudy","sr-locket","sr-patronage",
  "sr-limelight","sr-jealousy","sr-voice","sr-fragile","sr-curtain","sr-unlettered","sr-debt","sr-balcony",
  "sm-iron","sm-wharf","sm-brace","sm-parlor","sm-scar","sm-superstitious",
  "cp-watch","cp-sextant","cp-locker","cp-frostbite","cp-court","cp-ghostcrew",
  "ar-signet","ar-duelist","ar-library","ar-valet","ar-heirloom-eye","ar-bloodline","ar-patron","ar-estate",
  "ar-name","ar-slums","ar-pride","ar-creditors","ar-portrait","ar-soft","ar-snub","ar-laudanum",
];
const missingInPeople = newTraitIds.filter((id) => !peopleTs.includes(`"${id}"`));
const missingInEngine = newTraitIds.filter((id) => !engineTs.includes(`"${id}"`));
check("All 82 new trait IDs present in people.ts", missingInPeople.length === 0, missingInPeople.join(", "));
check("All 82 new trait IDs wired in engine.ts", missingInEngine.length === 0, missingInEngine.join(", "));

const newArts = ["art-darling", "art-novelist", "art-barrister", "art-siren", "art-strongman", "art-captain", "art-aristocrat"];
for (const a of newArts) {
  check(`Calling Art ${a} defined in people.ts & handled in engine.ts`, peopleTs.includes(`"${a}"`) && engineTs.includes(`"${a}"`));
}

// 5. Kai's Systems & Daily Curio Stall
const typesTs = read("src/game/types.ts");
check("types.ts has optional lastLead? on Game", /lastLead\?\s*:/.test(typesTs));
check("Play.tsx renders Last Lead, Face Badges, Pass Strip & Daily Curio",
  playTsx.includes("data-inheritance-last-lead") &&
  playTsx.includes("data-last-lead-active") &&
  playTsx.includes("data-face-badge") &&
  playTsx.includes("data-pass-season-strip") &&
  playTsx.includes("data-market-curio")
);
check("engine.ts exports dailyCurioForSite, buyDailyCurio, passDayReminder",
  engineTs.includes("export function dailyCurioForSite") &&
  engineTs.includes("export function buyDailyCurio") &&
  engineTs.includes("export function passDayReminder")
);

// 6. Version Stamps & Save Contract
const rootTsx = read("src/routes/__root.tsx");
check("__root.tsx APP_NAME is London Horror v1.406", rootTsx.includes('APP_NAME = "London Horror v1.406"'));
check("__root.tsx ok(g) allows 1.405 & 1.406", rootTsx.includes("1.406") && rootTsx.includes("405"));
check("GameApp.tsx VER is 1.406", gameAppTsx.includes('VER = "1.406"'));
check("engine.ts stamps displayVersion: 1.406", engineTs.includes('displayVersion: "1.406"'));

if (failures > 0) {
  console.error(`\nFAILED: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nALL v1.406 CHECKS PASSED (0 failures).");
