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

const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
ok(app.includes('const VER = "1.331"'), "edition source is 1.331");
ok(root.includes('const APP_NAME = "London Horror v1.331"'), "tab is 1.331");
ok(root.includes('g.displayVersion==="1.331"') && root.includes('g.displayVersion==="1."+"330"') && root.includes('g.displayVersion==="1."+"329"'), "boot keeps 1.331, 1.330 and 1.329");
ok(app.includes('v === "1." + "330"') && app.includes('v === "1." + "329"'), "loader keeps 1.330 and 1.329");
ok((app.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once");
ok(book.includes("Harbour Dues. Pay 2s, or lose 1 Standing in Docks & Limehouse. Pay 3s when Terror is 10 or more."), "booklet harbour line");

function captain(seed, traits = ["cp-log", "cp-harbour"]) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1 });
  g = eng.beginCreation(g);
  g = eng.draftProf(g, "captain");
  g = eng.draftName(g, "Josiah");
  g = eng.draftBack(g, "cp-prize");
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.keepCommission(eng.confirmInvestigator(g), null);
  if (g.modal?.kind === "dawn") g = eng.dismissDawn(g);
  return g;
}

function walk(g, stop) {
  let guard = 0;
  while (guard++ < 48) {
    if (stop?.(g)) return g;
    const m = g.modal;
    if (!m) {
      if (g.phase === "night" && !g.flags.includes("telegram-ready")) g = eng.advanceNight(g);
      else return g;
      continue;
    }
    if (m.kind === "fork") {
      const sleep = m.options.find((o) => o.id === "watch-sleep" && !o.blocked);
      const open = m.options.find((o) => !o.blocked);
      const pick = sleep ?? open;
      if (!pick) return g;
      g = eng.fork(g, pick.id);
    } else if (m.kind === "choice" && m.sites?.length) g = eng.chooseSpread(g, m.sites[0]);
    else if (m.kind === "night") {
      if (g.flags.includes("telegram-ready")) return g;
      g = eng.advanceNight(g);
    } else return g;
  }
  return g;
}

const NIGHT = "Safe Anchorage: you ride at anchor. No Night Roll tonight.";
const WATCH = "There is no Night Roll tonight. You ride at anchor, so there is no watch to keep.";
const DUE = "Harbour Dues. Pay 2s, or lose 1 Standing in Docks & Limehouse.";
const DUE3 = "Harbour Dues. Pay 3s, or lose 1 Standing in Docks & Limehouse.";
const SHORT = "You haven't enough to pay 2s in harbour dues. You lose 1 Standing in Docks & Limehouse.";
const SHORT3 = "You haven't enough to pay 3s in harbour dues. You lose 1 Standing in Docks & Limehouse.";

let g = captain(11);
ok(g.screen === "play" && g.players[0].professionId === "captain", `captain is at the table (${g.screen})`);
const beforeTerror = g.terror;
const streak = 2;
g.quietStreak = streak;
g = eng.doAction(g, "rite");
const rite = eng.actions(g).find((a) => a.id === "rite");
ok(rite?.label === "Used this Act" && rite.detail === "" && rite.enabled === false, `rite button is Used this Act (${rite?.label} / ${rite?.detail})`);
ok(!`${rite?.label} ${rite?.detail}`.includes("once per Act, done"), "the action row drops once per Act, done");
const kept = eng.repairLoaded(JSON.parse(JSON.stringify(g)));
ok(kept.players[0].used.rite === true && kept.players[0].flags.includes("anchor"), "a save with the rite used still has it");
g = eng.debugTriggerNight(g);
ok(g.modal?.kind === "fork" && g.modal.text === NIGHT, `night line (${g.modal?.text})`);
ok(!/d20|Odds:/.test(g.modal?.text ?? ""), "the night card has no die");
const watches = g.modal.options.filter((o) => o.id.startsWith("watch-") && o.id !== "watch-sleep");
ok(watches.length && watches.every((o) => o.blocked === WATCH && !/Odds:/.test(o.blocked) && o.detail.startsWith("No rest.")), "keep watch is greyed, odds hidden, No rest stays on the label");
ok(g.modal.options.some((o) => o.id === "watch-sleep" && !o.blocked), "sleep is still allowed");
const terrorAtRoll = g.terror;
g = walk(g, (s) => s.flags?.includes("telegram-ready") && s.modal?.kind === "night");
const lines = eng.nightTelegram(g);
ok(lines.some((l) => l.heading === "Safe Anchorage" && l.text === "You rode at anchor. The night did not roll its die."), `telegram (${lines.map((l) => l.heading + ": " + l.text).join(" | ")})`);
ok(!lines.some((l) => /d20/.test(l.text)), "the telegram has no d20");
ok(g.terror === terrorAtRoll && g.terror === beforeTerror, `terror did not rise (${beforeTerror} → ${g.terror})`);
ok(g.quietStreak === streak, `paranoia's quiet count stays ${g.quietStreak}`);

let dues = captain(12);
dues = eng.debugVitals(dues, { shillings: 6, terror: 4 });
dues = eng.debugJump(dues, 3, "day");
dues = eng.debugTriggerNight(dues);
dues = walk(dues, (s) => s.modal?.kind === "fork" && s.modal.text === DUE);
ok(dues.modal?.text === DUE, `act end offers 2s (${dues.modal?.title}: ${dues.modal?.text})`);
const purseAtPrompt = dues.players[0].shillings;
const pay = dues.modal?.options?.find((o) => o.label === "Pay 2s");
const refuse = dues.modal?.options?.find((o) => o.label === "Refuse: lose 1 Standing in Docks & Limehouse.");
ok(!!pay && !!refuse && dues.modal.options[0].id.startsWith("harbour-pay:"), "Pay 2s is the first button");
const refreshed = eng.repairLoaded(JSON.parse(JSON.stringify(dues)));
ok(refreshed.modal?.text === DUE && refreshed.players[0].shillings === purseAtPrompt, `refresh keeps the prompt and the purse (${refreshed.players[0].shillings})`);
dues = eng.fork(dues, pay.id);
ok(dues.players[0].shillings === purseAtPrompt - 2, `paying 2s leaves ${dues.players[0].shillings} from ${purseAtPrompt}`);
ok(dues.nightLog.some((e) => /Harbour Dues\./.test(e.text) && /pays 2s/.test(e.text)), "the act log still says Harbour Dues");

let high = captain(13);
high = eng.debugVitals(high, { shillings: 6, terror: 10 });
high = eng.debugJump(high, 3, "day");
high = eng.debugTriggerNight(high);
high = walk(high, (s) => s.modal?.text === DUE3);
ok(high.modal?.text === DUE3 && high.modal.options.some((o) => o.label === "Pay 3s"), `terror 10 asks for 3s (${high.modal?.text})`);

let broke = captain(14);
broke = eng.debugVitals(broke, { shillings: 0, terror: 3 });
broke = eng.debugJump(broke, 3, "day");
broke = eng.debugTriggerNight(broke);
broke = walk(broke, (s) => s.flags?.includes("telegram-ready"));
const brokeText = broke.nightLog.map((e) => e.text).join(" ");
ok(brokeText.includes(SHORT), `empty purse refuses itself (${brokeText.slice(0, 280)})`);
ok(!broke.modal || broke.modal.text !== DUE, "an empty purse does not wait for a button");

let brokeHigh = captain(15);
brokeHigh = eng.debugVitals(brokeHigh, { shillings: 0, terror: 11 });
brokeHigh = eng.debugJump(brokeHigh, 3, "day");
brokeHigh = eng.debugTriggerNight(brokeHigh);
brokeHigh = walk(brokeHigh, (s) => s.flags?.includes("telegram-ready"));
ok(brokeHigh.nightLog.some((e) => e.text.includes(SHORT3)), "terror 10 or more uses 3s in the short purse line");

let no = captain(16);
no = eng.debugStanding(no, 2, 0);
const stood = no.standing.docks?.[no.players[0].id] ?? 0;
no = eng.debugVitals(no, { shillings: 6, terror: 2 });
no = eng.debugJump(no, 3, "day");
no = eng.debugTriggerNight(no);
no = walk(no, (s) => s.modal?.text === DUE);
const refuseId = no.modal.options.find((o) => o.id.startsWith("harbour-refuse:")).id;
no = eng.fork(no, refuseId);
const after = no.standing.docks?.[no.players[0].id] ?? 0;
ok(after === stood - 1, `refusing drops docks standing ${stood} → ${after}`);

let floor = captain(17);
floor = eng.debugStanding(floor, 0, 0);
floor = eng.debugVitals(floor, { shillings: 6, terror: 2 });
floor = eng.debugJump(floor, 3, "day");
floor = eng.debugTriggerNight(floor);
floor = walk(floor, (s) => s.modal?.text === DUE);
floor = eng.fork(floor, floor.modal.options.find((o) => o.id.startsWith("harbour-refuse:")).id);
const floorText = floor.nightLog.map((e) => e.text).join(" ");
ok(/at the floor/.test(floorText) && /Infamy/.test(floorText), `floor refuse keeps the infamy line (${floorText.slice(-240)})`);

let plain = captain(18, ["cp-log", "cp-marked"]);
plain = eng.debugJump(plain, 3, "day");
plain = eng.debugTriggerNight(plain);
plain = walk(plain, (s) => s.flags?.includes("telegram-ready"));
ok(!plain.nightLog.some((e) => /Harbour Dues/.test(e.text)) && plain.modal?.text !== DUE, "harbour dues is only for a captain who took it");

const other = captain(19, ["cp-gun", "cp-legs"]);
const otherRite = eng.actions(eng.doAction(other, "rite")).find((a) => a.id === "rite");
ok(otherRite?.label === "Used this Act", "safe anchorage still reads Used this Act");

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.331 check passed");
