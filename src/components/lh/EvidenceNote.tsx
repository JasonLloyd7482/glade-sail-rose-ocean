import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const EVIDENCE_NOTE = "Evidence comes in four kinds: Testimony, Forensic, Arcane and Chart. Hold one of each to complete a Casebook, worth 3 Deeds at the end.";
const CROWDED_NOTE = "Crowded: people are about, so you are never Isolated here.";
export const EMPTIES_NOTE = "Crowded by day: the crowd goes home after dark, and you can be Isolated here.";
const EMPTIES_CAPTION = "Empties after dark";

export function shillings(n: number) {
  return `${n} shilling${n === 1 ? "" : "s"}`;
}

/** Display-only: rewrite legacy scoring words in stored lines. */
export function deedsWording(text: string) {
  return text.replace(/\bVP\b/g, "Deeds").replace(/\b1 Deeds\b/g, "1 Deed");
}

/** Player-facing ledger text. Stored lines may still say 2s; the sheet says shillings. */
export function readLedger(text: string) {
  return deedsWording(text).replace(/([+−-]?)(\d+)s\b/g, (_, sign: string, digits: string) => {
    const n = Number(digits);
    return `${sign === "-" ? "−" : sign}${n} shilling${n === 1 ? "" : "s"}`;
  });
}

export function WithEvidence({ text }: { text: string }) {
  const parts = text.split(/(Evidence)/g);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => (part === "Evidence" ? <EvidenceWord key={i} /> : <span key={i}>{part}</span>))}
    </>
  );
}

function placeNote(root: HTMLElement, note: HTMLElement) {
  const page = root.closest(".lh-manual-page") as HTMLElement | null;
  if (!page) {
    note.style.left = "0px";
    note.style.width = "16rem";
    note.style.top = "100%";
    note.style.bottom = "auto";
    return;
  }
  const pad = 8;
  const pageRect = page.getBoundingClientRect();
  const trig = root.getBoundingClientRect();
  const maxW = Math.max(140, Math.min(256, pageRect.width - 16));
  note.style.width = `${maxW}px`;
  note.style.top = "100%";
  note.style.bottom = "auto";
  note.style.marginTop = "0.25rem";
  note.style.marginBottom = "0";
  note.style.left = "0px";
  const width = note.getBoundingClientRect().width || maxW;
  let left = trig.left;
  if (left + width > pageRect.right - pad) left = pageRect.right - pad - width;
  if (left < pageRect.left + pad) left = pageRect.left + pad;
  note.style.left = `${left - trig.left}px`;
  const rect = note.getBoundingClientRect();
  if (rect.bottom > pageRect.bottom - pad && trig.top - rect.height > pageRect.top + pad) {
    note.style.top = "auto";
    note.style.bottom = "100%";
    note.style.marginTop = "0";
    note.style.marginBottom = "0.25rem";
  }
}

function EvidenceWord() {
  const rootRef = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);
  const suppressHover = useRef(false);
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const [keyed, setKeyed] = useState(false);
  const shown = pinned || hover || keyed;
  const bookHost = shown && rootRef.current?.closest(".lh-manual-page") ? rootRef.current.closest("li, p") : null;

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHover(false);
        setKeyed(false);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setPinned(false);
        setHover(false);
        setKeyed(false);
        suppressHover.current = true;
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [shown]);

  useEffect(() => {
    if (!hover || !rootRef.current?.closest(".lh-manual-page")) return;
    const onMove = (e: PointerEvent) => {
      const root = rootRef.current;
      const host = root?.closest("li, p");
      const t = e.target as Node | null;
      if (!t || root?.contains(t) || noteRef.current?.contains(t) || host?.contains(t)) return;
      setHover(false);
    };
    document.addEventListener("pointermove", onMove);
    return () => document.removeEventListener("pointermove", onMove);
  }, [hover]);

  useLayoutEffect(() => {
    if (!shown || bookHost || !rootRef.current || !noteRef.current) return;
    placeNote(rootRef.current, noteRef.current);
  }, [shown, bookHost]);

  return (
    <span ref={rootRef} className="relative inline-block">
      <span
        tabIndex={0}
        role="button"
        data-evidence-word=""
        className="cursor-help underline decoration-dotted underline-offset-2"
        aria-expanded={shown}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse" || suppressHover.current) return;
          setHover(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          suppressHover.current = false;
          if (rootRef.current?.closest(".lh-manual-page")) return;
          setHover(false);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) setKeyed(true);
        }}
        onBlur={() => setKeyed(false)}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setHover(false);
          setPinned((v) => {
            if (v) suppressHover.current = true;
            return !v;
          });
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setPinned(false);
            setHover(false);
            setKeyed(false);
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            setPinned((v) => !v);
          }
        }}
      >
        Evidence
      </span>
      {shown && bookHost
        ? createPortal(
            <span ref={noteRef} role="tooltip" data-evidence-note="" className="lh-evidence-note">
              {EVIDENCE_NOTE}
            </span>,
            bookHost,
          )
        : null}
      {shown && !bookHost ? (
        <span
          ref={noteRef}
          role="tooltip"
          data-evidence-note=""
          className="absolute z-30 border border-copper bg-ink p-2 text-left text-xs font-normal normal-case tracking-normal text-parchment"
          style={{ top: "100%", left: 0, width: "16rem", marginTop: "0.25rem", whiteSpace: "normal", overflowWrap: "break-word" }}
        >
          {EVIDENCE_NOTE}
        </span>
      ) : null}
    </span>
  );
}

type OpenStrip = { id: string; note: string; moon: boolean };

const StripCtx = createContext<{
  open: OpenStrip | null;
  toggle: (id: string, note: string, moon: boolean) => void;
  close: () => void;
} | null>(null);

/** One crowded strip for the whole map. A tap outside folds it and does not select the site underneath. */
export function CrowdStrips({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<OpenStrip | null>(null);
  const toggle = useCallback((id: string, note: string, moon: boolean) => {
    setOpen((cur) => (cur?.id === id ? null : { id, note, moon }));
  }, []);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    const outside = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest("[data-crowded], [data-empties], [data-crowd-strip]")) return;
      const swallow = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
        document.removeEventListener("click", swallow, true);
      };
      document.addEventListener("click", swallow, true);
      window.setTimeout(() => document.removeEventListener("click", swallow, true), 500);
      e.preventDefault();
      e.stopPropagation();
      setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [open]);

  return <StripCtx.Provider value={{ open, toggle, close }}>{children}</StripCtx.Provider>;
}

function useStrip() {
  return useContext(StripCtx);
}

function CrowdMark({ id, note, glyph }: { id: string; note: string; glyph: boolean }) {
  const ctx = useStrip();
  const open = ctx?.open?.id === id;
  const toggle = (e: { preventDefault: () => void; stopPropagation: () => void }) => {
    e.preventDefault();
    e.stopPropagation();
    ctx?.toggle(id, note, note === EMPTIES_NOTE);
  };
  return (
    <span
      tabIndex={0}
      role="button"
      data-strip-key={id}
      data-crowded={glyph ? undefined : ""}
      data-empties={glyph ? "" : undefined}
      aria-expanded={open}
      className={
        glyph
          ? `lh-moon inline-block font-display text-[0.65rem] text-copper${open ? " is-lit" : ""}`
          : `lh-crowded inline-block font-display text-[0.65rem] tracking-[0.16em] text-copper${open ? " is-lit" : ""}`
      }
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={toggle}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          ctx?.close();
        } else if (e.key === "Enter" || e.key === " ") toggle(e);
      }}
    >
      {glyph ? (
        <>
          <span className="lh-moon-glyph" aria-hidden="true">
            ☾
          </span>{" "}
          {EMPTIES_CAPTION}
        </>
      ) : (
        "CROWDED"
      )}
    </span>
  );
}

/** Unfolds under the tile's subline. In normal flow, so the row grows and the tiles below ease down. */
export function CrowdStrip({ place, siteId }: { place: "tile" | "card"; siteId: string }) {
  const ctx = useStrip();
  const ref = useRef<HTMLSpanElement>(null);
  const mine = ctx?.open?.id.startsWith(`${place}:${siteId}:`) ? ctx.open : null;
  useLayoutEffect(() => {
    const strip = ref.current;
    if (!mine || !strip) return;
    const word = document.querySelector(`[data-strip-key="${mine.id}"]`);
    if (!word) return;
    const wr = word.getBoundingClientRect();
    const sr = strip.getBoundingClientRect();
    const x = wr.left + wr.width / 2 - sr.left;
    strip.style.setProperty("--notch", `${Math.max(12, Math.min(Math.max(12, sr.width - 12), x))}px`);
  }, [mine]);
  if (!mine) return null;
  return (
    <span
      ref={ref}
      className="lh-strip-fold"
      data-crowd-strip=""
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        ctx?.close();
      }}
    >
      <span className="lh-strip-clip">
        <span role="note" className="lh-crowd-strip">
          {mine.moon ? (
            <span className="lh-strip-moon" aria-hidden="true">
              ☾{" "}
            </span>
          ) : null}
          {mine.note}
        </span>
      </span>
    </span>
  );
}

export function CrowdedWord({ note = CROWDED_NOTE, stripId }: { note?: string; stripId: string }) {
  return <CrowdMark id={stripId} note={note} glyph={false} />;
}

export function EmptiesMoon({ note = EMPTIES_NOTE, stripId }: { note?: string; stripId: string }) {
  return <CrowdMark id={stripId} note={note} glyph />;
}
