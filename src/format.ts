// Small text helpers for times and amounts.

export function clock(t: number): string {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "20:00", "tomorrow 08:00" or "Sat 12:00". */
export function when(t: number, now: number): string {
  const a = new Date(t);
  const b = new Date(now);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(a) - day(b)) / 86_400_000);
  if (diff === 0) return clock(t);
  if (diff === 1) return `tomorrow ${clock(t)}`;
  if (diff === -1) return `yesterday ${clock(t)}`;
  return `${DAYS[a.getDay()]} ${clock(t)}`;
}

/** "3 h 12 min", "12 min", "under a minute". */
export function span(ms: number): string {
  const m = Math.round(Math.abs(ms) / 60_000);
  if (m < 1) return "under a minute";
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} min`;
  if (h >= 24) {
    const d = Math.floor(h / 24);
    return `${d} day${d > 1 ? "s" : ""}${h % 24 ? ` ${h % 24} h` : ""}`;
  }
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** "mm:ss" or "h:mm:ss" for a live timer. */
export function timer(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function times(rise: number): string {
  return `×${rise.toFixed(1)}`;
}
