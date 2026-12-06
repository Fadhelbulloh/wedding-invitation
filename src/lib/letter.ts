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
};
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
