import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

try {
  const eng = await server.ssrLoadModule("/src/game/engine.ts");
  const people = await server.ssrLoadModule("/src/game/people.ts");
  const cards = await server.ssrLoadModule("/src/game/cards.ts");
  const outcomes = await server.ssrLoadModule("/src/game/outcomes.ts");
  const world = await server.ssrLoadModule("/src/game/world.ts");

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

  for (const card of cards.ENCOUNTERS) {
    for (const outcome of ["full", "complicated", "failure"]) {
      const line = outcomes.encounterLine(card.id, "A", outcome);
      ok(typeof line === "string" && line.length > 12 && !line.includes("asked about"), `${card.id} ${outcome} has a line`);
    }
  }

  const g0 = seated(11);
  const p0 = g0.players[0];
  ok(g0.displayVersion === "1.310" && g0.version === 1, "display version 1.310, save version 1");
  ok(g0.phase === "day" && p0.hours === 7, `solo dawn hours are 7 (got ${p0.hours}, phase ${g0.phase})`);
  ok(g0.log.some((l) => /hours left of 7/.test(l.text)), "dawn log names hours left of 7");

  ok(g0.decks["L-TC1"]?.includes("tc1") && g0.decks["L-TC1"]?.includes("tc3"), "Bank deck holds both Bank cards");
  ok(g0.decks["L-TC2"]?.includes("tc2") && !g0.decks.city?.includes("tc2"), "St Paul's card is not in the City deck");
  ok(!["tc1", "tc2", "tc3"].some((id) => g0.decks.city?.includes(id)), "City deck has no Bank or cathedral interior");
  ok(g0.decks["L-DL3"]?.join() === "dl3" || (g0.decks["L-DL3"]?.includes("dl3") && !g0.decks["L-DL3"]?.includes("dl2")), "Foreshore deck is the mud, not the den");
  ok(g0.decks["L-DL2"]?.includes("dl2") && !g0.decks.docks?.includes("dl2"), "opium card stays at the den");

  let museum = seated(11);
  museum.players[0].site = "L-TC4";
  museum.hidden["L-TCH"] = true;
  museum.decks["L-TC4"] = [];
  museum.discards["L-TC4"] = [];
  museum.decks.city = ["tc2"];
  museum.discards.city = [];
  museum.decks.street = ["st3"];
  museum.discards.street = [];
  museum = eng.doAction(museum, "investigate");
  ok(museum.modal?.kind === "roll" && museum.modal.cardId === "st3", `an empty museum draws the street, not the Bank (${museum.modal?.cardId})`);
  ok(!museum.modal?.flavor?.includes("not under the dome"), "museum is not handed St Paul's as an elsewhere card");
  ok(museum.decks.city?.includes("tc2"), "the City deck is not raided for a museum visit");

  let empty = seated(11);
  empty.players[0].site = "L-TC4";
  empty.hidden["L-TCH"] = true;
  for (const key of ["L-TC4", "city", "street"]) {
    empty.decks[key] = [];
    empty.discards[key] = [];
  }
  empty = eng.doAction(empty, "investigate");
  ok(empty.modal?.kind !== "roll", "empty decks do not invent a card");
  ok(!empty.log.some((l) => /st1|A Kindness with a Hook/.test(l.text)), "empty decks do not name st1");
  ok(empty.log.some((l) => /street deck/.test(l.text)) && empty.log.some((l) => /no honest card|no meeting/i.test(l.text)), "empty decks warn and decline");

  let shore = seated(11);
  shore.players[0].site = "L-DL3";
  shore.hidden["L-DLH"] = true;
  shore.decks["L-DL3"] = ["dl3"];
  shore.discards["L-DL3"] = [];
  shore.decks.docks = ["dl2"];
  shore.discards.docks = [];
  shore = eng.doAction(shore, "investigate");
  ok(shore.modal?.cardId === "dl3", "foreshore draws its own card before the district");
  ok(shore.modal?.flavor?.includes("shoe"), "foreshore uses the mud prose, not the pipe-room");

  let trip = seated(11);
  trip.players[0].site = "L-WC2";
  trip.players[0].hours = 7;
  trip.weather = { id: "clear", daysLeft: 2 };
  const plan = eng.plans(trip, false).find((pl) => pl.site === "L-DL3" && !pl.overnight);
  ok(plan?.hours === 2, `Foreshore plan is 2 hours (got ${plan?.hours})`);
  const before = trip.players[0].hours;
  trip = eng.confirmTravel(trip, "L-DL3", false, true, false);
  ok(before - trip.players[0].hours === plan.hours, `travel deducts the planned hours (${before} → ${trip.players[0].hours})`);
  ok(trip.log.some((l) => /−2 hours/.test(l.text) && /Foreshore/.test(l.text)), "travel log names −2 hours");

  let market = seated(11);
  market.players[0].site = "L-WC1";
  market.players[0].shillings = 13;
  market.players[0].hours = 7;
  market.players[0].reagents = 0;
  if (market.players[0].companion?.id === "gammage") market.players[0].companion = { id: "rook", bond: 1, emotion: "calm" };
  market.moods.whitechapel = "fearful";
  market.rows.market = ["brandy", "laudanum", "chalk", "salts"];
  ok(eng.itemPrice(market, "brandy") === 1, "brandy lists at 1s");
  ok(eng.reagentCost(market) === 2, "reagent lists at 2s away from the dock");
  market = eng.doAction(market, "market");
  ok(market.players[0].hours === 7 && market.modal?.kind === "market" && !market.log.some((l) => /opens the market/.test(l.text)), "opening the market spends nothing");
  market = eng.buy(market, 0);
  ok(market.players[0].hours === 6 && market.log.some((l) => /1 hour at the market/.test(l.text)), "the first purchase spends the stated hour");
  ok(market.players[0].shillings === 12, `brandy leaves 12s (got ${market.players[0].shillings})`);
  market = eng.buyReagent(market);
  ok(market.players[0].shillings === 10 && market.players[0].reagents === 1, `reagent is an honest 2s (purse ${market.players[0].shillings})`);
  ok(market.log.some((l) => /reagent for 2s/.test(l.text)), "reagent price is in the log");

  let clock = seated(11);
  clock.phase = "night";
  clock.modal = { kind: "night" };
  clock.terror = 10;
  clock.imperatives[0].clock = 5;
  clock.imperatives[1].clock = 0;
  clock.nightQ = [{ t: "clocks" }];
  clock = eng.advanceNight(clock);
  ok(clock.imperatives[0].clock === 3, `terror-10 clock 5+2 resets to 3 (got ${clock.imperatives[0].clock})`);
  ok(clock.imperatives[1].clock === 2, "a clock that does not reach 6 simply advances");
  const clockText = clock.nightLog.map((l) => l.text).join(" ");
  ok(/set to 3/.test(clockText) && /Extra pips are lost/.test(clockText), "calamity prose matches the reset");
  ok(!/eases/.test(clockText), "a rising clock is not said to ease");

  const card = cards.CARD_BY_ID.tc3;
  let peril = seated(11);
  peril.players[0].site = "L-TC3";
  peril.sites["L-TC3"].state = "tense";
  peril.moods.city = "tense";
  peril.modal = {
    kind: "roll",
    title: card.title,
    flavor: card.flavor,
    category: "hostile",
    cardId: "tc3",
    approaches: card.approaches,
    ctx: { type: "encounter" },
  };
  peril = eng.cast(peril, "A", false);
  const lines = peril.modal.view.perilLines.join(" | ");
  ok((lines.match(/Tense: \+1 Peril/g) || []).length === 1 && !lines.includes("Tense site"), `hostile tense counts once (${lines})`);
  ok(/vs Target/.test(peril.modal.view.formula) && /die \d+ \+ Peril/.test(peril.modal.view.formula) && /: (Full Success|Complicated Success|Failure)$/.test(peril.modal.view.formula), peril.modal.view.formula);
  ok(!/Score 0 against 0/.test(peril.modal.view.formula), "tested roll is not a zero score");
  const prose = outcomes.encounterLine("tc3", "A", peril.modal.view.outcome);
  peril = eng.accept(peril);
  ok(peril.modal.view.settled && peril.modal.view.prose === prose, "accept keeps the card and writes the outcome");
  ok(peril.log[0].text.includes(prose) && /Full Success|Complicated Success|Failure/.test(peril.log[0].text), "the city log keeps the outcome and the prose");
  peril = eng.carryOn(peril);
  ok(peril.modal?.cardId !== "tc3", "carry on leaves the encounter");

  let free = seated(11);
  const hospital = free.players[0];
  hospital.site = "L-WC2";
  const ward = (await server.ssrLoadModule("/src/game/world.ts")).SITE_BY_ID["L-WC2"].approaches;
  free.modal = { kind: "roll", title: "Wards", flavor: "Pay.", approaches: ward, ctx: { type: "site" } };
  free = eng.cast(free, "A", false);
  ok(free.modal.view.formula.startsWith("No roll"), `no-test has no fake target (${free.modal.view.formula})`);

  let lodge = seated(11);
  const who = lodge.players[0];
  who.site = "L-WC1";
  who.health = who.maxHealth - 2;
  lodge.phase = "night";
  lodge.modal = { kind: "night" };
  lodge.nightQ = [{ t: "lodging" }];
  lodge = eng.advanceNight(lodge);
  ok(lodge.nightQ[0]?.t === "mend", "safe lodging offers a recovery instead of inventing one");
  lodge = eng.advanceNight(lodge);
  ok(lodge.modal?.kind === "fork" && lodge.modal.options?.some((o) => o.id === "lodge-health"), "the offer is Health or Sanity");
  const hp = lodge.players[0].health;
  lodge = eng.fork(lodge, "lodge-health");
  ok(lodge.players[0].health === hp + 1, "the chosen mend is applied");
  ok(lodge.log.some((l) => /mends 1 Health/.test(l.text)), "the mend is logged as 1 Health");

  let gone = seated(11);
  const mate = gone.players[0].companion;
  ok(!!mate, "solo starts with a named companion");
  const mateName = people.COMPANIONS?.find?.((c) => c.id === mate.id)?.name;
  gone.pressures = [{ uid: "p2", id: "P2", deadline: 1, site: gone.players[0].site, area: "whitechapel" }];
  gone.phase = "night";
  gone.modal = { kind: "night" };
  gone.nightQ = [{ t: "deadlines" }];
  gone = eng.advanceNight(gone);
  ok(gone.players[0].companion === null, "an ignored companion pressure sends them away");
  ok(gone.log.some((l) => /gone by morning/.test(l.text)), `the leaving is announced (${gone.log.slice(0, 3).map((l) => l.text).join(" / ")})`);
  if (mateName) ok(gone.log.some((l) => l.text.includes(mateName)), "the companion is named");

  let rest = seated(11);
  rest.players[0].health = rest.players[0].maxHealth - 4;
  const hBefore = rest.players[0].health;
  rest = eng.rest(rest, "health");
  ok(rest.players[0].hours === 5, "rest spends 2 hours");
  ok(rest.players[0].health > hBefore && rest.log.some((l) => /−2 hours/.test(l.text) && /\+/.test(l.text) && /Health/.test(l.text)), "rest logs the hours and the health");

  ok((g0.decks["L-TC4"] ?? []).length >= 2 && g0.decks["L-TC4"].every((id) => cards.CARD_BY_ID[id]?.site === "L-TC4"), `museum deck is its own (${(g0.decks["L-TC4"] ?? []).join(",")})`);
  ok((g0.decks["L-TC3"] ?? []).length >= 2 && g0.decks["L-TC3"].every((id) => cards.CARD_BY_ID[id]?.site === "L-TC3"), `London Stone deck is its own (${(g0.decks["L-TC3"] ?? []).join(",")})`);
  const thin = Object.entries(g0.decks).filter(([key, ids]) => key !== "companions" && key !== "street" && !key.includes("_") && ids.length < 2 && cards.ENCOUNTERS.some((c) => c.site === key));
  ok(thin.length === 0, `every placed site has two cards (${thin.map(([k, ids]) => k + ":" + ids.length).join(",")})`);

  const second = ["dl3", "tc1", "tc2", "tc3", "st1", "wc1", "mb2", "dl1", "sb1", "as2"];
  for (const id of second) {
    const card = cards.CARD_BY_ID[id];
    let roll = seated(20 + id.length);
    roll.modal = {
      kind: "roll",
      title: card.title,
      flavor: card.flavor,
      category: card.category,
      cardId: card.id,
      approaches: card.approaches,
      ctx: { type: "encounter" },
    };
    roll = eng.cast(roll, "B", false);
    const outcome = roll.modal.view.outcome;
    const lineB = outcomes.encounterLine(id, "B", outcome);
    const lineA = outcomes.encounterLine(id, "A", outcome);
    roll = eng.accept(roll);
    ok(lineB !== lineA && roll.modal.view.prose === lineB, `${id} option B keeps its own ${outcome} line`);
    ok(roll.players[0].journal.some((j) => j.text.includes(card.title)), `${id} is written in the journal`);
  }

  let twice = seated(11);
  twice.players[0].site = "L-TC4";
  twice.hidden["L-TCH"] = true;
  twice.players[0].hours = 7;
  twice = eng.doAction(twice, "investigate");
  const firstCard = twice.modal?.cardId;
  twice = eng.cast(twice, "A", false);
  twice = eng.accept(twice);
  twice = eng.carryOn(twice);
  twice.players[0].hours = 7;
  twice = eng.doAction(twice, "investigate");
  ok(firstCard && twice.modal?.cardId && twice.modal.cardId !== firstCard, `museum draws two different cards (${firstCard} then ${twice.modal?.cardId})`);

  let lamp = seated(11);
  const purse = lamp.players[0].shillings;
  lamp = eng.doAction(lamp, "pass");
  ok(lamp.log.some((l) => /passes first and takes the lamp/.test(l.text) && /\+1s/.test(l.text) && new RegExp(`Purse ${purse + 1}s`).test(l.text)), "passing first names the lamp's +1s");

  let fight = seated(11);
  fight.players[0].site = "L-TC1";
  fight.players[0].hours = 7;
  fight.sites["L-TC1"].manifestation = { id: "wraith", hits: 0 };
  const off = eng.actions(seated(11)).find((a) => a.id === "confront");
  ok(off && !off.enabled && /face/.test(off.detail), `confront says why it is shut (${off?.detail})`);
  const on = eng.actions(fight).find((a) => a.id === "confront");
  ok(on?.enabled, "confront opens when something has a face");
  fight = eng.doAction(fight, "confront");
  ok(fight.modal?.category === "hostile", "a fight at the Bank is a hostile test");
  const force = fight.modal.approaches.find((a) => a.id === "force");
  const stakes = eng.listedStakes(fight, fight.players[0], force);
  ok(!/nothing changes/i.test(stakes) && /Health/.test(stakes) && /hit/i.test(stakes), `confront stakes are real (${stakes})`);
  fight = eng.cast(fight, "force", false);
  const bankPeril = fight.modal.view.perilLines.join(" | ");
  ok((bankPeril.match(/Tense: \+1 Peril/g) || []).length === 1 && !bankPeril.includes("Tense site"), `Bank fight counts tense once (${bankPeril})`);

  let atStone = seated(4);
  atStone.players[0].site = "L-TC3";
  const stoneMarket = eng.actions(atStone).find((a) => a.id === "market");
  ok(stoneMarket && !stoneMarket.enabled && /stall|tense/i.test(stoneMarket.detail), `tense London Stone explains the closed market (${stoneMarket?.detail})`);

  let cor = seated(11);
  cor.phase = "night";
  cor.modal = { kind: "night" };
  cor.sites[cor.players[0].site].state = "corrupted";
  const san = cor.players[0].sanity;
  cor.nightQ = [{ t: "corrupt" }];
  cor = eng.advanceNight(cor);
  ok(cor.players[0].sanity === san - 1, "a corrupted night takes exactly 1 Sanity");
  ok(cor.log.some((l) => /−1 Sanity/.test(l.text)) && cor.nightLog.some((l) => /−1 Sanity/.test(l.text)), "the Sanity loss is named in the night and in the log");

  let dawnClock = seated(11);
  dawnClock.phase = "night";
  dawnClock.modal = { kind: "night" };
  dawnClock.terror = 10;
  dawnClock.imperatives[0].clock = 5;
  dawnClock.nightQ = [{ t: "clocks" }, { t: "done" }];
  dawnClock = eng.advanceNight(dawnClock);
  ok(dawnClock.imperatives[0].clock === 3, "calamity still sets the clock to 3");
  dawnClock = eng.advanceNight(dawnClock);
  const dawnLines = dawnClock.modal?.kind === "dawn" ? dawnClock.modal.lines.join(" ") : "";
  ok(/clock stands at 3\/6/.test(dawnLines), `dawn repeats the clock the night just set (${dawnLines})`);

  let heir = seated(9);
  heir.players[0].health = 0;
  heir = eng.finalStand(heir, "truth");
  const profId = heir.modal.options[0];
  const startAt = people.PROF_BY_ID[profId].start;
  heir = eng.chooseHeir(heir, profId);
  const hd = heir.draft;
  const hBoon = hd.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon");
  const hShade = hd.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind !== "boon");
  heir = eng.patch(heir, { draft: { ...hd, name: "Successor", backId: hd.backOptions[0], traitIds: [hBoon, hShade] } });
  heir = eng.confirmInvestigator(heir);
  ok(heir.players[0].site === startAt, `successor starts at ${startAt} (got ${heir.players[0].site})`);
  ok(heir.players[0].journal.some((j) => /purse/i.test(j.text) && /deeds/i.test(j.text)), "successor is told the purse and the deeds carry");

  const small = ["L-TC3", "L-SB3", "L-SB4", "L-TC1", "L-TC2", "L-TC4", "L-TCH"];
  for (const id of small) ok((g0.decks[id]?.length ?? 0) >= 6, `${id} has a deck of ${g0.decks[id]?.length ?? 0}`);

  let stoneDeck = seated(3);
  stoneDeck.players[0].site = "L-TC3";
  stoneDeck.hidden["L-TCH"] = true;
  const stoneIds = [...(stoneDeck.decks["L-TC3"] ?? [])];
  const drawn = [];
  for (let i = 0; i < stoneIds.length; i++) {
    stoneDeck.players[0].hours = 8;
    stoneDeck = eng.doAction(stoneDeck, "investigate");
    ok(stoneDeck.modal?.kind === "roll", `London Stone draw ${i + 1} is a card`);
    drawn.push(stoneDeck.modal.cardId);
    stoneDeck.modal.view = {
      approachId: stoneDeck.modal.approaches[0].id,
      die: 2,
      dice: [2],
      peril: 0,
      score: 20,
      total: 2,
      outcome: "full",
      perilLines: [],
      scoreLines: [],
      notes: [],
    };
    stoneDeck = eng.carryOn(eng.accept(stoneDeck));
  }
  ok(new Set(drawn).size === stoneIds.length, `London Stone does not repeat before the deck is out (${drawn.join(",")})`);
  stoneDeck.players[0].hours = 8;
  stoneDeck = eng.doAction(stoneDeck, "investigate");
  ok(stoneIds.includes(stoneDeck.modal?.cardId), "reshuffle stays on London Stone");
  ok(stoneDeck.modal?.cardId !== drawn[drawn.length - 1], "reshuffle does not lead with the card just drawn");

  let foreign = seated(5);
  foreign.players[0].site = "L-TC4";
  foreign.hidden["L-TCH"] = true;
  foreign.decks["L-TC4"] = [];
  foreign.discards["L-TC4"] = [];
  foreign.decks.street = ["tc1"];
  foreign.discards.street = [];
  foreign = eng.doAction(foreign, "investigate");
  ok(foreign.modal?.kind !== "roll", "a Bank card on the street deck is not dealt at the Museum");
  ok(foreign.decks["L-TC1"]?.includes("tc1"), "the Bank card is returned to the Bank");

  const samples = [
    ["tc1", "A", "full"],
    ["tc1", "A", "complicated"],
    ["tc3", "B", "complicated"],
    ["tc3", "B", "failure"],
    ["sb3", "A", "full"],
    ["sb3", "B", "failure"],
    ["st2", "A", "complicated"],
    ["as2", "A", "failure"],
    ["dl1", "A", "full"],
    ["wc1", "B", "failure"],
  ];
  let matched = 0;
  for (const [id, approachId, outcome] of samples) {
    let g = seated(11);
    const card = cards.CARD_BY_ID[id];
    const approach = card.approaches.find((a) => a.id === approachId);
    g.players[0].site = card.site || g.players[0].site;
    if (id === "as2") g.standing.asia = { [g.players[0].id]: 0 };
    g.modal = {
      kind: "roll",
      title: card.title,
      flavor: card.flavor,
      approaches: card.approaches,
      cardId: card.id,
      ctx: { type: "encounter" },
      view: { approachId, die: 6, dice: [6], peril: 0, score: 8, total: 6, outcome, perilLines: [], scoreLines: [], notes: [] },
    };
    const stakes = eng.listedStakes(g, g.players[0], approach);
    g = eng.accept(g);
    const notes = g.modal.view.notes;
    const clause = stakes.split(outcome === "full" ? "Full:" : outcome === "complicated" ? "Complicated:" : "Fail:")[1] ?? "";
    const cut = clause.split(/Full:|Complicated:|Fail:|Cost either way:/)[0] ?? clause;
    let good = true;
    for (const n of notes) {
      const inStake = stakes.includes(n);
      if (!inStake) {
        good = false;
        ok(false, `${id} ${approachId} ${outcome} stake missing [${n}] from ${stakes}`);
      }
    }
    if (id === "tc3" && approachId === "B" && outcome === "complicated") {
      ok(/purse changes by \+2s/.test(stakes), `offer coin states the net (${stakes})`);
    }
    if (id === "as2" && outcome === "failure") {
      ok(/floor/.test(cut) && /Infamy/.test(cut), `standing floor is on the card (${cut})`);
    }
    if (good) matched += 1;
  }
  ok(matched === 10, `${matched} of 10 results match the listed stakes`);

  let docks = seated(8);
  docks.players[0].site = "L-DL1";
  docks.sites["L-DL1"].state = "tense";
  docks.players[0].hours = 3;
  const dockMarket = eng.actions(docks).find((a) => a.id === "market");
  ok(dockMarket?.enabled && /still open/.test(dockMarket.detail), `tense West India Docks keeps its stall (${dockMarket?.detail})`);
  docks.players[0].hours = 0;
  const noTravel = eng.actions(docks).find((a) => a.id === "travel");
  ok(noTravel && noTravel.enabled && noTravel.label === "Pass the day" && noTravel.detail === "No hours left. This passes the day.", noTravel?.detail);

  let mend = seated(6);
  mend.phase = "night";
  mend.modal = { kind: "night" };
  mend.players[0].site = "L-WC1";
  mend.players[0].health = mend.players[0].maxHealth;
  mend.players[0].sanity = mend.players[0].maxSanity - 1;
  mend.nightQ = [{ t: "lodging" }];
  mend = eng.advanceNight(mend);
  mend = eng.advanceNight(mend);
  const mendOpts = mend.modal?.kind === "fork" ? mend.modal.options : [];
  ok(mend.modal?.kind === "fork" && mendOpts.every((o) => o.id !== "lodge-health"), `full Health is not offered a mend (${mend.modal?.kind} ${mendOpts.map((o) => o.id).join(",")})`);
  ok(mendOpts.some((o) => o.id === "lodge-sanity"), "Sanity can still be quieted");

  let moved = seated(4);
  moved.day = 4;
  moved.phase = "night";
  moved.modal = { kind: "night" };
  moved.terror = 8;
  moved.imperatives[0].stage = 0;
  moved.imperatives[0].clock = 1;
  moved.nightQ = [{ t: "done" }];
  moved = eng.advanceNight(moved);
  const movedText = moved.modal?.kind === "dawn" ? moved.modal.lines.join(" ") : "";
  ok(/moves on without you/.test(movedText) && /1\/6 → 3\/6/.test(movedText) && /Terror 8/.test(movedText), `clock says why it moved (${movedText})`);
  ok(moved.log.some((l) => /moves on without you/.test(l.text) && /1\/6 → 3\/6/.test(l.text)), "the clock change is in the log");

  let truth = seated(2);
  const vp0 = truth.players[0].vp;
  truth.players[0].health = 0;
  truth = eng.finalStand(truth, "truth");
  ok(truth.log.some((l) => /Speak a truth/.test(l.text) && /\+2 deeds/.test(l.text) && /−5 deeds/.test(l.text)), "Speak a truth logs both deed changes");
  ok(truth.players[0].vp === vp0 + 2 - 5, "Speak a truth is +2 then −5");

  let comp = seated(9);
  const compName = people.COMP_BY_ID[comp.players[0].companion.id].name;
  comp.phase = "night";
  comp.modal = { kind: "night" };
  comp.players[0].companion.bond = 1;
  comp.pressures = [{ uid: "p2x", id: "P2", site: comp.players[0].site, area: "whitechapel", deadline: 1 }];
  comp.nightQ = [{ t: "deadlines" }];
  comp = eng.advanceNight(comp);
  ok(!comp.notice, "a companion's leaving is not a second notice");
  ok(comp.nightLog.some((l) => l.text.includes(compName) && /Someone You Care About went unanswered/.test(l.text)), "the leaving is on the night card, and it says why");

  let early = eng.fresh(3);
  early = eng.patch(early, { playerCount: 1, heartId: "H1", globalId: "G1" });
  early = eng.beginCreation(early);
  const ed = early.draft;
  const eBoon = ed.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind === "boon");
  const eShade = ed.traitOptions.find((id) => people.TRAITS.find((t) => t.id === id)?.kind !== "boon");
  early = eng.patch(early, { draft: { ...ed, name: "Ada", professionId: people.PROFESSIONS[0].id, backId: ed.backOptions[0], traitIds: [eBoon, eShade] } });
  early = eng.confirmInvestigator(early);
  ok(early.phase === "dawn" && early.players[0].hours === 0, "before the first dawn the hours are still 0");

  const pockets = [...g0.itemDeck, ...g0.rows.market].filter((id) => id === "compass");
  ok(pockets.length === 1, `one Pocket Compass in the market deck (got ${pockets.length})`);
  ok((g0.decks["L-MB3"] ?? []).length >= 8, `Harley Street can last a campaign (${(g0.decks["L-MB3"] ?? []).length})`);
  ok((g0.decks["L-TC4"] ?? []).length >= 9, `the Museum can last a campaign (${(g0.decks["L-TC4"] ?? []).length})`);
  const bill = cards.ENCOUNTERS.find((c) => c.title === "The Unsent Bill");
  ok(bill?.approaches?.[0]?.cost?.s === 2, "the Unsent Bill takes 2 shillings");
  const billLine = outcomes.encounterLine(bill.id, "A", "full");
  ok(!/allows that choice/.test(billLine) && /shilling|notes/i.test(billLine), `the Unsent Bill is narrated (${billLine})`);

  let lowHours = seated(1);
  lowHours.players[0].hours = 1;
  const investigate = eng.actions(lowHours).find((a) => a.id === "investigate");
  ok(investigate && !investigate.enabled && investigate.detail === "Needs 2 hours.", investigate?.detail);
  const crisis = eng.actions(g0).find((a) => a.id === "pressure");
  ok(crisis && /at /.test(crisis.detail) && /Riot at the Brink/.test(crisis.detail), `the crisis names its place (${crisis?.detail})`);
  ok(g0.log.some((l) => /Riot at the Brink can be answered at /.test(l.text)), "dawn names where Terror can be pushed back");

  let strain = seated(3);
  const strainCard = cards.CARD_BY_ID.st4;
  strain.players[0].lastTest = { stat: "INT", skill: "investigation" };
  strain.modal = {
    kind: "roll",
    title: strainCard.title,
    flavor: strainCard.flavor,
    category: strainCard.category,
    approaches: strainCard.approaches,
    cardId: strainCard.id,
    ctx: { type: "encounter" },
  };
  strain = eng.cast(strain, "B", false);
  const perilText = strain.modal?.view?.perilLines?.join(" | ") ?? "";
  const scoreText = strain.modal?.view?.scoreLines?.join(" | ") ?? "";
  const formula = strain.modal?.view?.formula ?? "";
  ok(!/Strain/.test(scoreText), `strain is not listed under For you (${scoreText})`);
  ok(/Strain −2/.test(formula) && /tired/.test(formula), `strain is on the score (${formula})`);
  ok(!/Strain \+2/.test(perilText), `strain is not a false peril (${perilText})`);

  const tray = cards.ENCOUNTERS.find((c) => c.title === "The Instrument Tray");
  let xp = seated(6);
  const trayA = tray.approaches.find((a) => a.id === "A");
  xp.players[0].site = "L-MB3";
  xp.modal = {
    kind: "roll",
    title: tray.title,
    flavor: tray.flavor,
    approaches: tray.approaches,
    cardId: tray.id,
    ctx: { type: "encounter" },
  };
  const trayStakes = eng.listedStakes(xp, xp.players[0], trayA);
  const fullClause = (trayStakes.split("Full:")[1] ?? "").split(/Complicated:|Fail:|Cost either way:/)[0];
  const xpBits = fullClause.match(/\+\d+ XP/g) ?? [];
  ok(xpBits.length === 1, `XP is named once on a full result (${xpBits.join(", ") || fullClause})`);

  let named = "";
  for (let seed = 1; seed < 80 && !named; seed++) {
    let ev = seated(1);
    ev.phase = "night";
    ev.modal = { kind: "night" };
    ev.seed = seed;
    ev.nightBase = ev.terror;
    ev.nightQ = [{ t: "event" }];
    ev = eng.advanceNight(ev);
    const text = ev.nightLog.map((l) => l.text).join(" ");
    if (/Something terrible happened at /.test(text) && !/elsewhere/i.test(text)) named = text;
  }
  ok(!!named, `a terrible night names the place (${named || "none"})`);

  let breachChoice = "";
  for (let seed = 1; seed < 60 && !breachChoice; seed++) {
    let br = seated(2);
    br.phase = "night";
    br.modal = { kind: "night" };
    br.seed = seed;
    const ant = br.antagonists[0];
    br.sites[ant.site].state = "corrupted";
    br.nightQ = [{ t: "antagonists" }];
    for (let step = 0; step < 4 && br.modal?.kind !== "choice" && br.screen !== "epilogue"; step++) br = eng.advanceNight(br);
    if (br.modal?.kind === "choice") breachChoice = br.modal.text;
  }
  ok(breachChoice === "A breach. Choose a connected site to worsen.", `every breach asks the same question (${breachChoice})`);

  let noop = seated(2);
  noop.phase = "night";
  noop.modal = { kind: "night" };
  for (const imp of noop.imperatives) imp.stage = 4;
  noop.nightQ = [{ t: "clocks" }];
  noop = eng.advanceNight(noop);
  ok(!/\d\/6 → \d\/6/.test(noop.nightLog.map((l) => l.text).join(" ")), "a clock that does not move is not printed");

  const stateRank = { sanctified: 0, normal: 0, tense: 1, blighted: 2, infested: 3, abandoned: 4, corrupted: 5 };
  let finale = seated(4);
  finale.phase = "night";
  finale.modal = { kind: "night" };
  finale.day = 4;
  finale.terror = 14;
  finale.nightBase = 14;
  finale.sites["L-SB3"].state = "corrupted";
  finale.omen = ["L-SB3", "L-WC1", "L-TC2", "L-DL1"];
  finale.nightQ = [{ t: "omen" }, { t: "clocks" }, { t: "done" }];
  finale.imperatives[0].clock = 4;
  finale.imperatives[1].clock = 4;
  let finaleSteps = 0;
  let crossedEarly = false;
  while (finale.screen !== "epilogue" && finaleSteps < 16) {
    finaleSteps += 1;
    if (finale.modal?.kind === "choice") {
      const sites = [...finale.modal.sites].sort((a, b) => (stateRank[finale.sites[a]?.state] ?? 9) - (stateRank[finale.sites[b]?.state] ?? 9));
      finale = eng.chooseSpread(finale, sites[0]);
      if (finale.screen === "epilogue") crossedEarly = true;
      continue;
    }
    if (finale.modal?.kind === "night" || (finale.phase === "night" && !finale.modal)) {
      finale = eng.advanceNight(finale);
      continue;
    }
    break;
  }
  const finaleText = finale.nightLog.map((l) => `${l.title}: ${l.text}`).join(" || ");
  ok(!crossedEarly && finale.result?.defeat && finale.screen === "epilogue", `the final night finishes before the end screen (${finale.screen} ${finale.result?.reason})`);
  ok(/Breach at /.test(finale.result?.reason ?? ""), `the end names what pushed Terror over (${finale.result?.reason})`);
  ok(finale.nightLog.some((l) => /Breach at /.test(l.text) && /Terror \d+ → \d+/.test(l.text)), `the breach card shows the Terror step (${finaleText})`);
  ok(!finale.nightLog.some((l) => l.title === "Clocks"), "terror 15 ends the night before later cards");
  ok(finale.terror === 15, `terror stops at 15 (got ${finale.terror})`);

  let clocks = seated(4);
  clocks.phase = "night";
  clocks.modal = { kind: "night" };
  clocks.terror = 11;
  clocks.nightBase = 11;
  clocks.day = 4;
  clocks.imperatives[0].clock = 2;
  clocks.imperatives[1].clock = 2;
  clocks.nightQ = [{ t: "clocks" }];
  clocks = eng.advanceNight(clocks);
  const movedClocks = clocks.nightLog.map((l) => l.text).join(" ");
  ok(/\d\/6 → \d\/6/.test(movedClocks) && !/(\d)\/6 → \1\/6/.test(movedClocks), `clock moves are numbered, and unchanged clocks are not (${movedClocks})`);

  let spike = seated(5);
  spike.phase = "night";
  spike.modal = { kind: "night" };
  spike.day = 8;
  spike.terror = 8;
  spike.nightBase = 8;
  for (const id of spike.omen.slice(0, 4)) spike.sites[id].state = "corrupted";
  spike.imperatives[0].clock = 5;
  spike.imperatives[1].clock = 5;
  spike.nightQ = [{ t: "nightroll" }, { t: "event" }, { t: "omen" }, { t: "omen" }, { t: "omen" }, { t: "omen" }, { t: "clocks" }, { t: "antagonists" }, { t: "done" }];
  let spikeSteps = 0;
  while ((spike.modal?.kind === "night" || spike.modal?.kind === "choice" || spike.modal?.kind === "fork" || spike.modal?.kind === "dawn") && spikeSteps < 24) {
    spikeSteps += 1;
    if (spike.modal.kind === "choice") {
      const sites = [...spike.modal.sites].sort((a, b) => (stateRank[spike.sites[a]?.state] ?? 9) - (stateRank[spike.sites[b]?.state] ?? 9));
      spike = eng.chooseSpread(spike, sites[0]);
    } else if (spike.modal.kind === "fork") spike = eng.fork(spike, spike.modal.options[0].id);
    else if (spike.modal.kind === "dawn") break;
    else spike = eng.advanceNight(spike);
    if (spike.screen === "epilogue") break;
  }
  ok(spike.terror - 8 <= 6, `one night cannot jump Terror by 7 or more (8 → ${spike.terror})`);

  let hall = seated(3);
  hall.phase = "night";
  hall.modal = { kind: "night" };
  hall.sites["L-SB2"].state = "corrupted";
  hall.omen = ["L-SB2"];
  hall.nightQ = [{ t: "omen" }];
  for (let step = 0; step < 4 && hall.modal?.kind !== "choice"; step++) hall = eng.advanceNight(hall);
  const hallSites = hall.modal?.kind === "choice" ? hall.modal.sites : [];
  ok(hall.modal?.kind === "choice" && hallSites.length >= 2 && hallSites.length <= 5, `Borough breach offers ${hallSites.length} sites`);
  ok(hallSites.every((id) => world.SITE_BY_ID[id]?.area === "southwark"), `Borough breach stays in Southwark (${hallSites.join(",")})`);
  let paris = seated(3);
  paris.phase = "night";
  paris.modal = { kind: "night" };
  paris.sites.E4.state = "corrupted";
  paris.omen = ["E4"];
  paris.nightQ = [{ t: "omen" }];
  for (let step = 0; step < 4 && paris.modal?.kind !== "choice"; step++) paris = eng.advanceNight(paris);
  const parisSites = paris.modal?.kind === "choice" ? paris.modal.sites : [];
  ok(parisSites.length >= 2 && parisSites.length <= 5, `an overseas breach still offers a choice (${parisSites.length})`);
  if (hall.modal?.kind === "choice" && hallSites.length >= 2) {
    const a = eng.chooseSpread(hall, hallSites[0]);
    const b = eng.chooseSpread(hall, hallSites[1]);
    const ta = a.nightLog.at(-1)?.text ?? "";
    const tb = b.nightLog.at(-1)?.text ?? "";
    ok(ta.startsWith("The breach worsens") && tb.startsWith("The breach worsens"), `breach wording matches (${ta} || ${tb})`);
  } else ok(false, "could not compare breach wording");

  let stone = seated(2);
  stone.players[0].site = "L-TC3";
  stone.players[0].hours = 4;
  stone.terror = 6;
  stone.pressures = [{ uid: "riot-stone", id: "P1", site: "L-TC3", area: "city", deadline: 2 }];
  stone = eng.doAction(stone, "pressure");
  ok(stone.modal?.kind === "fork" && /Riot/.test(stone.modal.title ?? "") && !/Strange Phenomenon/.test(stone.modal.title ?? "") && stone.players[0].hours === 4 && stone.terror === 6, `answering the riot opens its own window (${stone.modal?.kind} ${stone.modal?.title})`);
  const closed = eng.dismissChooser(stone);
  ok(closed.players[0].hours === 4 && closed.modal === null, "closing the riot spends nothing");
  stone = eng.fork(stone, stone.modal.options[0].id);
  ok(stone.terror === 5 && !stone.pressures.some((p) => p.uid === "riot-stone"), `Riot at London Stone lowers Terror (${stone.terror})`);

  let quiet = seated(2);
  quiet.phase = "night";
  quiet.modal = { kind: "night" };
  quiet.nightQ = [{ t: "corrupt" }];
  quiet = eng.advanceNight(quiet);
  ok(!quiet.nightLog.some((l) => l.title === "Corrupted night"), "a clean night does not say Corrupted night");

  let calamity = seated(2);
  calamity.phase = "night";
  calamity.modal = { kind: "night" };
  calamity.day = 4;
  calamity.terror = 4;
  calamity.nightBase = 4;
  calamity.imperatives[1].stage = 4;
  calamity.imperatives[0].clock = 5;
  calamity.imperatives[0].stage = 1;
  calamity.nightQ = [{ t: "clocks" }];
  calamity = eng.advanceNight(calamity);
  const calamityText = calamity.nightLog.map((l) => l.text).join(" ");
  ok(/5\/6 → 6\/6/.test(calamityText) && /set to 3\/6/.test(calamityText) && !/(\d)\/6 → \1\/6/.test(calamityText), `calamity shows the fill, then the reset (${calamityText})`);

  const noPeril = eng.actions(seated(1)).find((a) => a.id === "ritual");
  ok(noPeril && !noPeril.enabled && /reagent/i.test(noPeril.detail), `ritual says why it is shut (${noPeril?.detail})`);

  let passed = seated(1);
  passed.players[0].hours = 0;
  const travel = eng.actions(passed).find((a) => a.id === "travel");
  ok(travel && travel.enabled && travel.label === "Pass the day", `the travel tile passes the day at 0 hours (${travel?.label})`);

  let doubled = "";
  for (let seed = 1; seed < 40 && !doubled; seed++) {
    let ev = seated(1);
    ev.phase = "night";
    ev.modal = { kind: "night" };
    ev.seed = seed;
    ev.nightBase = ev.terror;
    ev.nightQ = [{ t: "event" }];
    ev = eng.advanceNight(ev);
    const text = ev.nightLog.map((l) => l.text).join(" ");
    const names = Object.values(world.SITE_BY_ID).map((s) => s.name);
    if (names.some((n) => text.includes(`${n}. ${n}`))) doubled = text;
  }
  ok(!doubled, `place names are not doubled (${doubled || "none"})`);

  function looksSafe(g, p) {
    const s = world.SITE_BY_ID[p.site];
    const st = g.sites[p.site]?.state;
    if (!s) return false;
    if (s.type === "ruin") return false;
    if (st === "sanctified") return true;
    if (s.type === "sacred" && st !== "infested" && st !== "corrupted") return true;
    if (s.populous && st !== "abandoned" && st !== "infested" && st !== "corrupted" && (p.shillings >= 1 || s.id === "L-WC1")) return true;
    return false;
  }
  function careful(seed) {
    let g = seated(seed);
    let steps = 0;
    let stuck = 0;
    let prev = "";
    while (!g.result && g.day < 9 && steps < 900) {
      steps += 1;
      const key = `${g.day}:${g.phase}:${g.modal?.kind ?? ""}:${g.players[0].site}:${g.players[0].hours}:${g.terror}:${g.nightQ.length}`;
      stuck = key === prev ? stuck + 1 : 0;
      prev = key;
      if (stuck > 4) break;
      const m = g.modal;
      if (m?.kind === "dawn") {
        g = eng.dismissDawn(g);
        continue;
      }
      if (m?.kind === "night" || (g.phase === "night" && !m)) {
        g = eng.advanceNight(g);
        continue;
      }
      if (m?.kind === "choice") {
        const sites = [...m.sites].sort((a, b) => (stateRank[g.sites[a]?.state] ?? 9) - (stateRank[g.sites[b]?.state] ?? 9));
        g = eng.chooseSpread(g, sites[0]);
        continue;
      }
      if (m?.kind === "fork") {
        const p = g.players[0];
        const want = p.health / p.maxHealth <= p.sanity / p.maxSanity ? "lodge-health" : "lodge-sanity";
        const id = m.options.some((o) => o.id === want) ? want : m.options[0].id;
        g = eng.fork(g, id);
        continue;
      }
      if (m?.kind === "roll") {
        if (!m.view) {
          const next = eng.cast(g, m.approaches[0].id, false);
          if (!next.modal || next.modal.kind !== "roll" || !next.modal.view) {
            g = m.ctx?.type === "encounter" && eng.canDecline(g) ? eng.decline(g) : eng.closeModal(g);
          } else g = next;
        } else if (!m.view.settled) g = eng.accept(g);
        else g = eng.carryOn(g);
        continue;
      }
      if (m?.kind === "rest") {
        const p = g.players[g.active];
        const which = p.health / p.maxHealth <= p.sanity / p.maxSanity ? "health" : "sanity";
        g = eng.rest(g, which);
        continue;
      }
      if (m?.kind === "final") break;
      if (m && !["help", "sheet", "journal", "case"].includes(m.kind)) {
        g = eng.closeModal(g);
        continue;
      }
      if (g.phase !== "day") break;
      const p = g.players[g.active];
      const acts = eng.actions(g);
      const hurt = p.health <= p.maxHealth - 2 || p.sanity <= p.maxSanity - 2;
      if (acts.find((a) => a.id === "pressure" && a.enabled)) {
        g = eng.doAction(g, "pressure");
        continue;
      }
      if (hurt && acts.find((a) => a.id === "rest" && a.enabled)) {
        g = eng.doAction(g, "rest");
        continue;
      }
      if (!looksSafe(g, p) && p.site !== "L-WC1") {
        const plan = eng.plans(g, false).find((pl) => pl.site === "L-WC1" && !pl.overnight);
        if (plan) {
          g = eng.confirmTravel(g, "L-WC1", false, true, false);
          continue;
        }
      }
      g = eng.doAction(g, "pass");
    }
    return g;
  }
  const carefulSeeds = [4, 11, 28];
  const reached = carefulSeeds.map((seed) => {
    const g = careful(seed);
    return { seed, day: g.day, terror: g.terror, defeat: !!g.result?.defeat, reason: g.result?.reason ?? "" };
  });
  const lived = reached.filter((r) => r.day >= 9).length;
  ok(lived >= 2, `a careful run reaches day 9 in at least 2 of 3 (${reached.map((r) => `s${r.seed}:d${r.day}/t${r.terror}${r.defeat ? " lost" : ""}`).join("; ")})`);

} catch (err) {
  fails += 1;
  console.error(err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.1 engine checks passed");
