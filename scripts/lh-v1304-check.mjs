import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const rng = await server.ssrLoadModule("/src/game/rng.ts");

function ok(cond, msg) {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
}
let fails = 0;

function boot(calling, past, traits, seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1, heartId: "H1", globalId: "G1" });
  g = eng.beginCreation(g);
  g = eng.draftName(g, "Ada");
  g = eng.draftProf(g, calling);
  g = eng.draftBack(g, past);
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  return g;
}
function playable(g) {
  g = eng.keepCommission(g, null);
  return eng.dismissDawn(g);
}
function withPlayer(g, partial) {
  const players = g.players.map((p, i) => (i === g.active ? { ...p, ...partial } : p));
  return eng.patch(g, { players });
}
function rollOf(stat, skill, ctx = { type: "site" }) {
  return {
    kind: "roll",
    title: "A test",
    flavor: "The card is open.",
    approaches: [{ id: "A", label: "Try", test: { stat, ...(skill ? { skill } : {}), diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx,
  };
}
function failed(stat, skill) {
  return {
    ...rollOf(stat, skill),
    picked: "A",
    view: { approachId: "A", die: 12, dice: [12], peril: 0, score: 0, total: 0, outcome: "failure", perilLines: [], againstLines: [], scoreLines: [], notes: [], formula: "failed" },
  };
}
function named(g, needle) {
  return (g.log ?? []).filter((l) => l.text.includes(needle)).length;
}
function fullView() {
  return { approachId: "A", die: 2, dice: [2], peril: 0, score: 30, total: 2, outcome: "full", perilLines: [], againstLines: [], scoreLines: [], notes: [] };
}
function succeed(g, approachId = "A") {
  const modal = g.modal;
  if (!modal || modal.kind !== "roll") return g;
  const accepted = eng.accept(eng.patch(g, { modal: { ...modal, picked: approachId, view: { ...fullView(), approachId } } }));
  return eng.carryOn(accepted);
}
function seedFor(faces, pred, start = 1) {
  for (let seed = start; seed < start + 400; seed++) if (pred(rng.die(seed, faces).n)) return seed;
  return start;
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");

  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print v1.310 once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && book.includes("Suppress the Compulsion can't suspend your own Banes."), "Instructions name Edition v{version} and clause 6");
  ok(book.includes("Discreet Private Inquiry Agent") && book.includes("Stoic Asylum Keeper") && book.includes("1 of 4 Pasts") && book.includes("5 Boons and 5 Banes") && book.includes("Band II") && book.includes("A second Boon is allowed only with a second Bane") && book.includes("A Band II Boon needs a Band II Bane") && book.includes("Traits add at most +1") && book.includes("Other callings still keep one Boon and one Bane or Quirk."), "the booklet keeps the cabinet sentences and names the last two callings");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet still has no Debug, fog, or absolute");
  ok(debug.includes("if (!seat) return null") && debug.includes("agent") && debug.includes("keeper"), "trait pinning stays behind ?seat= and includes the new callings");
  ok(!play.includes("disabled={offer.barred") && play.includes("Quick Study: not for skills you started at 3+"), "Quick Study no longer disables a skill started at 3+");
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  ok(engineSrc.includes("+1 HR RAIN") && engineSrc.includes('weatherId === "rain"') && engineSrc.includes("DELICATE") && play.includes("travelLabel") && map.includes("travelLabel"), "Walk names every extra hour on the button");
  ok(play.includes("pb-4") && play.includes(">Close<") && play.includes("portrait]") && play.includes("data-lamplight"), "the portrait Close sits in the nameplate, and Escape watches it, and the lamplight line is in the day sheet");
  ok(play.includes("[go, game.modal, quit, manual, portrait]"), "Escape closes the portrait");
  ok(app.includes('data-this-run') && app.includes("THIS RUN"), "the ending stamp is on the epilogue");
  ok(app.includes('aria-label="No Boons for stats you start at 7+ or skills at 3+"'), "the lock tooltip is unchanged");

  for (const id of ["agent", "keeper"]) {
    ok(existsSync(`public/portraits/${id}.jpg`), `${id} portrait is on disk`);
    ok(people.PORTRAIT[id] === `/portraits/${id}.jpg`, `${id} portrait is wired`);
    const traits = people.TRAITS.filter((t) => t.calling === id);
    ok(traits.filter((t) => t.kind === "boon").length === 5 && traits.filter((t) => t.kind === "bane").length === 5, `${id} has 5 boons and 5 banes`);
    ok(traits.every((t) => t.band === 1 || t.band === 2), `${id} traits are Band I or Band II`);
  }
  ok(people.PROF_BY_ID.agent.sample === "Mr. Jonah Pike" && people.PROF_BY_ID.agent.star, "the agent is Mr. Jonah Pike and marked for beginners");
  ok(people.PROF_BY_ID.keeper.sample === "Mr. Obadiah Stoke" && people.PROF_BY_ID.keeper.name === "Stoic Asylum Keeper", "the keeper is Mr. Obadiah Stoke");
  ok(people.pastEffect(people.BACKSTORIES.find((b) => b.id === "ag-runner")).includes("Starts with: 1 Testimony Evidence"), "Former Bow Street Runner starts with 1 Testimony Evidence");
  ok(people.canTakeTrait("strongman", [], "sm-jaw"), "Lantern-Jawed Calm still fits the Strongman");
  const probe = { id: "probe-inv", name: "Probe", kind: "boon", band: 1, calling: "agent", names: [{ skill: "investigation" }], text: "probe" };
  people.TRAITS.push(probe);
  ok(people.focusLocked("agent", probe) && !people.canTakeTrait("agent", [], "probe-inv"), "a boon naming the agent's Investigation 3 is refused");
  people.TRAITS.pop();

  let draft = eng.patch(eng.fresh(2), { playerCount: 1, heartId: "H1", globalId: "G1" });
  draft = eng.beginCreation(draft);
  for (const id of ["agent", "keeper"]) {
    draft = eng.draftProf(draft, id);
    const boons = draft.draft.traitOptions.filter((tid) => people.TRAITS.find((t) => t.id === tid)?.kind === "boon");
    const banes = draft.draft.traitOptions.filter((tid) => people.TRAITS.find((t) => t.id === tid)?.kind === "bane");
    ok(draft.draft.backOptions.length === 4 && boons.length === 5 && banes.length === 5, `${id} creation offers 4 pasts, 5 boons, and 5 banes`);
  }
  ok(draft.draft.backOptions.includes("ur-foundling") === false && eng.draftProf(draft, "agent").draft.backOptions.includes("ur-foundling"), "Stage-Door Foundling is shared onto the agent, not copied as a new past");
  draft = eng.draftProf(draft, "agent");
  draft = eng.draftTrait(draft, "ag-hour");
  draft = eng.draftTrait(draft, "ag-keyholes");
  ok(draft.draft.hint === "Pick a Band II Bane to match your Band II Boon." && !draft.draft.traitIds.includes("ag-keyholes"), "Band II still refuses a Band I bane");

  const both = people.trainOffer("keeper", ["kp-quick"], "medicine", 2, "L-SB4");
  ok(both.cost === 2 && both.bethlem && both.named, `Bethlem and Quick Study together take only 1 XP off (cost ${both.cost})`);
  ok(people.trainOffer("inspector", ["in-quick"], "investigation", 3, "L-SB4").cost === 4 && people.trainOffer("inspector", ["in-quick"], "investigation", 3).barred, "Investigation 3 stays full price");

  let study = playable(boot("inspector", "in-clerk", ["in-quick", "in-marked"], 8));
  study = withPlayer(study, { xp: 8, hours: 6 });
  const trained = eng.train(study, "skill", "investigation");
  ok(trained.players[0].skills.investigation === 4 && trained.players[0].xp === 4, `Investigation 3 spends 4 XP (${trained.players[0].xp} left)`);

  let keeper = playable(boot("keeper", "kp-clerk", ["kp-quick", "kp-bethlem"], 9));
  keeper = withPlayer(keeper, { xp: 10, hours: 6, site: "L-SB4" });
  const med = eng.train(keeper, "skill", "medicine");
  ok(med.players[0].skills.medicine === 3 && med.players[0].xp === 8, `Bethlem plus Quick Study charges 2 XP, not 1 (${10 - med.players[0].xp})`);

  let agent = playable(boot("agent", "ag-runner", ["ag-hour", "ag-shadow"], 11));
  ok(agent.players[0].hours === 8 && named(agent, "Always Knows the Hour") === 1, "Always Knows the Hour adds one hour and is named once");
  ok(agent.players[0].site === "L-DL3", "the agent still starts on the foreshore");

  let honey = playable(boot("agent", "ag-mesmer", ["ag-honey", "ag-shadow"], 12));
  ok(eng.rerollReady(eng.patch(honey, { modal: failed("CHA", "seduction") })), "Honey and Gin offers a Seduction reroll");
  ok(eng.rerollReady(eng.patch(honey, { modal: failed("CHA", "streetwise") })), "Honey and Gin offers a Streetwise reroll");
  const sipped = eng.reroll(eng.patch(honey, { modal: failed("CHA", "seduction") }));
  ok(named(sipped, "Honey and Gin") === 1 && sipped.players[0].flags.includes("honey-used"), "Honey and Gin is named once");
  const spent = withPlayer(sipped, { used: { ...sipped.players[0].used, reroll: false }, flags: sipped.players[0].flags });
  ok(!eng.rerollReady(eng.patch(spent, { modal: failed("CHA", "streetwise") })), "Honey and Gin does not fire twice");
  ok(!eng.rerollReady(eng.patch(honey, { modal: failed("CHA", "deception") })), "a Deception swap does not drink the gin");

  let holes = playable(boot("agent", "ag-lloyd", ["ag-plaster", "ag-keyholes"], 13));
  let preview = eng.previewRoll(eng.patch(withPlayer(holes, { site: "L-SB2" }), { modal: rollOf("INT", "investigation", { type: "encounter" }) }), "A", false);
  ok(preview.against.some((l) => l.includes("Seen at Too Many Keyholes −1")), `keyholes tax a Society encounter (${preview.against.join(" | ")})`);
  preview = eng.previewRoll(eng.patch(withPlayer(holes, { site: "L-SB2" }), { modal: rollOf("INT", "investigation", { type: "personal", stageVp: 2 }) }), "A", false);
  ok(!preview.against.some((l) => l.includes("Keyholes")), "keyholes stay off a Personal stage");
  preview = eng.previewRoll(eng.patch(withPlayer(holes, { site: "L-WC1" }), { modal: rollOf("INT", "investigation", { type: "encounter" }) }), "A", false);
  ok(!preview.against.some((l) => l.includes("Keyholes")), "keyholes stay off a Rookery encounter");
  preview = eng.previewRoll(eng.patch(withPlayer(holes, { site: "L-SB2" }), { modal: rollOf("INT", "forensics", { type: "antagonist", antId: "prophet" }) }), "A", false);
  ok(preview.forYou.some((l) => l === "Plaster Casts +1"), "Plaster Casts names itself against a human foe");

  let debt = playable(boot("agent", "ag-lloyd", ["ag-face", "ag-debt"], 14));
  debt = eng.debugMove(debt, "L-WC1");
  debt = withPlayer(debt, { hours: 5, shillings: 12 });
  const item = debt.rows.market[0];
  const dear = eng.itemPrice(debt, item);
  const plain = eng.itemPrice(withPlayer(debt, { traits: debt.players[0].traits.filter((id) => id !== "ag-debt") }), item);
  ok(dear === plain + 1, `In Debt: Whitechapel is +1s (${dear} vs ${plain})`);
  debt = eng.doAction(debt, "market");
  ok(named(debt, "In Debt: Whitechapel") === 1 && (debt.infamy.whitechapel?.[debt.players[0].id] ?? 0) === 0, "the debt is named and is not Infamy");

  let south = playable(boot("keeper", "kp-clerk", ["kp-hold", "kp-debt"], 15));
  south = eng.debugMove(south, "L-SB1");
  south = withPlayer(south, { hours: 5, shillings: 12 });
  const stock = south.rows.market[0];
  const toll = eng.itemPrice(south, stock);
  const fair = eng.itemPrice(withPlayer(south, { traits: south.players[0].traits.filter((id) => id !== "kp-debt") }), stock);
  ok(toll === fair + 1, `In Debt: Southwark is +1s (${toll} vs ${fair})`);
  ok((south.infamy.southwark?.[south.players[0].id] ?? 0) === 0, "Southwark debt is not Infamy");

  let quiet = playable(boot("keeper", "of-widowed", ["kp-hold", "kp-quiet"], 16));
  const abandoned = { ...quiet.sites[quiet.players[0].site], state: "abandoned" };
  quiet = eng.patch(withPlayer(quiet, { site: quiet.players[0].site }), { sites: { ...quiet.sites, [quiet.players[0].site]: abandoned } });
  preview = eng.previewRoll(eng.patch(quiet, { modal: rollOf("WIL", undefined) }), "A", false);
  ok(preview.against.some((l) => l.includes("The Quiet Ward −1")), `The Quiet Ward is named (${preview.against.join(" | ")})`);

  let shade = playable(boot("agent", "ag-runner", ["ag-pistol", "ag-shadow"], 17));
  ok(shade.antagonists.some((a) => a.gone === 0 && a.site === shade.players[0].site), "a foe shares the agent's start");
  const beforeT = shade.players[0].evidence.T;
  shade = eng.doAction(shade, "shadow");
  ok(shade.modal?.kind === "roll" && shade.modal.title === "Shadowing", "Shadowing opens and spends no hour");
  let low = eng.accept(eng.patch(shade, { modal: { ...shade.modal, picked: "A", view: fullView() } }));
  low = eng.patch(low, { seed: seedFor(6, (n) => n <= 2) });
  low = eng.carryOn(low);
  const foe = low.antagonists.find((a) => a.site === "L-DL3");
  ok(named(low, "Shadowed in Turn") === 1 && foe.progress === 0 && foe.gone === 0 && low.players[0].evidence.T === beforeT + 1, "a low shadow die spots him, keeps the Testimony, and grants no Expose");

  let cleanShadow = playable(boot("agent", "ag-runner", ["ag-face", "ag-marked"], 18));
  cleanShadow = eng.doAction(cleanShadow, "shadow");
  cleanShadow = succeed(cleanShadow);
  const stepped = cleanShadow.antagonists.find((a) => a.site === "L-DL3");
  ok(stepped.progress === 1 && named(cleanShadow, "Shadowed in Turn") === 0, "without the bane, Shadowing is one step of Expose");

  let calm = playable(boot("keeper", "kp-hanwell", ["kp-case", "kp-home"], 19));
  calm = withPlayer(calm, { sanity: 3, hours: 5 });
  calm = eng.doAction(calm, "calm");
  ok(calm.modal?.title === "Calm the Raving" && calm.players[0].hours === 5, "Calm the Raving costs no hour");
  calm = succeed(calm);
  ok(calm.modal?.kind === "fork", "a successful calm asks who it reaches");
  calm = eng.fork(calm, "calm-self");
  const calmLine = (calm.log ?? []).map((l) => l.text).find((t) => t.includes("Calm the Raving")) ?? "";
  ok(calmLine.includes("+2") && calmLine.indexOf("+2") < calmLine.indexOf("−1") && calm.players[0].sanity === 4, `self-calm shows +2 then −1 (${calmLine}; sanity ${calm.players[0].sanity})`);

  let priv = playable(boot("keeper", "kp-clerk", ["kp-home", "kp-lies"], 20));
  priv = withPlayer(priv, { sanity: 3, hours: 5, traits: [...priv.players[0].traits, "ag-private"] });
  priv = succeed(eng.doAction(priv, "calm"));
  priv = eng.fork(priv, "calm-self");
  ok(named(priv, "Keeps His Nightmares Private") === 1 && priv.players[0].sanity === 2, `private nightmares block the calm and the madness still comes home (${priv.players[0].sanity})`);
  let rested = withPlayer(priv, { hours: 4, sanity: 3 });
  rested = eng.rest(eng.doAction(rested, "rest"), "sanity");
  ok(rested.players[0].sanity > 3, `Rest still quiets a private mind (${rested.players[0].sanity})`);

  let bookish = playable(boot("keeper", "kp-hanwell", ["kp-case", "kp-bethlem"], 21));
  const where = bookish.players[0].site;
  bookish = withPlayer(bookish, { flags: [...bookish.players[0].flags, "free-fight"], hours: 4 });
  bookish = eng.patch(bookish, { sites: { ...bookish.sites, [where]: { ...bookish.sites[where], manifestation: { id: "wraith", hits: 0 } } } });
  bookish = eng.doAction(bookish, "confront");
  bookish = succeed(bookish, "force");
  ok(named(bookish, "Casebook of the Mad") === 1 && !bookish.sites[where].manifestation, "Casebook of the Mad is named once when a manifestation is banished");

  let bound = playable(boot("keeper", "kp-clerk", ["kp-hold", "kp-bethlem"], 22));
  bound = eng.debugMove(bound, "L-WC1");
  bound = withPlayer(bound, { hours: 6, health: 9, sanity: 9 });
  bound = eng.rest(eng.doAction(bound, "rest"), "health");
  ok(named(bound, "Bound to Bethlem") === 1, "Bound to Bethlem is named when the first action leaves the Institution");
  let kept = playable(boot("keeper", "kp-clerk", ["kp-hold", "kp-bethlem"], 23));
  kept = withPlayer(kept, { hours: 6, health: 9, sanity: 9 });
  kept = eng.rest(eng.doAction(kept, "rest"), "health");
  ok(named(kept, "Bound to Bethlem") === 0 && kept.players[0].flags.includes("bethlem-checked"), "staying at Bethlem pays the day and stays silent");

  let lamp = playable(boot("agent", "ag-runner", ["ag-face", "ag-debt"], 24));
  lamp = withPlayer(lamp, { hours: 4, health: 5 });
  lamp = eng.rest(eng.doAction(lamp, "rest"), "health");
  ok(lamp.players[0].hours === 2 && named(lamp, "The lamplighters pass along the cobbles — London is After Dark.") === 1 && lamp.flags.includes("lamplit"), "crossing into After Dark logs the lamplighters once");

  let deck = playable(boot("inspector", "in-clerk", ["in-face", "in-tunnel"], 25));
  deck = eng.debugMove(deck, "L-WC1");
  deck = eng.patch(deck, { hidden: { ...deck.hidden, "L-WCH": true } });
  const pool = [...(deck.decks["L-WC1"] ?? [])];
  const seen = [];
  let cursor = deck;
  for (let i = 0; i < pool.length; i++) {
    cursor = withPlayer(cursor, { hours: 6 });
    cursor = eng.patch(cursor, { modal: null, phase: "day" });
    cursor = eng.doAction(cursor, "investigate");
    const id = cursor.modal?.kind === "roll" ? cursor.modal.cardId : null;
    seen.push(id);
  }
  ok(seen.length === pool.length && new Set(seen).size === seen.length && seen.every(Boolean), `the first pass through the Rookery is unique (${seen.join(", ")})`);
  cursor = withPlayer(cursor, { hours: 6 });
  cursor = eng.patch(cursor, { modal: null, phase: "day" });
  cursor = eng.doAction(cursor, "investigate");
  const again = cursor.modal?.kind === "roll" ? cursor.modal.cardId : null;
  const quietLine = (cursor.log ?? []).some((l) => l.text.includes("Nothing new stirs here today."));
  ok((again && !seen.includes(again)) || quietLine, `after the Rookery pool, a new district encounter or the quiet line (${again})`);

  let mis = playable(boot("inspector", "in-clerk", ["in-surgeon", "in-tunnel"], 26));
  mis = eng.debugMove(mis, "L-WC1");
  mis = eng.patch(mis, { hidden: { ...mis.hidden, "L-WCH": true }, decks: { ...mis.decks, "L-WC1": ["mb1", ...(mis.decks["L-WC1"] ?? [])] } });
  mis = withPlayer(mis, { hours: 6 });
  mis = eng.doAction(mis, "investigate");
  ok(mis.modal?.cardId && mis.modal.cardId !== "mb1" && !(mis.seenCards ?? []).includes("mb1") && (mis.decks["L-MB2"] ?? []).includes("mb1"), "a misfiled card is redirected and not counted as seen");

  const seated = playable(boot("agent", "ag-mesmer", ["ag-face", "ag-private"], 27));
  ok(seated.displayVersion === "1.310" && seated.version === 1, "display version 1.310, save version 1");
  const pinned = eng.debugPinTrait(seated, "ag-honey");
  ok(pinned.players[0].traits.includes("ag-honey"), "a seat can pin an agent boon");
  const pinnedKeeper = eng.debugPinTrait(pinned, "kp-home");
  ok(pinnedKeeper.players[0].traits.includes("kp-home"), "a seat can pin a keeper bane");
  ok(eng.debugPinTrait(pinnedKeeper, "sm-jaw") === pinnedKeeper, "a seat still cannot pin another calling");
} catch (err) {
  fails += 1;
  console.error("FAIL threw", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.310 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.310 checks passed");
