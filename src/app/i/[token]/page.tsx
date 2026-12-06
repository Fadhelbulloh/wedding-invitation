import { notFound } from "next/navigation";
import { loadHousehold, readNotes, resolveNote } from "@/lib/households";
import { readHouseholdReply } from "@/lib/household-reply";
import PersonalLetter from "./sections/PersonalLetter";
import RsvpForm from "./sections/RsvpForm";
import styles from "./letter.module.css";

export const dynamic = "force-dynamic";
export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const h = await loadHousehold(token);
  if (!h) notFound();
  const [notes, reply] = await Promise.all([
    readNotes(),
    readHouseholdReply(token),
  ]);
  return (
    <main className={styles.paper}>
      <PersonalLetter
        greeting={h.greeting}
        note={resolveNote(h, notes)}
        signOff={notes.signOff}
      />
      <RsvpForm token={token} members={h.members} reply={reply} />
    </main>
  );
}
