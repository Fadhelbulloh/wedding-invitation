import { cookies } from "next/headers";
import { expectedSession } from "@/lib/admin-auth";
import { loadHousehold } from "@/lib/households";
import { readPhoto } from "@/lib/photos";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slot: string }> },
) {
  const token = new URL(req.url).searchParams.get("t");
  const allowed =
    (token && (await loadHousehold(token))) ||
    (await cookies()).get("admin_session")?.value === expectedSession();
  if (!allowed) return new Response("forbidden", { status: 403 });
  const photo = await readPhoto((await params).slot);
  if (!photo) return new Response("not found", { status: 404 });
  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
