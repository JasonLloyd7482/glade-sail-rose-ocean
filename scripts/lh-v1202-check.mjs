import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const outcomes = await server.ssrLoadModule("/src/game/outcomes.ts");

function seated(seed = 7) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1, heartId: "H1", globalId: "G1" });
  g = eng.beginCreation(g);
  const d = g.draft;
  const boonId = d.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon");
  const shadeId = d.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind !== "boon");
  g = eng.patch(g, {
    draft: { ...d, name: "Ada", professionId: people.PROFESSIONS[0].id, backId: d.backOptions[0], traitIds: [boonId, shadeId] },
  });
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  g = eng.dismissDawn(g);
  return g;
}

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const OWN = {
  "L-DL3": /mud|foreshore|shoe|tide/i,
  "L-WC1": /rookery|blink|lane|doss|sixpence|child|penny|button/i,
  "L-DL1": /manifest|dock|choir|cargo|clerk/i,
  "L-MB1": /salon|chair|fan|belgravia|quadrille|place/i,
  "L-SB4": /bethlem|ward|patient|initial|bell/i,
  "L-DL4": /greenwich|star|instrument|transit|time signal|clock/i,
};

function meet(seed, site, hours) {
  let g = seated(seed);
  g.players[0].site = site;
  g.players[0].hours = hours;
  g.seenToday = {};
  g.modal = null;
  const street = [...(g.decks.street ?? [])];
  g = eng.doAction(g, "investigate");
  if (g.modal?.kind === "fork") g = eng.fork(g, "case");
  return { g, street };
}

function hunt(base, want) {
  const id = base.modal.approaches[0].id;
  const stat = want === "full" ? 18 : 0;
  for (let i = 0; i < 48; i++) {
    const probe = JSON.parse(JSON.stringify(base));
    probe.seed = ((base.seed + i * 97) >>> 0) || 1;
    for (const k of Object.keys(probe.players[0].stats)) probe.players[0].stats[k] = stat;
    probe.players[0].lastTest = undefined;
    const rolled = eng.cast(probe, id, false);
    if (rolled.modal?.view?.outcome === want) return eng.accept(rolled);
  }
  return null;
}

const GENERIC = /city does not applaud|You get part of it|the loss is written down|writing for this meeting is missing/;

try {
  ok(seated(1).displayVersion === "1.310", "display version 1.310");

  const drawn = {};
  for (const site of Object.keys(OWN)) {
    const { g, street } = meet(site.charCodeAt(3) + 4, site, 8);
    const card = cards.CARD_BY_ID[g.modal?.cardId];
    const blurb = `${card?.title ?? ""} ${card?.flavor ?? ""} ${g.modal?.flavor ?? ""}`;
    ok(g.modal?.kind === "roll" && g.modal?.ctx?.type === "encounter" && card?.site === site, `${site} draws its own card (${card?.id} ${card?.title} site ${card?.site})`);
    ok(OWN[site].test(blurb), `${site} scene belongs there (${card?.title}: ${card?.flavor})`);
    ok(JSON.stringify(g.decks.street ?? []) === JSON.stringify(street), `${site} does not consult the street deck`);
    drawn[site] = card?.id;
  }
  ok(drawn["L-DL3"] && drawn["L-WC1"] && drawn["L-DL3"] !== drawn["L-WC1"], `foreshore and the Rookery are different encounters (${drawn["L-DL3"]} vs ${drawn["L-WC1"]})`);

  const day = meet(9, "L-DL3", 8).g;
  const full = hunt(day, "full");
  const bad = hunt(day, "failure") ?? hunt(day, "complicated");
  const dayCard = cards.CARD_BY_ID[day.modal.cardId];
  const dayLine = outcomes.encounterLine(dayCard.id, day.modal.approaches[0].id, "full", false);
  ok(!!full && full.modal.view.prose === dayLine && !GENERIC.test(full.modal.view.prose), `full success prints that encounter's story first (${full?.modal?.view?.prose})`);
  ok(!!full && /([+−]\d+|\bXP\b|Testimony|Forensic|Chart|Arcane|Reagent|Health|Sanity)/.test(full.modal.view.notes.join(" | ")), `the gain sits under the story (${full?.modal?.view?.notes?.join(" | ")})`);
  const badWord = bad?.modal?.view?.outcome;
  const badLine = bad ? outcomes.encounterLine(dayCard.id, day.modal.approaches[0].id, badWord, false) : "";
  ok(!!bad && bad.modal.view.prose === badLine && !GENERIC.test(bad.modal.view.prose) && /([+−]\d+|Health|Sanity|Terror|shilling)/i.test(bad.modal.view.notes.join(" | ")), `${badWord} prints its own story, then the cost (${bad?.modal?.view?.prose} // ${bad?.modal?.view?.notes?.join(" | ")})`);

  const late = meet(9, "L-WC1", 2).g;
  const lateFull = hunt(late, "full");
  const lateCard = cards.CARD_BY_ID[late.modal.cardId];
  const lateLine = outcomes.encounterLine(lateCard.id, late.modal.approaches[0].id, "full", true);
  ok(late.players[0].hours <= 2 && lateFull?.modal?.view?.prose === lateLine && lateLine.startsWith("After dark. ") && lateLine.includes(outcomes.encounterLine(lateCard.id, late.modal.approaches[0].id, "full", false).replace(/\.+$/, "").slice(0, 28)), `after dark keeps this encounter's own line (${lateFull?.modal?.view?.prose})`);

  const play = readFileSync(new URL("../src/components/lh/Play.tsx", import.meta.url), "utf8");
  const roll = play.slice(play.indexOf('m.kind === "roll"'), play.indexOf('m.kind === "travel"'));
  const choice = roll.slice(roll.indexOf("{!view ?"), roll.indexOf("!view.settled"));
  ok(choice.includes("{preview.odds}") && choice.indexOf("{preview.odds}") < choice.indexOf("showRoll &&"), "the odds line is on the choice before Show the roll");
  ok(choice.includes("Show the roll") && choice.includes("For you") && choice.includes("Against you"), "Show the roll opens For you and Against you");
  const settled = roll.slice(roll.lastIndexOf(") : ("));
  ok(settled.indexOf("{view.prose}") < settled.indexOf("view.notes.map"), "the settled card prints the story before the ledger");

  let odds = seated(4);
  odds.weather = { id: "fog", daysLeft: 2 };
  odds.players[0].health = 5;
  odds.players[0].lastTest = { stat: "PER", action: "site" };
  odds.modal = {
    kind: "roll",
    title: "Peer into it",
    flavor: "The fog is already in the lane.",
    approaches: [{ id: "A", label: "Peer", test: { stat: "PER", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  const preview = eng.previewRoll(odds, "A", false);
  const parsed = preview.odds.match(/^Clean success (\d+) in (\d+), costly (\d+) in \2, fail (\d+) in \2\./);
  ok(!!parsed && Number(parsed[1]) + Number(parsed[3]) + Number(parsed[4]) === Number(parsed[2]), `plain odds add up (${preview.odds})`);
  const against = preview.against.join(" | ");
  const forYou = preview.forYou.join(" | ");
  ok(/Wounded −1/.test(against) && /Fog: −1 PER/.test(against) && /Strain −2/.test(against), `negative modifiers sit under Against you (${against})`);
  ok(!/Wounded|Fog −|Strain/.test(forYou), `they are not under For you (${forYou})`);

  odds.modal = {
    kind: "roll",
    title: "Force it back",
    flavor: "It has a face.",
    category: "hostile",
    approaches: [{ id: "force", label: "Force it back", test: { stat: "STR", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "confront", key: "force" },
  };
  ok(/^Clean success \d+ in 12, costly \d+ in 12, fail \d+ in 12\./.test(eng.previewRoll(odds, "force", false).odds), "a confrontation shows the same odds line");
  odds.modal = {
    kind: "roll",
    title: "The Reckoning",
    flavor: "The doom asks.",
    approaches: [{ id: "A", label: "Answer", test: { stat: "WIL", skill: "occult", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "imp", impId: "H1", stageVp: 2, stageIndex: 0 },
  };
  ok(/^Clean success \d+ in 12, costly \d+ in 12, fail \d+ in 12\./.test(eng.previewRoll(odds, "A", false).odds), "a doom test shows the same odds line");

  let syn = seated(1);
  syn.nightBase = syn.terror;
  syn.flags.push("telegram-ready");
  syn.nightLog = [
    { title: "Breach", text: "The breach reaches a neighbouring street." },
    { title: "Omen 1", text: "A bell rings where no church stands. The Belgravia Salon is now blighted." },
    { title: "Night roll", text: "Night roll → 8. The roll was high. The city hates that this is comforting." },
    { title: "Clocks", text: "The Drowned King 1/6 → 6/6 (+5). Calamity. The clock fills, then is set to 3/6." },
    { title: "Omen 2", text: "The Rookery is now tense." },
  ];
  const lines = eng.nightTelegram(syn);
  const heads = lines.map((l) => l.heading);
  const idx = heads.map((h, i) => (h === "Site Changes" ? i : -1)).filter((i) => i >= 0);
  ok(idx.length >= 2 && idx[idx.length - 1] - idx[0] === idx.length - 1, `site changes are one block (${heads.join(" > ")})`);
  const want = ["Night Roll", "Omens", "Site Changes", "Breaches", "Calamities"];
  const first = want.map((n) => heads.indexOf(n));
  ok(first.every((n) => n >= 0) && first.every((n, i) => i === 0 || n > first[i - 1]), `telegram sections stay in order (${heads.join(" > ")})`);
  ok(lines.at(-1)?.text === "The city is quiet.", "a quiet night still ends on its own line");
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
console.log("v1.310 district encounters, results, and odds checks passed");
