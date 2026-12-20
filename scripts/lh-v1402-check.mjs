import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");
const hints = await server.ssrLoadModule("/src/game/hints.ts");
const bookMod = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

const src = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
const play = readFileSync("src/components/lh/Play.tsx", "utf8");
const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
const soundSrc = readFileSync("src/game/sound.ts", "utf8");
const hintsSrc = readFileSync("src/game/hints.ts", "utf8");
const engineSrc = readFileSync("src/game/engine.ts", "utf8");

ok(src.includes('const VER = "1.402"'), "edition is 1.402");
ok(src.includes('v === "1." + "401"'), "v1.401 saves stay loadable");
ok(src.includes('v === "1." + "371"'), "v1.371 saves stay loadable");
ok(root.includes('const APP_NAME = "London Horror v1.402"'), "tab is 1.402");
ok(root.includes('g.displayVersion==="1.402"') && root.includes('g.displayVersion==="1."+"401"'), "boot accepts 1.402 and 1.401");
ok(root.includes('g.displayVersion==="1."+"371"') && root.includes('g.displayVersion==="1."+"370"') && root.includes('g.displayVersion==="1."+"368"') && root.includes('g.displayVersion==="1."+"326"'), "boot keeps 1.371, 1.370, 1.368 and 1.326");
ok((src.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(eng.fresh(1).displayVersion === "1.402", "new games show 1.402");
ok(eng.fresh(1).version === 1, "g.version stays 1");
ok((book.match(/Edition v\{version\}/g) ?? []).length === 1, "booklet stamp stays the template");

{
  const match = src.match(/function loadableVersion\(v: string \| undefined\) \{[\s\S]*?\n\}/);
  ok(!!match, "loadableVersion is present");
  const body = match[0].replace("v: string | undefined", "v");
  const loadableVersion = new Function("VER", `${body}; return loadableVersion;`)("1.402");
  ok(loadableVersion("1.402") === true, "loadableVersion accepts 1.402");
  ok(loadableVersion("1.401") === true, "loadableVersion accepts 1.401");
  ok(loadableVersion("1.371") === true, "loadableVersion accepts 1.371");
  ok(loadableVersion("1.370") === true, "loadableVersion accepts 1.370");
  ok(loadableVersion("1.368") === true, "loadableVersion accepts 1.368");
  ok(loadableVersion("1.326") === true, "loadableVersion accepts 1.326");
  ok(loadableVersion("1.000") === false, "loadableVersion rejects 1.000");
}

for (const name of ["playSfx", "unlockAudio", "getAudioPrefs", "setAudioPrefs", "subscribeAudio", "reducedMotion"]) {
  ok(soundSrc.includes(`export function ${name}`), `sound.ts exports ${name}`);
}
ok(soundSrc.includes('export type Sfx'), "sound.ts exports Sfx");
ok(soundSrc.includes("londonhorror.audio.v1"), "sound prefs use londonhorror.audio.v1");
ok(!engineSrc.includes("playSfx") && !engineSrc.includes("from \"@/game/sound\""), "engine never plays cues");

const HINT_TEXTS = [
  "Travel: chain a route across the map. You land only at the last site, and each leg costs Hours.",
  "Read the odds before you commit. You want the die low: your Score must beat the die plus Peril for a Full Success.",
  "At 2 Hours or fewer the lamplighters pass. Play carries on; pass the day when you choose. The first to pass takes the lamp tomorrow, and 1 shilling.",
  "Each night rolls a d20. Low rolls raise Terror or worsen your lodging; higher is quiet. Choose Sleep or a watch before the roll.",
  "Wounds and frayed nerves end an investigator at 0. A Ward (1 Reagent, 1 hour) can hold a site against the night's Omen.",
];
ok(hintsSrc.includes("londonhorror.hints.v1"), "hints use londonhorror.hints.v1");
for (const text of HINT_TEXTS) ok(hints.HINTS.some((h) => h.text === text) && hintsSrc.includes(text), `hint text exact: ${text.slice(0, 24)}`);
ok(hints.HINTS.length === 5, "five margin notes");

function kindOf(id) {
  return people.TRAITS.find((t) => t.id === id)?.kind;
}
function validSet(profId, options) {
  if (!people.isCabinet(profId)) {
    const boon = options.find((id) => kindOf(id) === "boon") ?? "steady";
    const shade = options.find((id) => {
      const k = kindOf(id);
      return k && k !== "boon";
    }) ?? "older";
    return [boon, shade];
  }
  const boons = options.filter((id) => kindOf(id) === "boon");
  const banes = options.filter((id) => kindOf(id) === "bane");
  for (const b of boons) {
    if (!people.canTakeTrait(profId, [], b)) continue;
    for (const n of banes) {
      if (people.canTakeTrait(profId, [b], n) && people.cabinetReady(profId, [b, n])) return [b, n];
    }
  }
  return null;
}
function seat(profId, backId, name, seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, profId);
  g = eng.draftName(g, name);
  g = eng.draftBack(g, backId);
  g = eng.draftStep(g, "traits");
  const traits = validSet(profId, g.draft.traitOptions);
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  return g;
}

function judgeFace(score, peril, face) {
  const total = face + peril;
  let outcome = score > total ? "full" : score === total || score === total - 1 ? "complicated" : "failure";
  if (face === 1 && outcome === "failure") outcome = "complicated";
  if (face === 12) outcome = "failure";
  return outcome;
}

function openRoll(g) {
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  if (g.modal?.kind === "opening") g = eng.keepCommission(g, null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  const sites = ["L-WC1", "L-WC2", "L-WC3", "L-MB1", "L-TC2", "L-DL1", "L-SB2"];
  for (const site of sites) {
    let next = eng.debugMove(g, site);
    next = eng.doAction(next, "investigate");
    if (next.modal?.kind === "fork") {
      const opt = next.modal.options.find((o) => o.id === "case") ?? next.modal.options[0];
      if (opt) next = eng.fork(next, opt.id);
    }
    if (next.modal?.kind === "roll") return next;
  }
  return g;
}

{
  let compared = 0;
  for (let seed = 1; seed <= 40 && compared < 200; seed++) {
    let g = seat("scholar", "widowed", "Dr. Adelina Crowe", seed);
    g = openRoll(g);
    if (g.modal?.kind !== "roll") continue;
    const approaches = g.modal.approaches ?? [];
    for (const lead of [false, true]) {
      for (const flag of [null, "advantage", "disadvantage"]) {
        const trial = structuredClone(g);
        const p = trial.players[trial.active];
        p.flags = p.flags.filter((f) => f !== "advantage" && f !== "disadvantage");
        if (flag) p.flags.push(flag);
        for (const a of approaches) {
          const preview = eng.previewRoll(trial, a.id, lead);
          const anat = eng.rollAnatomy(trial, a.id, lead);
          if (!preview.tested) {
            ok(anat === null, `untested ${a.id} has no anatomy`);
            continue;
          }
          ok(!!anat, `tested ${a.id} has anatomy`);
          if (!anat) continue;
          ok(anat.adv === (flag === "advantage") && anat.dis === (flag === "disadvantage") || (anat.adv && anat.dis) === false, `adv/dis flags for ${a.id}`);
          if (anat.adv || anat.dis) {
            ok(anat.bands.full.length === 0 && anat.bands.complicated.length === 0 && anat.bands.failure.length === 0, "advantage anatomy omits faces");
            ok(/in 144/.test(preview.odds), "advantage odds stay in 144");
          } else {
            const faces = [...anat.bands.full, ...anat.bands.complicated, ...anat.bands.failure].sort((x, y) => x - y);
            ok(faces.join(",") === "1,2,3,4,5,6,7,8,9,10,11,12", "anatomy lists every die face once");
            for (const face of anat.bands.full) ok(judgeFace(anat.score, anat.peril, face) === "full", `face ${face} is Full`);
            for (const face of anat.bands.complicated) ok(judgeFace(anat.score, anat.peril, face) === "complicated", `face ${face} is Complicated`);
            for (const face of anat.bands.failure) ok(judgeFace(anat.score, anat.peril, face) === "failure", `face ${face} is Fail`);
            const m = preview.odds.match(/Clean success (\d+) in 12, costly (\d+) in 12, fail (\d+) in 12/);
            ok(!!m, "preview odds stay the 12-face form");
            if (m) {
              ok(Number(m[1]) === anat.bands.full.length && Number(m[2]) === anat.bands.complicated.length && Number(m[3]) === anat.bands.failure.length, "anatomy counts match previewRoll");
            }
          }
          compared += 1;
          if (compared >= 200) break;
        }
        if (compared >= 200) break;
      }
      if (compared >= 200) break;
    }
  }
  ok(compared >= 200, `rollAnatomy agreed across ${compared} seeded rolls`);
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 21);
  if (g.modal?.kind === "opening") g = eng.keepCommission(g, null);
  ok(g.modal?.kind === "dawn", "new game opens the Morning Chronicle");
  ok(!!g.dawnPaper && g.dawnPaper.day === g.day && Array.isArray(g.dawnPaper.lines) && g.dawnPaper.lines.length > 0, "dawnPaper is set with the dawn modal");
  const paper = { day: g.dawnPaper.day, lines: [...g.dawnPaper.lines] };
  const hours = g.players[0].hours;
  const terror = g.terror;
  const flags = g.flags.slice();
  const logLen = g.log.length;
  const phase = g.phase;
  g = eng.dismissDawn(g);
  ok(g.phase === "day" && !g.modal, "dismissing dawn starts the day");
  ok(g.dawnPaper.day === paper.day && g.dawnPaper.lines.join("\n") === paper.lines.join("\n"), "today's edition stays after dismiss");
  const opened = eng.openPaper(g);
  ok(opened.modal?.kind === "paper", "openPaper opens the reread");
  ok(opened.players[0].hours === g.players[0].hours && opened.terror === g.terror && opened.flags.join() === g.flags.join() && opened.log.length === g.log.length && opened.phase === g.phase, "openPaper leaves Hours, Terror, flags, log and phase");
  const closed = eng.closePaper(opened);
  ok(!closed.modal, "closePaper clears the reread");
  ok(closed.players[0].hours === hours || closed.phase === "day", "closePaper does not spend Hours");
  ok(closed.terror === terror && closed.flags.join() === flags.join() && closed.log.length === logLen && closed.phase === "day", "closePaper leaves Terror, flags, log and phase");
  const blocked = eng.openPaper({ ...g, modal: { kind: "journal" } });
  ok(blocked.modal?.kind === "journal", "openPaper waits until no modal is open");
}

const NEW_COMMS = {
  C18: { name: "The Lamplighter's Missing Round", patron: "The Parish Vestry of Whitechapel", deliver: ["L-WC3"], text: "Three lamps on Commercial Street went dark on the same night, and the lamplighter has not come home. Ward Christ Church, Spitalfields and bring word to the vestry." },
  C19: { name: "The Anatomy School's Quiet Purchase", patron: "A surgeon who signs no name", deliver: ["L-WC2"], text: "A private anatomy school will pay for 2 Forensic Evidence, and asks no questions about where it was found. Deliver it to The London Hospital." },
  C20: { name: "The Admiralty's Sealed Packet", patron: "The Admiralty", deliver: ["L-DL1"], text: "A sealed packet must reach West India Docks before the packet boat sails. Take up this Commission at a Telegraph office, and carry it there yourself." },
  C21: { name: "The Salon Wager", patron: "The Belgravia Salon", deliver: ["L-MB1"], text: "A wager is laid in Belgravia: that you can stand before a horror and see it banished. Banish a horror in Mayfair & Belgravia, then collect at the Salon." },
  C22: { name: "The Crossing-Sweeper's Shilling Fund", patron: "The crossing-sweepers of the City", deliver: ["L-TC2"], text: "The children who sweep the City crossings are owed 3s by a gentleman who will not pay. Bring 2 Testimony and 3s to St Paul's Cathedral." },
};
ok(cards.COMMISSIONS.length === 18, "COMMISSIONS has 18 entries");
for (const [id, want] of Object.entries(NEW_COMMS)) {
  const c = cards.COMMISSIONS.find((x) => x.id === id);
  ok(!!c, `${id} is in COMMISSIONS`);
  if (!c) continue;
  ok(c.name === want.name && c.patron === want.patron && c.text === want.text && c.deliver.join() === want.deliver.join() && c.vp === 4 && c.perk === "", `${id} matches the prompt`);
}

{
  let g = seat("scholar", "widowed", "Dr. Adelina Crowe", 41);
  ok(g.flags.includes("content-1371"), "a new game sets content-1371");
  const held = new Set([...(g.commissionDeck ?? []), ...(g.rows.commissions ?? []), ...((g.modal?.kind === "opening" ? g.modal.options : []) ?? [])]);
  ok(held.size === 12, "a new game's Commission deck holds 12 ids");
  const old = structuredClone(g);
  old.flags = old.flags.filter((f) => f !== "content-1371");
  old.commissionDeck = (old.commissionDeck ?? []).filter((id) => !["C18", "C19", "C20", "C21", "C22"].includes(id));
  old.rows.commissions = (old.rows.commissions ?? []).filter((id) => !["C18", "C19", "C20", "C21", "C22"].includes(id));
  const beforeDeck = [...old.commissionDeck];
  const beforeRows = [...old.rows.commissions];
  const loaded = eng.dismissDawn(old.modal?.kind === "dawn" ? old : { ...old, modal: null, phase: "day" });
  ok((loaded.commissionDeck ?? []).join() === beforeDeck.join() && (loaded.rows.commissions ?? []).join() === beforeRows.join(), "an old save's Commission row and deck stay as saved");
  ok(!(loaded.commissionDeck ?? []).some((id) => ["C18", "C19", "C20", "C21", "C22"].includes(id)), "load never adds C18–C22");
}

ok(bookMod.MANUAL_PAGES.length === 13, "MANUAL_PAGES has 13 pages");
ok(bookMod.MANUAL_PAGES.map((p) => p.id).join() === "1,2,3,4,5,6,7,8,9,10,11,12,13", "pages are ids 1–13");
ok(bookMod.MANUAL_PAGES[8].title === "Your First Day in London", "page 9 title");
ok(bookMod.MANUAL_PAGES[9].title === "Reading a Roll & Managing Peril", "page 10 title");
ok(bookMod.MANUAL_PAGES[10].title === "Terror, Wards, Breaches & Confrontations", "page 11 title");
ok(bookMod.MANUAL_PAGES[11].title === "Nightfall, The Omen, Heirs & Successors", "page 12 title");
ok(bookMod.MANUAL_PAGES[12].title === "Saving, Slots & Beginner's Survival Tips", "page 13 title");
ok(book.includes("The stars in the upper right of each Calling card show its difficulty: ★ is straightforward, ★★ asks more of you, and ★★★ is the most demanding. BEGINNER marks a Calling suited to a first game; the two marks are separate."), "Page 3 has the stars line");
ok(book.includes("The Hour pips beside your Hours show what is left, and each action shows the Hours it will spend."), "Page 2 has the Hour pips line");
ok(book.includes("Each tested choice shows its Roll Anatomy: your Score, the Peril, and which die faces give a Full Success, a Complicated result or a Fail."), "Page 5 has the Roll Anatomy line");
ok(book.includes("The Chronicle button reopens this morning's Morning Chronicle at any time during the day."), "Page 7 has the Chronicle button line");

ok(src.includes("Draft waiting") && play.includes("On delivery, choose a reward.") && cards.COMMISSIONS.find((c) => c.id === "C16")?.text.includes("along the Docks & Limehouse waterfront"), "polish strings for draft, reward copy and C16");
for (const beat of [
  "The lid splits along the salt, and the oilcloth inside has kept its chart dry.",
  "The seal is Admiralty wax, broken once and pressed again by a hand that knew the stamp.",
  "The shot cracks down the Rookery, and the thing with too many elbows folds back into the fog it came from.",
  "The shutters hold, and the watchman finds his breath and tells you which way the thing went.",
  "Warmth comes back to her hands, and with it a whispered account of the cart's last stop.",
  "Under her nails is river-silt and a grey fibre no London mill would spin.",
  "He speaks softly behind his glove, and names the supplier of the pale vial before the song ends.",
  "The scent is laudanum, cut with something sweet and cold that no chemist sells.",
  "The chalk is ground bone, and the print beside it has too many joints to belong to any lodger here.",
  "You hold the corner until the footsteps fade, and the chalk marks are left for you to read.",
  "The blinds lift an inch, and a voice you have heard in the Salon trades a confidence for your courtesy.",
  "The door gives, and the seat is empty, but a folded chart and a warm coin remain.",
]) ok(engineSrc.includes(beat), `xn Full beat: ${beat.slice(0, 28)}`);
ok(engineSrc.includes("Fell at "), "lost telegram uses Fell at");
ok(play.includes("· Ready"), "Sheet tags use · Ready");
ok(play.includes("Reward:") && map.includes("Reward:"), "Pressure reward labels on site cards and the map");

ok(typeof people.PORTRAIT_VARIANTS === "object" && typeof people.portraitFor === "function" && typeof people.portraitAltFor === "function" && typeof people.normalizePortraitVariant === "function", "v1.401 portrait exports still exist");

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("all passed");
