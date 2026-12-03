import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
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

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

function paper(g) {
  return g.modal?.kind === "dawn" ? g.modal.lines.join("\n") : "";
}
function rumour(g) {
  return g.modal?.kind === "dawn" ? (g.modal.lines.find((l) => l.startsWith("Rumour:")) ?? "") : "";
}
function pump(g) {
  let guard = 0;
  while (g.phase === "night" && !g.result && guard < 48) {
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
    if (g.flags.includes("telegram-ready") && !g.nightQ.some((c) => c.t === "choice")) break;
    g = eng.advanceNight(g);
  }
  return g;
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  ok(seated(1).displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");

  const d1 = eng.debugJump(seated(1), 1, "dawn");
  const d4 = eng.debugJump(seated(2), 4, "dawn");
  const d7 = eng.debugJump(seated(3), 7, "dawn");
  for (const [label, g] of [["day 1", d1], ["day 4", d4], ["day 7", d7]]) {
    const text = paper(g);
    ok(text.includes("The Morning Chronicle"), `${label} opens The Morning Chronicle`);
    ok(!/Evening Standard/.test(text) && !/Ten Bells/.test(text), `${label} is not the Evening Standard and does not name the Ten Bells`);
    ok(rumour(g).startsWith("Rumour:") && rumour(g).length > 12, `${label} has a rumour (${rumour(g)})`);
    ok(/Answer:/.test(text), `${label} names an Answer for a live crisis`);
    const named = text.match(/Tonight's Omen: (.+) will worsen tonight unless it is warded\./);
    const site = named ? Object.values(world.SITE_BY_ID).find((s) => s.name === named[1]) : null;
    ok(!!site && site.city === "London", `${label} Tonight's Omen names a real London site (${named?.[1] ?? "none"})`);
  }
  ok(rumour(d1) !== rumour(d4) && rumour(d4) !== rumour(d7) && rumour(d1) !== rumour(d7), `rumours escalate across days 1, 4, and 7 (${rumour(d1)} | ${rumour(d4)} | ${rumour(d7)})`);
  ok(!/Underdog/.test(paper(d1)), "day 1 does not pay Underdog's Grace");

  const before4 = seated(4);
  const purse4 = before4.players[0].shillings;
  const xp4 = before4.players[0].xp;
  const dawn4 = eng.debugJump(before4, 4, "dawn");
  ok(/Underdog's grace finds /.test(paper(dawn4)), "day 4 prints Underdog's Grace");
  ok(dawn4.players[0].shillings === purse4 + 2 && dawn4.players[0].xp === xp4 + 1, `day 4 grace pays +2s +1 XP (${purse4}→${dawn4.players[0].shillings}s, ${xp4}→${dawn4.players[0].xp} XP)`);
  const again4 = eng.debugJump(dawn4, 4, "dawn");
  ok(again4.players[0].shillings === dawn4.players[0].shillings && again4.players[0].xp === dawn4.players[0].xp, "day 4 grace is not paid twice");

  const before7 = seated(5);
  const purse7 = before7.players[0].shillings;
  const xp7 = before7.players[0].xp;
  const dawn7 = eng.debugJump(before7, 7, "dawn");
  ok(/Underdog's grace finds /.test(paper(dawn7)), "day 7 prints Underdog's Grace");
  ok(dawn7.players[0].shillings === purse7 + 2 && dawn7.players[0].xp === xp7 + 1, `day 7 grace pays +2s +1 XP (${purse7}→${dawn7.players[0].shillings}s, ${xp7}→${dawn7.players[0].xp} XP)`);

  const omenName = paper(d1).match(/Tonight's Omen: (.+) will worsen tonight unless it is warded\./)?.[1];
  const omenSite = Object.values(world.SITE_BY_ID).find((s) => s.name === omenName);
  let warded = eng.dismissDawn(d1);
  warded.players[0].site = omenSite.id;
  warded.players[0].hours = 5;
  warded.players[0].reagents = 4;
  warded.players[0].health = warded.players[0].maxHealth;
  warded.players[0].sanity = warded.players[0].maxSanity;
  warded.modal = null;
  const beforeState = warded.sites[omenSite.id].state;
  warded = eng.performRitual(warded, "ward");
  ok(warded.sites[omenSite.id]?.ward === true, `the Omen site can be warded (${omenName})`);
  warded.players[0].site = "L-WC1";
  warded.omen = (warded.omen ?? []).filter((id) => id !== omenSite.id);
  warded.omenDiscard = (warded.omenDiscard ?? []).filter((id) => id !== omenSite.id);
  for (const ant of warded.antagonists) if (ant.site === omenSite.id) ant.site = "L-WC1";
  warded.players[0].hours = 1;
  warded.modal = null;
  warded.phase = "day";
  warded = eng.doAction(warded, "pass");
  warded = pump(warded);
  const omenLog = warded.nightLog.find((l) => l.title === "Tonight's Omen")?.text ?? "";
  const telegram = eng.nightTelegram(warded).map((l) => l.text).join(" ");
  ok(/Tonight's Omen is stopped/.test(omenLog) && !/ is now /.test(omenLog), `a ward stops Tonight's Omen (${omenLog})`);
  ok(/Tonight's Omen is stopped/.test(telegram), "the Night Telegram logs the stopped Omen");
  ok(warded.sites[omenSite.id]?.state === beforeState, `the warded site does not worsen (${beforeState} → ${warded.sites[omenSite.id]?.state})`);

  let odds = eng.dismissDawn(eng.debugJump(seated(6), 2, "dawn"));
  const oddsId = odds.omenSite;
  const oddsName = world.SITE_BY_ID[oddsId]?.name ?? "";
  odds.players[0].site = "L-TC3";
  odds.players[0].hours = 4;
  odds.modal = null;
  odds.phase = "day";
  const exposed = eng.actions(odds).find((a) => a.id === "pass");
  ok(/Exposed lodging at London Stone/.test(exposed?.detail ?? "") && /Night-roll risk/.test(exposed?.detail ?? "") && new RegExp(`will worsen ${oddsName}`).test(exposed?.detail ?? ""), `pass names exposed lodging, the Omen, and the night roll (${exposed?.detail})`);
  odds.players[0].site = "L-WC1";
  const safe = eng.actions(odds).find((a) => a.id === "pass");
  ok(/Safe lodging at The Rookery/.test(safe?.detail ?? "") && !/Exposed lodging/.test(safe?.detail ?? ""), `securing lodging updates the odds (${safe?.detail})`);
  odds.players[0].site = oddsId;
  odds.players[0].reagents = 4;
  odds.players[0].hours = 5;
  odds.modal = null;
  const afterWard = eng.performRitual(odds, "ward");
  const wardedOdds = eng.actions(afterWard).find((a) => a.id === "pass");
  ok(/warded and will not worsen/.test(wardedOdds?.detail ?? ""), `warding the Omen site updates the odds (${wardedOdds?.detail})`);

  const book0 = eng.victoryLedger(seated(1));
  let scored = seated(1);
  scored.players[0].vp += 3;
  const book1 = eng.victoryLedger(scored);
  ok(book1.total === book0.total + 3, `the VP ledger follows deeds (${book0.total} → ${book1.total})`);
  for (const imp of scored.imperatives) imp.stage = 4;
  const won = eng.victoryLedger(scored);
  ok(won.rows.some((r) => /veil holds/i.test(r.label) && r.vp === 5), `Veil Holds is on the ledger when the veil is answered (${JSON.stringify(won.rows)})`);
  ok(play.includes("data-vp-ledger") && play.includes('data-terror-notch={notch ? String(n) : undefined}') && play.includes("notches at 8 and 12"), "the board shows the ledger and Terror notches at 8 and 12");

  let flat = seated(2);
  const terror = flat.terror;
  flat = eng.debugJump(flat, 4, "day");
  ok(flat.act === 2 && flat.terror === terror, `Act II has no Terror floor (${terror} → ${flat.terror})`);
  flat = eng.debugJump(flat, 7, "day");
  ok(flat.act === 3 && flat.terror === terror, `Act III has no Terror floor (${terror} → ${flat.terror})`);

  for (const day of [1, 2, 3, 4, 5]) {
    let night = eng.debugJump(seated(10 + day), day, "dawn");
    night = eng.dismissDawn(night);
    night.players[0].site = "L-WC1";
    night.players[0].health = night.players[0].maxHealth;
    night.players[0].sanity = night.players[0].maxSanity;
    night.players[0].hours = 1;
    night.modal = null;
    night = eng.doAction(night, "pass");
    night = pump(night);
    const blob = night.nightLog.map((l) => `${l.title}: ${l.text}`).join(" | ");
    ok(/Tonight's Omen/.test(blob), `night ${day} shows Tonight's Omen (${night.phase} ${blob.slice(0, 220)})`);
  }

  let heavy = seated(6);
  heavy.phase = "night";
  heavy.modal = { kind: "night" };
  heavy.day = 6;
  heavy.act = 2;
  heavy.terror = 10;
  heavy.nightBase = 10;
  heavy.players[0].site = "L-WC1";
  heavy.players[0].health = heavy.players[0].maxHealth;
  heavy.players[0].sanity = heavy.players[0].maxSanity;
  heavy.imperatives[0].clock = 5;
  heavy.imperatives[0].stage = 1;
  if (heavy.imperatives[1]) heavy.imperatives[1].stage = 4;
  const omenIds = ["L-SB1", "L-SB2", "L-SB3"];
  for (const id of omenIds) heavy.sites[id].state = "corrupted";
  for (const ant of heavy.antagonists) {
    if (!omenIds.includes(ant.site) && heavy.sites[ant.site]) heavy.sites[ant.site].state = "tense";
  }
  heavy.omen = [...omenIds];
  heavy.nightLog = [];
  heavy.nightQ = [{ t: "clocks" }, { t: "omen" }, { t: "omen" }, { t: "omen" }, { t: "done" }];
  heavy.flags = heavy.flags.filter((f) => f !== "hold-said" && f !== "cap-noted" && f !== "telegram-ready");
  heavy = pump(heavy);
  const gain = heavy.terror - 10;
  const heavyText = `${heavy.nightLog.map((l) => l.text).join(" ")} ${eng.nightTelegram(heavy).map((l) => l.text).join(" ")}`;
  ok(gain <= 4 && gain >= 0, `a heavy night 6 gains at most +4 Terror (10 → ${heavy.terror})`);
  ok(/capped at \+4/.test(heavyText), `the Night Telegram notes the +4 cap (${heavyText.slice(0, 400)})`);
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
console.log("v1.310 morning chronicle, HUD, and pacing checks passed");
