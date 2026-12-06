import { cookies } from "next/headers";
import { expectedSession } from "@/lib/admin-auth";
import { MAX_MUSIC_BYTES, musicUrl, saveMusic } from "@/lib/music";

const messages: Record<string, string> = {
  invalid_audio: "File ini bukan MP3.",
  too_large: "Lagu terlalu besar. Batasnya 10 MB.",
};
const fail = (error: string, status = 400) => Response.json({ error }, { status });

// The MP3 is the raw request body.
export async function POST(req: Request) {
  if ((await cookies()).get("admin_session")?.value !== expectedSession())
    return fail("Sesi admin habis. Masuk lagi.", 401);
  // Reject by declared size before buffering the body.
  if (Number(req.headers.get("content-length")) > MAX_MUSIC_BYTES)
    return fail(messages.too_large, 413);
  try {
    await saveMusic(new Uint8Array(await req.arrayBuffer()));
  } catch (err) {
    const known = messages[err instanceof Error ? err.message : ""];
    return known ? fail(known) : fail("Lagu belum tersimpan. Coba lagi.", 500);
  }
  return Response.json({ url: await musicUrl() });
}
