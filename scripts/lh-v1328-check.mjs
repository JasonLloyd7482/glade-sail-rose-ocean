import { readFileSync } from "node:fs";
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

const UNREADABLE = "This save can't be read. Start fresh.";
const SAVE_FAILED = "The game could not be saved just now. Play goes on.";
const DOCKS = "The docks have changed since you last walked them. A fresh card is drawn.";
const NOTHING = "Nothing new stirs here today.";
const FEARFUL = "Fearful: +2 Peril on Charm tests. Investigate draws 2, keeps 1.";
const ABANDONED = "Abandoned: the doors are shut. No crowd gathers here.";
const SEASON_LINE = "Each game draws one Season: a London event for this run that changes how the map starts and adds one rule. Its name is on the This Run stamp, and its month is on the Morning Chronicle.";
const CORDON_DAWN = "The Fever Cordon. By order of the Board of Health, the river police have closed Docks & Limehouse until the fever passes. No one is to cross the cordon on foot without good cause.";
const BANKS_DAWN = "A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened. Every clerk is asked the same question: is my money still there?";
const HINT = "Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. 2 Hours, no roll: +1 Arcane for 1 Sanity.";
const SURE = "Sure Arcane: Read under the lamps at the Reading Room, or Walk the gallery at St Paul's. One of the two per Day, 2 Hours each, 1 Sanity each; the gallery also restores 2 Sanity.";
const SURE_DONE = "You've already found your sure Arcane today.";
const CORDON_LINE = "April, 1856. The Fever Cordon is in force. The river police have closed Docks & Limehouse until the fever passes.";
const BANKS_LINE = "March, 1856. A Run on the Banks. Since Mr Sadleir was found dead on Hampstead Heath, the queues outside the City banks have not shortened.";
const SPRING_LINE = "Spring, 1856. The fog is already practicing.";
const FLOOR = new Set(["officer", "captain", "medium", "novelist"]);

function rawXp(prof) {
  const stats = ["STR", "CHA", "LOR", "PER", "INT", "WIL"];
  const net = stats.reduce((n, k) => n + prof.stats[k] - 5, 0);
  const sk = Object.values(prof.skills).reduce((a, b) => a + (b ?? 0), 0);
  const inc = prof.income === 4 ? 2 : prof.income === 2 ? -2 : 0;
  return Math.max(0, (13 - (2 * net + sk + inc)) * 2);
}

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

function atSite(g, id, hours, sanity) {
  let next = eng.debugMove(g, id);
  next = eng.debugWeather(next, "clear");
  next = eng.debugVitals(next, { hours, sanity, shillings: 12 });
  next.phase = "day";
  next.modal = null;
  next.players[0].companion = null;
  return next;
}

function finishApproach(g, id) {
  return eng.carryOn(eng.accept(eng.cast(g, id, false)));
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const world = readFileSync("src/game/world.ts", "utf8");
  const peopleSrc = readFileSync("src/game/people.ts", "utf8");

  ok(app.includes('const VER = "1.328"') && engine.includes('displayVersion: "1.328"'), "edition is 1.328");
  ok((root.match(/London Horror v1\.328/g) || []).length === 1, "tab shows London Horror v1.328 once");
  ok(!play.includes("London Horror v1.327") && play.includes("London Horror v${version}") && play.includes("data-play-heading"), "the play heading uses the month, or the edition when there is no Season");
  ok((app.match(/London Horror v\{VER\}/g) || []).length === 2, "title heading and footer each use the edition once");
  ok(app.includes('return v === VER || v === "1." + "327" || v === "1." + "326"'), "v1.328, v1.327 and v1.326 load");
  ok(!app.includes('"1." + "325"') && !root.includes('"325"') && !app.includes('"1." + "324"') && !root.includes('"324"') && !app.includes('"1." + "323"') && !root.includes('"1."+"323"'), "v1.325 and older are not on the allowlist");
  ok(root.includes('g.displayVersion==="1.328"||g.displayVersion==="1."+"327"||g.displayVersion==="1."+"326"'), "the boot check matches");
  ok(app.includes(UNREADABLE) && app.includes(SAVE_FAILED) && play.includes("data-save-error"), "unreadable and save-failed messages are wired");
  ok(!app.includes("This investigation could not be saved") && !engine.includes("A dealt card had no text"), "the old save and dealt-card lines are gone");
  ok(engine.includes("if (g.log.length > 300) g.log.length = 300") && engine.includes("p.journal.length > 4000"), "the log keeps 300 lines and the journal cap stays 4000");
  ok(book.includes("Edition v{version}") && (book.match(/\bid: [1-8],/g) || []).length === 8, "booklet still has 8 pages, each stamped Edition v");
  ok(book.includes("Page {page.id} of {last}") && book.includes("disabled={page.id === 1}") && book.includes("disabled={page.id === last}"), "Page X of 8, Previous disabled on 1, Next on the last");
  ok(book.includes(SEASON_LINE), "page 4 Season line is unchanged");
  ok(book.includes(HINT) && play.includes(HINT), "the Need Arcane hint matches on the booklet and the case card");
  ok(book.includes(SURE) && book.indexOf(SURE) > book.indexOf(HINT), "page 8 adds the shared sure Arcane line after the hint");
  ok(play.includes("data-season-name") && play.indexOf("data-season-name") < play.indexOf("data-season-state") && play.indexOf("data-season-state") < play.indexOf("data-season-month") && play.indexOf("data-season-month") < play.indexOf("data-season-run") && play.indexOf("data-season-run") < play.indexOf("data-season-rule"), "the Season card names the Season, then the state, then the month, then This Run Only, then the rule");
  const nameAt = play.indexOf("data-season-name");
  const monthAt = play.indexOf("data-season-month");
  ok(play.slice(nameAt, nameAt + 120).includes("font-display") && play.slice(nameAt, nameAt + 160).includes("font-bold"), "the Season name has heading weight");
  ok(play.slice(monthAt, monthAt + 120).includes("text-parchment-dim"), "the month is a quieter dateline");
  ok(play.includes("data-season-state-rule") && play.includes("break-words"), "the state line sits on the card and can wrap");
  ok(play.includes("data-dateline") && play.includes("season.month"), "the play screen and the Chronicle can show the Season's month");
  const sub = map.indexOf("lh-subline");
  const cordonAt = map.indexOf('data-map-tag="cordon"');
  const banksAt = map.indexOf('data-map-tag="banks"');
  ok(cordonAt > sub && map.includes('game.season === "cordon" && area === "docks"') && map.includes("Cordon: +1 Hr on foot") && map.includes("lh-pressure"), "the cordon tag sits under the type line, in rose, only on the Docks");
  ok(banksAt > sub && map.includes('game.season === "banks" && s.id === "L-TC1"') && map.includes("Run on the Banks: The City is Fearful"), "the Bank tag sits under the type line, only in that Season");
  ok(!map.includes(">Cordon<") && !map.includes(">Run on the Banks<"), "the old short tags are gone");
  const gate = debug.indexOf("if (!seat) return null");
  ok(gate >= 0 && debug.indexOf("Save tests") > gate && debug.indexOf("Break Slot 1") > gate && debug.indexOf("Fill log (310 lines)") > gate, "Save tests sit behind the seat gate");
  ok(debug.indexOf("Save tests") > debug.indexOf('aria-label="Set Season"'), "Save tests follow Set Season");
  ok(!play.includes("Break Slot 1") && !play.includes("debugAddUnknownCard"), "the plain board does not draw the Save tests");
  const breaker = app.slice(app.indexOf("const breakSlot1"), app.indexOf("const runSaveTest"));
  ok(breaker.includes("if (!id) return") && breaker.includes("seatKey(id)") && breaker.includes("broken: true") && !breaker.includes("SLOTS_KEY"), "Break Slot 1 writes only the seat table");
  ok(app.includes("repairLoaded") && app.includes("armSaveFail") && play.includes("onSaveTest"), "load repair and fail-next-save are wired");
  ok(app.includes("data-season-stamp") && play.includes("scrollTop <= 0.5") && play.includes("lh-vp-phone"), "This Run stamp and the phone VP bar are untouched");
  const choiceAt = play.indexOf("data-choice={a.id}");
  const choice = play.slice(Math.max(0, choiceAt - 250), choiceAt + 280);
  const gridAt = play.lastIndexOf('className="grid gap-2"', choiceAt);
  const gridLine = play.slice(Math.max(0, gridAt - 30), gridAt + 30);
  ok(choiceAt > 0 && choice.includes("disabled:pointer-events-none") && choice.includes("disabled={blocked}") && !play.includes("<div key={a.id}"), "the whole choice row is one button, and a disabled choice stays untappable");
  ok(gridLine.startsWith("<div") || gridLine.includes("<div") && !gridLine.includes("onClick"), "the gap between rows has no click of its own");

  const strong = people.PROF_BY_ID.strongman;
  ok(strong.stats.STR === 8 && strong.stats.CHA === 4 && strong.stats.LOR === 5 && strong.stats.PER === 5 && strong.stats.INT === 5 && strong.stats.WIL === 5, "the Strongman stats are the rulebook line");
  ok(strong.skills.intimidation === 3 && strong.skills.survival === 2 && strong.skills.streetwise === 2 && strong.skills.firearms === 1, "the Strongman skills are the rulebook line");
  ok(strong.income === 2 && strong.purse === 8 && strong.start === "L-DL3" && strong.sample === "Bartholomew Rook" && eng.professionXp(strong) === 6, `the Strongman starts with Income 2, purse 8, and Start XP 6 (${eng.professionXp(strong)})`);
  ok(peopleSrc.includes('P("strongman"') && peopleSrc.includes("[8, 4, 5, 5, 5, 5]") && peopleSrc.includes("intimidation: 3, survival: 2, streetwise: 2, firearms: 1"), "the Strongman board is printed that way");
  for (const id of FLOOR) {
    const prof = people.PROF_BY_ID[id];
    const raw = rawXp(prof);
    ok(raw < 2 && eng.professionXp(prof) === 2, `${prof.name} Start XP is 2 (raw ${raw})`);
  }
  for (const prof of people.PROFESSIONS) {
    if (FLOOR.has(prof.id)) continue;
    ok(eng.professionXp(prof) === rawXp(prof), `${prof.name} Start XP is unchanged (${eng.professionXp(prof)})`);
  }
  const officer = people.PROF_BY_ID.officer;
  const captain = people.PROF_BY_ID.captain;
  const medium = people.PROF_BY_ID.medium;
  const novelist = people.PROF_BY_ID.novelist;
  ok(officer.stats.STR === 8 && officer.income === 3 && officer.purse === 7 && officer.skills.firearms === 3, "the Officer board is otherwise unchanged");
  ok(captain.stats.PER === 7 && captain.income === 3 && captain.purse === 7 && captain.skills.navigation === 3, "the Captain board is otherwise unchanged");
  ok(medium.stats.WIL === 7 && medium.income === 2 && medium.purse === 4 && medium.skills.mesmerism === 3, "the Medium board is otherwise unchanged");
  ok(novelist.stats.LOR === 7 && novelist.income === 2 && novelist.purse === 5 && novelist.skills.occult === 2, "the Novelist board is otherwise unchanged");

  ok(world.includes('ap("A", "Read under the lamps", null') && world.includes("R({ A: 1 }), R({ sanity: -1, flat: true })") && world.includes('actionName: "Reading Room"') && world.includes("actionHours: 2"), "Reading Room is no roll, 2 Hours, +1 Arcane, then a flat 1 Sanity");
  ok(world.includes('ap("A", "Walk the gallery", null') && world.includes("R({ sanity: 2, A: 1 }), R({ sanity: -1, flat: true })"), "Walk the gallery pays the flat Sanity after the gain");
  ok(world.includes('ap("B", "Public penance"') && world.includes('op: "clearInfamy"'), "Public penance is still on the card");
  ok(engine.includes("if (!flat && isolated(g, p)) s += 1"), "Isolation does not add to a flat Sanity payment");

  const card = eng.seasonCard("banks");
  const cordCard = eng.seasonCard("cordon");
  ok(card?.name === "Season: A Run on the Banks" && card?.month === "March 1856" && card?.state === "Fearful" && card?.stateRule === FEARFUL && card?.rule.startsWith("The City is Fearful."), `Banks card leads with the Season and the state (${card?.name})`);
  ok(cordCard?.name === "Season: The Fever Cordon" && cordCard?.month === "April 1856" && cordCard?.state === "Abandoned" && cordCard?.stateRule === ABANDONED && cordCard?.dawn === CORDON_DAWN, `Cordon card and Dawn line match (${cordCard?.dawn})`);
  ok(card?.dawn === BANKS_DAWN, "the Banks Dawn line is the new Chronicle");
  ok(eng.seasonCard(undefined) == null && eng.seasonCard("") == null, "Season None has no card");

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
  const reloaded = eng.repairLoaded(JSON.parse(JSON.stringify({ ...kept, displayVersion: "1.323" })));
  ok(reloaded.season === drawnSeason && reloaded.displayVersion === "1.323", `a v1.323 save keeps its Season (${drawnSeason})`);

  const dawn = eng.keepCommission(eng.confirmInvestigator(eng.draftTrait(eng.draftTrait(eng.draftBack(eng.draftProf(eng.draftName(eng.beginCreation(eng.patch(eng.fresh(9), { playerCount: 1 })), "Ada"), "inspector"), "in-clerk"), "in-face"), "in-tunnel")), null);
  const wantDawn = dawn.season === "cordon" ? CORDON_DAWN : BANKS_DAWN;
  ok(dawn.day === 1 && dawn.modal?.kind === "dawn" && dawn.modal.lines.includes(wantDawn), "Dawn 1 carries the month's Season line");
  const day2 = eng.debugJump(eng.dismissDawn(dawn), 2, "dawn");
  ok(day2.season === dawn.season && day2.modal?.kind === "dawn" && !day2.modal.lines.some((l) => l.includes("Board of Health") || l.includes("Hampstead Heath")), "Day 2 keeps the Season and drops the Chronicle line");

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
  function loanLine(g) {
    const a = g.modal?.approaches?.find((x) => x.full?.some((e) => e.op === "loan"));
    return a ? eng.listedStakes(g, g.players[0], a) : "";
  }
  let loanGame = eng.debugSeason(ada(), "banks");
  loanGame = eng.debugVitals(loanGame, { shillings: 1 });
  const offer = openBank(loanGame);
  ok(offer.modal?.flavor?.includes("9s") && loanLine(offer) === "Repay 12s or lose 6 VP", `the Bank offers 9s and shows the stake first (${loanLine(offer)})`);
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
  ok(loanLine(oldOffer) === "Repay 8s or lose 4 VP", `with no Season the stake is shown first (${loanLine(oldOffer)})`);
  const cordOffer = openBank(eng.debugSeason(eng.debugVitals(ada(), { shillings: 1 }), "cordon"));
  ok(loanLine(cordOffer) === "Repay 8s or lose 4 VP", `the cordon does not change the loan stake (${loanLine(cordOffer)})`);
  const oldTook = finishApproach(oldOffer, "B");
  const oldRow = eng.debugEndVoyage(oldTook).result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(oldTook.players[0].shillings === 7 && oldTook.players[0].loan === 8 && oldRow?.label === "Unpaid loan −4" && oldRow?.vp === -4, `the ordinary loan stays 6s, 8s, and −4 (${oldRow?.label} ${oldRow?.vp})`);
  ok(unpaid.result && eng.seasonStamp(took.season) === "A Run on the Banks", "End voyage still knows the Season name");
  ok(app.includes("−${Math.abs(r.vp)}"), "a VP loss on End voyage uses a true minus");

  const alone = atSite(eng.debugSeason(ada(), ""), "L-TC4", 4, 8);
  const beforeA = alone.players[0].evidence.A;
  const room = eng.doAction(alone, "site");
  const lamps = room.modal?.approaches?.find((a) => a.id === "A");
  const rolled = eng.cast(room, "A", false);
  ok(room.modal?.title === "Reading Room" && room.modal?.toll?.hours === 2 && !lamps?.test && String(rolled.modal?.view?.formula).startsWith("No roll"), "Read under the lamps has no roll and costs 2 Hours");
  const read = eng.carryOn(eng.accept(rolled));
  ok(read.players[0].evidence.A === beforeA + 1 && read.players[0].sanity === 7 && read.players[0].hours === 2, `alone, the sure Arcane costs exactly 1 Sanity (${read.players[0].sanity}, Arcane ${read.players[0].evidence.A}, hours ${read.players[0].hours})`);
  const second = eng.doAction(read, "site");
  ok(!second.modal && second.players[0].evidence.A === read.players[0].evidence.A && second.players[0].sanity === read.players[0].sanity, "the Reading Room is once per Day");

  const crowd = atSite(eng.debugSeason(ada(), ""), "L-TC4", 6, 8);
  const crowdArc = crowd.players[0].evidence.A;
  const crowded = finishApproach(eng.doAction(crowd, "site"), "A");
  ok(crowded.players[0].evidence.A === crowdArc + 1 && crowded.players[0].sanity === 7 && crowded.players[0].hours === 4, `in a crowd, the same Arcane still costs exactly 1 Sanity (${crowded.players[0].sanity})`);

  const paul = atSite(eng.debugSeason(ada(), ""), "L-TC2", 6, 5);
  const arc0 = paul.players[0].evidence.A;
  const gallery = eng.doAction(paul, "site");
  const walkCast = eng.cast(gallery, "A", false);
  const walked = eng.carryOn(eng.accept(walkCast));
  ok(!gallery.modal?.approaches?.find((a) => a.id === "A")?.test && String(walkCast.modal?.view?.formula).startsWith("No roll"), "Walk the gallery has no roll");
  ok(walked.players[0].sanity === 6 && walked.players[0].evidence.A === arc0 + 1, `Walk the gallery nets +1 Sanity and +1 Arcane (${walked.players[0].sanity} / ${walked.players[0].evidence.A})`);

  let lonePaul = atSite(eng.debugSeason(ada(), ""), "L-TC2", 6, 5);
  lonePaul = eng.debugSite(lonePaul, "L-TC2", "infested");
  const loneArc = lonePaul.players[0].evidence.A;
  const loneWalk = finishApproach(eng.doAction(lonePaul, "site"), "A");
  ok(loneWalk.players[0].sanity === 6 && loneWalk.players[0].evidence.A === loneArc + 1, `alone at St Paul's, Isolation does not add (${loneWalk.players[0].sanity})`);

  const clearPaul = atSite(eng.debugSeason(ada(), ""), "L-TC2", 6, 8);
  const openClear = eng.doAction(clearPaul, "site");
  const penance = openClear.modal?.approaches?.find((a) => a.id === "B");
  ok(penance?.label === "Public penance" && !penance?.cost?.s && penance?.full?.some((e) => e.op === "clearInfamy"), "with no Infamy, Public penance still clears honour and costs nothing");
  let marked = atSite(eng.debugSeason(ada(), ""), "L-TC2", 6, 8);
  marked.infamy = { ...marked.infamy, city: { ...(marked.infamy.city ?? {}), [marked.players[0].id]: 1 } };
  const openMarked = eng.doAction(marked, "site");
  const paid = openMarked.modal?.approaches?.find((a) => a.id === "B");
  ok(paid?.cost?.s === 2 && paid?.full?.some((e) => e.op === "clearInfamy"), `Public penance still costs 2s when Infamy is on the book (${paid?.cost?.s})`);

  const banksLedger = eng.victoryLedger(took);
  ok(eng.loanPending(took.players[0]) === "Loan owed 12s · −6 VP at the end if unpaid" && !banksLedger.rows.some((r) => /loan/i.test(r.label)), `the Banks loan waits in the sidebar and not in the total (${eng.loanPending(took.players[0])})`);
  const zeroed = JSON.parse(JSON.stringify(took));
  zeroed.players[0].loan = 0;
  zeroed.players[0].loanDue = 0;
  ok(eng.victoryLedger(zeroed).total === banksLedger.total, "the Victory total does not drop while the loan is out");
  let repayGame = eng.debugVitals(took, { shillings: 20, hours: 6 });
  repayGame.players[0].used.siteIds = [];
  repayGame.players[0].used.site = false;
  repayGame.modal = null;
  const repaid = finishApproach(eng.doAction(repayGame, "site"), "repay");
  ok(repaid.players[0].loan === 0 && eng.loanPending(repaid.players[0]) === "" && !eng.debugEndVoyage(repaid).result?.scores?.[0]?.rows?.some((r) => /loan/i.test(String(r.label))), "repaying clears the pending line and the end-voyage loan row");
  let stillOwed = eng.debugVitals(took, { hours: 6 });
  stillOwed.players[0].used.siteIds = [];
  stillOwed.players[0].used.site = false;
  stillOwed.modal = null;
  const blockedOffer = eng.doAction(stillOwed, "site");
  const blockedLoan = blockedOffer.modal?.approaches?.find((a) => a.full?.some((e) => e.op === "loan"));
  const beforeTap = blockedOffer.players[0].hours;
  const tapped = eng.cast(blockedOffer, blockedLoan?.id ?? "B", false);
  ok(blockedLoan?.blocked === "One loan at a time. Repay the 12s first." && tapped.players[0].hours === beforeTap && tapped.players[0].shillings === blockedOffer.players[0].shillings, `a second Banks loan is disabled and spends no Hour (${blockedLoan?.blocked})`);
  let plainLoan = eng.debugVitals(oldTook, { hours: 6 });
  plainLoan.players[0].used.siteIds = [];
  plainLoan.players[0].used.site = false;
  plainLoan.modal = null;
  const plainBlock = eng.doAction(plainLoan, "site").modal?.approaches?.find((a) => a.full?.some((e) => e.op === "loan"));
  ok(eng.loanPending(oldTook.players[0]) === "Loan owed 8s · −4 VP at the end if unpaid" && plainBlock?.blocked === "One loan at a time. Repay the 8s first.", `with no Season the pending line and the block name 8s (${plainBlock?.blocked})`);

  function openSure(g, siteId) {
    let next = eng.debugMove(g, siteId);
    next = eng.debugVitals(next, { hours: 6, sanity: 8, shillings: 12 });
    next.phase = "day";
    next.modal = null;
    next.players[0].used.siteIds = (next.players[0].used.siteIds ?? []).filter((id) => id !== siteId);
    next.players[0].used.site = false;
    return eng.doAction(next, "site");
  }
  const afterLamps = read;
  ok(afterLamps.players[0].used.sureArcane === true, "reading under the lamps spends the day's sure Arcane");
  const galleryAfter = openSure(afterLamps, "L-TC2");
  const walkBlocked = galleryAfter.modal?.approaches?.find((a) => a.id === "A");
  const penanceStill = galleryAfter.modal?.approaches?.find((a) => a.id === "B");
  ok(walkBlocked?.blocked === SURE_DONE && !penanceStill?.blocked && penanceStill?.label === "Public penance", `Walk the gallery is disabled until Dawn (${walkBlocked?.blocked})`);
  const keptFlag = eng.repairLoaded(JSON.parse(JSON.stringify(afterLamps)));
  ok(keptFlag.players[0].used.sureArcane === true && openSure(keptFlag, "L-TC2").modal?.approaches?.find((a) => a.id === "A")?.blocked === SURE_DONE, "a reload keeps the sure Arcane spent");
  let night = eng.debugJump(afterLamps, afterLamps.day, "night");
  const nextDawn = eng.readAndRise(night);
  ok(!nextDawn.players[0].used.sureArcane && !openSure(nextDawn, "L-TC2").modal?.approaches?.find((a) => a.id === "A")?.blocked && !openSure(nextDawn, "L-TC4").modal?.approaches?.find((a) => a.id === "A")?.blocked, "Dawn returns both sure Arcane choices");
  const afterWalk = walked;
  ok(afterWalk.players[0].used.sureArcane === true, "the gallery spends the same sure Arcane");
  const roomAfter = openSure(afterWalk, "L-TC4");
  const lampsBlocked = roomAfter.modal?.approaches?.find((a) => a.id === "A");
  const studyStill = roomAfter.modal?.approaches?.find((a) => a.id === "B");
  ok(lampsBlocked?.blocked === SURE_DONE && !studyStill?.blocked && studyStill?.label === "Study a relic in your cabinet", "the Reading Room's other choice stays open");
  ok(roomAfter.modal?.toll?.hours === 2 && galleryAfter.modal?.toll?.hours === 2, "each sure Arcane still costs 2 Hours");
  ok((map.match(/data-site-action/g) || []).length === 1, "the British Museum tile keeps one site button");

  function dayOne(g) {
    return g.log.filter((l) => l.day === 1).map((l) => l.text);
  }
  const feverLog = eng.debugSeason(ada(), "cordon");
  ok(dayOne(feverLog).includes(CORDON_LINE) && !dayOne(feverLog).some((t) => t.includes("fog is already practicing")), "Day 1 under the cordon replaces the Spring line");
  const banksLog = eng.debugSeason(feverLog, "banks");
  ok(dayOne(banksLog).includes(BANKS_LINE) && !dayOne(banksLog).some((t) => t.includes("Fever Cordon is in force") || t.includes("fog is already practicing")), "Day 1 under the run uses the March line");
  const springLog = eng.debugSeason(banksLog, "");
  ok(dayOne(springLog).includes(SPRING_LINE) && !dayOne(springLog).some((t) => t.includes("Fever Cordon is in force") || t.includes("A Run on the Banks. Since")), "Season None keeps the Spring line");

  ok(app.includes("sessionStorage") && app.includes("londonhorror.live.v1") && app.includes("restoredGame") && debug.includes("Page loaded at") && debug.includes("data-page-loaded"), "refresh keeps this tab's screen, and a seat link stamps the page-load time");
  ok(debug.indexOf("Page loaded at") > debug.indexOf("if (!seat) return null"), "the page-load line is behind the seat gate");

  const LOW = "The Night Roll is a d20. Terror on 1–3, a lodging site worsens on 4, a quiet night on 5–20.";
  const HIGH = "When Terror is 8 or more: Terror on 1–3, a lodging site worsens on 4–5, a quiet night on 6–20.";
  const TOGETHER = "No rest. −1 Bond, +1 Arcane Evidence, +2 on the roll.";
  const ALONE = "No rest. +1 Arcane Evidence, −2 on the roll.";
  const HOSPITAL_TOGETHER = "No rest. −1 Bond, +1 Forensic Evidence, +2 on the roll.";
  const HOSPITAL_ALONE = "No rest. +1 Forensic Evidence, −2 on the roll.";
  const SLEEP = "You rest as usual. The Night Roll is unchanged.";
  const TOGETHER_LOW = "Odds: Terror on 1, the site worsens on 2, quiet on 3–20.";
  const TOGETHER_HIGH = "Odds: Terror on 1, the site worsens on 2–3, quiet on 4–20.";
  const ALONE_LOW = "Odds: Terror on 1–5, the site worsens on 6, quiet on 7–20.";
  const ALONE_HIGH = "Odds: Terror on 1–5, the site worsens on 6–7, quiet on 8–20.";
  const TRUST = "They don't trust you enough yet to share the watch.";
  const TRUST_HINT = "Earn their trust with Shared confidence, once an Act: 1 Hour at Safe lodging, a Sanctified site, or a busy place.";
  const page2 = book.slice(book.indexOf("Lodging and the night"), book.indexOf("id: 3"));
  const page2Lines = [
    "Each night, roll a d20. This is the Night Roll.",
    "1–3: Terror rises by 1. On a 3, you also have a Dream Vision.",
    "4: The site worsens. Your lodging slips one step: Calm, Tense, Blighted, Infested, Corrupted.",
    "5–20: A quiet night.",
    "When Terror is 8 or more: Terror on 1–3, the site worsens on 4–5, quiet on 6–20.",
    "Paranoia: after three Night Rolls in a row without Terror rising, roll two d20s each night and keep the lower. It ends when a Night Roll raises Terror.",
    "Before the roll, choose how to spend the night.",
    "Sleep: You rest as usual. The Night Roll is unchanged.",
    "Keep watch alone: No rest. +1 Arcane Evidence, −2 on the roll.",
    "Keep watch together: No rest. −1 Bond, +1 Arcane Evidence, +2 on the roll.",
    "No rest means no lodging recovery that night. Exposed lodging still takes its toll.",
    "Bond is how far your companion trusts you, from 0 to 3. At 0, they won't keep watch with you.",
    "Evidence: keeping watch gives one Evidence of the kind this place is known for. At the British Museum, that's +1 Arcane Evidence.",
  ];
  for (const line of page2Lines) ok(page2.includes(line), `page 2 names the night line: ${line}`);
  ok(!page2.includes("Odds:") && page2.includes("Safe lodging is a bed") && page2.includes("Strain −2"), "page 2 keeps the lodging opening and does not double Odds:");
  ok((book.match(/\bid: [1-8],/g) || []).length === 8, "the booklet is still 8 pages after the night lines");

  function nightCard(g) {
    return eng.debugTriggerNight(g);
  }
  function opt(card, id) {
    return card.modal?.options?.find((o) => o.id === id);
  }
  const slept = nightCard(eng.debugVitals(eng.debugMove(ada(), "L-WC2"), { sanity: 5, shillings: 5, hours: 3 }));
  ok(slept.modal?.kind === "fork" && slept.modal?.title === "Night" && slept.modal?.text === LOW, "Trigger Night shows the Night card and the 1–3 / 4 / 5–20 line before the roll");
  ok(!!opt(slept, "watch-sleep") && !!opt(slept, "watch-alone") && !opt(slept, "watch-together"), "with no companion the card offers Sleep and Keep watch alone only");
  ok(opt(slept, "watch-sleep")?.detail === SLEEP && opt(slept, "watch-alone")?.detail?.startsWith(HOSPITAL_ALONE) && opt(slept, "watch-alone")?.detail?.includes(ALONE_LOW), "Sleep is unshifted, and Keep watch alone quotes the low-Terror odds");
  const sleepRest = eng.fork(slept, "watch-sleep");
  ok(sleepRest.modal?.title === "Safe lodging" && sleepRest.players[0].sanity === 5 && !sleepRest.players[0].flags.includes("night-alone"), "Sleep still offers lodging recovery and does not shift the roll");
  const watch = nightCard(eng.debugVitals(eng.debugMove(ada(), "L-WC2"), { sanity: 5, health: 8, shillings: 5, hours: 3 }));
  const beforeF = watch.players[0].evidence.F;
  const beforeS = watch.players[0].shillings;
  const keptWatch = eng.fork(watch, "watch-alone");
  ok(keptWatch.players[0].evidence.F === beforeF + 1 && keptWatch.players[0].sanity === 5 && keptWatch.players[0].health === 8 && keptWatch.players[0].shillings === beforeS && keptWatch.modal?.title !== "Safe lodging", `Keep watch alone skips recovery, keeps the site safe, and grants Forensic evidence (${keptWatch.players[0].evidence.F})`);
  ok(keptWatch.nightLog.some((l) => /d20 →/.test(l.text)) && keptWatch.nightLog.some((l) => l.text.includes("The watch moves the face to")), "the alone watch reaches the Night Roll and shifts the face");

  const hired = nightCard(eng.debugCompanion(eng.debugVitals(eng.debugMove(ada(), "L-WC2"), { sanity: 8, shillings: 5, hours: 3 }), "dutt"));
  ok(!!opt(hired, "watch-together") && !opt(hired, "watch-together")?.blocked && opt(hired, "watch-together")?.detail?.includes(HOSPITAL_TOGETHER) && opt(hired, "watch-together")?.detail?.includes(TOGETHER_LOW), "Hire companion, then Trigger Night, offers Keep watch together");
  const bonded = eng.fork(hired, "watch-together");
  ok(bonded.players[0].companion?.id === "dutt" && bonded.players[0].companion?.bond === 0 && bonded.players[0].evidence.F === hired.players[0].evidence.F + 1, "Keep watch together spends 1 Bond, keeps the companion, and grants this site's evidence");
  const secondNight = nightCard(bonded);
  ok(opt(secondNight, "watch-together")?.blocked === `${TRUST} ${TRUST_HINT}` && !opt(secondNight, "watch-together")?.detail?.includes("Odds:") && !opt(secondNight, "watch-sleep")?.blocked && !opt(secondNight, "watch-alone")?.blocked && secondNight.players[0].companion?.bond === 0, "at Bond 0 the companion stays, together is disabled, and its odds line is hidden");
  const refused = eng.fork(secondNight, "watch-together");
  ok(refused.modal?.title === "Night" && refused.players[0].companion?.bond === 0, "the disabled watch spends no Bond");
  const sleptAgain = eng.fork(secondNight, "watch-sleep");
  ok(sleptAgain.modal?.title !== "Night" && sleptAgain.players[0].companion?.bond === 0, "Sleep still works when together is disabled");

  const feared = nightCard(eng.debugVitals(eng.debugCompanion(ada(), "dutt"), { terror: 8, shillings: 5, hours: 3 }));
  ok(feared.modal?.text === HIGH && opt(feared, "watch-together")?.detail?.includes(TOGETHER_HIGH) && opt(feared, "watch-alone")?.detail?.includes(ALONE_HIGH), "Set Terror to 8 shows the Terror 8 line and both high odds");

  let breathed = ada();
  breathed.breathing = true;
  const skipped = nightCard(breathed);
  ok(skipped.modal?.title !== "Night" && skipped.players[0].evidence.F === breathed.players[0].evidence.F && skipped.nightLog.some((l) => l.title === "Breathing room"), "Breathing Room skips the Night card and grants no Evidence");

  const exposed = nightCard(eng.debugVitals(eng.debugMove(eng.debugWeather(ada(), "clear"), "L-TC3"), { sanity: 8, health: 8, shillings: 5, hours: 3 }));
  const taxed = eng.fork(exposed, "watch-alone");
  ok(taxed.players[0].sanity < 8 && taxed.players[0].evidence.A === exposed.players[0].evidence.A + 1, "an exposed keep-watch still pays the night's tax and grants Arcane evidence");

  const sameDay = took;
  const siteAct = eng.actions(sameDay).find((a) => a.id === "site");
  const untouched = eng.doAction(sameDay, "site");
  ok(siteAct && !siteAct.enabled && siteAct.detail === "One loan at a time. Repay the 12s first." && !siteAct.detail.includes("already used today") && untouched.players[0].hours === sameDay.players[0].hours, "a same-day Banks loan shows the 12s reason and spends no Hour");
  const plainDay = eng.actions(oldTook).find((a) => a.id === "site");
  ok(plainDay && !plainDay.enabled && plainDay.detail === "One loan at a time. Repay the 8s first." && eng.doAction(oldTook, "site").players[0].hours === oldTook.players[0].hours, "with no Season the same-day loan names 8s");

  ok(play.includes("Not yet applied. Accept to apply.") && play.includes("data-result-pending"), "an unaccepted result says it is not yet applied");
  ok(debug.includes("londonhorror.debug.v1") && debug.includes("sessionStorage.getItem") && debug.indexOf("if (!seat) return null") < debug.indexOf("{open ?"), "an open Debug panel is remembered on a seat link");
  ok(app.includes("withDamagedSaveNote") && engine.includes("Your save had been damaged. It has been saved again from this game.") && !app.includes("readGuard()[slotIndex] === UNREADABLE) return"), "a real save writes this tab's game back into the slot it was playing");
  const runAt = play.indexOf("data-season-run");
  ok(runAt > 0 && play.slice(runAt, runAt + 280).includes("This Run Only") && play.slice(runAt, runAt + 280).includes("border-copper") && play.slice(runAt, runAt + 280).includes("small-caps") && !play.slice(runAt, runAt + 280).includes("shadow"), "This Run Only is a flat copper small-caps frame");
  ok(!app.slice(app.indexOf("data-this-run"), app.indexOf("data-this-run") + 500).includes("This Run Only"), "the end-screen stamp is unchanged");
  const paulSite = world.slice(world.indexOf('site("L-TC2"'), world.indexOf('site("L-TC3"'));
  const museumSite = world.slice(world.indexOf('site("L-TC4"'), world.indexOf('site("L-TCH"'));
  ok(paulSite.includes("Walk the gallery") && paulSite.includes("Public penance") && !paulSite.includes("Study a relic"), "St Paul's keeps Walk the gallery and Public penance");
  ok(museumSite.includes("Study a relic in your cabinet") && !book.includes("Study a relic in your cabinet") , "Study a relic stays at the British Museum and the booklet does not move it");

  function rise(before, after) {
    return { T: after.T - before.T, F: after.F - before.F, A: after.A - before.A, C: after.C - before.C };
  }
  function keptAt(site, extra) {
    let g = eng.debugMove(ada(), site);
    if (extra?.season !== undefined) g = eng.debugSeason(g, extra.season);
    if (extra?.companion) g = eng.debugCompanion(g, extra.companion);
    g = eng.debugVitals(g, { sanity: 8, health: 8, shillings: 8, hours: 4 });
    const card = nightCard(g);
    const choice = extra?.choice ?? "watch-alone";
    return { card, after: eng.fork(card, choice), choice };
  }
  function oneKind(label, run, key, phrase) {
    const got = rise(run.card.players[0].evidence, run.after.players[0].evidence);
    const named = opt(run.card, run.choice)?.detail?.includes(phrase);
    const only = got[key] === 1 && ["T", "F", "A", "C"].every((k) => k === key || got[k] === 0);
    ok(named && only, `${label} names ${phrase} and grants only that (${JSON.stringify(got)})`);
  }
  oneKind("Hospital", keptAt("L-WC2"), "F", "+1 Forensic Evidence");
  oneKind("Hospital with the cordon and a companion", keptAt("L-WC2", { season: "cordon", companion: "dutt", choice: "watch-together" }), "F", "+1 Forensic Evidence");
  oneKind("Hospital with the cordon, alone", keptAt("L-WC2", { season: "cordon", companion: "dutt" }), "F", "+1 Forensic Evidence");
  oneKind("British Museum", keptAt("L-TC4"), "A", "+1 Arcane Evidence");
  oneKind("Bank of England", keptAt("L-TC1"), "T", "+1 Testimony Evidence");
  oneKind("The Ossuary Beneath", keptAt("L-WCH"), "A", "+1 Arcane Evidence");
  oneKind("The Rookery", keptAt("L-WC1"), "T", "+1 Testimony Evidence");

  const lockedBanks = eng.debugSeason(took, "");
  const lockedAct = eng.actions(lockedBanks).find((a) => a.id === "site");
  const lockedHours = eng.doAction(lockedBanks, "site").players[0].hours;
  const lockedRow = eng.debugEndVoyage(lockedBanks).result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(eng.loanPending(lockedBanks.players[0]) === "Loan owed 12s · −6 VP at the end if unpaid" && lockedAct?.detail === "One loan at a time. Repay the 12s first." && lockedHours === lockedBanks.players[0].hours && lockedRow?.label === "Unpaid loan −6" && lockedRow?.vp === -6, "a Banks loan stays 12s and −6 VP after Season None");
  const ordinaryBanks = eng.debugSeason(oldTook, "banks");
  const ordinaryAct = eng.actions(ordinaryBanks).find((a) => a.id === "site");
  const ordinaryRow = eng.debugEndVoyage(ordinaryBanks).result?.scores?.[0]?.rows?.find((r) => String(r.label).startsWith("Unpaid"));
  ok(eng.loanPending(ordinaryBanks.players[0]) === "Loan owed 8s · −4 VP at the end if unpaid" && ordinaryAct?.detail === "One loan at a time. Repay the 8s first." && ordinaryRow?.label === "Unpaid loan −4" && ordinaryRow?.vp === -4, "an ordinary loan stays 8s and −4 VP under A Run on the Banks");
  const prior = JSON.parse(JSON.stringify(took));
  prior.displayVersion = "1.326";
  const loanReloaded = eng.repairLoaded(prior);
  ok(loanReloaded.players[0].loan === 12 && loanReloaded.players[0].loanDue === 6 && loanReloaded.players[0].shillings === prior.players[0].shillings, "a v1.326 loan loads with the same repay amount");
  const noted = eng.withDamagedSaveNote(ada());
  const notedAgain = eng.withDamagedSaveNote(noted);
  ok(noted.log.filter((l) => l.text === "Your save had been damaged. It has been saved again from this game.").length === 1 && notedAgain.log.filter((l) => l.text === "Your save had been damaged. It has been saved again from this game.").length === 2, "each restore adds the damaged-save notice even when the line is already in the log");
  ok(app.includes("dialogOnly") && app.includes("owedNote") && debug.includes("Set Bond") && debug.includes("Next Night face") && debug.includes("data-remove-companion") && debug.indexOf("if (!seat) return null") < debug.indexOf("Set Bond"), "Set Bond and Next Night face sit behind the seat gate, and a dialog does not itself log the restore");

  const listed = { "L-WC2": "Forensic", "L-TC4": "Arcane", "L-DL1": "Chart", "L-TC1": "Testimony", "L-DL4": "Chart", "L-WC3": "Arcane", "L-MB3": "Forensic", "L-SB4": "Testimony", "L-TC3": "Arcane", "L-SB3": "Testimony", "L-MB2": "Testimony", "L-WCH": "Arcane" };
  const typeKind = { rookery: "Testimony", society: "Testimony", institution: "Forensic", necropolis: "Forensic", sacred: "Arcane", ruin: "Arcane", port: "Chart", wilderness: "Chart" };
  const unlisted = [];
  for (const m of world.matchAll(/site\("([^"]+)", "([^"]+)", "[^"]+", "[^"]+", "([^"]+)"/g)) {
    if (!listed[m[1]]) unlisted.push(`${m[2]} (${m[3]}): ${typeKind[m[3]]}`);
  }
  ok(unlisted.length > 0 && unlisted.every((line) => line.includes(": ")), `sites outside the keep-watch list use the type default (${unlisted.length})`);
  console.log("UNLISTED " + unlisted.join(" | "));

  let bondTool = eng.debugCompanion(ada(), "dutt");
  bondTool = eng.debugBond(bondTool, 3);
  ok(bondTool.players[0].companion?.id === "dutt" && bondTool.players[0].companion?.bond === 3 && bondTool.players[0].companion?.emotion === "calm", "Set Bond 3 changes Bond only");
  bondTool = eng.debugBond(bondTool, 0);
  ok(bondTool.players[0].companion?.id === "dutt" && bondTool.players[0].companion?.bond === 0, "Set Bond 0 keeps the companion");
  bondTool = eng.debugBond(bondTool, 2);
  ok(bondTool.players[0].companion?.bond === 2, "Set Bond 2 matches the control");
  const zeroCard = nightCard(eng.debugBond(eng.debugCompanion(ada(), "dutt"), 0));
  const zeroTogether = opt(zeroCard, "watch-together");
  ok(zeroTogether?.blocked === `${TRUST} ${TRUST_HINT}` && !String(zeroTogether?.blocked).includes("Odds:") && !String(zeroTogether?.detail).includes("Odds:") && !!opt(zeroCard, "watch-sleep") && !!opt(zeroCard, "watch-alone"), "Bond 0 shows the trust line and the hint, and hides the odds");

  function finishSleep(card) {
    let next = eng.fork(card, "watch-sleep");
    if (next.modal?.title === "Safe lodging") next = eng.fork(next, next.modal.options[0].id);
    return next;
  }
  function rollText(g) {
    return g.nightLog.find((l) => l.title === "Night roll")?.text ?? "";
  }
  function quietNight(g) {
    const text = rollText(g);
    return text.includes("The roll was high") && !/Dream Vision|Terror rises|worsens/.test(text);
  }
  const safeBody = eng.debugVitals(eng.debugMove(ada(), "L-WC2"), { health: 99, sanity: 99, shillings: 5, hours: 4, terror: 1 });
  eng.debugNightFace(3);
  const plainThree = finishSleep(nightCard(safeBody));
  ok(/Dream Vision|Terror rises/.test(rollText(plainThree)) && eng.nightFaceArmed() === null, "face 3 without Bond 3 is still a Dream Vision, and the armed face clears");
  eng.debugNightFace(3);
  const safeThree = finishSleep(nightCard(eng.debugBond(eng.debugCompanion(safeBody, "dutt"), 3)));
  ok(quietNight(safeThree) && safeThree.sites["L-WC2"].state === safeBody.sites["L-WC2"].state, "Safe lodging, Bond 3, face 3, Sleep is quiet");
  eng.debugNightFace(4);
  const safeFour = finishSleep(nightCard(eng.debugBond(eng.debugCompanion(safeBody, "dutt"), 3)));
  ok(quietNight(safeFour) && safeFour.sites["L-WC2"].state === safeBody.sites["L-WC2"].state, "Safe lodging, Bond 3, face 4, Sleep is quiet");
  const fearedBody = eng.debugVitals(eng.debugBond(eng.debugCompanion(eng.debugMove(ada(), "L-WC2"), "dutt"), 3), { health: 99, sanity: 99, shillings: 5, hours: 4, terror: 8 });
  eng.debugNightFace(3);
  const watchedThree = eng.fork(nightCard(fearedBody), "watch-together");
  ok(watchedThree.players[0].companion?.bond === 2 && /worsens|is now/.test(rollText(watchedThree)) && !quietNight(watchedThree), "Keep watch together drops Bond to 2, so face 3 at Terror 8 worsens");
  eng.debugNightFace(4);
  const watchedFour = eng.fork(nightCard(fearedBody), "watch-together");
  ok(watchedFour.players[0].companion?.bond === 2 && quietNight(watchedFour), "face 4 with Keep watch together at Terror 8 is quiet");

  const exposedCard = nightCard(eng.debugVitals(eng.debugMove(ada(), "L-WCH"), { sanity: 8, health: 8, shillings: 5, hours: 3 }));
  ok(opt(exposedCard, "watch-alone")?.detail?.includes("No rest, but no shelter either: Exposed lodging still takes its toll tonight.") && !opt(exposedCard, "watch-sleep")?.detail?.includes("No rest, but no shelter either"), "an Exposed keep watch names the toll, and Sleep does not");
  const exposedAfter = eng.fork(exposedCard, "watch-alone");
  ok(exposedAfter.players[0].sanity < 8, "the Exposed tax still lands");
  const safeCard = nightCard(eng.debugVitals(eng.debugMove(ada(), "L-WC2"), { sanity: 8, health: 8, shillings: 5, hours: 3 }));
  ok(!opt(safeCard, "watch-alone")?.detail?.includes("No rest, but no shelter either") && eng.fork(safeCard, "watch-alone").players[0].sanity === 8, "a Safe keep watch has no Exposed line and no tax");

  const openNight = nightCard(eng.debugCompanion(ada(), "dutt"));
  const removed = eng.debugCompanion(openNight, null);
  ok(!removed.players[0].companion && !opt(removed, "watch-together") && !!opt(removed, "watch-sleep") && !!opt(removed, "watch-alone"), "Remove companion drops them from the open Night card");
  const sent = eng.dismissCompanion(openNight);
  ok(!sent.players[0].companion && !opt(sent, "watch-together"), "Send them off drops them from the Night card at once");

  function bankDialog(g) {
    const next = JSON.parse(JSON.stringify(g));
    next.players[0].used.site = false;
    next.players[0].used.siteIds = [];
    next.modal = null;
    next.phase = "day";
    return openBank(eng.debugVitals(next, { hours: 6 }));
  }
  const eightOffer = bankDialog(eng.debugSeason(oldTook, "banks"));
  const eightStake = eightOffer.modal?.approaches?.find((a) => a.full?.some((e) => e.op === "loan"));
  ok(eightStake?.blocked === "One loan at a time. Repay the 8s first." && eng.listedStakes(eightOffer, eightOffer.players[0], eightStake) === "" && !JSON.stringify(eightOffer.modal).includes("Repay 8s or lose"), "an 8s loan under Banks shows only the disabled row");
  const twelveOffer = bankDialog(eng.debugSeason(took, ""));
  const twelveStake = twelveOffer.modal?.approaches?.find((a) => a.full?.some((e) => e.op === "loan"));
  ok(twelveStake?.blocked === "One loan at a time. Repay the 12s first." && eng.listedStakes(twelveOffer, twelveOffer.players[0], twelveStake) === "" && !JSON.stringify(twelveOffer.modal).includes("Repay 12s or lose"), "a 12s loan under Season None shows only the disabled row");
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
console.log("lh-v1328-check passed");
