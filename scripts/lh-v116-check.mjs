import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

function seated(seed = 11) {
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
    if (g.modal.kind === "horror" || g.modal.kind === "roll") continue;
    break;
  }
  return g;
}

function lines(g) {
  return g.log.map((l) => l.text);
}

try {
  const base = seated();
  ok(base.displayVersion === "1.310" && base.version === 1, "display version 1.310");
  ok(base.players[0].hours === 7, `day 1 hours are 7 (got ${base.players[0].hours})`);

  let rare = seated();
  const purse = rare.players[0].shillings;
  rare.players[0].site = "L-DL1";
  rare.players[0].hours = 7;
  rare.pressures = [{ uid: "P3-test", id: "P3", site: "L-DL1", area: "docks", deadline: 2 }];
  rare.modal = null;
  const answer = eng.actions(rare).find((a) => a.id === "pressure");
  ok(!!answer?.enabled && /4s and 1 hour/.test(answer.detail), `answer offers 4s and 1 hour (${answer?.detail})`);
  const opened = eng.doAction(rare, "pressure");
  ok(opened.modal?.kind === "fork", `rare opportunity opens a confirm window (${opened.modal?.kind})`);
  ok(opened.players[0].shillings === purse && opened.players[0].hours === 7, `open spends nothing (purse ${opened.players[0].shillings}, hours ${opened.players[0].hours})`);
  const closed = eng.dismissChooser(opened);
  ok(closed.modal == null && closed.players[0].shillings === purse && closed.players[0].hours === 7, "close spends nothing");
  ok(closed.pressures.some((p) => p.id === "P3"), "close leaves the opportunity");
  const confirmed = eng.fork(opened, opened.modal.options[0].id);
  const costLines = lines(confirmed).filter((t) => /4s and 1 hour/.test(t));
  ok(confirmed.players[0].shillings === purse - 4 && confirmed.players[0].hours === 6, `confirm spends 4s and 1 hour (purse ${confirmed.players[0].shillings}, hours ${confirmed.players[0].hours})`);
  ok(costLines.length === 1 && /spends 4s and 1 hour/.test(costLines[0]), `cost logged once (${costLines.join(" | ")})`);
  ok(!lines(confirmed).some((t) => /−4s|−1 hour/.test(t)), "no second −4s or −1 hour line");

  let tug = seated();
  tug.players[0].hours = 7;
  tug.modal = null;
  const tugged = eng.doAction(tug, "personal");
  ok(tugged.modal?.kind === "roll" && tugged.modal.title === "A Thread Tugs" && tugged.players[0].hours === 7, "thread tugs opens with no spend");
  let paid = eng.cast(tugged, tugged.modal.approaches[0].id, false);
  paid = eng.accept(paid);
  const hourLines = lines(paid).filter((t) => /spends 2 hours\. Hours left 5\./.test(t));
  const minus = lines(paid).filter((t) => /−2 hours/.test(t));
  ok(paid.players[0].hours === 5, `thread tugs leaves 5 hours (got ${paid.players[0].hours})`);
  ok(hourLines.length === 1, `one spends-2-hours line (${hourLines.length})`);
  ok(minus.length === 0, `no second −2 hours line (${minus.join(" | ")})`);

  let fight = seated();
  fight.players[0].site = "L-WC1";
  fight.players[0].hours = 7;
  fight.sites["L-WC1"].manifestation = { id: "wraith", hits: 0 };
  fight.modal = null;
  const confront = eng.actions(fight).find((a) => a.id === "confront");
  ok(/Spend an hour/.test(confront?.detail ?? ""), `confront promises an hour (${confront?.detail})`);
  const choosing = eng.doAction(fight, "confront");
  ok(choosing.players[0].hours === 7, `opening confront spends nothing (hours ${choosing.players[0].hours})`);
  ok(choosing.modal?.approaches?.every((a) => /1 hour/.test(a.label)), `approaches show 1 hour (${choosing.modal?.approaches?.map((a) => a.label).join(", ")})`);
  const ward = eng.cast(choosing, "ward", false);
  const after = eng.accept(ward);
  const spent = lines(after).filter((t) => /spends 1 hour/.test(t));
  ok(after.players[0].hours === 6, `ward spends exactly 1 hour (hours ${after.players[0].hours})`);
  ok(spent.length === 1, `confront hour logged once (${spent.join(" | ")})`);

  let free = seated();
  free.players[0].site = "L-DL4";
  free.players[0].hours = 4;
  free.players[0].flags.push("free-fight");
  free.sites["L-DL4"].manifestation = { id: "wraith", hits: 0 };
  free.modal = null;
  const freeOpen = eng.doAction(free, "confront");
  const freeWard = eng.cast(freeOpen, "ward", false);
  ok(freeWard.players[0].hours === 4, `a fight the arrival already paid stays free (hours ${freeWard.players[0].hours})`);
  ok(freeOpen.modal?.approaches?.every((a) => /no hour/.test(a.label)), "free approaches do not promise an hour");

  function arrival(from, to, name) {
    let g = seated();
    g.players[0].site = from;
    g.players[0].hours = 7;
    g.players[0].shillings = 20;
    g.sites[to].manifestation = null;
    g.modal = null;
    g = eng.doAction(g, "travel");
    g = eng.confirmTravel(g, to, false, true, false);
    ok(g.players[0].site === to && g.modal?.ctx?.type === "encounter", `${name} lands on an encounter (${g.modal?.kind} ${g.modal?.ctx?.type})`);
    ok(!g.players[0].used.site, `${name} arrival has not used the site action`);
    g = resolveRoll(g);
    const site = eng.actions(g).find((a) => a.id === "site");
    ok(!!site?.enabled && !/already used today/.test(site.detail), `${name} site action stays open (${site?.label}: ${site?.detail})`);
    ok(!g.players[0].used.site, `${name} encounter did not mark the action used`);
  }
  arrival("L-SB4", "L-DL3", "Mudlarking");
  arrival("L-SB4", "L-DL1", "Docks");

  let stall = seated();
  stall.players[0].site = "L-WC1";
  stall.players[0].hours = 7;
  stall.players[0].shillings = 5;
  stall.rows.market = ["amulet", "lantern", "salts", "brandy"];
  stall.modal = null;
  ok(eng.itemPrice(stall, "amulet") === 5, `amulet is 5s at the Rookery (got ${eng.itemPrice(stall, "amulet")})`);
  const market = eng.doAction(stall, "market");
  ok(market.players[0].shillings === 5 && market.players[0].hours === 7, "opening the market spends nothing");
  const bought = eng.buy(market, 0);
  ok(bought.players[0].items.some((i) => i.id === "amulet"), "ancient amulet is gained");
  ok(bought.players[0].shillings === 0, `5s are spent (purse ${bought.players[0].shillings})`);
  ok(lines(bought).some((t) => /buys Ancient Amulet for 5s/.test(t)), "the log records the purchase");

  let clean = seated();
  clean.players[0].companion = null;
  clean.players[0].site = "L-WC3";
  clean.players[0].hours = 7;
  clean.players[0].reagents = 6;
  clean.players[0].evidence.A = 2;
  clean.sites["L-WC3"].state = "corrupted";
  clean.modal = null;
  const rite = eng.performRitual(clean, "great");
  const preview = eng.listedStakes(rite, rite.players[0], rite.modal.approaches[0]);
  ok(/−3 Sanity/.test(preview) && !/−4 Sanity/.test(preview), `great cleansing fail preview is −3 Sanity (${preview})`);

  let failed = seated();
  failed.players[0].site = "L-WC3";
  failed.players[0].hours = 7;
  failed.players[0].reagents = 6;
  failed.sites["L-WC3"].state = "blighted";
  failed.modal = null;
  let cleansing = eng.performRitual(failed, "cleanse");
  cleansing = eng.cast(cleansing, cleansing.modal.approaches[0].id, false);
  cleansing.modal.view.outcome = "failure";
  cleansing = eng.accept(cleansing);
  cleansing = eng.carryOn(cleansing);
  const said = eng.actions(cleansing).find((a) => a.id === "ritual")?.detail ?? "";
  ok(!cleansing.flags.some((f) => f.startsWith("cleansed:")), "a failed cleanse does not mark the site cleansed");
  ok(!/already cleansed today/.test(said), `ritual is not shut for the day (${said})`);

  let hospital = seated();
  hospital.players[0].site = "L-WC2";
  hospital.players[0].hours = 7;
  hospital.players[0].shillings = 10;
  hospital.modal = null;
  const wards = eng.doAction(hospital, "site");
  const noTest = wards.modal.approaches.find((a) => !a.test);
  const stakes = eng.listedStakes(wards, wards.players[0], noTest);
  ok(noTest && !/Fail:/.test(stakes) && !/Complicated:/.test(stakes), `no-test option omits fail and complicated (${stakes})`);

  let gallery = seated();
  gallery.players[0].site = "L-TC2";
  gallery.players[0].hours = 7;
  gallery.modal = null;
  const whisper = eng.doAction(gallery, "site");
  ok(whisper.modal?.kind === "roll" && whisper.players[0].hours === 7, "opening the whispering gallery spends nothing");

  let train = seated();
  train.players[0].xp = 3;
  train.players[0].hours = 7;
  train.modal = null;
  const lesson = eng.doAction(train, "train");
  ok(lesson.modal?.kind === "train" && lesson.players[0].hours === 7, "opening train spends nothing");

  let riot = seated();
  riot.players[0].site = "L-WC1";
  riot.players[0].hours = 7;
  riot.pressures = [{ uid: "P1-test", id: "P1", site: "L-WC1", area: "whitechapel", deadline: 2 }];
  riot.modal = null;
  const riotOpen = eng.doAction(riot, "pressure");
  ok(riotOpen.modal?.kind === "fork" && riotOpen.players[0].hours === 7, "opening answer riot spends nothing");
  const riotShut = eng.dismissChooser(riotOpen);
  ok(riotShut.players[0].hours === 7 && riotShut.pressures.some((p) => p.id === "P1"), "closing the riot spends nothing");

  let hired = seated();
  const companion = hired.players[0].companion?.id;
  hired = eng.dismissCompanion(hired);
  hired.players[0].site = "L-WC1";
  hired.players[0].hours = 7;
  hired.players[0].shillings = 20;
  hired.modal = null;
  const took = eng.hire(eng.doAction(hired, "hire"), companion);
  ok(took.players[0].companion?.id === companion, "hire still takes a companion");

  const route = eng.plans(seated(), false).find((p) => p.site === "L-DL3");
  ok(!!route && route.hours >= 1 && route.fare >= 0, `travel still prices the foreshore (${route?.hours}h ${route?.fare}s)`);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.116 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.116 action cost checks passed");
