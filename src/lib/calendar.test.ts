import test from "node:test";
import assert from "node:assert/strict";
import { buildInvitationIcs } from "./calendar.ts";

test("buildInvitationIcs emits valid UTC VEVENT with CRLF endings", () => {
  const ics = buildInvitationIcs({
    couple: { partner1: "Fadhel", partner2: "Nadiya" },
    dateISO: "2026-12-12T09:00:00+07:00",
    events: [
      {
        name: "Akad Nikah",
        time: "09:00 WIB",
        venue: "Masjid Al-Ikhlas, Jakarta",
        address: "Jl. Kemang Raya No. 1; South Jakarta\nIndonesia",
      },
    ],
  });
  assert.ok(ics.includes("\r\n"), "must use CRLF line endings");
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20261212T020000Z\r\n"));
  assert.ok(ics.includes("DTEND:20261212T050000Z\r\n"));
  assert.ok(ics.includes("SUMMARY:The Wedding of Fadhel & Nadiya\r\n"));
  assert.ok(ics.includes("LOCATION:Masjid Al-Ikhlas\\, Jakarta — Jl. Kemang Raya No. 1\\; South Jakarta\\nIndonesia\r\n"));
  assert.ok(ics.trimEnd().endsWith("END:VCALENDAR"));
});

test("buildInvitationIcs escapes backslashes and handles multiple or empty events", () => {
  const ics = buildInvitationIcs({
    couple: { partner1: "A\\B", partner2: "C" },
    dateISO: "2026-12-12T09:00:00+07:00",
    events: [],
  });
  assert.ok(ics.includes("SUMMARY:The Wedding of A\\\\B & C\r\n"));
  assert.ok(!ics.includes("LOCATION:"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});
