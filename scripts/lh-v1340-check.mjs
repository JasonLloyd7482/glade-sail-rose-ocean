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
const engine = readFileSync("src/game/engine.ts", "utf8");
const css = readFileSync("src/styles.css", "utf8");
const REFUSAL = "You can't take this: A Band II Boon needs a Band II Bane.";
const ANCHOR_SLEEP = "You rest as usual. Safe Anchorage: you ride at anchor. No Night Roll tonight.";

ok(src.includes('const VER = "1.340"'), "edition is 1.340");
ok(root.includes('const APP_NAME = "London Horror v1.340"'), "tab is 1.340");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(root.includes('g.displayVersion==="1.340"') && root.includes('g.displayVersion==="1."+"339"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.340 through 1.326");
ok(src.includes('v === "1." + "339"') && src.includes('v === "1." + "326"'), "loader keeps 1.339 through 1.326");
ok(manual.MANUAL_PAGES.length === 8 && (book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet is 8 pages, each stamped from the edition");
ok(!/save slot|Overwrite Slot/i.test(book), "the booklet was not given a rule change");

const temper = src.slice(src.indexOf('d.step === "temper"'), src.indexOf('d.step === "train"'));
ok(temper.includes('refusedId === id && d.hint') && temper.indexOf("{t.text}") < temper.indexOf("d.hint"), "the refusal sits under the tapped card's description");
ok(!temper.includes('mt-3 text-sm text-copper">{d.hint}'), "the refusal is not printed again below the list");
ok((src.match(/loading="eager"/g) ?? []).length >= 3 && src.includes('fetchPriority="high"') && src.includes("#e7d7bc"), "creation portraits load eagerly on a parchment frame");
ok(src.includes("h-28 w-20") && src.includes("h-44 w-32") && src.includes("PORTRAIT_ALT[id]"), "portrait frames and alt text stay");
ok(css.includes("background: #1a120c") && css.includes(".lh-cabinet"), "the loaded cabinet frame is unchanged");

function born(seed, id, past, traits, name = "Typed Wren") {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, id);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, past);
  g = eng.draftStep(g, "temper");
  for (const t of traits) g = eng.draftTrait(g, t);
  return g;
}
function seat(seed, id, past, traits, name) {
  let g = born(seed, id, past, traits, name);
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}
function idsOf(g) {
  return eng.actions(g).map((a) => a.id);
}

let traits = eng.fresh(4);
traits = eng.patch(traits, { playerCount: 1 });
traits = eng.beginCreation(traits);
traits = eng.draftProf(traits, "apothecary");
traits = eng.draftBack(traits, "ap-porter");
traits = eng.draftStep(traits, "temper");
traits = eng.draftTrait(traits, "ap-name");
ok(traits.draft.hint === REFUSAL && !traits.draft.traitIds.includes("ap-name"), `the first tap of A Good Name refuses (${traits.draft.hint})`);
traits = eng.draftTrait(traits, "ap-batch");
ok(traits.draft.traitIds.includes("ap-batch") && !traits.draft.hint, "A Bad Batch is taken and the refusal clears");
traits = eng.draftTrait(traits, "ap-name");
ok(traits.draft.traitIds.includes("ap-batch") && traits.draft.traitIds.includes("ap-name") && !traits.draft.hint, "A Good Name is then taken, with no refusal");

let left = eng.fresh(5);
left = eng.patch(left, { playerCount: 1 });
left = eng.beginCreation(left);
left = eng.draftProf(left, "apothecary");
left = eng.draftStep(left, "temper");
left = eng.draftTrait(left, "ap-name");
left = eng.draftStep(left, "past");
ok(!left.draft.hint, "leaving Traits clears the refusal");
left = eng.draftStep(left, "temper");
ok(!left.draft.hint, "coming back does not reprint it");
left = eng.draftTrait(left, "ap-name");
left = eng.draftStep(left, "calling");
left = eng.draftProf(left, "");
ok(!left.draft.hint, "changing the Calling clears the refusal");

const captain = seat(6, "captain", "cp-prize", ["cp-gun", "cp-legs"], "Captain Josiah Keel");
const before = eng.actions(captain);
const order = idsOf(captain);
ok(order.indexOf("holding") + 1 === order.indexOf("rite") && order.indexOf("rite") + 1 === order.indexOf("confidence") && order.indexOf("confidence") + 1 === order.indexOf("pass"), `Safe Anchorage sits between Acquire a holding and Shared confidence (${order.join(", ")})`);
const rite = before.find((a) => a.id === "rite");
const conf = before.find((a) => a.id === "confidence");
ok(rite?.label === "Safe Anchorage" && rite.enabled && rite.detail === "1 hour, once an Act." && conf?.label === "Shared confidence" && conf.detail === "1 hour — raise Bond, once an Act." && conf.enabled, "the rite and Shared confidence keep their labels");
const alone = JSON.parse(JSON.stringify(captain));
alone.players[0].companion = null;
const lonely = eng.actions(alone).find((a) => a.id === "confidence");
ok(lonely?.label === "Shared confidence" && lonely.detail === "needs a companion" && !lonely.enabled, "without a companion the button still says it needs one");
const used = eng.doAction(captain, "rite");
const usedRite = eng.actions(used).find((a) => a.id === "rite");
const usedOrder = idsOf(used);
ok(usedRite?.label === "Used this Act" && !usedRite.enabled && usedOrder.indexOf("holding") + 1 === usedOrder.indexOf("rite") && usedOrder.indexOf("rite") + 1 === usedOrder.indexOf("confidence"), "Used this Act stays in the rite's place");

const inspector = seat(7, "inspector", "in-clerk", ["in-surgeon", "in-tunnel"], "Inspector Ada");
const yard = eng.actions(inspector);
const yardIds = yard.map((a) => a.id);
ok(yard.find((a) => a.id === "rite")?.label === "The Warrant" && yardIds.indexOf("holding") + 1 === yardIds.indexOf("rite") && yardIds.indexOf("rite") + 1 === yardIds.indexOf("confidence"), "the Inspector's rite sits in the same place");

ok(engine.includes("Night Rolls in a row without Terror rising:") && engine.includes("At 3, Paranoia starts.") && engine.includes("Paranoia ends when a Night Roll raises Terror.") && engine.includes(ANCHOR_SLEEP), "the v1.339 night lines are unchanged");
ok(app.TITLE_DELETE === "Delete this slot? The saved investigation will be gone." && (src.match(/\{TITLE_DELETE\}/g) ?? []).length === 2, "both Delete confirms still use the one sentence");
ok(app.filledSlotLine(1, "Ada · Day 1 · Act 1 · v1.339 · 9 Dec").startsWith("Slot 1 · "), "a filled row still starts with its slot");
ok(app.SLOT_HINT === "Choose a slot to continue, overwrite, or delete.", "the Save slots instruction is unchanged");
ok(app.saveSlot(null, [{ id: 1 }, { id: 2 }, { id: 3 }]) === null, "a full board still asks instead of writing");

const old = seat(8, "apothecary", "ap-porter", ["ap-unlicensed", "ap-latin"]);
old.displayVersion = "1.339";
old.players[0].xp = 4;
old.players[0].shillings = 4;
old.version = 1;
const loaded = eng.repairLoaded(JSON.parse(JSON.stringify(old)));
ok(loaded.version === 1 && loaded.players[0].xp === 4 && loaded.players[0].shillings === 4 && loaded.players[0].name === "Typed Wren", "a v1.339 save loads unchanged");
ok(eng.fresh(1).version === 1 && eng.fresh(1).displayVersion === "1.340", "new games show 1.340 and still save as version 1");
ok(people.PROF_BY_ID.captain.rite.name === "Safe Anchorage", "the rite's name is unchanged");

await server.close();
if (fails) {
  console.error(`v1.340 check failed: ${fails}`);
  process.exit(1);
}
console.log("v1.340 check passed");
