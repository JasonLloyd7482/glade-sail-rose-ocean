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

const FORBIDDEN = /does not give it up\.|this time it is done\.|but only halfway, and |writing for this meeting is missing/;

function openNamed(title, hours) {
  const card = cards.ENCOUNTERS.find((c) => c.title === title);
  let g = seated(11);
  g.players[0].site = card.site;
  g.players[0].hours = hours;
  g.seenToday = {};
  g.modal = {
    kind: "roll",
    title: card.title,
    flavor: card.flavor,
    category: card.category,
    approaches: card.approaches,
    cardId: card.id,
    ctx: { type: "encounter" },
  };
  return { g, card };
}

function resolve(base, label, want) {
  const approach = base.modal.approaches.find((a) => a.label === label);
  const stat = want === "full" ? 18 : 0;
  for (let i = 0; i < 64; i++) {
    const probe = JSON.parse(JSON.stringify(base));
    probe.seed = ((base.seed + i * 97) >>> 0) || 1;
    for (const k of Object.keys(probe.players[0].stats)) probe.players[0].stats[k] = stat;
    probe.players[0].skills && Object.keys(probe.players[0].skills).forEach((k) => {
      probe.players[0].skills[k] = stat;
    });
    probe.players[0].lastTest = undefined;
    const rolled = eng.cast(probe, approach.id, false);
    if (rolled.modal?.view?.outcome === want) return { done: eng.accept(rolled), approach };
  }
  return { done: null, approach };
}

try {
  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  const app = readFileSync(new URL("../src/components/lh/GameApp.tsx", import.meta.url), "utf8");
  const root = readFileSync(new URL("../src/routes/__root.tsx", import.meta.url), "utf8");
  const play = readFileSync(new URL("../src/components/lh/Play.tsx", import.meta.url), "utf8");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");

  const cases = [
    ["Choir, Still Listed", "Compare the two manifests", "failure", /choir/i, /manifest|clerk/i],
    ["A Time That Is Not This One", "Log it as error", "failure", /error/i, /hour/i],
    ["Both Shoes, and a Third", "Leave all three", "failure", /three|third/i, /shoe/i],
    ["The Empty Chair", "Sit", "full", /sit|chair|card/i, /salon|Belgravia/i],
  ];
  for (const [title, label, want, a, b] of cases) {
    const { g, card } = openNamed(title, 8);
    const { done, approach } = resolve(g, label, want);
    const prose = done?.modal?.view?.prose ?? "";
    const notes = (done?.modal?.view?.notes ?? []).join(" | ");
    const expect = outcomes.encounterLine(card.id, approach.id, want, false);
    ok(!!done && prose === expect && !FORBIDDEN.test(prose) && a.test(prose) && b.test(prose), `${title} / ${label} / ${want} is its own story (${prose})`);
    ok(!!done && /([+−]\d+|\bXP\b|Testimony|Forensic|Chart|Arcane|Reagent|Health|Sanity|shilling)/i.test(notes), `${title} puts the cost under the story (${notes})`);
  }

  const lateBase = openNamed("Choir, Still Listed", 1);
  const late = resolve(lateBase.g, "Compare the two manifests", "failure");
  const dayLine = outcomes.encounterLine(lateBase.card.id, late.approach.id, "failure", false);
  const lateProse = late.done?.modal?.view?.prose ?? "";
  ok(
    late.done?.players?.[0]?.hours <= 2 &&
      lateProse.startsWith("After dark. ") &&
      lateProse.includes(dayLine.replace(/\.+$/, "").slice(0, 28)) &&
      !FORBIDDEN.test(lateProse),
    `after dark uses that choice's own failure (${lateProse})`,
  );

  let generic = 0;
  const seen = new Set();
  for (const card of cards.ENCOUNTERS) {
    if (!card.site) continue;
    for (const approach of card.approaches) {
      const trio = [];
      for (const outcome of ["full", "complicated", "failure"]) {
        const line = outcomes.encounterLine(card.id, approach.id, outcome, false);
        const dusk = outcomes.encounterLine(card.id, approach.id, outcome, true);
        trio.push(line);
        if (FORBIDDEN.test(line) || FORBIDDEN.test(dusk) || !dusk.startsWith("After dark. ") || seen.has(line)) generic += 1;
        seen.add(line);
      }
      if (new Set(trio).size !== 3) generic += 1;
    }
  }
  ok(generic === 0, `every district encounter choice has its own three results and an after-dark line (${generic} problems)`);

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
  const rolled = eng.cast(odds, "A", false);
  const against = (rolled.modal.view.againstLines ?? []).join(" | ");
  const forYou = rolled.modal.view.scoreLines.join(" | ");
  ok(/Wounded −1/.test(against) && /Fog: −1 PER/.test(against) && /Strain −2/.test(against), `post-roll Against you lists the penalties (${against})`);
  ok(!/Wounded|Fog −|Strain/.test(forYou), `they stay off For you (${forYou})`);
  const unsettled = play.slice(play.indexOf("!view.settled"), play.indexOf("view.glitch"));
  ok(unsettled.includes("Against you") && unsettled.includes("againstLines"), "the post-roll card reads Against you from againstLines");

  let paused = seated(2);
  paused.phase = "night";
  paused.nightBase = paused.terror;
  paused.nightLog = [{ title: "Breach", text: "Terror 2 → 3 (+1). Breach at the Thames Foreshore. The corruption will not stay put." }];
  paused.modal = { kind: "choice", title: "Breach", text: "A breach. Choose a connected site to worsen.", sites: ["L-WC1", "L-DL1"] };
  const heads = eng.nightTelegram(paused).map((l) => l.heading).filter((h) => h === "Breaches");
  const at = play.indexOf('if (m.kind === "choice")');
  const choice = play.slice(at, play.indexOf('if (m.kind === "fork")', at));
  ok(heads.length === 1 && choice.includes("breachHeaded") && choice.includes("{breachHeaded ? null :"), `a paused breach prints Breaches once (${heads.length})`);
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
console.log("v1.310 tailored encounter results checks passed");
