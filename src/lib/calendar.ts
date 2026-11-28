import type { Invitation } from "../content/invitation.ts";

const DEFAULT_DURATION_MS = 3 * 60 * 60 * 1000;

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

export function buildInvitationIcs(
  inv: Pick<Invitation, "couple" | "dateISO" | "events">,
): string {
  const start = new Date(inv.dateISO);
  if (Number.isNaN(start.getTime())) {
    throw new Error(`Invalid dateISO: ${inv.dateISO}`);
  }
  const end = new Date(start.getTime() + DEFAULT_DURATION_MS);
  const startStamp = formatUtcTimestamp(start);
  const summary = `The Wedding of ${inv.couple.partner1} & ${inv.couple.partner2}`;
  const primary = inv.events[0];

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:wedding-${startStamp}@invitation`,
    `DTSTAMP:${formatUtcTimestamp(new Date())}`,
    `DTSTART:${startStamp}`,
    `DTEND:${formatUtcTimestamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
  ];

  if (primary) {
    lines.push(`LOCATION:${escapeIcsText(`${primary.venue} — ${primary.address}`)}`);
  }

  if (inv.events.length > 0) {
    const description = inv.events
      .map((e) => `${e.name} (${e.time}) — ${e.venue}`)
      .join("\n");
    lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR", "");
  return lines.join("\r\n");
}
