import { useEffect, type ReactNode } from "react";
import { GLOSSARY, GLOSSARY_LIST, type GlossaryTermId } from "@/game/glossary";

export function TermPill({ id, children }: { id: GlossaryTermId; children: ReactNode }) {
  return (
    <button
      type="button"
      data-glossary-term={id}
      className="inline border-b border-dotted border-copper/80 bg-transparent p-0 font-inherit text-inherit"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent("lh-glossary", { detail: id }));
      }}
    >
      {children}
    </button>
  );
}

export function GlossarySheet({
  termId,
  onClose,
  onPick,
}: {
  termId: GlossaryTermId;
  onClose: () => void;
  onPick: (id: GlossaryTermId) => void;
}) {
  const entry = GLOSSARY[termId] ?? GLOSSARY.peril;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Close glossary" className="absolute inset-0 bg-ink/50" onClick={onClose} />
      <div
        role="dialog"
        data-glossary-sheet={termId}
        className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[70vh] max-w-lg overflow-y-auto border-t-2 border-copper bg-panel p-4"
      >
        <p className="font-display text-lg text-parchment">{entry.term}</p>
        <p className="mt-2 text-sm leading-snug text-parchment">{entry.text}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {GLOSSARY_LIST.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`min-h-11 border px-2 font-display text-xs ${item.id === termId ? "border-copper text-copper" : "border-line text-parchment-dim"}`}
              onClick={() => onPick(item.id)}
            >
              {item.term}
            </button>
          ))}
        </div>
        <button type="button" className="mt-3 min-h-11 w-full border border-line px-3 font-display text-sm text-parchment" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
