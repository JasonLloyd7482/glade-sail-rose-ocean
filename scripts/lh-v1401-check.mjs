import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");

ok(src.includes('const VER = "1.401"'), "edition is 1.401");
ok(src.includes('v === "1." + "371"'), "v1.371 saves stay loadable");
ok(root.includes('const APP_NAME = "London Horror v1.401"'), "tab is 1.401");
ok(root.includes('g.displayVersion==="1.401"') && root.includes('g.displayVersion==="1."+"371"'), "boot accepts 1.401 and 1.371");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.401", "new games show 1.401");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet stamp stays the template");

const callingIds = Object.keys(people.PROF_BY_ID);
ok(callingIds.length === 21, "there are 21 Callings");
for (const id of callingIds) {
  ok(people.PORTRAIT[id] === `/portraits/${id}.jpg`, `${id} PORTRAIT stays /portraits/${id}.jpg`);
  ok(people.PORTRAIT_ALT[id] && people.PORTRAIT_ALT[id].length > 0, `${id} PORTRAIT_ALT stays filled`);
}

ok(Object.keys(people.PORTRAIT_VARIANTS).length === 21, "PORTRAIT_VARIANTS has 21 keys");
for (const id of callingIds) {
  const entries = people.PORTRAIT_VARIANTS[id] ?? [];
  ok(entries.length >= 1, `${id} has a Variant 1 entry`);
  ok(entries.every((e) => e.src && e.alt), `${id} variants have non-empty src and alt`);
  ok(entries[0]?.src === people.PORTRAIT[id] && entries[0]?.alt === people.PORTRAIT_ALT[id], `${id} Variant 1 matches PORTRAIT`);
}

ok(people.normalizePortraitVariant("scholar", undefined) === 1, "undefined variant defaults to 1");
ok(people.normalizePortraitVariant("scholar", 0) === 1, "0 defaults to 1");
ok(people.normalizePortraitVariant("scholar", 4) === 1, "4 defaults to 1");
ok(people.normalizePortraitVariant("scholar", NaN) === 1, "NaN defaults to 1");
ok(people.normalizePortraitVariant("scholar", 2) === 1, "out-of-range 2 on a 1-variant Calling defaults to 1");
ok(people.normalizePortraitVariant("scholar", 3) === 1, "out-of-range 3 on a 1-variant Calling defaults to 1");
ok(people.normalizePortraitVariant(null, 2) === 1, "missing Calling defaults to 1");

{
  const list = people.PORTRAIT_VARIANTS.scholar;
  const saved = list.slice();
  list.push({ src: "/portraits/scholar-2.jpg", alt: "Variant 2" }, { src: "/portraits/scholar-3.jpg", alt: "Variant 3" });
  ok(people.normalizePortraitVariant("scholar", 2) === 2, "multi-variant Calling accepts 2");
  ok(people.normalizePortraitVariant("scholar", 3) === 3, "multi-variant Calling accepts 3");
  ok(people.portraitFor("scholar", 2) === "/portraits/scholar-2.jpg", "portraitFor returns Variant 2");
  ok(people.portraitAltFor("scholar", 3) === "Variant 3", "portraitAltFor returns Variant 3");
  list.length = 0;
  list.push(...saved);
}

function kindOf(id) {
  return people.TRAITS.find((t) => t.id === id)?.kind;
}
function validSet(profId, options) {
  if (!people.isCabinet(profId)) {
    const boon = options.find((id) => kindOf(id) === "boon") ?? "steady";
    const shade = options.find((id) => {
      const k = kindOf(id);
      return k && k !== "boon";
    }) ?? "older";
    return [boon, shade];
  }
  const boons = options.filter((id) => kindOf(id) === "boon");
  const banes = options.filter((id) => kindOf(id) === "bane");
  for (const b of boons) {
    if (!people.canTakeTrait(profId, [], b)) continue;
    for (const n of banes) {
      if (people.canTakeTrait(profId, [b], n) && people.cabinetReady(profId, [b, n])) return [b, n];
    }
  }
  return null;
}

{
  let g = eng.fresh(11);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  ok(g.draft.portraitVariant === 1, "a new draft starts at Portrait 1");
  g = eng.draftName(g, "Custom Name");
  g = eng.draftProf(g, "scholar");
  g = eng.draftBack(g, g.draft.backOptions[0]);
  g = eng.draftTrait(g, g.draft.traitOptions.find((id) => kindOf(id) === "boon"));
  const name = g.draft.name;
  const backId = g.draft.backId;
  const traitIds = g.draft.traitIds.slice();
  const list = people.PORTRAIT_VARIANTS.scholar;
  const saved = list.slice();
  list.push({ src: "/portraits/scholar-2.jpg", alt: "Variant 2" });
  g = eng.draftPortrait(g, 2);
  ok(g.draft.portraitVariant === 2, "draftPortrait updates portraitVariant");
  ok(g.draft.name === name && g.draft.backId === backId && g.draft.traitIds.join() === traitIds.join(), "draftPortrait keeps name, past and traits");
  g = eng.draftProf(g, "vicar");
  ok(g.draft.portraitVariant === 1, "switching Calling resets portrait to 1");
  ok(g.draft.name === name, "switching Calling keeps the custom name");
  g = eng.draftProf(g, "scholar");
  g = eng.draftPortrait(g, 2);
  g = eng.draftBack(g, g.draft.backOptions[0]);
  const traits = validSet("scholar", g.draft.traitOptions);
  g.draft.traitIds = [];
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  ok(g.players[0]?.portraitVariant === 2, "makePlayer stamps portraitVariant onto Player");
  list.length = 0;
  list.push(...saved);
}

{
  const match = src.match(/function loadableVersion\(v: string \| undefined\) \{[\s\S]*?\n\}/);
  ok(!!match, "loadableVersion is present");
  const body = match[0].replace("v: string | undefined", "v");
  const loadableVersion = new Function("VER", `${body}; return loadableVersion;`)("1.401");
  ok(loadableVersion("1.401") === true, "loadableVersion accepts 1.401");
  ok(loadableVersion("1.371") === true, "loadableVersion accepts 1.371");
  ok(loadableVersion("1.370") === true, "loadableVersion accepts 1.370");
  ok(loadableVersion("1.368") === true, "loadableVersion accepts 1.368");
  ok(loadableVersion("1.326") === true, "loadableVersion accepts 1.326");
  ok(loadableVersion("1.000") === false, "loadableVersion rejects 1.000");
}

ok(src.includes('loading="lazy"') && src.includes("PORTRAIT_WAIT"), "GameApp still uses loading=lazy and PORTRAIT_WAIT");

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("all passed");
