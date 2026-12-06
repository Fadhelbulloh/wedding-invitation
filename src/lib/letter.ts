export type Household = {
  greeting: string;
  members: { id: string; name: string }[];
  category: string;
  noteMode: "personal" | "default";
  personalNote: string;
};
export type Notes = {
  general: string;
  categories: Record<string, string>;
  signOff?: "still" | "ink";
  envelope?: EnvelopeEntry[];
  gifts?: Gift[];
};
export type Gift = { bank: string; number: string; holder: string };
export const MAX_GIFTS = 2;
// Returns the accounts in storable form, or null when any entry is unusable.
export function cleanGifts(v: unknown): Gift[] | null {
  if (!Array.isArray(v) || v.length > MAX_GIFTS) return null;
  const out: Gift[] = [];
  for (const g of v) {
    if (
      typeof g?.bank !== "string" ||
      typeof g.number !== "string" ||
      typeof g.holder !== "string"
    )
      return null;
    const bank = g.bank.trim(),
      holder = g.holder.trim(),
      number = g.number.replace(/[\s-]/g, "");
    if (
      !bank ||
      bank.length > 40 ||
      !holder ||
      holder.length > 60 ||
      !/^\d{5,20}$/.test(number)
    )
      return null;
    out.push({ bank, number, holder });
  }
  return out;
}
export const giftAccounts = (n: Notes) => cleanGifts(n.gifts) ?? [];
export type EnvelopeEntry = { slot: VenueSlot; caption: string };
type VenueSlot = "gapura" | "teras" | "meja";
const venue: Record<VenueSlot, { alt: string; caption: string }> = {
  gapura: {
    alt: "Gapura bunga di Masjid Darussalam",
    caption: "Masuk lewat gapura ini",
  },
  teras: { alt: "Teras Masjid Darussalam", caption: "Teras masjid" },
  meja: { alt: "Meja akad di depan mihrab", caption: "Meja akad kami" },
};
const venueSlots = Object.keys(venue) as VenueSlot[];
export const MAX_CAPTION = 60;
// Photo cards in the envelope, in the hosts' order with their captions; anything missing or damaged falls back to the default.
export function envelopeCards(n: Notes) {
  const stored = Array.isArray(n.envelope) ? n.envelope : [];
  const order = [...new Set([...stored.map((e) => e?.slot), ...venueSlots])].filter(
    (s) => venueSlots.includes(s),
  );
  return order.map((slot) => {
    const caption = stored.find((e) => e?.slot === slot)?.caption;
    return {
      slot,
      alt: venue[slot].alt,
      caption:
        typeof caption === "string" && caption.trim()
          ? caption.trim().slice(0, MAX_CAPTION)
          : venue[slot].caption,
    };
  });
}
export function validEnvelope(v: unknown): v is EnvelopeEntry[] {
  return (
    Array.isArray(v) &&
    v.length === venueSlots.length &&
    new Set(v.map((e) => e?.slot)).size === venueSlots.length &&
    v.every(
      (e) =>
        venueSlots.includes(e?.slot) &&
        typeof e.caption === "string" &&
        !!e.caption.trim() &&
        e.caption.length <= MAX_CAPTION,
    )
  );
}
export function resolveNote(h: Household, n: Notes) {
  return h.noteMode === "personal" && h.personalNote.trim()
    ? h.personalNote
    : (Object.hasOwn(n.categories, h.category) && n.categories[h.category]) ||
        n.general;
}
export function countAffected(
  category: string | null,
  households: Household[],
  notes: Notes,
) {
  return households.filter((h) => {
    if (h.noteMode === "personal" && h.personalNote.trim()) return false;
    return category === null
      ? !(
          Object.hasOwn(notes.categories, h.category) &&
          notes.categories[h.category]
        )
      : h.category === category;
  }).length;
}
