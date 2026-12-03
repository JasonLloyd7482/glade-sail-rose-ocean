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

function pump(g) {
  let guard = 0;
  while (!g.result && guard < 60) {
    guard += 1;
    if (g.modal?.kind === "choice") {
      const id = g.modal.sites[0];
      if (!id) break;
      g = eng.chooseSpread(g, id);
      continue;
    }
    if (g.modal?.kind === "fork") {
      g = eng.fork(g, g.modal.options[0].id);
      continue;
    }
    if (g.modal?.kind === "final") break;
    if (g.flags.includes("telegram-ready") && g.phase === "night" && !g.nightQ.some((c) => c.t === "choice")) break;
    if (g.phase === "day") {
      g.players[0].hours = 0;
      g.modal = null;
      g = eng.doAction(g, "pass");
      continue;
    }
    g = eng.advanceNight(g);
  }
  return g;
}

function row(score, re) {
  return score?.rows?.find((r) => re.test(r.label));
}

try {
  const app = readFileSync(new URL("../src/components/lh/GameApp.tsx", import.meta.url), "utf8");
  const root = readFileSync(new URL("../src/routes/__root.tsx", import.meta.url), "utf8");
  const play = readFileSync(new URL("../src/components/lh/Play.tsx", import.meta.url), "utf8");
  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  const winUi = app.slice(app.indexOf('game.screen === "epilogue"'), app.indexOf("function slotLine"));
  ok(winUi.includes("{s.total} VP") && winUi.includes("data-vp-breakdown") && winUi.includes("s.rows.map"), "the win screen prints the total and the itemized rows");

  const live = seated(2);
  ok(!eng.victoryLedger(live).rows.some((r) => /veil holds/i.test(r.label)), "the day ledger does not award Veil Holds before the dooms are answered");

  function winFrom(terror) {
    let g = seated(3 + terror);
    g = eng.debugJump(g, 9, "day");
    g = eng.debugVitals(g, { terror, shillings: 12 });
    g.players[0].vp = 4;
    for (const id of ["L-WC2", "L-SB2", "L-MB1"]) if (g.sites[id]) g.sites[id].state = "corrupted";
    g.players[0].hours = 0;
    g.modal = null;
    g = eng.doAction(g, "pass");
    g = pump(g);
    if (g.flags.includes("telegram-ready")) g = eng.readAndRise(g);
    return g;
  }

  const won = winFrom(3);
  const score = won.result?.scores?.[0];
  const joined = (score?.rows ?? []).map((r) => `${r.label} ${r.vp}`).join(" | ");
  ok(won.screen === "epilogue" && won.result && !won.result.defeat, `Night 9 Read & Rise opens the win screen (${won.screen} ${won.result?.reason})`);
  ok(/London endures\. You have won/.test(won.result?.reason ?? ""), `the win line is London endures (${won.result?.reason})`);
  ok((score?.total ?? 0) > 0 && score.total === score.rows.reduce((n, r) => n + r.vp, 0), `final VP is the real total (${score?.total} :: ${joined})`);
  ok(!!row(score, /^Survivor$/) && row(score, /^Survivor$/).vp > 0, `Survivor is on the win screen (${joined})`);
  ok(!!row(score, /veil holds/i) && row(score, /veil holds/i).vp === 5, `Veil Holds is on the win screen (${joined})`);
  ok(!!row(score, /^Shillings$/) && row(score, /^Shillings$/).vp > 0, `Shillings are on the win screen (${joined})`);
  ok(!!row(score, /Deeds/) && row(score, /Deeds/).vp > 0, `Deeds are on the win screen (${joined})`);
  const again = eng.victoryLedger(won);
  ok(again.total === score.total && again.rows.some((r) => /veil holds/i.test(r.label)), `the ledger matches the win screen (${again.total})`);

  const seven = winFrom(7);
  const sevenScore = seven.result?.scores?.[0];
  ok(seven.screen === "epilogue" && !seven.result?.defeat && (sevenScore?.total ?? 0) > 0 && !!row(sevenScore, /veil holds/i), `Terror 7 still wins with Veil Holds (${seven.terror} ${sevenScore?.total})`);

  let capped = seated(4);
  capped.phase = "night";
  capped.modal = { kind: "night" };
  capped.day = 9;
  capped.terror = 3;
  capped.nightBase = 3;
  for (const imp of capped.imperatives) imp.stage = 0;
  capped.nightQ = [{ t: "ninth" }, { t: "done" }];
  capped = pump(capped);
  const capText = eng.nightTelegram(capped).map((l) => l.text).join(" ");
  ok(capped.terror - 3 <= 4, `the ninth night still caps at +4 (${capped.terror - 3})`);
  ok(/capped at \+4 \(\d+ extra blocked\)/.test(capText), `the cap names the Terror it blocked (${capText})`);

  let breach = seated(5);
  breach.phase = "night";
  breach.modal = { kind: "night" };
  for (const id of ["L-SB2", "L-SB3", "L-SB4", "L-TC1", "L-TC2", "L-TC3", "L-TC4", "L-MB1", "L-MB2", "L-MB3", "L-DL1", "L-DL2", "L-DL3", "L-DL4"]) {
    if (breach.sites[id]) breach.sites[id].state = "corrupted";
  }
  breach.omen = ["L-SB2"];
  breach.nightQ = [{ t: "omen" }];
  let guard = 0;
  while (breach.modal?.kind !== "choice" && !breach.result && guard < 6) {
    guard += 1;
    breach = eng.advanceNight(breach);
  }
  const marked = breach.modal?.kind === "choice" ? breach.modal.sites.find((id) => breach.modal.marks?.[id] === "+1 Terror, no spread") : "";
  ok(breach.modal?.kind === "choice" && !!marked, `a corrupted target is offered as no spread (${breach.modal?.kind} ${breach.modal?.sites?.join(",")})`);
  if (marked) {
    breach = eng.chooseSpread(breach, marked);
    const lines = eng.nightTelegram(breach);
    const own = lines.filter((l) => /\+1 Terror, no spread/.test(l.text));
    ok(own.length === 1, `the corrupted choice is its own telegram line (${lines.map((l) => l.text).join(" | ")})`);
  }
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
console.log("v1.310 win screen VP checks passed");
