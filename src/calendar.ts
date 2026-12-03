// Reminders through the phone's own Calendar: the app hands over an .ics
// file and the phone asks to add the events (with alarms). No server, and
// it works offline. Re-adding replaces the earlier events (same ids).

import { type CalEvent, calendar, type Journey, toIcs } from "./engine.js";

export function saveFile(name: string, type: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Adds the current phase's reminders to the calendar. Returns how many events. */
export function addToCalendar(j: Journey, now = Date.now()): number {
  const events: CalEvent[] = calendar(j, now);
  if (events.length > 0) saveFile("kovi-reminders.ics", "text/calendar", toIcs(events, now));
  return events.length;
}
