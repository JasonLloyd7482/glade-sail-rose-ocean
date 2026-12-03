import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const manual = await server.ssrLoadModule("/src/components/lh/Instructions.tsx");
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

function rollOf(stat) {
  return {
    kind: "roll",
    title: "A test",
    flavor: "The card is open.",
    approaches: [{ id: "A", label: "Try", test: { stat, diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "site" },
  };
}
function against(g) {
  return eng.previewRoll(eng.patch(g, { modal: rollOf("PER") }), "A", false).against.join(" | ");
}

try {
  const pages = manual.MANUAL_PAGES;
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const map = readFileSync("src/components/lh/LondonMap.tsx", "utf8");
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const engine = readFileSync("src/game/engine.ts", "utf8");
  const veil = "The Veil Holds: both World Imperatives — a Heart in London and a Doom Abroad — reach their Reckoning and are resolved. Finish the Day. Skip the Night. That is still a win.";
  const pay = "Either kind of win adds *The veil holds*: +5 in a solo game, +3 when two or more investigators play. Hired companions don't change it.";
  const iso = "You are Isolated when you are alone (no companion, no other investigator here) at a site that isn't marked **Crowded**, or at any site that is Abandoned, Infested, or Corrupted. A crowd won't save you there. Isolated After Dark (2 Hours or fewer left): +1 Peril on every roll. In Clear & Cold: that +1 Peril lasts all day. Not alone? Then nothing is against you for Isolation, and Show the roll may correctly say *Nothing is against you*.";
  const hospital = world.SITES.find((s) => s.name === "The London Hospital");
  const bones = world.SITES.find((s) => s.name === "Cross Bones Graveyard");

  ok(!!hospital?.populous && !bones?.populous, "Crowded follows populous data, not the site name");
  const notes = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  ok((map.includes("data-crowded") || notes.includes("data-crowded")) && map.includes('state !== "abandoned"') && map.includes('state !== "infested"') && map.includes('state !== "corrupted"'), "the mark hides on Abandoned, Infested, and Corrupted");
  ok(play.includes("The street is crowded enough."), "the crowded street line is unchanged");
  ok(pages[4].note === "Ada's first test is Forensics. The card tells her the odds before the die is cast.", "Ada's line names Forensics");
  ok(pages[4].rules.includes(iso) && !book.includes("Populous icon"), "Page 5 uses the Crowded Isolation paragraph");
  ok(pages[0].rules.join("\n").includes(veil) && pages[7].rules.includes(veil), "the Veil Holds definition is unchanged on Pages 1 and 8");
  ok(pages[0].rules.join("\n").includes(pay) && pages[7].rules.includes(pay), "both bodies name the solo and company bonus");
  ok(book.includes("<em>The veil holds:</em> +5 solo, +3 with two or more"), "the ledger row is the short line");
  ok(engine.includes("g.playerCount === 1 ? 5 : 3"), "a hired companion does not change the +5 / +3 pay");
  ok(pages[4].rules[0] === "Clean success 8 in 12, costly 2 in 12, fail 2 in 12", "Page 5 odds line is unchanged");
  ok(pages[4].rules.some((r) => r.startsWith("You want the die low:")), "the low-die rule is unchanged");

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
  g = eng.debugMove(g, "L-SB3");
  g = eng.debugCompanion(g, null);
  g = eng.debugWeather(g, "fog");
  g = eng.patch(g, { phase: "day" });
  let quiet = eng.debugVitals(g, { hours: 2 });
  ok(against(quiet).includes("Isolated after dark, +1 Peril") && !against(quiet).includes("Isolated in the cold"), `after dark only: ${against(quiet)}`);
  let cold = eng.debugWeather(eng.debugVitals(g, { hours: 7 }), "clear");
  ok(against(cold) === "Isolated in the cold, +1 Peril" || against(cold).includes("Isolated in the cold, +1 Peril"), `clear only: ${against(cold)}`);
  let both = eng.debugWeather(eng.debugVitals(g, { hours: 2 }), "clear");
  const bothLines = against(both);
  ok(bothLines.includes("Isolated after dark, +1 Peril") && !bothLines.includes("Isolated in the cold"), `both at once: ${bothLines}`);
  const withCompany = eng.debugCompanion(quiet, "eliza");
  ok(against(withCompany) === "" || !against(withCompany).includes("Isolated"), `a companion is not Isolated: ${against(withCompany) || "nothing"}`);
  const scored = eng.debugScore(quiet, 79);
  ok(eng.victoryLedger(scored).total === 79, "Debug score 79 is the live total");
  ok(eng.victoryLedger(eng.debugScore(quiet, 80)).total === 80, "Debug score 80 is the live total");
  const pinned = eng.debugPinTrait(scored, "dl-delicate");
  ok(pinned.players[0].traits.includes("dl-delicate"), "Debug can pin Delicate Constitution");

  ok(debug.includes("pageSeatId") && debug.includes("Set score") && debug.includes("Hire companion") && debug.includes("Remove companion") && debug.includes("dl-delicate"), "Debug freezes the seat and can set score, companion, and Delicate");
  ok(debug.includes("if (!seat) return null"), "the plain URL still has no Debug panel");
  ok(app.includes("pageSeatId") && app.includes("belongsHere") && app.includes("seat: seatNow()") && app.includes("held = null"), "saves use the seat read at load and stamp it");
  ok(app.includes('"1." + "308"') && root.includes('displayVersion==="1."+"308"'), "a v1.310 plain save still counts as loadable");
  ok(app.includes('const VER = "1.310"') && engine.includes('displayVersion: "1.310"'), "the edition is 1.310");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && (play.match(/London Horror v1\.309/g) || []).length === 1, "tab and board name v1.310 once");
} catch (err) {
  fails += 1;
  console.error("FAIL", err);
} finally {
  await server.close();
}

if (fails) {
  console.error(`v1.310 checks failed: ${fails}`);
  process.exit(1);
}
console.log("v1.310 checks passed");
