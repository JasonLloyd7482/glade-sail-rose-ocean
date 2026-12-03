import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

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

function whole(g) {
  g.players[0].health = g.players[0].maxHealth;
  g.players[0].sanity = g.players[0].maxSanity;
  g.players[0].hours = 0;
  g.modal = null;
  return g;
}

function settle(g) {
  let guard = 0;
  while (g.modal?.kind === "choice" && guard < 8) {
    const id = g.modal.sites[0];
    if (!id) break;
    g = eng.chooseSpread(g, id);
    guard += 1;
  }
  return g;
}

function terrorSum(lines) {
  let n = 0;
  for (const l of lines) {
    const m = l.text.match(/^([+−])(\d+) Terror\b/);
    if (!m) continue;
    n += (m[1] === "−" ? -1 : 1) * Number(m[2]);
  }
  return n;
}

try {
  const base = seated(11);
  ok(base.displayVersion === "1.310" && base.version === 1, "display version 1.310, save version 1");

  const play = readFileSync(new URL("../src/components/lh/Play.tsx", import.meta.url), "utf8");
  const help = play.slice(play.indexOf('m.kind === "help"'), play.indexOf('m.kind === "act"'));
  ok(help.includes("On 1–2, Terror +1") && help.includes("On 3, Terror +1") && help.includes("On 5–20, a quiet night"), "night roll table still matches Help");
  ok(!/Debug/.test(help), "Help does not mention Debug");
  const dbg = readFileSync(new URL("../src/components/lh/SeatDebug.tsx", import.meta.url), "utf8");
  ok(/if \(!seat\) return null/.test(dbg), "Debug renders nothing until a seat query is confirmed");

  let quiet = null;
  let loud = null;
  let clicks = null;
  for (let seed = 1; seed <= 30 && (!quiet || !loud); seed++) {
    let g = whole(seated(seed));
    g = eng.doAction(g, "pass");
    let extra = 0;
    while (g.modal?.kind === "night" && !g.flags.includes("telegram-ready") && extra < 12) {
      g = eng.advanceNight(g);
      extra += 1;
    }
    if (clicks === null) clicks = extra;
    g = settle(g);
    if (!(g.flags.includes("telegram-ready") && g.modal?.kind === "night")) continue;
    const lines = eng.nightTelegram(g);
    const q = lines.filter((l) => l.text === "The city is quiet.");
    const rose = g.terror > (g.nightBase ?? g.terror);
    const sum = terrorSum(lines);
    if (sum !== g.terror - (g.nightBase ?? g.terror)) {
      ok(false, `terror lines match the panel on seed ${seed} (${sum} vs ${g.terror - g.nightBase}) ${lines.map((l) => l.text).join(" / ")}`);
    }
    if (!rose && q.length === 1 && lines.at(-1)?.text === "The city is quiet." && /\.$/.test(lines.at(-1).text)) quiet = { g, lines, sum };
    if (rose && q.length === 0) loud = { g, lines, sum };
  }
  ok(clicks === 0, `passing the day opens one telegram, not a stack of cards (${clicks} extra clicks)`);
  ok(!!quiet, "a quiet night ends on its own line: The city is quiet.");
  ok(!!loud, "a night where Terror rises does not say the city is quiet");
  if (quiet) ok(quiet.sum === quiet.g.terror - quiet.g.nightBase, `quiet night terror lines match the panel (${quiet.sum})`);
  if (loud) ok(loud.sum === loud.g.terror - loud.g.nightBase, `rising night terror lines match the panel (${loud.sum} / ${loud.lines.filter((l) => /Terror/.test(l.text)).map((l) => l.text).join(" | ")})`);
  if (loud?.lines.some((l) => /Night Roll \(3\)/.test(l.text))) {
    ok(loud.lines.some((l) => l.text === "Dream Vision."), `face 3 keeps Dream Vision on its own line (${loud.lines.map((l) => l.text).join(" | ")})`);
  }

  let syn = seated(1);
  syn.nightBase = syn.terror;
  syn.nightLog = [
    { title: "Omen 1", text: "The Belgravia Salon is now blighted." },
    { title: "Omen 2", text: "The Belgravia Salon is now infested." },
  ];
  let joined = eng.nightTelegram(syn).map((l) => l.text).join(" | ");
  ok(joined.includes("The Belgravia Salon is now blighted and infested."), `two changes on one site are one sentence (${joined})`);
  syn.nightLog = [
    ...syn.nightLog,
    { title: "Omen 3", text: "The Belgravia Salon is now corrupted." },
    { title: "Omen 4", text: "The Belgravia Salon is now corrupted." },
  ];
  joined = eng.nightTelegram(syn).map((l) => l.text).join(" | ");
  ok(joined.includes("The Belgravia Salon is now blighted, infested, and corrupted."), `corrupted is folded into the same sentence (${joined})`);
  ok((joined.match(/corrupted/g) ?? []).length === 1, `corrupted is announced once (${joined})`);

  let br = whole(seated(4));
  const origin = br.omen[0];
  br.sites[origin].state = "corrupted";
  br = eng.doAction(br, "pass");
  ok(br.modal?.kind === "choice", `a breach night stops for a choice (${br.modal?.kind} ${br.modal?.title ?? ""})`);
  const withheld = eng.readAndRise(br);
  ok(withheld.phase === "night" && withheld.modal?.kind === "choice" && !withheld.flags.includes("telegram-ready"), "Read & Rise is withheld until the breach is chosen");
  let after = br;
  let guard = 0;
  while (after.modal?.kind === "choice" && guard < 6) {
    after = eng.chooseSpread(after, after.modal.sites[0]);
    guard += 1;
  }
  ok(after.flags.includes("telegram-ready") && after.modal?.kind === "night", `the rest of the dispatch appears after the breach (${after.modal?.kind})`);
  const dispatch = JSON.stringify(eng.nightTelegram(after));
  const reloaded = JSON.parse(JSON.stringify(after));
  ok(JSON.stringify(eng.nightTelegram(reloaded)) === dispatch && reloaded.seed === after.seed && reloaded.terror === after.terror, "reloading restores the same dispatch and does not re-roll");
  const dawn = eng.readAndRise(reloaded);
  const rolls = (g) => g.nightLog.filter((l) => /night roll/i.test(l.title)).map((l) => l.text).join("|");
  ok(dawn.phase === "dawn" && dawn.day === after.day + 1 && rolls(dawn) === rolls(reloaded), `Read & Rise opens Dawn without a new night roll (${dawn.phase} day ${dawn.day})`);

  let fog = seated(6);
  fog.weather = { id: "fog", daysLeft: 2 };
  fog.modal = {
    kind: "roll",
    title: "Peer",
    flavor: "Fog.",
    approaches: [{ id: "A", label: "Peer", test: { stat: "PER", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "site" },
  };
  fog = eng.cast(fog, "A", false);
  const forYou = fog.modal.view.scoreLines.join(" | ");
  ok(!/Fog −2/.test(forYou), `Fog −2 is not under For you (${forYou})`);
  ok(/Fog: −1 PER/.test(fog.modal.view.formula), `Fog: −1 PER stays on the score (${fog.modal.view.formula})`);

  let market = seated(3);
  market.players[0].site = "L-WC1";
  market.players[0].hours = 4;
  market.players[0].shillings = 20;
  market.players[0].items = [];
  market.rows.market = ["amulet", "brandy", "chalk", "kit"];
  market.itemDeck = ["opium", "amulet"];
  market.modal = null;
  market = eng.buy(market, 0);
  ok(market.players[0].items.some((i) => i.id === "amulet"), "the Ancient Amulet can be bought");
  ok(!market.rows.market.includes("amulet") && !market.itemDeck.includes("amulet"), `the Rookery does not offer the amulet again (${market.rows.market.join(",")})`);

  let jumped = eng.debugJump(seated(1), 5, "day");
  ok(jumped.day === 5 && jumped.phase === "day" && jumped.act === 2, `debug jump lands on day 5 (${jumped.day} ${jumped.phase})`);
  jumped = eng.debugVitals(jumped, { terror: 6, hours: 0 });
  ok(jumped.terror === 6 && jumped.players[0].hours === 0, `debug sets Terror 6 and Hours 0 (${jumped.terror}, ${jumped.players[0].hours})`);
  const calm = eng.debugSite(jumped, "L-MB1", "Calm");
  ok(calm.sites["L-MB1"].state === "normal", `Calm is the board's normal state (${calm.sites["L-MB1"].state})`);

  let lodge = seated(3);
  lodge.players[0].site = "L-WC1";
  lodge.players[0].health = 8;
  lodge.players[0].hours = 0;
  lodge.modal = null;
  lodge = eng.doAction(lodge, "pass");
  ok(lodge.modal?.kind === "fork" && lodge.modal?.title === "Safe lodging", `safe lodging opens before the telegram (${lodge.modal?.kind} ${lodge.modal?.title})`);
  const healthBefore = lodge.players[0].health;
  const escaped = eng.dismissChooser(lodge);
  ok(escaped.modal?.kind === "fork" && escaped.players[0].health === healthBefore, "escape on safe lodging does nothing");
  const taken = eng.fork(escaped, "lodge-health");
  const shown = taken.nightLog.slice(taken.nightCut ?? 0);
  ok(taken.players[0].health === healthBefore + 1, "the recovery still mends");
  ok((taken.modal?.kind === "night" || taken.modal?.kind === "choice") && shown.length > 0 && shown.every((l) => l.text && l.text.trim()), `recovery does not leave a blank card (${taken.modal?.kind})`);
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
console.log("v1.310 night telegram and debug checks passed");
