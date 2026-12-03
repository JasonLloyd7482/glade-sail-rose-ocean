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

const offered = (g) => eng.canDecline(g) && g.modal?.kind === "roll" && g.modal.ctx?.type === "encounter" && !g.modal.view;

try {
  const base = seated(11);
  ok(base.displayVersion === "1.310" && base.version === 1, "display version 1.310");

  let docks = seated(5);
  docks.day = 5;
  docks.players[0].site = "L-DL1";
  docks.players[0].hours = 7;
  docks.players[0].skills.stealth = 4;
  docks.players[0].used.decline = false;
  docks.modal = null;
  docks.sites["L-DL1"].manifestation = null;
  docks = eng.doAction(docks, "investigate");
  ok(docks.modal?.kind === "fork", `day 5 docks investigate opens the case (${docks.modal?.kind})`);
  docks = eng.fork(docks, "case");
  ok(offered(docks), `day 5 docks, follow the case, slip away is offered (${docks.modal?.title})`);

  let haunted = seated(5);
  haunted.day = 5;
  haunted.players[0].site = "L-DL1";
  haunted.players[0].hours = 7;
  haunted.players[0].skills.stealth = 4;
  haunted.modal = null;
  haunted.sites["L-DL1"].manifestation = { id: "wraith", hits: 0 };
  haunted = eng.doAction(haunted, "investigate");
  if (haunted.modal?.kind === "fork") haunted = eng.fork(haunted, "case");
  ok(offered(haunted), "a landing encounter still offers slip away when a horror is also on the site");

  let low = seated(5);
  low.players[0].skills.stealth = 3;
  low.players[0].site = "L-DL1";
  low.players[0].hours = 7;
  low.modal = null;
  low.hidden["L-DLH"] = true;
  low = eng.doAction(low, "investigate");
  ok(low.modal?.ctx?.type === "encounter" && !eng.canDecline(low), "stealth 3 does not offer slip away");

  let rook = seated(9);
  rook.day = 9;
  rook.phase = "day";
  rook.result = null;
  rook.players[0].site = "L-WC1";
  rook.players[0].hours = 7;
  rook.players[0].skills.stealth = 4;
  rook.players[0].used.decline = false;
  rook.seenToday = {};
  rook.modal = null;
  rook.sites["L-WC1"].manifestation = null;
  rook.sites["L-WC1"].state = "tense";
  rook = eng.doAction(rook, "investigate");
  ok(rook.modal?.kind === "fork", `day 9 rookery investigate is the case fork (${rook.modal?.kind} ${rook.modal?.title})`);
  rook = eng.fork(rook, "case");
  ok(offered(rook), `day 9 first rookery encounter offers slip away (${rook.modal?.title})`);
  const used = eng.decline(rook);
  ok(!eng.canDecline(used) && used.players[0].used.decline, "slip away is once today");

  let wraith = seated(4);
  wraith.players[0].site = "L-DL4";
  wraith.players[0].hours = 7;
  wraith.players[0].skills.stealth = 6;
  wraith.sites["L-DL4"].manifestation = { id: "wraith", hits: 0 };
  wraith.sites["L-DL4"].state = "tense";
  wraith.modal = null;
  wraith = eng.doAction(wraith, "confront");
  ok(wraith.modal?.title === "Fog-Wraith" && wraith.modal?.ctx?.type === "confront" && !eng.canDecline(wraith), "a Fog-Wraith confrontation does not offer slip away");

  let horror = seated(4);
  horror.players[0].site = "L-DL1";
  horror.players[0].hours = 7;
  horror.players[0].skills.stealth = 6;
  horror.seenToday = {};
  horror.sites["L-DL4"].manifestation = { id: "wraith", hits: 0 };
  horror.sites["L-DL4"].state = "tense";
  horror.modal = null;
  horror = eng.doAction(horror, "travel");
  horror = eng.confirmTravel(horror, "L-DL4", false, true, false);
  ok(horror.modal?.title === "Fog-Wraith" && horror.modal?.ctx?.type === "horror" && !eng.canDecline(horror), "landing on a Fog-Wraith does not offer slip away");

  let lodge = seated(3);
  lodge.players[0].site = "L-WC1";
  lodge.players[0].health = 8;
  lodge.players[0].hours = 0;
  lodge.modal = null;
  lodge = eng.doAction(lodge, "pass");
  let guard = 0;
  while (lodge.modal?.kind === "night" && guard < 8) {
    lodge = eng.advanceNight(lodge);
    guard += 1;
  }
  ok(lodge.modal?.kind === "fork" && lodge.modal?.title === "Safe lodging", `safe lodging window is open (${lodge.modal?.kind} ${lodge.modal?.title})`);
  const healthBefore = lodge.players[0].health;
  const escaped = eng.dismissChooser(lodge);
  ok(
    escaped.modal?.kind === "fork" && escaped.modal?.title === "Safe lodging" && escaped.players[0].health === healthBefore,
    `escape leaves the lodging window open (${escaped.modal?.kind} ${escaped.modal?.title})`,
  );
  const taken = eng.fork(escaped, "lodge-health");
  const shown = taken.nightLog.slice(taken.nightCut ?? 0);
  ok(taken.players[0].health === healthBefore + 1, `taking the recovery mends health (${taken.players[0].health})`);
  ok(
    (taken.modal?.kind === "night" || taken.modal?.kind === "choice") && shown.length > 0 && shown.every((l) => l.text && l.text.trim()),
    `the next card is a real night card (${taken.modal?.kind} ${shown.map((l) => l.title).join(", ")})`,
  );

  let st = seated(8);
  st.players[0].site = "L-DL4";
  st.players[0].hours = 7;
  st.players[0].health = 10;
  st.players[0].maxHealth = 10;
  st.players[0].stats.WIL = 6;
  st.players[0].skills.occult = 3;
  st.players[0].lastTest = null;
  st.sites["L-DL4"].manifestation = { id: "wraith", hits: 0 };
  st.sites["L-DL4"].state = "normal";
  st.modal = null;
  st = eng.doAction(st, "confront");
  st = eng.cast(st, "ward", false);
  const first = st.modal.view.score;
  const firstLines = st.modal.view.scoreLines.join(" | ");
  ok(!/Strain/.test(firstLines), `the first ward does not list strain (${firstLines})`);
  st = eng.accept(st);
  st = eng.carryOn(st);
  st.players[0].site = "L-DL4";
  st.sites["L-DL4"].manifestation = { id: "wraith", hits: 0 };
  st.modal = null;
  if (st.players[0].hours < 1) st.players[0].hours = 4;
  st = eng.doAction(st, "confront");
  st = eng.cast(st, "ward", false);
  const second = st.modal.view;
  ok(second.score === first - 2, `the second ward takes Strain −2 (${first} → ${second.score})`);
  ok(!/Strain/.test(second.scoreLines.join(" | ")), `strain is not under For you (${second.scoreLines.join(" | ")})`);
  ok(/Strain −2/.test(second.formula ?? ""), `the score still names the strain (${second.formula})`);

  function lose2(g) {
    g.modal = {
      kind: "roll",
      title: "A cut",
      flavor: "Blood.",
      approaches: [{ id: "A", label: "Take it", test: { stat: "STR", diff: 0 }, full: [], complicated: [], failure: [{ op: "res", health: -2 }] }],
      ctx: { type: "site" },
      view: { approachId: "A", die: 12, dice: [12], peril: 0, score: 1, total: 12, outcome: "failure", perilLines: [], scoreLines: ["STR 4"], notes: [], formula: "forced" },
    };
    g = eng.accept(g);
    g = eng.carryOn(g);
    return g;
  }

  let hp = seated(2);
  hp.players[0].health = 10;
  hp.players[0].maxHealth = 10;
  hp.players[0].hours = 8;
  hp.players[0].items = hp.players[0].items.filter((i) => i.id !== "kit");
  hp.modal = null;
  for (let i = 0; i < 3; i++) hp = lose2(hp);
  const logged = hp.log.map((l) => l.text).filter((t) => /−2 Health/.test(t));
  hp = eng.rest(hp, "health");
  const restLine = hp.log.map((l) => l.text).find((t) => /rests\./.test(t)) ?? "";
  ok(logged.length === 3, `three logged −2 Health losses (${logged.join(" / ")})`);
  ok(/^\+2 Health/.test(restLine) || /, \+2 Health/.test(restLine), `rest heals +2 (${restLine})`);
  ok(hp.players[0].health === 6 && hp.players[0].maxHealth === 10, `health is 6/10 (${hp.players[0].health}/${hp.players[0].maxHealth})`);

  let sane = seated(2);
  sane.players[0].sanity = sane.players[0].maxSanity;
  sane.players[0].hours = 4;
  sane.players[0].items = [{ id: "brandy", uses: 1 }];
  sane.modal = null;
  sane = eng.rest(sane, "sanity");
  const restSan = sane.log.map((l) => l.text).find((t) => /rests\./.test(t)) ?? "";
  ok(!/\+2 Sanity/.test(restSan) && /Sanity already whole/.test(restSan), `rest does not claim +2 Sanity when full (${restSan})`);
  sane.players[0].items = [{ id: "brandy", uses: 1 }];
  sane.modal = null;
  sane = eng.useItem(sane, 0);
  const brandy = sane.log.map((l) => l.text).find((t) => /Brandy|brandy/.test(t)) ?? sane.log[0]?.text ?? "";
  ok(!/\+2 Sanity/.test(brandy) && /already full/.test(brandy), `brandy does not claim +2 Sanity when full (${brandy})`);
} catch (err) {
  fails += 1;
  console.error("FAIL threw", err);
}

await server.close();
if (fails) {
  console.error(`v1.118 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.118 slip, lodging, strain and health checks passed");
