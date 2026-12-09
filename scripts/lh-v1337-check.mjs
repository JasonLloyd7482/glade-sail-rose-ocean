import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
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
const body = "Mrs. Nell Tarrant · Day 1 · Act 1 · v1.336 · 9 Dec";

ok(src.includes('const VER = "1.337"'), "edition is 1.337");
ok(root.includes('const APP_NAME = "London Horror v1.337"'), "tab is 1.337");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.337"') && root.includes('g.displayVersion==="1."+"336"'), "boot keeps 1.337 and 1.336");
ok(src.includes('v === "1." + "336"'), "loader keeps 1.336");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!/save slot|Overwrite Slot/i.test(book), "the booklet does not describe saving, so nothing was added");

ok(app.filledSlotLine(1, body) === `Slot 1 · ${body}`, "a filled row starts with its slot number");
ok(app.filledSlotLine(1, body).startsWith("Slot 1 · "), "the warning's Slot 1 matches the row");
ok(src.includes("`Slot ${i + 1} · empty`"), "empty rows stay Slot n · empty");
ok((src.match(/Choose a slot to continue, overwrite, or delete\./g) ?? []).length === 1, "the instruction line is one sentence");
const board = src.slice(src.indexOf("function SlotBoard"));
ok(board.indexOf("{SLOT_HINT}") >= 0 && board.indexOf("{SLOT_HINT}") < board.indexOf("slots.map((rec, i)"), "the instruction sits above the rows");
ok(app.overwriteLine("Captain Josiah Keel", 1, 1) === "Overwrite Slot 1 (Captain Josiah Keel, Act 1)? The one in the slot will be gone.", "the overwrite warning still names the slot");

ok(app.TITLE_DELETE === "Delete this slot? The saved investigation will be gone.", "the Title confirm says Delete");
ok(!src.includes(">Erase<") && !src.includes("Erase this slot"), "Erase is not a Title or Save slots label");
ok(src.includes(">Delete<") && src.includes("Delete this slot? It stays empty, and it will not appear in another slot."), "Save slots Delete is unchanged");

ok(app.draftSlotLine(2, people.PROF_BY_ID.captain.name) === "Slot 2 · Draft · Cursed Naval Captain", "a Captain draft names the Calling");
ok(!app.draftSlotLine(2, people.PROF_BY_ID.captain.name).includes("Draft Typed"), "the typed name is not on the Save slots draft row");
ok(app.draftSlotLine(1, "") === "Slot 1 · Draft · Unnamed" && app.draftSlotLine(3, undefined) === "Slot 3 · Draft · Unnamed", "a draft with no Calling reads Unnamed");
ok(src.includes("Resume Slot ${i + 1} · ${investigatorName(drafts[i])}"), "the Title resume button still uses the typed name");

const full = [{ id: 1 }, { id: 2 }, { id: 3 }];
ok(app.saveSlot(1, full) === 1 && app.saveSlot(null, full) === null && app.emptySlot(full) === null, "a full board still asks instead of writing");
ok(app.emptySlot([{ id: 1 }, { id: 2 }, null]) === 2, "an empty slot 3 is still the first empty slot");

function born() {
  let g = eng.fresh(2);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, "apothecary");
  g = eng.draftName(g, "Typed Wren");
  g = eng.draftBack(g, "ap-porter");
  g = eng.draftTrait(g, "ap-unlicensed");
  g = eng.draftTrait(g, "ap-latin");
  return eng.confirmInvestigator(g);
}
const old = born();
old.displayVersion = "1.336";
old.players[0].xp = 4;
old.players[0].shillings = 4;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].name === "Typed Wren" && loaded.players[0].xp === 4 && loaded.players[0].shillings === 4, "a v1.336 save loads unchanged, typed name kept");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.337", "new games show 1.337 and still save as version 1");

await server.close();
if (fails) {
  console.error(`v1.337 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.337 check passed");
