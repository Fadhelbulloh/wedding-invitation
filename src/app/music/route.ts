import { cookies } from "next/headers";
import { expectedSession } from "@/lib/admin-auth";
import { loadHousehold } from "@/lib/households";
import { byteRange, readMusic } from "@/lib/music";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t");
  const allowed =
    (token && (await loadHousehold(token))) ||
    (await cookies()).get("admin_session")?.value === expectedSession();
  if (!allowed) return new Response("forbidden", { status: 403 });
  // ponytail: whole file read per request (10 MB cap). Stream from disk if traffic ever makes this matter.
  const bytes = await readMusic();
  if (!bytes) return new Response("not found", { status: 404 });
  // Safari only plays audio from servers that answer range requests.
  const range = byteRange(req.headers.get("range"), bytes.length);
  if (!range)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${bytes.length}` },
    });
  return new Response(new Uint8Array(bytes.subarray(range.start, range.end + 1)), {
    status: range.partial ? 206 : 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
      ...(range.partial && {
        "Content-Range": `bytes ${range.start}-${range.end}/${bytes.length}`,
      }),
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
