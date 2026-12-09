import { readFileSync } from "node:fs";
import { createServer } from "vite";

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => (memory.has(key) ? memory.get(key) : null),
  setItem: (key, value) => memory.set(key, String(value)),
  removeItem: (key) => memory.delete(key),
};
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: { setAttribute() {}, getAttribute: () => "", removeAttribute() {} } };
globalThis.window = { location: { search: "?seat=kai" }, addEventListener() {}, removeEventListener() {} };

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
const SMUGGLER = "The Smuggler you were making can no longer be finished. Start a new investigator from the beginning.";
const WARN = "Overwrite Slot 3 (Captain Josiah Keel, Act 1)? The one in the slot will be gone.";

ok(src.includes('const VER = "1.336"'), "edition is 1.336");
ok(root.includes('const APP_NAME = "London Horror v1.336"'), "tab is 1.336");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.336"') && root.includes('g.displayVersion==="1."+"335"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.336 through 1.326");
ok(src.includes('v === "1." + "335"') && src.includes('v === "1." + "334"'), "loader keeps 1.335 and 1.334");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!/save slot|Overwrite Slot|saving/i.test(book), "the booklet does not describe saving, so nothing was added");
ok(!src.includes("Overwrite this investigation?"), "the old overwrite sentence is gone");
ok(app.overwriteLine("Captain Josiah Keel", 1, 3) === WARN, "slot 3 warning names the captain and the act");
ok(eng.shownName("captain", "Captain Silas " + "Dunmore") === "Captain Josiah Keel", "the warning name is the renamed captain");

const full = [{ id: "one" }, { id: "two" }, { id: "three" }];
const before = JSON.stringify(full);
ok(app.saveSlot(1, full) === 1, "a game with its own slot returns that slot");
ok(app.saveSlot(null, full) === null && app.emptySlot(full) === null, "three full slots ask instead of falling back to slot 1");
ok(JSON.stringify(full) === before, "choosing ask writes nothing");
const hole = [{ id: "one" }, { id: "two" }, null];
ok(app.emptySlot(hole) === 2 && app.saveSlot(null, hole) === 2, "the first empty slot is used, and a deleted slot 3 is that slot");
const saveFn = src.slice(src.indexOf("const saveAndReturn"), src.indexOf("if (view === \"title\" && manual)"));
const newFn = src.slice(src.indexOf("const startNew"), src.indexOf("const freshSlot"));
ok(saveFn.indexOf("if (index === null)") >= 0 && saveFn.indexOf("if (index === null)") < saveFn.indexOf("next[index] ="), "save-and-return stops before writing when every slot is full");
ok(saveFn.includes("setPendingSave(true)") && saveFn.includes("showSlots()"), "save-and-return opens Save slots");
ok(newFn.includes("emptySlot") && newFn.includes("showSlots()") && !newFn.includes("eraseSlot"), "start-a-new-game opens Save slots and does not clear a slot first");
ok(src.includes("pendingSave && dawnBegun(game)") && src.includes("next[i] = { game: stamped"), "Overwrite is what writes, and only into the chosen slot");

function born(seed, id, past, traits) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, "Typed");
  g = eng.draftBack(g, past);
  for (const t of traits) g = eng.draftTrait(g, t);
  return eng.confirmInvestigator(g);
}
function seat(seed, id, past, traits) {
  let g = born(seed, id, past, traits);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

let loan = seat(3, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
loan.season = "banks";
loan.players[0].site = "L-TC1";
const purse = loan.players[0].shillings;
const xp = loan.players[0].xp;
loan.modal = {
  kind: "roll",
  title: "Threadneedle Street",
  flavor: "",
  approaches: [{ id: "B", label: "Take the quiet loan", full: [{ op: "loan" }], complicated: [], failure: [] }],
  ctx: { type: "site" },
};
let fixed = eng.repairLoaded(JSON.parse(JSON.stringify(loan)));
ok(fixed.modal.loanOffer?.gain === 9 && fixed.modal.loanOffer?.owed === 12 && fixed.modal.loanOffer?.due === 6, "an open offer with no terms stores the banks table");
ok(eng.listedStakes(fixed, fixed.players[0], fixed.modal.approaches[0]) === "Repay 12s or lose 6 VP", "the offer reads Repay 12s or lose 6 VP");
delete fixed.season;
const kept = eng.repairLoaded(JSON.parse(JSON.stringify(fixed)));
ok(kept.modal.loanOffer?.gain === 9 && kept.modal.loanOffer?.owed === 12 && kept.modal.loanOffer?.due === 6, "a second load, after Season None, keeps the stored terms");
ok(eng.listedStakes(kept, kept.players[0], kept.modal.approaches[0]) === "Repay 12s or lose 6 VP", "Season None does not rewrite the offer");
ok(kept.players[0].shillings === purse && kept.players[0].xp === xp, "load does not recalculate purse or experience");
let took = eng.cast(kept, "B", false);
took = eng.accept(took);
ok(took.players[0].shillings === purse + 9 && took.players[0].loan === 12 && took.players[0].loanDue === 6, `accept pays 9s and owes 12s (${took.players[0].shillings}, ${took.players[0].loan})`);

let stamped = seat(5, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
stamped.season = "banks";
stamped.players[0].site = "L-TC1";
stamped.modal = {
  kind: "roll",
  title: "Threadneedle Street",
  flavor: "",
  approaches: [{ id: "B", label: "Take the quiet loan", full: [{ op: "loan" }], complicated: [], failure: [] }],
  ctx: { type: "site" },
  loanOffer: { gain: 6, owed: 8, due: 4 },
};
const left = eng.repairLoaded(JSON.parse(JSON.stringify(stamped)));
ok(left.modal.loanOffer?.gain === 6 && left.modal.loanOffer?.owed === 8 && left.modal.loanOffer?.due === 4, "stored terms are left alone");

const old = born(4, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
old.displayVersion = "1.335";
old.players[0].xp = 4;
old.players[0].shillings = 4;
old.screen = "play";
old.version = 1;
const loadedOld = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loadedOld.version === 1 && loadedOld.players[0].xp === 4 && loadedOld.players[0].shillings === 4 && loadedOld.displayVersion === "1.335", "a v1.335 save loads unchanged and the save version stays 1");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.336", "new games show 1.336 and still save as version 1");
ok(people.PROF_BY_ID.apothecary.purse === 8 && people.PROF_BY_ID.apothecary.income === 3 && eng.professionXp(people.PROF_BY_ID.apothecary) === 2, "apothecary purse, income and start XP stay");
ok(people.PROF_BY_ID.smuggler.purse === 6 && eng.professionXp(people.PROF_BY_ID.smuggler) === 2, "smuggler purse and start XP stay");

function hold(professionId, version, name) {
  return {
    seat: "kai",
    view: "table",
    count: 1,
    heart: "H1",
    global: "G1",
    stars: false,
    game: { version: 1, displayVersion: version, screen: "create", sites: {}, draft: { professionId, name } },
  };
}
memory.set("londonhorror.draft.v1.kai", JSON.stringify({ slots: [hold("smuggler", "1.331", "Old Nell"), hold("captain", "1.335", "Draft Typed"), null] }));
memory.set("londonhorror.draft-notice.v1.ada", JSON.stringify({ slots: [null, null, null], title: "Ada's notice" }));
const drafts = app.readDrafts();
ok(drafts[0] === null && drafts[1]?.game?.draft?.name === "Draft Typed", "the smuggler draft drops and the captain draft remains");
ok(app.readDraftNotice()[0] === SMUGGLER && app.readDraftNotice()[1] === null && app.readDraftNotice()[2] === null, "the notice is stored on this seat, in the emptied slot");
ok(app.readDraftNotice()[0] === SMUGGLER, "a later read, as on reload, still has the notice");
ok(src.includes('view === "title"') && src.includes("data-smuggler-draft") && (src.match(/data-smuggler-draft/g) ?? []).length === 2, "the title prints the notice, and Save slots prints it only in the row");
app.clearDraftNotice();
ok(app.readDraftNotice().every((n) => !n) && app.readDraftTitle() === null, "starting or resuming clears this seat's notice");
ok(memory.get("londonhorror.draft-notice.v1.ada")?.includes("Ada's notice"), "another seat's notice is untouched");

await server.close();
if (fails) {
  console.error(`v1.336 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.336 check passed");
