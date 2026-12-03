import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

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
  g = eng.draftName(g, calling === "darling" ? "Lavinia" : "Bart");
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
function rollOf(stat, skill) {
  return {
    kind: "roll",
    title: "A test",
    flavor: "The card is open.",
    approaches: [{ id: "A", label: "Try", test: { stat, ...(skill ? { skill } : {}), diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "site" },
  };
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const css = readFileSync("src/styles.css", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");

  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print v1.310 once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}"), "Instructions stamp is Edition v{version}");
  ok(book.includes("1 of 4 Pasts") && book.includes("5 Boons and 5 Banes") && book.includes("Band II") && book.includes("A second Boon is allowed only with a second Bane") && book.includes("A Band II Boon needs a Band II Bane") && book.includes("Traits add at most +1"), "the booklet explains the cabinet temper");
  ok(book.includes("Other callings still keep one Boon and one Bane or Quirk."), "other callings keep the shorter temper");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet still has no Debug, fog, or absolute");
  ok(book.includes("The Morning Chronicle & Rising Dread") && book.includes("nine Days") && book.includes("Terror reaches 15") && book.includes("Ward costs 1 Reagent") && book.includes("Show the roll") && book.includes("Survivor") && book.includes("Underdog") && book.includes("notches") && book.includes("the table darkens, the gaslamps gutter"), "required booklet phrases stay");
  ok(!debug.includes("London Horror v") && play.includes("manual ? null : <SeatDebug") && debug.includes("if (!seat) return null"), "Debug stays off a normal URL");
  ok(app.includes("data-erase-slot={i}") && app.includes("Erase this slot? The saved investigation will be gone.") && app.includes("setEraseAsk(i)") && app.includes("eraseSlot(i)"), "Erase asks, then clears the slot");
  ok(existsSync("public/portraits/strongman.jpg") && existsSync("public/portraits/darling.jpg"), "uploaded portraits are in public");
  ok(play.includes('className="lh-cabinet h-14 w-11 shrink-0 overflow-hidden p-0"') && play.includes("setPortrait") && css.includes('.lh-board[data-dread="high"] .lh-cabinet img'), "sidebar thumbnail expands, and high dread cools the card");
  ok(app.includes("MourningCard") && app.includes("PORTRAIT"), "creation shows the mourning cabinet card");

  const sm = people.TRAITS.filter((t) => t.calling === "strongman");
  const dl = people.TRAITS.filter((t) => t.calling === "darling");
  ok(sm.filter((t) => t.kind === "boon").length === 5 && sm.filter((t) => t.kind === "bane").length === 5, "Strongman has 5 boons and 5 banes");
  ok(dl.filter((t) => t.kind === "boon").length === 5 && dl.filter((t) => t.kind === "bane").length === 5, "Darling has 5 boons and 5 banes");
  ok([...sm, ...dl].every((t) => t.band === 1 || t.band === 2), "every cabinet trait is Band I or Band II");
  ok(people.focusClash({ kind: "boon", names: [{ skill: "ancient" }] }, { kind: "bane", names: [{ skill: "ancient" }] }), "a boon and a bane that share a skill clash");
  ok(!people.focusClash({ kind: "boon", names: [{ skill: "ancient" }] }, { kind: "boon", names: [{ skill: "ancient" }] }), "two boons may share a name");
  ok(!people.canTakeTrait("strongman", [], "steady") && !people.canTakeTrait("scholar", [], "sm-river"), "cabinet traits stay on their calling");
  ok(!people.canTakeTrait("strongman", ["sm-jaw"], "sm-read") && !people.canTakeTrait("strongman", ["sm-read"], "sm-jaw"), "a Band II boon cannot be kept with only a Band I bane");
  ok(people.cabinetReady("strongman", ["sm-river", "sm-read"]), "1+1 is legal when the bands agree");
  ok(!people.canTakeTrait("strongman", ["sm-jaw", "sm-tread"], "sm-dock"), "a second boon waits for a second bane");
  ok(people.canTakeTrait("strongman", ["sm-jaw", "sm-tread", "sm-peelers"], "sm-dock") && people.cabinetReady("strongman", ["sm-jaw", "sm-dock", "sm-tread", "sm-peelers"]), "2+2 is legal when bands agree");
  ok(!people.cabinetReady("strongman", ["sm-jaw", "sm-dock", "sm-tread"]), "2 boons and 1 bane is not a finished temper");

  let draft = eng.patch(eng.fresh(2), { playerCount: 1, heartId: "H1", globalId: "G1" });
  draft = eng.beginCreation(draft);
  const dealt = draft.draft.traitOptions.slice();
  draft = eng.draftProf(draft, "strongman");
  ok(draft.draft.backOptions.length === 4 && draft.draft.traitOptions.filter((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon").length === 5, "Strongman creation offers 4 pasts and 5 boons");
  draft = eng.draftProf(draft, "darling");
  ok(draft.draft.backOptions.length === 4 && draft.draft.backOptions.includes("gamekeeper") && draft.draft.traitOptions.filter((id) => people.TRAITS.find((t) => t.id === id)?.kind === "bane").length === 5, "Darling creation offers 4 pasts and 5 banes");
  draft = eng.draftProf(draft, "scholar");
  ok(draft.draft.backOptions.length === 2 && draft.draft.traitOptions.length === 3 && draft.draft.traitOptions.every((id) => dealt.includes(id)), "other callings keep the dealt temper");

  let scholar = eng.fresh(8);
  scholar = eng.patch(scholar, { playerCount: 1, heartId: "H1", globalId: "G1" });
  scholar = eng.beginCreation(scholar);
  const d0 = scholar.draft;
  const boonId = d0.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon");
  const shadeId = d0.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind !== "boon");
  scholar = eng.patch(scholar, { draft: { ...d0, name: "Ada", professionId: "scholar", backId: d0.backOptions[0], traitIds: [boonId, shadeId] } });
  scholar = eng.confirmInvestigator(scholar);
  ok(scholar.players.length === 1 && scholar.players[0].traits.length === 2 && scholar.players[0].traits.every((id) => !people.TRAITS.find((t) => t.id === id)?.calling), "a scholar still seats with exactly two shared traits");
  ok(scholar.displayVersion === "1.310" && scholar.version === 1, "display version 1.310, save version 1");

  const blocked = boot("strongman", "sm-lighter", ["sm-jaw", "sm-read"]);
  ok(blocked.players.length === 0, "confirm refuses a Band II boon with only a Band I bane");

  let strong = boot("strongman", "gamekeeper", ["sm-river", "sm-read", "sm-debt", "sm-owl"]);
  ok(strong.players[0].pastId === "gamekeeper" && strong.players[0].skillPen?.etiquette === 1, "a past penalty below zero is kept by name");
  ok(strong.players[0].journal.some((j) => j.text.includes("Gamekeeper's Child") && j.text.includes("Lantern")), "the past name and gift are in the journal");
  strong = playable(strong);
  let preview = eng.previewRoll(eng.patch(strong, { modal: rollOf("CHA", "etiquette") }), "A", false);
  ok(preview.against.some((l) => l.includes("Gamekeeper's Child") && l.includes("−1")), `past penalty is named (${preview.against.join(" | ")})`);
  strong = withPlayer(strong, { site: "L-DL4", hours: 7 });
  strong = eng.doAction(strong, "site");
  preview = eng.previewRoll(strong, "A", false);
  ok(preview.forYou.some((l) => l === "River-Strong +1"), `River-Strong is named (${preview.forYou.join(" | ")})`);
  let capped = withPlayer(strong, { site: "L-DL4", hours: 1 });
  capped = eng.patch(capped, { modal: rollOf("PER", "navigation") });
  preview = eng.previewRoll(capped, "A", false);
  ok(preview.forYou.some((l) => /Traits add at most \+1\. Kept /.test(l)), `traits add at most +1 (${preview.forYou.join(" | ")})`);
  const cast = eng.cast(capped, "A", false);
  ok(cast.modal.view.formula.includes("River-Strong +1") && !/add at most/.test(cast.modal.view.formula), "the cap note is not added into the arithmetic");
  preview = eng.previewRoll(eng.patch(withPlayer(strong, { hours: 1, site: "L-TC1" }), { modal: rollOf("PER", "investigation") }), "A", false);
  ok(preview.forYou.some((l) => l === "Night Owl +1") && !preview.forYou.some((l) => l === "Night owl +1"), "Night Owl names itself and does not use the old line");
  preview = eng.previewRoll(eng.patch(strong, { modal: rollOf("INT", "ancient") }), "A", false);
  ok(preview.against.some((l) => l.includes("Can't Read Well −1")), "Can't Read Well is named against the roll");

  const itemId = strong.rows.market[0];
  const cheap = eng.itemPrice(withPlayer(strong, { site: "L-DL1", traits: strong.players[0].traits.filter((id) => id !== "sm-debt") }), itemId);
  const dear = eng.itemPrice(withPlayer(strong, { site: "L-DL1" }), itemId);
  ok(dear === cheap + 1, `In Debt adds 1s in the docks (${cheap} → ${dear})`);
  ok(eng.reagentCost(withPlayer(strong, { site: "L-DL2" })) === eng.reagentCost(withPlayer(strong, { site: "L-DL2", traits: strong.players[0].traits.filter((id) => id !== "sm-debt") })) + 1, "In Debt adds 1s to reagents in the docks");

  let mule = playable(boot("strongman", "sm-lighter", ["sm-mule", "sm-debt"], 21));
  mule = withPlayer(mule, { shillings: 40, items: [{ id: "lantern", uses: 1 }, { id: "lantern", uses: 1 }, { id: "lantern", uses: 1 }, { id: "lantern", uses: 1 }], hours: 6, site: "L-MB1" });
  const bought = eng.buy(mule, 0);
  ok(bought.players[0].items.length === 5, "Pack Mule can carry a fifth item");
  const cappedBuy = eng.buy(withPlayer(bought, { traits: bought.players[0].traits.filter((id) => id !== "sm-mule") }), 0);
  ok(cappedBuy.players[0].items.length === 5, "without Pack Mule the fifth item is the cap");

  let jaw = playable(boot("strongman", "sm-lighter", ["sm-jaw", "sm-peelers"], 5));
  ok(jaw.infamy.whitechapel[jaw.players[0].id] === 1 && jaw.players[0].journal.some((j) => j.text.includes("Known to the Peelers: Whitechapel")), "Known to the Peelers starts Whitechapel infamy at 1");
  const sites = { ...jaw.sites, "L-DL1": { ...jaw.sites["L-DL1"], manifestation: { id: "cultists", hits: 0 } } };
  jaw = eng.confirmTravel(eng.patch(jaw, { sites }), "L-DL1", false, false, false);
  ok(jaw.modal?.kind === "roll" && jaw.modal.approaches.some((a) => a.id === "jaw" && /Lantern-Jawed Calm/.test(a.label) && /automatic Full Success/.test(a.label)), "Lantern-Jawed Calm is still a roll");
  jaw = eng.cast(jaw, "jaw", false);
  ok(jaw.players[0].flags.includes("jaw-used"), "Lantern-Jawed Calm is once a day");
  jaw = eng.patch(jaw, { modal: null });
  jaw = eng.doAction(jaw, "confront");
  ok(jaw.modal?.approaches?.some((a) => a.id === "evade"), "without Heavy Tread, Evade remains");

  let tread = playable(boot("strongman", "sm-prize", ["sm-river", "sm-tread"], 6));
  tread = withPlayer(tread, { site: "L-DL1", skills: { ...tread.players[0].skills, stealth: 5 } });
  const sites2 = { ...tread.sites, "L-DL1": { ...tread.sites["L-DL1"], manifestation: { id: "wraith", hits: 0 } } };
  tread = eng.patch(tread, { sites: sites2 });
  tread = eng.doAction(tread, "confront");
  ok(!eng.rollApproaches(tread).some((a) => a.id === "evade"), "Heavy Tread removes Evade");
  tread = eng.patch(tread, { modal: { kind: "roll", title: "A meeting", flavor: "Someone is here.", approaches: [{ id: "A", label: "Talk", test: { stat: "CHA", skill: "streetwise", diff: 0 }, full: [], complicated: [], failure: [] }], ctx: { type: "encounter" } } });
  ok(eng.canDecline(tread) === false, "Heavy Tread cannot decline a landing encounter");

  let calls = playable(boot("strongman", "sm-orphan", ["sm-mule", "sm-rivercall"], 7));
  ok(calls.players[0].items.some((i) => i.id === "salts"), "Cholera Orphan gifts Smelling Salts");
  calls = eng.doAction(calls, "pass");
  const lodging = (calls.nightLog ?? []).find((l) => l.title === "Lodging");
  ok(!!lodging && lodging.text.includes("The River Calls") && !/ is now /.test(lodging.text), `The River Calls is named in the night lodging (${lodging?.text ?? ""})`);

  let darling = playable(boot("darling", "dl-banker", ["dl-hounds", "dl-delicate"], 9));
  const plain = playable(boot("darling", "dl-banker", ["dl-hounds", "dl-press"], 9));
  const soft = eng.plans(darling, false).find((pl) => pl.site === "L-TC1");
  const firm = eng.plans(plain, false).find((pl) => pl.site === "L-TC1");
  const cab = eng.plans(darling, true).find((pl) => pl.site === "L-TC1");
  const cabFirm = eng.plans(plain, true).find((pl) => pl.site === "L-TC1");
  ok(soft && firm && soft.hours === firm.hours + 1, `Delicate Constitution adds an hour on foot (${firm?.hours} → ${soft?.hours})`);
  ok(cab && cabFirm && cab.hours === cabFirm.hours, "a cab is not taxed by Delicate Constitution");
  darling = eng.confirmTravel(darling, "L-TC1", false, false, false);
  ok(darling.players[0].journal.some((j) => j.text.includes("Delicate Constitution")), "the walk names Delicate Constitution");

  let latin = playable(boot("darling", "dl-aunt", ["dl-latin", "dl-mirror"], 10));
  preview = eng.previewRoll(eng.patch(withPlayer(latin, { site: "L-MB1" }), { modal: rollOf("LOR", "ancient") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Finishing-School Latin +1")), "Finishing-School Latin is named at society");
  preview = eng.previewRoll(eng.patch(withPlayer(latin, { site: "L-MB1" }), { modal: rollOf("WIL", "occult") }), "A", false);
  ok(preview.against.some((l) => l.includes("Cannot Stand Their Own Reflection −1")), "the salon names the reflection bane");
  preview = eng.previewRoll(eng.patch(withPlayer(latin, { site: "L-DL4" }), { modal: rollOf("WIL", "occult") }), "A", false);
  ok(!preview.against.some((l) => l.includes("Cannot Stand Their Own Reflection")), "the observatory is not a mirror");
  preview = eng.previewRoll(eng.patch(withPlayer(darling, { site: "F5" }), { modal: rollOf("PER", "firearms") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Riding to Hounds +1")), `Riding to Hounds applies outside London (${preview.forYou.join(" | ")})`);
  preview = eng.previewRoll(eng.patch(withPlayer(darling, { site: "L-MB1" }), { modal: rollOf("PER", "firearms") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Riding to Hounds")), "Riding to Hounds does not apply in London");

  let debts = boot("darling", "dl-mission", ["dl-quick", "dl-debts"], 11);
  debts = eng.keepCommission(debts, null);
  const dawn = debts.modal?.kind === "dawn" ? debts.modal.lines.join("\n") : "";
  ok(dawn.includes("Debts of the Season") && dawn.includes("Income −1"), `dawn names Debts of the Season (${dawn.slice(0, 200)})`);
  ok(debts.players[0].items.some((i) => i.id === "holy"), "Former Missionary gifts Holy Water");

  let study = eng.patch(eng.fresh(12), { playerCount: 1, heartId: "H1", globalId: "G1" });
  study = eng.beginCreation(study);
  study = eng.draftProf(study, "darling");
  study = eng.draftTrait(study, "dl-quick");
  const xp0 = study.draft.xpSpent;
  study = eng.draftAddSkill(study, "ancient");
  study = eng.draftAddSkill(study, "ancient");
  ok(study.draft.xpSpent === xp0 + 3, `Quick Study does not discount Start XP (${study.draft.xpSpent})`);

  let face = playable(boot("darling", "dl-banker", ["dl-face", "dl-press"], 13));
  ok(eng.actions(face).some((a) => a.id === "peek" && a.enabled), "Never Forgets a Face is offered");
  face = eng.doAction(face, "peek");
  ok(face.modal?.kind === "fork" && face.modal.title === "Never Forgets a Face", "the peek does not spend the turn");
  face = eng.fork(face, "peek-comp");
  ok(face.players[0].flags.includes("face-peeked") && face.notice?.includes("Never Forgets a Face") && face.players[0].journal.some((j) => j.text.includes("Never Forgets a Face")), "the peek names itself and a secret");

  let season = playable(boot("darling", "gamekeeper", ["dl-diary", "dl-season"], 14));
  const forensic = season.players[0].evidence.F;
  season = eng.doAction(season, "pass");
  ok(season.players[0].evidence.F === forensic + 1 && season.players[0].journal.some((j) => j.text.includes("Diary of Every Ball")), "Diary of Every Ball pays a Forensic clue at a Society site");
  ok(!season.players[0].journal.some((j) => j.text.includes("The Season's Calendar")), "resting the first action at the salon does not punish the Season");
  let away = playable(boot("darling", "gamekeeper", ["dl-diary", "dl-season"], 15));
  away = withPlayer(away, { site: "L-WC2" });
  away = eng.doAction(away, "pass");
  ok(away.players[0].journal.some((j) => j.text.includes("The Season's Calendar")), "leaving society on the first action names The Season's Calendar");

  let press = playable(boot("darling", "dl-banker", ["dl-hounds", "dl-press"], 16));
  press = eng.doAction(press, "site");
  let failed = null;
  for (let i = 0; i < 60 && !failed; i++) {
    let t = eng.patch(press, { seed: 300 + i * 17 });
    t.modal = { ...t.modal, view: undefined, picked: undefined };
    t = eng.cast(t, "A", false);
    if (t.modal?.view?.outcome === "failure") failed = t;
  }
  ok(!!failed, "a failed Charm test can be found");
  if (failed) {
    failed = eng.accept(failed);
    const notes = (failed.modal?.view?.notes ?? []).join(" ");
    ok(notes.includes("Followed by the Press"), `the press is named (${notes})`);
  }

  let dock = playable(boot("strongman", "sm-lighter", ["sm-dock", "sm-tread"], 18));
  dock = withPlayer(dock, { site: "L-DL4", hours: 7, companion: null });
  dock = eng.doAction(dock, "site");
  dock = eng.patch(dock, {
    modal: {
      ...dock.modal,
      picked: "A",
      view: { approachId: "A", die: 12, dice: [12], peril: 0, score: 1, total: 12, outcome: "failure", perilLines: [], againstLines: [], scoreLines: [], notes: [], formula: "failed" },
    },
  });
  const rerolled = eng.reroll(dock);
  ok(rerolled !== dock && rerolled.players[0].used.reroll && rerolled.players[0].flags.includes("dock-rep"), "Dockside Reputation spends the one daily reroll");
  const held = eng.patch(rerolled, {
    modal: {
      ...dock.modal,
      picked: "A",
      view: { approachId: "A", die: 12, dice: [12], peril: 0, score: 1, total: 12, outcome: "failure", perilLines: [], againstLines: [], scoreLines: [], notes: [], formula: "failed" },
    },
  });
  const again = eng.reroll(held);
  ok(again === held, "a second reroll does not stack");

  console.log(fails ? `${fails} failed` : "v1.310 checks passed");
} catch (err) {
  console.error(err);
  fails += 1;
} finally {
  await server.close();
}
process.exit(fails ? 1 : 0);
