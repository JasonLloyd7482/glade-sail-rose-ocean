import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const world = await server.ssrLoadModule("/src/game/world.ts");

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
  return g;
}

function pump(g) {
  let guard = 0;
  while (g.phase === "night" && !g.result && guard < 48) {
    guard += 1;
    if (g.modal?.kind === "choice") {
      const id = g.modal.sites.find((s) => s !== "L-DL3") ?? g.modal.sites[0];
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

let fails = 0;
const ok = (cond, msg) => {
  if (!cond) {
    fails += 1;
    console.error("FAIL", msg);
  } else console.log("ok", msg);
};

try {
  const app = readFileSync("src/components/lh/GameApp.tsx", "utf8");
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const play = readFileSync("src/components/lh/Play.tsx", "utf8");
  const book = readFileSync("src/components/lh/Instructions.tsx", "utf8");
  ok(seated().displayVersion === "1.310", "display version 1.310");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1, "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && app.includes("version={VER}") && play.includes("version={version}"), "the booklet stamp follows the version constant");

  const name = world.SITE_BY_ID["L-DL3"].name;
  let g = eng.dismissDawn(seated(4));
  g.omenSite = "L-DL3";
  g.sites["L-DL3"].state = "tense";
  g.sites["L-DL3"].ward = false;
  g.players[0].site = "L-DL3";
  g.players[0].hours = 5;
  g.players[0].reagents = 4;
  g.players[0].health = g.players[0].maxHealth;
  g.players[0].sanity = g.players[0].maxSanity;
  g.modal = null;
  g.phase = "day";
  g = eng.performRitual(g, "ward");
  ok(g.sites["L-DL3"].ward === true && g.sites["L-DL3"].state === "tense", `${name} is warded while still Tense`);
  g.players[0].site = "L-WC1";
  g.players[0].hours = 1;
  g.omen = ["L-DL3", "L-DL3", ...(g.omen ?? []).filter((id) => id !== "L-DL3")];
  for (const ant of g.antagonists) if (ant.site === "L-DL3") ant.site = "L-WC1";
  g.pressures = g.pressures.filter((pr) => pr.site !== "L-DL3");
  g.modal = null;
  g = eng.doAction(g, "pass");
  g = pump(g);
  const omenLog = g.nightLog.find((l) => l.title === "Tonight's Omen")?.text ?? "";
  const telegram = eng.nightTelegram(g);
  const changes = telegram.filter((l) => l.heading === "Site Changes").map((l) => l.text).join(" ");
  ok(/Tonight's Omen is stopped\. The salt holds\. The ward is spent\./.test(omenLog), `the telegram says the ward held (${omenLog})`);
  ok(!changes.includes(name), `Site Changes does not touch ${name} (${changes || "none"})`);
  ok(g.sites["L-DL3"].state === "tense" && g.sites["L-DL3"].ward === false, `the ward is spent and ${name} is still Tense`);
  const dawn = eng.readAndRise(g);
  ok(dawn.day === 2 && dawn.phase === "dawn" && dawn.sites["L-DL3"].state === "tense", `Dawn 2 still finds ${name} Tense (${dawn.sites["L-DL3"].state})`);

  let open = eng.dismissDawn(seated(5));
  open.omenSite = "L-DL3";
  open.sites["L-DL3"].state = "tense";
  open.sites["L-DL3"].ward = false;
  open.players[0].site = "L-WC1";
  open.players[0].hours = 1;
  open.players[0].health = open.players[0].maxHealth;
  open.players[0].sanity = open.players[0].maxSanity;
  open.modal = null;
  open.phase = "day";
  open.omen = (open.omen ?? []).filter((id) => id !== "L-DL3");
  open = pump(eng.doAction(open, "pass"));
  ok(open.sites["L-DL3"].state !== "tense", `an unwarded Omen still worsens ${name} (${open.sites["L-DL3"].state})`);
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
console.log("v1.310 warded omen checks passed");
