"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { expectedSession } from "@/lib/admin-auth";
import { editLetter, editNotes, listHouseholds } from "@/lib/households";
import { cleanGifts, countAffected, validEnvelope } from "@/lib/letter";

async function authorize() {
  if ((await cookies()).get("admin_session")?.value !== expectedSession())
    throw Error("Unauthorized");
}
export async function storeLetter(
  token: string,
  greeting: string,
  noteMode: "personal" | "default",
  personalNote: string,
) {
  await authorize();
  if (
    typeof token !== "string" ||
    typeof greeting !== "string" ||
    !greeting.trim() ||
    greeting.length > 160 ||
    typeof personalNote !== "string" ||
    personalNote.length > 3000 ||
    !["personal", "default"].includes(noteMode) ||
    (noteMode === "personal" && !personalNote.trim())
  )
    throw Error("Invalid letter");
  await editLetter(token, { greeting, noteMode, personalNote });
  revalidatePath("/admin");
}
export async function storeShared(
  category: string | null,
  text: string,
  expected: number,
) {
  await authorize();
  const households = Object.values(await listHouseholds());
  if (
    (category !== null &&
      (!category || !households.some((h) => h.category === category))) ||
    typeof text !== "string" ||
    !text.trim() ||
    text.length > 3000
  )
    throw Error("Invalid shared note");
  await editNotes((n) => {
    if (countAffected(category, households, n) !== expected)
      throw Error("Count changed");
    return category === null
      ? { ...n, general: text }
      : { ...n, categories: { ...n.categories, [category]: text } };
  });
  revalidatePath("/admin");
}
export async function storeSignOff(choice: "still" | "ink") {
  await authorize();
  if (choice !== "still" && choice !== "ink") throw Error("Invalid sign-off");
  await editNotes((n) => ({ ...n, signOff: choice }));
  revalidatePath("/admin");
}
export async function storeEnvelope(envelope: unknown) {
  await authorize();
  if (!validEnvelope(envelope)) throw Error("Invalid envelope");
  const clean = envelope.map((e) => ({ slot: e.slot, caption: e.caption.trim() }));
  await editNotes((n) => ({ ...n, envelope: clean }));
  revalidatePath("/admin");
}
export async function storeGifts(gifts: unknown) {
  await authorize();
  const clean = cleanGifts(gifts);
  if (!clean) throw Error("Invalid gifts");
  await editNotes((n) => ({ ...n, gifts: clean }));
  revalidatePath("/admin");
}
