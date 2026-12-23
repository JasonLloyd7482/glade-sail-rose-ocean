export function belongsInStore(stamp: unknown, mine: string): boolean {
  if (mine) return stamp === mine || stamp == null || stamp === "";
  return stamp == null || stamp === "";
}

export function stampForStore<T extends { seat?: string }>(rec: T, mine: string): T {
  if (mine && (rec.seat == null || rec.seat === "")) return { ...rec, seat: mine };
  return rec;
}

export function decideSlotWrite<T extends { seat?: string }>(
  rec: T | null | undefined,
  mine: string,
  keep: (r: T) => boolean,
): T | null {
  if (rec == null) return null;
  const stamped = stampForStore(rec, mine);
  if (!belongsInStore(stamped.seat, mine)) return null;
  return keep(stamped) ? stamped : null;
}

export function liveCopyCanRestore(
  live: { view?: string; slotIndex?: number | null } | null | undefined,
  index: number,
): boolean {
  return !!live && live.view === "table" && live.slotIndex === index;
}

export function recoverEmptySeatSlot(opts: {
  stored: unknown;
  live: { view?: string; slotIndex?: number | null } | null | undefined;
  bakReadable: boolean;
  deleted?: boolean;
  broken?: boolean;
  mine: string;
  index: number;
}): "live" | "bak" | null {
  if (!opts.mine) return null;
  if (opts.deleted || opts.broken) return null;
  if (opts.stored != null) return null;
  if (liveCopyCanRestore(opts.live, opts.index)) return "live";
  if (opts.bakReadable) return "bak";
  return null;
}

export function keepRawWhenIncomingNull(
  raw: unknown,
  mine: string,
  forceEmpty: boolean,
  readableForSeat: (rec: unknown) => boolean,
): unknown {
  if (forceEmpty) return null;
  if (raw == null) return null;
  if (readableForSeat(raw)) return raw;
  if (typeof raw === "object") {
    const stamp = (raw as { seat?: unknown }).seat;
    if (typeof stamp === "string" && stamp !== "" && stamp !== mine) return raw;
    if (mine && (stamp == null || stamp === "") && readableForSeat({ ...(raw as object), seat: mine })) return raw;
  }
  return null;
}
