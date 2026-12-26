import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  accept,
  actions,
  advanceNight,
  approachHint,
  day1GoalOpen,
  notePreviewTerms,
  paidHours,
  sheetHooks,
  todayLead,
  chronicleMood,
  buy,
  buyHolding,
  buyReagent,
  canDecline,
  carryOn,
  cast,
  chooseHeir,
  chooseSpread,
  closeModal,
  confirmExchange,
  exchangeBreaksCasebook,
  commissionReady,
  confirmTravel,
  decline,
  deliver,
  dismissCompanion,
  dismissDawn,
  dismissNotice,
  dismissChooser,
  repairEmptyNight,
  doAction,
  parkEncounter,
  finalStand,
  finishTrain,
  fork,
  hire,
  holdMindOption,
  isolated,
  moonMark,
  crowdNow,
  EMPTY_STREET,
  phenomenonCopy,
  itemDef,
  itemPrice,
  keepCommission,
  listedStakes,
  loanPending,
  nightTelegram,
  successorOwed,
  performRitual,
  plans,
  presentLetter,
  previewRoll,
  rollAnatomy,
  rollCard,
  openPaper,
  closePaper,
  reagentReading,
  readAndRise,
  ritualQuote,
  relicDef,
  reroll,
  rerollReady,
  rest,
  prepareSkill,
  reveal,
  rollApproaches,
  sellItem,
  takeContract,
  train,
  travelLabel,
  seasonCard,
  useItem,
  victoryLedger,
  weatherName,
  weatherRule,
  worldLine,
  pressureRumourLine,
  closeFace,
  faceFavour,
  faceRead,
  extendedRisk,
  dreadBand,
  duskFrame,
  callingArtState,
  useCallingArt,
  answerOverseasOmenInPerson,
  dispatchOverseasCounterCable,
  fightTellFor,
  inheritanceSummary,
  blocTensionPaperLine,
  passDayReminder,
  dailyCurioForSite,
  buyDailyCurio,
  hasSetAsideEncounter,
  faceMemoryLine,
  faceRegardLine,
  formatJournalEntry,
  cityWhisper,
  isDistrictLockedDown,
  isDistrictLockdownRisk,
  travelLabelFor,
  activeSynergies,
  hearWitness,
  brushWitness,
  dismissWitnessBeat,
  ledgerOf,
  canCallDeed,
  callDeed,
  endingForecast,
  chronicleFillerIds,
  tableDeeds,
  unlockedDeedTiers,
  DEED_MILESTONES,
  type FightStance,
} from "@/game/engine";
import { AREA_NAME, isLondon, LONDON, REGIONS, SEASON_PLATE_ID, SKILL_NAME, SKILLS, STATE_LABEL, STAT_NAME, TYPE_LABEL, WAVE_A_PLATE_ALT } from "@/game/labels";
import { SeatDebug } from "@/components/lh/SeatDebug";
import { WithEvidence, readLedger, shillings } from "@/components/lh/EvidenceNote";
import { Instructions } from "@/components/lh/Instructions";
import { LondonMap, type MapFocus } from "@/components/lh/LondonMap";
import { ANTAGONISTS, HOLDINGS, MANIFESTS, SITE_BY_ID, SITES } from "@/game/world";
import { STREET_WITNESSES } from "@/game/events";
import { COMMISSION_BY_ID, IMP_BY_ID, PRESSURES, PRESSURE_BY_ID } from "@/game/cards";
import { SoundToggles } from "@/components/lh/SoundToggles";
import { playSfx, reducedMotion, setAmbienceContext, setMusicContext } from "@/game/sound";
import { dismissHint, hintById, hintDismissed, hintsSnapshot, subscribeHints } from "@/game/hints";
import { GlossarySheet, TermPill } from "@/components/lh/GlossarySheet";
import { Asset3D } from "@/components/lh/Asset3D";
import type { GlossaryTermId } from "@/game/glossary";
import { FACE_BY_ID, faceAtSite, faceBadgeStatus, faceChronicleRumour, faceGreeting, faceTell } from "@/game/faces";
import { activeVeiledTruth, veiledTruthById } from "@/game/veiled";
import { CHRONICLE_ARTICLES } from "@/game/chronicleArticles";
import { BACKSTORIES, COMP_BY_ID, PROFESSIONS, PROF_BY_ID, TRAITS, callingArtFor, pastEffect, portraitAltFor, portraitFor, trainOffer } from "@/game/people";
import { COUNTER_CABLE_SITES } from "@/game/overseas-omens";
import type { Approach, Cost, Game, Player, SiteStateName } from "@/game/types";

const BORDER: Record<SiteStateName, string> = {
  normal: "border-l-st-normal",
  tense: "border-l-st-tense",
  blighted: "border-l-st-blighted",
  infested: "border-l-st-infested",
  abandoned: "border-l-st-abandoned",
  corrupted: "border-l-st-corrupted",
  sanctified: "border-l-st-sanctified",
};

const DOT = ["bg-copper", "bg-fog", "bg-amber", "bg-st-sanctified"];

function hoursCap(g: Game, p: Player) {
  let h = g.playerCount === 1 ? 7 : 6;
  if ((p.traits.includes("hour") || p.traits.includes("ur-hour") || p.traits.includes("ag-hour")) && (g.day === 1 || g.day === 4 || g.day === 7)) h += 1;
  return h;
}

function faceRanges(nums: number[]) {
  if (!nums.length) return "";
  const parts: string[] = [];
  let start = nums[0]!;
  let prev = start;
  for (const n of nums.slice(1)) {
    if (n === prev + 1) {
      prev = n;
      continue;
    }
    parts.push(start === prev ? String(start) : `${start}–${prev}`);
    start = prev = n;
  }
  parts.push(start === prev ? String(start) : `${start}–${prev}`);
  return parts.join(", ");
}

function actionHourCost(detail: string) {
  const m = detail.match(/(?:^|\b)(\d+)\s*(?:h|hours?)\b/i);
  return m ? Number(m[1]) : 0;
}

function commissionPayoutLine(season?: string) {
  return season === "dissolution"
    ? "On delivery, choose: +5 Deeds (+7 overseas) (+1 Parliament Dissolution) · +2 Standing & +2s · or 1 Relic & +1 Deeds."
    : "On delivery, choose: +4 Deeds (+6 overseas) · +2 Standing & +2s · or 1 Relic & +1 Deeds.";
}

function extractDeltaChips(notes: string[]): string[] {
  const chips: string[] = [];
  const push = (chip: string) => {
    if (!chip || chips.includes(chip) || chips.length >= 4) return;
    chips.push(chip);
  };
  const arrow = /^(Health|Sanity|Terror|XP|Reagents?|Shillings|Standing(?: in [^0-9]+)?|Infamy(?: in [^0-9]+)?)\s+(\d+)\s*→\s*(\d+)/i;
  for (const note of notes) {
    const hit = note.match(arrow);
    if (hit) {
      const label = hit[1]!;
      const delta = Number(hit[3]) - Number(hit[2]);
      if (!delta) continue;
      const sign = delta > 0 ? "+" : "−";
      const n = Math.abs(delta);
      if (/^shillings$/i.test(label)) push(`${sign}${n}s`);
      else if (/^reagents?$/i.test(label)) push(`${sign}${n} Reagent`);
      else if (/^standing/i.test(label)) push(`${sign}${n} Standing`);
      else if (/^infamy/i.test(label)) push(`${sign}${n} Infamy`);
      else push(`${sign}${n} ${label}`);
      continue;
    }
    const signed = note.match(/[+−-]\d+\s*(?:Evidence|Sanity|Health|VP|Deeds|Standing|Reagents?|XP|Terror)|[+−-]\d+s\b/gi) ?? [];
    for (const token of signed) push(token.replace(/-/g, "−").replace(/\s+/g, " ").trim());
  }
  return chips;
}

function renderJournalText(text: string, terror: number) {
  if (terror < 10) return text;
  const parts = text.split(/\b(fog|lamp|bell|shadow|night|blood|name|clock|river|veil|dark|crow|whisper)\b/gi);
  return parts.map((part, idx) =>
    /^(fog|lamp|bell|shadow|night|blood|name|clock|river|veil|dark|crow|whisper)$/i.test(part) ? (
      <span key={idx} data-terror-strike="" className="lh-terror-strike">{part}</span>
    ) : (
      part
    ),
  );
}

function HauntedJournalText({ text, terror }: { text: string; terror: number }) {
  const segs = formatJournalEntry(text, terror);
  return (
    <>
      {segs.map((seg, idx) =>
        seg.kind === "del" ? (
          <span key={idx}>
            <del className="lh-journal-strike" data-terror-strike="">{seg.struck}</del>{" "}
            <em className="lh-journal-edit">{seg.replacement}</em>
          </span>
        ) : (
          <span key={idx}>{renderJournalText(seg.text, terror)}</span>
        ),
      )}
    </>
  );
}

function guidedDay1Key() {
  try {
    const seat = new URLSearchParams(window.location.search).get("seat") || "";
    return seat ? `londonhorror.guidedDay1.hidden.${seat.toLowerCase()}` : "londonhorror.guidedDay1.hidden";
  } catch {
    return "londonhorror.guidedDay1.hidden";
  }
}

function guidedDay1Hidden() {
  try {
    return localStorage.getItem(guidedDay1Key()) === "1";
  } catch {
    return false;
  }
}

function HourPips({ left, cap, label }: { left: number; cap: number; label: string }) {
  return (
    <div className="mt-1 flex gap-0.5" role="img" aria-label={label}>
      {Array.from({ length: Math.max(0, cap) }, (_, i) => (
        <span key={i} className={`h-2 min-w-0 flex-1 ${i < left ? "bg-copper" : "bg-line"}`} />
      ))}
    </div>
  );
}

function ActionPips({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="mt-1 flex flex-wrap gap-0.5" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className="inline-block h-2 w-2 border border-copper" />
      ))}
    </span>
  );
}

function HintCard({ id, onDismiss }: { id: string; onDismiss?: () => void }) {
  useSyncExternalStore(subscribeHints, hintsSnapshot, () => "");
  const hint = hintById(id);
  if (!hint || hintDismissed(id)) return null;
  return (
    <div role="note" data-hint-id={id} className="relative z-30 border border-copper/60 bg-panel-2 p-2 text-sm">
      <p>{hint.text}</p>
      <button type="button" className="mt-2 min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => { dismissHint(id); onDismiss?.(); }}>
        Noted
      </button>
    </div>
  );
}

function pickHint(game: Game): string | null {
  const p = game.players[game.active];
  if (!p) return null;
  const healthLost = game.modal?.kind === "roll" && !!game.modal.view?.notes.some((n) => /Health/.test(n) && /[−-]/.test(n));
  const wardLine = (game.modal?.kind === "night" || game.modal?.kind === "choice") && nightTelegram(game).some((l) => l.heading === "Ward" || /ward/i.test(l.text));
  const ritualOpen = game.modal?.kind === "ritual";
  if ((healthLost || wardLine || ritualOpen) && !hintDismissed("hint-ward")) return "hint-ward";
  if (game.modal?.kind === "fork" && game.modal.title === "Night" && !hintDismissed("hint-night")) return "hint-night";
  if (game.modal?.kind === "roll" && game.modal.approaches.some((a) => a.test) && !hintDismissed("hint-roll")) return "hint-roll";
  if (game.phase === "day" && game.flags.includes("lamplit") && !hintDismissed("hint-dusk")) return "hint-dusk";
  if (game.day === 1 && game.phase === "day" && !game.modal && actions(game).some((a) => a.id === "travel") && !hintDismissed("hint-travel")) return "hint-travel";
  return null;
}

function weatherChronicleLine(game: Game) {
  return `Weather: ${weatherName(game.weather.id)} (${game.weather.daysLeft} day${game.weather.daysLeft === 1 ? "" : "s"} left) — ${weatherRule(game.weather.id)}`;
}

function paperLines(game: Game) {
  const lines = game.dawnPaper && game.dawnPaper.day === game.day
    ? [...game.dawnPaper.lines]
    : (() => {
        const built = [`Terror stands at ${game.terror}.`];
        const lead = todayLead(game);
        if (lead) built.push(lead.heading, lead.line);
        built.push(`Day ${game.day}. ${game.act === 1 ? "Subtle dread" : game.act === 2 ? "The city has noticed" : "Reality is fraying"}.`);
        built.push(chronicleMood(game.terror));
        return built;
      })();
  const weather = weatherChronicleLine(game);
  if (!lines.some((l) => l.startsWith("Weather:"))) lines.push(weather);
  const rumour = pressureRumourLine(game);
  if (rumour && !lines.includes(rumour)) lines.push(rumour);
  const face = faceChronicleRumour(game);
  if (face && !lines.includes(face)) lines.push(face);
  const twist = game.veiledTruth?.revealed ? veiledTruthById(game.veiledTruth.id) : null;
  if (twist) {
    if (!lines.includes(twist.headline)) lines.push(twist.headline);
    if (!lines.includes(twist.vignette)) lines.push(twist.vignette);
  }
  if (game.overseasOmen && !lines.includes(game.overseasOmen.headline)) lines.push(game.overseasOmen.headline);
  const bloc = blocTensionPaperLine(game);
  if (bloc && !lines.includes(bloc)) lines.push(bloc);
  return lines;
}

function charts(p: Player) {
  return p.evidence.C + (p.relics.includes("franklin") ? 2 : 0) + (p.companion?.id === "dutt" ? 1 : 0);
}

function afford(p: Player, c?: Cost) {
  if (!c) return true;
  if ((c.s ?? 0) > p.shillings) return false;
  if ((c.T ?? 0) > p.evidence.T) return false;
  if ((c.F ?? 0) > p.evidence.F) return false;
  if ((c.A ?? 0) > p.evidence.A) return false;
  if ((c.C ?? 0) > charts(p)) return false;
  if ((c.R ?? 0) > p.reagents) return false;
  return true;
}

function costText(c?: Cost) {
  if (!c) return "";
  const bits: string[] = [];
  if (c.s) bits.push(shillings(c.s));
  if (c.T) bits.push(`${c.T} Testimony Evidence`);
  if (c.F) bits.push(`${c.F} Forensic Evidence`);
  if (c.A) bits.push(`${c.A} Arcane Evidence`);
  if (c.C) bits.push(`${c.C} Chart Evidence`);
  if (c.R) bits.push(`${c.R} Reagent${c.R === 1 ? "" : "s"}`);
  if (c.health) bits.push(`${c.health} Health`);
  if (c.sanity) bits.push(`${c.sanity} Sanity`);
  return bits.join(" · ");
}

function testLine(a: Approach) {
  if (!a.test) return a.cost ? `No test · pay ${costText(a.cost)}` : "No test";
  const diff = a.test.diff === 3 ? " · Very challenging" : a.test.diff === 2 ? " · Challenging" : "";
  const skill = a.test.skill ? ` + ${SKILL_NAME[a.test.skill]}` : "";
  const pay = a.cost ? ` · pay ${costText(a.cost)}` : "";
  return `${STAT_NAME[a.test.stat]}${skill}${diff}${pay}`;
}

function guidedFirstDayStep(g: Game, p: Player, paperOpened: boolean): { step: number; title: string; cue: string } | null {
  if (g.day !== 1) return null;
  const chronicleSeen = paperOpened || g.modal?.kind === "paper";
  const commissionSeen = p.commissions.length > 0 || g.flags.includes("day1-goal-done");
  const moved = p.hours < 6 || p.visited.length > 1;
  const rolled = g.log.some((l) => /Full Success|Complicated Success|Complicated|Failure|Fail/.test(l.text));
  if (!chronicleSeen && !commissionSeen) {
    return { step: 1, title: "Read the Chronicle & Opening Commission", cue: "Open the Morning Chronicle, then take the first Commission if one is waiting." };
  }
  if (!moved) {
    return { step: 2, title: "Travel or Take a Site Action", cue: "Travel to a site or spend an Hour on the place where you stand." };
  }
  if (!rolled && p.hours > 2 && g.phase !== "night") {
    return { step: 3, title: "Face Your First Test or Encounter", cue: "Take a site action, investigate, or answer what the street puts in front of you." };
  }
  return { step: 4, title: "Spend Remaining Hours or Pass to Dusk", cue: "Spend what Hours remain, or pass the day when you are ready for night." };
}

function outcomeBeatClass(view: { formula?: string; outcome: "full" | "complicated" | "failure" }) {
  if (view.formula?.startsWith("No roll")) return "is-none";
  if (view.outcome === "full") return "is-full";
  if (view.outcome === "complicated") return "is-complicated";
  return "is-failure";
}

function outcomeWord(o: "full" | "complicated" | "failure") {
  if (o === "full") return "Full Success";
  if (o === "complicated") return "Complicated";
  return "Fail";
}

function isVpNotice(text: string) {
  return text.split("\n").some((line) => /^(?:VP|Deeds) \d+ → \d+$/.test(line.trim()));
}

function useNarrowPhone() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(max-width: 480px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(max-width: 480px)").matches,
    () => false,
  );
}

function scrollEl() {
  return (document.scrollingElement || document.documentElement) as HTMLElement;
}

function VpStack({ text, onNoted }: { text: string; onNoted: () => void }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const causes = lines.filter((line) => !/^(?:VP|Deeds) \d+ → \d+$/.test(line));
  const hold = 5000 + 1000 * Math.max(0, causes.length - 1);
  const ref = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const gone = useRef(false);
  const applied = useRef(0);
  const beforeScroll = useRef(0);
  const collapseRef = useRef<() => boolean>(() => false);
  const onNotedRef = useRef(onNoted);
  onNotedRef.current = onNoted;
  if (typeof document !== "undefined") beforeScroll.current = scrollEl().scrollTop;
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    gone.current = false;
    root.removeAttribute("data-vp-faded");
    root.style.display = "";
    root.style.opacity = "1";
    root.style.pointerEvents = "auto";
    root.style.height = "";
    root.style.padding = "";
    root.style.margin = "";
    root.style.borderWidth = "";
    root.style.overflow = "";
    root.style.boxSizing = "";
    root.style.minHeight = "";
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    const fade = 1200;
    let shrink = false;
    let decided = false;
    let closing = false;
    let sized = false;
    const box = { h: 0, pad: [0, 0, 0, 0], mar: [0, 0, 0, 0], bor: [0, 0, 0, 0] };
    const inPhone = () => !!root.closest(".lh-vp-phone");
    const atTop = () => inPhone() && scrollEl().scrollTop <= 0.5;
    const anchor = (on: boolean) => {
      scrollEl().style.overflowAnchor = on ? "none" : "";
    };
    const settle = (nextHeight: number) => {
      const delta = nextHeight - applied.current;
      const before = beforeScroll.current;
      applied.current = nextHeight;
      if (!inPhone() || !delta || before <= 0) return;
      const sc = scrollEl();
      const desired = Math.max(0, before + delta);
      if (Math.abs(sc.scrollTop - desired) > 0.5) sc.scrollTop = desired;
    };
    const hide = () => {
      if (gone.current) return;
      const phone = inPhone();
      const h = phone ? root.getBoundingClientRect().height : 0;
      const before = phone ? scrollEl().scrollTop : 0;
      gone.current = true;
      root.setAttribute("data-vp-faded", "");
      root.style.opacity = "0";
      root.style.display = "none";
      root.style.pointerEvents = "none";
      applied.current = 0;
      anchor(false);
      if (!phone || before <= 0 || h <= 0) return;
      const sc = scrollEl();
      const desired = Math.max(0, before - h);
      if (Math.abs(sc.scrollTop - desired) > 0.5) sc.scrollTop = desired;
    };
    const lockSize = () => {
      if (sized) return;
      const cs = getComputedStyle(root);
      const num = (v: string) => parseFloat(v) || 0;
      box.h = root.getBoundingClientRect().height;
      box.pad = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(num);
      box.mar = [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft].map(num);
      box.bor = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(num);
      root.style.overflow = "hidden";
      root.style.boxSizing = "border-box";
      root.style.minHeight = "0";
      sized = true;
      anchor(true);
    };
    const paint = (k: number) => {
      const px = (n: number) => `${n * k}px`;
      root.style.opacity = String(k);
      root.style.height = px(box.h);
      root.style.padding = `${px(box.pad[0])} ${px(box.pad[1])} ${px(box.pad[2])} ${px(box.pad[3])}`;
      root.style.margin = `${px(box.mar[0])} ${px(box.mar[1])} ${px(box.mar[2])} ${px(box.mar[3])}`;
      root.style.borderWidth = `${px(box.bor[0])} ${px(box.bor[1])} ${px(box.bor[2])} ${px(box.bor[3])}`;
    };
    const clearSize = () => {
      root.style.height = "";
      root.style.padding = "";
      root.style.margin = "";
      root.style.borderWidth = "";
      root.style.overflow = "";
      root.style.boxSizing = "";
      root.style.minHeight = "";
      sized = false;
      shrink = false;
      decided = false;
      anchor(false);
    };
    const enterFade = () => {
      if (decided) return;
      decided = true;
      shrink = atTop();
      if (shrink) lockSize();
    };
    const tick = (now: number) => {
      if (gone.current) return;
      if (motion.matches) {
        root.style.opacity = "1";
        root.style.pointerEvents = "auto";
        return;
      }
      if (closing || !paused.current) elapsed += Math.min(48, Math.max(0, now - last));
      last = now;
      if (!closing && elapsed <= hold) {
        root.style.opacity = "1";
        frame = requestAnimationFrame(tick);
        return;
      }
      enterFade();
      const t = Math.min(1, (elapsed - hold) / fade);
      if (shrink) paint(1 - t);
      else root.style.opacity = String(1 - t);
      if (t >= 1) {
        hide();
        if (closing) onNotedRef.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (gone.current || motion.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onMotion = () => {
      if (gone.current) return;
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (closing) {
          hide();
          onNotedRef.current();
          return;
        }
        clearSize();
        root.style.display = "";
        root.style.opacity = "1";
        root.style.pointerEvents = "auto";
        root.removeAttribute("data-vp-faded");
        return;
      }
      start();
    };
    const requestClose = () => {
      if (gone.current) return false;
      if (motion.matches || !atTop()) {
        hide();
        return false;
      }
      closing = true;
      paused.current = false;
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (elapsed < hold) elapsed = hold;
      enterFade();
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
      return true;
    };
    collapseRef.current = requestClose;
    settle(inPhone() ? root.getBoundingClientRect().height : 0);
    motion.addEventListener("change", onMotion);
    if (!motion.matches) start();
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", onMotion);
      anchor(false);
      if (collapseRef.current === requestClose) collapseRef.current = () => false;
    };
  }, [hold, text]);
  return (
    <div
      ref={ref}
      className="lh-vp-stack"
      data-vp-stack=""
      style={{ ["--lh-hold" as string]: `${hold}ms` }}
      onMouseEnter={() => {
        paused.current = true;
      }}
      onMouseLeave={() => {
        paused.current = false;
      }}
      onFocus={() => {
        paused.current = true;
      }}
      onBlur={() => {
        paused.current = false;
      }}
    >
      {lines.map((line) =>
        /^(?:VP|Deeds) \d+ → \d+$/.test(line) ? (
          <p key={line} className="lh-vp-net">
            {readLedger(line)}
          </p>
        ) : (
          <p key={line} className="lh-vp-cause">
            {readLedger(line)}
          </p>
        ),
      )}
      <button
        type="button"
        className="lh-vp-noted"
        onClick={() => {
          if (!collapseRef.current()) onNoted();
        }}
      >
        Noted
      </button>
    </div>
  );
}

function stakesOf(g: Game, p: Player, a: Approach) {
  return listedStakes(g, p, a);
}

function pocketLine(id: string, name: string, uses: number, text: string, saltsReady: boolean): string {
  const ready = id === "salts" && saltsReady;
  const mark = ready && uses <= 0 ? "ready" : ready && uses === 1 ? "ready · 1 use" : ready ? `ready · ${uses} uses` : uses >= 99 ? "always on" : uses === 1 ? "1 use" : uses > 1 ? `${uses} uses` : "";
  const note = id === "pass" ? `${text} It is used for you when you hire a hansom.` : text;
  return mark ? `${name} · ${mark}. ${note}` : `${name}. ${note}`;
}

function pocketUse(id: string, uses: number): boolean {
  return id !== "kit" && id !== "letter" && id !== "pass" && uses < 99;
}

export function Play({ game, go, retire, saveAndReturn, version, saveNote, onSaveTest }: { game: Game; go: (fn: (g: Game) => Game) => void; retire: () => void; saveAndReturn: () => void; version: string; saveNote?: string | null; onSaveTest?: (which: string) => void }) {
  const [map, setMap] = useState<"london" | "world">("london");
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [cab, setCab] = useState(false);
  const [assist, setAssist] = useState(false);
  const [quit, setQuit] = useState(false);
  const [manual, setManual] = useState(false);
  const [deedsOpen, setDeedsOpen] = useState(false);
  const [caseboardOpen, setCaseboardOpen] = useState(false);
  const deedsRef = useRef<HTMLDivElement | null>(null);
  const [glossary, setGlossary] = useState<GlossaryTermId | null>(null);
  const [boardChips, setBoardChips] = useState<string[]>([]);
  const [mapPulse, setMapPulse] = useState<{ siteId: string; kind: "ward" | "breach" } | null>(null);
  const [portrait, setPortrait] = useState(false);
  const [dockTab, setDockTab] = useState<"actions" | "world" | "table">("actions");
  const [paperOpened, setPaperOpened] = useState(false);
  const portraitBtn = useRef<HTMLButtonElement>(null);
  const restorePortrait = useRef(false);
  const closePortrait = () => {
    restorePortrait.current = true;
    setPortrait(false);
  };
  const narrow = useNarrowPhone();
  useEffect(() => {
    if (game.modal?.kind === "roll" && !game.flags.includes("seen-term:peril")) go(notePreviewTerms);
  }, [game, go]);
  useEffect(() => {
    try {
      if (!chronicleSkyline) {
        chronicleSkyline = new Image();
        chronicleSkyline.src = "/plates/chronicle-masthead.png";
      }
      if (typeof chronicleSkyline.decode === "function") void chronicleSkyline.decode().catch(() => {});
    } catch {
      /* The CSS background still paints the skyline. */
    }
  }, []);
  const [phoneSlot, setPhoneSlot] = useState<HTMLDivElement | null>(null);
  const hintContextKey = `${game.day}:${game.phase}:${game.modal?.kind ?? "none"}`;
  const [hintPausedKey, setHintPausedKey] = useState<string | null>(null);
  const activeHint = hintPausedKey === hintContextKey ? null : pickHint(game);
  const artLockRef = useRef<string>("");
  const p = game.players[game.active];
  const season = seasonCard(game.season);
  const terrorRef = useRef<number | null>(null);
  const duskDay = useRef<number | null>(null);
  const prevModal = useRef<string | undefined>(undefined);
  const nightRollSeen = useRef(false);
  useSyncExternalStore(subscribeHints, hintsSnapshot, () => "");
  useEffect(() => {
    if (game.modal?.kind === "paper") setPaperOpened(true);
  }, [game.modal]);
  useEffect(() => {
    setCaseboardOpen(false);
  }, [game.modal?.kind, game.phase, map]);
  useEffect(() => {
    if (!caseboardOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setCaseboardOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [caseboardOpen]);
  useEffect(() => {
    if (game.notice && /Milestone reached/.test(game.notice)) playSfx("deedMilestone");
  }, [game.notice]);
  const veiledSeen = useRef(false);
  const wardSeen = useRef<string>("");
  const stateSeen = useRef<string>("");
  const scarSeen = useRef<string>("");
  const settledSeen = useRef(false);

  useEffect(() => {
    const shown = game.terror;
    const prev = terrorRef.current;
    terrorRef.current = shown;
    if (prev == null) return;
    if (prev < 8 && shown >= 8) playSfx("terror8");
    if (prev < 12 && shown >= 12) playSfx("terror12");
  }, [game.terror]);

  useEffect(() => {
    const lamplit = game.phase === "day" && game.flags.includes("lamplit");
    const night = game.phase === "night";
    if ((lamplit || night) && duskDay.current !== game.day) {
      duskDay.current = game.day;
      playSfx("dusk");
    }
  }, [game.day, game.phase, game.flags]);

  useEffect(() => {
    const here = game.players[game.active];
    setAmbienceContext({ weatherId: game.weather.id, terror: game.terror, district: SITE_BY_ID[here?.site ?? ""]?.area ?? "whitechapel" });
    setMusicContext({
      screen: "play",
      phase: game.phase,
      weatherId: game.weather.id,
      terror: game.terror,
      ducked: Boolean(manual || game.modal?.kind === "roll" || game.modal?.kind === "night" || game.modal?.kind === "help"),
    });
  }, [game.weather.id, game.terror, game.active, game.players, game.phase, game.modal?.kind, manual]);

  useEffect(() => {
    if (!deedsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDeedsOpen(false);
    };
    const onTap = (e: MouseEvent) => {
      if (deedsRef.current && !deedsRef.current.contains(e.target as Node)) setDeedsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onTap);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onTap);
    };
  }, [deedsOpen]);

  useEffect(() => {
    const onTerm = (e: Event) => {
      const id = (e as CustomEvent<GlossaryTermId>).detail;
      if (id) setGlossary(id);
    };
    window.addEventListener("lh-glossary", onTerm);
    return () => window.removeEventListener("lh-glossary", onTerm);
  }, []);

  useEffect(() => {
    const revealed = !!game.veiledTruth?.revealed;
    if (revealed && !veiledSeen.current) playSfx("veiled");
    veiledSeen.current = revealed;
  }, [game.veiledTruth?.revealed]);

  useEffect(() => {
    const wards = Object.entries(game.sites).filter(([, rt]) => rt.ward).map(([id]) => id).sort().join(",");
    const states = Object.entries(game.sites).map(([id, rt]) => `${id}:${rt.state}`).sort().join(",");
    const scars = Object.entries(game.siteScars ?? {}).filter(([, list]) => list.includes("breached")).map(([id]) => id).sort().join(",");
    if (wardSeen.current) {
      const prev = new Set(wardSeen.current.split(",").filter(Boolean));
      const added = wards.split(",").filter((id) => id && !prev.has(id));
      if (added[0]) {
        playSfx("ward");
        setMapPulse({ siteId: added[0], kind: "ward" });
      }
    }
    if (stateSeen.current) {
      const prev = new Map(stateSeen.current.split(",").filter(Boolean).map((bit) => bit.split(":") as [string, string]));
      const worsened = Object.entries(game.sites).find(([id, rt]) => {
        const before = prev.get(id);
        return !!before && before !== rt.state && ["blighted", "infested", "corrupted", "abandoned"].includes(rt.state);
      });
      const prevScars = new Set(scarSeen.current.split(",").filter(Boolean));
      const opened = scars.split(",").find((id) => id && !prevScars.has(id));
      if (worsened) {
        playSfx("breach");
        setMapPulse({ siteId: worsened[0], kind: "breach" });
      } else if (opened) {
        playSfx("breach");
        setMapPulse({ siteId: opened, kind: "breach" });
      }
    }
    wardSeen.current = wards;
    stateSeen.current = states;
    scarSeen.current = scars;
  }, [game.sites, game.breached, game.siteScars]);

  useEffect(() => {
    if (!mapPulse) return;
    const t = window.setTimeout(() => setMapPulse(null), 850);
    return () => window.clearTimeout(t);
  }, [mapPulse]);

  useEffect(() => {
    const view = game.modal?.kind === "roll" ? game.modal.view : undefined;
    const settled = !!view?.settled;
    if (settled && !settledSeen.current) {
      const next = extractDeltaChips(view?.notes ?? []);
      if (next.length) {
        setBoardChips(next);
        window.setTimeout(() => setBoardChips([]), 1500);
      }
    }
    settledSeen.current = settled;
  }, [game.modal]);

  useEffect(() => {
    const kind = game.modal?.kind;
    const prev = prevModal.current;
    prevModal.current = kind;
    if (kind === "dawn" && prev !== "dawn") playSfx("dawn");
    if (kind === "night" && prev !== "night") playSfx("telegraph");
    if (kind === "heir" && prev !== "heir") playSfx("heir");
  }, [game.modal?.kind]);

  useEffect(() => {
    if (game.modal?.kind !== "night" && game.modal?.kind !== "choice") {
      nightRollSeen.current = false;
      return;
    }
    const lines = nightTelegram(game);
    if (!nightRollSeen.current && lines.some((l) => l.heading === "Night Roll")) {
      nightRollSeen.current = true;
      playSfx("night");
    }
  }, [game.modal, game.nightLog, game.nightCut]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (manual) {
          playSfx("page");
          setManual(false);
          return;
        }
        if (portrait) {
          restorePortrait.current = true;
          setPortrait(false);
          return;
        }
        if (quit) {
          setQuit(false);
          return;
        }
        const m = game.modal;
        if (!m) return;
        if (m.kind === "fork" && m.title === "Night") return;
        if (m.kind === "choice" || m.kind === "fork" || m.kind === "opening") {
          go(dismissChooser);
          return;
        }
        if (m.kind === "roll" && !m.view && m.ctx.type !== "encounter" && m.ctx.type !== "confront" && m.ctx.type !== "horror" && m.ctx.type !== "discovery") {
          go(dismissChooser);
          return;
        }
        if (m.kind === "face") go(closeFace);
        else if (["help", "sheet", "journal", "case", "paper", "travel", "market", "rest", "prepare", "exchange", "train", "ritual", "hire", "holding", "contracts"].includes(m.kind)) go(closeModal);
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "h") go((g) => doAction(g, "help"));
      if (k === "z") go((g) => doAction(g, "sheet"));
      if (k === "j") go((g) => doAction(g, "journal"));
      if (k === "p" || k === "w") go((g) => doAction(g, "case"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, game.modal, quit, manual, portrait]);
  useEffect(() => {
    if (portrait || !restorePortrait.current) return;
    restorePortrait.current = false;
    portraitBtn.current?.focus();
  }, [portrait]);

  if (!p) return null;
  const site = SITE_BY_ID[p.site];
  const prof = PROF_BY_ID[p.professionId];
  const st = game.sites[p.site];
  const alone = isolated(game, p);
  const held = p.companion ? COMP_BY_ID[p.companion.id] : undefined;
  const comp = held && held.name.trim() !== p.name.trim() ? held : undefined;
  const areas = (map === "london" ? LONDON : REGIONS) as readonly string[];
  const personal = prof?.personal.stages[p.personalStage];
  const terrorShown = game.terror;
  const clockShown = (_id: string, live: number) => live;
  const hoursLine =
    game.phase === "dawn" && p.hours === 0
      ? `Day ${game.day} · Act ${game.act} · The day has not started`
      : `Day ${game.day} · Act ${game.act} · Hours left ${p.hours} / ${hoursCap(game, p)}`;
  const dusk = game.phase === "night" || (game.phase === "day" && p.hours <= 2);
  const dread = dreadBand(terrorShown);
  const fog = Math.min(1, 0.2 + terrorShown / 18);
  const ledger = victoryLedger(game, p.id);
  const vpToast = game.notice && isVpNotice(game.notice) ? <VpStack text={game.notice} onNoted={() => go(dismissNotice)} /> : null;

  return (
    <div data-board-oak="" data-dread={dread} className="lh-board relative min-h-screen">
      <div ref={setPhoneSlot} className="lh-vp-phone" />
      <div className="fog-veil" style={{ opacity: fog }} />
      {portrait && portraitFor(p.professionId, p.portraitVariant) ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={closePortrait}>
          <figure className="lh-cabinet lh-cabinet-lg w-full max-w-[18rem]" onClick={(e) => e.stopPropagation()}>
            {portraitAltFor(p.professionId, p.portraitVariant) ? <figcaption className="px-3 pb-2 pt-3 text-center text-sm leading-snug text-parchment-dim">{portraitAltFor(p.professionId, p.portraitVariant)}</figcaption> : null}
            <img src={portraitFor(p.professionId, p.portraitVariant)} alt={portraitAltFor(p.professionId, p.portraitVariant) || prof?.name || "Mourning cabinet card"} className="aspect-[3/4] w-full object-cover object-top" onClick={closePortrait} />
            <figcaption className="px-3 pb-4 pt-2 text-center font-display text-sm tracking-wide text-parchment-dim" style={{ lineHeight: 1.4 }}>
              <p>{p.name} · {prof?.name}</p>
              <button type="button" className="mt-2 min-h-11 w-full font-display text-xs tracking-[0.22em] text-parchment" onClick={closePortrait} aria-label="Close the mourning cabinet card">Close</button>
            </figcaption>
          </figure>
        </div>
      ) : null}
      {game.notice && !isVpNotice(game.notice) && !game.modal ? (
        <div className="fixed inset-x-0 top-0 z-[70] mx-auto max-w-6xl px-3 pt-4">
          <div className="plate border border-copper p-3">
            <p className="whitespace-pre-line text-parchment">{readLedger(game.notice)}</p>
            <button type="button" className="mt-2 min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => go(dismissNotice)}>
              Noted
            </button>
          </div>
        </div>
      ) : null}
      {game.day === 1 && (game.phase === "dawn" || game.phase === "day") && !guidedDay1Hidden() ? (
        <div data-guided-day1="" className="relative z-30 mx-auto max-w-6xl px-3 pt-3">
          <div className="plate border border-copper p-3">
            <p className="text-sm leading-snug text-parchment">First Day in London: Check your Opening Commission in the Casebook, tap Deeds to inspect milestones, and open Caseboard for street rumours & threats.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => setDeedsOpen(true)}>Deeds</button>
              <button type="button" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => setCaseboardOpen(true)}>Caseboard</button>
              <button type="button" data-guided-day1-hide="" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => { try { localStorage.setItem(guidedDay1Key(), "1"); } catch { /* ignore */ } setHintPausedKey(hintContextKey); }}>Hide guide</button>
            </div>
          </div>
        </div>
      ) : null}
      {game.day === 1 && !game.modal && !hintDismissed("hint-guided-day") && guidedFirstDayStep(game, p, paperOpened) ? (
        <div data-guided-day="" className="relative z-30 mx-auto max-w-6xl px-3 pt-3">
          <div className="plate border border-copper p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-xs tracking-[0.22em] text-copper">Guided First Day · Step {guidedFirstDayStep(game, p, paperOpened)!.step} of 4 — {guidedFirstDayStep(game, p, paperOpened)!.title}</p>
                <p className="mt-1 text-sm leading-snug text-parchment">{guidedFirstDayStep(game, p, paperOpened)!.cue}</p>
                <div className="mt-2 flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className={`h-1.5 w-6 ${n <= guidedFirstDayStep(game, p, paperOpened)!.step ? "bg-copper" : "bg-line"}`} />
                  ))}
                </div>
              </div>
              <button type="button" data-guided-dismiss="" className="min-h-11 shrink-0 border border-line px-3 font-display text-sm text-parchment" onClick={() => dismissHint("hint-guided-day")}>
                Hide guide
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {boardChips.length ? (
        <div data-lh-chips="" aria-live="polite" className="mx-auto flex max-w-6xl flex-wrap gap-2 px-3 pt-3">
          {boardChips.map((c) => (
            <span key={c} className="lh-chip border border-copper bg-panel-2 px-2 py-0.5 text-xs font-display text-copper">{c}</span>
          ))}
        </div>
      ) : null}
      <div className="lh-play-scroll relative z-10 mx-auto grid max-w-7xl gap-4 px-3 py-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(21rem,23.5rem)]">
        <section className="order-1 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-display text-xs tracking-[0.28em] text-copper">THE BOARD</p>
              <h1 data-play-heading="" className="font-display text-2xl text-parchment">{season ? season.month : `London Horror v${version}`}</h1>
              {season ? <p data-dateline="" className="text-sm text-parchment-dim">London · {season.month} · Day {game.day} · Act {game.act}</p> : null}
            </div>
            <div className="relative" ref={deedsRef}>
              <button
                type="button"
                data-deeds-pill=""
                aria-expanded={deedsOpen}
                className="inline-flex min-h-11 items-center gap-2 border border-copper/70 px-3 font-display text-sm text-parchment"
                onClick={() => setDeedsOpen((v) => !v)}
              >
                <span><TermPill id="deeds">Deeds</TermPill> {p.vp}</span>
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  {([1, 2, 3] as const).map((n) => (
                    <span key={n} data-deed-pip={String(n)} data-unlocked={unlockedDeedTiers(p)[n - 1] ? "1" : "0"} />
                  ))}
                </span>
              </button>
              {deedsOpen ? (
                <div data-deeds-popover="" className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-1.5rem))] border border-copper bg-[#171411] p-3 text-sm text-parchment shadow-lg">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-xs tracking-[0.16em] text-copper">DEEDS</p>
                    <button type="button" data-deeds-close="" aria-label="Close Deeds" className="min-h-8 min-w-8 border border-line font-display text-sm text-parchment" onClick={() => setDeedsOpen(false)}>×</button>
                  </div>
                  <p className="mt-1 text-xs text-parchment-dim">Earn Deeds from Opening Commissions, Pressures, Horrors, and Unsettling Events.</p>
                  <p className="mt-1">Personal Deeds {p.vp}{game.playerCount >= 2 ? ` · Table ${tableDeeds(game)}` : ""}</p>
                  <ul className="mt-2 space-y-1">
                    {DEED_MILESTONES.map((m) => (
                      <li key={m.flag}>
                        {p.flags.includes(m.flag) ? "✓" : "·"} {m.threshold} {m.name}
                        <span className="mt-0.5 block text-xs text-parchment-dim">{m.perk}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 italic text-parchment-dim">{endingForecast(game)}</p>
                  <p className="mt-3 flex items-center gap-2 font-display text-xs tracking-[0.16em] text-copper">
                    <Asset3D src="/assets/3d/wax-seal.webp" alt="Dark-wax seal" asset="wax-seal" className="h-10 w-10 sm:h-12 sm:w-12" />
                    Call in a Deed (−3 Deeds, once per Act)
                  </p>
                  <p data-call-deed-status="" className="mt-1 text-xs text-parchment-dim">
                    {canCallDeed(game, p).ok ? "Ready this Act — unlocked milestone perks stay active." : `${canCallDeed(game, p).reason ?? "Locked."} Unlocked milestone perks stay active.`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="min-h-11 border border-copper px-3 font-display text-sm text-parchment disabled:opacity-40"
                      disabled={!canCallDeed(game, p).ok || game.phase !== "day" || game.terror <= 0}
                      onClick={() => { playSfx("waxSeal"); go((g) => callDeed(g, "terror")); }}
                    >
                      Terror −1
                    </button>
                    <button
                      type="button"
                      className="min-h-11 border border-copper px-3 font-display text-sm text-parchment disabled:opacity-40"
                      disabled={!canCallDeed(game, p).ok || game.phase !== "day"}
                      onClick={() => { playSfx("waxSeal"); go((g) => callDeed(g, "hours")); }}
                    >
                      +2 Hours
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-parchment-dim">Unlocked milestone perks stay active even if Deeds drop below 10/20/30.</p>
                </div>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`min-h-11 px-3 font-display text-sm ${map === "london" ? "bg-copper text-ink" : "border border-line text-parchment"}`} onClick={() => setMap("london")}>
                London
              </button>
              <button type="button" className={`min-h-11 px-3 font-display text-sm ${map === "world" ? "bg-copper text-ink" : "border border-line text-parchment"}`} onClick={() => setMap("world")}>
                The world
              </button>
              <button type="button" data-manual-open="" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => { playSfx("page"); setManual(true); }}>
                ? Manual
              </button>
              <button type="button" data-caseboard-toggle="" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => setCaseboardOpen((v) => !v)}>
                Caseboard
              </button>
              {game.pending && !game.modal && game.pending.kind === "roll" && (game.pending.ctx.type === "confront" || game.pending.ctx.type === "horror") ? (
                <button type="button" data-unfinished-business="" className="min-h-11 border border-copper px-3 font-display text-sm text-parchment" onClick={() => go((g) => doAction(g, "return"))}>
                  Unfinished Business
                </button>
              ) : null}
              <button type="button" data-glossary-open="" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => setGlossary("peril")}>
                Glossary
              </button>
              <SoundToggles />
            </div>
          </div>
          {saveNote ? <p data-save-error="" className="border border-copper p-3 text-parchment">{saveNote}</p> : null}
          {caseboardOpen ? (
            <aside data-caseboard-drawer="" className="border border-copper bg-[#171411] p-3 text-sm text-parchment">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs tracking-[0.16em] text-copper">CASEBOARD</p>
                <button type="button" className="min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={() => setCaseboardOpen(false)}>Close</button>
              </div>
              <p className="mt-2 font-display text-xs tracking-[0.16em] text-copper">Scenario Leads & Deeds Gap</p>
              {game.imperatives.map((imp) => (
                <p key={imp.id}>{IMP_BY_ID[imp.id]?.name ?? imp.id}: stage {imp.stage}/4</p>
              ))}
              <p>Deeds to 30 (London Wakes): {Math.max(0, 30 - p.vp)}</p>
              <p className="italic text-parchment-dim">{endingForecast(game)}</p>
              <p className="mt-2 font-display text-xs tracking-[0.16em] text-copper">Threat Clocks & <TermPill id="lockdown">Lockdown</TermPill> Risk</p>
              {game.imperatives.map((imp) => (
                <p key={`${imp.id}-clock`}>{IMP_BY_ID[imp.id]?.name ?? imp.id}: {imp.clock}/6</p>
              ))}
              {game.antagonistTelegraph && !game.antagonistTelegraph.answered ? (
                <p>Telegraphed Move: {game.antagonistTelegraph.headline}</p>
              ) : null}
              {game.antagonists.filter((a) => a.gone === 0).map((a) => (
                <p key={a.id}>{ANTAGONISTS.find((d) => d.id === a.id)?.name ?? a.id} · {SITE_BY_ID[a.site]?.name ?? a.site}</p>
              ))}
              {(["whitechapel", "mayfair", "city", "docks", "southwark"] as const).map((area) => (
                isDistrictLockedDown(game, area) ? <p key={area}>{AREA_NAME[area]} · LOCKDOWN</p>
                : isDistrictLockdownRisk(game, area) ? <p key={area}>{AREA_NAME[area]} · 2/3 Worsened — Lockdown Risk</p>
                : null
              ))}
              <p className="mt-2 font-display text-xs tracking-[0.16em] text-copper">Revealed Familiar Faces</p>
              {game.faces ? Object.values(game.faces.byId).filter((f) => f.uncovered).map((f) => (
                <p key={f.id}>{FACE_BY_ID[f.id]?.name ?? f.id} · {f.stance}</p>
              )) : <p className="text-parchment-dim">None revealed yet.</p>}
              <p className="mt-2 font-display text-xs tracking-[0.16em] text-copper">Recent Unsettling Events</p>
              {[...new Map(ledgerOf(game).history.map((h) => [`${h.day}:${h.id}`, h])).values()].slice(-5).map((h) => (
                <p key={`${h.day}-${h.id}`}>Day {h.day} — {h.title}</p>
              ))}
            </aside>
          ) : null}
          {map === "london" ? (
            <>
              {dusk ? (
                <p className="text-sm italic text-parchment-dim" data-dusk-voice="">
                  {duskFrame(terrorShown)}
                </p>
              ) : null}
              <LondonMap game={game} dusk={dusk} focus={focus} onFocus={setFocus} go={go} mapPulse={mapPulse} travelOpen={game.modal?.kind === "travel"} />
            </>
          ) : (
          areas.map((area) => {
            const sites = SITES.filter((s) => s.area === area && (!s.hidden || game.hidden[s.id]));
            if (!sites.length) return null;
            return (
              <div key={area} className="plate p-3">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-sm tracking-[0.16em] text-copper">{AREA_NAME[area]?.toUpperCase()}</h2>
                  <p className="text-sm text-parchment-dim capitalize">{game.moods[area] ?? "tense"}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {sites.map((s) => {
                    const rt = game.sites[s.id];
                    const here = game.players.filter((pl) => pl.alive && pl.site === s.id && !pl.atSea);
                    const man = rt?.manifestation ? MANIFESTS.find((m) => m.id === rt.manifestation?.id) : undefined;
                    const foe = game.antagonists.find((a) => a.gone === 0 && a.site === s.id);
                    const crisis = game.pressures.filter((pr) => pr.site === s.id || (pr.id === "P1" && pr.area === s.area));
                    const mine = p.site === s.id && !p.atSea;
                    return (
                      <div key={s.id} className={`pin px-3 py-2 ${BORDER[rt?.state ?? "normal"]} ${mine ? "pin-here" : ""}`}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-base leading-tight text-parchment">{s.name}</p>
                          <span className="text-xs uppercase tracking-wider text-parchment-dim">{STATE_LABEL[rt?.state ?? "normal"]}</span>
                        </div>
                        <p className="text-sm text-parchment-dim">
                          {TYPE_LABEL[s.type]}
                          {s.hidden ? " · hidden, found" : ""}
                          {rt?.ward ? " · warded" : ""}
                        </p>
                        {man ? <p className="lh-pressure text-sm">{man.name}</p> : null}
                        {foe ? <p className="text-sm text-bruise">{ANTAGONISTS.find((a) => a.id === foe.id)?.name}</p> : null}
                        {crisis.map((c) => {
                          const reward = (PRESSURE_BY_ID[c.id]?.reward ?? "").replace(/\.$/, "");
                          return (
                            <p key={c.uid} className="break-words text-sm text-amber">
                              {PRESSURES.find((x) => x.id === c.id)?.name} · {c.deadline} night{c.deadline === 1 ? "" : "s"}
                              {reward ? ` · Reward: ${reward}` : ""}
                            </p>
                          );
                        })}
                        {here.length ? (
                          <p className="mt-1 flex flex-wrap gap-2 text-sm">
                            {here.map((pl) => (
                              <span key={pl.id} className="inline-flex items-center gap-1">
                                <i className={`inline-block h-2 w-2 ${DOT[game.players.indexOf(pl)] ?? "bg-copper"}`} />
                                {pl.name}
                              </span>
                            ))}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
          )}
        </section>

        <aside className="order-2 flex min-h-0 flex-col gap-3 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-1.5rem)] lg:overflow-hidden">
          {narrow && phoneSlot ? createPortal(vpToast, phoneSlot) : vpToast}
          <div data-vitals-strip="" className="desk shrink-0 p-3 text-parchment">
            <div className="flex items-start gap-2">
              {portraitFor(p.professionId, p.portraitVariant) ? (
                <button ref={portraitBtn} type="button" className="lh-cabinet h-12 w-10 shrink-0 overflow-hidden p-0" onClick={() => setPortrait(true)} aria-label="Open the mourning cabinet card">
                  <img src={portraitFor(p.professionId, p.portraitVariant)} alt={portraitAltFor(p.professionId, p.portraitVariant)} className="h-full w-full object-cover object-top" />
                </button>
              ) : null}
              <div className="min-w-0">
                <p className="font-display text-xl leading-tight">{p.name}</p>
                <p className="text-parchment-dim">{prof?.name}</p>
                <p className="text-sm leading-snug text-parchment-dim">
                  {p.atSea ? "At sea" : (site?.name ?? "Nowhere")}
                  {site ? ` · ${AREA_NAME[site.area]}` : ""}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border border-copper/40 p-2 text-center">
              <Stat k="Health" v={`${p.health}/${p.maxHealth}`} />
              <Stat k="Sanity" v={`${p.sanity}/${p.maxSanity}`} />
              <Stat k={<TermPill id="terror">Terror</TermPill>} v={String(terrorShown)} high={dread === "high"} />
            </div>
            <div className="mt-2 flex gap-0.5" aria-label="Terror track, notches at 8 and 12">
              {Array.from({ length: 15 }, (_, i) => {
                const n = i + 1;
                const notch = n === 8 || n === 12;
                return (
                  <span key={i} className="flex min-w-0 flex-1 flex-col items-center">
                    <span className={`mb-0.5 font-display text-[9px] leading-none ${notch ? "text-copper" : "text-transparent"}`}>{notch ? n : "·"}</span>
                    <span
                      data-terror-notch={notch ? String(n) : undefined}
                      className={`w-full ${notch ? "h-3 outline outline-1 outline-copper" : "h-2"} ${i < terrorShown ? "bg-oxblood" : "bg-line"}`}
                    />
                  </span>
                );
              })}
            </div>
            <p>{hoursLine}</p>
            {game.phase === "day" && !hoursLine.includes("The day has not started") ? (
              <HourPips left={p.hours} cap={hoursCap(game, p)} label={`${p.hours} of ${hoursCap(game, p)} Hours left`} />
            ) : null}
            <p className="mt-1 text-parchment-dim">
              {shillings(p.shillings)}
              {p.banked ? ` · vault ${shillings(p.banked)}` : ""} · {p.reagents} Reagent{p.reagents === 1 ? "" : "s"}
            </p>
            <p className="text-parchment-dim">
              <WithEvidence text={`Evidence · Testimony ${p.evidence.T} · Forensic ${p.evidence.F} · Arcane ${p.evidence.A} · Chart ${p.evidence.C}`} />
            </p>
            {game.pending && !game.modal ? (
              <div
                data-pending-encounter=""
                className="lh-pending-banner mt-2 flex flex-wrap items-center justify-between gap-3 border border-copper bg-panel-2 p-3"
              >
                <div className="min-w-0">
                  <p className="font-display text-xs tracking-[0.2em] uppercase text-copper">Unfinished Encounter Waiting</p>
                  <p className="text-sm text-parchment">Resolve this card before Nightfall — it is still waiting at {SITE_BY_ID[p.site]?.name}.</p>
                </div>
                <button
                  type="button"
                  className="min-h-11 shrink-0 border border-copper bg-copper/20 px-4 font-display text-sm text-parchment hover:bg-copper/30"
                  onClick={() => go((g) => doAction(g, "return"))}
                >
                  Return to encounter
                </button>
              </div>
            ) : null}
            {game.phase === "dawn" && !game.modal ? (
              <div className="mt-2"><Btn onClick={() => go(dismissDawn)}>Take up the day</Btn></div>
            ) : null}
            {game.phase === "night" && !game.modal ? (
              <div className="mt-2">
                {game.flags.includes("telegram-ready") && !game.nightQ.some((c) => c.t === "choice") ? (
                  <Btn onClick={() => go(readAndRise)}>{successorOwed(game) ? "Read & Rise: name a successor" : "Read & Rise"}</Btn>
                ) : (
                  <Btn onClick={() => { playSfx("telegraph"); go(advanceNight); }}>Continue the night</Btn>
                )}
              </div>
            ) : null}
          </div>

          <div role="tablist" data-play-dock-tabs="" className="flex shrink-0 gap-1">
            {([
              ["actions", "Actions"],
              ["world", "World & Case"],
              ["table", "Table & Log"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                data-play-dock-tab={id}
                aria-selected={dockTab === id}
                className={`min-h-11 flex-1 border font-display text-xs tracking-wide sm:text-sm ${dockTab === id ? "border-copper bg-copper/15 text-parchment" : "border-line bg-[#141210] text-parchment-dim"}`}
                onClick={() => setDockTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div role="tabpanel" hidden={dockTab !== "actions"} className="lh-sidebar-scroll min-h-0 space-y-3 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto">
            {(() => {
              const openId = STREET_WITNESSES.find((w) => game.flags.includes(`witness-open:${w.id}`))?.id;
              const wit = openId ? STREET_WITNESSES.find((w) => w.id === openId) : undefined;
              if (!wit || game.modal) return null;
              const prior = game.witnessFlags?.[wit.id];
              const line = !prior ? wit.intro : prior === "helped" ? wit.helped : wit.brushed;
              return (
                <div data-witness-card="" className="border border-copper bg-[#171411] p-3 text-sm text-parchment">
                  <p className="font-display text-xs tracking-[0.16em] text-copper">{wit.name}</p>
                  <p className="mt-1 italic">{line}</p>
                  {!prior ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" className="min-h-11 border border-copper px-3 font-display text-sm" onClick={() => go((g) => hearWitness(g, wit.id))}>Hear them out (1s)</button>
                      <button type="button" className="min-h-11 border border-line px-3 font-display text-sm" onClick={() => go((g) => brushWitness(g, wit.id))}>Brush past</button>
                    </div>
                  ) : (
                    <button type="button" className="mt-2 min-h-11 border border-line px-3 font-display text-sm" onClick={() => go((g) => prior === "helped" ? hearWitness(g, wit.id) : dismissWitnessBeat(g, wit.id))}>Continue</button>
                  )}
                </div>
              );
            })()}
            {!game.modal && activeHint === "hint-dusk" ? <HintCard id="hint-dusk" onDismiss={() => setHintPausedKey(hintContextKey)} /> : null}
          <div className="plate space-y-2 p-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs tracking-[0.22em] text-copper">THE HOUR</p>
              <p className="text-sm text-parchment-dim">{p.passed ? "Passed" : game.phase}</p>
            </div>
            {game.phase === "day" && !game.modal && day1GoalOpen(game) ? (
              <div className="border border-copper p-2">
                <p className="font-display text-xs tracking-[0.22em] text-copper">FIRST DAY</p>
                <p className="text-sm leading-snug text-parchment">Travel to a site, take on what waits there, and gather your first Evidence before nightfall.</p>
              </div>
            ) : null}
            {game.overseasOmen ? (
              <div data-overseas-omen={game.overseasOmen.id} className="border border-copper p-2">
                <p className="font-display text-xs tracking-[0.22em] text-copper">OVERSEAS OMEN · {SITE_BY_ID[game.overseasOmen.siteId]?.name ?? game.overseasOmen.siteId} · Due Night {game.overseasOmen.deadlineDay}</p>
                <p className="mt-1 font-display text-sm text-parchment">{game.overseasOmen.title}</p>
                <p className="text-sm leading-snug text-parchment-dim">{game.overseasOmen.reason}</p>
                {game.phase === "day" && !game.modal && p.site === game.overseasOmen.siteId ? (
                  <button type="button" className="mt-2 min-h-11 w-full border border-copper px-3 font-display text-sm text-parchment disabled:opacity-40" disabled={p.hours < 1 || hasSetAsideEncounter(game)} title={hasSetAsideEncounter(game) ? "Finish the encounter first." : undefined} onClick={() => { playSfx("confirm"); go(answerOverseasOmenInPerson); }}>
                    Answer Overseas Omen (1h · +2 Deeds, +1 Chart)
                  </button>
                ) : game.phase === "day" && !game.modal && COUNTER_CABLE_SITES.has(p.site) ? (
                  <button type="button" className="mt-2 min-h-11 w-full border border-copper px-3 font-display text-sm text-parchment disabled:opacity-40" disabled={p.hours < 1 || p.evidence.C < 1 || p.shillings < (p.traits.includes("rp-wire") ? 0 : 1) || hasSetAsideEncounter(game)} title={hasSetAsideEncounter(game) ? "Finish the encounter first." : undefined} onClick={() => { playSfx("confirm"); go(dispatchOverseasCounterCable); }}>
                    Dispatch Counter-Cable (1h, 1 Chart, {p.traits.includes("rp-wire") ? 0 : 1}s · +1 Deeds)
                  </button>
                ) : (
                  <p className="mt-2 text-sm leading-snug text-parchment-dim">Travel to {SITE_BY_ID[game.overseasOmen.siteId]?.name ?? game.overseasOmen.siteId}, or dispatch a Counter-Cable from West India Docks, Bank of England, or British Museum.</p>
                )}
              </div>
            ) : null}
            {game.phase === "day" && !game.modal && todayLead(game) ? (
              <div className="border border-line p-2">
                <p className="font-display text-xs tracking-[0.22em] text-copper">{todayLead(game)!.heading}</p>
                <p className="text-sm leading-snug text-parchment">{todayLead(game)!.line}</p>
              </div>
            ) : null}
            {game.phase === "day" && !game.modal ? (
              <div className="grid gap-2">
                {callingArtState(game, p) ? (
                  <button
                    type="button"
                    data-calling-art={callingArtState(game, p)!.def.id}
                    disabled={!callingArtState(game, p)!.ready || hasSetAsideEncounter(game)}
                    title={hasSetAsideEncounter(game) ? "Finish the encounter first." : undefined}
                    onClick={() => {
                      const art = callingArtState(game, p)!;
                      if (art.spent) artLockRef.current = "";
                      const lock = `${game.day}:${p.id}:${art.def.id}`;
                      if (artLockRef.current === lock) return;
                      artLockRef.current = lock;
                      playSfx("confirm");
                      go(useCallingArt);
                    }}
                    className="lh-btn-secondary min-h-11 w-full border border-copper bg-panel-2 px-3 py-2 text-left disabled:opacity-35"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-display text-parchment">{callingArtState(game, p)!.def.name}</span>
                      <span className="text-xs text-copper">0h</span>
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-parchment-dim">{callingArtState(game, p)!.reason}</span>
                  </button>
                ) : null}
                {actions(game).map((a) => {
                  const primary = a.id === "market" && a.enabled;
                  return (
                    <div key={a.id}>
                    <button
                      type="button"
                      disabled={!a.enabled}
                      onClick={() => {
                        playSfx(a.id === "face" ? "face" : "brass");
                        go((g) => doAction(g, a.id));
                      }}
                      className={`lh-btn-secondary min-h-11 w-full px-3 py-2 text-left disabled:opacity-35 ${a.id === "return" ? "border border-copper bg-panel-2" : primary ? "bg-copper" : "border border-line bg-panel-2"}`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className={`font-display ${a.id === "return" ? "text-copper" : primary ? "text-ink" : "text-parchment"}`}>{a.enabled || !a.detail ? a.label : `${a.label} (${/Repay the \d+s first\.$/.test(a.detail) ? a.detail : a.detail.replace(/\.$/, "")})`}</span>
                        {a.enabled ? <ActionPips n={actionHourCost(a.detail)} /> : null}
                      </span>
                      {a.enabled ? <span className={`mt-0.5 block text-sm leading-snug ${primary ? "text-ink/80" : "text-parchment-dim"}`}>{a.detail}</span> : null}
                      {a.enabled && a.hint ? <span className={`mt-0.5 block text-sm leading-snug ${primary ? "text-ink/80" : "text-copper"}`}>{a.hint}</span> : null}
                      {a.id === "face" ? (() => {
                        const faceHere = faceAtSite(p.site);
                        if (!faceHere) return null;
                        const badge = faceBadgeStatus(game.faces?.byId[faceHere.id]);
                        return (
                          <span
                            data-face-badge={faceHere.id}
                            data-face-status={badge.label.toLowerCase()}
                            className={`mt-1 inline-block border px-1.5 py-0.5 font-display text-[0.7rem] tracking-wide ${badge.tone === "copper" ? "border-copper text-copper" : badge.tone === "warm" ? "border-copper/50 text-parchment" : "border-line text-parchment-dim"}`}
                          >
                            {badge.label}
                          </span>
                        );
                      })() : null}
                    </button>
                    {a.id === "travel" && !game.modal && activeHint === "hint-travel" ? <HintCard id="hint-travel" onDismiss={() => setHintPausedKey(hintContextKey)} /> : null}
                    {(a.id === "pass" || (a.id === "travel" && p.hours < 1)) && passDayReminder(game) ? <p data-pass-season-strip="" className="text-xs text-copper">{passDayReminder(game)}</p> : null}
                    </div>
                  );
                })}
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              <Ghost onClick={() => { playSfx("page"); go((g) => doAction(g, "sheet")); }}>Sheet</Ghost>
              <Ghost onClick={() => { playSfx("page"); go((g) => doAction(g, "journal")); }}>Journal</Ghost>
              <Ghost onClick={() => { playSfx("page"); go((g) => doAction(g, "case")); }}>Case</Ghost>
              <Ghost onClick={() => { playSfx("page"); go((g) => doAction(g, "help")); }}>Help</Ghost>
              {game.phase === "day" ? <Ghost onClick={() => { playSfx("page"); go(openPaper); }}>Chronicle</Ghost> : null}
            </div>
          </div>
          </div>

          <div role="tabpanel" hidden={dockTab !== "world"} className="desk min-h-0 space-y-2 p-3 text-parchment lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto">
            <p data-world="">{worldLine(game)}</p>
            {activeVeiledTruth(game) ? (
              <div data-veiled-truth={activeVeiledTruth(game)!.id} className="mt-2 border border-copper p-2">
                <p className="font-display text-sm text-copper"><TermPill id="veiled_truth">Veiled Truth</TermPill>: {activeVeiledTruth(game)!.name}</p>
                <p className="text-sm text-parchment-dim">{activeVeiledTruth(game)!.rule}</p>
              </div>
            ) : null}
            {game.phase === "day" && game.flags.includes("lamplit") ? (
              <p data-lamplight="" className="text-sm italic text-parchment-dim">The lamplighters pass along the cobbles — London is After Dark.</p>
            ) : null}
            {game.lastLead && !game.lastLead.consumed && p.site === game.lastLead.siteId ? (
              <p data-last-lead-active={game.lastLead.siteId} className="mt-1 border-l-2 border-copper pl-2 text-sm text-copper">
                Last Lead ({game.lastLead.fallenName}): +1 on your first Investigate or Confrontation roll here.
              </p>
            ) : null}
            {game.antagonistTrace && game.antagonistTrace.siteId === p.site ? (
              <p data-antagonist-trace="" className="mt-1 text-sm italic text-parchment-dim">{game.antagonistTrace.text}</p>
            ) : null}
            <div className="mt-2 break-words border border-copper/40 p-2" data-weather-card="">
              <p data-weather="">
                {weatherName(game.weather.id)} · {game.weather.daysLeft} day{game.weather.daysLeft === 1 ? "" : "s"} left
              </p>
              <p data-weather-rule="">{weatherRule(game.weather.id)}</p>
            </div>
            {season ? (
              <div className="mt-2 break-words border border-copper/40 p-2" data-season-card="">
                <p data-season-name="" className="font-display text-base font-bold text-parchment">{season.name}</p>
                <p data-season-state="" data-season-state-rule="" className="break-words">{season.stateRule}</p>
                <p data-season-month="" className="text-sm text-parchment-dim">{season.month}</p>
                <p data-season-run="" className="mt-1 w-fit max-w-full border border-copper px-1.5 py-px font-display text-xs tracking-[0.14em] text-copper" style={{ fontVariant: "small-caps" }}>This Run Only</p>
                <p data-season-rule="">{season.rule}</p>
              </div>
            ) : null}
            <p className="text-parchment-dim">
              {STATE_LABEL[st?.state ?? "normal"]} · {(game.moods[site?.area ?? ""] ?? "tense").replaceAll("_", " ")}
              {alone ? " · Alone" : ""}
            </p>
            {(() => {
              const bare = held && !comp ? isolated({ ...game, players: game.players.map((o) => (o.id === p.id ? { ...o, companion: null } : o)) }, { ...p, companion: null }) : alone;
              if (held && !comp && bare) return null;
              return <p>{comp ? `${comp.name} · Bond ${p.companion?.bond} · ${p.companion?.emotion}` : site && moonMark(site, st?.state) && !crowdNow(site, st?.state, p.hours) ? EMPTY_STREET : bare ? "Assisted by no one." : "The street is crowded enough."}</p>;
            })()}
            <div className="mt-2 border-t border-line pt-2" data-vp-ledger="">
              <p className="font-display text-xs tracking-[0.18em] text-copper">DEEDS · {ledger.total}</p>
              {ledger.rows.length === 0 ? <p className="text-sm text-parchment-dim">No Deeds scored yet.</p> : null}
              {ledger.rows.map((row) => (
                <p key={row.label} className="text-sm text-parchment-dim">
                  {row.label.startsWith("Infamy costs") || /^Unpaid loan −/.test(row.label) ? readLedger(row.label) : `${readLedger(row.label)} ${row.vp > 0 ? `+${row.vp}` : row.vp}`}
                </p>
              ))}
              {loanPending(p) ? <p data-loan-pending="" className="text-sm text-parchment-dim">{loanPending(p)}</p> : null}
            </div>
            <p className="text-parchment-dim">
              XP {p.xp} · deeds {p.vp}
              {p.taint ? <> · <TermPill id="taint">Taint</TermPill> {p.taint}</> : null}
            </p>
            <p className="mt-2 border-t border-line pt-2 text-parchment-dim">
              {personal ? `Personal · ${personal.title}` : "Personal thread finished."}
            </p>
            {game.imperatives.map((imp) => {
              const def = IMP_BY_ID[imp.id];
              const stage = def?.stages[imp.stage];
              return (
                <p key={imp.id} className="text-parchment-dim">
                  {def?.name} · {stage?.title ?? "Resolved"} · clock {clockShown(imp.id, imp.clock)}/6
                </p>
              );
            })}
          </div>

          <div role="tabpanel" hidden={dockTab !== "table"} className="min-h-0 space-y-3 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto">
          <div className="plate p-3">
            <p className="font-display text-xs tracking-[0.22em] text-copper">AT THE TABLE</p>
            <ul className="mt-2 space-y-1">
              {game.players.map((pl, i) => (
                <li key={pl.id} className={`flex items-baseline justify-between gap-2 text-sm ${pl.id === p.id ? "text-parchment" : "text-parchment-dim"}`}>
                  <span className="inline-flex items-center gap-2">
                    <i className={`inline-block h-2 w-2 ${DOT[i]}`} />
                    {pl.name}
                    {!pl.alive ? " · lost" : pl.passed ? " · passed" : ""}
                  </span>
                  <span>
                    Health {pl.health} · Sanity {pl.sanity} · {pl.atSea ? "at sea" : SITE_BY_ID[pl.site]?.name}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className="mt-3 min-h-11 w-full border border-line px-3 text-left font-display text-sm text-parchment" onClick={saveAndReturn}>
              Save and return to Title
            </button>
            <button type="button" className="mt-2 min-h-11 text-sm text-parchment-dim underline-offset-2 hover:underline" onClick={() => setQuit(true)}>
              Abandon this investigation
            </button>
          </div>

          {game.log[0] ? (
            <div className="plate p-3">
              <p className="font-display text-xs tracking-[0.22em] text-copper">WHAT THE CITY KEEPS</p>
              <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                {game.log.map((l, i) => (
                  <li key={`${l.day}-${i}`} className="text-sm leading-snug text-parchment-dim">
                    <span className="text-copper">D{l.day}</span> <HauntedJournalText text={l.text} terror={game.terror} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="plate p-3">
              <p className="font-display text-xs tracking-[0.22em] text-copper">WHAT THE CITY KEEPS</p>
            </div>
          )}
          </div>
        </aside>
      </div>

      <ShellNoticeContext.Provider value={game.modal && game.notice && !isVpNotice(game.notice) ? { text: game.notice, onNoted: () => go(dismissNotice) } : null}>
      <Modals game={game} go={go} cab={cab} setCab={setCab} assist={assist} setAssist={setAssist} />
      {quit ? (
        <Shell title="Leave the table?" onClose={() => setQuit(false)}>
          <p>The save stays on this device until you start a new investigation, or until you wipe it here.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn onClick={saveAndReturn}>Save and return to Title</Btn>
            <Btn onClick={retire}>Wipe the save and return</Btn>
            <Ghost onClick={() => setQuit(false)}>Stay</Ghost>
          </div>
        </Shell>
      ) : null}
      {manual ? null : <SeatDebug live={!game.result} game={game} go={go} onSaveTest={onSaveTest} />}
      {manual ? (
        <div className="lh-manual-overlay">
          <Instructions version={version} closeHint="Back to the board" onClose={() => { playSfx("page"); setManual(false); }} />
        </div>
      ) : null}
      {glossary ? <GlossarySheet termId={glossary} onClose={() => setGlossary(null)} onPick={setGlossary} /> : null}
      </ShellNoticeContext.Provider>
    </div>
  );
}

function TelegramBody({ lines }: { lines: { heading: string; text: string }[] }) {
  const groups: { heading: string; texts: string[] }[] = [];
  for (const line of lines) {
    const last = groups[groups.length - 1];
    if (last && last.heading === line.heading) last.texts.push(line.text);
    else groups.push({ heading: line.heading, texts: [line.text] });
  }
  if (!groups.length) return <p>The night has not written anything yet.</p>;
  return (
    <div className="space-y-3">
      {groups.map((group, i) => (
        <div key={`${group.heading}-${i}`}>
          <p className="font-display text-sm text-copper">{group.heading}</p>
          {group.texts.map((text, j) => (
            <p key={j} className="break-words">{readLedger(text)}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

function Stat({ k, v, high }: { k: ReactNode; v: string; high?: boolean }) {
  return (
    <div data-terror-box={high ? "high" : undefined} className={high ? "lh-terror-high" : undefined}>
      <p className="font-display text-[0.65rem] tracking-[0.16em] text-copper">{typeof k === "string" ? k.toUpperCase() : k}</p>
      <p className="font-display text-lg">{v}</p>
    </div>
  );
}

function ritualBlock(game: Game, p: Player, kind: "ward" | "cleanse" | "great"): { label: string; enabled: boolean } {
  const q = ritualQuote(game, kind);
  const hoursPaid = paidHours(game, q.hours, p);
  const st = game.sites[p.site]?.state ?? "normal";
  const sacred = SITE_BY_ID[p.site]?.type === "sacred" && st !== "corrupted";
  const discountName = p.professionId === "vicar" ? "Vicar" : (PROF_BY_ID[p.professionId]?.passives.find((x) => x.id === "ritual_reagent")?.name ?? "");
  const name = kind === "ward" ? "Ward" : kind === "cleanse" ? "Cleanse" : "Great Cleansing";
  const reagent = `${q.reagent} Reagent${q.reagent === 1 ? "" : "s"}`;
  const hours = `${hoursPaid} hour${hoursPaid === 1 ? "" : "s"}`;
  const whyBits = [sacred && kind !== "great" ? "Sacred" : "", kind !== "great" ? discountName : ""].filter(Boolean);
  const whyBit = whyBits.length ? `, ${whyBits.join(", ")}` : "";
  const sacredNote = sacred ? ", Sacred" : "";
  const ready =
    kind === "great"
      ? `${name} (3 Reagents + 1 Arcane${sacredNote}, 3 hours)`
      : `${name} (${reagent}${whyBit}, ${hours})`;
  const risk = kind === "ward" ? "" : extendedRisk(game, hoursPaid).trim();
  const labeled = risk ? `${ready} · ${risk}` : ready;
  const shut = (why: string) => ({ label: `${name} (${why})`, enabled: false });
  if (p.atSea) return shut("cannot be worked at sea");
  if (kind === "great" && st !== "infested" && st !== "corrupted") return shut(sacred ? "needs an infested or corrupted site, Sacred" : "needs an infested or corrupted site");
  if (kind === "cleanse" && (st === "normal" || st === "sanctified")) return shut("nothing here needs cleansing");
  if (kind === "cleanse" && game.flags.includes(`cleansed:${p.site}:${game.day}`)) return shut("already cleansed today");
  if (st === "abandoned") return shut("an abandoned site will not hold a rite");
  if (kind === "great" && (p.reagents < q.reagent || p.evidence.A < 1)) return shut(sacred ? "needs 3 Reagents + 1 Arcane, Sacred" : "needs 3 Reagents + 1 Arcane");
  if (p.reagents < q.reagent) return shut(`needs ${q.reagent} Reagent${q.reagent === 1 ? "" : "s"}${whyBit}`);
  if (p.hours < hoursPaid) return shut(`needs ${hoursPaid} hour${hoursPaid === 1 ? "" : "s"}`);
  const hint = kind === "ward" && p.professionId === "vicar" ? "Triggers The Door Is Shut" : kind === "cleanse" && p.professionId === "vicar" ? "Your Calling's strength" : "";
  return { label: hint ? `${labeled} · ${hint}` : labeled, enabled: true };
}

function Btn({ children, onClick, disabled }: { children: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="lh-btn-primary min-h-11 bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink disabled:opacity-40">
      {children}
    </button>
  );
}

function Ghost({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="lh-btn-secondary min-h-11 border border-line px-3 py-2 font-display text-sm text-parchment">
      {children}
    </button>
  );
}

const PASSIVE_LEADS = [
  ...PROFESSIONS.flatMap((p) => [p.rite.name, ...p.passives.map((x) => x.name)]),
  "Material for the book",
  "The sealed letter",
]
  .filter((name, i, all) => !!name && all.indexOf(name) === i)
  .sort((a, b) => b.length - a.length);

export function passiveReading(text: string): { before: string; mark: string; rest: string } {
  const shown = readLedger(text);
  for (const name of PASSIVE_LEADS) {
    let from = 0;
    while (from < shown.length) {
      const at = shown.indexOf(name, from);
      if (at < 0) break;
      const beforeOk = at === 0 || /[^A-Za-z]/.test(shown[at - 1] ?? "");
      const cut = shown[at + name.length];
      if (beforeOk && (cut === ":" || cut === ".")) {
        const end = at + name.length + 1;
        return { before: shown.slice(0, at), mark: shown.slice(at, end), rest: shown.slice(end) };
      }
      from = at + name.length;
    }
  }
  return { before: shown, mark: "", rest: "" };
}

function PassiveLine({ text }: { text: string }) {
  const { before, mark, rest } = passiveReading(text);
  if (!mark) return <>{before}</>;
  return (
    <>
      {before}
      <span className="text-copper">{mark}</span>
      {rest}
    </>
  );
}

const PLATE_ALT: Record<string, string> = {
  st4: "A foggy, empty street at night with the same gas lamp repeating farther down.",
  mb2: "Guests in a dim ballroom, their fans all turned toward the empty floor.",
  dl2: "A long pipe on a low table, its smoke curling in loops, in a dim back room.",
  sb2: "A long, bare asylum ward of empty cots, with faint scratch marks on the far wall.",
  lamplighter: "A lamplighter, seen from behind, walks up a street putting out the lamps; those behind him are dark, those ahead still lit.",
  wc4: "A scuffed doss-house door stands ajar in a peeling, candlelit Whitechapel corridor; inside, iron beds and a tall, hunched shadow loom on the dark back wall.",
  wc1: "Close-up of a pale, gaunt Victorian child's face in a black doorway, wide unblinking eyes staring out above deep hollow shadows.",
  dl3: "A worn leather shoe stands in the foggy Thames mud, where a glistening face with sunken eyes and a wide grin has risen from the silt beneath it.",
  mb1: "A blank black-bordered card stands on a mahogany hall table beside a candle flame bent toward it; a tall gilt mirror reflects a long, faceless dark figure.",
  st2: "Pale, clutching ghostly hands reach out of coal-fog along a cobbled alley lit by a gaslamp fixed to the right-hand brick wall.",
  po2: "The towering Ross Ice Barrier looms over a black polar sea, seen from a frost-rimed ship, its face hollowed into dark, rib-like caves.",
  prophet: "A sodden preacher in a dripping black coat and hat stands still among wreck timbers on the foggy Thames mud, a faint face in his reflection.",
  gentleman: "A grey-coated gentleman with a shadowed, faceless head stands at the head of a long candlelit salon table, fog at the windows and a dark figure in the mirror behind.",
  doctor: "A gaunt, pale physician with clouded white spectacles stands beside a leather bag and stacked certificates, a tall thin shadow behind him in a dim corridor.",
  gale: "A serene lady in a modest high-collared black lace mourning gown sits calmly in three-quarter profile, eyes lowered, beside a blank calling card in a candlelit salon, while the gilt mirror shows her seated in the same chair, gaunter and hollow-eyed, staring coldly out at the viewer with a faint, too-still smile.",
  erebus: "A frost-rimed naval captain stands in polar mist beside a broken boat and a stone cairn, faint pale figures waiting behind him.",
  tc2: "St Paul's Whispering Gallery curving into cold sepia mist, a dark-coated Victorian figure at the foreground iron balustrade facing an identical silhouette leaning forward across the opposite curve.",
  tc1: "A gaunt, pale Victorian clerk in thin spectacles hunched under a shaded brass gaslamp over a towering stack of ledgers and a blank ruled account book, his long thin shadow stretching up the paneled wall.",
  sb1: "An empty candlelit Victorian music hall seen from the shadowed wings, rows of deserted velvet seats facing a dim gaslit stage with a wooden lectern holding one blank sheet beside an empty chair.",
  dl1: "A fog-choked Limehouse stone quay at dead tide where an iron-hulled Victorian steamship lowers an empty gangplank while silent, dark-coated figures stand evenly spaced along the upper deck rail staring down.",
  dls2: "Pitch-black, mirror-still Thames water at night between fog-shrouded pilings, with a single brass ship's lantern burning directly on the open surface with no boat beneath it and an unbroken reflection below.",
  eu1: "A hushed mahogany dining saloon under dim brass sconces, a long white-clothed table of untouched porcelain and silver stretching to one pale Victorian passenger in dark mourning attire seated motionless at the far end.",
  as1: "A shadowed overseas British consulate desk under barred veranda-shutter light and a brass lamp, holding an antique telegraph key with curling blank paper tape beside a blank black-edged mourning telegram.",
  sa2: "A weathered, barnacle-crusted 1856 riveted iron bell-buoy tilting sharply in dead-calm, mirror-black coastal harbour water under low sea mist, its heavy clapper mid-swing amid unexplained concentric ripples.",
  af1: "Austere inland classical stone steps rising to heavy wooden archive doors under warm lantern light, the lower steps darkly wet with crusty white sea-salt and a single trail of salt-rimmed footprints climbing upward.",
  po1: "A cramped timber packet-ship captain's cabin lit by a hanging brass gimbal lantern, blank sea charts and a salt-stained open leather logbook with blank ruled pages beside a quill and inkwell under a misty porthole.",
};

function EncounterPlate({ id }: { id: string }) {
  const alt = PLATE_ALT[id];
  const [ready, setReady] = useState(false);
  if (!alt) return null;
  return (
    <figure
      className="lh-plate mb-3 aspect-[16/9] w-full overflow-hidden rounded-[2px] border border-copper/45 bg-[#231d17]"
      data-plate={id}
    >
      <img
        src={`/plates/${id}.jpg`}
        alt={alt}
        width={1200}
        height={675}
        loading="lazy"
        decoding="async"
        className={`lh-plate-fade block h-full w-full object-cover ${ready ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
        onLoad={() => setReady(true)}
        ref={(el) => { if (el?.complete) setReady(true); }}
      />
    </figure>
  );
}

const ShellNoticeContext = createContext<{ text: string; onNoted: () => void } | null>(null);

function italicShipName(text: string) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) =>
    part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : part,
  );
}

let chronicleSkyline: HTMLImageElement | null = null;

function ChronicleBroadsheet({
  game,
  mode,
  onPrimary,
  onClose,
}: {
  game: Game;
  mode: "dawn" | "paper";
  onPrimary: () => void;
  onClose?: () => void;
}) {
  const notice = useContext(ShellNoticeContext);
  const season = seasonCard(game.season);
  const lines = paperLines(game).filter((l) => l !== "The Morning Chronicle." && !l.startsWith("CITY WHISPERS"));
  const whisper = cityWhisper(game);
  const fillers = chronicleFillerIds(game)
    .map((id) => CHRONICLE_ARTICLES.find((a) => a.id === id))
    .filter((a): a is (typeof CHRONICLE_ARTICLES)[number] => !!a);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden bg-lamp/80 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="The Morning Chronicle"
        data-chronicle-broadsheet=""
        className="lh-broadsheet-modal flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden text-[#1f1a16]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative shrink-0 px-4 pt-3">
          {mode === "paper" ? (
            <>
              <div className="mb-2 flex justify-end sm:hidden">
                <button type="button" className="min-h-11 border border-[#1f1a16] px-3 font-display text-sm text-[#1f1a16]" onClick={onClose}>
                  Close
                </button>
              </div>
              <button type="button" className="absolute right-3 top-3 hidden min-h-11 border border-[#1f1a16] px-3 font-display text-sm text-[#1f1a16] sm:inline-flex sm:items-center" onClick={onClose}>
                Close
              </button>
            </>
          ) : null}
          <div className="lh-broadsheet-masthead" data-chronicle-masthead="">
            <div className="lh-chronicle-skyline" data-chronicle-skyline="">
              <img
                src="/plates/chronicle-masthead.png"
                alt={WAVE_A_PLATE_ALT["chronicle-masthead"]}
                width={1200}
                height={240}
                loading="eager"
                decoding="sync"
                className="mx-auto block h-auto w-full max-w-[460px] select-none"
                onError={(e) => {
                  e.currentTarget.style.visibility = "hidden";
                }}
              />
            </div>
            <p className="mt-1 text-center font-display text-2xl tracking-[0.16em] text-[#1f1a16] sm:text-3xl">THE MORNING CHRONICLE</p>
          </div>
        </div>
        <div
          data-dateline=""
          className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[rgba(31,26,22,0.45)] px-4 py-2 font-display text-xs tracking-[0.18em] text-[#1f1a16]"
          style={{ fontVariant: "small-caps" }}
        >
          <span>No. {game.day}</span>
          <span>LONDON · {season ? season.month.toUpperCase() : "AUTUMN 1856"} · ACT {game.act}</span>
          <span>PRICE ONE PENNY</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {notice ? (
            <div className="mb-3 border border-[#1f1a16]/60 p-3">
              <p className="whitespace-pre-line text-[#1f1a16]">{readLedger(notice.text)}</p>
              <button type="button" className="mt-2 min-h-11 border border-[#1f1a16] px-3 font-display text-sm text-[#1f1a16]" onClick={notice.onNoted}>
                Noted
              </button>
            </div>
          ) : null}
          {game.day === 1 && game.season && SEASON_PLATE_ID[game.season] ? (
            <figure data-season-plate={SEASON_PLATE_ID[game.season]} className="lh-chronicle-season-plate mb-3 border border-[rgba(31,26,22,0.45)] bg-[#f5ecd9] p-1">
              <img src={`/plates/${SEASON_PLATE_ID[game.season]}.jpg`} alt={WAVE_A_PLATE_ALT[SEASON_PLATE_ID[game.season]!] ?? ""} className="block h-auto w-full max-h-48 object-cover sm:max-h-56" />
            </figure>
          ) : null}
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="space-y-2 text-[#1f1a16]">
              {game.act >= 3 || game.terror >= 10 || game.flags.includes("forced-reckoning") ? (
                <p className="border border-[#1f1a16]/60 bg-[#e4d5b6]/70 p-2.5 text-sm text-[#1f1a16]">{endingForecast(game)}</p>
              ) : null}
              {day1GoalOpen(game) ? (
                <div className="border-[3px] border-double border-[#1f1a16] p-2">
                  <p className="font-display text-xs tracking-[0.22em] text-[#1f1a16]">FIRST DAY</p>
                  <p className="text-[#1f1a16]">Travel to a site, take on what waits there, and gather your first Evidence before nightfall.</p>
                </div>
              ) : null}
              {whisper ? (
                <>
                  <p data-city-whisper="1" className="font-display text-xs tracking-[0.18em] text-[#1f1a16]" style={{ fontVariant: "small-caps" }}>CITY WHISPERS</p>
                  <p className="lh-broadsheet-dropcap italic text-[#1f1a16]">{readLedger(whisper)}</p>
                </>
              ) : null}
              {lines.map((l, i) => (
                <p
                  key={l}
                  className={`${!whisper && i === 0 ? "lh-broadsheet-dropcap" : ""} ${i > 0 || whisper ? "border-t border-[#1f1a16]/15 pt-2" : ""} text-[#1f1a16]`}
                  {...(l.includes("BLOC TENSION") ? { "data-bloc-tension": "" } : {})}
                >
                  {readLedger(l)}
                </p>
              ))}
            </div>
            <div data-chronicle-miscellany="" className="border-t-[3px] border-double border-[#1f1a16] pt-3 sm:border-l sm:border-t-0 sm:border-[#1f1a16]/25 sm:border-l-[#1f1a16]/25 sm:pl-5 sm:pt-0">
              <p className="font-display text-xs tracking-[0.16em] text-[#1f1a16]" style={{ fontVariant: "small-caps" }}>LONDON NOTICES & MISCELLANY</p>
              <div className="mt-1 border-b border-[#1f1a16]/40" />
              {fillers.map((article) => (
                <article key={article.id} data-chronicle-filler={article.id} className="border-t border-[#1f1a16]/25 pt-3">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-[#1f1a16]">{article.headline}</h3>
                  <p className="mt-1 text-[0.92rem] leading-snug text-[#1f1a16] sm:text-[#2c241d]">{italicShipName(article.body)}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 justify-end border-t border-[#1f1a16]/30 bg-[#e7d8bc] px-4 py-3">
          <button type="button" className="lh-parchment-btn-primary min-h-11 w-full px-4 font-display sm:w-auto" onClick={onPrimary}>
            {mode === "dawn" ? "The day begins" : "Back to the day"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Shell({ title, onClose, children, footer, plate }: { title: string; onClose?: () => void; children: ReactNode; footer?: ReactNode; plate?: ReactNode }) {
  const notice = useContext(ShellNoticeContext);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden bg-lamp/80 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="plate lamp-glow flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden p-4 text-parchment"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex shrink-0 items-start justify-between gap-3">
          <h2 className="font-display text-xl text-copper">{title}</h2>
          {onClose ? (
            <button type="button" className="min-h-11 shrink-0 px-2 text-parchment-dim" onClick={onClose}>
              Close
            </button>
          ) : null}
        </div>
        {notice ? (
          <div className="mb-3 shrink-0 border border-copper p-3">
            <p className="whitespace-pre-line text-parchment">{readLedger(notice.text)}</p>
            <button type="button" className="mt-2 min-h-11 border border-line px-3 font-display text-sm text-parchment" onClick={notice.onNoted}>
              Noted
            </button>
          </div>
        ) : null}
        <div tabIndex={0} data-modal-scroll="" className="lh-scroll-body space-y-3 pr-0.5 text-[1.05rem] leading-snug">
          {plate}
          {children}
        </div>
        {footer ? <div className="mt-3 shrink-0">{footer}</div> : null}
      </div>
    </div>
  );
}

function Modals({
  game,
  go,
  cab,
  setCab,
  assist,
  setAssist,
}: {
  game: Game;
  go: (fn: (g: Game) => Game) => void;
  cab: boolean;
  setCab: (v: boolean) => void;
  assist: boolean;
  setAssist: (v: boolean) => void;
}) {
  const opened = repairEmptyNight(game);
  const m = opened.modal;
  const p = game.players[game.active];
  const season = seasonCard(game.season);
  const [showRoll, setShowRoll] = useState(false);
  const [holdView, setHoldView] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [stance, setStance] = useState<FightStance>("hold");
  const [confirmPark, setConfirmPark] = useState(false);
  const [acceptedBeatKey, setAcceptedBeatKey] = useState("");
  const seenView = useRef("");
  const rollKey = m?.kind === "roll" ? `${m.title}\0${m.cardId ?? ""}\0${m.ctx.type}` : "";
  useEffect(() => {
    setShowRoll(false);
    setStance("hold");
    setConfirmPark(false);
  }, [rollKey, game.modal?.kind]);
  useEffect(() => {
    if (m?.kind !== "roll" || !m.view) setAcceptedBeatKey("");
  }, [m]);
  useEffect(() => {
    if (m?.kind !== "roll" || !m.view) {
      setHoldView(false);
      setChips([]);
      return;
    }
    if (m.view.settled) {
      setHoldView(false);
      setChips(extractDeltaChips(m.view.notes ?? []));
      return;
    }
    const rollSig = `${m.title}|${m.view.formula}|${m.view.die}|${m.view.outcome}|${(m.view.dice ?? []).join(",")}`;
    if (seenView.current === rollSig) return;
    seenView.current = rollSig;
    const noRoll = !!m.view.formula?.startsWith("No roll");
    const reveal = () => {
      if (noRoll) playSfx("brass");
      else {
        playSfx(m.view!.outcome === "full" ? "full" : m.view!.outcome === "complicated" ? "complicated" : "fail");
        if (m.view!.die === 1) playSfx("nat1");
        if (m.view!.die === 12) playSfx("nat12");
      }
    };
    if (reducedMotion() || noRoll) {
      reveal();
      setHoldView(false);
      setChips([]);
      return;
    }
    setHoldView(true);
    const t = window.setTimeout(() => {
      reveal();
      setHoldView(false);
    }, 300);
    return () => {
      window.clearTimeout(t);
    };
  }, [m]);
  useLayoutEffect(() => {
    if (opened !== game) go(repairEmptyNight);
  }, [opened, game, go]);
  if (!m || !p) return null;
  const prof = PROF_BY_ID[p.professionId];

  if (m.kind === "roll") {
    const view = m.view;
    const approaches = rollApproaches(game);
    const locked = m.ctx.type === "encounter" || m.ctx.type === "confront" || m.ctx.type === "horror";
    const parkable = m.ctx.type === "encounter" || m.ctx.type === "discovery" || m.ctx.type === "confront" || m.ctx.type === "horror";
    const rollClose = parkable && !view ? () => setConfirmPark(true) : parkable ? () => go(parkEncounter) : !view && !locked ? () => go(dismissChooser) : undefined;
    const fightStance = m.ctx.type === "confront" ? stance : "hold";
    const slipAway = !view && m.ctx.type === "encounter" && canDecline(game);
    const plateId = m.ctx.type === "antagonist" ? m.ctx.antId : m.ctx.type === "encounter" ? (m.cardId ?? "") : "";
    const plated = m.ctx.type === "encounter" || m.ctx.type === "antagonist";
    const beatKey = view ? `${m.title}:${view.outcome}:${view.formula ?? ""}:${view.notes.join("|")}` : "";
    return (
      <Shell
        title={m.title}
        plate={plated ? <EncounterPlate id={plateId} /> : undefined}
        onClose={rollClose}
        footer={
          slipAway ? (
            <div className="mt-3">
              <Ghost onClick={() => go(decline)}>Slip away (Stealth 4+, once per day)</Ghost>
            </div>
          ) : undefined
        }
      >
        <p className="italic text-parchment-dim">{m.flavor}</p>
        {m.category ? <p className="font-display text-xs tracking-[0.2em] uppercase text-copper">{m.category}</p> : null}
        {confirmPark && !view ? (
          <div data-park-confirm="" className="border border-copper bg-panel-2 p-3 text-sm">
            <p className="text-parchment">Set this encounter aside for now? You must finish it before ending the day.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-11 border border-copper bg-copper/20 px-3 font-display text-sm text-parchment"
                onClick={() => {
                  setConfirmPark(false);
                  go(parkEncounter);
                }}
              >
                Set aside
              </button>
              <button
                type="button"
                className="min-h-11 border border-line px-3 font-display text-sm text-parchment-dim"
                onClick={() => setConfirmPark(false)}
              >
                Stay
              </button>
            </div>
          </div>
        ) : null}
        {pickHint(game) === "hint-roll" ? <HintCard id="hint-roll" /> : null}
        {pickHint(game) === "hint-ward" ? <HintCard id="hint-ward" /> : null}
        {!view ? (
          <>
            {p.companion && (COMP_BY_ID[p.companion.id]?.name ?? "").trim() !== p.name.trim() && (p.companion.bond ?? 0) >= 3 && !p.used.reroll ? (
              <label className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={assist} onChange={(e) => setAssist(e.target.checked)} />
                Ask {COMP_BY_ID[p.companion.id]?.name ?? "your companion"} for advantage
              </label>
            ) : null}
            {approaches.some((a) => a.test) ? (
              <button type="button" className="min-h-11 text-left font-display text-sm text-copper" onClick={() => setShowRoll((v) => !v)}>
                {showRoll ? "Hide the roll" : "Show the roll"}
              </button>
            ) : null}
            {m.ctx.type === "confront" ? (
              <div className="space-y-2 border border-copper/50 bg-panel-2 p-3">
                <p data-fight-tell="" className="text-sm italic text-parchment">
                  {fightTellFor(game.sites[p.site]?.manifestation?.id ?? "", (game.sites[p.site]?.manifestation?.hits ?? 0) + 1)}
                </p>
                <div role="radiogroup" aria-label="Fight stance" className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["press", "Press", "+1 roll · +1 harm on fail"],
                      ["hold", "Hold", "Balanced odds"],
                      ["give-ground", "Give Ground", "−1 roll · safer fail/partial"],
                    ] as const
                  ).map(([val, label, hint]) => {
                    const active = stance === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-fight-stance={val}
                        onClick={() => setStance(val)}
                        className={`min-h-11 border px-2 py-2 text-left transition-colors ${
                          active ? "border-copper bg-panel text-parchment" : "border-line bg-panel-2 text-parchment-dim hover:border-copper/60"
                        }`}
                      >
                        <span className="block font-display text-sm">{label}</span>
                        <span className="mt-0.5 block text-[11px] leading-tight text-parchment-dim">{hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <div className="grid gap-2">
              {approaches.map((a) => {
                const preview = previewRoll(game, a.id, assist, fightStance);
                const card = a.test ? rollCard(game, a.id, assist, fightStance) : null;
                const phen = phenomenonCopy(game, a.id);
                const face = holdMindOption(m.cardId, a);
                const blocked = !!a.blocked || !afford(p, a.cost);
                const hurtsEmpty = !!card && !card.lowersScore.length && !card.raisesPeril.length;
                return (
                  <button
                    key={a.id}
                    type="button"
                    data-choice={a.id}
                    disabled={blocked}
                    onClick={() => { if (a.test) playSfx("dice"); go((g) => cast(g, a.id, assist, fightStance)); }}
                    className="min-h-11 w-full border border-line bg-panel-2 px-3 py-2 text-left disabled:pointer-events-none disabled:opacity-40"
                  >
                    {face ? (
                      <>
                        <span className="font-display" style={{ fontVariant: "small-caps" }}>{face.name}</span>
                        <span className="mt-1 block text-sm italic leading-snug text-parchment-dim">{face.line}</span>
                      </>
                    ) : (
                      <span className="font-display">{a.label}</span>
                    )}
                    {a.detail ? <span className="mt-0.5 block text-sm leading-snug text-parchment-dim">{a.detail}</span> : null}
                    {approachHint(game, a) ? <span className="mt-0.5 block text-sm leading-snug text-copper">{approachHint(game, a)}</span> : null}
                    {a.blocked ? <span className="mt-1 block text-sm text-parchment-dim">{a.blocked}</span> : null}
                    {card ? (
                      <div className="mt-1 space-y-1 break-words text-sm leading-snug text-parchment">
                        <p data-roll-card-test="" className="font-display text-sm text-parchment">
                          <WithEvidence text={testLine(a)} /> · Score {card.score}
                        </p>
                        <p>Your Score {card.score} · <TermPill id="peril">Peril</TermPill> {card.peril}.</p>
                        {(() => {
                          const modCount = card.helps.length + card.lowersScore.length + card.raisesPeril.length;
                          const compact = modCount >= 6;
                          return (
                            <div data-roll-mods-compact={compact ? String(modCount) : undefined}>
                              {compact ? (
                                <>
                                  <p data-roll-helps="">
                                    <span className="font-display text-copper">Helps</span>
                                  </p>
                                  {card.helps.length ? card.helps.map((line) => <p key={line} className="break-words">{line}</p>) : <p>Nothing adds.</p>}
                                  <div data-roll-hurts="">
                                    <p>
                                      <span className="font-display text-copper">Hurts</span>
                                      {hurtsEmpty ? ": Nothing is against you." : ""}
                                    </p>
                                    {card.lowersScore.length ? <p>Lowers your Score:</p> : null}
                                    {card.lowersScore.map((line) => <p key={line} className="break-words">{line}</p>)}
                                    {card.raisesPeril.length ? <p>Raises Peril:</p> : null}
                                    {card.raisesPeril.map((line) => <p key={line} className="break-words">{line}</p>)}
                                  </div>
                                </>
                              ) : (
                                <>
                                  <p data-roll-helps="">
                                    <span className="font-display text-copper">Helps</span>
                                    {": "}
                                    {card.helps.length ? card.helps.join(" · ") : "Nothing adds."}
                                  </p>
                                  <div data-roll-hurts="">
                                    <p>
                                      <span className="font-display text-copper">Hurts</span>
                                      {hurtsEmpty ? ": Nothing is against you." : ""}
                                    </p>
                                    {card.lowersScore.length ? <p>Lowers your Score: {card.lowersScore.join(" · ")}</p> : null}
                                    {card.raisesPeril.length ? <p>Raises Peril: {card.raisesPeril.join(" · ")}</p> : null}
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })()}
                        {card.rows.map((row) => (
                          <p key={row.outcome} data-roll-outcome={row.outcome}>
                            <span className="font-display text-copper">{row.label}</span>
                            {` ${card.shown[row.outcome]} in 12`}
                            {row.consequence ? `: ${row.consequence}` : ""}
                          </p>
                        ))}
                        {card.costLine ? <p>{card.costLine}</p> : null}
                        {card.adv || card.dis ? (
                          <>
                            <p>{card.adv ? "Advantage: two dice, the lower counts." : "Disadvantage: two dice, the higher counts."}</p>
                            <p>Odds shown out of 12, from two dice.</p>
                          </>
                        ) : (() => {
                          const anat = rollAnatomy(game, a.id, assist, fightStance);
                          if (!anat) return null;
                          return (
                            <>
                              {anat.bands.full.length ? <p>Full Success: die {faceRanges(anat.bands.full)}</p> : null}
                              {anat.bands.complicated.length ? <p>Complicated: die {faceRanges(anat.bands.complicated)}</p> : null}
                              {anat.bands.failure.length ? <p>Fail: die {faceRanges(anat.bands.failure)}</p> : null}
                            </>
                          );
                        })()}
                        {phen ? <p>{phen.warn || phen.stake}</p> : null}
                      </div>
                    ) : (
                      <>
                        <span className="mt-1 block break-words text-sm leading-snug text-parchment">{phen ? phen.odds : preview.odds}</span>
                        {preview.tested ? (() => {
                          const anat = rollAnatomy(game, a.id, assist, fightStance);
                          if (!anat) return null;
                          return (
                            <div className="mt-1 border-l-2 border-copper/60 pl-2 text-sm leading-snug text-parchment-dim">
                              <p>Your Score {anat.score} · <TermPill id="peril">Peril</TermPill> {anat.peril}.</p>
                              {anat.adv || anat.dis ? (
                                <p>{anat.adv ? "Advantage: two dice, the lower counts." : "Disadvantage: two dice, the higher counts."}</p>
                              ) : (
                                <>
                                  {anat.bands.full.length ? <p>Full Success: die {faceRanges(anat.bands.full)}</p> : null}
                                  {anat.bands.complicated.length ? <p>Complicated: die {faceRanges(anat.bands.complicated)}</p> : null}
                                  {anat.bands.failure.length ? <p>Fail: die {faceRanges(anat.bands.failure)}</p> : null}
                                </>
                              )}
                            </div>
                          );
                        })() : null}
                        {phen ? <span className="mt-1 block break-words text-sm leading-snug text-parchment">{phen.stake}</span> : null}
                        {a.blocked && a.full.some((e) => e.op === "loan") ? null : (
                          <span className="mt-1 block break-words text-sm leading-snug text-parchment">{stakesOf(game, p, a)}</span>
                        )}
                      </>
                    )}
                    {showRoll && preview.tested ? (
                      <div className="mt-2 space-y-1 border-t border-line pt-2 text-sm">
                        <p className="text-parchment-dim"><WithEvidence text={testLine(a)} /></p>
                        <p className="font-display text-xs tracking-[0.16em] text-copper">Helps</p>
                        <ul className="text-parchment-dim">
                          {(card?.helps ?? preview.forYou).length ? (card?.helps ?? preview.forYou).map((l) => <li key={l}>{l}</li>) : <li>Nothing adds.</li>}
                        </ul>
                        <p className="font-display text-xs tracking-[0.16em] text-copper">Hurts</p>
                        <ul className="text-parchment-dim">
                          {card && (card.lowersScore.length || card.raisesPeril.length) ? (
                            <>
                              {card.lowersScore.length ? <li>Lowers your Score: {card.lowersScore.join(" · ")}</li> : null}
                              {card.raisesPeril.length ? <li>Raises Peril: {card.raisesPeril.join(" · ")}</li> : null}
                            </>
                          ) : preview.against.length ? preview.against.map((l) => <li key={l}>{l}</li>) : <li>Nothing is against you.</li>}
                        </ul>
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </>
        ) : holdView ? (
          <>
            <p className="italic text-parchment-dim">The die clatters.</p>
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => { setAcceptedBeatKey(beatKey); setAssist(false); go(accept); }}>Accept the result</Btn>
              {view.outcome === "failure" && rerollReady(game) ? (
                <Ghost onClick={() => { seenView.current = ""; setAcceptedBeatKey(""); playSfx("dice"); go(reroll); }}>Reroll, once</Ghost>
              ) : null}
            </div>
          </>
        ) : !view.settled ? (
          <>
            {chips.length ? (
              <div data-lh-chips="" aria-live="polite" className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <span key={c} className="lh-chip border border-copper bg-panel-2 px-2 py-0.5 text-xs font-display text-copper">{c}</span>
                ))}
              </div>
            ) : null}
            {view && acceptedBeatKey !== beatKey ? (
            <div
              data-outcome-beat={view.formula?.startsWith("No roll") ? "none" : view.outcome}
              data-result-beat={view.formula?.startsWith("No roll") ? undefined : view.outcome === "failure" ? "fail" : view.outcome}
              className={`lh-outcome-beat ${outcomeBeatClass(view)} ${view.outcome === "full" ? "border border-copper/80" : view.outcome === "complicated" ? "lh-beat-complicated" : view.outcome === "failure" ? "lh-beat-fail" : ""}`}
            >
              <div className="flex items-center gap-2">
                <span className="lh-beat-seal" aria-hidden="true">
                  {view.formula?.startsWith("No roll") ? "·" : view.outcome === "full" ? "✦" : view.outcome === "complicated" ? "◈" : "✕"}
                </span>
                <p className={`font-display text-3xl leading-none text-parchment ${view.outcome === "failure" ? "lh-beat-fail-rule" : ""}`}>
                  {view.formula?.startsWith("No roll") ? "No test" : outcomeWord(view.outcome)}
                </p>
              </div>
              {view.outcome === "complicated" && !view.formula?.startsWith("No roll") ? (
                <p className="mt-1 text-xs italic text-copper">A price paid in the margins.</p>
              ) : null}
              <p className="mt-1 break-words text-sm leading-snug text-parchment-dim">{view.formula}</p>
            </div>
            ) : null}
            {view.formula?.startsWith("No roll") ? null : view.dice.length > 1 ? (
              <p className="text-sm text-parchment-dim">
                {view.kept === "higher" ? "Disadvantage" : "Advantage"}. Faces {view.dice.join(" and ")}. The {view.kept === "higher" ? "higher" : "lower"} face counted: {view.die}.
              </p>
            ) : view.dice.length === 1 ? (
              <p className="text-sm text-parchment-dim">d12 → {view.dice[0]}.</p>
            ) : null}
            {view.formula?.startsWith("No roll") ? null : (() => {
              const peril = new Set(view.perilLines);
              const against = view.againstLines ?? view.perilLines;
              const lowers = against.filter((l) => !peril.has(l));
              const raises = view.perilLines;
              const modCount = view.scoreLines.length + lowers.length + raises.length;
              const compact = modCount >= 6;
              return (
              <div data-roll-mods-compact={compact ? String(modCount) : undefined}>
                <p className="font-display text-xs tracking-[0.16em] text-copper">Helps</p>
                <ul className="text-sm text-parchment-dim">
                  {view.scoreLines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
                <p className="font-display text-xs tracking-[0.16em] text-copper">Hurts</p>
                <ul className="text-sm text-parchment-dim">
                  {!lowers.length && !raises.length ? <li>Nothing is against you.</li> : compact ? (
                    <>
                      {lowers.length ? <li>Lowers your Score:</li> : null}
                      {lowers.map((l) => <li key={l} className="break-words">{l}</li>)}
                      {raises.length ? <li>Raises Peril:</li> : null}
                      {raises.map((l) => <li key={l} className="break-words">{l}</li>)}
                    </>
                  ) : (
                    <>
                      {lowers.length ? <li>Lowers your Score: {lowers.join(" · ")}</li> : null}
                      {raises.length ? <li>Raises Peril: {raises.join(" · ")}</li> : null}
                    </>
                  )}
                </ul>
              </div>
              );
            })()}
            {view.glitch ? <p className="text-bruise">{view.glitch}</p> : null}
            <p data-result-pending="">Not yet applied. Accept to apply.</p>
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => { setAcceptedBeatKey(beatKey); setAssist(false); go(accept); }}>Accept the result</Btn>
              {view.outcome === "complicated" && SITE_BY_ID[p.site]?.type === "society" && p.items.some((i) => i.id === "letter" && i.uses > 0) ? (
                <Btn onClick={() => { setAcceptedBeatKey(beatKey); setAssist(false); go(presentLetter); }}>Present your Letter of Introduction: make it a full success</Btn>
              ) : null}
              {view.outcome === "failure" && rerollReady(game) ? (
                <Ghost onClick={() => { seenView.current = ""; setAcceptedBeatKey(""); playSfx("dice"); go(reroll); }}>Reroll, once</Ghost>
              ) : null}
              {m.kind === "roll" && m.view && !m.view.settled && (m.view.outcome === "complicated" || m.view.outcome === "failure") && canCallDeed(game, p).ok ? (
                <button
                  type="button"
                  className="min-h-11 border border-copper px-3 font-display text-sm text-parchment"
                  onClick={() => { playSfx("waxSeal"); go((g) => callDeed(g, "roll")); }}
                >
                  {m.view.outcome === "complicated" ? "Call in a Deed (−3): Elevate to Full Success" : "Call in a Deed (−3): Reroll Fail"}
                </button>
              ) : null}
              {m.kind === "roll" && m.view && !m.view.settled && (m.view.outcome === "complicated" || m.view.outcome === "failure") && canCallDeed(game, p).ok ? (
                <p data-roll-deed-note="" className="text-xs text-parchment-dim">Spends 3 Deeds (once per Act); unlocked milestone perks stay active.</p>
              ) : null}
            </div>
          </>
        ) : (
          <>
            {chips.length ? (
              <div data-lh-chips="" aria-live="polite" className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <span key={c} className="lh-chip border border-copper bg-panel-2 px-2 py-0.5 text-xs font-display text-copper">{c}</span>
                ))}
              </div>
            ) : null}
            <p className="text-[1.15rem] leading-snug text-parchment">{view.prose}</p>
            <ul className="text-sm text-parchment-dim">
              {view.notes.length ? view.notes.map((n) => <li key={n}><PassiveLine text={n} /></li>) : <li>No change on the ledger.</li>}
            </ul>
            {view.formula === "No roll. Costs 1 Sanity. No reward." ? (
              <p className="break-words text-sm leading-snug text-parchment">{view.formula}</p>
            ) : null}
            <div
              data-outcome-beat={view.formula?.startsWith("No roll") ? "none" : view.outcome}
              data-result-beat={view.formula?.startsWith("No roll") ? undefined : view.outcome === "failure" ? "fail" : view.outcome}
              className={`lh-outcome-beat ${outcomeBeatClass(view)} ${view.outcome === "full" ? "border border-copper/80" : view.outcome === "complicated" ? "lh-beat-complicated" : view.outcome === "failure" ? "lh-beat-fail" : ""}`}
            >
              <div className="flex items-center gap-2">
                <span className="lh-beat-seal" aria-hidden="true">
                  {view.formula?.startsWith("No roll") ? "·" : view.outcome === "full" ? "✦" : view.outcome === "complicated" ? "◈" : "✕"}
                </span>
                <p className={`font-display text-xs tracking-[0.16em] uppercase text-copper ${view.outcome === "failure" ? "lh-beat-fail-rule" : ""}`}>
                  {view.formula?.startsWith("No roll") ? "No test" : outcomeWord(view.outcome)}
                </p>
              </div>
              {view.outcome === "complicated" && !view.formula?.startsWith("No roll") ? (
                <p className="mt-1 text-xs italic text-copper">A price paid in the margins.</p>
              ) : null}
            </div>
            <button type="button" className="mt-3 min-h-12 w-full bg-copper px-3 py-2 font-display text-ink" onClick={() => go(carryOn)}>The city keeps it</button>
          </>
        )}
      </Shell>
    );
  }

  if (m.kind === "face") {
    const def = FACE_BY_ID[m.faceId];
    const rec = game.faces?.byId[m.faceId];
    const used = rec?.lastUsedDay === game.day;
    const cheap = !!rec && rec.stance === "steadfast" && rec.uncovered && rec.resolved;
    return (
      <Shell title={def?.name ?? "A Familiar Face"} onClose={() => go(closeFace)}>
        <p className="text-sm text-parchment-dim">{def?.role}</p>
        <p className="italic text-parchment-dim">{def?.vignette}</p>
        {faceMemoryLine(game, m.faceId, p) ? (
          <blockquote data-face-memory="1" className="border-l-2 border-[#9e7a4f] pl-3 italic">
            {faceMemoryLine(game, m.faceId, p)}
          </blockquote>
        ) : null}
        {faceRegardLine(p, m.faceId) ? (
          <p data-face-regard="" className="text-sm italic text-copper">{faceRegardLine(p, m.faceId)}</p>
        ) : null}
        <p>{faceGreeting(m.faceId, p, game)}</p>
        {rec && !rec.uncovered ? <p className="italic text-parchment-dim">{faceTell(m.faceId, rec.stance)}</p> : null}
        {rec?.closed ? <p>Their door stays shut.</p> : (
          <>
            {m.faceId === "brass" ? (
              <>
                <Btn disabled={used || p.hours < 1 || hasSetAsideEncounter(game)} onClick={() => go((g) => faceFavour(g, "sell"))}>Sell a spare lead</Btn>
                <Btn disabled={used || p.hours < 1 || hasSetAsideEncounter(game)} onClick={() => go((g) => faceFavour(g, "buy"))}>Buy a pawned curiosity</Btn>
              </>
            ) : (
              <Btn disabled={used || p.hours < 1 || hasSetAsideEncounter(game)} onClick={() => go((g) => faceFavour(g))}>{`${def?.favour ?? "Ask a favour"}${cheap || m.faceId === "holt" ? "" : " (1s)"}`}</Btn>
            )}
            <button type="button" disabled={!!rec?.resolved || p.hours < 1 || hasSetAsideEncounter(game)} className="min-h-11 border border-line px-3 py-2 font-display text-sm text-parchment disabled:opacity-35" onClick={() => go(faceRead)}>
              Read their manner (1h · test)
            </button>
            {used ? <p className="text-sm text-parchment-dim">Already asked today.</p> : null}
            {rec?.resolved ? <p className="text-sm text-parchment-dim">Their manner is already read.</p> : null}
          </>
        )}
      </Shell>
    );
  }

  if (m.kind === "travel") {
    const list = plans(game, cab);
    const passLeft = p.items.find((i) => i.id === "pass" && i.uses > 0)?.uses;
    const cabLabel = passLeft
      ? `Hire a hansom for walks (1 hour, free with your Hansom Pass, ${passLeft} left)`
      : `Hire a hansom for walks (1 hour, ${shillings(1)})`;
    return (
      <Shell title="Travel" onClose={() => go(closeModal)}>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={cab} onChange={(e) => setCab(e.target.checked)} />
          {cabLabel}
        </label>
        {list.length === 0 ? <p>No route you can pay for with the hours you have left.</p> : null}
        <div className="grid max-h-[50vh] gap-2 overflow-y-auto overscroll-contain pr-1 lh-scroll-body">
          {list.map((pl) => {
            const s = SITE_BY_ID[pl.site];
            const label = travelLabelFor(game, pl.hours, pl.legs, cab);
            return (
              <button key={pl.site + (pl.overnight ? "-n" : "")} type="button" className="min-h-11 border border-line px-3 py-2 text-left" onClick={() => { playSfx("brass"); go((g) => confirmTravel(g, pl.site, cab, true, !!pl.overnight)); }}>
                <span className="font-display">{s?.name}</span>
                <span className="mt-0.5 block text-sm text-parchment-dim">
                  {label}
                  {pl.overnight ? " · overnight" : ""}
                  {pl.fare ? ` · ${shillings(pl.fare)}` : ""}
                </span>
              </button>
            );
          })}
        </div>
      </Shell>
    );
  }

  if (m.kind === "rest") {
    return (
      <Shell title="Rest" onClose={() => go(closeModal)}>
        <p>Two hours. The body or the mind, not both.</p>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => go((g) => rest(g, "health"))}>Mend the body</Btn>
          <Btn onClick={() => go((g) => rest(g, "sanity"))}>Quiet the mind</Btn>
        </div>
      </Shell>
    );
  }

  if (m.kind === "exchange") {
    return <ExchangeModal game={game} go={go} />;
  }

  if (m.kind === "prepare") {
    return (
      <Shell title="Prepare" onClose={() => go(closeModal)}>
        <p>Spend 1 hour to prepare one Skill. Your next test of that Skill gets +1.</p>
        <div className="grid gap-2">
          {SKILLS.map((s) => (
            <button key={s.id} type="button" className="min-h-11 w-full border border-line px-3 text-left" onClick={() => go((g) => prepareSkill(g, s.id))}>
              Prepare {s.name}
            </button>
          ))}
        </div>
        <Btn onClick={() => go(closeModal)}>Close</Btn>
      </Shell>
    );
  }

  if (m.kind === "market") {
    return (
      <Shell title="The market" onClose={() => go(closeModal)}>
        {isDistrictLockedDown(game, SITE_BY_ID[p.site]?.area ?? "") ? <p className="text-sm text-copper">District <TermPill id="lockdown">Lockdown</TermPill>: +1s on Market goods</p> : null}
        <div className="grid gap-2">
          {game.rows.market.map((id, i) => {
            const item = itemDef(id);
            const price = itemPrice(game, id);
            return (
              <button key={`${id}-${i}`} type="button" className="min-h-11 bg-copper px-3 py-2 text-left text-ink" onClick={() => { playSfx("brass"); go((g) => buy(g, i)); }}>
                <span className="font-display">{item?.name ?? id} ({shillings(price)})</span>
                <span className="mt-0.5 block text-sm leading-snug text-ink/80">{item?.text}</span>
              </button>
            );
          })}
        </div>
        {(() => {
          const curio = dailyCurioForSite(game, p.site);
          const curioItem = curio ? itemDef(curio.itemId) : null;
          if (!curio || !curioItem) return null;
          const canAfford = !curio.sold && p.shillings >= curio.price && (p.hours >= 1 || p.flags.includes("market-paid"));
          return (
            <div data-market-curio={curio.itemId} className="border border-copper/60 bg-panel-2 p-3">
              <p className="font-display text-sm text-copper">Daily Curio Stall — {curio.stallName}</p>
              <p className="text-xs text-parchment-dim">Fixed price today (no district markup)</p>
              <button
                type="button"
                disabled={!canAfford}
                className="mt-2 min-h-11 w-full bg-copper px-3 py-2 text-left text-ink disabled:opacity-40"
                onClick={() => { playSfx("brass"); go(buyDailyCurio); }}
              >
                <span className="font-display">
                  {curioItem.name} ({shillings(curio.price)}){curio.sold ? " · Sold today" : ""}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-ink/80">{curioItem.text}</span>
              </button>
            </div>
          );
        })()}
        <div className="flex flex-wrap gap-2">
          <Ghost onClick={() => { playSfx("brass"); go(buyReagent); }}>{`Buy a reagent · ${reagentReading(game)}`}</Ghost>
        </div>
        {p.items.length ? <p className="font-display text-sm text-copper">Sell from your pockets</p> : null}
        {p.items.map((it, i) => (
          <button key={`${it.id}-${i}`} type="button" className="min-h-11 w-full border border-line px-3 text-left" onClick={() => go((g) => sellItem(g, i))}>
            Sell {itemDef(it.id)?.name ?? it.id} for half
          </button>
        ))}
      </Shell>
    );
  }

  if (m.kind === "train") {
    return (
      <Shell title="Train" onClose={() => go(closeModal)}>
        <p>XP {p.xp}. A skill costs its new level. A primary costs 5 XP and {shillings(2)}, once an Act.</p>
        <div className="grid gap-2">
          {Object.entries(SKILL_NAME).map(([id, name]) => {
            const cur = p.skills[id as keyof Player["skills"]] ?? 0;
            const offer = trainOffer(p.professionId, p.traits, id as keyof Player["skills"], cur, p.site);
            const note = offer.barred ? "Quick Study: not for skills you started at 3+" : "";
            return (
              <button key={id} type="button" disabled={p.xp < offer.cost || cur >= 10} title={note || undefined} className="min-h-11 border border-line px-3 text-left disabled:opacity-35" onClick={() => go((g) => train(g, "skill", id))}>
                {offer.barred ? `Train ${name} ${cur} → ${cur + 1} · ${offer.cost} XP · Quick Study: not for skills you started at 3+` : `Train ${name} ${cur} → ${cur + 1} · ${offer.cost} XP${offer.named ? " · Quick Study" : ""}${offer.bethlem ? " · Bethlem" : ""}`}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(STAT_NAME) as (keyof typeof STAT_NAME)[]).map((id) => (
            <button key={id} type="button" disabled={p.used.primary || p.xp < 5 || p.shillings < 2 || p.stats[id] >= 10} className="min-h-11 border border-line px-3 text-left disabled:opacity-35" onClick={() => go((g) => train(g, "primary", id))}>
              {p.used.primary ? `Train ${id} (once per day, done)` : `${id} ${p.stats[id]} · 5 XP and ${shillings(2)}`}
            </button>
          ))}
        </div>
        <Btn onClick={() => go(finishTrain)}>Done</Btn>
      </Shell>
    );
  }

  if (m.kind === "ritual") {
    const wardWhy = ritualBlock(game, p, "ward");
    const cleanseWhy = ritualBlock(game, p, "cleanse");
    const greatWhy = ritualBlock(game, p, "great");
    return (
      <Shell title="Ritual" onClose={() => go(closeModal)}>
        {pickHint(game) === "hint-ward" ? <HintCard id="hint-ward" /> : null}
        <p>Reagents {p.reagents}. The price is on the button before anything is spent. A <TermPill id="ward">Ward</TermPill> can turn aside tonight's <TermPill id="omen">Omen</TermPill>.</p>
        <div className="grid gap-2">
          <Btn disabled={!wardWhy.enabled} onClick={() => go((g) => performRitual(g, "ward"))}>{wardWhy.label}</Btn>
          <p className="text-sm text-parchment-dim"><TermPill id="cleanse">Cleanse</TermPill></p>
          <Btn disabled={!cleanseWhy.enabled} onClick={() => go((g) => performRitual(g, "cleanse"))}>{cleanseWhy.label}</Btn>
          <Btn disabled={!greatWhy.enabled} onClick={() => go((g) => performRitual(g, "great"))}>{greatWhy.label}</Btn>
        </div>
      </Shell>
    );
  }

  if (m.kind === "hire") {
    const row = game.rows.companions;
    return (
      <Shell title="Hire" onClose={() => go(closeModal)}>
        {row.length === 0 ? <p>No one is waiting.</p> : null}
        {row.map((id) => {
          const c = COMP_BY_ID[id];
          if (!c || c.name.trim() === p.name.trim()) return null;
          const here = SITE_BY_ID[p.site];
          const placeOk = !!here && (c.home === p.site || (isLondon(here.area) && (here.type === "society" || here.type === "rookery" || here.type === "port")));
          const why = p.companion
            ? "already have a companion"
            : p.hours < 1
              ? "needs 1 hour"
              : p.shillings < c.hire
                ? `needs ${shillings(c.hire)}`
                : !placeOk
                  ? "not at their home or a society, rookery, or port"
                  : "";
          return (
            <button key={id} type="button" disabled={!!why} className="min-h-11 w-full border border-line px-3 py-2 text-left disabled:opacity-40" onClick={() => go((g) => hire(g, id))}>
              <span className="font-display">{why ? `${c.name} (${why})` : `${c.name} · ${shillings(c.hire)} · 1 hour`}</span>
              <span className="mt-0.5 block text-sm text-parchment-dim">
                {c.role} · {c.text}
              </span>
            </button>
          );
        })}
      </Shell>
    );
  }

  if (m.kind === "holding") {
    const options = HOLDINGS.filter((h) => h.site === p.site || (h.site === "*" && !isLondon(SITE_BY_ID[p.site]?.area ?? "")));
    return (
      <Shell title="A holding" onClose={() => go(closeModal)}>
        {options.length === 0 ? <p>Nothing here can be bought to keep.</p> : null}
        {options.map((h) => (
          <button key={h.id} type="button" className="min-h-11 w-full border border-line px-3 py-2 text-left" onClick={() => go((g) => buyHolding(g, h.id))}>
            <span className="font-display">{h.name}</span>
            <span className="mt-0.5 block text-sm text-parchment-dim">
              {shillings(h.cost)} · income {shillings(h.income)} · {h.text}
            </span>
          </button>
        ))}
      </Shell>
    );
  }

  if (m.kind === "contracts") {
    return (
      <Shell title="Contracts" onClose={() => go(closeModal)}>
        <p className="font-display text-sm text-copper"><TermPill id="commission">Commission</TermPill></p>
        {p.commissions.length === 0 ? <p className="text-parchment-dim">None.</p> : null}
        {p.commissions.map((id) => {
          const c = COMMISSION_BY_ID[id];
          const ready = commissionReady(game, p, id);
          return (
            <div key={id} className="border border-line p-2">
              <p className="font-display">{c?.name}</p>
              <p className="text-sm text-parchment-dim">{c?.text}</p>
              <p className="text-sm text-parchment-dim">Deliver at {c?.deliver.map((s) => SITE_BY_ID[s]?.name).join(" or ")}. On delivery, choose a reward.</p>
              <p className="text-xs text-parchment-dim mt-1">{commissionPayoutLine(game.season)}</p>
              {ready ? <Btn onClick={() => go((g) => deliver(g, id))}>Deliver</Btn> : <p className="text-sm text-parchment-dim">Not ready here.</p>}
            </div>
          );
        })}
        <p className="font-display text-sm text-copper">On offer</p>
        {game.rows.commissions.map((id, i) => {
          const c = COMMISSION_BY_ID[id];
          return (
            <button key={`${id}-${i}`} type="button" className="min-h-11 w-full border border-line px-3 py-2 text-left" onClick={() => { playSfx("brass"); go((g) => takeContract(g, i)); }}>
              <span className="font-display">{c?.name}</span>
              <span className="mt-0.5 block text-sm text-parchment-dim">{c?.patron}. {c?.text}</span>
            </button>
          );
        })}
      </Shell>
    );
  }

  if (m.kind === "opening") {
    return (
      <Shell title="An opening commission" onClose={() => go(dismissChooser)}>
        <p>Keep one, or keep none. The city will offer more.</p>
        {m.options.map((id) => {
          const c = COMMISSION_BY_ID[id];
          return (
            <button key={id} type="button" className="min-h-11 w-full border border-line px-3 py-2 text-left" onClick={() => go((g) => keepCommission(g, id))}>
              <span className="font-display">{c?.name ?? id}</span>
              <span className="mt-0.5 block text-sm text-parchment-dim">{c?.patron}. {c?.text} · On delivery, choose a reward.</span>
              <span className="mt-1 block text-xs text-parchment-dim">{commissionPayoutLine(game.season)}</span>
            </button>
          );
        })}
        <Ghost onClick={() => go((g) => keepCommission(g, null))}>Keep neither</Ghost>
      </Shell>
    );
  }

  if (m.kind === "dawn") {
    return <ChronicleBroadsheet game={game} mode="dawn" onPrimary={() => go(dismissDawn)} />;
  }

  if (m.kind === "night") {
    const lines = nightTelegram(game);
    const ready = game.flags.includes("telegram-ready") && !game.nightQ.some((c) => c.t === "choice");
    const paused = game.nightQ.some((c) => c.t === "choice");
    return (
      <Shell
        title="Night Telegram"
        footer={
          ready ? (
            <button type="button" className="mt-3 min-h-11 w-full bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink" onClick={() => go(readAndRise)}>
              {successorOwed(game) ? "Read & Rise: name a successor" : "Read & Rise"}
            </button>
          ) : paused ? (
            <button type="button" className="mt-3 min-h-11 w-full bg-copper px-3 py-2 text-left font-display text-sm tracking-wide text-ink" onClick={() => go(advanceNight)}>
              Choose where the breach spreads
            </button>
          ) : null
        }
      >
        {pickHint(game) === "hint-ward" ? <HintCard id="hint-ward" /> : null}
        <p data-dusk-voice="">{duskFrame(game.terror)}</p>
        <TelegramBody lines={lines} />
      </Shell>
    );
  }

  if (m.kind === "choice") {
    const lines = nightTelegram(game);
    const breachHeaded = lines.some((line) => line.heading === "Breaches");
    return (
      <Shell title="Night Telegram" onClose={() => go(dismissChooser)}>
        <TelegramBody lines={lines} />
        {breachHeaded ? null : <p className="font-display text-sm text-copper"><TermPill id="breach">Breach</TermPill></p>}
        <p>{readLedger(m.text)}</p>
        <div className="grid gap-2">
          {m.sites.map((id) => (
            <button key={id} type="button" className="min-h-11 border border-line px-3 text-left" onClick={() => go((g) => chooseSpread(g, id))}>
              {SITE_BY_ID[id]?.name ?? id}
              {game.sites[id]?.state ? ` · ${STATE_LABEL[game.sites[id].state]}` : ""}
              {m.marks?.[id] ? ` · ${m.marks[id]}` : ""}
            </button>
          ))}
        </div>
      </Shell>
    );
  }

  if (m.kind === "fork") {
    const lodging = m.title === "Safe lodging" || m.options.some((o) => o.id === "lodge-health" || o.id === "lodge-sanity");
    const nightChoice = m.title === "Night";
    const harbour = m.options.some((o) => o.id.startsWith("harbour-"));
    const lockedFork = m.options.some((o) => o.id === "c5-safe" || o.id === "reward-deeds" || o.id.startsWith("press:"));
    return (
      <Shell title={m.title} onClose={lodging || nightChoice || harbour || lockedFork ? undefined : () => go(dismissChooser)}>
        {pickHint(game) === "hint-night" ? <HintCard id="hint-night" /> : null}
        {pickHint(game) === "hint-ward" ? <HintCard id="hint-ward" /> : null}
        {nightChoice && passDayReminder(game) ? <p data-pass-season-strip="" className="text-xs text-copper">{passDayReminder(game)}</p> : null}
        <p>{readLedger(m.text)}</p>
        {m.options.map((o) => (
          <button key={o.id} type="button" autoFocus={o.id.startsWith("harbour-pay:")} data-night-choice={nightChoice ? o.id : undefined} data-harbour={harbour ? o.id : undefined} disabled={!!o.blocked} className="min-h-11 w-full border border-line px-3 py-2 text-left disabled:pointer-events-none disabled:opacity-40" onClick={() => go((g) => fork(repairEmptyNight(g), o.id))}>
            <span className="font-display">{readLedger(o.label)}</span>
            {o.pills?.length ? (
              <span className="mt-1 flex flex-wrap gap-1">
                {o.pills.map((pill) => (
                  <span key={pill} className="border border-copper px-1.5 py-0.5 font-display text-xs tracking-[0.12em] text-copper">{pill}</span>
                ))}
              </span>
            ) : null}
            {o.blocked || (!o.pills?.length && o.detail) ? <span className="mt-0.5 block text-sm text-parchment-dim">{readLedger(o.blocked || o.detail)}</span> : null}
            {o.id === "case" && p.professionId === "inspector" ? <span className="mt-0.5 block text-sm text-copper">Extra Evidence on Full</span> : null}
          </button>
        ))}
      </Shell>
    );
  }

  if (m.kind === "final") {
    return (
      <Shell title="The final stand">
        <p>
          {p.health <= 0 ? "The body is finished." : "The mind has left."} One act remains, and it will succeed. Then the lamp passes.
        </p>
        <div className="grid gap-2">
          <Btn onClick={() => go((g) => finalStand(g, "truth"))}>Speak a truth (+2 deeds, then the stand costs 5)</Btn>
          {game.sites[p.site]?.manifestation ? <Btn onClick={() => go((g) => finalStand(g, "horror"))}>Banish the horror here</Btn> : null}
          <Btn onClick={() => go((g) => finalStand(g, "thread"))}>Spend it on the turning of your thread</Btn>
        </div>
      </Shell>
    );
  }

  if (m.kind === "heir") {
    const fallen = game.players.find((pl) => pl.heir && !pl.alive);
    const ledger = fallen ? inheritanceSummary(fallen) : null;
    return (
      <Shell title="Mourning Telegram — Inheritance">
        <div data-inheritance-telegram="" className="space-y-4">
          <div className="border border-copper/70 bg-panel-2 p-3">
            <p className="font-display text-xs tracking-[0.22em] uppercase text-copper">
              Westminster Telegraph Office · Priority Dispatch · Day {game.day}
            </p>
            {ledger ? (
              <>
                <p className="mt-2 font-display text-lg text-parchment">
                  {ledger.fallenName} <span className="text-sm text-parchment-dim">({ledger.fallenCalling})</span>
                </p>
                <p className="text-sm text-parchment-dim">Last seen at {ledger.finalSite}.</p>
                <p className="mt-1 italic text-parchment-dim">{ledger.epitaph}</p>
                <div data-inheritance-ledger="" className="mt-3 space-y-1 border-t border-line pt-2 text-sm">
                  <p><span className="text-copper">Inherited Purse:</span> {ledger.purseText}</p>
                  <p><span className="text-copper">Deeds Carried:</span> {ledger.deedsText}</p>
                  <p>
                    <span className="text-copper">Evidence Passed On (half, rounded up):</span>{" "}
                    {ledger.evidenceTotal > 0
                      ? `T ${ledger.evidence.T} · F ${ledger.evidence.F} · A ${ledger.evidence.A} · C ${ledger.evidence.C}`
                      : "None in the coat"}
                  </p>
                  {ledger.companionName ? (
                    <p><span className="text-copper">Surviving Companion:</span> {ledger.companionName}</p>
                  ) : null}
                  <p data-inheritance-heirloom="">
                    <span className="text-copper">Heirloom Relic:</span> {ledger.heirloomName ?? "none"}
                  </p>
                  <p data-inheritance-last-lead="">
                    <span className="text-copper">Last Lead:</span> {ledger.finalSite} — +1 on your first Investigate or Confrontation roll there. Here fell {ledger.fallenName ?? "the investigator"}.
                  </p>
                </div>
              </>
            ) : (
              <p className="mt-2 text-parchment-dim">Choose who picks up the coat. They will not be the same person.</p>
            )}
          </div>

          <p className="text-sm text-parchment-dim">Select who answers the wire and inherits the case:</p>

          <div className="grid gap-3">
            {m.options.map((id) => {
              const prof = PROF_BY_ID[id];
              if (!prof) return null;
              const art = callingArtFor(id);
              const imgSrc = portraitFor(id, 1);
              return (
                <button
                  key={id}
                  type="button"
                  data-heir-option={id}
                  className="flex min-h-11 w-full items-start gap-3 border border-line bg-panel-2 p-3 text-left transition-colors hover:border-copper"
                  onClick={() => go((g) => chooseHeir(g, id))}
                >
                  {imgSrc ? (
                    <span className="lh-cabinet block h-[106px] w-20 shrink-0 overflow-hidden">
                      <img src={imgSrc} alt={portraitAltFor(id, 1)} loading="lazy" className="h-full w-full object-cover object-top" />
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-lg text-parchment">{prof.name}</span>
                      {prof.star ? <span className="text-xs tracking-widest text-copper">BEGINNER</span> : null}
                    </span>
                    <span className="block font-display text-sm text-parchment-dim">{prof.sample}</span>
                    <span className="mt-1 block text-sm text-parchment-dim">{prof.blurb}</span>
                    <span className="mt-1.5 block text-xs text-parchment-dim">
                      Starts at {SITE_BY_ID[prof.start]?.name} · Inherited purse: {ledger ? ledger.purseText : "Carried estate"}
                    </span>
                    <span className="mt-1 block text-xs text-parchment">
                      STR {prof.stats.STR} · CHA {prof.stats.CHA} · LOR {prof.stats.LOR} · PER {prof.stats.PER} · INT {prof.stats.INT} · WIL {prof.stats.WIL}
                    </span>
                    <span className="mt-1 block text-xs text-parchment-dim">
                      <span className="text-copper">Strength:</span> {prof.strength.text}
                    </span>
                    {art ? (
                      <span className="mt-0.5 block text-xs text-parchment-dim">
                        <span className="text-copper">Art:</span> {art.name}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Shell>
    );
  }

  if (m.kind === "sheet") {
    return (
      <Shell title={p.name} onClose={() => go(closeModal)}>
        <p className="text-parchment-dim">{prof?.blurb}</p>
        {p.pastId ? (
          <p className="text-sm">
            <span className="text-copper">{BACKSTORIES.find((b) => b.id === p.pastId)?.name}.</span>{" "}
            <WithEvidence text={(() => {
              const b = BACKSTORIES.find((x) => x.id === p.pastId);
              return b ? `${pastEffect(b)}.` : "";
            })()} />
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-2 text-sm">
          {(Object.keys(STAT_NAME) as (keyof typeof STAT_NAME)[]).map((k) => (
            <p key={k}>
              <span className="text-copper">{k}</span> {p.stats[k]}
            </p>
          ))}
        </div>
        <p className="font-display text-sm text-copper"><TermPill id="standing">Standing</TermPill></p>
        {Object.keys(AREA_NAME).some((area) => (game.standing[area]?.[p.id] ?? 0) !== 0 || (game.infamy[area]?.[p.id] ?? 0) !== 0) ? (
          Object.keys(AREA_NAME).map((area) => {
            const n = game.standing[area]?.[p.id] ?? 0;
            const inf = game.infamy[area]?.[p.id] ?? 0;
            if (!n && !inf) return null;
            return (
              <p key={area} className="text-sm">
                {AREA_NAME[area]} {n}
                {inf ? ` · infamy ${inf}` : ""}
              </p>
            );
          })
        ) : (
          <p className="text-sm text-parchment-dim">No standing yet.</p>
        )}
        <div className="grid grid-cols-1 gap-1 text-sm">
          {Object.entries(p.skills).map(([id, n]) => (
            <p key={id}>
              {SKILL_NAME[id as keyof typeof SKILL_NAME]} {n}
              {(n ?? 0) >= 6 ? " · proficient · Mastery" : (n ?? 0) >= 4 ? " · proficient" : ""}
            </p>
          ))}
        </div>
        <p className="font-display text-sm text-copper">Passives</p>
        {prof?.passives.map((x) => (
          <p key={x.id} className="text-sm">
            {x.name}. {x.text}
          </p>
        ))}
        {sheetHooks(p).map((hook) => (
          <p key={hook.name} className={`text-sm ${hook.spent ? "text-parchment-dim" : "text-copper"}`}>{hook.spent ? `${hook.name} · Spent until dawn` : `${hook.name} · Ready`}</p>
        ))}
        <p className="text-sm">
          <span className="text-copper">{prof?.rite.name}.</span> {prof?.rite.text}
          {p.used.rite ? " · Spent until next Act" : " · Ready"}
        </p>
        {callingArtState(game, p) ? (
          <p className="text-sm">
            <span className="text-copper">{callingArtState(game, p)!.def.name}.</span> {callingArtState(game, p)!.def.summary}
            {callingArtState(game, p)!.spent ? " · Spent" : " · Ready"}
          </p>
        ) : null}
        <p className="font-display text-sm text-copper">Traits</p>
        {p.traits.map((id) => {
          const t = TRAITS.find((x) => x.id === id);
          return (
            <p key={id} className="text-sm">
              {t?.name}. {t?.text}
            </p>
          );
        })}
        <p className="font-display text-sm text-copper">The sealed letter</p>
        {p.revealed ? (
          <>
            <p className="text-sm">
              <span className="text-copper">Strength.</span> {prof?.strength.id === "s_journal_xp" ? <span className="text-copper">Material for the book. </span> : null}
              {prof?.strength.text}
            </p>
            <p className="text-sm">
              <span className="text-copper">Weakness.</span> {prof?.weakness.text}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-parchment-dim">Face down. The weakness is already at work.</p>
            {game.phase === "day" ? <Ghost onClick={() => go(reveal)}>Look, and lose 1 Sanity</Ghost> : null}
          </>
        )}
        {activeSynergies(p).length ? (
          <div data-synergies="" className="border border-copper/40 p-2 text-sm">
            <p className="font-display text-xs tracking-[0.16em] text-copper">Active Synergies</p>
            {activeSynergies(p).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        ) : null}
        <p className="font-display text-sm text-copper">Pockets</p>
        {p.items.length === 0 && !p.flags.includes("salts") ? <p className="text-sm text-parchment-dim">Empty.</p> : null}
        {p.items.map((it, i) => {
          const def = itemDef(it.id);
          return (
            <div key={`${it.id}-${i}`} className="flex items-center justify-between gap-2 text-sm">
              <span>{pocketLine(it.id, def?.name ?? it.id, it.uses, def?.text ?? "", p.flags.includes("salts"))}</span>
              {pocketUse(it.id, it.uses) ? (
                <button
                  type="button"
                  data-pocket-use={it.id}
                  className="min-h-12 min-w-14 shrink-0 border border-copper/50 bg-panel-2 px-4 py-2 font-display text-sm text-copper"
                  onClick={() => go((g) => useItem(g, i))}
                >
                  Use
                </button>
              ) : null}
            </div>
          );
        })}
        {p.flags.includes("salts") && !p.items.some((it) => it.id === "salts") ? (
          <p className="text-sm">{pocketLine("salts", "Smelling Salts", 0, itemDef("salts")?.text ?? "", true)}</p>
        ) : null}
        <p className="font-display text-sm text-copper">Relics and holdings</p>
        {p.relics.map((id) => {
          const spent = id === "canopic" ? p.flags.includes("canopic-used") : id === "mirror" ? p.flags.includes("mirror-used") : null;
          const tag = spent == null ? "" : spent ? (id === "canopic" ? " · Spent until next Act" : " · Spent until dawn") : " · Ready";
          return (
            <p key={id} className="text-sm">
              {relicDef(id)?.name}. {relicDef(id)?.text}
              {tag ? <span className={spent ? "text-parchment-dim" : "text-copper"}>{tag}</span> : null}
            </p>
          );
        })}
        {p.holdings.map((id) => (
          <p key={id} className="text-sm">
            {HOLDINGS.find((h) => h.id === id)?.name}
          </p>
        ))}
        {p.companion && (COMP_BY_ID[p.companion.id]?.name ?? "").trim() !== p.name.trim() ? (
          <div>
            <p className="font-display text-sm text-copper">Companion</p>
            <p className="text-sm">
              {COMP_BY_ID[p.companion.id]?.name} · Bond {p.companion.bond} · {p.companion.emotion}. {COMP_BY_ID[p.companion.id]?.text}
            </p>
            <Ghost onClick={() => go(dismissCompanion)}>Send them off</Ghost>
          </div>
        ) : null}
      </Shell>
    );
  }

  if (m.kind === "paper") {
    return <ChronicleBroadsheet game={game} mode="paper" onPrimary={() => go(closePaper)} onClose={() => go(closePaper)} />;
  }

  if (m.kind === "journal") {
    return (
      <Shell title="Journal" onClose={() => go(closeModal)}>
        {game.phase === "day" ? <Ghost onClick={() => { playSfx("page"); go((g) => openPaper(closeModal(g))); }}>Chronicle</Ghost> : null}
        {p.journal.length === 0 ? <p>The first page is still blank.</p> : null}
        {p.journal.map((e, i) => (
          <p key={`${e.day}-${i}`} className="break-words">
            <span className="text-copper">Day {e.day}.</span> <HauntedJournalText text={e.text} terror={game.terror} />
          </p>
        ))}
      </Shell>
    );
  }

  if (m.kind === "case") {
    return (
      <Shell title="The case" onClose={() => go(closeModal)}>
        <p className="text-sm text-parchment-dim">Pass the device if this is not your hour. Personal threads stay private.</p>
        <p className="font-display text-copper">THE WORLD</p>
        <p data-world-case="">{worldLine(game)}</p>
        {game.blocTension?.active ? (
          <p data-bloc-tension="" className="text-sm text-parchment-dim">
            Bloc Tension: {game.blocTension.label}
          </p>
        ) : null}
        {activeVeiledTruth(game) ? (
          <div data-veiled-truth={activeVeiledTruth(game)!.id} className="border border-copper p-2">
            <p className="font-display text-sm text-copper">Veiled Truth: {activeVeiledTruth(game)!.name}</p>
            <p className="text-sm text-parchment-dim">{activeVeiledTruth(game)!.rule}</p>
          </div>
        ) : null}
        <p className="font-display text-copper">{prof?.personal.title ?? "Personal"}</p>
        {prof?.personal.stages.map((s, i) => (
          <p key={s.title} className={i < p.personalStage ? "text-parchment" : i === p.personalStage ? "" : "text-parchment-dim"}>
            {i < p.personalStage ? "Done" : i === p.personalStage ? "Now" : "Sealed"} · {i <= p.personalStage ? s.title : "—"}
            {i === p.personalStage ? ` — ${s.prose}` : ""}
          </p>
        ))}
        {game.imperatives.map((imp) => {
          const def = IMP_BY_ID[imp.id];
          const stage = def?.stages[imp.stage];
          return (
            <div key={imp.id}>
              <p className="font-display text-copper">{def?.name}</p>
              <p className="text-sm text-parchment-dim">{def?.epithet}</p>
              <p>{stage ? `${stage.title}. ${stage.prose}` : "Resolved."}</p>
              {stage?.parts?.map((part) => (
                <p key={part.id} className="text-sm">
                  {imp.parts.includes(part.id) ? "Done" : "Open"} · {part.label}. {part.prose}
                </p>
              ))}
              <p className="text-sm text-parchment-dim">
                Clock {imp.clock}/6 · your seals {imp.seals[p.id] ?? 0}
              </p>
            </div>
          );
        })}
        <p className="font-display text-sm text-copper"><TermPill id="pressure">Pressure</TermPill></p>
        {game.pressures.length === 0 ? <p className="text-sm">The city is, for the moment, quiet.</p> : null}
        {game.pressures.map((pr) => {
          const def = PRESSURES.find((x) => x.id === pr.id);
          return (
            <div key={pr.uid}>
              <p className="text-sm break-words">
                {def?.name} at {SITE_BY_ID[pr.site]?.name}. {pr.deadline} night{pr.deadline === 1 ? "" : "s"}. {def?.text}
              </p>
              {pr.id === "P8" && p.evidence.A === 0 ? (
                <p className="mt-1 text-sm break-words" data-arcane-hint="">
                  Need Arcane? At the British Museum, choose Read under the lamps in the Reading Room. 2 Hours, no roll: +1 Arcane for 1 Sanity.
                </p>
              ) : null}
            </div>
          );
        })}
      </Shell>
    );
  }

  if (m.kind === "help") {
    return (
      <Shell title="How the hour works" onClose={() => go(closeModal)}>
        <p>You have a handful of hours. Each action spends some. The first investigator to pass takes the lamp tomorrow, and a shilling. When the hours are gone, one button passes the day. Mastery unlocks at Skill 6. Charm bonuses do not stack: only the highest flat Charm bonus counts, and Show the roll says so.</p>
        <p>Landing at the end of a journey draws the street's attention. A test you roll is a d12 plus Peril, against your stat and skill. Beat the total for a Full Success. Match it, or fall short by one, and the success is Complicated. A natural 1 is never a clean failure. A natural 12 means the die itself shows 12 before any bonuses or Peril — it always fails, and at Terror 10 or more (or under a weakness) it lets the city slip. On disadvantage the higher face is the one that counts. On advantage, the lower.</p>
        <p>Each night the city rolls a d20. On 1–2, Terror +1. On 3, Terror +1 and you may glimpse a Dream Vision. On 4, a site where someone is sleeping worsens one step. On 5–20, a quiet night. After three nights in a row with no Terror rise from this roll, the next one rolls two d20s and keeps the lower. If a World Imperative stage was completed today, the roll is skipped.</p>
        <p><WithEvidence text="Cleanse costs 2 Reagents and 3 hours. It improves this site one step, and a full success gives +1 Deeds. If it fails, you lose 2 Sanity and the Reagents. Great Cleansing costs 3 Reagents, 1 Arcane Evidence and 3 hours. It turns a Corrupted or Infested site Sanctified for 3 Deeds and +1 Standing. If it fails, you lose 3 Sanity, gain 1 Taint and lose the Reagents. Ward costs 1 Reagent and 1 hour. Rituals at a Sacred site cost 1 Reagent less (never below 1) unless the site is Corrupted. Buy Reagents at a Market for 2 shillings. While the Area is Hopeful, Market Reagents cost 1 shilling. A site that prints a cheaper stall (for example West India Docks at 1 shilling) keeps that printed price." /></p>
        <p>Encounters must be faced. A skilled sneak (Stealth 4+) can slip away from one a day, but never from a Manifestation.</p>
        <p>A breach opens when a corrupted place is struck again. The list shows 2–4 sites; you pick one. In London that is the same district, or a walk to the next one. Abroad it stays in the same city, plus at most one rail, expedition, or street that has a story reason. It does not cross the ocean. A Breach with nowhere to spread is its own card, names the site and the cause, and adds +1 Terror. A ward stops a spread.</p>
        <p>Finishing a world's turning point or reckoning is one way Terror falls. Answering a crisis, or a cleansing, are the others. A cleansing only works where the place is already wounded, and cannot be repeated at that place the same day. Every live crisis has its own Answer, including the Fog-Wraith. Closing a chooser only closes that window. It does not leave the table.</p>
        <p>Keys, when you are at the table: H help, Z sheet, J journal, P the case. Escape closes a chooser, except the night's safe lodging, which stays until the recovery is taken. An encounter or a confrontation stays until it is resolved.</p>
        <p className="text-parchment-dim">Spring, 1856. The fog is rising. The stars are wrong.</p>
      </Shell>
    );
  }

  if (m.kind === "act") {
    return (
      <Shell title="Act end">
        {m.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        <Btn onClick={() => go(advanceNight)}>Onward</Btn>
      </Shell>
    );
  }

  return (
    <Shell title="A moment" onClose={() => go(closeModal)}>
      <p>The street waits.</p>
    </Shell>
  );
}

const EXCHANGE_KINDS = [
  ["T", "Testimony"],
  ["F", "Forensic"],
  ["A", "Arcane"],
  ["C", "Chart"],
] as const;

function ExchangeModal({ game, go }: { game: Game; go: (fn: (g: Game) => Game) => void }) {
  const p = game.players[game.active];
  const [give, setGive] = useState<(typeof EXCHANGE_KINDS)[number][0] | null>(null);
  const [receive, setReceive] = useState<(typeof EXCHANGE_KINDS)[number][0] | null>(null);
  const giveName = EXCHANGE_KINDS.find(([k]) => k === give)?.[1];
  const receiveName = EXCHANGE_KINDS.find(([k]) => k === receive)?.[1];
  const breaks = !!(p && give && receive && exchangeBreaksCasebook(p, give, receive));
  return (
    <Shell title="Exchange Evidence" onClose={() => go(closeModal)}>
      <p>Give 2 Evidence of one kind and receive 1 of another kind. Once an Act.</p>
      <p className="mt-3 font-display text-sm">Give 2</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {EXCHANGE_KINDS.map(([key, name]) => (
          <button
            key={key}
            type="button"
            disabled={!p || p.evidence[key] < 2}
            aria-pressed={give === key}
            className="min-h-11 border border-line px-3 py-2 text-left disabled:opacity-40"
            onClick={() => {
              setGive(key);
              if (receive === key) setReceive(null);
            }}
          >
            {name} ({p?.evidence[key] ?? 0})
          </button>
        ))}
      </div>
      <p className="mt-3 font-display text-sm">Receive 1</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {EXCHANGE_KINDS.map(([key, name]) => (
          <button
            key={key}
            type="button"
            disabled={give === key}
            aria-pressed={receive === key}
            className="min-h-11 border border-line px-3 py-2 text-left disabled:opacity-40"
            onClick={() => setReceive(key)}
          >
            {name} ({p?.evidence[key] ?? 0})
          </button>
        ))}
      </div>
      {giveName && receiveName ? <p className="mt-3">Give 2 {giveName} · Receive 1 {receiveName}</p> : null}
      {breaks ? <p className="mt-2 text-sm text-copper">Spending this breaks your complete Casebook set (−3 Deeds).</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn disabled={!give || !receive} onClick={() => { if (give && receive) go((g) => confirmExchange(g, give, receive)); }}>Exchange</Btn>
        <Btn onClick={() => go(closeModal)}>Close</Btn>
      </div>
    </Shell>
  );
}
