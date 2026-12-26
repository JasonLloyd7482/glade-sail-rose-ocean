import { useEffect, useRef, useState } from "react";
import { AREA_NAME, debugAddDeeds, debugAddUnknownCard, debugBond, debugCompanion, debugCycleBlocTension, debugCycleVeiled, debugDrawEncounter, debugEmptyDeck, debugEndVoyage, debugEvidence, debugFillLog, debugGiveItem, debugHoursZero, debugJump, debugJumpFace, debugLockdownWhitechapel, debugMove, debugNextRoll, debugNightFace, debugOpenUnknownCard, debugPinTrait, debugPreviewEnding, debugRearm, debugResetBonus, debugResetCallingArt, debugResetFaceCooldown, debugRestoreWhitechapel, debugScore, debugSeason, debugSetSeason, debugSetTerror, debugSite, debugSpawnHorror, debugStampLivingScars, debugStanding, debugTriggerInheritance, debugTriggerNight, debugTriggerOverseasOmen, debugTriggerUnsettlingEvent, debugTriggerVeiled, debugVitals, debugWardOmenSite, debugWeather, nextRollArmed, nightFaceArmed } from "@/game/engine";
import { UNSETTLING_EVENTS } from "@/game/events";
import { FACE_IDS } from "@/game/faces";
import { ENCOUNTERS, IMP_BY_ID } from "@/game/cards";
import { COMPANIONS, TRAITS, isCabinet } from "@/game/people";
import { ANTAGONISTS, ITEMS, MANIFESTS, RELICS, SITES } from "@/game/world";
import type { Game } from "@/game/types";

const PHASES = ["dawn", "day", "night"] as const;
const GIVE_ITEMS = [
  ...ITEMS.filter((item, i, all) => all.findIndex((other) => other.id === item.id) === i),
  ...RELICS.map((r) => ({ id: r.id, name: r.name })),
];
const SITE_STATES = ["Calm", "Tense", "Blighted", "Infested", "Corrupted"] as const;
const WEATHERS = [
  ["fog", "Thick Fog"],
  ["rain", "Driving Rain"],
  ["clear", "Clear & Cold"],
  ["storm", "Lightning Storm"],
  ["smog", "Yellow Smog"],
  ["drizzle", "Light Drizzle"],
] as const;

let pageSeat: string | null = null;
let loadedClock = "";

function pageLoadedAt() {
  if (loadedClock) return loadedClock;
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  loadedClock = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  return loadedClock;
}

/** The ?seat= value from the first read. Later URL changes do not move saves. */
export function pageSeatId() {
  if (pageSeat !== null) return pageSeat;
  if (typeof window === "undefined") return "";
  try {
    const q = new URLSearchParams(window.location.search).get("seat") || "";
    pageSeat = /^[a-z0-9]{1,16}$/i.test(q) ? q.toLowerCase() : "";
  } catch {
    pageSeat = "";
  }
  return pageSeat;
}

const SEATS_KEY = "londonhorror.seats.v1";
const SEAT_CAP = 12;
type SeatHold = { id: string; lastUsedAt: number };

function validSeatName(id: string) {
  return /^[a-z0-9]{1,16}$/.test(id);
}
function retiredSeat(id: string) {
  return /^nix\d*$/.test(id) || /^rose\d+$/.test(id);
}
function dropSeatKeys(id: string) {
  localStorage.removeItem(`londonhorror.seat.v1.${id}`);
  localStorage.removeItem(`londonhorror.draft.v1.${id}`);
  localStorage.removeItem(`londonhorror.draft-notice.v1.${id}`);
  localStorage.removeItem(`londonhorror.live.v1.${id}`);
  localStorage.removeItem(`londonhorror.seat.v1.${id}.bak`);
  localStorage.removeItem(`londonhorror.seat.v1.${id}.bad`);
}
function parseSeatRoster(raw: string | null): SeatHold[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const list: SeatHold[] = [];
  for (const entry of parsed) {
    let id = "";
    let lastUsedAt = 0;
    if (typeof entry === "string") id = entry.toLowerCase();
    else if (entry && typeof entry === "object") {
      const hold = entry as { id?: unknown; lastUsedAt?: unknown };
      if (typeof hold.id === "string") id = hold.id.toLowerCase();
      if (typeof hold.lastUsedAt === "number" && Number.isFinite(hold.lastUsedAt)) lastUsedAt = hold.lastUsedAt;
    }
    if (!validSeatName(id) || seen.has(id)) continue;
    seen.add(id);
    list.push({ id, lastUsedAt });
  }
  return list;
}
function writeSeatRoster(list: SeatHold[]) {
  localStorage.setItem(SEATS_KEY, JSON.stringify(list));
}
export function healSeatRoster() {
  try {
    const raw = localStorage.getItem(SEATS_KEY);
    const parsed = parseSeatRoster(raw);
    const open = pageSeatId();
    const kept: SeatHold[] = [];
    let changed = raw !== null && raw !== JSON.stringify(parsed);
    for (const seat of parsed) {
      if (retiredSeat(seat.id) && seat.id !== open) {
        dropSeatKeys(seat.id);
        changed = true;
      } else kept.push(seat);
    }
    if (changed || (raw !== null && raw !== JSON.stringify(kept))) writeSeatRoster(kept);
    return kept;
  } catch {
    return [];
  }
}
export function claimSeat(id: string) {
  try {
    const seat = id.toLowerCase();
    if (!validSeatName(seat)) return false;
    const list = healSeatRoster();
    const now = Date.now();
    const known = list.findIndex((entry) => entry.id === seat);
    if (known >= 0) {
      list[known] = { id: seat, lastUsedAt: now };
      writeSeatRoster(list);
      return true;
    }
    if (list.length >= SEAT_CAP) {
      const open = pageSeatId();
      const others = list.filter((entry) => entry.id !== open);
      const plain = others.filter((entry) => !entry.id.startsWith("rose"));
      const pool = plain.length ? plain : others;
      let evict = pool[0];
      for (const entry of pool) {
        if (entry.lastUsedAt < evict.lastUsedAt) evict = entry;
      }
      if (evict) {
        dropSeatKeys(evict.id);
        const at = list.findIndex((entry) => entry.id === evict.id);
        if (at >= 0) list.splice(at, 1);
      }
    }
    list.push({ id: seat, lastUsedAt: now });
    writeSeatRoster(list);
    return true;
  } catch {
    return false;
  }
}
export function freeStaleSeats() {
  const open = pageSeatId();
  if (!open) return;
  try {
    const list = healSeatRoster();
    for (const seat of list) {
      if (seat.id !== open) dropSeatKeys(seat.id);
    }
    const keep = list.find((seat) => seat.id === open) ?? { id: open, lastUsedAt: Date.now() };
    writeSeatRoster([keep]);
  } catch {
    /* the roster stays as this browser last wrote it */
  }
}

function debugOpenKey() {
  const id = pageSeatId();
  return id ? `londonhorror.debug.v1.${id}` : "";
}

export function SeatDebug({ live, game, go, onSaveTest }: { live: boolean; game: Game | null; go: (fn: (g: Game) => Game) => void; onSaveTest?: (which: string) => void }) {
  const [seat, setSeat] = useState(false);
  const [open, setOpen] = useState(false);
  const [debugReady, setDebugReady] = useState(false);
  const [day, setDay] = useState("1");
  const [phase, setPhase] = useState<(typeof PHASES)[number]>("day");
  const [health, setHealth] = useState("7");
  const [sanity, setSanity] = useState("7");
  const [shillings, setShillings] = useState("0");
  const [hours, setHours] = useState("0");
  const [terror, setTerror] = useState("0");
  const [score, setScore] = useState("0");
  const [standing, setStanding] = useState("0");
  const [infamy, setInfamy] = useState("0");
  const [testimony, setTestimony] = useState("0");
  const [forensic, setForensic] = useState("0");
  const [arcane, setArcane] = useState("0");
  const [chart, setChart] = useState("0");
  const [armed, setArmed] = useState<string | null>(null);
  const [companion, setCompanion] = useState("");
  const [bond, setBond] = useState("0");
  const [purse, setPurse] = useState("");
  const [packNote, setPackNote] = useState("");
  const [gift, setGift] = useState("");
  const giftLock = useRef(false);
  const [nightFace, setNightFace] = useState("1");
  const [nightArmed, setNightArmed] = useState<number | null>(null);
  const [site, setSite] = useState("L-WC1");
  const [unsettlingId, setUnsettlingId] = useState(UNSETTLING_EVENTS[0]?.id ?? "e1_lamplighters_ledger");
  const [state, setState] = useState<(typeof SITE_STATES)[number]>("Calm");
  const pins = [
    ...TRAITS.filter((t) => isCabinet(t.calling)),
    ...TRAITS.filter((t) => t.id === "dl-delicate"),
  ];
  const [trait, setTrait] = useState(pins[0]?.id ?? "");

  useEffect(() => {
    const id = pageSeatId();
    setSeat(id !== "");
    if (id && live) {
      try {
        setOpen(sessionStorage.getItem(debugOpenKey()) === "1");
      } catch {
        setOpen(false);
      }
    } else setOpen(false);
    setDebugReady(true);
  }, [live]);

  useEffect(() => {
    if (!debugReady || !live) return;
    const key = debugOpenKey();
    if (!key) return;
    try {
      if (open) sessionStorage.setItem(key, "1");
      else sessionStorage.removeItem(key);
    } catch {
      /* the panel still opens for this view of the page */
    }
  }, [open, debugReady, live]);

  useEffect(() => {
    if (!game) return;
    const p = game.players[game.active];
    if (!p) return;
    setHealth(String(p.health));
    setSanity(String(p.sanity));
    setShillings(String(p.shillings));
    setPurse(String(p.shillings));
    setHours(String(p.hours));
    setTerror(String(game.terror));
    setScore(String(p.vp));
    const area = SITES.find((s) => s.id === p.site)?.area ?? "";
    setStanding(String(game.standing[area]?.[p.id] ?? 0));
    setInfamy(String(game.infamy[area]?.[p.id] ?? 0));
    setCompanion(p.companion?.id ?? "");
    setBond(String(p.companion?.bond ?? 0));
    setNightArmed(nightFaceArmed());
    setTestimony(String(p.evidence.T));
    setForensic(String(p.evidence.F));
    setArcane(String(p.evidence.A));
    setChart(String(p.evidence.C));
    setArmed(nextRollArmed());
  }, [game]);

  if (!seat) return null;
  const sites = (game ? SITES.filter((s) => game.sites[s.id]) : SITES.filter((s) => !s.hidden)).slice(0, 80);
  const field = "min-h-11 w-full border border-line bg-ink px-2 text-parchment";
  const heart = game ? IMP_BY_ID[game.heartId] : undefined;
  const abroad = game ? IMP_BY_ID[game.globalId] : undefined;

  return (
    <div className="lh-seat-debug flex w-[min(20rem,calc(100vw-1.5rem))] flex-col items-end gap-2">
      <p data-page-loaded="" className="text-sm text-parchment-dim">Page loaded at {pageLoadedAt()}</p>
      <button type="button" className="min-h-11 border border-copper bg-ink px-3 font-display text-sm text-parchment" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : "Debug"}
      </button>
      {open ? (
        <div className="plate max-h-[70vh] w-full space-y-3 overflow-y-auto p-3 text-left text-parchment">
          {!live || !game ? <p className="text-sm text-parchment-dim">Begin an investigation. These controls change the board in front of you.</p> : null}
          {game ? (
            <p data-scenario="" className="text-sm text-parchment">
              {heart?.name ?? game.heartId}. {abroad?.name ?? game.globalId}.
            </p>
          ) : null}
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Jump</p>
            <label className="block text-sm">
              Day
              <input className={field} inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value)} />
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PHASES.map((p) => (
                <button key={p} type="button" className={`min-h-11 font-display text-sm capitalize ${phase === p ? "bg-copper text-ink" : "border border-line text-parchment"}`} onClick={() => setPhase(p)}>
                  {p}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugJump(g, Number(day), phase))}
            >
              Jump to day
            </button>
            <button type="button" data-end-voyage="" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugEndVoyage)}>
              End voyage now
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Stats</p>
            {(
              [
                ["Health", health, setHealth],
                ["Sanity", sanity, setSanity],
                ["Shillings", shillings, setShillings],
                ["Hours left", hours, setHours],
                ["Terror", terror, setTerror],
              ] as const
            ).map(([label, value, set]) => (
              <label key={label} className="block text-sm">
                {label}
                <input className={field} inputMode="numeric" value={value} onChange={(e) => set(e.target.value)} />
              </label>
            ))}
            <button
              type="button"
              className="min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40"
              disabled={!live}
              onClick={() =>
                go((g) =>
                  debugVitals(g, {
                    health: Number(health),
                    sanity: Number(sanity),
                    shillings: Number(shillings),
                    hours: Number(hours),
                    terror: Number(terror),
                  }),
                )
              }
            >
              Set stats
            </button>
            <p className="font-display text-xs tracking-[0.16em] text-copper">Set Terror</p>
            <div className="grid grid-cols-4 gap-2">
              {[0, 4, 8, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  data-set-terror={n}
                  className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40"
                  disabled={!live}
                  onClick={() => {
                    setTerror(String(n));
                    go((g) => debugVitals(g, { terror: n }));
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugHoursZero)}>
              Hours to 0
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugTriggerNight)}>
              Trigger Night
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Deeds</p>
            <label className="block text-sm">
              Score
              <input className={field} inputMode="numeric" aria-label="Deeds" value={score} onChange={(e) => setScore(e.target.value)} />
            </label>
            <button
              type="button"
              data-set-score=""
              className="min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugScore(g, Number(score)))}
            >
              Set score
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Set Standing/Infamy</p>
            <p className="text-sm text-parchment-dim">
              {AREA_NAME[SITES.find((s) => s.id === game?.players[game.active]?.site)?.area ?? ""] ?? "This district"} only. Other districts stay as they are.
            </p>
            <label className="block text-sm">
              Standing
              <input className={field} inputMode="numeric" aria-label="Standing" value={standing} onChange={(e) => setStanding(e.target.value)} />
            </label>
            <label className="block text-sm">
              Infamy
              <input className={field} inputMode="numeric" aria-label="Infamy" value={infamy} onChange={(e) => setInfamy(e.target.value)} />
            </label>
            <button
              type="button"
              data-set-standing=""
              className="min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugStanding(g, Number(standing), Number(infamy)))}
            >
              Set Standing/Infamy
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Evidence</p>
            {(
              [
                ["Testimony", testimony, setTestimony],
                ["Forensic", forensic, setForensic],
                ["Arcane", arcane, setArcane],
                ["Chart", chart, setChart],
              ] as const
            ).map(([label, value, set]) => (
              <label key={label} className="block text-sm">
                {label}
                <input className={field} inputMode="numeric" aria-label={label} value={value} onChange={(e) => set(e.target.value)} />
              </label>
            ))}
            <button
              type="button"
              data-set-evidence=""
              className="min-h-11 w-full bg-copper font-display text-sm text-ink disabled:opacity-40"
              disabled={!live}
              onClick={() =>
                go((g) =>
                  debugEvidence(g, {
                    T: Number(testimony),
                    F: Number(forensic),
                    A: Number(arcane),
                    C: Number(chart),
                  }),
                )
              }
            >
              Set
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Next roll</p>
            <p className="text-sm text-parchment-dim" data-next-roll="">
              {armed ? `Armed: ${armed === "full" ? "Full" : armed === "complicated" ? "Complicated" : "Fail"}` : "Not armed"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["full", "Full"],
                  ["complicated", "Complicated"],
                  ["failure", "Fail"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-next-roll={id}
                  className={`min-h-11 font-display text-sm ${armed === id ? "bg-copper text-ink" : "border border-line text-parchment"}`}
                  disabled={!live}
                  onClick={() => {
                    debugNextRoll(id);
                    setArmed(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Companion</p>
            <select className={field} aria-label="Companion" value={companion} onChange={(e) => setCompanion(e.target.value)}>
              <option value="">None</option>
              {COMPANIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              data-set-companion=""
              className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugCompanion(g, companion || null))}
            >
              {companion ? "Hire companion" : "Remove companion"}
            </button>
            <label className="block text-sm">
              Bond
              <input className={field} inputMode="numeric" aria-label="Set Bond" value={bond} onChange={(e) => setBond(e.target.value)} />
            </label>
            <button
              type="button"
              data-set-bond=""
              className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugBond(g, Number(bond)))}
            >
              Set Bond
            </button>
            {game?.players[game.active]?.companion ? (
              <button
                type="button"
                data-remove-companion=""
                className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
                disabled={!live}
                onClick={() => go((g) => debugCompanion(g, null))}
              >
                Remove companion
              </button>
            ) : null}
            <label className="block text-sm">
              Raw face
              <input className={field} inputMode="numeric" aria-label="Next Night face" value={nightFace} onChange={(e) => setNightFace(e.target.value)} />
            </label>
            <p className="text-sm text-parchment-dim" data-night-face="">
              {nightArmed ? `Armed: ${nightArmed}` : "Not armed"}
            </p>
            <button
              type="button"
              data-next-night-face=""
              className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
              disabled={!live}
              onClick={() => setNightArmed(debugNightFace(Number(nightFace)))}
            >
              Next Night face
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Site</p>
            <select className={field} value={site} onChange={(e) => setSite(e.target.value)}>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              {SITE_STATES.map((s) => (
                <button key={s} type="button" className={`min-h-11 font-display text-sm ${state === s ? "bg-copper text-ink" : "border border-line text-parchment"}`} onClick={() => setState(s)}>
                  {s}
                </button>
              ))}
            </div>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSite(g, site, state))}>
              Set site
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugMove(g, site))}>
              Move to site
            </button>
            <button type="button" data-rearm-site="" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugRearm)}>
              Re-arm site
            </button>
            <label className="block text-sm">
              Draw encounter
              <select
                className={field}
                aria-label="Draw encounter"
                defaultValue=""
                disabled={!live}
                onChange={(e) => {
                  const id = e.target.value;
                  e.target.value = "";
                  if (id) go((g) => debugDrawEncounter(g, id));
                }}
              >
                <option value="">Draw encounter</option>
                {ENCOUNTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
                {ANTAGONISTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Give item
              <select
                className={field}
                aria-label="Give item"
                value={gift}
                disabled={!live}
                onPointerDown={() => {
                  giftLock.current = false;
                }}
                onKeyDown={() => {
                  giftLock.current = false;
                }}
                onChange={(e) => {
                  const id = e.target.value;
                  setGift("");
                  if (!id || !game || giftLock.current) return;
                  giftLock.current = true;
                  const who = game.players[game.active];
                  const held = who?.items.filter((i) => !i.legacy).length ?? 0;
                  const limit = who?.traits.includes("sm-mule") || who?.traits.includes("cp-mule") ? 5 : 4;
                  if (held >= limit) {
                    setPackNote("Pack full.");
                    return;
                  }
                  setPackNote("");
                  go((g) => debugGiveItem(g, id));
                }}
              >
                <option value="">Give item</option>
                {GIVE_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Spawn horror
              <select
                className={field}
                aria-label="Spawn horror"
                defaultValue=""
                disabled={!live}
                onChange={(e) => {
                  const id = e.target.value;
                  e.target.value = "";
                  if (id) go((g) => debugSpawnHorror(g, id));
                }}
              >
                <option value="">Spawn horror</option>
                {MANIFESTS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            {packNote ? <p className="text-sm text-parchment">{packNote}</p> : null}
            <label className="block text-sm">
              Set shillings
              <input className={field} inputMode="numeric" aria-label="Set shillings" value={purse} onChange={(e) => setPurse(e.target.value)} />
            </label>
            <button
              type="button"
              data-set-shillings=""
              className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
              disabled={!live}
              onClick={() => go((g) => debugVitals(g, { shillings: Number(purse) }))}
            >
              Apply
            </button>
            <button type="button" data-reset-bonus="" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugResetBonus)}>
              Reset daily bonus
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Set Weather</p>
            <select
              className={field}
              aria-label="Set Weather"
              value={game?.weather.id ?? "fog"}
              disabled={!live}
              onChange={(e) => go((g) => debugWeather(g, e.target.value))}
            >
              {WEATHERS.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <p className="font-display text-xs tracking-[0.16em] text-copper">Set Season</p>
            <select
              className={field}
              aria-label="Set Season"
              value={game?.season ?? ""}
              disabled={!live}
              onChange={(e) => go((g) => debugSeason(g, e.target.value))}
            >
              <option value="">None</option>
              <option value="cordon">The Fever Cordon</option>
              <option value="banks">A Run on the Banks</option>
              <option value="frost">The Great Frost</option>
              <option value="gas">The Gasworks Strike</option>
              <option value="cholera">The Cholera Fog</option>
              <option value="comet">The Comet of '56</option>
              <option value="freeze">The Thames Freeze</option>
              <option value="dissolution">The Parliament Dissolution</option>
              <option value="equinox">The Equinox Gale</option>
              <option value="ninebells">The Fog of Nine Bells</option>
            </select>
            <p className="font-display text-xs tracking-[0.16em] text-copper">v1.420 Helpers</p>
            <label className="block text-sm">
              Unsettling event
              <select className={field} aria-label="Unsettling event" value={unsettlingId} onChange={(e) => setUnsettlingId(e.target.value)}>
                {UNSETTLING_EVENTS.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </label>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, unsettlingId))}>
              Trigger Unsettling Event
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugAddDeeds(g, 10))}>
              +10 Deeds
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetTerror(g, 8))}>
              Terror = 8
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetTerror(g, 12))}>
              Terror = 12
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetTerror(g, 6))}>
              Terror = 6
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSeason(g, "gas"))}>
              Set Season: Gasworks
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetSeason(g, "freeze"))}>
              Set Season: Freeze
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetSeason(g, "dissolution"))}>
              Set Season: Dissolution
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSeason(g, "equinox"))}>
              Set Season: Equinox Gale
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSeason(g, "ninebells"))}>
              Set Season: Fog of Nine Bells
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugSetTerror(g, 10))}>
              Terror = 10
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c1_parlour_auction"))}>
              Trigger Closed-Door Auction
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c2_red_chalk_door"))}>
              Trigger Red Chalk Door
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c3_parish_roll_erased"))}>
              Trigger Erased Parish Roll
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c4_drowned_stair_bell"))}>
              Trigger Bell Under the Quay
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c5_black_envelope"))}>
              Trigger Black-Bordered Dispatch
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugTriggerUnsettlingEvent(g, "c6_colony_manifest"))}>
              Trigger Ninth-Hour Manifest
            </button>
            <button
              type="button"
              className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40"
              disabled={!live}
              onClick={() => {
                try {
                  const seat = pageSeatId();
                  localStorage.removeItem(seat ? `londonhorror.guidedDay1.hidden.${seat}` : "londonhorror.guidedDay1.hidden");
                } catch {
                  /* ignore */
                }
              }}
            >
              Reset Guided First Day
            </button>
            <p className="font-display text-xs tracking-[0.16em] text-copper">Preview Ending</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "triumph"))}>Triumph</button>
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "pyrrhic"))}>Pyrrhic</button>
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "breach"))}>Breach</button>
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "fallen"))}>Fallen</button>
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "fog"))}>Fog Remembers</button>
              <button type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugPreviewEnding(g, "unproven"))}>Unproven</button>
            </div>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugLockdownWhitechapel)}>
              Trigger District Lockdown (Whitechapel)
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugRestoreWhitechapel)}>
              Restore Whitechapel (District Held)
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugStampLivingScars)}>
              Stamp Living Scars (Banished + Riot)
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugWardOmenSite)}>
              Ward Omen Site
            </button>
            <button type="button" data-debug-inheritance="" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugTriggerInheritance)}>
              Trigger Inheritance Telegram
            </button>
            <button type="button" data-debug-bloc="" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugCycleBlocTension)}>
              Cycle Bloc Tension
            </button>
            <p className="font-display text-xs tracking-[0.16em] text-copper">Familiar Faces</p>
            <div className="grid grid-cols-2 gap-2">
              {FACE_IDS.map((id) => (
                <button key={id} type="button" className="min-h-11 border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go((g) => debugJumpFace(g, id))}>
                  {id === "crouch" ? "Crouch" : id === "finch" ? "Finch" : id === "holt" ? "Holt" : "Brass"}
                </button>
              ))}
            </div>
            <p className="text-xs text-parchment-dim">
              {game ? FACE_IDS.map((id) => `${id[0]!.toUpperCase()}${id.slice(1)}: ${game.faces?.byId[id]?.stance ?? "hidden"}`).join(" · ") : "No game"}
            </p>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugResetFaceCooldown)}>
              Reset Face cooldown
            </button>
            <p className="font-display text-xs tracking-[0.16em] text-copper">Veiled Truth</p>
            <p className="text-xs text-parchment-dim">
              Veiled Truth: {game?.veiledTruth?.id ?? "none"} ({game?.veiledTruth?.revealed ? "Revealed" : "Hidden"})
            </p>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugTriggerVeiled)}>
              Trigger Veiled Truth
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugCycleVeiled)}>
              Cycle Twist (1/2/3)
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugResetCallingArt)}>
              Reset Calling Art
            </button>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugTriggerOverseasOmen)}>
              Trigger Overseas Omen
            </button>
          </div>
          <div className="space-y-2" data-save-tests="">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Save tests</p>
            <button type="button" data-save-test="break" className="min-h-11 w-full border border-line font-display text-sm text-parchment" onClick={() => onSaveTest?.("break")}>
              Break Slot 1
            </button>
            <button type="button" data-save-test="unknown" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugAddUnknownCard)}>
              Add unknown card
            </button>
            <button type="button" data-save-test="open-unknown" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugOpenUnknownCard)}>
              Open unknown card
            </button>
            <button type="button" data-save-test="empty" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugEmptyDeck)}>
              Empty this deck
            </button>
            <button type="button" data-save-test="fail" className="min-h-11 w-full border border-line font-display text-sm text-parchment" onClick={() => onSaveTest?.("fail")}>
              Fail next save
            </button>
            <button type="button" data-save-test="log" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live} onClick={() => go(debugFillLog)}>
              Fill log (310 lines)
            </button>
            <button type="button" data-save-test="free-seats" className="min-h-11 w-full border border-line font-display text-sm text-parchment" onClick={() => freeStaleSeats()}>
              Free stale seats
            </button>
          </div>
          <div className="space-y-2">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Pin a trait</p>
            <select className={field} aria-label="Pin a trait" value={trait} onChange={(e) => setTrait(e.target.value)}>
              {pins.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button type="button" className="min-h-11 w-full border border-line font-display text-sm text-parchment disabled:opacity-40" disabled={!live || !trait} onClick={() => go((g) => debugPinTrait(g, trait))}>
              Pin trait
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
