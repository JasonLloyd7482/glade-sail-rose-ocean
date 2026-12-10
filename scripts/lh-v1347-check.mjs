import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const app = await server.ssrLoadModule("/src/components/lh/GameApp.tsx");
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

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
const ALT = "A pale young Victorian woman in a sheer veil, with a ghostly spectral hand resting on her shoulder.";

ok(existsSync("public/portraits/medium.jpg"), "the Medium portrait is the attached picture");
ok(people.PORTRAIT.medium === "/portraits/medium.jpg" && people.PORTRAIT_ALT.medium === ALT, "her portrait and alt text are registered");
ok(!people.PORTRAIT.vicar && people.PORTRAIT.scholar === "/portraits/scholar.jpg" && people.PORTRAIT.smuggler === "/portraits/smuggler.jpg" && people.PORTRAIT.apothecary === "/portraits/apothecary.jpg", "the Vicar has no portrait, and the others are unchanged");
ok(!people.isCabinet("medium") && src.includes("pictured && d.professionId"), "she stays off the new engine, and any portrait shows on Past, Traits and review");
ok(play.includes("{PORTRAIT_ALT[p.professionId]}</figcaption>"), "the in-play card captions the alt text");
const madame = people.PROF_BY_ID.medium;
ok(madame.sample === "Madame Elise Vane" && madame.blurb === "A pale hand on her shoulder that the sitters insist is a trick of gaslight.", "her name and blurb are unchanged");
ok(src.includes("Starts with: Smelling Salts"), "the Calling card and the review sheet name the salts");

ok(src.includes('const VER = "1.347"'), "edition is 1.347");
ok(root.includes('const APP_NAME = "London Horror v1.347"'), "tab is 1.347");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.347"') && root.includes('g.displayVersion==="1."+"346"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.347 through 1.326");
ok(src.includes('v === "1." + "346"') && src.includes('v === "1." + "345"'), "loader keeps 1.346 and 1.345");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!book.includes("Starts with: Smelling Salts") && !book.includes("Spiritualist Medium"), "the booklet was not given the kit");

const salts = world.ITEMS.find((i) => i.id === "salts");
ok(salts?.name === "Smelling Salts" && salts.uses === 2 && salts.cost === 1 && salts.text === "Prevent the next Sanity loss of 2 or less.", "the salts are unchanged");
ok(madame.purse === 4 && madame.income === 2 && eng.professionXp(madame) === 2 && madame.start === "L-SB2", "purse, income, start XP and Borough Music Hall stay");
ok(madame.stats.STR === 4 && madame.stats.CHA === 6 && madame.stats.LOR === 6 && madame.stats.PER === 7 && madame.stats.INT === 5 && madame.stats.WIL === 7, "her stats are unchanged");
ok(madame.passives.map((p) => `${p.name}: ${p.text}`).join(" | ") === "The Quiet Sit: Rest restores 1 extra Sanity. | They Already Know You: Hired companions start at Bond 1.", "The Quiet Sit and They Already Know You stay");
ok(madame.rite.name === "The Other Voice" && madame.strength.text === "Shared Confidence also lifts your companion's spirit one step.", "The Other Voice and Shared Confidence stay");
ok(people.TRAITS.every((t) => t.calling !== "medium"), "she still uses the shared traits");

function seat(seed, id, past, traits, name) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  g = eng.draftStep(g, "temper");
  for (const t of traits) g = eng.draftTrait(g, t);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

for (const past of ["mesmer", "widowed"]) {
  const made = seat(20 + past.length, "medium", past, ["steady", "marked"], "Madame Elise Vane");
  const held = made.players[0].items.filter((i) => i.id === "salts");
  ok(held.length === 1 && held[0].uses === 2 && made.players[0].site === "L-SB2", `${past} starts with one Smelling Salts, 2 uses`);
}
const seated = seat(3, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
ok(seated.players[0].shillings === 6, `she still starts from purse 4s (${seated.players[0].shillings})`);

let dose = seat(4, "medium", "widowed", ["steady", "marked"], "Madame Elise Vane");
const before = dose.players[0].sanity;
dose = eng.useItem(dose, dose.players[0].items.findIndex((i) => i.id === "salts"));
ok(dose.players[0].flags.includes("salts") && dose.players[0].items.find((i) => i.id === "salts").uses === 1, "using the salts readies them and spends one use");
const card = cards.ENCOUNTERS.find((c) => c.title === "A Colour Not in the Catalogue");
const mark = dose.log.length;
eng.debugNextRoll("failure");
dose = eng.debugDrawEncounter(dose, card.id);
dose = eng.cast(dose, "A", false);
dose = eng.accept(dose);
const said = dose.log.slice(0, dose.log.length - mark).map((e) => e.text).join(" | ");
ok(dose.players[0].sanity === before && !dose.players[0].flags.includes("salts") && said.includes("Smelling salts prevent 1 Sanity"), `the salts prevent the next Sanity loss (${dose.players[0].sanity}/${before})`);

const old = seat(5, "medium", "mesmer", ["steady", "marked"], "Madame Elise Vane");
old.players[0].items = old.players[0].items.filter((i) => i.id !== "salts");
old.players[0].xp = 0;
old.displayVersion = "1.346";
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.players[0].items.every((i) => i.id !== "salts") && loaded.players[0].xp === 0 && loaded.version === 1, "a v1.346 Medium save gains no salts");

const siren = seat(6, "siren", "peer", ["steady", "marked"], "Miss Delphine Marsh");
ok(siren.players[0].items.every((i) => i.id !== "salts"), "the Siren starts with no salts");
const officer = seat(7, "officer", "of-topo", ["of-ground", "of-shock"], "Captain Rupert Ashdown");
ok(officer.players[0].items.every((i) => i.id !== "salts"), "the Officer starts with no salts");
const vicar = seat(8, "vicar", "missionary", ["steady", "marked"], "Rev. Arthur Pym");
ok(!people.PORTRAIT[vicar.players[0].professionId], "the Vicar still has no portrait");

const scholar = seat(9, "scholar", "disgraced", ["steady", "marked"], "Dr. Adelina Crowe");
ok(scholar.players[0].evidence.A === 1 && people.PROF_BY_ID.scholar.passives.some((p) => p.name === "Marginalia") && people.PROF_BY_ID.scholar.strength.id === "s_occult_A", "the Scholar still starts with 1 Arcane, Marginalia and the Occult strength");

ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.347", "new games show 1.347 and still save as version 1");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

await server.close();
if (fails) {
  console.error(`v1.347 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.347 check passed");
