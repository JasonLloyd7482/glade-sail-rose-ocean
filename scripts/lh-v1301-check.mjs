import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const eng = await server.ssrLoadModule("/src/game/engine.ts");
const people = await server.ssrLoadModule("/src/game/people.ts");
const cards = await server.ssrLoadModule("/src/game/cards.ts");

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
  return eng.dismissDawn(g);
}

function hasApproach(list, stat, skill, label) {
  return (list ?? []).some((a) => a.test?.stat === stat && a.test?.skill === skill && (!label || a.label === label || a.label.startsWith(label)));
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
  const debug = readFileSync("src/components/lh/SeatDebug.tsx", "utf8");
  const engSrc = readFileSync("src/game/engine.ts", "utf8");

  const live = seated(1);
  ok(live.displayVersion === "1.310" && live.version === 1, "display version 1.310, save version 1");
  ok(app.includes('const VER = "1.310"') && (app.match(/London Horror v\{VER\}/g) || []).length === 2, "heading and footer each print the version once");
  ok((root.match(/London Horror v1\.309/g) || []).length === 1 && root.includes('displayVersion==="1.310"'), "the browser tab names v1.310 once");
  ok((play.match(/London Horror v1\.309/g) || []).length === 1, "the board heading names v1.310 once");
  ok(book.includes("Edition v{version}") && play.includes("version={version}"), "the booklet stamp follows the version");
  ok(book.includes("A new game may roll A Heart in London, A Doom Abroad, or both."), "the booklet explains a random scenario");
  ok(book.includes("Charm bonuses do not stack.") && book.includes("Mastery unlocks at Skill 6."), "the booklet explains Charm and Mastery");
  ok(book.includes("names the foe and the site under Antagonists and under Site Changes."), "the booklet explains antagonist site changes");
  ok(!/Debug|fog-veil|fog-band|lamp-gutter|absolute/.test(book), "the booklet still has no Debug, fog, or absolute");
  ok(!debug.includes("London Horror v") && play.includes("manual ? null : <SeatDebug") && debug.includes("if (!seat) return null"), "Debug stays off the board until a seat query");
  ok(debug.includes("data-scenario") && debug.includes("setHealth(String(p.health))") && debug.includes("setTerror(String(game.terror))"), "the seat panel names the scenario and prefills live vitals");
  ok(debug.includes("Set Terror") && debug.includes("[0, 4, 8, 12]"), "Set Terror 0, 4, 8, and 12 stays");
  ok(app.includes('onPick("random")') && app.includes('setHeart("random")') && app.includes('setGlobal("random")'), "New Game can roll a heart, a doom abroad, or both");

  const both = eng.rollScenarios(9, "random", "random", { heartId: "H1", globalId: "G1" });
  ok(both.heartId !== "H1" && both.globalId !== "G1" && ["H2", "H3"].includes(both.heartId) && ["G2", "G3"].includes(both.globalId), `random skips the last pair (${both.heartId} ${both.globalId})`);
  const fixed = eng.rollScenarios(9, "H2", "random", { heartId: "H1", globalId: "G1" });
  ok(fixed.heartId === "H2" && fixed.globalId !== "G1", `a chosen heart stays chosen (${fixed.heartId} ${fixed.globalId})`);

  const world = eng.worldLine(live);
  ok(world.startsWith("THE WORLD. ") && world.includes("The Drowned King.") && world.includes("Something beneath the Thames has learned to smile.") && world.includes("The Black Star.") && world.includes("A star not on any chart."), `the world line names both dooms (${world})`);
  const dawn = eng.debugJump(live, 1, "dawn");
  const dawnText = dawn.modal?.kind === "dawn" ? dawn.modal.lines.join("\n") : "";
  ok(dawnText.includes("The Morning Chronicle.") && /Rumour:/.test(dawnText) && dawnText.includes("Terror stands at") && dawnText.includes("Tonight's Omen") && dawnText.includes(world), "Dawn 1 names the world with no extra toll");

  const imp = (id) => cards.IMPERATIVES.find((i) => i.id === id);
  const h1 = imp("H1").stages[0].approaches;
  ok(hasApproach(h1, "PER", "survival", "Read the tide-line") && hasApproach(h1, "WIL", "occult", "Ask the river politely") && hasApproach(h1, "STR", "survival", "Wade out at low tide"), "H1 keeps the tide and adds strength");
  const h2 = imp("H2").stages[3].approaches;
  ok(hasApproach(h2, "WIL", "mesmerism") && hasApproach(h2, "LOR", "ancient", "Read the old tongue"), "H2 reckoning adds lore and the old tongue");
  for (const part of ["paul", "bank"]) {
    const list = imp("H3").stages[1].parts.find((p) => p.id === part).approaches;
    ok(list.length >= 3 && hasApproach(list, "STR", "survival", "Force the old door"), `H3 ${part} can force the old door`);
  }
  const giza = imp("G1").stages[1].parts.find((p) => p.id === "giza").approaches;
  const cape = imp("G1").stages[1].parts.find((p) => p.id === "cape").approaches;
  ok(hasApproach(giza, "INT", "navigation") && hasApproach(giza, "LOR", "ancient", "Read the graffiti") && giza.length === 2, "Giza keeps its graffiti and does not grow a twin");
  ok(hasApproach(cape, "PER", "navigation") && hasApproach(cape, "LOR", "ancient", "Old star tables"), "the Cape can use the old star tables");
  for (const part of ["edin", "whitby"]) {
    const list = imp("G2").stages[1].parts.find((p) => p.id === part).approaches;
    ok(hasApproach(list, "STR", "survival", "Dig out of the ice"), `G2 ${part} can dig out of the ice`);
  }
  const bones = imp("G3").stages[0].approaches;
  ok(hasApproach(bones, "INT", "medicine") && hasApproach(bones, "PER", "investigation", "Read the bones"), "G3 bones add perception");

  function expose(antId, site) {
    const g = seated(4);
    g.players[0].site = site;
    g.players[0].hours = 7;
    g.antagonists = [{ id: antId, site, progress: 0, gone: 0 }];
    return eng.doAction(g, "expose");
  }
  const foes = [
    ["prophet", "L-DL3", "WIL", "occult", "STR", "intimidation"],
    ["gentleman", "L-MB1", "WIL", "mesmerism", "CHA", "etiquette"],
    ["hierophant", "A6", "INT", "forensics", "CHA", "deception"],
    ["erebus", "P1", "WIL", "survival", "STR", "firearms"],
    ["doctor", "L-MB3", "INT", "medicine", "STR", "intimidation"],
    ["gale", "L-MB1", "CHA", "etiquette", "PER", "investigation"],
    ["lamplighter", "L-TC3", "PER", "stealth", "WIL", "occult"],
  ];
  for (const [id, site, aStat, aSkill, bStat, bSkill] of foes) {
    const modal = expose(id, site).modal;
    const list = modal?.kind === "roll" ? modal.approaches : [];
    ok(modal?.kind === "roll" && hasApproach(list, aStat, aSkill) && hasApproach(list, bStat, bSkill), `${id} offers ${aStat}+${aSkill} or ${bStat}+${bSkill} (${list.map((a) => a.label).join(" | ")})`);
  }

  let clean = seated(5);
  clean.players[0].site = "L-WC1";
  clean.players[0].hours = 7;
  clean.players[0].reagents = 4;
  clean.sites["L-WC1"].state = "blighted";
  clean = eng.performRitual(clean, "cleanse");
  const cleanApps = clean.modal?.kind === "roll" ? clean.modal.approaches : [];
  ok(hasApproach(cleanApps, "WIL", "occult") && hasApproach(cleanApps, "LOR", "occult") && !cleanApps.some((a) => a.test?.skill === "ancient"), `cleanse takes will or lore (${cleanApps.map((a) => a.label).join(" | ")})`);
  let great = seated(5);
  great.players[0].site = "L-WC1";
  great.players[0].hours = 7;
  great.players[0].reagents = 6;
  great.players[0].evidence.A = 1;
  great.sites["L-WC1"].state = "infested";
  great = eng.performRitual(great, "great");
  const greatApps = great.modal?.kind === "roll" ? great.modal.approaches : [];
  ok(greatApps.length === 1 && hasApproach(greatApps, "WIL", "occult") && !greatApps.some((a) => a.test?.stat === "LOR"), `great cleansing stays will only (${greatApps.map((a) => a.label).join(" | ")})`);
  ok(engSrc.includes('apx("A", "Read the country", "PER", "survival"') && engSrc.includes('apx("B", "Trust the instruments", "INT", "navigation", 0)') && engSrc.includes('apx("C", "Force a way through", "STR", "survival", 0)'), "an expedition hazard can be forced through");

  ok(play.includes('>= 6 ? " · proficient · Mastery"') && !play.includes('>= 7 ? " · proficient · Mastery"'), "the sheet names Mastery at skill 6");
  ok(play.includes("Mastery unlocks at Skill 6.") && play.includes("Charm bonuses do not stack"), "Help says the same");

  let charm = seated(6);
  const who = charm.players[0];
  who.site = "L-MB1";
  who.skills = { ...who.skills, etiquette: 4 };
  who.holdings = [...who.holdings, "club"];
  who.companion = { id: "fane", bond: 1, emotion: "calm" };
  charm.modal = {
    kind: "roll",
    title: "The salon",
    flavor: "A chair is waiting.",
    approaches: [{ id: "A", label: "Take a chair", test: { stat: "CHA", skill: "etiquette", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  const preview = eng.previewRoll(charm, "A", false);
  const bonuses = preview.forYou.filter((l) => /^(Society|Club|Fane|Delphine) \+/.test(l));
  ok(bonuses.length === 1 && bonuses[0] === "Society +2", `only the highest Charm bonus is kept (${bonuses.join(", ")} | ${preview.forYou.join(" | ")})`);
  ok(preview.forYou.some((l) => l.includes("Charm does not stack") && l.includes("Kept Society +2") && l.includes("Club +1") && l.includes("Fane +2")), "Show the roll says Charm does not stack");
  const stacked = eng.cast(charm, "A", false);
  who.holdings = who.holdings.filter((id) => id !== "club");
  who.companion = null;
  const plain = eng.cast(charm, "A", false);
  ok(stacked.modal.view.score === plain.modal.view.score, `Club and Fane do not raise the score (${stacked.modal.view.score} vs ${plain.modal.view.score})`);
  ok(!/does not stack/.test(stacked.modal.view.formula) && !stacked.modal.view.formula.includes("Club +1") && stacked.modal.view.formula.includes("Society +2"), `the formula keeps one Charm bonus (${stacked.modal.view.formula})`);

  let guns = seated(7);
  guns.players[0].skills = { ...guns.players[0].skills, firearms: 4 };
  guns.modal = {
    kind: "roll",
    title: "Hands out of the fog",
    flavor: "They have not decided.",
    category: "hostile",
    approaches: [{ id: "A", label: "Stand them off", test: { stat: "STR", skill: "intimidation", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  let dressed = eng.rollApproaches(guns);
  ok(dressed.filter((a) => a.id === "A-firearms").length === 1 && dressed.some((a) => a.test?.skill === "firearms" && a.label.includes("Firearms")), "Firearms 4 may stand in for Intimidation");
  guns.modal.approaches = dressed;
  ok(eng.rollApproaches(guns).filter((a) => a.id.endsWith("-firearms")).length === 1, "the firearms twin is not added twice");

  let mask = seated(8);
  mask.players[0].skills = { ...mask.players[0].skills, deception: 4 };
  mask.players[0].used.substitute = false;
  mask.modal = {
    kind: "roll",
    title: "Manners",
    flavor: "The room is watching.",
    approaches: [{ id: "A", label: "Smile", test: { stat: "CHA", skill: "etiquette", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  ok(eng.rollApproaches(mask).filter((a) => a.id === "A-deception").length === 1, "Deception 4 may stand in for Etiquette once");
  const used = eng.cast(mask, "A-deception", false);
  ok(used.players[0].used.substitute === true, "the deception substitute is spent when it is cast");
  used.modal = {
    kind: "roll",
    title: "Manners again",
    flavor: "The room is still watching.",
    approaches: [{ id: "A", label: "Smile", test: { stat: "CHA", skill: "etiquette", diff: 0 }, full: [], complicated: [], failure: [] }],
    ctx: { type: "encounter" },
  };
  ok(!eng.rollApproaches(used).some((a) => a.id.endsWith("-deception")), "a second test the same day does not offer Deception again");

  function failRoll(base) {
    for (let s = 1; s < 160; s++) {
      base.seed = s;
      const c = eng.cast(base, "A", false);
      if (c.modal?.view?.outcome === "failure") return eng.accept(c);
    }
    return null;
  }
  let clue = seated(9);
  clue.players[0].skills = { ...clue.players[0].skills, forensics: 4 };
  clue.players[0].evidence.F = 0;
  clue.players[0].site = "L-DL3";
  clue.players[0].hours = 7;
  clue.antagonists = [{ id: "prophet", site: "L-DL3", progress: 0, gone: 0 }];
  clue = eng.doAction(clue, "expose");
  const once = failRoll(clue);
  ok(once && once.players[0].evidence.F === 1 && once.modal.view.notes.some((n) => n.includes("Forensics: +1 Forensic clue.")), `a failed human test yields one forensic clue (${once?.players[0].evidence.F})`);
  const twice = once ? failRoll(once) : null;
  ok(twice && twice.players[0].evidence.F === 1, `the forensic clue does not repeat the same day (${twice?.players[0].evidence.F})`);

  function prophetNight(seed, ward, omen) {
    const g = seated(seed);
    g.phase = "night";
    g.nightBase = g.terror;
    g.nightLog = [];
    g.flags = g.flags.filter((f) => f !== "telegram-ready");
    g.sites["L-DL3"].state = "tense";
    g.sites["L-DL3"].ward = ward;
    g.antagonists = [{ id: "prophet", site: "L-DL3", progress: 0, gone: 0 }];
    g.omenSite = omen ? "L-DL3" : g.omenSite;
    g.nightQ = omen ? [{ t: "omen-named" }, { t: "antagonists" }, { t: "done" }] : [{ t: "antagonists" }, { t: "done" }];
    g.modal = { kind: "night" };
    g.seed = seed;
    return eng.advanceNight(g);
  }
  let blight = null;
  for (let s = 1; s < 40 && !blight; s++) {
    const g = prophetNight(s, false, false);
    const lines = eng.nightTelegram(g);
    if (lines.some((l) => l.text.includes("The Drowned Prophet blights The Thames Foreshore"))) blight = lines;
  }
  ok(!!blight && blight.some((l) => l.heading === "Antagonists" && l.text.includes("The Drowned Prophet blights The Thames Foreshore")) && blight.some((l) => l.heading === "Site Changes" && l.text.includes("The Drowned Prophet blights The Thames Foreshore")), `antagonist blight names the foreshore twice (${(blight ?? []).map((l) => `${l.heading}: ${l.text}`).join(" || ")})`);

  let held = null;
  for (let s = 1; s < 40 && !held; s++) {
    const g = prophetNight(s, true, false);
    const text = eng.nightTelegram(g).map((l) => `${l.heading}: ${l.text}`).join(" || ");
    if (/strikes at The Thames Foreshore/.test(text) && /ward/i.test(text) && !/blights/.test(text)) held = text;
  }
  ok(!!held, `a ward that is still up is not called a blight (${held})`);

  let split = null;
  for (let s = 1; s < 40 && !split; s++) {
    const g = prophetNight(s, true, true);
    const lines = eng.nightTelegram(g);
    const omen = lines.some((l) => l.heading === "Omens" && /warded/i.test(l.text) && /stopped/i.test(l.text));
    const foe = lines.some((l) => l.heading === "Antagonists" && l.text.includes("The Drowned Prophet blights The Thames Foreshore"));
    const site = lines.some((l) => l.heading === "Site Changes" && l.text.includes("The Drowned Prophet blights The Thames Foreshore"));
    if (omen && foe && site) split = lines;
  }
  ok(!!split, `the omen ward and the later blight stay separate (${(split ?? []).map((l) => `${l.heading}: ${l.text}`).join(" || ")})`);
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
console.log("v1.310 rebalance, random scenario, and telegram checks passed");
