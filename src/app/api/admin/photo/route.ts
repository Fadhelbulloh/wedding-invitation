import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { expectedSession } from "@/lib/admin-auth";
import { MAX_PHOTO_BYTES, listPhotos, savePhoto, type PhotoSlot } from "@/lib/photos";

const messages: Record<string, string> = {
  invalid_slot: "Slot foto tidak dikenal.",
  invalid_image: "File ini bukan gambar JPEG, PNG, atau WebP.",
  too_large: "Foto terlalu besar. Batasnya 1 MB.",
};
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if ((await cookies()).get("admin_session")?.value !== expectedSession())
    return fail("Sesi admin habis. Masuk lagi.", 401);
  // Reject by declared size before buffering the body.
  if (Number(req.headers.get("content-length")) > MAX_PHOTO_BYTES + 100_000)
    return fail(messages.too_large, 413);
  const form = await req.formData().catch(() => null);
  const slot = form?.get("slot"),
    file = form?.get("file");
  if (typeof slot !== "string" || !(file instanceof File))
    return fail("Permintaan tidak lengkap.");
  if (file.size > MAX_PHOTO_BYTES) return fail(messages.too_large, 413);
  try {
    await savePhoto(slot, new Uint8Array(await file.arrayBuffer()));
  } catch (err) {
    const known = messages[err instanceof Error ? err.message : ""];
    return known ? fail(known) : fail("Foto belum tersimpan. Coba lagi.", 500);
  }
  revalidatePath("/admin");
  return Response.json({ url: (await listPhotos())[slot as PhotoSlot] });
}
