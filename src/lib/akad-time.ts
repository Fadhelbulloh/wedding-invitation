import { invitation } from "../content/invitation.ts";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
// dateISO is Jakarta wall time (UTC+7, no daylight saving); the akad runs 90 minutes.
export function akadSpan() {
  const start = new Date(`${invitation.dateISO}+07:00`);
  return [stamp(start), stamp(new Date(start.getTime() + 90 * 60_000))];
}
