import { readJson, updateJson } from "./storage.ts";
import type { Household, Notes } from "./letter.ts";
export { resolveNote, countAffected } from "./letter.ts";
export type { Household, Notes } from "./letter.ts";

const defaults: Notes = {
  general:
    "Tanggal 5 Juni nanti kami menikah. Kami senang sekali kalau bisa bertemu di Masjid Darussalam.",
  categories: {
    family:
      "Tanggal 5 Juni nanti kami akad. Kami ingin Tante dan Om duduk bersama keluarga hari itu. Semoga bisa datang, ya.",
  },
};
export function readNotes() {
  return readJson("letter-notes.json", defaults);
}
export async function editLetter(
  token: string,
  edit: Pick<Household, "greeting" | "noteMode" | "personalNote">,
) {
  if (!(await loadHousehold(token))) throw Error("Unknown household");
  await updateJson<Record<string, typeof edit>>("letters.json", {}, (all) => ({
    ...all,
    [token]: edit,
  }));
}
export function editNotes(edit: (n: Notes) => Notes) {
  return updateJson("letter-notes.json", defaults, edit);
}
export async function listHouseholds(): Promise<Record<string, Household>> {
  const [entries, edits] = await Promise.all([
    readJson<Record<string, string | Household>>("guests.json", {}),
    readJson<
      Record<string, Pick<Household, "greeting" | "noteMode" | "personalNote">>
    >("letters.json", {}),
  ]);
  return Object.fromEntries(
    Object.entries(entries).map(([token, entry]) => {
      const h: Household =
        typeof entry === "string"
          ? {
              greeting: `Untuk ${entry},`,
              members: [{ id: "member-1", name: entry }],
              category: "",
              noteMode: "default",
              personalNote: "",
            }
          : entry;
      return [
        token,
        { ...h, ...(Object.hasOwn(edits, token) ? edits[token] : {}) },
      ];
    }),
  );
}
export async function loadHousehold(token: string) {
  const rows = await listHouseholds();
  return Object.hasOwn(rows, token) ? rows[token] : null;
}
