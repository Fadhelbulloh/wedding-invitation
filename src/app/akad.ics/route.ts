import { invitation } from "@/content/invitation";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

export function GET() {
  const event = invitation.events[0];
  // dateISO is Jakarta wall time (UTC+7, no daylight saving); the akad runs 90 minutes.
  const start = new Date(`${invitation.dateISO}+07:00`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//forevernfer//akad//ID",
    "BEGIN:VEVENT",
    "UID:akad-2027@forevernfer.nadiya.my.id",
    `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + 90 * 60_000))}`,
    `SUMMARY:${event.name} ${invitation.couple.partner2} & ${invitation.couple.partner1}`,
    `LOCATION:${event.venue}`,
    `URL:${event.mapUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="akad.ics"',
    },
  });
}
