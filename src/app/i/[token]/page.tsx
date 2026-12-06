import { notFound } from "next/navigation";
import { loadHousehold, readNotes, resolveNote } from "@/lib/households";
import { envelopeCards, giftAccounts } from "@/lib/letter";
import { readHouseholdReply } from "@/lib/household-reply";
import { musicUrl } from "@/lib/music";
import { listPhotos } from "@/lib/photos";
import { invitation } from "@/content/invitation";
import GiftCards from "./sections/GiftCards";
import Music from "./sections/Music";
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
  const [notes, reply, photos, music] = await Promise.all([
    readNotes(),
    readHouseholdReply(token),
    listPhotos(token),
    musicUrl(token),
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
          Made with love (and a few bugs) by {invitation.couple.partner1} &amp;{" "}
          {invitation.couple.partner2}.
        </p>
      </footer>
      {music && <Music src={music} />}
    </main>
  );
}
