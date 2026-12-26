import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  beginCreation,
  confirmInvestigator,
  debugAddUnknownCard,
  debugEmptyDeck,
  debugFillLog,
  debugOpenUnknownCard,
  draftAddSkill,
  draftBuiltSkill,
  draftBack,
  draftClearTrain,
  draftName,
  draftPortrait,
  draftProf,
  draftStep,
  heirOffers,
  inheritLine,
  draftTrait,
  fresh,
  patch,
  professionXp,
  renameDefaults,
  repairEmptyNight,
  repairLoaded,
  repairSuccessorDraft,
  repairCreationDraft,
  retiredApothecaryDraft,
  retiredSmugglerDraft,
  shownName,
  APOTHECARY_DRAFT_RETIRED,
  SMUGGLER_DRAFT_RETIRED,
  rollScenarios,
  withDamagedSaveNote,
  seasonStamp,
  seasonCard,
  previewSeason,
  chronLines,
  normalizeDraftStep,
  ENDING_TAGLINES,
} from "@/game/engine";
import { IMPERATIVES, IMP_BY_ID } from "@/game/cards";
import { AREA_NAME, SEASON_PLATE_ID, SKILL_NAME, STAT_NAME, WAVE_A_PLATE_ALT } from "@/game/labels";
import { BACKSTORIES, PROFESSIONS, PROF_BY_ID, TRAITS, PORTRAIT_VARIANTS, CALLING_CIRCLES, CLEANEST_STARTERS, bandWord, cabinetNote, cabinetReady, callingArtFor, callingStars, circleOf, focusLocked, isCabinet, normalizePortraitVariant, pastEffect, portraitAltFor, portraitFor, portraitThumbFor, trainOffer, traitDisableReason, type CallingCircle } from "@/game/people";
import { belongsInStore, decideSlotWrite, keepRawWhenIncomingNull, liveCopyCanRestore, recoverEmptySeatSlot, stampForStore } from "@/game/slotSeat";
import { PROLOGUE_PARAGRAPHS, ledgerOf } from "@/game/events";
import { unlockedDeedTiers } from "@/game/engine";
import { shuffle } from "@/game/rng";
import { SITE_BY_ID } from "@/game/world";
import type { Draft, Game, SkillId } from "@/game/types";
import { Play } from "@/components/lh/Play";
import { SeatDebug, claimSeat, healSeatRoster, pageSeatId } from "@/components/lh/SeatDebug";
import { Instructions } from "@/components/lh/Instructions";
import { SoundToggles } from "@/components/lh/SoundToggles";
import { bindAudioUnlock, getAudioPrefs, isAudioRunning, playSfx, setMusicContext, subscribeAudio, tryAutoplayAudio } from "@/game/sound";
import { WithEvidence, readLedger, shillings } from "@/components/lh/EvidenceNote";
import { Asset3D } from "@/components/lh/Asset3D";

const LEGACY = "londonhorror.save.v1";
const CLEARED = "londonhorror.legacy.cleared";
const SLOTS_KEY = "londonhorror.slots.v1";
const VER = "1.420";
const TRAITS_LINE = "Band I is a modest gift or trouble; Band II is stronger. Training is spending Experience to raise a Skill.";
const LAST_SCENARIO = "londonhorror.last.scenario";
const UNREADABLE = "This save can't be read. Start fresh.";
const SAVE_FAILED = "The game could not be saved just now. Play goes on.";
let slotGuard: (string | null)[] = [null, null, null];
let failSeat = "";

function armSaveFail() {
  const id = pageSeatId();
  if (!id) return;
  failSeat = id;
}
function consumeSaveFail(id: string) {
  if (!id || failSeat !== id) return false;
  failSeat = "";
  return true;
}
function guardNotes() {
  return slotGuard.slice();
}

type SlotRec = { game: Game; savedAt: number; seat?: string } | null;
type Warn = { kind: "overwrite" | "delete"; index: number } | null;

function emptySlots(): SlotRec[] {
  return [null, null, null];
}
function seatNow() {
  return pageSeatId();
}
function seatAttr() {
  const id = seatNow();
  if (typeof document !== "undefined" && id) document.documentElement.setAttribute("data-lh-seat", id);
  return id;
}
function seatKey(id: string) {
  return `londonhorror.seat.v1.${id}`;
}
function activeKey() {
  const id = seatAttr();
  return id ? seatKey(id) : SLOTS_KEY;
}
function keepsakeKey() {
  const seat = pageSeatId();
  return seat ? "londonhorror.keepsake.v1." + seat : "londonhorror.keepsake.v1";
}
type KeepsakeRec = { savedAt: number; version: string; tier?: string; title: string; tagline?: string; investigator: string; calling: string; deeds: number; day: number; act: number; highlights: string[] };
function readKeepsake(): KeepsakeRec | null {
  try {
    const raw = localStorage.getItem(keepsakeKey());
    if (!raw) return null;
    const rec = JSON.parse(raw) as KeepsakeRec;
    if (!rec || typeof rec !== "object" || !rec.title) return null;
    return rec;
  } catch {
    return null;
  }
}
function writeKeepsake(rec: KeepsakeRec) {
  try {
    localStorage.setItem(keepsakeKey(), JSON.stringify(rec));
  } catch {
    /* the title still renders if storage is blocked */
  }
}
function endingStingFor(plateId: string | undefined, tier?: string): "endingTriumph" | "endingPyrrhic" | "endingBreach" | "endingFallen" {
  if (plateId === "ending-fallen" || tier === "lamp-passes") return "endingFallen";
  if (plateId === "ending-breach" || tier === "london-goes-dark" || tier === "unproven-case") return "endingBreach";
  if (plateId === "ending-triumph" || tier === "lantern-held") return "endingTriumph";
  return "endingPyrrhic";
}
function belongsHere(stamp: string | undefined) {
  return belongsInStore(stamp, seatNow());
}
function solid(s: SlotRec): SlotRec {
  if (!s?.game) return null;
  if (s.game.screen !== "play" && s.game.screen !== "epilogue") return null;
  if (Object.keys(s.game.sites ?? {}).length === 0) return null;
  return s;
}
function missingDisplayVersion(v: unknown) {
  return v == null || v === "" || typeof v !== "string";
}
function displayVersionLoadable(v: unknown) {
  if (missingDisplayVersion(v)) return true;
  return loadableVersion(v as string);
}
function badCheck(s: unknown): "version" | "displayVersion" | "solid" {
  try {
    const rec = s as Exclude<SlotRec, null>;
    if (!rec?.game || typeof rec.game !== "object" || rec.game.version !== 1) return "version";
    if (!missingDisplayVersion(rec.game.displayVersion) && !loadableVersion(rec.game.displayVersion)) return "displayVersion";
    if (!solid(rec)) return "solid";
    return "solid";
  } catch {
    return "version";
  }
}
function judgeSlot(s: unknown): "empty" | "bad" | "keep" {
  if (s == null) return "empty";
  if (typeof s !== "object") return "bad";
  const rec = s as Exclude<SlotRec, null>;
  if (!rec?.game || typeof rec.game !== "object") return "bad";
  if (!belongsHere(rec.seat)) return "empty";
  try {
    if (rec.game.version !== 1) return "bad";
    if (!missingDisplayVersion(rec.game.displayVersion) && !loadableVersion(rec.game.displayVersion)) return "bad";
    if (!solid(rec)) return "bad";
    return "keep";
  } catch {
    return "bad";
  }
}
function guardKey() {
  return `${activeKey()}.guard`;
}
function readGuard(): (string | null)[] {
  try {
    const raw = localStorage.getItem(guardKey());
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (Array.isArray(parsed)) return [0, 1, 2].map((i) => (typeof parsed[i] === "string" ? parsed[i] : null));
  } catch {
    /* a broken note is the same as none */
  }
  return [null, null, null];
}
function writeGuard(notes: (string | null)[]) {
  try {
    if (notes.every((n) => !n)) localStorage.removeItem(guardKey());
    else localStorage.setItem(guardKey(), JSON.stringify(notes));
  } catch {
    /* the words still sit in memory for this visit */
  }
  slotGuard = notes.slice();
}
function backupKey() {
  return `${activeKey()}.bak`;
}
function badKey() {
  return `${activeKey()}.bad`;
}
function isQuotaError(err: unknown) {
  if (!err || typeof err !== "object") return false;
  const named = err as { name?: string; code?: number };
  return named.name === "QuotaExceededError" || named.code === 22;
}
function readRawSlots(): unknown[] {
  try {
    const raw = localStorage.getItem(activeKey());
    if (!raw) return [null, null, null];
    const parsed = JSON.parse(raw) as { slots?: unknown[]; game?: Game };
    const list = Array.isArray(parsed?.slots) ? parsed.slots : parsed?.game ? [parsed] : [];
    return [0, 1, 2].map((i) => (i < list.length ? list[i] : null));
  } catch {
    return [null, null, null];
  }
}
function readBackup(): unknown[] {
  try {
    const raw = localStorage.getItem(backupKey());
    const parsed = raw ? (JSON.parse(raw) as { slots?: unknown[] }) : null;
    const list = Array.isArray(parsed?.slots) ? parsed.slots : [];
    return [0, 1, 2].map((i) => (i < list.length ? list[i] : null));
  } catch {
    return [null, null, null];
  }
}
function writeBackupSlots(slots: unknown[]) {
  try {
    localStorage.setItem(backupKey(), JSON.stringify({ slots: [0, 1, 2].map((i) => slots[i] ?? null) }));
  } catch {
    /* a backup write must never block the main save */
  }
}
function rememberBackup(index: number, rec: unknown) {
  const bak = readBackup();
  bak[index] = rec;
  writeBackupSlots(bak);
}
function clearBackupSlot(index: number) {
  const bak = readBackup();
  bak[index] = null;
  try {
    if (bak.every((s) => s == null)) localStorage.removeItem(backupKey());
    else writeBackupSlots(bak);
  } catch {
    /* the slot is already empty */
  }
}
function recordBadSlot(index: number, rec: unknown, failed: "version" | "displayVersion" | "solid") {
  try {
    const raw = localStorage.getItem(badKey());
    const parsed = raw ? (JSON.parse(raw) as { slots?: unknown[] }) : null;
    const slots = Array.isArray(parsed?.slots) ? parsed.slots.slice(0, 3) : [null, null, null];
    while (slots.length < 3) slots.push(null);
    slots[index] = { rec, failed };
    localStorage.setItem(badKey(), JSON.stringify({ slots }));
  } catch {
    /* evidence must never block the main save */
  }
}
function recordBadRaw(raw: string) {
  try {
    localStorage.setItem(badKey(), JSON.stringify({ raw, failed: "parse" }));
  } catch {
    /* evidence must never block the main save */
  }
}
function keepableRec(s: unknown): SlotRec {
  const decided = decideSlotWrite(s as Exclude<SlotRec, null> | null | undefined, seatNow(), (r) => judgeSlot(r) === "keep");
  if (!decided) return null;
  const kept = solid(decided);
  return kept ? stampForStore({ ...kept, seat: decided.seat }, seatNow()) : null;
}
function liveRecForSlot(index: number): SlotRec {
  const live = readLive();
  if (!live || live.slotIndex !== index) return null;
  const rec = { game: live.game, savedAt: Date.now(), seat: seatNow() || undefined };
  return keepableRec(rec);
}
function liveRecForSeatRecovery(index: number): SlotRec {
  const live = readLive();
  if (!liveCopyCanRestore(live, index)) return null;
  return liveRecForSlot(index);
}
function foreignSeatRecord(raw: unknown) {
  if (!raw || typeof raw !== "object") return false;
  const stamp = (raw as { seat?: unknown }).seat;
  const mine = seatNow();
  return typeof stamp === "string" && stamp !== "" && stamp !== mine;
}
function persistSlots(slots: SlotRec[], forceEmpty: number[] = []) {
  const raw = readRawSlots();
  const kept: unknown[] = [null, null, null];
  slots.slice(0, 3).forEach((s, i) => {
    if (foreignSeatRecord(raw[i])) {
      kept[i] = raw[i];
      return;
    }
    if (forceEmpty.includes(i)) {
      kept[i] = null;
      return;
    }
    const keptSlot = keepableRec(s);
    if (keptSlot) {
      kept[i] = keptSlot;
      return;
    }
    if (raw[i] != null && judgeSlot(raw[i]) === "bad") {
      kept[i] = raw[i];
      return;
    }
    if (s == null) {
      kept[i] = keepRawWhenIncomingNull(raw[i], seatNow(), false, (rec) => judgeSlot(rec) === "keep");
      return;
    }
    kept[i] = null;
  });
  const payload = JSON.stringify({ slots: kept });
  try {
    localStorage.setItem(activeKey(), payload);
  } catch (err) {
    if (!isQuotaError(err)) throw err;
    try {
      localStorage.removeItem(backupKey());
    } catch {
      /* retry the main write even if the backup cannot be dropped */
    }
    localStorage.setItem(activeKey(), payload);
  }
  const bak = readBackup();
  let bakDirty = false;
  kept.forEach((rec, i) => {
    if (judgeSlot(rec) === "keep") {
      bak[i] = rec;
      bakDirty = true;
    }
  });
  if (bakDirty) writeBackupSlots(bak);
}
function slotWriteVerified(index: number) {
  try {
    const raw = localStorage.getItem(activeKey());
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { slots?: unknown[] };
    const rec = Array.isArray(parsed?.slots) ? parsed.slots[index] : null;
    if (!rec || typeof rec !== "object") return false;
    const game = (rec as Exclude<SlotRec, null>).game;
    const mine = seatNow();
    if (mine && (rec as { seat?: string }).seat !== mine) return false;
    return !!game && game.version === 1 && !!solid(rec as SlotRec) && displayVersionLoadable(game.displayVersion);
  } catch {
    return false;
  }
}
function storedSlotKeepable(index: number) {
  return judgeSlot(readRawSlots()[index]) === "keep";
}
function readStore(): SlotRec[] {
  const slots = emptySlots();
  const notes = readGuard();
  try {
    const raw = localStorage.getItem(activeKey());
    if (!raw) {
      slotGuard = notes;
      return slots;
    }
    let parsed: { slots?: unknown[]; game?: Game; savedAt?: number };
    try {
      parsed = JSON.parse(raw) as { slots?: unknown[]; game?: Game; savedAt?: number };
    } catch {
      recordBadRaw(raw);
      const bak = readBackup();
      let restored = false;
      for (let i = 0; i < 3; i++) {
        const kept = keepableRec(bak[i]);
        if (kept && belongsHere(kept.seat)) {
          slots[i] = kept;
          notes[i] = null;
          restored = true;
        } else {
          slots[i] = null;
          notes[i] = UNREADABLE;
        }
      }
      if (restored) {
        try {
          persistSlots(slots);
        } catch {
          /* the restored copy still sits in memory for this visit */
        }
      }
      writeGuard(notes);
      return slots;
    }
    const list = Array.isArray(parsed?.slots) ? parsed.slots : parsed?.game ? [parsed] : [];
    let dirty = false;
    for (let i = 0; i < 3; i++) {
      try {
        const kind = judgeSlot(list[i]);
        if (kind === "empty") {
          const missing = list[i] == null;
          if (missing && notes[i] === UNREADABLE) {
            const fromBak = keepableRec(readBackup()[i]);
            const fromLive = fromBak ? null : liveRecForSlot(i);
            const restored = fromBak && belongsHere(fromBak.seat) ? fromBak : fromLive;
            if (restored) {
              slots[i] = restored;
              notes[i] = null;
              dirty = true;
              continue;
            }
          }
          if (missing && seatNow()) {
            const live = readLive();
            const fromBak = keepableRec(readBackup()[i]);
            const broken = !!(list[i] && typeof list[i] === "object" && (list[i] as { broken?: boolean }).broken);
            const how = recoverEmptySeatSlot({
              stored: list[i],
              live,
              bakReadable: !!(fromBak && belongsHere(fromBak.seat)),
              broken,
              mine: seatNow(),
              index: i,
            });
            const restored = how === "live" ? liveRecForSeatRecovery(i) : null;
            const fromBakIfNeeded = restored ? restored : how === "bak" || how === "live" ? fromBak : null;
            if (fromBakIfNeeded && belongsHere(fromBakIfNeeded.seat)) {
              slots[i] = fromBakIfNeeded;
              notes[i] = null;
              dirty = true;
              continue;
            }
          }
          slots[i] = null;
          continue;
        }
        if (kind === "bad") {
          recordBadSlot(i, list[i], badCheck(list[i]));
          const fromBak = keepableRec(readBackup()[i]);
          const brokenMark = !!(list[i] && typeof list[i] === "object" && (list[i] as { broken?: boolean }).broken);
          const fromLive = fromBak && belongsHere(fromBak.seat) || brokenMark ? null : liveRecForSlot(i);
          const restored = fromBak && belongsHere(fromBak.seat) ? fromBak : fromLive;
          if (restored) {
            slots[i] = restored;
            notes[i] = null;
            dirty = true;
            continue;
          }
          slots[i] = null;
          notes[i] = UNREADABLE;
          continue;
        }
        const kept = solid(list[i] as SlotRec);
        slots[i] = kept;
        notes[i] = null;
      } catch {
        recordBadSlot(i, list[i], "solid");
        slots[i] = null;
        notes[i] = UNREADABLE;
      }
    }
    if (dirty) {
      try {
        persistSlots(slots);
      } catch {
        /* the restored copy still sits in memory for this visit */
      }
    }
    writeGuard(notes);
  } catch {
    notes[0] = UNREADABLE;
    writeGuard(notes);
  }
  return slots;
}
function writeStore(slots: SlotRec[], forceEmpty: number[] = []) {
  const id = seatAttr();
  if (consumeSaveFail(id)) throw new Error("save failed");
  if (id && !claimSeat(id)) return false;
  persistSlots(slots, forceEmpty);
  return true;
}
function writeAndVerify(slots: SlotRec[], index: number, forceEmpty: number[] = []) {
  if (!writeStore(slots, forceEmpty)) return false;
  stampFlags();
  if (slotWriteVerified(index)) return true;
  if (!writeStore(slots, forceEmpty)) return false;
  stampFlags();
  return slotWriteVerified(index);
}
type DraftHold = {
  game: Game;
  view: "setup" | "table";
  count: 1 | 2 | 3 | 4;
  heart: string;
  global: string;
  stars: boolean;
  seat?: string;
};
function draftKey() {
  const id = seatAttr();
  return id ? `londonhorror.draft.v1.${id}` : "londonhorror.draft.v1";
}
function emptyDrafts(): (DraftHold | null)[] {
  return [null, null, null];
}
function validDraft(s: unknown): DraftHold | null {
  if (!s || typeof s !== "object") return null;
  const h = s as DraftHold;
  if (!h.game || (h.view !== "setup" && h.view !== "table")) return null;
  if (Object.keys(h.game.sites ?? {}).length > 0) return null;
  if (h.game.screen === "play" || h.game.screen === "epilogue") return null;
  if (h.view === "table" && (h.game.screen !== "create" || !h.game.draft)) return null;
  if (h.count !== 1 && h.count !== 2 && h.count !== 3 && h.count !== 4) return null;
  if (!belongsHere((s as { seat?: string }).seat)) return null;
  return h;
}
let draftRetireNotes: (string | null)[] = [null, null, null];
function noticeKey() {
  const id = seatAttr();
  return id ? `londonhorror.draft-notice.v1.${id}` : "londonhorror.draft-notice.v1";
}
function readNoticeFile(): { slots: (string | null)[]; title: string | null } {
  const empty = { slots: [null, null, null] as (string | null)[], title: null as string | null };
  try {
    const raw = localStorage.getItem(noticeKey());
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as { slots?: unknown[]; title?: unknown };
    const list = Array.isArray(parsed?.slots) ? parsed.slots : [];
    return {
      slots: [0, 1, 2].map((i) => (typeof list[i] === "string" && list[i] ? (list[i] as string) : null)),
      title: typeof parsed?.title === "string" && parsed.title ? parsed.title : null,
    };
  } catch {
    return empty;
  }
}
export function readDraftNotice(): (string | null)[] {
  return readNoticeFile().slots;
}
export function readDraftTitle(): string | null {
  return readNoticeFile().title;
}
function writeDraftNotice(slots: (string | null)[], title: string | null = readDraftTitle()) {
  const kept = [0, 1, 2].map((i) => (typeof slots[i] === "string" && slots[i] ? slots[i] : null));
  draftRetireNotes = kept;
  try {
    if (kept.every((n) => !n) && !title) localStorage.removeItem(noticeKey());
    else localStorage.setItem(noticeKey(), JSON.stringify({ slots: kept, title: title || null }));
  } catch {
    /* the words still sit in memory for this visit */
  }
}
export function draftRetire(): (string | null)[] {
  return readDraftNotice();
}
export function clearDraftNotice() {
  draftRetireNotes = [null, null, null];
  try {
    localStorage.removeItem(noticeKey());
  } catch {
    /* this visit still clears its own copy */
  }
}
/** Where a game that is already underway is written. Null means every slot is full and nothing is written. */
export function saveSlot(slotIndex: number | null, slots: (unknown | null)[]): number | null {
  if (slotIndex === 0 || slotIndex === 1 || slotIndex === 2) return slotIndex;
  return emptySlot(slots);
}
/** Where a new investigation is placed. Null means every slot is full and nothing is written. */
export function emptySlot(slots: (unknown | null)[]): number | null {
  const raw = typeof localStorage === "undefined" ? [null, null, null] : readRawSlots();
  const index = slots.findIndex((s, i) => !s && !foreignSeatRecord(raw[i]));
  return index >= 0 ? index : null;
}
export function overwriteLine(name: string, act: number, slot: number) {
  return `Overwrite Slot ${slot} (${name}, Act ${act})? The one in the slot will be gone.`;
}
export const SLOT_HINT = "Choose a slot to continue, overwrite, or delete.";
export const TITLE_DELETE = "Delete this slot? The saved investigation will be gone.";
export function filledSlotLine(slot: number, body: string) {
  return `Slot ${slot} · ${body}`;
}
export function draftSlotLine(slot: number, calling: string | null | undefined) {
  const name = calling?.trim();
  return `Slot ${slot} · Draft · ${name || "Unnamed"}`;
}
export function readDrafts(): (DraftHold | null)[] {
  const slots = emptyDrafts();
  try {
    const raw = localStorage.getItem(draftKey());
    if (!raw) return slots;
    const parsed = JSON.parse(raw) as { slots?: unknown[] };
    const list = Array.isArray(parsed?.slots) ? parsed.slots : [];
    const notes = readDraftNotice();
    let dropped = false;
    list.slice(0, 3).forEach((s, i) => {
      const hold = validDraft(s);
      if (hold && retiredSmugglerDraft(hold.game)) {
        slots[i] = null;
        notes[i] = SMUGGLER_DRAFT_RETIRED;
        dropped = true;
      } else if (hold && retiredApothecaryDraft(hold.game)) {
        slots[i] = null;
        notes[i] = APOTHECARY_DRAFT_RETIRED;
        dropped = true;
      } else slots[i] = hold;
    });
    if (dropped) {
      writeDrafts(slots);
      writeDraftNotice(notes);
    }
  } catch {
    /* an unreadable draft is simply absent */
  }
  return slots;
}
function writeDrafts(slots: (DraftHold | null)[]) {
  const id = seatAttr();
  if (id && !claimSeat(id)) return false;
  const kept = emptyDrafts();
  let rawDrafts: unknown[] = [null, null, null];
  try {
    const raw = localStorage.getItem(draftKey());
    const parsed = raw ? (JSON.parse(raw) as { slots?: unknown[] }) : null;
    if (parsed && Array.isArray(parsed.slots)) rawDrafts = parsed.slots.slice(0, 3);
  } catch {
    rawDrafts = [null, null, null];
  }
  slots.slice(0, 3).forEach((s, i) => {
    if (foreignSeatRecord(rawDrafts[i])) {
      kept[i] = rawDrafts[i] as DraftHold;
      return;
    }
    if (s) {
      kept[i] = validDraft(stampForStore({ ...s, seat: s.seat }, seatNow()));
      return;
    }
    kept[i] = null;
  });
  if (kept.every((s) => !s)) {
    localStorage.removeItem(draftKey());
    return true;
  }
  localStorage.setItem(draftKey(), JSON.stringify({ slots: kept }));
  return true;
}
function writeDraftSlot(index: number, hold: DraftHold | null) {
  const slots = readDrafts();
  slots[index] = hold;
  return writeDrafts(slots);
}
function investigatorName(hold: DraftHold | null) {
  const n = hold?.game.draft?.name?.trim();
  if (n) return n;
  const calling = PROF_BY_ID[hold?.game.draft?.professionId ?? ""]?.name?.trim();
  return calling || "Unnamed";
}
function playable(rec: SlotRec) {
  const g = rec?.game;
  return !!g && g.version === 1 && displayVersionLoadable(g.displayVersion) && g.screen === "play" && Array.isArray(g.players) && g.players.length > 0 && !g.result && Object.keys(g.sites ?? {}).length > 0;
}
function loadableVersion(v: string | undefined) {
  try {
    return v === VER || v === "1." + "419" || v === "1." + "418" || v === "1." + "417" || v === "1." + "416" || v === "1." + "415" || v === "1." + "414" || v === "1." + "413" || v === "1." + "412" || v === "1." + "411" || v === "1." + "410" || v === "1." + "409" || v === "1." + "408" || v === "1." + "407" || v === "1." + "406" || v === "1." + "405" || v === "1." + "404" || v === "1." + "403" || v === "1." + "402" || v === "1." + "401" || v === "1." + "371" || v === "1." + "370" || v === "1." + "369" || v === "1." + "368" || v === "1." + "367" || v === "1." + "366" || v === "1." + "365" || v === "1." + "364" || v === "1." + "363" || v === "1." + "362" || v === "1." + "361" || v === "1." + "360" || v === "1." + "359" || v === "1." + "358" || v === "1." + "357" || v === "1." + "356" || v === "1." + "355" || v === "1." + "354" || v === "1." + "353" || v === "1." + "352" || v === "1." + "351" || v === "1." + "350" || v === "1." + "349" || v === "1." + "348" || v === "1." + "347" || v === "1." + "346" || v === "1." + "345" || v === "1." + "344" || v === "1." + "343" || v === "1." + "342" || v === "1." + "341" || v === "1." + "340" || v === "1." + "339" || v === "1." + "338" || v === "1." + "337" || v === "1." + "336" || v === "1." + "335" || v === "1." + "334" || v === "1." + "333" || v === "1." + "332" || v === "1." + "331" || v === "1." + "330" || v === "1." + "329" || v === "1." + "328" || v === "1." + "327" || v === "1." + "326";
  } catch {
    return false;
  }
}
function withoutModal(g: Game) {
  return JSON.stringify({ ...g, modal: null });
}
function dawnBegun(g: Game) {
  return g.screen === "play" && Object.keys(g.sites ?? {}).length > 0;
}
function legacyOn() {
  try {
    if (localStorage.getItem(CLEARED) === "1") {
      localStorage.removeItem(LEGACY);
      return false;
    }
    return localStorage.getItem(LEGACY) != null;
  } catch {
    return false;
  }
}
function stampFlags() {
  try {
    const root = document.documentElement;
    const slots = readStore();
    if (slots.some(playable)) root.setAttribute("data-lh-save", "1");
    else root.removeAttribute("data-lh-save");
    slots.forEach((s, i) => {
      if (s?.game) root.setAttribute(`data-lh-slot-${i}`, "1");
      else root.removeAttribute(`data-lh-slot-${i}`);
    });
    readDrafts().forEach((d, i) => {
      if (d) root.setAttribute(`data-lh-draft-${i}`, "1");
      else root.removeAttribute(`data-lh-draft-${i}`);
    });
    if (legacyOn()) root.setAttribute("data-lh-retired", "1");
    else root.removeAttribute("data-lh-retired");
  } catch {
    /* storage may be blocked */
  }
}
function whenPlayed(n: number) {
  try {
    return new Date(n).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  } catch {
    return "a previous hour";
  }
}

type Held = {
  seat: string;
  view: "title" | "slots" | "setup" | "table";
  game: Game;
  slotIndex: number | null;
  count: 1 | 2 | 3 | 4;
  heart: string;
  global: string;
  stars: boolean;
};
let held: Held | null = null;
function heldForThisSeat() {
  const seat = seatNow();
  if (!held || held.seat !== seat) return null;
  return held;
}
function liveKey() {
  const id = seatNow();
  return id ? `londonhorror.live.v1.${id}` : "londonhorror.live.v1";
}
function readLive(): Held | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(liveKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Held>;
    if (!parsed?.game || typeof parsed.game !== "object") return null;
    const view = parsed.view;
    if (view !== "title" && view !== "slots" && view !== "setup" && view !== "table") return null;
    const count = parsed.count;
    if (count !== 1 && count !== 2 && count !== 3 && count !== 4) return null;
    const slotIndex = parsed.slotIndex === 0 || parsed.slotIndex === 1 || parsed.slotIndex === 2 ? parsed.slotIndex : null;
    return {
      seat: seatNow(),
      view,
      game: parsed.game,
      slotIndex,
      count,
      heart: typeof parsed.heart === "string" ? parsed.heart : "H1",
      global: typeof parsed.global === "string" ? parsed.global : "G1",
      stars: !!parsed.stars,
    };
  } catch {
    return null;
  }
}
function writeLive(snap: Omit<Held, "seat">) {
  try {
    sessionStorage.setItem(liveKey(), JSON.stringify(snap));
  } catch {
    /* this tab still shows the board; the next action tries again */
  }
}

function ThisRunSeasonPlate({ plateId }: { plateId: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <figure data-season-plate={plateId} className="mt-3 overflow-hidden border border-copper/40 bg-ink">
      <img
        src={`/plates/${plateId}.jpg`}
        alt={WAVE_A_PLATE_ALT[plateId] ?? ""}
        loading="eager"
        decoding="sync"
        className="block h-auto w-full object-cover"
        onError={() => setBroken(true)}
      />
    </figure>
  );
}

export function GameApp() {
  const remembered = heldForThisSeat();
  const [game, setGame] = useState<Game>(() => remembered?.game ?? fresh(1));
  const [view, setView] = useState<"title" | "slots" | "setup" | "table">(() => remembered?.view ?? "title");
  const [count, setCount] = useState<1 | 2 | 3 | 4>(() => remembered?.count ?? 1);
  const [heart, setHeart] = useState(() => remembered?.heart ?? "H1");
  const [global, setGlobal] = useState(() => remembered?.global ?? "G1");
  const [stars, setStars] = useState(() => remembered?.stars ?? false);
  const [warn, setWarn] = useState<Warn>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [guard, setGuard] = useState<(string | null)[]>(() => [null, null, null]);
  const [slotIndex, setSlotIndex] = useState<number | null>(() => remembered?.slotIndex ?? null);
  const [slots, setSlots] = useState<SlotRec[]>([null, null, null]);
  const [seatFull, setSeatFull] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<(DraftHold | null)[]>(() => emptyDrafts());
  const [tossSlot, setTossSlot] = useState<number | null>(null);
  const [tossCreate, setTossCreate] = useState(false);
  const [eraseAsk, setEraseAsk] = useState<number | null>(null);
  const [manual, setManual] = useState(false);
  const [prologueOpen, setPrologueOpen] = useState(false);
  const [keepsake, setKeepsake] = useState<KeepsakeRec | null>(null);
  const endingSting = useRef("");
  const [draftNote, setDraftNote] = useState<string | null>(null);
  const [dropped, setDropped] = useState<(string | null)[]>(() => [null, null, null]);
  const [pendingSave, setPendingSave] = useState(false);
  const [liveBoot, setLiveBoot] = useState(false);
  const restoredGame = useRef<string | null>(null);
  const seenPlain = useRef<string | null>(null);
  const owedNote = useRef(false);
  const viewRef = useRef(view);
  viewRef.current = view;
  if (typeof window !== "undefined" && liveBoot) {
    held = { seat: seatNow(), view, game, slotIndex, count, heart, global, stars };
  }

  useLayoutEffect(() => {
    healSeatRoster();
    const memory = heldForThisSeat();
    const live = memory ?? readLive();
    if (!memory && live) {
      const retiredNote = retiredSmugglerDraft(live.game) ? SMUGGLER_DRAFT_RETIRED : retiredApothecaryDraft(live.game) ? APOTHECARY_DRAFT_RETIRED : "";
      if (retiredNote) {
        const notes = readDraftNotice();
        if (live.slotIndex !== null) {
          try {
            writeDraftSlot(live.slotIndex, null);
          } catch {
            /* the draft is still dropped from this tab */
          }
          notes[live.slotIndex] = retiredNote;
          writeDraftNotice(notes, null);
        } else writeDraftNotice(notes, retiredNote);
        setDropped(readDraftNotice());
        setDraftNote(retiredNote);
        setView("title");
      } else {
      const fixed = repairEmptyNight(live.game);
      renameDefaults(fixed);
      repairSuccessorDraft(fixed);
      repairCreationDraft(fixed);
      if (live.view === "table") restoredGame.current = JSON.stringify(fixed);
      setGame(fixed);
      setView(live.view);
      setSlotIndex(live.slotIndex);
      setCount(live.count);
      setHeart(live.heart);
      setGlobal(live.global);
      setStars(live.stars);
      held = { ...live, game: fixed };
      }
    }
    setLiveBoot(true);
  }, []);

  useEffect(() => {
    bindAudioUnlock();
    tryAutoplayAudio();
  }, []);

  useEffect(() => {
    if (view !== "title") {
      setPrologueOpen(false);
      return;
    }
    setKeepsake(readKeepsake());
  }, [view]);

  useEffect(() => {
    if (!prologueOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setPrologueOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prologueOpen]);

  useEffect(() => {
    if (game.screen !== "epilogue" || !game.result) return;
    const plateId = game.result.plateId ?? (game.result.defeat ? "ending-breach" : game.result.veil ? "ending-triumph" : "ending-pyrrhic");
    const sting = endingStingFor(plateId, game.result.tier);
    const key = `${game.seed}:${game.result.tier ?? plateId}:${game.day}`;
    if (endingSting.current !== key) {
      endingSting.current = key;
      playSfx(sting);
    }
    const pl = game.players[0];
    const calling = pl ? (PROF_BY_ID[pl.professionId]?.name ?? pl.professionId) : "";
    const rec: KeepsakeRec = {
      savedAt: Date.now(),
      version: VER,
      tier: game.result.tier,
      title: game.result.title ?? (game.result.defeat ? "London Goes Dark" : "The Lantern Held"),
      tagline: game.result.tagline,
      investigator: pl?.name ?? "Investigator",
      calling,
      deeds: game.result.scores[0]?.total ?? pl?.vp ?? 0,
      day: game.day,
      act: game.act,
      highlights: [...new Map(ledgerOf(game).history.map((h) => [`${h.day}:${h.id}`, `Day ${h.day} — ${h.title}`])).values()].slice(-3),
    };
    writeKeepsake(rec);
    setKeepsake(rec);
  }, [game.screen, game.result, game.seed, game.day, game.act, game.players]);

  useEffect(() => {
    if (view === "table" && game.screen === "play") return;
    const screen =
      view === "title" || view === "slots" ? "title"
      : view === "setup" ? "setup"
      : game.screen === "create" ? "create"
      : game.screen === "epilogue" || game.result ? "epilogue"
      : "title";
    setMusicContext({
      screen,
      phase: game.phase,
      weatherId: game.weather?.id,
      terror: game.terror,
      ducked: manual,
    });
  }, [view, manual, game.screen, game.phase, game.weather?.id, game.terror, game.result]);

  useEffect(() => {
    if (!liveBoot) return;
    writeLive({ view, game, slotIndex, count, heart, global, stars });
  }, [liveBoot, view, game, slotIndex, count, heart, global, stars]);

  useLayoutEffect(() => {
    if (view !== "title" && view !== "slots") return;
    try {
      const id = seatAttr();
      const allowed = !id || claimSeat(id);
      setSeatFull(!!id && !allowed);
      setSlots(allowed ? readStore() : emptySlots());
      setGuard(allowed ? guardNotes() : [null, null, null]);
      setDrafts(allowed ? readDrafts() : emptyDrafts());
      setDropped(allowed ? draftRetire() : [null, null, null]);
      setDraftNote((cur) => cur || readDraftTitle());
      stampFlags();
    } catch {
      /* the title still renders if storage is blocked */
    }
  }, [view]);

  useEffect(() => {
    const key = activeKey();
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      const where = viewRef.current;
      if (where !== "title" && where !== "slots") return;
      setSlots(readStore());
      setGuard(guardNotes());
      setDrafts(readDrafts());
      setDropped(draftRetire());
      stampFlags();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (slotIndex === null || slotIndex < 0 || slotIndex > 2) return;
    const preDawn = Object.keys(game.sites ?? {}).length === 0 && (view === "setup" || (view === "table" && game.screen === "create" && !!game.draft));
    if (!preDawn) return;
    try {
      writeDraftSlot(slotIndex, { game, view: view === "setup" ? "setup" : "table", count, heart, global, stars });
      stampFlags();
    } catch {
      /* the table stays; the draft will try again on the next choice */
    }
  }, [game, view, slotIndex, count, heart, global, stars]);

  useEffect(() => {
    if (view !== "table") return;
    if (restoredGame.current) {
      if (JSON.stringify(game) === restoredGame.current) {
        seenPlain.current = withoutModal(game);
        const emptySeatSlot = !!seatNow() && slotIndex !== null && dawnBegun(game) && readRawSlots()[slotIndex] == null;
        if (!emptySeatSlot) return;
      } else restoredGame.current = null;
    }
    try {
      const id = seatAttr();
      if (id && !claimSeat(id)) {
        setSeatFull(true);
        setSaveError("This table is full.");
        return;
      }
      if (game.screen === "epilogue" || game.result) {
        stampFlags();
        return;
      }
      if (!dawnBegun(game) || slotIndex === null) return;
      const rawSlot = readRawSlots()[slotIndex];
      const repairing = readGuard()[slotIndex] === UNREADABLE || (rawSlot != null && judgeSlot(rawSlot) === "bad");
      const played = repairing ? withDamagedSaveNote(game) : game;
      const stamped: Game = { ...played, displayVersion: VER, breached: played.breached ?? [] };
      const next = readStore();
      next[slotIndex] = stampForStore({ game: stamped, savedAt: Date.now() }, seatNow());
      if (!writeStore(next)) {
        setSeatFull(true);
        setSaveError("This table is full.");
        return;
      }
      writeDraftSlot(slotIndex, null);
      setSlots(next);
      stampFlags();
      if (!slotWriteVerified(slotIndex)) {
        if (!writeStore(next)) {
          setSeatFull(true);
          setSaveError("This table is full.");
          return;
        }
        stampFlags();
        if (!slotWriteVerified(slotIndex)) {
          setSaveError(SAVE_FAILED);
          return;
        }
      }
      const notes = guardNotes();
      notes[slotIndex] = null;
      writeGuard(notes);
      setGuard(guardNotes());
      document.documentElement.setAttribute("data-lh-save", "1");
      setSaveError(null);
      stampFlags();
      owedNote.current = false;
      seenPlain.current = withoutModal(played);
      if (played !== game) setGame(played);
    } catch {
      setSaveError(SAVE_FAILED);
    }
  }, [game, view, slotIndex]);

  const go = (fn: (g: Game) => Game) =>
    setGame((g) => {
      const next = fn(g);
      if (slotIndex !== null && !dawnBegun(g) && dawnBegun(next)) {
        try {
          writeDraftSlot(slotIndex, null);
          stampFlags();
        } catch {
          /* the dawn save clears it again */
        }
      }
      return next;
    });

  const forgetDraftNotice = () => {
    clearDraftNotice();
    setDraftNote(null);
    setDropped([null, null, null]);
  };

  const start = () => {
    let seed = (Date.now() ^ 0x9e3779b9) >>> 0;
    if (!seed) seed = 1;
    let last: { heartId?: string; globalId?: string } | undefined;
    try {
      const raw = localStorage.getItem(LAST_SCENARIO);
      const parsed = raw ? (JSON.parse(raw) as { heartId?: string; globalId?: string }) : null;
      if (parsed && typeof parsed === "object") last = { heartId: parsed.heartId, globalId: parsed.globalId };
    } catch {
      last = undefined;
    }
    const rolled = rollScenarios(seed, heart, global, last);
    seed = rolled.seed || seed;
    let g = fresh(seed);
    g = patch(g, { playerCount: count, heartId: rolled.heartId, globalId: rolled.globalId });
    try {
      localStorage.setItem(LAST_SCENARIO, JSON.stringify({ heartId: rolled.heartId, globalId: rolled.globalId }));
    } catch {
      /* the next random deal simply has no memory of this one */
    }
    g = beginCreation(g);
    setPendingSave(false);
    forgetDraftNotice();
    setGame(g);
    setView("table");
  };

  const openRec = (rec: SlotRec, index: number | null) => {
    if (index === null || index < 0 || index > 2 || !playable(rec) || !rec?.game) return;
    let repaired: Game;
    try {
      const parsed = JSON.parse(JSON.stringify(rec.game)) as Game;
      parsed.notice = null;
      parsed.breached = parsed.breached ?? [];
      repaired = repairLoaded(parsed);
      if (!repaired?.players?.length || repaired.screen !== "play" || Object.keys(repaired.sites ?? {}).length === 0) throw new Error("partial");
    } catch {
      try {
        recordBadSlot(index, rec, badCheck(rec));
        const fromBak = keepableRec(readBackup()[index]);
        const fromLive = fromBak && belongsHere(fromBak.seat) ? null : liveRecForSlot(index);
        const restored = fromBak && belongsHere(fromBak.seat) ? fromBak : fromLive;
        if (restored && JSON.stringify(restored.game) !== JSON.stringify(rec.game)) {
          const next = readStore();
          next[index] = restored;
          persistSlots(next);
          const notes = guardNotes();
          notes[index] = null;
          writeGuard(notes);
          setSlots(next);
          setGuard(guardNotes());
          openRec(restored, index);
          return;
        }
        const notes = guardNotes();
        notes[index] = UNREADABLE;
        writeGuard(notes);
        setSlots(readStore());
        setGuard(guardNotes());
      } catch {
        setGuard(guardNotes());
      }
      setSaveError(UNREADABLE);
      return;
    }
    setSlotIndex(index);
    setGame(repaired);
    setSaveError(null);
    setPendingSave(false);
    writeDraftSlot(index, null);
    setDrafts(readDrafts());
    forgetDraftNotice();
    setView("table");
  };

  const releaseSlot = (index: number) => {
    const notes = readGuard();
    if (notes[index] !== UNREADABLE) return;
    notes[index] = null;
    writeGuard(notes);
    setGuard(notes);
  };

  const breakSlot1 = () => {
    const id = pageSeatId();
    if (!id) return;
    try {
      const key = seatKey(id);
      let stored: unknown[] = [null, null, null];
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? (JSON.parse(raw) as { slots?: unknown[] }) : null;
        if (parsed && Array.isArray(parsed.slots)) stored = parsed.slots.slice(0, 3);
      } catch {
        stored = [null, null, null];
      }
      while (stored.length < 3) stored.push(null);
      stored[0] = { broken: true };
      localStorage.setItem(key, JSON.stringify({ slots: stored }));
      try {
        const bakRaw = localStorage.getItem(`${key}.bak`);
        const bakParsed = bakRaw ? (JSON.parse(bakRaw) as { slots?: unknown[] }) : null;
        const bakSlots = Array.isArray(bakParsed?.slots) ? bakParsed.slots.slice(0, 3) : [null, null, null];
        while (bakSlots.length < 3) bakSlots.push(null);
        bakSlots[0] = null;
        if (bakSlots.every((s) => s == null)) localStorage.removeItem(`${key}.bak`);
        else localStorage.setItem(`${key}.bak`, JSON.stringify({ slots: bakSlots }));
      } catch {
        try {
          localStorage.removeItem(`${key}.bak`);
        } catch {
          /* the broken slot still stands */
        }
      }
      try {
        const liveRaw = sessionStorage.getItem(`londonhorror.live.v1.${id}`);
        const live = liveRaw ? (JSON.parse(liveRaw) as { slotIndex?: number | null }) : null;
        if (live && live.slotIndex === 0) sessionStorage.removeItem(`londonhorror.live.v1.${id}`);
      } catch {
        /* the broken slot still stands */
      }
    } catch {
      return;
    }
    setSlots(readStore());
    setGuard(guardNotes());
  };

  const runSaveTest = (which: string) => {
    if (!pageSeatId()) return;
    if (which === "break") breakSlot1();
    else if (which === "fail") armSaveFail();
  };

  const clearLegacy = () => {
    try {
      localStorage.setItem(CLEARED, "1");
      localStorage.removeItem(LEGACY);
    } catch {
      /* still hide the notice */
    }
    document.documentElement.removeAttribute("data-lh-retired");
    stampFlags();
  };

  const eraseSlot = (index: number): boolean => {
    const next = readStore();
    next[index] = null;
    if (!writeStore(next, [index])) return false;
    clearBackupSlot(index);
    try {
      const live = readLive();
      if (live && (live.slotIndex === index || slotIndex === index)) {
        sessionStorage.setItem(liveKey(), JSON.stringify({ ...live, slotIndex: null, view: live.view === "table" ? "title" : live.view }));
      }
    } catch {
      /* the deleted slot stays empty */
    }
    const notes = readGuard();
    notes[index] = null;
    writeGuard(notes);
    writeDraftSlot(index, null);
    const raw = readRawSlots()[index];
    const wiped = raw == null || foreignSeatRecord(raw);
    if (!wiped) return false;
    setSlots(readStore());
    setGuard(guardNotes());
    setDrafts(readDrafts());
    setDropped(draftRetire());
    if (tossSlot === index) setTossSlot(null);
    if (slotIndex === index) setSlotIndex(null);
    stampFlags();
    return true;
  };

  const retire = () => {
    const targetIndex = slotIndex ?? readLive()?.slotIndex ?? null;
    if (targetIndex !== null && !eraseSlot(targetIndex)) {
      setSaveError(SAVE_FAILED);
      return;
    }
    held = null;
    const next = fresh(1);
    held = { seat: seatAttr(), view: "title", game: next, slotIndex: null, count, heart, global, stars };
    stampFlags();
    setSlotIndex(null);
    setGame(next);
    setView("title");
  };

  const showSlots = () => {
    setSlots(readStore());
    setGuard(guardNotes());
    setDrafts(readDrafts());
    setDropped(draftRetire());
    setDraftNote((cur) => cur || readDraftTitle());
    setWarn(null);
    setView("slots");
  };

  const startNew = () => {
    held = null;
    setTossCreate(false);
    setTossSlot(null);
    setPendingSave(false);
    const live = readStore();
    const index = emptySlot(live);
    if (index === null) {
      showSlots();
      return;
    }
    releaseSlot(index);
    const next = fresh(1);
    forgetDraftNotice();
    held = { seat: seatAttr(), view: "setup", game: next, slotIndex: index, count, heart, global, stars };
    setSlotIndex(index);
    setGame(next);
    setView("setup");
  };

  const freshSlot = () => {
    const live = readStore();
    const empty = emptySlot(live);
    setPendingSave(false);
    if (empty === null) {
      showSlots();
      return;
    }
    releaseSlot(empty);
    forgetDraftNotice();
    setSlotIndex(empty);
    setTossCreate(false);
    setTossSlot(null);
    setView("setup");
  };

  const continueSaved = () => {
    const live = readStore();
    const filled = live.flatMap((s, i) => (s ? [i] : []));
    if (filled.length === 1 && playable(live[filled[0]])) {
      openRec(live[filled[0]] ?? null, filled[0]);
      return;
    }
    setSlots(live);
    setGuard(guardNotes());
    setView("slots");
  };

  const resumeDraft = (index: number) => {
    const d = readDrafts()[index];
    if (!d) return;
    setCount(d.count);
    setHeart(d.heart);
    setGlobal(d.global);
    setStars(!!d.stars);
    setSlotIndex(index);
    setTossCreate(false);
    setTossSlot(null);
    setGame(d.game);
    setPendingSave(false);
    forgetDraftNotice();
    setView(d.view);
  };

  const discardDraftAt = (index: number) => {
    writeDraftSlot(index, null);
    setTossSlot(null);
    setDrafts(readDrafts());
      setDropped(draftRetire());
    stampFlags();
  };

  const cancelDraft = () => {
    held = null;
    setTossCreate(false);
    if (slotIndex !== null) writeDraftSlot(slotIndex, null);
    const next = fresh(1);
    held = { seat: seatAttr(), view: "title", game: next, slotIndex: null, count, heart, global, stars };
    setDrafts(readDrafts());
      setDropped(draftRetire());
    stampFlags();
    setSlotIndex(null);
    setGame(next);
    setView("title");
  };

  const saveAndReturn = () => {
    try {
      if (dawnBegun(game)) {
        const id = seatAttr();
        if (id && !claimSeat(id)) {
          setSeatFull(true);
          setSaveError("This table is full.");
          return;
        }
        const next = readStore();
        const index = saveSlot(slotIndex, next);
        if (index === null) {
          setPendingSave(true);
          showSlots();
          return;
        }
        const repairing = !storedSlotKeepable(index) && readGuard()[index] === UNREADABLE;
        const played = repairing ? withDamagedSaveNote(game) : game;
        const stamped: Game = { ...played, displayVersion: VER, breached: played.breached ?? [] };
        next[index] = stampForStore({ game: stamped, savedAt: Date.now() }, seatNow());
        if (!writeStore(next)) {
          setSeatFull(true);
          setSaveError("This table is full.");
          return;
        }
        stampFlags();
        if (!slotWriteVerified(index)) {
          if (!writeStore(next)) {
            setSeatFull(true);
            setSaveError("This table is full.");
            return;
          }
          stampFlags();
          if (!slotWriteVerified(index)) {
            setSaveError(SAVE_FAILED);
            return;
          }
        }
        const notes = guardNotes();
        notes[index] = null;
        writeGuard(notes);
        setGuard(guardNotes());
        owedNote.current = false;
        seenPlain.current = withoutModal(played);
        if (played !== game) setGame(played);
        setSlotIndex(index);
        setSlots(next);
        writeDraftSlot(index, null);
        if (slotIndex !== null && slotIndex !== index) writeDraftSlot(slotIndex, null);
        setDrafts(readDrafts());
      setDropped(draftRetire());
        document.documentElement.setAttribute("data-lh-save", "1");
        setSaveError(null);
        setPendingSave(false);
        held = { seat: seatAttr(), view: "title", game: stamped, slotIndex: index, count, heart, global, stars };
        stampFlags();
      } else {
        held = null;
      }
    } catch {
      setSaveError(SAVE_FAILED);
      return;
    }
    setTossSlot(null);
    setTossCreate(false);
    setView("title");
  };

  if (view === "title" && manual) {
    return <Instructions version={VER} onClose={() => setManual(false)} />;
  }

  if (view === "title" || view === "slots") {
    return (
      <main data-damask="" className="lh-damask relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <div className="lh-damask-veil" />
        <div className="fog-band pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-fog/20 to-transparent" />
        <div className="relative z-10 w-full max-w-xl text-center">
          <div className="lh-lantern-halo mx-auto mb-3 flex justify-center">
            <Asset3D src="/assets/3d/gas-lantern-lit.webp" alt="Watchman's gas-lantern" asset="gas-lantern" className="h-24 w-auto sm:h-32" />
          </div>
          <p className="font-display text-xs tracking-[0.42em] text-copper">AUTUMN 1856</p>
          <h1 className="mt-4 font-display text-5xl leading-none text-parchment sm:text-6xl">London Horror v{VER}</h1>
          {view === "title"
            ? [draftNote, ...dropped].filter((text, i, all): text is string => !!text && all.indexOf(text) === i).map((text) => (
              <p key={text} data-smuggler-draft="" className="mx-auto mt-4 max-w-md text-parchment">{text}</p>
            ))
            : null}
          <p className="mt-3 font-display text-lg tracking-wide text-copper-bright">The Veil Across the World</p>
          {view === "title" ? (
            <p className="mx-auto mt-3 max-w-md text-sm italic text-parchment-dim">Autumn 1856. Nine nights remain before the veil is torn.</p>
          ) : null}
          {view === "slots" ? null : (
            <p className="mx-auto mt-6 max-w-md text-xl italic leading-snug text-parchment-dim">
              The fog is rising. The stars are wrong. And somewhere in the dark, something is smiling.
            </p>
          )}
          <div className="mx-auto mt-8 h-px w-24 bg-copper" />
          <div className="lh-retired mt-6 border border-copper p-4 text-left">
            <p>This save is from an older version of London Horror. It has been retired.</p>
            <button type="button" className="mt-3 min-h-11 w-full border border-copper px-4 font-display tracking-wide text-parchment" onClick={clearLegacy}>
              Clear it
            </button>
          </div>
          <div className="lh-player-home">
            {seatFull ? <p className="mt-6 text-parchment">This table is full.</p> : null}
            {view === "slots" ? (
              <SlotBoard
                slots={slots}
                notes={guard}
                warn={warn}
                viewing={viewing}
                onView={setViewing}
                onContinue={(i) => openRec(slots[i] ?? null, i)}
                onNew={(i) => { releaseSlot(i); setTossCreate(false); setTossSlot(null); setSlotIndex(i); forgetDraftNotice(); setView("setup"); }}
                onAsk={(kind, index) => setWarn({ kind, index })}
                onCancel={() => setWarn(null)}
                onOverwrite={(i) => {
                  setWarn(null);
                  setTossCreate(false);
                  setTossSlot(null);
                  if (pendingSave && dawnBegun(game)) {
                    try {
                      const id = seatAttr();
                      if (id && !claimSeat(id)) {
                        setSeatFull(true);
                        setSaveError("This table is full.");
                        return;
                      }
                      const next = readStore();
                      const stamped: Game = { ...game, displayVersion: VER, breached: game.breached ?? [] };
                      next[i] = stampForStore({ game: stamped, savedAt: Date.now() }, seatNow());
                      if (!writeStore(next)) {
                        setSeatFull(true);
                        setSaveError("This table is full.");
                        return;
                      }
                      stampFlags();
                      if (!slotWriteVerified(i)) {
                        if (!writeStore(next)) {
                          setSeatFull(true);
                          setSaveError("This table is full.");
                          return;
                        }
                        stampFlags();
                        if (!slotWriteVerified(i)) {
                          setSaveError(SAVE_FAILED);
                          return;
                        }
                      }
                      const notes = guardNotes();
                      notes[i] = null;
                      writeGuard(notes);
                      setGuard(guardNotes());
                      setSlotIndex(i);
                      setSlots(next);
                      setPendingSave(false);
                      setSaveError(null);
                      held = { seat: seatAttr(), view: "title", game: stamped, slotIndex: i, count, heart, global, stars };
                      stampFlags();
                      setView("title");
                    } catch {
                      setSaveError(SAVE_FAILED);
                    }
                    return;
                  }
                  setSlotIndex(i);
                  forgetDraftNotice();
                  setView("setup");
                }}
                onDelete={(i) => { setWarn(null); eraseSlot(i); setViewing(null); }}
                onResume={resumeDraft}
                onDiscardAsk={setTossSlot}
                onDiscardYes={discardDraftAt}
                onDiscardNo={() => setTossSlot(null)}
                drafts={drafts}
                dropped={dropped}
                tossSlot={tossSlot}
                onBack={() => { setWarn(null); setPendingSave(false); setViewing(null); setTossSlot(null); setView("title"); }}
              />
            ) : (
              <div className="mt-8 flex flex-col items-center gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={`lh-resume lh-resume-${i} w-full max-w-xs`}>
                    <button type="button" className="min-h-11 w-full border border-copper px-4 font-display tracking-wide text-parchment" onClick={() => resumeDraft(i)}>
                      {`Resume Slot ${i + 1} · ${investigatorName(drafts[i])}`}
                    </button>
                    <button type="button" className="mt-2 min-h-11 w-full border border-line px-4 font-display tracking-wide text-parchment-dim" onClick={() => setTossSlot(i)}>
                      Discard draft
                    </button>
                    {tossSlot === i ? <DiscardAsk onNo={() => setTossSlot(null)} onYes={() => discardDraftAt(i)} /> : null}
                  </div>
                ))}
                <button type="button" className="min-h-11 w-full max-w-xs bg-copper px-4 font-display tracking-wide text-ink" onClick={freshSlot}>
                  New investigation
                </button>
                <button type="button" className="lh-continue min-h-11 w-full max-w-xs border border-copper px-4 font-display tracking-wide text-parchment" onClick={continueSaved}>
                  Continue
                </button>
                <button type="button" className="min-h-11 w-full max-w-xs border border-line px-4 font-display tracking-wide text-parchment" onClick={() => { setTossSlot(null); setPendingSave(false); setView("slots"); }}>
                  Save slots
                </button>
                <button type="button" data-instructions-open="" className="min-h-11 w-full max-w-xs border border-copper px-4 font-display tracking-wide text-parchment" onClick={() => { playSfx("page"); setEraseAsk(null); setManual(true); }}>
                  Instructions
                </button>
                <button type="button" data-prologue-open="" className="min-h-11 w-full max-w-xs border border-line px-4 font-display tracking-wide text-parchment" onClick={() => setPrologueOpen(true)}>
                  Prologue: Autumn 1856
                </button>
                {keepsake ? (
                  <aside data-keepsake-card="" className="mt-3 w-full max-w-xs border border-copper p-3 text-left text-sm text-parchment">
                    <p className="font-display text-xs tracking-[0.16em] text-copper">Last Run Keepsake</p>
                    <p className="mt-1">{keepsake.title}</p>
                    <p className="text-parchment-dim">{keepsake.investigator} · {keepsake.calling} · {keepsake.deeds} Deeds · Day {keepsake.day}</p>
                    {keepsake.highlights.map((h) => <p key={h} className="text-parchment-dim">{h}</p>)}
                  </aside>
                ) : null}
                <div className="mt-3 flex w-full max-w-sm flex-col items-center justify-center gap-2" data-title-audio="">
                  <SoundToggles />
                  <TitleAudioCue />
                </div>
                {[0, 1, 2].map((i) => {
                  const rec = slots[i];
                  return (
                    <div key={i} className={`lh-slot-erase lh-slot-erase-${i} w-full max-w-xs border border-line p-3 text-left`}>
                      <p className="font-display text-parchment">{rec ? filledSlotLine(i + 1, slotLine(rec)) : `Slot ${i + 1}`}</p>
                      {guard[i] ? <p data-unreadable="" className="mt-2 text-parchment">{guard[i]}</p> : null}
                      {eraseAsk === i ? (
                        <div className="mt-2 border border-copper p-3">
                          <p>{TITLE_DELETE}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment" onClick={() => setEraseAsk(null)}>
                              Cancel
                            </button>
                            <button type="button" data-erase-slot={i} className="min-h-11 bg-copper px-3 font-display text-ink" onClick={() => { setEraseAsk(null); eraseSlot(i); }}>
                              Delete
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button type="button" className="mt-2 min-h-11 w-full border border-line px-3 font-display text-parchment-dim" onClick={() => setEraseAsk(i)}>
                          Delete
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <p className="mt-8 text-sm text-parchment-dim">One to four investigators. A shared doom. One name remembered.</p>
          <p className="mt-3 font-display text-xs tracking-[0.28em] text-parchment-dim">London Horror v{VER}</p>
          {saveError ? <p data-save-error="" className="mt-4 text-oxblood">{saveError}</p> : null}
          <SeatDebug live={false} game={null} go={go} onSaveTest={runSaveTest} />
        </div>
        {prologueOpen ? (
          <div data-prologue-modal="" className="fixed inset-0 z-50 flex items-center justify-center bg-lamp/80 p-4" onClick={() => setPrologueOpen(false)}>
            <div role="dialog" aria-modal="true" aria-label="Prologue: Autumn 1856" className="max-h-[88dvh] w-full max-w-lg overflow-y-auto border border-copper bg-[#171411] p-5 text-left text-parchment" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl text-copper">Prologue: Autumn 1856</h2>
                <button type="button" className="min-h-11 px-2 text-parchment" onClick={() => setPrologueOpen(false)}>Close</button>
              </div>
              {PROLOGUE_PARAGRAPHS.map((para, i) => (
                <p key={para} className={`mt-3 ${i === 0 ? "font-display tracking-wide text-copper" : "leading-snug"}`}>{para}</p>
              ))}
            </div>
          </div>
        ) : null}
      </main>
    );
  }

  if (view === "setup") {
    const hearts = IMPERATIVES.filter((i) => i.kind === "heart");
    const globals = IMPERATIVES.filter((i) => i.kind === "global");
    return (
      <main className="min-h-screen px-3 py-6">
        <div className="mx-auto max-w-3xl">
          <button type="button" className="min-h-11 text-sm text-parchment-dim" onClick={() => setTossCreate(true)}>
            Cancel
          </button>
          {tossCreate ? <DiscardAsk onNo={() => setTossCreate(false)} onYes={cancelDraft} /> : null}
          <p className="font-display text-xs tracking-[0.32em] text-copper">THE DEAL</p>
          <h1 className="font-display text-4xl text-parchment">Who sits, and what wakes</h1>
          <p className="mt-4 font-display text-sm tracking-[0.18em] text-copper">INVESTIGATORS</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {([1, 2, 3, 4] as const).map((n) => (
              <button key={n} type="button" className={`min-h-11 font-display ${count === n ? "bg-copper text-ink" : "border border-line text-parchment"}`} onClick={() => setCount(n)}>
                {n === 1 ? "Solo" : n}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-parchment-dim">{count === 1 ? "Seven hours a day. You begin with a companion if one is on the row." : "Six hours a day. You pass the lamp around the table."}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <DoomCol title="A heart in London" items={hearts} picked={heart} onPick={setHeart} />
            <DoomCol title="A doom abroad" items={globals} picked={global} onPick={setGlobal} />
          </div>
          <button type="button" className="mt-4 min-h-11 w-full border border-copper font-display text-parchment sm:w-auto sm:px-6" onClick={() => { setHeart("random"); setGlobal("random"); }}>
            Random — heart and doom
          </button>
          <button type="button" className="mt-6 min-h-11 w-full bg-copper font-display tracking-wide text-ink sm:w-auto sm:px-8" onClick={start}>
            Create the investigators
          </button>
        </div>
      </main>
    );
  }

  if (game.screen === "create" && game.draft) {
    return <Create game={game} go={go} stars={stars} setStars={setStars} tossing={tossCreate} onAskCancel={() => setTossCreate(true)} onKeep={() => setTossCreate(false)} onDiscard={cancelDraft} onReturnSlots={() => setView("slots")} />;
  }

  if (game.screen === "epilogue" && game.result) {
    const res = game.result;
    const plateId = res.plateId ?? (res.defeat ? "ending-breach" : res.veil ? "ending-triumph" : "ending-pyrrhic");
    const endingTagline = res.tagline ?? (res.tier ? ENDING_TAGLINES[res.tier] : undefined);
    const seasonPlate = game.season ? SEASON_PLATE_ID[game.season] : undefined;
    return (
      <main className="min-h-screen overflow-x-clip px-3 py-8">
        <div className="mx-auto max-w-2xl">
          <figure data-ending-plate={plateId} className="mb-5 overflow-hidden border border-copper/40 bg-ink">
            <img
              src={`/plates/${plateId}.jpg`}
              alt={WAVE_A_PLATE_ALT[plateId] ?? ""}
              className="block aspect-[16/9] w-full object-cover"
            />
          </figure>
          <div className="lh-lantern-halo mx-auto mb-4 flex w-fit justify-center">
            <Asset3D
              src={res.tier === "triumph" || res.tier === "pyrrhic" || res.veil ? "/assets/3d/gas-lantern-lit.webp" : "/assets/3d/gas-lantern-low.webp"}
              alt="Watchman's gas-lantern"
              asset="gas-lantern"
              className="h-24 w-auto sm:h-32"
            />
          </div>
          <p className="font-display text-xs tracking-[0.32em] text-copper">{res.kicker ?? (res.defeat ? "THE STARS ARE RIGHT" : res.veil ? "THE VEIL HOLDS" : "THE NINTH NIGHT")}</p>
          <h1 className="mt-2 font-display text-4xl text-parchment">{res.title ?? (res.defeat ? "London Goes Dark" : "The Lantern Held")}</h1>
          {endingTagline ? (
            <p className="mt-2 font-display text-lg text-copper" data-ending-tagline={res.tier ?? ""}>{endingTagline}</p>
          ) : null}
          {res.reason.trim() ? (
            <p className="mt-3 italic text-parchment-dim">{readLedger(res.reason.trim())}</p>
          ) : null}
          <div className="mt-6 space-y-4">
            {res.scores
              .slice()
              .sort((a, b) => b.total - a.total)
              .map((s) => {
                const pl = game.players.find((p) => p.id === s.playerId);
                return (
                  <article key={s.playerId} className="parchment break-words p-4 text-base leading-snug text-ink">
                    {pl && portraitFor(pl.professionId, pl.portraitVariant) ? (
                      <img src={portraitFor(pl.professionId, pl.portraitVariant)} alt={portraitAltFor(pl.professionId, pl.portraitVariant)} className="mb-3 aspect-[3/4] h-28 w-20 object-cover object-top" />
                    ) : null}
                    <h2 className="font-display text-2xl">{pl?.name}</h2>
                    {res.crownPlayerId && s.playerId === res.crownPlayerId ? (
                      <p className="mt-2 inline-block border border-copper px-2 py-1 font-display text-xs tracking-[0.16em] text-copper" aria-label="First Chronicler of the Veil">FIRST CHRONICLER OF THE VEIL</p>
                    ) : null}
                    <p className="mt-3 font-display text-base tracking-[0.16em]">DEEDS</p>
                    <ul className="mt-1 text-base leading-snug" data-vp-breakdown="">
                      {s.rows.length === 0 ? (
                        <li className="flex justify-between gap-3">
                          <span>No deeds</span>
                          <span>0</span>
                        </li>
                      ) : null}
                      {s.rows.map((r) => (
                        <li key={r.label} className="flex justify-between gap-3">
                          <span>{readLedger(r.label)}</span>
                          <span>{r.vp > 0 ? `+${r.vp}` : r.vp < 0 ? `−${Math.abs(r.vp)}` : r.vp}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 border-t border-copper pt-3 font-display text-xl" data-vp-rule="" data-final-vp={String(s.total)}>{s.total} Deeds</p>
                    <p data-ending-deeds="" className="mt-1 text-sm">Personal Deeds {pl?.vp ?? s.total} · Milestones {pl ? unlockedDeedTiers(pl).map((on, i) => on ? [10, 20, 30][i] : null).filter(Boolean).join("/") || "none" : "none"} · Total {s.total}</p>
                    <p className="mt-1 font-display text-3xl italic leading-tight" data-final-rank="">{s.rank === "Survived, but the fog remembers you" ? "Survivor" : s.rank}</p>
                    <div className="mt-3 flex justify-end">
                      <Asset3D src="/assets/3d/wax-seal.webp" alt="Dark-wax seal" asset="wax-seal" className="h-10 w-10 sm:h-12 sm:w-12" />
                    </div>
                  </article>
                );
              })}
          </div>
          <aside data-this-run="" className="mt-6 break-words border border-copper/50 p-4 text-base leading-snug">
            <p className="font-display text-base tracking-[0.22em] text-copper">THIS RUN</p>
            {seasonPlate ? <ThisRunSeasonPlate plateId={seasonPlate} /> : null}
            <p className="mt-2 text-base text-parchment">{IMP_BY_ID[game.heartId]?.name ?? "A heart in London"}. {IMP_BY_ID[game.globalId]?.name ?? "A doom abroad"}.</p>
            {game.season ? <p data-season-stamp="" className="mt-2 text-base text-parchment">{seasonStamp(game.season)}</p> : null}
            {game.players.map((pl) => {
              const calling = PROF_BY_ID[pl.professionId]?.name ?? pl.professionId;
              const past = BACKSTORIES.find((b) => b.id === pl.pastId)?.name ?? "No past";
              const named = pl.traits.map((id) => TRAITS.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t);
              const boons = named.filter((t) => t.kind === "boon").map((t) => t.name);
              const banes = named.filter((t) => t.kind !== "boon").map((t) => t.name);
              return (
                <p key={pl.id} className="mt-2 text-base text-parchment">
                  {pl.name} · {calling} · {past}
                  <span className="mt-1 block">Boons: {boons.join(", ") || "none"}. Banes: {banes.join(", ") || "none"}.</span>
                </p>
              );
            })}
            <p className="mt-2 text-base text-parchment">Day {game.day}. Terror {game.terror}.</p>
          </aside>
          {chronLines(game).length ? (
            <aside data-chronicle="" className="mt-6 break-words border border-copper/50 p-4 text-base leading-snug">
              <p className="font-display text-base tracking-[0.22em] text-copper">CHRONICLE</p>
              {chronLines(game).map((line) => (
                <p key={line} className="mt-2 text-base text-parchment">{readLedger(line)}</p>
              ))}
            </aside>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {res.defeat ? (
              <button type="button" className="min-h-11 bg-copper px-4 font-display text-ink" onClick={startNew}>
                Start a new game
              </button>
            ) : null}
            <button type="button" className={`min-h-11 px-4 font-display ${res.defeat ? "border border-line text-parchment" : "bg-copper text-ink"}`} onClick={saveAndReturn}>
              Leave the table
            </button>
          </div>
        </div>
      </main>
    );
  }

  return <Play game={game} go={go} retire={retire} saveAndReturn={saveAndReturn} version={VER} saveNote={saveError} onSaveTest={runSaveTest} />;
}

function slotLine(rec: SlotRec) {
  const g = rec?.game;
  if (!g) return "";
  const name = g.players.map((p) => shownName(p.professionId, p.name)).filter(Boolean).join(", ") || "Unnamed";
  const act = g.act ?? (g.day <= 3 ? 1 : g.day <= 6 ? 2 : 3);
  const versionBit = missingDisplayVersion(g.displayVersion) || g.displayVersion === VER ? "" : ` · v${g.displayVersion}`;
  return `${name} · Day ${g.day} · Act ${act}${versionBit} · ${whenPlayed(rec!.savedAt)}`;
}

function DiscardAsk({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="mt-3 border border-copper p-3 text-left">
      <p>Discard this investigator?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment" onClick={onNo}>No</button>
        <button type="button" className="min-h-11 bg-copper px-3 font-display text-ink" onClick={onYes}>Yes</button>
      </div>
    </div>
  );
}

function SlotBoard({
  slots,
  notes,
  drafts,
  dropped,
  warn,
  viewing,
  tossSlot,
  onView,
  onContinue,
  onNew,
  onAsk,
  onCancel,
  onOverwrite,
  onDelete,
  onResume,
  onDiscardAsk,
  onDiscardYes,
  onDiscardNo,
  onBack,
}: {
  slots: SlotRec[];
  notes: (string | null)[];
  drafts: (DraftHold | null)[];
  dropped: (string | null)[];
  warn: Warn;
  viewing: number | null;
  tossSlot: number | null;
  onView: (n: number | null) => void;
  onContinue: (n: number) => void;
  onNew: (n: number) => void;
  onAsk: (kind: "overwrite" | "delete", index: number) => void;
  onCancel: () => void;
  onOverwrite: (n: number) => void;
  onDelete: (n: number) => void;
  onResume: (n: number) => void;
  onDiscardAsk: (n: number) => void;
  onDiscardYes: (n: number) => void;
  onDiscardNo: () => void;
  onBack: () => void;
}) {
  return (
    <div className="mt-8 text-left">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-3xl text-parchment">Save slots</h2>
        <button type="button" className="min-h-11 text-sm text-parchment-dim" onClick={onBack}>Back</button>
      </div>
      <p className="mt-3 text-parchment-dim">{SLOT_HINT}</p>
      <div className="mt-4 grid gap-3">
        {slots.map((rec, i) => {
          const old = !!rec && !missingDisplayVersion(rec.game.displayVersion) && !loadableVersion(rec.game.displayVersion);
          const asking = warn && warn.index === i ? warn : null;
          const draft = drafts[i];
          const draftOnly = !rec && !!draft;
          return (
            <article key={i} className="border border-line p-3">
              <div className="flex items-start gap-3">
                {rec?.game.players[0] && portraitFor(rec.game.players[0].professionId, rec.game.players[0].portraitVariant) ? (
                  <img src={portraitFor(rec.game.players[0].professionId, rec.game.players[0].portraitVariant)} alt={portraitAltFor(rec.game.players[0].professionId, rec.game.players[0].portraitVariant)} className="aspect-[3/4] h-16 w-12 shrink-0 object-cover object-top" />
                ) : null}
                <p className="font-display text-lg text-parchment">{rec ? filledSlotLine(i + 1, slotLine(rec)) : draftOnly ? draftSlotLine(i + 1, PROF_BY_ID[draft?.game.draft?.professionId ?? ""]?.name) : `Slot ${i + 1} · empty`}</p>
              </div>
              {rec && draft ? <p data-draft-waiting="" className="mt-1 text-sm italic text-parchment-dim">Draft waiting</p> : null}
              {dropped[i] ? <p data-smuggler-draft="" className="mt-2 text-parchment">{dropped[i]}</p> : null}
              {notes[i] ? <p data-unreadable="" className="mt-2 text-parchment">{notes[i]}</p> : null}
              {viewing === i && rec ? (
                <p className="mt-2 text-sm text-parchment-dim">
                  Terror {rec.game.terror}. {rec.game.phase}. {old ? "This save is from an older version and cannot be continued." : "The lamp is where you left it."}
                </p>
              ) : null}
              {asking?.kind === "overwrite" && rec ? <p className="mt-2">{overwriteLine(rec.game.players.map((p) => shownName(p.professionId, p.name)).filter(Boolean).join(", ") || "Unnamed", rec.game.act ?? (rec.game.day <= 3 ? 1 : rec.game.day <= 6 ? 2 : 3), i + 1)}</p> : null}
              {asking?.kind === "delete" ? <p className="mt-2">{TITLE_DELETE}</p> : null}
              {draftOnly && tossSlot === i ? <p className="mt-2">Discard this investigator?</p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {asking ? (
                  <>
                    <button type="button" className="min-h-11 border border-copper px-3 font-display text-parchment" onClick={onCancel}>Cancel</button>
                    {asking.kind === "overwrite" ? <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment-dim" onClick={() => onOverwrite(i)}>Overwrite</button> : null}
                    {asking.kind === "delete" ? <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment-dim" onClick={() => onDelete(i)}>Delete</button> : null}
                  </>
                ) : draftOnly && tossSlot === i ? (
                  <>
                    <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment" onClick={onDiscardNo}>No</button>
                    <button type="button" className="min-h-11 bg-copper px-3 font-display text-ink" onClick={() => onDiscardYes(i)}>Yes</button>
                  </>
                ) : rec ? (
                  <>
                    <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment" onClick={() => onView(viewing === i ? null : i)}>View</button>
                    {old || !playable(rec) ? null : <button type="button" className="min-h-11 bg-copper px-3 font-display text-ink" onClick={() => onContinue(i)}>Continue</button>}
                    <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment-dim" onClick={() => onAsk("overwrite", i)}>Overwrite</button>
                    <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment-dim" onClick={() => onAsk("delete", i)}>Delete</button>
                  </>
                ) : draftOnly ? (
                  <>
                    <button type="button" className="min-h-11 border border-copper px-3 font-display text-parchment" onClick={() => onResume(i)}>Resume</button>
                    <button type="button" className="min-h-11 border border-line px-3 font-display text-parchment-dim" onClick={() => onDiscardAsk(i)}>Discard</button>
                  </>
                ) : (
                  <button type="button" className="min-h-11 bg-copper px-3 font-display text-ink" onClick={() => onNew(i)}>New</button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function DoomCol({
  title,
  items,
  picked,
  onPick,
}: {
  title: string;
  items: { id: string; name: string; epithet: string }[];
  picked: string;
  onPick: (id: string) => void;
}) {
  return (
    <div>
      <p className="font-display text-sm tracking-[0.18em] text-copper">{title.toUpperCase()}</p>
      <div className="mt-2 grid gap-2">
        {items.map((d) => (
          <button key={d.id} type="button" onClick={() => onPick(d.id)} className={`min-h-11 border px-3 py-2 text-left ${picked === d.id ? "border-copper bg-panel-2" : "border-line"}`}>
            <span className="font-display text-parchment">{d.name}</span>
            <span className="mt-0.5 block text-sm text-parchment-dim">{d.epithet}</span>
          </button>
        ))}
        <button type="button" onClick={() => onPick("random")} className={`min-h-11 border px-3 py-2 text-left ${picked === "random" ? "border-copper bg-panel-2" : "border-line"}`}>
          <span className="font-display text-parchment">Random</span>
          <span className="mt-0.5 block text-sm text-parchment-dim">A scenario you have not just played, when another remains.</span>
        </button>
      </div>
    </div>
  );
}

function LockMark() {
  return (
    <span title="No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher." className="ml-1 inline-flex align-middle text-copper" aria-label="No Boons for a Primary this Calling starts at 7 or higher, or a skill it starts at 3 or higher.">
      <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
        <rect x="2.2" y="5.2" width="7.6" height="5.2" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M3.6 5.2V3.6a2.4 2.4 0 0 1 4.8 0V5.2" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    </span>
  );
}

const PORTRAIT_WAIT = "#e7d7bc";
const portraitSeen = new Set<string>();
function Step1HeroPortrait({ id, variant, alt }: { id: string; variant: 1 | 2 | 3; alt: string }) {
  const thumb = portraitThumbFor(id, variant);
  const original = portraitFor(id, variant);
  const [src, setSrc] = useState(thumb);
  useEffect(() => {
    setSrc(thumb);
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (live) setSrc(original);
    };
    img.onerror = () => {
      if (live) setSrc(thumb);
    };
    img.src = original;
    return () => {
      live = false;
    };
  }, [id, variant, thumb, original]);
  return <img src={src} alt={alt} loading="eager" decoding="async" className="lh-step1-portrait aspect-[3/4] w-full object-cover object-top" />;
}

function fallbackThumb(e: { currentTarget: HTMLImageElement }, original: string) {
  const img = e.currentTarget;
  if (img.dataset.thumbFallback === "1") return;
  img.dataset.thumbFallback = "1";
  img.src = original;
}

function usePortraitReady(src: string) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(portraitSeen.has(src));
  }, [src]);
  const note = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) {
      portraitSeen.add(src);
      setReady(true);
    }
  };
  return {
    ready,
    ref: note,
    onLoad: () => {
      portraitSeen.add(src);
      setReady(true);
    },
    style: ready ? undefined : { background: PORTRAIT_WAIT },
  };
}

function CallingPortrait({ id, variant }: { id: string; variant?: 1 | 2 | 3 }) {
  const src = portraitFor(id, variant);
  const shot = usePortraitReady(src ?? "");
  if (!src) return null;
  return (
    <span className="lh-cabinet aspect-[3/4] h-28 w-20 shrink-0 overflow-hidden" style={shot.style}>
      <img ref={shot.ref} src={src} alt={portraitAltFor(id, variant)} loading="lazy" decoding="async" fetchPriority="high" onLoad={shot.onLoad} className="h-full w-full object-cover object-top" />
    </span>
  );
}

function useMourningReady(src: string) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(false);
  }, [src]);
  const finish = (img: HTMLImageElement) => {
    const show = () => {
      if (img.naturalWidth > 0) setReady(true);
    };
    if (typeof img.decode === "function") void img.decode().then(show, show);
    else show();
  };
  return {
    style: ready ? undefined : { background: PORTRAIT_WAIT },
    imgStyle: ready ? undefined : { opacity: 0 },
    ref: (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) finish(img);
    },
    onLoad: (e: { currentTarget: HTMLImageElement }) => finish(e.currentTarget),
  };
}

function MourningCard({ id, variant, onChangeVariant }: { id: string; variant?: 1 | 2 | 3; onChangeVariant?: (v: 1 | 2 | 3) => void }) {
  const current = normalizePortraitVariant(id, variant);
  const total = PORTRAIT_VARIANTS[id]?.length ?? 1;
  const src = portraitFor(id, current);
  const [open, setOpen] = useState(false);
  const thumb = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  const shot = useMourningReady(src ?? "");
  const wide = useMourningReady(src ?? "");
  const close = () => {
    restore.current = true;
    setOpen(false);
  };
  useEffect(() => {
    if (!open) {
      if (!restore.current) return;
      restore.current = false;
      thumb.current?.focus();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      e.stopPropagation();
      restore.current = true;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!src) return null;
  const alt = portraitAltFor(id, current);
  const cycle = (dir: -1 | 1) => {
    if (!onChangeVariant || total <= 1) return;
    const next = ((((current - 1 + dir) % total) + total) % total) + 1;
    playSfx("page");
    onChangeVariant(next as 1 | 2 | 3);
  };
  return (
    <>
      <button ref={thumb} type="button" className="lh-cabinet mx-auto mt-4 block aspect-[3/4] h-44 w-32 overflow-hidden p-0" style={shot.style} onClick={() => setOpen(true)} aria-label={`Inspect full portrait of ${PROF_BY_ID[id]?.name ?? "investigator"}, Portrait ${current === 1 ? "I" : current === 2 ? "II" : "III"}`}>
        <img ref={shot.ref} src={src} alt={alt} loading="eager" fetchPriority="high" onLoad={shot.onLoad} className="h-full w-full object-cover object-top" style={shot.imgStyle} />
      </button>
      <button type="button" className="mt-2 min-h-11 w-full border border-line px-3 font-display text-sm text-parchment" onClick={() => setOpen(true)}>
        Inspect Full Portrait
      </button>
      {onChangeVariant ? (
        <div className="mt-2 flex items-center justify-center gap-3">
          <button type="button" aria-label="Previous portrait" disabled={total <= 1} className="min-h-11 min-w-11 border border-line px-3 font-display text-lg disabled:opacity-40" onClick={() => cycle(-1)}>
            ‹
          </button>
          <p className="text-center text-sm">Portrait {current === 1 ? "I" : current === 2 ? "II" : "III"} / {total === 3 ? "III" : total}</p>
          <button type="button" aria-label="Next portrait" disabled={total <= 1} className="min-h-11 min-w-11 border border-line px-3 font-display text-lg disabled:opacity-40" onClick={() => cycle(1)}>
            ›
          </button>
        </div>
      ) : null}
      {open ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={close}>
          <figure className="lh-cabinet lh-cabinet-lg lh-mat-dark w-full max-w-[18rem]" style={wide.style} onClick={(e) => e.stopPropagation()}>
            <img ref={wide.ref} src={src} alt={alt} loading="eager" fetchPriority="high" onLoad={wide.onLoad} style={wide.imgStyle} onClick={close} />
            <figcaption data-lightbox-caption="" className="mt-2 px-3 pb-2 pt-3 text-center text-sm font-medium leading-snug text-[#1f1a16]">
              {PROF_BY_ID[id]?.name ?? "Investigator"} · Portrait {current === 1 ? "I" : current === 2 ? "II" : "III"}
              {alt ? <span className="mt-1 block">{alt}</span> : null}
            </figcaption>
            <figcaption className="px-3 pb-4 pt-2 text-center" style={{ lineHeight: 1.4 }}>
              {onChangeVariant ? (
                <div className="mb-2 flex items-center justify-center gap-3">
                  <button type="button" aria-label="Previous portrait" className="min-h-11 min-w-11 border border-line px-3 font-display text-lg" onClick={() => cycle(-1)}>‹</button>
                  <span className="text-sm">Portrait {current === 1 ? "I" : current === 2 ? "II" : "III"}</span>
                  <button type="button" aria-label="Next portrait" className="min-h-11 min-w-11 border border-line px-3 font-display text-lg" onClick={() => cycle(1)}>›</button>
                </div>
              ) : null}
              <button type="button" className="min-h-11 w-full font-display text-xs tracking-[0.22em] text-parchment" onClick={close}>
                Close
              </button>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}

function LetterLines({ prof, className, ink, passives }: { prof: { strength: { id: string; text: string }; weakness: { text: string }; passives?: { id: string; name: string; text: string }[] }; className?: string; ink?: boolean; passives?: boolean }) {
  const named = prof.strength.id === "s_journal_xp";
  const label = ink ? "text-ink" : "text-copper";
  return (
    <>
      {passives
        ? (prof.passives ?? []).map((x) => (
            <p key={x.id} className={className}>
              <span className={label}>{x.name}.</span> {x.text}
            </p>
          ))
        : null}
      <p className={className}>
        <span className={label}>Strength.</span> {named ? <span className={label}>Material for the book. </span> : null}
        {prof.strength.text}
      </p>
      <p className={className}>
        <span className={label}>Weakness.</span> {prof.weakness.text}
      </p>
    </>
  );
}

function pastShown(b: { id: string }, profId: string | null | undefined, text: string) {
  if (profId === "barrister" && b.id === "peer") return text.replace("Starts with: Letter of Introduction", "Starts with: Hansom Pass (in place of the Letter you already carry).");
  return text;
}

function CallingStarts({ id }: { id: string }) {
  return (
    <>
      {id === "surgeon" ? <p>Starts with: Surgeon's Kit</p> : null}
      {id === "inspector" ? <p>Starts with: Hansom Pass</p> : null}
      {id === "darling" || id === "barrister" ? <p>Starts with: Letter of Introduction</p> : null}
      {id === "apothecary" || id === "novelist" ? <p>Starts with: Laudanum Vial</p> : null}
      {id === "apothecary" ? <p>Starts with: 2 Reagents</p> : null}
      {id === "captain" ? <p>Starts with: Pocket Compass</p> : null}
      {id === "smuggler" ? <p>Starts with: Ship's Brandy</p> : null}
      {id === "scholar" ? <p>Starts with: 1 Arcane Evidence</p> : null}
      {id === "medium" || id === "siren" ? <p>Starts with: Smelling Salts</p> : null}
      {id === "vicar" ? <p>Starts with: Holy Water</p> : null}
      {id === "reporter" || id === "antiquarian" ? <p>Starts with: Bull's-Eye Lantern</p> : null}
      {id === "aristocrat" ? <p>Starts with: Sword-Cane</p> : null}
      {id === "occultist" ? <p>Starts with: Chalk & Salt</p> : null}
      {id === "occultist" ? <p>Starts with: 2 Reagents</p> : null}
    </>
  );
}

const ROMAN: Record<1 | 2 | 3, string> = { 1: "I", 2: "II", 3: "III" };

type CircleFilter = "all" | "beginner" | CallingCircle;
type StarFilter = 0 | 1 | 2 | 3;

const STEPS: readonly { id: "calling" | "past" | "temper" | "train" | "confirm"; roman: string; label: string }[] = [
  { id: "calling", roman: "I", label: "Calling & Portrait" },
  { id: "past", roman: "II", label: "Name & Past" },
  { id: "temper", roman: "III", label: "Boons & Banes" },
  { id: "train", roman: "IV", label: "Training" },
  { id: "confirm", roman: "V", label: "Casebook Folio" },
];

const NAME_BANK = [
  "Eleanor Voss", "Thomas Wren", "Clara Harrow", "Edmund Pike", "Margaret Ellison",
  "Julian Crowe", "Harriet Bell", "Samuel Rook", "Ada Fenwick", "Nathaniel Quill",
];

function romanOf(v?: 1 | 2 | 3) {
  return ROMAN[normalizePortraitVariant(undefined, v)] ?? "I";
}

function TitleAudioCue() {
  const packed = useSyncExternalStore(
    subscribeAudio,
    () => {
      const p = getAudioPrefs();
      return `${p.sound ? 1 : 0}${p.music ? 1 : 0}${isAudioRunning() ? 1 : 0}`;
    },
    () => "110",
  );
  if (packed[0] === "1" && packed[1] === "1" && packed[2] !== "1") {
    return <p data-audio-wake-cue="" className="mt-1 text-center text-xs italic text-[#cbbca4]">Click anywhere for music</p>;
  }
  return null;
}

function Create({ game, go, stars, setStars, tossing, onAskCancel, onKeep, onDiscard, onReturnSlots }: { game: Game; go: (fn: (g: Game) => Game) => void; stars: boolean; setStars: (v: boolean) => void; tossing: boolean; onAskCancel: () => void; onKeep: () => void; onDiscard: () => void; onReturnSlots: () => void }) {
  void stars;
  void setStars;
  const d = game.draft as Draft;
  const step = normalizeDraftStep(d);
  const prof = d.professionId ? PROF_BY_ID[d.professionId] : undefined;
  const offers = heirOffers(game);
  const taken = new Set(game.players.map((p) => p.professionId));
  const pool = PROFESSIONS.filter((p) => !taken.has(p.id));
  const dealt =
    game.playerCount >= 3
      ? shuffle((game.seed + game.createIndex * 97) >>> 0, pool.map((p) => p.id)).arr.slice(0, 3)
      : pool.map((p) => p.id);
  const shown = (offers ? [...offers] : game.playerCount >= 3 ? dealt : pool.map((p) => p.id))
    .map((id) => PROF_BY_ID[id])
    .filter((p): p is NonNullable<typeof p> => !!p);

  const [circleFilter, setCircleFilter] = useState<CircleFilter>("all");
  const [starFilter, setStarFilter] = useState<StarFilter>(0);
  const [mobileTemperTab, setMobileTemperTab] = useState<"boons" | "banes" | "summary">("boons");
  const [seasonDrawerOpen, setSeasonDrawerOpen] = useState(false);
  const [editingFolioName, setEditingFolioName] = useState(false);
  const [folioNameDraft, setFolioNameDraft] = useState(d.name);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const hideFilters = !!offers || game.playerCount >= 3;
  const filteredCallings = shown.filter((p) => {
    if (hideFilters) return true;
    if (circleFilter === "beginner" && !p.star) return false;
    if (circleFilter !== "all" && circleFilter !== "beginner" && circleOf(p.id) !== circleFilter) return false;
    if (starFilter !== 0 && callingStars(p.id) !== starFilter) return false;
    return true;
  });
  const activeProf = prof ?? filteredCallings[0] ?? shown[0];
  const activeVariant = normalizePortraitVariant(activeProf?.id, d.professionId === activeProf?.id ? d.portraitVariant : 1);
  const roman = ROMAN[activeVariant];
  const cabinet = isCabinet(d.professionId);
  const pickedTraits = d.traitIds.map((id) => TRAITS.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t);
  const boons = pickedTraits.filter((t) => t.kind === "boon");
  const banes = pickedTraits.filter((t) => t.kind === "bane");
  const boonBands = boons.map((b) => (b.band === 2 ? "II" : "I")).join(" + ") || "—";
  const baneBands = banes.map((b) => (b.band === 2 ? "II" : "I")).join(" + ") || "—";
  const agreed = cabinetReady(d.professionId, d.traitIds);
  const temperOk = cabinet ? agreed : d.traitIds.length === 2 && boons.length >= 1 && banes.length >= 1;
  const successor = game.flags.includes("heir");
  const fallen = successor ? game.players[game.createIndex] : undefined;
  const seated = !successor && game.players.length >= game.playerCount && Object.keys(game.sites).length === 0;
  const ready = (!!d.professionId && !!d.backId && temperOk) || seated;
  const season = seasonCard(game.season ?? previewSeason(game));
  const london = IMP_BY_ID[game.heartId];
  const abroad = IMP_BY_ID[game.globalId];
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const hideCircle = hideFilters;

  useEffect(() => {
    const id = activeProf?.id;
    if (!id) return;
    const preloadOthers = () => {
      for (const v of [1, 2, 3] as const) {
        const src = portraitThumbFor(id, v);
        if (!src || portraitSeen.has(src)) continue;
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    };
    const start = () => {
      if (typeof requestIdleCallback === "function") requestIdleCallback(() => preloadOthers());
      else window.setTimeout(preloadOthers, 0);
    };
    const eager = Array.from(document.querySelectorAll("[data-cc-eager-portrait]")) as HTMLImageElement[];
    if (!eager.length) {
      start();
      return;
    }
    let left = eager.length;
    const done = () => {
      left -= 1;
      if (left <= 0) start();
    };
    eager.forEach((img) => {
      if (img.complete) done();
      else {
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }
    });
    return () => {
      eager.forEach((img) => {
        img.removeEventListener("load", done);
        img.removeEventListener("error", done);
      });
    };
  }, [activeProf?.id, activeVariant]);

  const selectCalling = (id: string) => go((g) => draftProf(g, id));
  const selectPortrait = (id: string, v: 1 | 2 | 3) => {
    go((g) => {
      const next = g.draft?.professionId === id ? g : draftProf(g, id);
      return draftPortrait(next, v);
    });
  };
  const suggestName = () => {
    const current = d.name.trim();
    const poolNames = [activeProf?.sample, ...NAME_BANK].filter((n): n is string => !!n);
    const next = poolNames.find((n) => n !== current) ?? poolNames[0] ?? "";
    const idx = poolNames.indexOf(current);
    const pickName = idx >= 0 ? poolNames[(idx + 1) % poolNames.length]! : next;
    go((g) => draftName(g, pickName));
  };

  const folioPast = BACKSTORIES.find((b) => b.id === d.backId);
  const liveStats = (["INT", "WIL", "STR", "PER", "CHA"] as const).map((k) => {
    const n = (activeProf?.stats[k] ?? 0) + (folioPast?.mods[k] ?? 0);
    return `${k} ${n}`;
  }).join(" · ");

  const dossier = activeProf ? (
    <aside className="border border-line bg-panel-2 p-3">
      <div className="lh-mat-dark mx-auto w-28">
        <img src={portraitThumbFor(activeProf.id, activeVariant)} alt={portraitAltFor(activeProf.id, activeVariant)} loading="eager" decoding="async" fetchPriority="high" onError={(e) => fallbackThumb(e, portraitFor(activeProf.id, activeVariant))} className="lh-cc-portrait aspect-[3/4] w-full object-cover object-top" />
      </div>
      <p className="mt-2 text-center text-sm text-[var(--cc-ink-mid,#dfd2be)]">Portrait {roman}</p>
      <p className="mt-2 font-display text-lg text-parchment">{d.name.trim() || activeProf.sample}</p>
      <p className="text-sm text-parchment-dim">{activeProf.name}</p>
      <p className="mt-2 text-sm text-parchment-dim">{liveStats}</p>
    </aside>
  ) : null;

  const bandHint = agreed
    ? "✓ THE BANDS AGREE"
    : !boons.length || !banes.length
      ? "Pick at least 1 Boon and 1 matching Bane"
      : boons.some((b) => b.band === 2) && !banes.some((b) => b.band === 2)
        ? "Add a Band II Bane to balance your Band II Boon"
        : "Banes must match or exceed Boons";

  const traitCard = (id: string) => {
    const t = TRAITS.find((x) => x.id === id);
    if (!t) return null;
    const on = d.traitIds.includes(id);
    const reason = traitDisableReason(d.professionId, d.traitIds, id);
    const focus = (t.names ?? []).map((n) => n.stat ?? n.skill).filter(Boolean).join(", ");
    return (
      <button key={id} type="button" onClick={() => go((g) => draftTrait(g, id))} className={`min-h-11 border p-3 text-left ${on ? "border-copper bg-panel-2" : "border-[#5b5044]"}`}>
        <span className="font-display text-lg text-parchment">{t.name}</span>
        <span className="ml-2 text-xs uppercase tracking-widest text-copper">{bandWord(t.band)} · {t.kind}</span>
        {focus ? <span className="ml-2 text-xs text-[#cbbca4]">{focus}</span> : null}
        <span className="mt-1 block text-sm text-[#dfd2be]">{t.text}</span>
        {reason ? <span className="mt-1 block text-sm italic text-[#cbbca4]">{reason}</span> : null}
      </button>
    );
  };

  return (
    <main className="lh-cc-shell min-h-screen px-3 py-6">
      <div className="mx-auto max-w-6xl">
        <p className="font-display text-xs tracking-[0.28em] text-copper">
          {successor ? "A SUCCESSOR" : `INVESTIGATOR ${game.players.length + 1} OF ${game.playerCount}`}
        </p>
        <div className="mt-3 hidden flex-wrap items-center gap-2 sm:flex">
          {STEPS.map((item, i) => {
            const locked = successor && !d.backId && (item.id === "temper" || item.id === "train" || item.id === "confirm");
            const active = step === item.id;
            const done = i < stepIndex;
            return (
              <button key={item.id} type="button" disabled={locked} className={`min-h-11 border px-3 font-display text-sm disabled:opacity-35 ${active ? "border-copper text-[#efe6d6] underline decoration-copper underline-offset-4" : done ? "border-[#5b5044] bg-[#d6c7b0] text-[#1f1a16]" : "border-[#5b5044] bg-[#cbbca4] text-[#1f1a16]"}`} onClick={() => go((g) => draftStep(g, item.id))}>
                {item.roman}. {item.label}{done ? " ✓" : ""}
              </button>
            );
          })}
        </div>
        <div className="sticky top-0 z-20 mt-3 flex items-center justify-end border border-[#5b5044] bg-[#141210] px-3 py-2 sm:hidden">
          <div className="flex gap-1" aria-hidden="true">
            {STEPS.map((item, i) => (
              <i key={item.id} className={`inline-block h-2 w-2 rounded-full ${i <= stepIndex ? "bg-copper" : "bg-[#5b5044]"}`} />
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {successor || Object.keys(game.sites ?? {}).length > 0 ? null : (
            <>
              <button type="button" className="min-h-11 px-3 font-display text-sm text-parchment-dim" onClick={onAskCancel}>Cancel</button>
              <button type="button" className="min-h-11 px-3 font-display text-sm text-parchment-dim" onClick={onReturnSlots}>Back to Save slots (keep draft)</button>
            </>
          )}
        </div>
        {tossing ? <DiscardAsk onNo={onKeep} onYes={onDiscard} /> : null}

        {(() => {
          const back =
            step === "past" ? { label: "← Calling & Portrait", to: "calling" as const }
            : step === "temper" ? { label: "← Name & Past", to: "past" as const }
            : step === "train" ? { label: "← Boons & Banes", to: "temper" as const }
            : step === "confirm" ? { label: "← Edit Training", to: "train" as const }
            : null;
          const cta =
            step === "calling" ? "Continue to Name & Past →"
            : step === "past" ? "Continue to Boons & Banes →"
            : step === "temper" ? "Continue to Training →"
            : step === "train" ? "Continue to Casebook Folio →"
            : successor ? "Take up the coat"
            : game.players.length + 1 < game.playerCount ? `Seat Investigator ${game.players.length + 1}`
            : "Begin the First Dawn";
          const enabled =
            step === "calling" ? !!d.professionId
            : step === "past" ? !!d.backId
            : step === "temper" ? temperOk
            : step === "train" ? true
            : ready;
          const reason = !enabled
            ? step === "calling" ? "Choose a Calling to continue"
            : step === "past" ? "Choose a Past to continue"
            : step === "temper" ? bandHint
            : "Complete earlier steps"
            : "";
          const advance = () => {
            if (step === "confirm") {
              playSfx("ink");
              go(confirmInvestigator);
              return;
            }
            const next = step === "calling" ? "past" : step === "past" ? "temper" : step === "temper" ? "train" : "confirm";
            go((g) => draftStep(g, next));
          };
          return (
            <div data-cc-top-bar="" className="sticky top-0 z-30 mt-3 border border-copper/50 bg-[#141210]/95 px-3 py-2.5 shadow-md backdrop-blur-sm">
              <div className="flex flex-col gap-2 sm:flex sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="flex items-center justify-between gap-2 sm:justify-start">
                  <p className="font-display text-sm text-[#efe6d6]">{STEPS[stepIndex]?.roman} / V · {STEPS[stepIndex]?.label}</p>
                  {back ? (
                    <button type="button" className="lh-btn-secondary min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => go((g) => draftStep(g, back.to))}>
                      {back.label}
                    </button>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  {reason ? <p className="hidden text-xs italic text-[#cbbca4] sm:block">{reason}</p> : null}
                  <button type="button" data-cc-primary-cta="" disabled={!enabled} className="lh-btn-primary min-h-11 w-full bg-copper px-5 font-display text-sm tracking-wide text-ink disabled:opacity-40 sm:w-auto" onClick={advance}>
                    {cta}
                  </button>
                  {reason ? <p className="text-xs italic text-[#cbbca4] sm:hidden">{reason}</p> : null}
                </div>
              </div>
            </div>
          );
        })()}

        {step === "calling" ? (
          <section className="mt-6 pb-24 lg:pb-0">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl text-[#f4ece0]">Choose Your Calling</h1>
                <p className="mt-1 italic text-[#cbbca4]">Choose your Calling & portrait before opening the dossier — Beginner highlights the clearest starting paths.</p>
              </div>
              <p className="text-sm text-[#dfd2be]">21 Callings · 3 Portraits Each</p>
            </div>
            {offers ? <p className="mt-3 font-display text-parchment">Choose the heir's Calling from the two paths left open.</p> : null}
            {!hideCircle ? (
              <>
                <div className="lh-circle-strip-wrap mt-4">
                  <div className="lh-circle-strip flex flex-wrap gap-2">
                    {([
                      ["all", "All (21)"],
                      ["beginner", "Beginner (10)"],
                      ...CALLING_CIRCLES.map((c) => [c.id, `${c.label} (7)`] as const),
                    ] as const).map(([id, label]) => (
                      <button key={id} type="button" className={`min-h-11 border px-3 font-display text-sm ${circleFilter === id ? "border-copper text-[#efe6d6]" : "border-[#5b5044] text-[#cbbca4]"}`} onClick={() => setCircleFilter(id as CircleFilter)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {([[0, "All ★"], [1, "★"], [2, "★★"], [3, "★★★"]] as const).map(([n, label]) => (
                    <button key={n} type="button" className={`min-h-11 border px-3 font-display text-sm ${starFilter === n ? "border-copper text-[#efe6d6]" : "border-[#5b5044] text-[#cbbca4]"}`} onClick={() => setStarFilter(n)}>
                      {label}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
            {!offers && game.playerCount >= 3 ? <p className="mt-2 text-sm text-[#cbbca4]">Three boards are dealt. Keep one.</p> : null}
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(offers ? shown : filteredCallings).map((p, idx) => {
                  const on = d.professionId === p.id;
                  const v = on ? d.portraitVariant : 1;
                  const variant = normalizePortraitVariant(p.id, v);
                  const eager = idx < 6;
                  return (
                    <button key={p.id} type="button" onClick={() => selectCalling(p.id)} className={`min-h-11 border p-2 text-left ${on ? "border-copper border-l-4 border-l-[#9e7a4f] bg-panel-2" : "border-[#5b5044]"}`}>
                      {eager ? (
                        <img src={portraitThumbFor(p.id, variant)} alt="" loading="eager" decoding="async" fetchPriority="high" data-cc-eager-portrait="" onError={(e) => fallbackThumb(e, portraitFor(p.id, variant))} className="lh-step1-portrait aspect-[3/4] w-full object-cover object-top" />
                      ) : (
                        <img src={portraitThumbFor(p.id, variant)} alt="" loading="eager" decoding="async" fetchPriority="low" onError={(e) => fallbackThumb(e, portraitFor(p.id, variant))} className="lh-step1-portrait aspect-[3/4] w-full object-cover object-top" />
                      )}
                      <span className="mt-1 block font-display text-sm text-parchment">{p.name}</span>
                      <span className="text-xs tracking-widest text-copper">{callingStars(p.id) === 1 ? "★" : callingStars(p.id) === 2 ? "★★" : "★★★"}</span>
                      {p.star ? <span className="ml-2 text-xs text-copper">Beginner</span> : null}
                    </button>
                  );
                })}
              </div>
              {activeProf ? (
                <div className="lg:sticky lg:top-4">
                  <div className="lh-step1-hero">
                    <div className={`lh-mat-dark ${d.professionId === activeProf.id ? "is-selected" : ""} relative`}>
                      <Step1HeroPortrait id={activeProf.id} variant={activeVariant} alt={portraitAltFor(activeProf.id, activeVariant)} />
                      <span className="absolute right-2 top-2 bg-[#171411]/80 px-2 py-1 text-xs text-[#efe6d6]">Portrait {activeVariant} of 3</span>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {([1, 2, 3] as const).map((v) => (
                      <button key={v} type="button" className="lh-portrait-switch-card" onClick={() => selectPortrait(activeProf.id, v)}>
                        <span className={`lh-mat-dark block w-full ${activeVariant === v && d.professionId === activeProf.id ? "is-selected" : ""}`}>
                          <img src={portraitThumbFor(activeProf.id, v)} alt="" loading="lazy" decoding="async" onError={(e) => fallbackThumb(e, portraitFor(activeProf.id, v))} className="lh-cc-portrait block" />
                        </span>
                        <span className={`text-xs ${activeVariant === v && d.professionId === activeProf.id ? "text-[#d4955e]" : "text-[#cbbca4]"}`}>Portrait {ROMAN[v]}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="mt-2 min-h-11 w-full border border-line px-3 font-display text-sm text-parchment" aria-label={`Inspect full portrait of ${activeProf.name}, Portrait ${roman}`} onClick={() => setLightboxOpen(true)}>
                    Inspect Full Portrait
                  </button>
                  <div className="mt-3 border border-line p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl text-parchment">{activeProf.name}</h2>
                      {CLEANEST_STARTERS.has(activeProf.id) ? <span className="border border-[#9e7a4f] px-2 py-0.5 text-xs text-[#9e7a4f]">Starter pick</span> : null}
                    </div>
                    <p className="text-sm text-[#cbbca4]">Starts at {SITE_BY_ID[activeProf.start]?.name}</p>
                    <p className="mt-1 italic text-[#dfd2be]">{activeProf.blurb}</p>
                    <p className="mt-2 text-sm text-parchment">{(["INT", "WIL", "STR", "PER", "CHA"] as const).map((k) => `${k} ${activeProf.stats[k]}`).join(" · ")}</p>
                    <p className="mt-1 text-sm text-[#cbbca4]">
                      {Object.entries(activeProf.skills).map(([k, n]) => `${SKILL_NAME[k as keyof typeof SKILL_NAME]} ${n}`).join(" · ") || "No listed skill."}
                    </p>
                    <p className="mt-2 text-sm"><span className="text-[#9e7a4f]">Strength.</span> {activeProf.strength.text}</p>
                    <p className="mt-1 text-sm"><span className="text-[#c4a574]">Weakness.</span> {activeProf.weakness.text}</p>
                    {callingArtFor(activeProf.id) ? (
                      <div className="mt-3 border border-copper/40 bg-[#171411] p-2">
                        <p className="font-display text-xs tracking-[0.16em] text-copper">SIGNATURE CALLING ART · once per day</p>
                        <p className="font-display text-parchment">{callingArtFor(activeProf.id)!.name}</p>
                        <p className="text-sm text-[#dfd2be]">{callingArtFor(activeProf.id)!.summary}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line bg-[#141210] py-3">
              <p className="text-sm text-[#dfd2be]">{activeProf ? `${activeProf.name} · Portrait ${roman} selected` : "Choose a Calling"}</p>
              <button type="button" disabled={!d.professionId} className="lh-btn-primary min-h-11 bg-copper px-4 font-display text-ink disabled:opacity-40" onClick={() => go((g) => draftStep(g, "past"))}>
                Continue to Name & Past →
              </button>
            </div>
            {lightboxOpen && activeProf ? (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={() => setLightboxOpen(false)}>
                <figure className="lh-mat-dark w-full max-w-[18rem]" onClick={(e) => e.stopPropagation()}>
                  <img src={portraitFor(activeProf.id, activeVariant)} alt={portraitAltFor(activeProf.id, activeVariant)} className="aspect-[3/4] w-full object-cover object-top" />
                  <figcaption className="mt-2 px-3 pb-2 text-center text-sm text-[#efe6d6]">
                    {activeProf.name} · Portrait {roman}
                    <span className="mt-1 block text-[#cbbca4]">{portraitAltFor(activeProf.id, activeVariant)}</span>
                  </figcaption>
                  <div className="flex justify-center gap-2 px-3 pb-3">
                    <button type="button" className="min-h-11 border border-line px-3" onClick={() => selectPortrait(activeProf.id, (activeVariant === 1 ? 3 : ((activeVariant - 1) as 1 | 2 | 3)))}>‹</button>
                    <button type="button" className="min-h-11 border border-line px-3" onClick={() => selectPortrait(activeProf.id, (activeVariant === 3 ? 1 : ((activeVariant + 1) as 1 | 2 | 3)))}>›</button>
                    <button type="button" className="min-h-11 border border-line px-3" onClick={() => setLightboxOpen(false)}>Close</button>
                  </div>
                </figure>
              </div>
            ) : null}
          </section>
        ) : null}

        {step === "past" ? (
          <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
            <div>
              <div className="lh-parchment-slip p-4">
                <p className="font-display text-xs tracking-[0.18em] text-[#4e4237]">INVESTIGATOR DOSSIER · NAME ON THE CASEBOOK</p>
                <input
                  value={d.name}
                  onChange={(e) => go((g) => draftName(g, e.target.value))}
                  placeholder={activeProf?.sample || "A name the street can repeat"}
                  className="mt-3 min-h-11 w-full border border-[#1f1a16] bg-transparent px-3 py-3 font-serif text-2xl font-semibold text-[#1f1a16] outline-none"
                />
                <button type="button" className="lh-parchment-btn mt-3 px-4 font-display" onClick={suggestName}>Suggest Name</button>
                <p className="mt-2 text-sm text-[#3a3129]">You may rename your investigator here or on the final Casebook Folio.</p>
              </div>
              <h1 className="mt-5 font-display text-3xl text-parchment">Name & Past</h1>
              {successor ? <p className="mt-2 text-parchment-dim">The one who fell is gone. This past belongs to the person who picks up the coat.</p> : null}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {d.backOptions.map((id) => {
                  const b = BACKSTORIES.find((x) => x.id === id);
                  if (!b) return null;
                  return (
                    <button key={id} type="button" onClick={() => go((g) => draftBack(g, id))} className={`min-h-11 border border-l-4 p-3 text-left ${d.backId === id ? "border-copper border-l-[#9e7a4f] bg-panel-2" : "border-[#5b5044] border-l-[#9e7a4f]"}`}>
                      <span className="font-display text-xl text-parchment">{b.name}</span>
                      {d.backId === id ? <span className="ml-2 text-xs text-copper">Selected</span> : null}
                      <span className="mt-1 block text-parchment-dim">{b.text}</span>
                      <span className="mt-1 block text-sm text-parchment-dim"><WithEvidence text={pastShown(b, d.professionId, pastEffect(b) || "No listed shift.")} /></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="lg:sticky lg:top-4">
              {dossier}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="lh-btn-secondary min-h-11 border border-line px-3 font-display text-parchment" onClick={() => go((g) => draftStep(g, "calling"))}>← Calling & Portrait</button>
                <button type="button" disabled={!d.backId} className="lh-btn-primary min-h-11 bg-copper px-4 font-display text-ink disabled:opacity-40" onClick={() => go((g) => draftStep(g, "temper"))}>Continue to Boons & Banes →</button>
              </div>
            </div>
          </section>
        ) : null}

        {step === "temper" ? (
          <section className="mt-6">
            <div className="lh-band-meter static">
              <p className="font-display text-sm">BOONS {boons.length}/2 · {boonBands}  —  BANES {banes.length}/2 · {baneBands}</p>
              <p className={`mt-1 text-sm ${agreed ? "text-copper" : "text-[#cbbca4]"}`}>{bandHint}</p>
            </div>
            <div className="mt-3 flex gap-2 sm:hidden">
              {([["boons", "Boons (10)"], ["banes", "Banes (10)"], ["summary", "Summary"]] as const).map(([id, label]) => (
                <button key={id} type="button" className={`min-h-11 flex-1 border px-2 font-display text-sm ${mobileTemperTab === id ? "border-copper bg-[#cbbca4] text-[#1f1a16]" : "border-[#5b5044] text-[#cbbca4]"}`} onClick={() => setMobileTemperTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_minmax(240px,0.7fr)]">
              <div className={`${mobileTemperTab === "boons" ? "block" : "hidden"} sm:block`}>
                <h2 className="font-display text-xl text-parchment">Boons</h2>
                <div className="mt-2 grid gap-2">{d.traitOptions.filter((id) => TRAITS.find((t) => t.id === id)?.kind === "boon").map(traitCard)}</div>
              </div>
              <div className={`${mobileTemperTab === "banes" ? "block" : "hidden"} sm:block`}>
                <h2 className="font-display text-xl text-parchment">Banes</h2>
                <div className="mt-2 grid gap-2">{d.traitOptions.filter((id) => TRAITS.find((t) => t.id === id)?.kind !== "boon").map(traitCard)}</div>
              </div>
              <div className={`${mobileTemperTab === "summary" ? "block" : "hidden"} lg:block`}>
                {dossier}
                <button type="button" disabled={!temperOk} className="lh-btn-primary mt-3 min-h-11 w-full bg-copper px-4 font-display text-ink disabled:opacity-40" onClick={() => go((g) => draftStep(g, "train"))}>
                  Continue to Training →
                </button>
              </div>
            </div>
            <div data-traits-footer="" className="sticky bottom-0 z-20 mt-4 border-t border-copper/50 bg-[#171411] p-3 sm:hidden">
              {mobileTemperTab === "boons" ? (
                <button type="button" className="lh-btn-primary min-h-11 w-full bg-copper px-4 font-display text-ink" onClick={() => setMobileTemperTab("banes")}>Next: Banes</button>
              ) : mobileTemperTab === "banes" ? (
                <button type="button" className="lh-btn-primary min-h-11 w-full bg-copper px-4 font-display text-ink" onClick={() => setMobileTemperTab("summary")}>Next: Summary</button>
              ) : (
                <button type="button" disabled={!temperOk} className="lh-btn-primary min-h-11 w-full bg-copper px-4 font-display text-ink disabled:opacity-40" onClick={() => go((g) => draftStep(g, "train"))}>Continue</button>
              )}
            </div>
          </section>
        ) : null}

        {step === "train" ? (
          <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
            <div>
              <h1 className="font-display text-3xl text-parchment">Training</h1>
              <p className="mt-2 text-parchment-dim">{d.xp - d.xpSpent === 0 ? "All 3 XP spent" : `${d.xp - d.xpSpent} XP to spend`}</p>
              <div className="mt-4 grid gap-2">
                {(Object.keys(SKILL_NAME) as SkillId[]).map((id) => {
                  const granted = BACKSTORIES.find((b) => b.id === d.backId)?.skill?.id;
                  const past = id === granted;
                  const level = draftBuiltSkill(d.professionId, d.backId, d.added, id);
                  const offer = trainOffer(d.professionId, d.traitIds, id, level);
                  return (
                    <div key={id} className="flex items-center justify-between gap-2 border border-line px-3 py-2">
                      <p className="text-sm text-parchment">{SKILL_NAME[id]} {level}{past ? " · past already grants this" : ""}</p>
                      <div className="flex gap-2">
                        <button type="button" className="min-h-11 min-w-11 border border-line" disabled={!d.added[id]} onClick={() => go((g) => {
                          const next = cloneTrainDown(g, id);
                          return next;
                        })}>−</button>
                        <button type="button" className="min-h-11 min-w-11 border border-line" disabled={past || !prof || d.xpSpent + offer.cost > d.xp || level >= 10} onClick={() => go((g) => draftAddSkill(g, id))}>+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="lh-btn-secondary min-h-11 border border-line px-3 font-display text-parchment" onClick={() => go(draftClearTrain)}>Clear training</button>
                <button type="button" className="lh-btn-primary min-h-11 bg-copper px-4 font-display text-ink" onClick={() => go((g) => draftStep(g, "confirm"))}>Continue to Casebook Folio →</button>
              </div>
            </div>
            <div className="lg:sticky lg:top-4">{dossier}</div>
          </section>
        ) : null}

        {step === "confirm" && activeProf ? (
          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="hidden border-l-4 border-[#9e7a4f] bg-panel-2 p-4 lg:block">
              <h1 className="font-display text-2xl text-parchment">Season & Scenario Context</h1>
              <p className="italic text-[#cbbca4]">What waits beyond the sealed folio</p>
              <div className="mt-3 border border-line p-3">
                {game.season && SEASON_PLATE_ID[game.season] ? (
                  <figure data-season-plate={SEASON_PLATE_ID[game.season]} className="mb-3 overflow-hidden border border-copper/40 bg-ink">
                    <img src={`/plates/${SEASON_PLATE_ID[game.season]}.jpg`} alt={WAVE_A_PLATE_ALT[SEASON_PLATE_ID[game.season]!] ?? ""} className="block aspect-[16/9] w-full object-cover" />
                  </figure>
                ) : null}
                <p className="font-display text-sm text-copper">Season · {season?.month ?? "Spring 1856"} — {season?.stamp ?? "A quiet season"} <span className="text-xs">Mechanics</span></p>
                <p data-season-rule="" className="mt-1 text-sm text-parchment-dim">{season?.rule ?? "Spring 1856. London keeps its ordinary weather and ordinary dread."}</p>
              </div>
              <div className="mt-3 border border-line p-3">
                <p className="font-display text-parchment">{london?.name ?? "A heart in London"}</p>
                <p className="italic text-sm text-parchment-dim">{london?.epithet}</p>
                <p className="mt-1 text-sm text-parchment-dim">What awaits: {london?.calamity ?? "A London doom gathers."}</p>
              </div>
              <div className="mt-3 border border-line p-3">
                <p className="font-display text-parchment">{abroad?.name ?? "A doom abroad"}</p>
                <p className="mt-1 text-sm text-parchment-dim">What awaits: {abroad?.epithet ?? "Trouble overseas."}</p>
              </div>
              <div className="mt-3 border-l-2 border-[#9e7a4f] p-3">
                <p className="font-display text-xs tracking-[0.16em] text-copper">FIRST DAWN NOTE</p>
                <p className="text-sm text-parchment-dim">Your Opening Commission is chosen on Day 1 Dawn, once the folio is sealed.</p>
              </div>
            </div>
            <div className="lg:hidden">
              <button type="button" className="min-h-11 w-full border border-line px-3 text-left font-display text-parchment" onClick={() => setSeasonDrawerOpen((v) => !v)}>
                Season & Scenario · {season?.stamp ?? "Spring 1856"} · {london?.name ?? "London"} {seasonDrawerOpen ? "▾" : "▸"}
              </button>
              {seasonDrawerOpen ? (
                <div className="border border-line p-3 text-sm text-parchment-dim">
                  <p data-season-rule="">{season?.rule ?? "Spring 1856."}</p>
                  <p className="mt-2">{london?.name}: {london?.epithet}</p>
                  <p className="mt-2">{abroad?.name}: {abroad?.epithet}</p>
                  <p className="mt-2">Your Opening Commission is chosen on Day 1 Dawn, once the folio is sealed.</p>
                </div>
              ) : null}
            </div>
            <div className="lh-folio-parchment p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xs tracking-[0.18em] text-[#4e4237]">BEFORE THE FIRST DAWN · CASEBOOK FOLIO NO. {game.createIndex + 1}</p>
                  {editingFolioName ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <input value={folioNameDraft} onChange={(e) => setFolioNameDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { go((g) => draftName(g, folioNameDraft)); setEditingFolioName(false); } if (e.key === "Escape") { setFolioNameDraft(d.name); setEditingFolioName(false); } }} className="min-h-11 border border-[#1f1a16] bg-transparent px-2 text-[#1f1a16]" />
                      <button type="button" className="lh-parchment-btn px-3" onClick={() => { go((g) => draftName(g, folioNameDraft)); setEditingFolioName(false); }}>Save</button>
                      <button type="button" className="lh-parchment-btn px-3" onClick={() => { setFolioNameDraft(d.name); setEditingFolioName(false); }}>Cancel</button>
                    </div>
                  ) : (
                    <h1 className="mt-1 font-display text-3xl text-[#1f1a16]">
                      {d.name}
                      <button type="button" className="ml-2 text-base text-[#1f1a16]" onClick={() => { setFolioNameDraft(d.name); setEditingFolioName(true); }}>✎ Edit name</button>
                    </h1>
                  )}
                  <p className="italic text-[#3a3129]">{activeProf.name} · Portrait {roman}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Asset3D src="/assets/3d/wax-seal.webp" alt="Dark-wax seal" asset="wax-seal" className="h-10 w-10 sm:h-12 sm:w-12" fallback={<div className="lh-wax-seal" aria-hidden="true" />} />
                  <div className="lh-mat-parchment w-20">
                    <img src={portraitFor(activeProf.id, activeVariant)} alt={portraitAltFor(activeProf.id, activeVariant)} loading="eager" decoding="async" className="block aspect-[3/4] w-full object-cover object-top" />
                  </div>
                </div>
              </div>
              <dl className="mt-4 space-y-2 text-sm text-[#1f1a16]">
                <div><dt className="font-display text-[#4e4237]">Past</dt><dd>{folioPast ? `${folioPast.name} — ${pastEffect(folioPast) || "No listed shift."}` : "No Past chosen yet."}</dd></div>
                <div><dt className="font-display text-[#4e4237]">Primaries</dt><dd>{liveStats}</dd></div>
                <div><dt className="font-display text-[#4e4237]">Skills & XP</dt><dd>{(Object.keys(SKILL_NAME) as SkillId[]).filter((id) => draftBuiltSkill(d.professionId, d.backId, d.added, id) > 0).map((id) => `${SKILL_NAME[id]} ${draftBuiltSkill(d.professionId, d.backId, d.added, id)}`).join(" · ") || "None trained."}</dd></div>
                <div><dt className="font-display text-[#4e4237]">Boons & Banes</dt><dd>{pickedTraits.map((t) => `${t.name} (${bandWord(t.band)})`).join(" · ") || "None"}</dd></div>
                <div><dt className="font-display text-[#4e4237]">Calling Art</dt><dd>{callingArtFor(activeProf.id)?.name} ({callingArtFor(activeProf.id) ? "once per day" : ""})</dd></div>
                <div><dt className="font-display text-[#4e4237]">Opening Post</dt><dd>{SITE_BY_ID[activeProf.start]?.name}</dd></div>
              </dl>
              {successor && fallen ? <p className="mt-3 text-sm text-[#3a3129]">{inheritLine(fallen)} The one who fell does not.</p> : <p className="mt-3 italic text-[#3a3129]">No encounter fires until the day begins. The sealed letter stays sealed.</p>}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function cloneTrainDown(g: Game, id: SkillId): Game {
  const d = g.draft;
  if (!d?.added[id]) return g;
  const next = { ...g, draft: { ...d, added: { ...d.added } } };
  const level = next.draft.added[id] ?? 0;
  if (level <= 1) delete next.draft.added[id];
  else next.draft.added[id] = level - 1;
  const prof = next.draft.professionId ? PROF_BY_ID[next.draft.professionId] : undefined;
  const base = prof?.skills[id] ?? 0;
  const spentLevel = (d.added[id] ?? 0);
  const offer = trainOffer(d.professionId, d.traitIds, id, draftBuiltSkill(d.professionId, d.backId, d.added, id) - 1);
  next.draft.xpSpent = Math.max(0, d.xpSpent - offer.cost);
  void base;
  void spentLevel;
  return next;
}
