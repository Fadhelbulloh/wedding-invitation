import { notFound } from "next/navigation";
import { invitation } from "@/content/invitation";
import { getGuest } from "@/lib/guests";
import { listMessages } from "@/lib/storage";
import InvitationExperience from "./sections/InvitationExperience";

export const dynamic = "force-dynamic";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const guest = await getGuest(token);
  if (!guest) notFound();

  const approved = await listMessages("approved");
  const serializedMessages = approved.map((m) => ({
    id: m.id,
    name: m.name,
    text: m.text,
    createdAt: m.createdAt,
  }));

  return (
    <InvitationExperience
      token={token}
      guest={guest}
      invitation={invitation}
      approvedMessages={serializedMessages}
    />
  );
}
