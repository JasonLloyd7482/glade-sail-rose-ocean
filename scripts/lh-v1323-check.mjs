import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const UNREADABLE = "This save can't be read. Start fresh.";
const SAVE_FAILED = "The game could not be saved just now. Play goes on.";
const DOCKS = "The docks have changed since you last walked them. A fresh card is drawn.";
const NOTHING = "Nothing new stirs here today.";
const FEARFUL = "Fearful: +2 Peril on Charm tests. Investigate draws 2, keeps 1.";
const ABANDONED = "Abandoned: the doors are shut. No crowd gathers here.";
const SEASON_LINE = "Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.";
const CORDON_DAWN = "By order of the Board of Health, the river police have closed the East End until the fever passes. No one is to cross the cordon on foot without good cause.";
const BANKS_DAWN = "Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?";

function ada() {
  let g = eng.fresh(9);
  g = eng.patch(g, { playerCount: 1, screen: "play", phase: "day" });
  g = eng.beginCreation(g);
  g = eng.draftName(g, "Ada");
  g = eng.draftProf(g, "inspector");
  g = eng.draftBack(g, "in-clerk");
  g = eng.draftTrait(g, "in-face");
  g = eng.draftTrait(g, "in-tunnel");
  g = eng.confirmInvestigator(g);
  g = eng.keepCommission(g, null);
  g = eng.dismissDawn(g);
  g = eng.debugCompanion(g, null);
  return g;
}

function leg(g, from, to, cab) {
  let next = eng.debugMove(g, from);
  next = eng.debugVitals(next, { hours: 12, shillings: 30 });
  const plan = eng.plans(next, cab).find((pl) => pl.site === to && !pl.overnight);
  return plan ? { hours: plan.hours, fare: plan.fare, label: eng.travelLabel(plan.hours, plan.legs, next.weather.id, next.players[0].traits, cab, next.season) } : null;
}

function ready(g) {
  g.hidden["L-WCH"] = true;
  g.modal = null;
  g.pending = null;
  g.phase = "day";
  return eng.debugVitals(g, { hours: 6 });
}

function pileHas(g, id) {
  const bags = [g.decks, g.discards];
  for (const bag of bags) {
    for (const [key, list] of Object.entries(bag ?? {})) {
      if (key === "companions") continue;
      if ((list ?? []).includes(id)) return true;
    }
  }
  return false;
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");

  ok(app.includes('const VER = "1.323"') && engine.includes('displayVersion: "1.323"'), "edition is 1.323");
  ok((root.match(/London Horror v1\.323/g) || []).length === 1, "tab shows London Horror v1.323 once");
  ok((play.match(/London Horror v1\.323/g) || []).length === 1, "board title shows London Horror v1.323 once");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('return v === VER || v === "1." + "322"'), "only v1.323 and v1.322 load");
  ok(!app.includes('"1." + "321"') && !root.includes('"321"'), "v1.321 and older are not on the allowlist");
  ok(root.includes('g.displayVersion==="1.323"||g.displayVersion==="1."+"322"'), "the boot check matches");
  ok(app.includes(UNREADABLE) && app.includes(SAVE_FAILED) && play.includes("data-save-error"), "unreadable and save-failed messages are wired");
  ok(!app.includes("This investigation could not be saved") && !engine.includes("A dealt card had no text"), "the old save and dealt-card lines are gone");
  ok(engine.includes("if (g.log.length > 300) g.log.length = 300") && engine.includes("p.journal.length > 4000"), "the log keeps 300 lines and the journal cap stays 4000");
  ok(book.includes("Edition v{version}") && (book.match(/\bid: [1-8],/g) || []).length === 8, "booklet still has 8 pages, each stamped Edition v");
  ok(book.includes("Page {page.id} of {last}") && book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Page X of 8, Previous disabled on 1, Next on the last");
  ok(book.includes(SEASON_LINE), "page 4 Season line is unchanged");
  ok(play.includes(FEARFUL) || engine.includes(FEARFUL), "Fearful is defined on the Season card");
  ok(engine.includes(FEARFUL) && engine.includes(ABANDONED), "both state lines are in the Season card");
  ok(play.includes("data-season-state") && play.includes("data-season-state-rule") && play.includes("break-words"), "the state line sits on the card and can wrap");
  ok(map.includes('data-map-tag="cordon"') && map.includes('game.season === "cordon" && area === "docks"') && map.includes(">Cordon<"), "Cordon is tagged on Docks & Limehouse only in that Season");
  ok(map.includes('data-map-tag="banks"') && map.includes('game.season === "banks" && s.id === "L-TC1"') && map.includes("Run on the Banks"), "Run on the Banks is tagged on the Bank only in that Season");
  const gate = debug.indexOf("if (!seat) return null");
  ok(gate >= 0 && debug.indexOf("Save tests") > gate && debug.indexOf("Break Slot 1") > gate && debug.indexOf("Fill log (310 lines)") > gate, "Save tests sit behind the seat gate");
  ok(debug.indexOf("Save tests") > debug.indexOf('aria-label="Set Season"'), "Save tests follow Set Season");
  ok(!play.includes("Break Slot 1") && !play.includes("debugAddUnknownCard"), "the plain board does not draw the Save tests");
  const breaker = app.slice(app.indexOf("const breakSlot1"), app.indexOf("const runSaveTest"));
  ok(breaker.includes("if (!id) return") && breaker.includes("seatKey(id)") && breaker.includes("broken: true") && !breaker.includes("SLOTS_KEY"), "Break Slot 1 writes only the seat table");
  ok(app.includes("repairLoaded") && app.includes("armSaveFail") && play.includes("onSaveTest"), "load repair and fail-next-save are wired");
  const hint = "Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. No roll: +1 Arcane.";
  ok(play.includes(hint), "the phenomenon case hint is still there");
  ok(app.includes("data-season-stamp") && play.includes("scrollTop <= 0.5") && play.includes("lh-vp-phone"), "This Run stamp and the phone VP bar are untouched");

  const card = eng.seasonCard("banks");
  const cordCard = eng.seasonCard("cordon");
  ok(card?.state === "Fearful" && card?.stateRule === FEARFUL && card?.rule.startsWith("The City is Fearful."), `Banks defines Fearful (${card?.stateRule})`);
  ok(cordCard?.state === "Abandoned" && cordCard?.stateRule === ABANDONED && cordCard?.rule.includes("Walking into Docks & Limehouse costs 1 extra Hour"), `Cordon defines Abandoned (${cordCard?.stateRule})`);
  ok(eng.seasonCard(undefined) == null, "Season None has no card");

  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    let g = eng.fresh(seed);
    g = eng.patch(g, { playerCount: 1 });
    g = eng.beginCreation(g);
    g = eng.draftName(g, "Ada");
    g = eng.draftProf(g, "inspector");
    g = eng.draftBack(g, "in-clerk");
    g = eng.draftTrait(g, "in-face");
    g = eng.draftTrait(g, "in-tunnel");
    g = eng.confirmInvestigator(g);
    seen.add(g.season);
  }
  ok(seen.has("cordon") && seen.has("banks"), `new games draw both Seasons (${[...seen].join(", ")})`);

  let kept = ada();
  const drawnSeason = kept.season;
  const reloaded = eng.repairLoaded(JSON.parse(JSON.stringify(kept)));
  ok(reloaded.season === drawnSeason && reloaded.displayVersion === "1.323", `a current save keeps its Season (${drawnSeason})`);
  let old = JSON.parse(JSON.stringify(kept));
  delete old.season;
  old.displayVersion = "1.322";
  old = eng.repairLoaded(old);
  ok(!old.season && old.displayVersion === "1.322", "a v1.322 save with no Season stays without one");

  const dawn = eng.keepCommission(eng.confirmInvestigator(eng.draftTrait(eng.draftTrait(eng.draftBack(eng.draftProf(eng.draftName(eng.beginCreation(eng.patch(eng.fresh(9), { playerCount: 1 })), "Ada"), "inspector"), "in-clerk"), "in-face"), "in-tunnel")), null);
  const wantDawn = dawn.season === "cordon" ? CORDON_DAWN : BANKS_DAWN;
  ok(dawn.day === 1 && dawn.modal?.kind === "dawn" && dawn.modal.lines.includes(wantDawn), "Dawn 1 carries the month's Season line");
  const day2 = eng.debugJump(eng.dismissDawn(dawn), 2, "dawn");
  ok(day2.season === dawn.season && day2.modal?.kind === "dawn" && !day2.modal.lines.includes(CORDON_DAWN) && !day2.modal.lines.includes(BANKS_DAWN), "Day 2 keeps the Season and drops the Chronicle line");

  let cord = eng.debugSeason(ada(), "cordon");
  ok(cord.sites["L-DL2"]?.state === "abandoned", `the den is Abandoned on the cordon (${cord.sites["L-DL2"]?.state})`);
  let plain = eng.debugSeason(cord, "");
  ok(!plain.season && plain.sites["L-DL2"]?.state === "tense" && plain.moods.city === "tense", "Season None restores the den and the City");
  let banks = eng.debugSeason(plain, "banks");
  ok(banks.moods.city === "fearful", `the City is Fearful on a run (${banks.moods.city})`);

  let apo = eng.fresh(3);
  apo = eng.patch(apo, { playerCount: 1 });
  apo = eng.beginCreation(apo);
  apo = eng.draftName(apo, "Sol");
  apo = eng.draftProf(apo, "apothecary");
  apo = eng.draftBack(apo, "orphan");
  apo = eng.draftTrait(apo, "hour");
  apo = eng.draftTrait(apo, "cold");
  apo = eng.confirmInvestigator(apo);
  apo = eng.debugSeason(apo, "cordon");
  ok(apo.players[0].site === "L-DL2" && apo.sites["L-DL2"]?.state !== "abandoned", `an investigator who starts at the den keeps its doors (${apo.sites["L-DL2"]?.state})`);

  const base = eng.debugSeason(eng.debugWeather(ada(), "clear"), "");
  const fever = eng.debugSeason(eng.debugWeather(ada(), "clear"), "cordon");
  const into = leg(base, "L-WC1", "L-DL1", false);
  const intoC = leg(fever, "L-WC1", "L-DL1", false);
  ok(into && intoC && intoC.hours === into.hours + 1 && intoC.label.includes("+1 Hr: the cordon"), `Rookery into the Docks pays the cordon (${into?.hours} → ${intoC?.hours} ${intoC?.label})`);
  const museum = leg(base, "L-TC4", "L-DL1", false);
  const museumC = leg(fever, "L-TC4", "L-DL1", false);
  ok(museum && museumC && museumC.hours === museum.hours + 1 && museumC.label.includes("+1 Hr: the cordon"), `British Museum into the Docks pays the cordon (${museum?.hours} → ${museumC?.hours} ${museumC?.label})`);
  const cabA = leg(base, "L-WC1", "L-DL1", true);
  const cabC = leg(fever, "L-WC1", "L-DL1", true);
  const cabM = leg(base, "L-TC4", "L-DL1", true);
  const cabMC = leg(fever, "L-TC4", "L-DL1", true);
  ok(cabA && cabC && cabA.hours === cabC.hours && cabA.fare === cabC.fare && !String(cabC.label).includes("cordon"), `a hansom from the Rookery ignores the cordon (${cabC?.hours}h ${cabC?.fare}s)`);
  ok(cabM && cabMC && cabM.hours === cabMC.hours && cabM.fare === cabMC.fare && !String(cabMC.label).includes("cordon"), `a hansom from the Museum ignores the cordon (${cabMC?.hours}h ${cabMC?.fare}s)`);
  const bridge = leg(base, "L-WC1", "L-SB1", false);
  const bridgeC = leg(fever, "L-WC1", "L-SB1", false);
  ok(bridge && bridgeC && bridge.hours === 3 && bridgeC.hours === 3 && !String(bridgeC.label).includes("cordon"), `Rookery to London Bridge stays 3H with no cordon tag (${bridgeC?.hours} ${bridgeC?.label})`);
  const insideA = leg(base, "L-DL1", "L-DL3", false);
  const insideC = leg(fever, "L-DL1", "L-DL3", false);
  ok(insideA && insideC && insideA.hours === insideC.hours, `a walk inside the Docks is unchanged (${insideC?.hours})`);
  const outA = leg(base, "L-DL1", "L-WC1", false);
  const outC = leg(fever, "L-DL1", "L-WC1", false);
  ok(outA && outC && outA.hours === outC.hours && !String(outC.label).includes("cordon"), `leaving the Docks is unchanged (${outC?.hours})`);
  const riverA = leg(base, "L-DL1", "L-SB1", false);
  const riverC = leg(fever, "L-DL1", "L-SB1", false);
  ok(riverA && riverC && riverA.hours === riverC.hours && riverA.fare === riverC.fare, `the river leg is unchanged (${riverC?.hours}h ${riverC?.fare}s)`);
  const steamA = leg(base, "L-DL1", "N1", false);
  const steamC = leg(fever, "L-DL1", "N1", false);
  ok(steamA && steamC && steamA.hours === steamC.hours && steamA.fare === steamC.fare, `the steamship is unchanged (${steamC?.hours}h ${steamC?.fare}s)`);
  const fog = eng.debugWeather(base, "fog");
  const fogC = eng.debugWeather(fever, "fog");
  const fogA = leg(fog, "L-WC1", "L-DL1", false);
  const fogBoth = leg(fogC, "L-WC1", "L-DL1", false);
  ok(fogA && fogBoth && fogBoth.hours === fogA.hours && fogBoth.hours === into.hours + 1 && fogBoth.label.includes("+1 Hr: weather or cordon (only 1)") && !fogBoth.label.includes("+1 HR FOG"), `fog and the cordon share one Hour (${fogBoth?.hours} ${fogBoth?.label})`);
  ok(fogA.label.includes("+1 HR FOG") && !fogA.label.includes("cordon"), `without a Season, Thick Fog still names itself (${fogA?.label})`);
  const caller = eng.debugSeason(eng.debugWeather(ada(), "fog"), "cordon");
  caller.players[0].traits = [...caller.players[0].traits, "weather_hours"];
  const ignored = leg(caller, "L-WC1", "L-DL1", false);
  const still = leg(eng.debugWeather(caller, "clear"), "L-WC1", "L-DL1", false);
  ok(ignored && still && ignored.hours === still.hours && ignored.hours === into.hours + 1 && ignored.label.includes("+1 Hr: the cordon"), `a Calling that ignores Weather Hours still pays the cordon (${ignored?.hours} ${ignored?.label})`);

  const street = ada().decks.street ?? [];
  ok(street.length === 4 && ["st1", "st2", "st3", "st4"].every((id) => street.includes(id)), `the street deck stays st1–st4 (${street.join(",")})`);

  let unknown = eng.debugAddUnknownCard(ada());
  unknown.decks.companions = ["not-a-card", ...(unknown.decks.companions ?? [])];
  unknown.decks["L-DL1"] = ["lh-unknown-card", ...(unknown.decks["L-DL1"] ?? [])];
  unknown.discards.street = ["lh-unknown-card", ...(unknown.discards.street ?? [])];
  const scrubbed = eng.repairLoaded(unknown);
  ok(!pileHas(scrubbed, "lh-unknown-card"), "an unknown card is dropped from every deck and discard");
  ok(scrubbed.decks.companions?.[0] === "not-a-card", "the companions deck is not stripped");
  ok((scrubbed.decks.street ?? []).length === 4, "scrubbing does not shrink the street deck");

  const opened = eng.debugOpenUnknownCard(ada());
  const site = opened.players[0].site;
  const pool = new Set(opened.decks[site] ?? []);
  const freshCard = eng.repairLoaded(opened);
  ok(!freshCard.modal || freshCard.modal.cardId !== "lh-unknown-card", "the unknown card is closed");
  ok(freshCard.log.some((l) => l.text === DOCKS), "the log says the docks have changed");
  ok(freshCard.modal?.kind === "roll" && pool.has(freshCard.modal.cardId), `a fresh card is drawn from the same deck (${freshCard.modal?.cardId})`);

  let reshuffle = ada();
  const here = reshuffle.players[0].site;
  const keep = (reshuffle.decks[here] ?? []).find((id) => id === "wc3") ?? reshuffle.decks[here][0];
  reshuffle.decks[here] = [];
  reshuffle.discards[here] = [keep];
  reshuffle = ready(reshuffle);
  const again = eng.doAction(reshuffle, "investigate");
  ok(again.modal?.cardId === keep, `an empty deck shuffles its discard and keeps drawing (${again.modal?.cardId})`);

  let barren = ada();
  const at = barren.players[0].site;
  barren.decks[at] = [];
  barren.discards[at] = [];
  barren = ready(barren);
  const none = eng.doAction(barren, "investigate");
  ok(none.players[0].journal.some((j) => j.text === NOTHING), "both empty shows Nothing new stirs here today");
  ok(none.modal?.cardId !== "st1" && none.modal?.title !== "A Kindness with a Hook", "an empty deck does not fall back to st1");

  let loop = ada();
  const at2 = loop.players[0].site;
  const seenId = (loop.decks[at2] ?? [])[0];
  loop.seenCards = [seenId];
  loop.decks[at2] = [seenId, "lh-unknown-card", seenId];
  loop.discards[at2] = [];
  loop = ready(loop);
  const once = eng.doAction(loop, "investigate");
  ok(once.players[0].journal.some((j) => j.text === NOTHING) && once.modal?.cardId !== "st1", "a silent redraw tries each card once and does not name another card");

  const filled = eng.debugFillLog(ada());
  ok(filled.log.length === 300 && filled.log[0].text === "Log line 310" && filled.log[299].text === "Log line 11" && !filled.log.some((l) => l.text === "Log line 1"), `the log keeps the newest 300 of 310 (${filled.log.length}, ${filled.log[0]?.text} … ${filled.log.at(-1)?.text})`);

  function openBank(g) {
    let next = eng.debugMove(g, "L-TC1");
    next = eng.debugRearm(next);
    next = eng.debugVitals(next, { hours: 6 });
    next.phase = "day";
    next.modal = null;
    return eng.doAction(next, "site");
  }
  function finishApproach(g, id) {
    return eng.carryOn(eng.accept(eng.cast(g, id, false)));
  }
  let loanGame = eng.debugSeason(ada(), "banks");
  loanGame = eng.debugVitals(loanGame, { shillings: 1 });
  const offer = openBank(loanGame);
  ok(offer.modal?.flavor?.includes("9s"), `the Bank offers 9s (${offer.modal?.flavor})`);
  let took = finishApproach(offer, "B");
  ok(took.players[0].shillings === 10 && took.players[0].loan === 12 && took.players[0].loanDue === 6, `the loan is 9s, owed as 12s (${took.players[0].shillings} / ${took.players[0].loan})`);
  const unpaid = eng.debugEndVoyage(took);
  const loanRow = unpaid.result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(loanRow?.label === "Unpaid loan −6" && loanRow?.vp === -6, `an unpaid Banks loan scores Unpaid loan −6 (${loanRow?.label} / ${loanRow?.vp})`);
  const keptTerms = eng.debugSeason(took, "");
  ok(keptTerms.players[0].loan === 12 && keptTerms.players[0].loanDue === 6, "a loan already taken keeps its terms");
  let ordinary = eng.debugSeason(ada(), "");
  ordinary = eng.debugVitals(ordinary, { shillings: 1 });
  const oldOffer = openBank(ordinary);
  const oldTook = finishApproach(oldOffer, "B");
  const oldRow = eng.debugEndVoyage(oldTook).result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(oldTook.players[0].shillings === 7 && oldTook.players[0].loan === 8 && oldRow?.label === "Unpaid loan" && oldRow?.vp === -4, `the ordinary loan stays 6s, 8s, and −4 (${oldRow?.label} ${oldRow?.vp})`);
  ok(unpaid.result && (eng.seasonStamp(took.season) === "A Run on the Banks"), "End voyage still knows the Season name");
} catch (err) {
  fails += 1;
  console.error("FAIL threw", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("lh-v1323-check passed");
