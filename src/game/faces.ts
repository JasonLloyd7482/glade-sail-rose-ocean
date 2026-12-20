import { shuffle } from "@/game/rng";
import type { FaceId, FaceStance, FacesState, Game, Player } from "@/game/types";

export const FACE_IDS: FaceId[] = ["crouch", "finch", "holt", "brass"];

export interface FaceDef {
  id: FaceId;
  name: string;
  short: string;
  site: string;
  area: string;
  role: string;
  monogram: string;
  vignette: string;
  favour: string;
}

export const FACES: FaceDef[] = [
  {
    id: "crouch",
    name: "Barnaby Crouch, the Cabman",
    short: "Barnaby Crouch",
    site: "L-SB1",
    area: "southwark",
    role: "Hansom driver · Southwark rank",
    monogram: "BC",
    vignette: "A woollen muffler up to his nose, horse-steam rising behind him, and ears sharp for every wheel that rolls off the bridge.",
    favour: "Hire Barnaby's shortcut",
  },
  {
    id: "finch",
    name: "Nellie Finch, the Flower Seller",
    short: "Nellie Finch",
    site: "L-MB1",
    area: "mayfair",
    role: "Violets & ribbon · Belgravia steps",
    monogram: "NF",
    vignette: "A wicker tray of bruised violets and rosemary, and a memory for every carriage crest that pauses in the square.",
    favour: "Take a posy & square gossip",
  },
  {
    id: "holt",
    name: "Reverend Silas Holt, the Curate",
    short: "Reverend Silas Holt",
    site: "L-WC3",
    area: "whitechapel",
    role: "Parish curate · Spitalfields vestry",
    monogram: "SH",
    vignette: "Ink on his cuffs from the burial register, a brass pocket-lantern on the lectern, and a steady voice when the bells are wrong.",
    favour: "Consult the vestry & chalk",
  },
  {
    id: "brass",
    name: "Gideon Brass, the Pawnbroker",
    short: "Gideon Brass",
    site: "L-DL1",
    area: "docks",
    role: "Three brass balls · Limehouse quay",
    monogram: "GB",
    vignette: "Spectacles perched low, a green-baize tray of tarnished compasses, and a ledger that asks no Christian names.",
    favour: "Discreet barter at the counter",
  },
];

export const FACE_BY_ID: Record<FaceId, FaceDef> = {
  crouch: FACES[0]!,
  finch: FACES[1]!,
  holt: FACES[2]!,
  brass: FACES[3]!,
};

export function faceAtSite(siteId: string): FaceDef | null {
  return FACES.find((f) => f.site === siteId) ?? null;
}

export function faceBadgeStatus(rec?: { uncovered?: boolean; resolved?: boolean; stance?: FaceStance; visits?: number } | null): { label: string; tone: "muted" | "warm" | "copper" } {
  if (!rec || (!rec.uncovered && !rec.resolved && !(rec.visits ?? 0))) return { label: "Unread", tone: "muted" };
  if (rec.uncovered || rec.resolved) {
    const stance = rec.stance ?? "steadfast";
    const label = stance === "steadfast" ? "Steadfast" : stance === "desperate" ? "Desperate" : "Compromised";
    return { label, tone: "copper" };
  }
  return { label: "Sounded out", tone: "warm" };
}

export function initFaces(seed: number): FacesState {
  const stances: FaceStance[] = ["steadfast", "steadfast", "desperate", "compromised"];
  const rolled = shuffle(seed || 1, stances);
  const byId = {} as Record<FaceId, FacesState["byId"][FaceId]>;
  FACE_IDS.forEach((id, i) => {
    byId[id] = {
      id,
      stance: rolled.arr[i]!,
      uncovered: false,
      resolved: false,
      lastUsedDay: 0,
      visits: 0,
    };
  });
  return { byId };
}

function callingOf(p: Player) {
  return p.professionId;
}

export function faceGreeting(faceId: FaceId, player: Player, game: Game): string {
  const calling = callingOf(player);
  if (faceId === "crouch") {
    if (calling === "urchin" || calling === "inspector" || calling === "agent" || (player.skills.streetwise ?? 0) >= 3) {
      return "Another late fare, Guv'nor? The bridge-lamps are guttering early tonight, and the cabbies are keeping both eyes on the arches.";
    }
    if (player.vp >= 6) return "Half the Southwark rank knows your coat by now. Hop up before the fog thickens.";
    return "Evening. Where to—and is it the sort of street where I leave the horse facing out?";
  }
  if (faceId === "finch") {
    if (calling === "darling" || calling === "aristocrat" || calling === "novelist" || calling === "siren") {
      return "A fresh sprig for the lapel? The drawing-rooms are whispering behind their fans tonight, and not about the opera.";
    }
    if (player.sanity <= 3) return "You've the look of someone who hasn't slept since Tuesday. Take the rosemary—crush it between your thumbs.";
    return "Violets, penny a bunch—and a whisper from the servants' stairs if you've a minute to spare.";
  }
  if (faceId === "holt") {
    if (calling === "medium" || calling === "antiquarian" || calling === "keeper" || calling === "apothecary" || calling === "surgeon") {
      return "The parish register has three names entered in a hand I do not recognize. Sit a moment by the stove.";
    }
    if (game.terror >= 8) return "Keep your collar up. The churchyard fog smells of river-silt tonight, and the lamp-wicks won't hold.";
    return "Peace to you, friend. The vestry kettle is warm if the street has been unkind.";
  }
  if (calling === "smuggler" || calling === "captain" || calling === "officer" || calling === "barrister" || calling === "strongman") {
    return "Off the packet, or chasing someone who was? Either way, coin speaks softer than constables on this quay.";
  }
  if (player.shillings <= 1) return "Pockets light? Bring me a spare chart or a witness's note and we'll square it without a receipt.";
  return "Step inside out of the drizzle. Everything under the three brass balls has a fair price—and a fairer silence.";
}

export function faceTell(faceId: FaceId, stance: FaceStance): string {
  if (faceId === "crouch") {
    if (stance === "steadfast") return "He checks his mare's trace-buckles with slow, unhurried fingers and tips his whip toward the toll-gate.";
    if (stance === "desperate") return "Two fresh bailiff's marks are chalked inside his cab-door; he keeps glancing toward the pawnbroker's lane.";
    return "His mare refuses the water-trough and flattens her ears whenever Barnaby hums that tuneless three-note bar.";
  }
  if (faceId === "finch") {
    if (stance === "steadfast") return "Her apron pockets clink with honest coppers; she hands a stray match-girl a crust without breaking her sentence.";
    if (stance === "desperate") return "She hides a folded solicitor's letter beneath the wet moss in her basket whenever a black brougham rolls past.";
    return "The violets on the left side of her tray have turned colourless as bone, yet she insists they smell of summer.";
  }
  if (faceId === "holt") {
    if (stance === "steadfast") return "The vestry door stands unbolted for any parishioner, and his chalk-box is neat beside the hymnal.";
    if (stance === "desperate") return "His cuff trembles as he blots the ledger; two pages at the back have been torn out cleanly at the stitching.";
    return "The ink in his burial register will not dry—it glistens wet-black like Thames mud even beside the stove.";
  }
  if (stance === "steadfast") return "He weighs every sovereign on a true brass balance and locks the shutter with an ordinary iron bar.";
  if (stance === "desperate") return "His knuckles are white around the counter-key; a crimson wax seal from a dockside creditor sits unopened beside his scales.";
  return "A cold, salt-crusted iron ring sits on his thumb; when he touches the brass scales, the needle drifts north instead of level.";
}

export function faceChronicleRumour(game: Game): string | null {
  if (game.day < 2) return null;
  const faces = game.faces;
  if (!faces) return null;
  for (const id of FACE_IDS) {
    const rec = faces.byId[id];
    if (!rec || rec.uncovered || rec.closed) continue;
    if (rec.stance === "steadfast") continue;
    if (id === "crouch" && rec.stance === "desperate") return "Word on the Borough cab-rank says Barnaby Crouch owes three weeks' stable-rent to a collector who never signs his receipts.";
    if (id === "crouch" && rec.stance === "compromised") return "Bridge watchmen report a Southwark hansom driver turning away silver fares to wait empty outside a shuttered warehouse.";
    if (id === "finch" && rec.stance === "desperate") return "Servants in Belgrave Square murmur that Nellie Finch has been asking footmen for a short loan before Friday's rent.";
    if (id === "finch" && rec.stance === "compromised") return "A Belgravia flower-girl was seen pressing pale, frost-bitten stems into the gloves of guests who later forgot their own names.";
    if (id === "holt" && rec.stance === "desperate") return "Vestry clerks in Spitalfields whisper that Reverend Holt has been paying hush-money out of the poor-box to cover a missing register.";
    if (id === "holt" && rec.stance === "compromised") return "Night-watchmen near Christ Church heard the curate reading the burial service over an empty churchyard at three in the morning.";
    if (id === "brass" && rec.stance === "desperate") return "Dockside porters say Gideon Brass pawned his own pocket-watch to stall a syndicate agent until Friday.";
    if (id === "brass" && rec.stance === "compromised") return "Lightermen at West India Docks saw Brass accepting sealed lead canisters off an unflagged barge after midnight.";
  }
  return null;
}
