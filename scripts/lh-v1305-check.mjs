import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");

function ok(cond, msg) {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
}
let fails = 0;

function boot(calling, past, traits, seed = 4) {
  let g = eng.fresh(seed);
  g = eng.patch(g, { playerCount: 1, heartId: "H1", globalId: "G1" });
  g = eng.beginCreation(g);
  g = eng.draftName(g, "Ada");
  g = eng.draftProf(g, calling);
  g = eng.draftBack(g, past);
  for (const id of traits) g = eng.draftTrait(g, id);
  g = eng.confirmInvestigator(g);
  return g;
}
function playable(g) {
  g = eng.keepCommission(g, null);
  return eng.dismissDawn(g);
}
function withPlayer(g, partial) {
  const players = g.players.map((p, i) => (i === g.active ? { ...p, ...partial } : p));
  return eng.patch(g, { players });
}
function count(g, needle) {
  return (g.log ?? []).filter((l) => l.text.includes(needle)).length;
}

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  const note = readFileSync("src/components/lh/EvidenceNote.tsx", "utf8");
  const engineSrc = readFileSync("src/game/engine.ts", "utf8");
  const sentence = "Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 5 Victory Points at the end.";

  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print v1.310 once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && book.includes("EVIDENCE_NOTE") && note.includes(sentence), "Instructions carry the Evidence line and Edition v1.310");
  ok(people.pastEffect(people.BACKSTORIES.find((b) => b.id === "in-clerk")).includes("Starts with: 1 Forensic Evidence"), "Detective Branch Clerk starts with 1 Forensic Evidence");
  ok(people.pastEffect(people.BACKSTORIES.find((b) => b.id === "in-sergeant")).includes("Starts with: 1 Chart Evidence"), "Thames Police Sergeant starts with 1 Chart Evidence");
  ok(people.BACKSTORIES.every((b) => !people.pastEffect(b).includes("Gift:")), "no Past card still says Gift");
  ok(engineSrc.includes("TRAVEL · ${hours}H") && engineSrc.includes("+1 HR RAIN") && engineSrc.includes("DELICATE") && play.includes("travelLabel"), "the travel button is built from TRAVEL, the hour, and each extra cost");

  let wet = playable(boot("darling", "dl-banker", ["dl-face", "dl-delicate"], 3));
  wet = eng.debugMove(wet, "L-MB3");
  wet = eng.debugWeather(wet, "rain");
  wet = eng.patch(wet, { phase: "day", modal: null });
  wet = withPlayer(wet, { hours: 7, shillings: 10 });
  const museum = eng.plans(wet, false).find((pl) => pl.site === "L-TC4");
  const wetLabel = museum ? eng.travelLabel(museum.hours, museum.legs, "rain", wet.players[0].traits, false) : "";
  ok(wetLabel === "TRAVEL · 4H · +1 HR RAIN · DELICATE", `rain and Delicate read ${wetLabel}`);
  const delicateBefore = count(wet, "Delicate Constitution");
  const rainBefore = count(wet, "Driving Rain");
  wet = eng.confirmTravel(wet, "L-TC4", false, false, false);
  ok(wet.players[0].hours === 3 && wet.players[0].site === "L-TC4", "the museum walk charges 4 hours");
  ok(count(wet, "Delicate Constitution") - delicateBefore === 1 && count(wet, "Driving Rain") - rainBefore === 1, "the log names each modifier once");

  let clear = playable(boot("darling", "dl-banker", ["dl-face", "dl-delicate"], 4));
  clear = eng.debugMove(clear, "L-MB3");
  clear = eng.debugWeather(clear, "clear");
  clear = eng.patch(clear, { phase: "day", modal: null });
  clear = withPlayer(clear, { hours: 7 });
  const clearPlan = eng.plans(clear, false).find((pl) => pl.site === "L-TC4");
  const clearLabel = clearPlan ? eng.travelLabel(clearPlan.hours, clearPlan.legs, "clear", clear.players[0].traits, false) : "";
  ok(clearLabel === "TRAVEL · 3H · DELICATE" && !clearLabel.includes("RAIN"), `clear weather shows DELICATE only (${clearLabel})`);

  let plain = playable(boot("inspector", "in-clerk", ["in-face", "in-tunnel"], 5));
  plain = eng.debugMove(plain, "L-MB3");
  plain = eng.debugWeather(plain, "rain");
  plain = eng.patch(plain, { phase: "day", modal: null });
  plain = withPlayer(plain, { hours: 7 });
  const plainPlan = eng.plans(plain, false).find((pl) => pl.site === "L-TC4");
  const plainLabel = plainPlan ? eng.travelLabel(plainPlan.hours, plainPlan.legs, "rain", plain.players[0].traits, false) : "";
  ok(plainLabel === "TRAVEL · 3H · +1 HR RAIN" && !plainLabel.includes("DELICATE"), `rain without the Bane shows the rain tag only (${plainLabel})`);

  let hospital = playable(boot("inspector", "in-clerk", ["in-face", "in-tunnel"], 8));
  ok((hospital.seenCards ?? []).length === 0, "a new run has drawn no encounters");
  hospital = eng.debugMove(hospital, "L-WC2");
  hospital = eng.patch(hospital, { phase: "day", modal: null });
  const poolIds = [...(hospital.decks["L-WC2"] ?? [])];
  const poolTitles = new Set(poolIds.map((id) => cards.CARD_BY_ID[id]?.title));
  ok(poolTitles.size > 0 && poolTitles.size < 6, `the hospital pool is small (${[...poolTitles].join(", ")})`);
  const titles = [];
  for (let i = 0; i < 6; i++) {
    hospital = withPlayer(hospital, { hours: 6 });
    hospital = eng.patch(hospital, { modal: null, phase: "day" });
    hospital = eng.doAction(hospital, "investigate");
    if (hospital.modal?.kind === "fork") hospital = eng.fork(hospital, "case");
    if (hospital.modal?.kind === "roll") titles.push(hospital.modal.title);
    else if ((hospital.log ?? []).some((l) => l.text.includes("Nothing new stirs here today."))) titles.push("Nothing new stirs here today.");
    else titles.push(null);
  }
  ok(titles.every(Boolean) && new Set(titles).size === titles.length, `six hospital investigates do not repeat (${titles.join(" | ")})`);
  ok(titles.slice(poolTitles.size).length > 0 && titles.slice(poolTitles.size).every((t) => !poolTitles.has(t)), "after the hospital pool, a district encounter or the quiet line appears");
  const saved = JSON.parse(JSON.stringify(hospital));
  ok(Array.isArray(saved.seenCards) && saved.seenCards.length >= titles.filter((t) => t !== "Nothing new stirs here today.").length, "drawn encounters are stored on the save");
  let again = withPlayer(saved, { hours: 6 });
  again = eng.patch(again, { modal: null, phase: "day" });
  again = eng.doAction(again, "investigate");
  if (again.modal?.kind === "fork") again = eng.fork(again, "case");
  const next = again.modal?.kind === "roll" ? again.modal.title : "Nothing new stirs here today.";
  ok(!titles.includes(next), `continue after reload does not bring a drawn title back (${next})`);

  const whitechapel = cards.ENCOUNTERS.filter((c) => c.area === "whitechapel").map((c) => c.id);
  let dry = playable(boot("inspector", "in-sergeant", ["in-face", "in-tunnel"], 9));
  dry = eng.debugMove(dry, "L-WC2");
  dry = eng.patch(dry, { phase: "day", modal: null, seenCards: whitechapel });
  const purse = dry.players[0].shillings;
  const health = dry.players[0].health;
  const sanity = dry.players[0].sanity;
  const evidence = JSON.stringify(dry.players[0].evidence);
  dry = withPlayer(dry, { hours: 6 });
  dry = eng.doAction(dry, "investigate");
  if (dry.modal?.kind === "fork") dry = eng.fork(dry, "case");
  ok(dry.players[0].hours === 4 && (dry.log ?? []).some((l) => l.text.includes("Nothing new stirs here today.")), "a dry district still spends the hours and says nothing new stirs");
  ok(dry.players[0].shillings === purse && dry.players[0].health === health && dry.players[0].sanity === sanity && JSON.stringify(dry.players[0].evidence) === evidence && !dry.modal, "the quiet line has no reward and no penalty");
  ok(dry.displayVersion === "1.310" && dry.version === 1, "display version 1.310, save version 1");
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
console.log("v1.310 checks passed");
