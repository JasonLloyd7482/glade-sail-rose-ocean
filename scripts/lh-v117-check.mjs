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

function resolveRoll(g, guard = 0) {
  while (g.modal && guard < 12) {
    guard++;
    if (g.modal.kind === "roll") {
      if (!g.modal.view) g = eng.cast(g, g.modal.approaches[0].id, false);
      else if (!g.modal.view.settled) g = eng.accept(g);
      else g = eng.carryOn(g);
      continue;
    }
    if (g.modal.kind === "fork") {
      g = eng.fork(g, g.modal.options[0].id);
      continue;
    }
    break;
  }
  return g;
}

function calm(g, id) {
  const st = g.sites[id];
  if (!st) return;
  st.manifestation = null;
  if (st.state === "sanctified" || st.state === "abandoned") st.state = "tense";
}

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

try {
  const base = seated(11);
  ok(base.displayVersion === "1.310" && base.version === 1, "display version 1.310");

  let day = seated(11);
  const p0 = day.players[0];
  p0.site = "L-DL1";
  p0.hours = 7;
  p0.shillings = 12;
  day.modal = null;
  calm(day, "L-DL1");
  calm(day, "L-DL3");
  const before = eng.actions(day).find((a) => a.id === "site");
  ok(before?.label === "Manifests & Imports" && before.enabled && !/already used today/.test(before.detail), `docks action starts open (${before?.label}: ${before?.detail})`);

  day = eng.doAction(day, "travel");
  day = eng.confirmTravel(day, "L-DL3", false, true, false);
  ok(day.players[0].site === "L-DL3", `arrived at the foreshore (${day.players[0].site})`);
  ok(day.modal?.ctx?.type === "encounter", `foreshore arrival is an encounter (${day.modal?.kind} ${day.modal?.ctx?.type})`);
  day = resolveRoll(day);
  let mud = eng.actions(day).find((a) => a.id === "site");
  ok(mud?.label === "Mudlarking" && mud.enabled && !/already used today/.test(mud.detail), `mudlarking is open after the meeting (${mud?.label}: ${mud?.detail})`);
  day = eng.doAction(day, "site");
  ok(day.modal?.kind === "roll" && day.modal?.ctx?.type === "site", "mudlarking opens as the site action");
  day = resolveRoll(day);
  ok(day.players[0].used.siteIds?.includes("L-DL3") && !day.players[0].used.siteIds?.includes("L-DL1"), `only the foreshore is spent (${day.players[0].used.siteIds})`);

  day = eng.doAction(day, "travel");
  day = eng.confirmTravel(day, "L-DL1", false, true, false);
  ok(day.players[0].site === "L-DL1", `back at the docks (${day.players[0].site})`);
  if (day.modal?.ctx?.type === "encounter") day = resolveRoll(day);
  const docks = eng.actions(day).find((a) => a.id === "site");
  ok(docks?.label === "Manifests & Imports" && docks.enabled && !/already used today/.test(docks.detail ?? ""), `manifests still available (${docks?.label}: ${docks?.detail} enabled=${docks?.enabled} hours=${day.players[0].hours})`);
  day = eng.doAction(day, "site");
  const spent = eng.actions(day).find((a) => a.id === "site");
  ok(spent && !spent.enabled && /already used today/.test(spent.detail), `manifests show used after they are taken (${spent?.detail})`);

  let stall = seated(3);
  stall.players[0].site = "L-WC1";
  stall.players[0].hours = 7;
  stall.players[0].shillings = 8;
  stall.rows.market = ["cane", "cane", "lantern", "lantern"];
  stall.itemDeck = ["amulet", "revolver", "salts", "cane", "amulet", "brandy"];
  stall.modal = null;
  const opened = eng.doAction(stall, "market");
  const row = opened.rows.market;
  ok(new Set(row).size === row.length && row.length > 0, `rookery stall has no duplicates (${row.join(", ")})`);
  ok(row.includes("amulet"), `ancient amulet is in the stall (${row.join(", ")})`);
  ok(eng.itemPrice(opened, "amulet") === 5, `amulet is 5s (got ${eng.itemPrice(opened, "amulet")})`);
  ok(opened.players[0].shillings === 8 && opened.players[0].hours === 7, "opening the stall spends nothing");
  const idx = opened.rows.market.indexOf("amulet");
  const bought = eng.buy(opened, idx);
  ok(bought.players[0].items.some((i) => i.id === "amulet"), "the amulet is gained");
  ok(bought.players[0].shillings === 3, `5s are spent (purse ${bought.players[0].shillings})`);
  const purchase = bought.log.filter((l) => /buys Ancient Amulet/.test(l.text));
  ok(purchase.length === 1, `purchase logged once (${purchase.map((l) => l.text).join(" | ")})`);
  ok(new Set(bought.rows.market).size === bought.rows.market.length, `stall stays distinct after the sale (${bought.rows.market.join(", ")})`);

  let natural = seated(11);
  natural.players[0].site = "L-WC1";
  natural.players[0].hours = 7;
  natural.modal = null;
  const dayStall = eng.doAction(natural, "market").rows.market;
  ok(dayStall.includes("amulet") && new Set(dayStall).size === dayStall.length, `day 1 rookery stock keeps the amulet and no twins (${dayStall.join(", ")})`);

  let doom = seated(11);
  doom.players[0].site = "L-DL3";
  doom.players[0].hours = 7;
  doom.modal = null;
  const doomAct = eng.actions(doom).find((a) => a.id === "imp");
  ok(doomAct?.enabled && /2 hours/.test(doomAct.detail), `doom button shows its hour (${doomAct?.detail})`);
  const doomOpen = eng.doAction(doom, "imp");
  ok(doomOpen.players[0].hours === 7 && doomOpen.modal?.kind === "roll", "opening doom spends nothing");
  ok(doomOpen.modal?.approaches?.every((a) => /2 hours/.test(a.label)), `doom approaches show 2 hours (${doomOpen.modal?.approaches?.map((a) => a.label).join(" | ")})`);

  let clean = seated(11);
  clean.players[0].site = "L-WC3";
  clean.players[0].hours = 7;
  clean.players[0].reagents = 6;
  clean.sites["L-WC3"].state = "blighted";
  clean.modal = null;
  let rite = eng.performRitual(clean, "cleanse");
  rite = eng.cast(rite, rite.modal.approaches[0].id, false);
  rite.modal.view.outcome = "full";
  rite = eng.accept(rite);
  const cleansed = rite.log.filter((l) => l.text.includes("is cleansed."));
  ok(cleansed.length === 1, `is cleansed once (${cleansed.map((l) => l.text).join(" | ")})`);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.117 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.117 site and amulet checks passed");
