import { notFound } from "next/navigation";
import { loadHousehold, readNotes, resolveNote } from "@/lib/households";
import { envelopeCards, giftAccounts } from "@/lib/letter";
import { readHouseholdReply } from "@/lib/household-reply";
import { listPhotos } from "@/lib/photos";
import { invitation } from "@/content/invitation";
import GiftCards from "./sections/GiftCards";
import PersonalLetter from "./sections/PersonalLetter";
import Reveal from "./sections/Reveal";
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
  const [notes, reply, photos] = await Promise.all([
    readNotes(),
    readHouseholdReply(token),
    listPhotos(token),
  ]);
  return (
    <main className={styles.paper}>
      <PersonalLetter
        greeting={h.greeting}
        note={resolveNote(h, notes)}
        addressee={h.members.map((m) => m.name).join(" & ")}
        photos={photos}
        envelope={envelopeCards(notes)}
        signOff={notes.signOff}
      />
      <RsvpForm token={token} members={h.members} reply={reply} />
      <GiftCards accounts={giftAccounts(notes)} />
      <footer className={styles.tag}>
        <Reveal as="p">
          #forever
          <b>
            {invitation.couple.partner2[0]}
            {invitation.couple.partner1[0]}
          </b>
          er
        </Reveal>
        <p className={styles.credit}>
          Undangan ini kami buat sendiri.
          <small>
            Backend: {invitation.couple.partner1} · Frontend:{" "}
            {invitation.couple.partner2}
          </small>
        </p>
      </footer>
    </main>
  );
}
