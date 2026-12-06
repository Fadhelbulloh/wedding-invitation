import { saveHouseholdReply } from "@/lib/household-reply";

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }
  if (typeof body?.token !== "string" || !body.token)
    return new Response("invalid token", { status: 403 });
  try {
    await saveHouseholdReply(body.token, body);
    return new Response(null, { status: 204 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "unknown household")
      return new Response("invalid token", { status: 403 });
    if (msg === "invalid reply") return new Response(msg, { status: 400 });
    return new Response("save failed", { status: 500 });
  }
}
