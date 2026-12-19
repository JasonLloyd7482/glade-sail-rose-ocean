import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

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
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");

ok(src.includes('const VER = "1.369"'), "edition is 1.369");
ok(src.includes('v === "1." + "368"'), "v1.368 saves stay loadable");
ok(root.includes('const APP_NAME = "London Horror v1.369"'), "tab is 1.369");
ok(root.includes('g.displayVersion==="1.369"') && root.includes('g.displayVersion==="1."+"368"'), "boot accepts 1.369 and 1.368");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.369", "new games show 1.369");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet stamp stays the template");
ok(book.includes("The Occultist's Chalk Enough cuts Cleanse to 1 Reagent instead of 2."), "the Rituals line names Chalk Enough");
ok(play.includes("A natural 12 means the die itself shows 12 before any bonuses or Peril — it always fails, and at Terror 10 or more (or under a weakness) it lets the city slip."), "Help explains a natural 12");
ok(src.includes('loading="lazy"') && src.includes("PORTRAIT_WAIT"), "Calling list portraits wait on parchment and load lazily");
ok(play.includes("min-w-11"), "Pockets Use is at least 44 px wide");
ok(src.includes('"Name"') && src.includes('"Calling"') && src.includes('"Past"') && src.includes('"Train"') && src.includes('"Confirm"'), "creation tabs are written in capitals");
ok(map.includes("border-copper") && map.includes("text-copper"), "the map Return button uses the copper highlight");

const ALT = {
  inspector: "A gaunt, hollow-cheeked Victorian detective inspector with unkempt dark hair, wrapped in a heavy overcoat with a tall turned-up collar amid dark smoke.",
  surgeon: "A composed middle-aged Victorian surgeon in a dark frock coat and waistcoat, a black mourning band on his sleeve, holding a pair of pale gloves.",
  urchin: "A wary young Victorian street boy in a battered flat cap and ragged scarf, his face smudged with soot, glancing sideways.",
  officer: "A stern older Victorian army officer with a full grey beard, in a dark braided uniform with epaulettes and a round medal on his chest.",
  agent: "A watchful young Victorian private inquiry agent in a bowler hat and wire-rimmed spectacles, a small notebook tucked in his breast pocket.",
  keeper: "A heavyset older Victorian asylum keeper in a dark frock coat, two large old iron keys hanging from a leather strap on his chest.",
  darling: "A poised young Victorian society lady in a sheer lace-edged veil and high-collared black dress, a cameo brooch at her throat.",
  strongman: "A weathered, haggard Victorian dock strongman with fine cracks across his face, a thick coil of rope slung over his shoulder.",
  captain: "A grave older Victorian naval captain with a grey beard, in a double-breasted coat with fringed epaulettes and a closed pocket compass on a chain.",
};
ok(Object.keys(people.PORTRAIT_ALT).length === 21, "PORTRAIT_ALT has 21 entries");
for (const [id, line] of Object.entries(ALT)) ok(people.PORTRAIT_ALT[id] === line, `${id} alt matches`);
ok(people.PORTRAIT_ALT.smuggler.startsWith("A weathered Thames smuggler"), "the earlier alt lines stay");

const wc1 = cards.CARD_BY_ID.wc1;
ok(wc1.flavor === "She counts your buttons from a doorway. She has not blinked since you turned the corner. Meeting her stare costs 1 Sanity even on a Complicated result.", "wc1 flavor names the stare cost");
ok(wc1.approaches[0].complicated.some((e) => e.sanity === -1), "wc1 Complicated still costs 1 Sanity");
const nan = world.SITE_BY_ID.O3;
ok(nan.actionText === "Ancient languages, challenging. The stones remember who comes to look — even a Complicated result costs 1 Sanity.", "Nan Madol names the Complicated Sanity cost");
ok(nan.approaches[0].complicated.some((e) => e.sanity === -1), "Nan Madol Complicated still costs 1 Sanity");
ok(people.PROF_BY_ID.novelist.weakness.text === "A natural 12 lets the city slip, even below Terror 10.", "Novelist weakness uses the new line");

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
function seat(profId, backId, name, seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, profId);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, backId);
  g = eng.draftStep(g, "temper");
  const traits = validSet(profId, g.draft.traitOptions);
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function bare(g) {
  const copy = structuredClone(g);
  copy.notice = null;
  return copy;
}
function gate(g, label) {
  const ids = new Set(eng.actions(g).map((a) => a.id));
  for (const id of ["rite", "confidence", "site", "market", "train", "ritual", "contracts", "hire", "holding", "personal", "imp", "pressure", "expose", "shadow", "calm", "peek", "travel", "pass", "investigate", "rest", "confront"]) ids.add(id);
  ids.delete("return");
  ids.delete("sheet");
  ids.delete("journal");
  ids.delete("case");
  ids.delete("help");
  const before = JSON.stringify(bare(g));
  for (const id of ids) {
    const next = eng.doAction(g, id);
    ok(next.notice === "Finish the encounter first." && JSON.stringify(bare(next)) === before, `${label}: ${id} changes nothing but the notice`);
  }
  for (const id of ["sheet", "journal", "case", "help"]) {
    const next = eng.doAction(g, id);
    ok(next.modal?.kind === id && next.pending, `${label}: ${id} still opens`);
  }
  const travel = eng.confirmTravel(g, g.players[0].site, false, false);
  ok(travel.notice === "Finish the encounter first." && travel.players[0].hours === g.players[0].hours, `${label}: confirming travel spends nothing`);
  ok(eng.actions(g).filter((a) => a.id !== "return").every((a) => !a.enabled && a.detail === "Finish the encounter first."), `${label}: every other board button is disabled`);
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe");
  g = eng.debugSpawnHorror(g, "chuckling");
  g = eng.doAction(g, "confront");
  const hours = g.players[0].hours;
  g = eng.parkEncounter(g);
  ok(g.notice === "Finish the encounter first." && g.players[0].hours === hours, "Close sets the notice and spends nothing");
  gate(g, "set-aside horror");
  g = eng.doAction(g, "return");
  ok(g.modal?.ctx?.type === "confront" && !g.pending, "Return reopens the Confrontation");
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 5);
  g = eng.debugDrawEncounter(g, "wc2");
  g = eng.parkEncounter(g);
  ok(g.notice === "Finish the encounter first." && g.pending?.ctx?.type === "encounter", "Close sets an ordinary encounter aside");
  gate(g, "set-aside encounter");
}

{
  let g = seat("novelist", "widowed", "Mrs. Eleanor Drury");
  g = eng.debugCompanion(g, g.players[0].companion?.id ?? "dutt");
  g = eng.debugBond(g, 1);
  const before = g.players[0].companion.bond;
  g = eng.doAction(g, "confidence");
  ok(g.players[0].companion.bond > before, "Shared confidence raises Bond");
  const line = "Material for the book: +1 XP.";
  ok(g.log.filter((e) => e.text === line).length === 1, "the activity log shows the Material line once");
  ok(g.players[0].journal.filter((e) => e.text === line && e.day === g.day).length === 1, "the Journal shows the Material line once");
}
{
  let g = seat("novelist", "widowed", "Mrs. Eleanor Drury", 8);
  g = eng.debugDrawEncounter(g, "wc1");
  eng.debugNextRoll("full");
  g = eng.cast(g, "B", false);
  g = eng.accept(g);
  const line = "Material for the book: +1 XP.";
  ok(g.log.some((e) => e.text === line), "a Standing gain writes the Material line");
  ok(g.players[0].journal.filter((e) => e.text === line).length === 1, "a Standing gain pages the Material line once");
}
{
  let g = seat("novelist", "widowed", "Mrs. Eleanor Drury", 11);
  g = eng.debugDrawEncounter(g, "st1");
  eng.debugNextRoll("full");
  g = eng.cast(g, "A", false);
  g = eng.accept(g);
  const line = "Material for the book: +1 XP.";
  ok(g.players[0].contacts > 0 && g.log.some((e) => e.text === line), "a new contact writes the Material line");
  ok(g.players[0].journal.filter((e) => e.text === line).length === 1, "a new contact pages the Material line once");
}
{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 9);
  g = eng.doAction(g, "rite");
  const rite = g.log.find((e) => e.text.includes("spends") && e.text.includes("Ash Circle"));
  ok(!!rite, "the rite writes a log line");
  ok(g.players[0].journal.filter((e) => e.text === rite.text).length === 1, "the rite line appears once in the Journal");
  const hours = g.log.find((e) => /Hours left/.test(e.text) && !e.text.includes("Ash Circle"));
  if (hours) ok(!g.players[0].journal.some((e) => e.text === hours.text), "an ordinary hours line stays out of the Journal");
  const purse = g.log.find((e) => /Purse|shilling/.test(e.text) && !/Ash Circle|Material for the book|sealed letter/.test(e.text));
  if (purse) ok(!g.players[0].journal.some((e) => e.text === purse.text), "an ordinary purse line stays out of the Journal");
  const kept = g.players[0].journal.find((e) => e.text.includes("takes the other chair"));
  ok(!!kept && g.players[0].journal.filter((e) => e.text === kept.text).length === 1, "a journal line is not doubled");
}

{
  let g = seat("inspector", "widowed", "Inspector Thaddeus Grimshaw");
  ok(g.players[0].items.some((i) => i.id === "pass" && i.uses === 3), "the Inspector starts with a Hansom Pass");
  ok(play.includes('id !== "pass"'), "Pockets hides Use for the Pass");
  const street = eng.confirmTravel(g, "L-WC1", true, false);
  ok(street.players[0].items.find((i) => i.id === "pass")?.uses === 3, "a cab inside one district spends no use");
  ok(!street.log.some((e) => e.text.startsWith("Hansom Pass:")), "a cab inside one district logs nothing for the Pass");
  g = eng.debugMove(g, "L-WC1");
  const cab = eng.confirmTravel(g, "L-TC1", true, false);
  ok(cab.players[0].items.find((i) => i.id === "pass")?.uses === 2, "a cab between districts spends one use");
  ok(cab.log.some((e) => e.text === "Hansom Pass: the cab is free (2 left)."), "a spending cab logs the free fare");
}

{
  let g = seat("barrister", "peer", "Mr. Crispin Holt");
  const ids = g.players[0].items.map((i) => i.id);
  ok(ids.filter((id) => id === "letter").length === 1 && ids.filter((id) => id === "pass").length === 1, "a Barrister with peer holds one Letter and one Hansom Pass");
  let other = seat("barrister", "disgraced", "Mr. Crispin Holt", 6);
  ok(other.players[0].items.some((i) => i.id === "letter") && !other.players[0].items.some((i) => i.id === "pass"), "a Barrister with Disgraced holds only the Letter");
  let darling = seat("darling", "peer", "Miss Lavinia Croft", 7);
  ok(darling.players[0].items.some((i) => i.id === "letter") && !darling.players[0].items.some((i) => i.id === "pass"), "a Darling with peer is unchanged");
  ok(src.includes("Starts with: Hansom Pass (in place of the Letter you already carry)."), "the Past and Confirm line is locked");
}

{
  let g = seat("aristocrat", "widowed", "Lady Harrow");
  g = eng.debugSpawnHorror(g, "chuckling");
  g = eng.doAction(g, "confront");
  const preview = eng.previewRoll(g, "force", false);
  ok(preview.forYou.includes("Sword-Cane +1"), "Force shows Sword-Cane +1");
}
{
  let g = seat("vicar", "widowed", "Rev. Arthur Pym");
  const holy = g.players[0].items.findIndex((i) => i.id === "holy");
  g = eng.useItem(g, holy);
  g = eng.debugSpawnHorror(g, "chuckling");
  g = eng.doAction(g, "confront");
  const preview = eng.previewRoll(g, "ward", false);
  ok(preview.forYou.includes("Holy Water +2"), "Ward shows Holy Water +2");
}

{
  let g = seat("siren", "widowed", "Miss Delphine Marsh");
  g = eng.debugCompanion(g, "delphine");
  const bond = g.players[0].companion.bond;
  ok(g.players[0].name.trim() === people.COMP_BY_ID.delphine.name.trim(), "the Siren name matches the companion");
  ok(g.players[0].companion?.id === "delphine" && g.players[0].companion.bond === bond, "the namesake companion stays in the save");
  ok(play.includes("c.name.trim() === p.name.trim()"), "the Hire list hides a namesake");
  g = eng.patch(g, { players: g.players.map((p, i) => (i === 0 ? { ...p, name: "Delphine Marsh" } : p)) });
  ok(g.players[0].name.trim() !== people.COMP_BY_ID.delphine.name.trim() && g.players[0].companion?.bond === bond, "a rename leaves Bond unchanged");
}

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.369 check passed");
