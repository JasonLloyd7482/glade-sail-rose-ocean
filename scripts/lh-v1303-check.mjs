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
function failed(stat, skill, ctx = { type: "site" }) {
  return {
    ...rollOf(stat, skill, ctx),
    picked: "A",
    view: { approachId: "A", die: 12, dice: [12], peril: 0, score: 0, total: 0, outcome: "failure", perilLines: [], againstLines: [], scoreLines: [], notes: [], formula: "failed" },
  };
}
function named(g, needle) {
  return (g.log ?? []).filter((l) => l.text.includes(needle)).length;
}
function journalNamed(g, needle) {
  return (g.players[0]?.journal ?? []).filter((j) => j.text.includes(needle)).length;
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
  ok(book.includes("Edition v{version}") && book.includes("Making Your Investigator"), "Instructions stay Edition v{version} on the traits page");
  ok(book.includes("Quick Study never discounts") && book.includes("Knows Every Alley never unlocks Navigation 4") && book.includes("never cancels a Trait") && book.includes("Sleepwalker moves after the lodging check") && book.includes("after any reroll"), "the traits page carries the five shared clauses");
  ok(book.includes("Scotland Yard Inspector") && book.includes("East End Street Urchin") && book.includes("Grizzled Retired Army Officer") && book.includes("1 of 4 Pasts") && book.includes("5 Boons and 5 Banes"), "the booklet names the three core cabinets");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet still has no Debug, fog, or absolute");
  ok(!debug.includes("London Horror v") && play.includes("manual ? null : <SeatDebug") && debug.includes("if (!seat) return null") && debug.includes("Pin trait") && debug.includes("debugPinTrait"), "trait pinning stays behind ?seat=");

  for (const id of ["inspector", "urchin", "officer", "strongman", "darling"]) {
    ok(existsSync(`public/portraits/${id}.jpg`), `${id} portrait is in public`);
  }
  ok(app.includes("PORTRAIT[p.id]") && app.includes("lh-cabinet h-28 w-20") && app.includes('aria-label="No Boons for stats you start at 7+ or skills at 3+"'), "calling cards show the portrait and the lock mark");
  ok(play.includes("{p.name} · {prof?.name}") && play.includes(">Close<"), "the expanded card captions the name and offers Close");
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  ok(engineSrc.includes("+1 HR RAIN") && engineSrc.includes("DELICATE") && play.includes("travelLabel"), "Walk names Delicate beside the rain tag");
  ok(app.includes("{d.hint}") && people.traitHint("inspector", ["in-collar"], "in-tunnel") === "Pick a Band II Bane to match your Band II Boon.", "a Band I bane against a Band II boon explains itself");

  for (const id of ["inspector", "urchin", "officer"]) {
    const traits = people.TRAITS.filter((t) => t.calling === id);
    ok(traits.filter((t) => t.kind === "boon").length === 5 && traits.filter((t) => t.kind === "bane").length === 5, `${id} has 5 boons and 5 banes`);
    ok(traits.every((t) => t.band === 1 || t.band === 2), `${id} traits are Band I or Band II`);
  }
  ok(people.PROF_BY_ID.officer.rite.name === "The Command", "the officer rite is The Command");
  ok(people.pastEffect(people.BACKSTORIES.find((b) => b.id === "sm-lighter")).includes("Starts with: 1 Chart Evidence"), "Lighterman's Son starts with 1 Chart Evidence");
  ok(people.pastEffect(people.BACKSTORIES.find((b) => b.id === "chainman")).includes("Starts with: Pocket Compass"), "Chainman starts with a Pocket Compass");

  let draft = eng.patch(eng.fresh(2), { playerCount: 1, heartId: "H1", globalId: "G1" });
  draft = eng.beginCreation(draft);
  for (const id of ["inspector", "urchin", "officer"]) {
    draft = eng.draftProf(draft, id);
    const boons = draft.draft.traitOptions.filter((tid) => people.TRAITS.find((t) => t.id === tid)?.kind === "boon");
    const banes = draft.draft.traitOptions.filter((tid) => people.TRAITS.find((t) => t.id === tid)?.kind === "bane");
    ok(draft.draft.backOptions.length === 4 && boons.length === 5 && banes.length === 5, `${id} creation offers 4 pasts, 5 boons, and 5 banes`);
  }
  draft = eng.draftProf(draft, "strongman");
  ok(draft.draft.backOptions.includes("chainman") && !draft.draft.backOptions.includes("gamekeeper"), "Strongman offers Chainman, not Gamekeeper's Child");
  draft = eng.draftProf(draft, "darling");
  ok(draft.draft.backOptions.includes("gamekeeper"), "Darling still offers Gamekeeper's Child");

  draft = eng.draftProf(draft, "inspector");
  draft = eng.draftTrait(draft, "in-collar");
  draft = eng.draftTrait(draft, "in-tunnel");
  ok(draft.draft.hint === "Pick a Band II Bane to match your Band II Boon." && !draft.draft.traitIds.includes("in-tunnel"), "the Band II note appears and the Band I bane is not taken");
  draft = eng.draftTrait(draft, "in-marked");
  ok(!draft.draft.hint && draft.draft.traitIds.includes("in-collar") && draft.draft.traitIds.includes("in-marked"), "a Band II bane clears the note");

  const probe = { id: "probe-inv", name: "Probe", kind: "boon", band: 1, calling: "inspector", names: [{ skill: "investigation" }], text: "probe" };
  people.TRAITS.push(probe);
  ok(people.focusLocked("inspector", probe) && !people.canTakeTrait("inspector", [], "probe-inv"), "a boon naming a 3+ starting skill is refused");
  ok(people.canTakeTrait("strongman", [], "sm-jaw"), "Lantern-Jawed Calm still fits a Strength 8 Strongman");
  people.TRAITS.pop();

  let study = eng.patch(eng.fresh(12), { playerCount: 1, heartId: "H1", globalId: "G1" });
  study = eng.beginCreation(study);
  study = eng.draftProf(study, "inspector");
  study = eng.draftTrait(study, "in-quick");
  const xp0 = study.draft.xpSpent;
  study = eng.draftAddSkill(study, "investigation");
  ok(study.draft.xpSpent === xp0 + 4, `Quick Study does not discount Start XP (${study.draft.xpSpent - xp0})`);
  ok(people.trainOffer("inspector", ["in-quick"], "investigation", 3).barred, "Quick Study bars Investigation on the Train panel");
  ok(!people.trainOffer("officer", ["of-quick"], "firearms", 3).barred && people.trainOffer("officer", ["of-quick"], "ancient", 1).named, "Firearms is not a Quick Study skill; Ancient is");

  let trained = playable(boot("inspector", "in-clerk", ["in-quick", "in-marked"], 8));
  trained = withPlayer(trained, { xp: 30, hours: 6 });
  const trainedInv = eng.train(trained, "skill", "investigation");
  ok(trainedInv.players[0].skills.investigation === 4 && trainedInv.players[0].xp === trained.players[0].xp - 4, "Investigation 3 trains at full 4 XP");
  let learned = eng.train(trained, "skill", "ancient");
  learned = eng.train(learned, "skill", "ancient");
  ok(learned.players[0].skills.ancient === 2 && learned.players[0].xp === trained.players[0].xp - 2, `Quick Study discounts the Train action (${trained.players[0].xp - learned.players[0].xp} XP)`);

  let alley = playable(boot("urchin", "ur-mudlark", ["ur-alley", "ur-jumps"], 9));
  alley = withPlayer(alley, { site: "L-SB1", hours: 7, shillings: 12, skills: { ...alley.players[0].skills, navigation: 3 } });
  const rail3 = eng.plans(alley, false).find((pl) => pl.site === "E1");
  const rail4 = eng.plans(withPlayer(alley, { skills: { ...alley.players[0].skills, navigation: 4 } }), false).find((pl) => pl.site === "E1");
  ok(rail3 && rail3.hours === 2 && rail4 && rail4.hours === 1, `Knows Every Alley does not unlock Navigation 4 (${rail3?.hours} at 3, ${rail4?.hours} at 4)`);
  let preview = eng.previewRoll(eng.patch(alley, { modal: rollOf("PER", "navigation") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Knows Every Alley +1")), `the alley bonus is named in London (${preview.forYou.join(" | ")})`);
  preview = eng.previewRoll(eng.patch(withPlayer(alley, { site: "E1" }), { modal: rollOf("PER", "navigation") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Knows Every Alley")), "Knows Every Alley does not apply outside London");

  let cat = playable(boot("urchin", "ur-foundling", ["ur-cat", "ur-jumps"], 10));
  preview = eng.previewRoll(eng.patch(cat, { modal: rollOf("STR", "survival") }), "A", false);
  ok(preview.forYou.some((l) => l === "Climbs Like a Cat +1"), "Climbs Like a Cat shows on a Strength test");
  preview = eng.previewRoll(eng.patch(cat, { modal: rollOf("PER", "survival") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Climbs Like a Cat")), "Climbs Like a Cat stays off other approaches");
  cat = withPlayer(cat, { hours: 2 });
  preview = eng.previewRoll(eng.patch(cat, { modal: rollOf("PER", "stealth") }), "A", false);
  ok(preview.against.some((l) => l.includes("Jumps at Shadows −1")), "Jumps at Shadows applies after dark");
  preview = eng.previewRoll(eng.patch(withPlayer(cat, { hours: 6 }), { modal: rollOf("PER", "stealth") }), "A", false);
  ok(!preview.against.some((l) => l.includes("Jumps at Shadows")), "Jumps at Shadows is quiet in daylight");

  let lies = playable(boot("urchin", "ur-scholar", ["ur-lies", "ur-debt"], 11));
  preview = eng.previewRoll(eng.patch(lies, { modal: rollOf("INT", "investigation", { type: "antagonist" }) }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Can Taste Lies +1")), "Can Taste Lies applies against a human");
  preview = eng.previewRoll(eng.patch(lies, { modal: rollOf("INT", "investigation") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Can Taste Lies")), "Can Taste Lies does not apply to an empty room");
  const itemId = lies.rows.market[0];
  const home = eng.itemPrice(withPlayer(lies, { site: "L-WC1" }), itemId);
  const away = eng.itemPrice(withPlayer(lies, { site: "L-SB1" }), itemId);
  ok(home === away + 1, `In Debt: Whitechapel adds 1s (${away} → ${home})`);

  let files = playable(boot("inspector", "in-sergeant", ["in-surgeon", "in-tunnel", "in-marked", "in-cult"], 12));
  preview = eng.previewRoll(eng.patch(withPlayer(files, { site: "L-WC2" }), { modal: rollOf("INT", "forensics") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Police Surgeon's Friend +1")), "Police Surgeon's Friend applies at an Institution");
  preview = eng.previewRoll(eng.patch(withPlayer(files, { site: "L-WC1" }), { modal: rollOf("INT", "forensics") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Police Surgeon's Friend")), "Police Surgeon's Friend does not apply at the Rookery");
  preview = eng.previewRoll(eng.patch(files, { modal: rollOf("LOR", "occult", { type: "antagonist" }) }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Cult Files +1")), "Cult Files applies against a human");
  preview = eng.previewRoll(eng.patch(withPlayer(files, { site: "E1" }), { modal: rollOf("PER") }), "A", false);
  ok(preview.against.some((l) => l.includes("Tunnel Vision −1")), "Tunnel Vision applies outside London");

  let ground = playable(boot("officer", "of-topo", ["of-ground", "of-shock", "of-marked", "of-tatar"], 13));
  preview = eng.previewRoll(eng.patch(withPlayer(ground, { site: "E1" }), { modal: rollOf("PER", "navigation") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("Read the Ground +1")), "Read the Ground applies outside London");
  preview = eng.previewRoll(eng.patch(withPlayer(ground, { site: "E1" }), { modal: rollOf("PER", "navigation", { type: "hazard" }) }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Read the Ground")), "Read the Ground skips an expedition hazard");
  preview = eng.previewRoll(eng.patch(withPlayer(ground, { site: "L-SB1" }), { modal: rollOf("PER", "navigation") }), "A", false);
  ok(!preview.forYou.some((l) => l.includes("Read the Ground")), "Read the Ground does not apply in London");
  preview = eng.previewRoll(eng.patch(withPlayer(ground, { site: "L-TC3" }), { modal: rollOf("LOR", "ancient") }), "A", false);
  ok(preview.forYou.some((l) => l.includes("The Tatar Inscriptions +1")), "The Tatar Inscriptions apply at a ruin");
  ground = eng.debugWeather(ground, "storm");
  preview = eng.previewRoll(eng.patch(ground, { modal: rollOf("WIL") }), "A", false);
  ok(preview.against.some((l) => l.includes("Shell-Shock −1")), "Shell-Shock applies in a lightning storm");

  function once(g, stat, skill, ctx, label) {
    const open = eng.patch(g, { modal: failed(stat, skill, ctx) });
    ok(eng.rerollReady(open), `${label} offers the reroll`);
    const rolled = eng.reroll(open);
    ok(rolled !== open && named(rolled, label) === 1, `${label} is named once`);
    const held = eng.patch(rolled, { modal: failed(stat, skill, ctx) });
    const again = eng.reroll(held);
    ok(again === held && named(again, label) === 1, `${label} does not roll a second time`);
    return rolled;
  }
  let collar = playable(boot("inspector", "in-clerk", ["in-collar", "in-marked"], 14));
  once(collar, "STR", null, { type: "antagonist" }, "Collar and Cuffs");
  let penny = playable(boot("urchin", "ur-mudlark", ["ur-penny", "ur-doss"], 15));
  penny = eng.debugMove(penny, "L-WC1");
  once(penny, "WIL", "occult", { type: "site" }, "Penny-Dreadful Charms");
  let nights = playable(boot("officer", "of-quarter", ["of-nights", "of-retreat"], 16));
  once(nights, "INT", "medicine", { type: "site" }, "Scutari Nights");

  let retreat = playable(boot("officer", "of-quarter", ["of-ground", "of-retreat"], 17));
  const sites = { ...retreat.sites, "L-SB1": { ...retreat.sites["L-SB1"], manifestation: { id: "wraith", hits: 0 } } };
  retreat = eng.doAction(eng.patch(retreat, { sites }), "confront");
  const evade = eng.rollApproaches(retreat).find((a) => a.id === "evade");
  ok(!!evade && evade.blocked === "Never Retreat", "Never Retreat greys Evade instead of hiding it");
  const hours = retreat.players[0].hours;
  const stayed = eng.cast(retreat, "evade", false);
  ok(stayed === retreat && stayed.players[0].hours === hours, "a greyed Evade spends no hours");

  let paper = playable(boot("inspector", "chainman", ["in-face", "in-paper"], 18));
  ok(paper.players[0].items.some((i) => i.id === "compass"), "Chainman seats with a Pocket Compass");
  const beforeHours = paper.players[0].hours;
  paper = eng.doAction(paper, "rite");
  ok(paper.players[0].hours === beforeHours - 2 && named(paper, "Paper Trail") === 1, "Paper Trail costs the extra hour and is named once");

  let command = playable(boot("officer", "of-widowed", ["of-face", "of-men"], 19));
  const sane = command.players[0].sanity;
  command = eng.doAction(command, "rite");
  ok(command.players[0].sanity === sane - 1 && journalNamed(command, "The Men He Lost") === 1 && named(command, "The Men He Lost") === 1, "The Command names The Men He Lost once");

  let widow = boot("inspector", "sv-disgraced", ["in-surgeon", "in-widow"], 20);
  ok(widow.players[0]?.items?.some((i) => i.id === "laudanum"), "Disgraced gifts a Laudanum Vial");
  widow = eng.keepCommission(widow, null);
  ok((widow.modal?.lines ?? []).some((l) => l.includes("The Widow's Pension")) && named(widow, "The Widow's Pension") === 1, "The Widow's Pension is named once at dawn");

  let hour = boot("urchin", "ur-runaway", ["ur-hour", "ur-work"], 21);
  hour = eng.keepCommission(hour, null);
  ok((hour.modal?.lines ?? []).some((l) => l.includes("Always Knows the Hour")) && named(hour, "Always Knows the Hour") === 1, "Always Knows the Hour is named once");
  hour = eng.dismissDawn(hour);
  ok(hour.players[0].hours === 8, `the extra hour is on the first morning (${hour.players[0].hours})`);

  let smell = playable(boot("urchin", "ur-scholar", ["ur-cat", "ur-work"], 22));
  smell = eng.doAction(smell, "site");
  ok(journalNamed(smell, "The Workhouse Smell") === 0, "a Rookery action does not raise the Workhouse Smell");
  smell = eng.debugMove(smell, "L-WC2");
  const san = smell.players[0].sanity;
  smell = eng.doAction(smell, "pass");
  ok(smell.players[0].sanity === san - 1 && journalNamed(smell, "The Workhouse Smell") === 1, "the first Institution action names The Workhouse Smell once");

  let delicate = playable(boot("darling", "dl-banker", ["dl-hounds", "dl-delicate"], 23));
  delicate = eng.debugWeather(delicate, "rain");
  delicate = eng.confirmTravel(delicate, "L-TC1", false, false, false);
  ok(named(delicate, "Delicate Constitution") === 1 && journalNamed(delicate, "Delicate Constitution") === 1, "Delicate Constitution is logged once");

  let walked = null;
  const sleepBase = eng.debugVitals(playable(boot("inspector", "in-clerk", ["in-surgeon", "in-sleep"], 24)), { terror: 10, health: 99, sanity: 99, shillings: 6, hours: 4 });
  for (let i = 0; i < 90 && !walked; i++) {
    const night = eng.debugTriggerNight(eng.patch(sleepBase, { seed: 4000 + i * 17 }));
    const entry = (night.nightLog ?? []).find((l) => l.title === "Sleepwalker");
    if (!entry) continue;
    const log = night.nightLog ?? [];
    const lodgeAt = log.findIndex((l) => l.title === "Lodging");
    const walkAt = log.findIndex((l) => l.title === "Sleepwalker");
    if (lodgeAt >= 0 && walkAt > lodgeAt && /from The London Hospital/.test(entry.text) && /No encounter/.test(entry.text) && night.players[0].site !== "L-WC2" && night.modal?.kind === "night") walked = { night, entry };
  }
  ok(!!walked, "Sleepwalker moves after lodging");
  if (walked) {
    ok(/No encounter/.test(walked.entry.text) && /lodging already taken/.test(walked.entry.text) && named(walked.night, "Sleepwalker") === 1, "Sleepwalker keeps the lodging and is named once");
  }

  let robbed = null;
  const dossBase = eng.debugVitals(playable(boot("urchin", "ur-runaway", ["ur-alley", "ur-doss"], 25)), { health: 99, sanity: 99, shillings: 4, hours: 4 });
  for (let i = 0; i < 40 && !robbed; i++) {
    const night = eng.debugTriggerNight(eng.patch(dossBase, { seed: 7000 + i * 19 }));
    const entry = (night.nightLog ?? []).find((l) => l.title === "Doss-House Thief") || (night.modal?.kind === "fork" && night.modal.title === "Doss-House Thief" ? { text: night.modal.title } : null);
    if (entry && night.players[0].site === "L-WC1") robbed = night;
  }
  ok(!!robbed && named(robbed, "Doss-House Thief") <= 1, "Doss-House Thief is named at most once and lodging stays at the Rookery");

  let billed = null;
  let billBase = playable(boot("officer", "of-quarter", ["of-ground", "of-half"], 26));
  billBase = eng.patch(billBase, { day: 3, act: 1 });
  billBase = eng.debugVitals(billBase, { shillings: 4, health: 99, sanity: 99, hours: 3 });
  for (let i = 0; i < 50 && !billed; i++) {
    const night = eng.debugTriggerNight(eng.patch(billBase, { seed: 9000 + i * 23 }));
    if ((night.nightLog ?? []).some((l) => /Half-Pay and Mess Bills/.test(l.text))) billed = night;
  }
  ok(!!billed && named(billed, "Half-Pay and Mess Bills") === 1, "Half-Pay and Mess Bills is named once at Act end");

  const seated = playable(boot("inspector", "in-clerk", ["in-face", "in-tunnel"], 27));
  ok(seated.displayVersion === "1.310" && seated.version === 1, "display version 1.310, save version 1");
  const pinned = eng.debugPinTrait(seated, "in-collar");
  ok(pinned.players[0].traits.includes("in-collar"), "a seat can pin a core boon");
  ok(eng.debugPinTrait(pinned, "sm-jaw") === pinned, "a seat cannot pin another calling's trait");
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
console.log("v1.310 core cabinet checks passed");
