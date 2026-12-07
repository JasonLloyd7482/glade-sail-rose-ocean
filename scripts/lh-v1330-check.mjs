import { existsSync, readFileSync } from "node:fs";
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

const read = (p) => readFileSync(p, "utf8");
const app = read("src/components/lh/GameApp.tsx");
const root = read("src/routes/__root.tsx");
const play = read("src/components/lh/Play.tsx");
const book = read("src/components/lh/Instructions.tsx");
const debug = read("src/components/lh/SeatDebug.tsx");
const engine = read("src/game/engine.ts");
const peopleSrc = read("src/game/people.ts");

const LOCK = "No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher.";
const plates = {
  st4: "A foggy, empty street at night with the same gas lamp repeating farther down.",
  wc4: "An open doss-house door onto a dark room of empty cots and one candle.",
  mb2: "Guests in a dim ballroom, their fans all turned toward the empty floor.",
  dl2: "A long pipe on a low table, its smoke curling in loops, in a dim back room.",
  sb2: "A long, bare asylum ward of empty cots, with faint scratch marks on the far wall.",
  lamplighter: "A lamplighter, seen from behind, walks up a street putting out the lamps; those behind him are dark, those ahead still lit.",
};

for (const [id, alt] of Object.entries(plates)) {
  ok(existsSync(`public/plates/${id}.jpg`), `plate file ${id}.jpg`);
  ok(play.includes(alt), `alt for ${id}`);
}

ok(app.includes('const VER = "1.330"'), "app version 1.330");
ok(root.includes('const APP_NAME = "London Horror v1.330"'), "tab title 1.330");
ok(root.includes('g.displayVersion==="1.330"'), "boot accepts 1.330");
ok(root.includes('g.displayVersion==="1."+"329"'), "boot accepts 1.329");
ok(root.includes('g.displayVersion==="1."+"328"'), "boot accepts 1.328");
ok(app.includes('v === "1." + "329"') && app.includes('v === "1." + "328"'), "loader accepts 1.329 and 1.328");
ok((app.match(/London Horror v\{VER\}/g) ?? []).length === 2, "title and footer once each");
ok(book.includes("Edition v{version}"), "booklet edition stamp");
ok(book.includes(LOCK) && !book.includes("7+ Primary"), "booklet lock line");
ok(!app.includes('p.id === "surgeon" && k === "PER"'), "surgeon PER lock gone from the card");
ok(!peopleSrc.includes('keys.add("stat:PER")'), "surgeon PER lock gone from the rules");
ok(app.includes("Show beginners only") && app.includes("Show every board"), "toggle names both states");
ok(!app.includes("Beginners only"), "old toggle label gone");
ok(app.includes("The card offers {p.sample}. You may keep it, or write your own."), "offer sentence");
ok(app.includes("Missing a Boon? " + LOCK), "boon list lead-in");
ok(app.includes(`title="${LOCK}"`) && app.includes(`aria-label="${LOCK}"`), "glyph tooltip is the bare line");
ok(play.includes("EncounterPlate") && play.includes('m.ctx.type === "antagonist"'), "plates on encounters and antagonists");
ok(play.includes('data-plate={alt ? id : "plain"}'), "missing file keeps the slot");
ok(!play.includes("lh-plate") || !read("src/styles.css").includes(".lh-plate img") || !read("src/styles.css").match(/\.lh-plate img[\s\S]{0,180}filter/), "plate is not terror-tinted");
ok(debug.includes("if (!seat) return null"), "debug stays behind the seat gate");
ok(debug.includes('aria-label="Give item"') && debug.includes('aria-label="Set shillings"') && debug.includes('aria-label="Draw encounter"'), "seat debug controls");
ok(debug.includes("Pack full."), "pack full line");
ok(!engine.includes("Haunted by Her Voice") && !peopleSrc.includes("Haunted by Her Voice") && !app.includes("Haunted by Her Voice"), "old voice name is gone");
ok(peopleSrc.includes('id: "hs-voice"') && peopleSrc.includes('name: "The Patient\'s Voice"'), "voice id kept, name changed");
ok(engine.includes("The Patient's Voice −1 S"), "night telegram");
ok(engine.includes("−${lost} Sanity (The First Kindness): the first healing of the day"), "first kindness line");
ok(engine.includes("version: 1") && engine.includes('displayVersion: "1.330"'), "schema stays 1, stamp is 1.330");

const cap = people.PROF_BY_ID.captain;
ok(cap.stats.STR === 5 && cap.stats.PER === 7 && cap.stats.WIL === 7, "captain primaries");
ok(cap.skills.investigation === 1 && cap.skills.ancient === 1, "captain skills");
ok(cap.sample === "Captain Josiah Keel" && cap.star === true, "captain default name and beginner");
ok(people.PROF_BY_ID.surgeon.star && people.PROF_BY_ID.strongman.star && people.PROF_BY_ID.darling.star, "beginner flags");
ok(!people.PROF_BY_ID.smuggler.star && !people.PROF_BY_ID.apothecary.star, "smuggler and apothecary are not beginners");
for (const id of ["surgeon", "captain", "darling", "smuggler", "apothecary"]) ok(people.callingStars(id) === 2, `${id} is two stars`);
ok(people.callingStars("strongman") === 1, "strongman is one star");

const surg = people.PROF_BY_ID.surgeon;
ok(surg.stats.INT === 7 && surg.stats.PER === 6 && surg.skills.medicine === 3 && surg.skills.forensics === 2, "surgeon locks only INT and Medicine");
ok(people.traitHint("surgeon", ["hs-quick"], "hs-nerves") === "You can't take this: A Band II Boon needs a Band II Bane.", "band refusal");
ok(people.traitHint("surgeon", ["hs-saw"], "hs-lesson") === "You can't take this: A second Boon is allowed only with a second Bane.", "second boon refusal");
ok(people.traitHint("surgeon", [], "hs-saw") === "", "a legal boon is not refused");

const voice = people.TRAITS.find((t) => t.id === "hs-voice");
ok(voice?.name === "The Patient's Voice" && voice.text === "Someone you could not save still speaks on the nights Terror rises.", "patient voice flavour");

const fresh = eng.fresh(7);
ok(fresh.version === 1 && fresh.displayVersion === "1.330", "a new game stamps 1.330 without a schema bump");

const rev = (await server.ssrLoadModule("/src/game/world.ts")).ITEMS.find((i) => i.id === "revolver");
ok(rev?.uses === 6, "revolver has 6 uses");

await server.close();
if (fails) {
  console.error(`${fails} failed`);
  process.exit(1);
}
console.log("v1.330 check passed");
