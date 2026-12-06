import { akadSpan } from "@/lib/akad-time";
import { invitation } from "@/content/invitation";

export function GET() {
  const event = invitation.events[0];
  const [start, end] = akadSpan();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//forevernfer//akad//ID",
    "BEGIN:VEVENT",
    "UID:akad-2027@forevernfer.nadiya.my.id",
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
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
