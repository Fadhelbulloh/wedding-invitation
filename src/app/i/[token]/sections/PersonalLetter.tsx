import { invitation } from "@/content/invitation";
import { PHOTO_SLOTS, type PhotoUrls } from "@/lib/photo-slots";
import styles from "../letter.module.css";
import Envelope from "./Envelope";
import LetterMotion from "./LetterMotion";
import PhotoStack from "./PhotoStack";
import Reveal from "./Reveal";
import RouteMap from "./RouteMap";

export default function PersonalLetter({
  greeting,
  note,
  addressee,
  photos,
  signOff = "still",
  preview = false,
}: {
  greeting: string;
  note: string;
  addressee: string;
  photos: PhotoUrls;
  signOff?: "ink" | "still";
  preview?: boolean;
}) {
  const event = invitation.events[0];
  const names = `${invitation.couple.partner1} & ${invitation.couple.partner2}`;
  const cards = invitation.venueCards.flatMap((c) => {
    const src = photos[c.slot];
    return src ? [{ src, alt: c.alt, caption: c.caption }] : [];
  });
  const couple = PHOTO_SLOTS.filter((s) => s.startsWith("couple-")).flatMap(
    (slot) => photos[slot] ?? [],
  );
  return (
    <>
      <Envelope
        addressee={addressee}
        names={names}
        dateISO={invitation.dateISO.slice(0, 10)}
        dateDisplay={invitation.dateDisplay}
        eventLine={`${event.name}, ${event.venue}`}
        cards={cards}
        preview={preview}
      />
      <article id="surat" className={styles.letter}>
        <PhotoStack
          key={couple.join()}
          photos={couple}
          alt={`${invitation.couple.partner1} dan ${invitation.couple.partner2}`}
        />
        <Reveal as="h1">{greeting}</Reveal>
        <Reveal as="p">{note}</Reveal>
        <Reveal as="p" lang="en">
          With love,
          <br />
          <em className={styles.signature}>{names}</em>
          {signOff === "ink" && (
            <span style={{ display: "block", width: 150 }}>
              <LetterMotion asset="ink" width={256} height={24} />
            </span>
          )}
        </Reveal>
      </article>
      <section className={styles.details} aria-label="Waktu dan lokasi">
        <Reveal as="h2">{event.venue}</Reveal>
        <RouteMap label={`Ilustrasi perjalanan menuju ${event.venue}`} />
        <Reveal as="p">
          {event.name}
          <br />
          {invitation.dateDisplay}
        </Reveal>
        <Reveal as="p" className={styles.time}>
          {event.time}
        </Reveal>
        <p>
          <a className={styles.go} href={event.mapUrl} referrerPolicy="no-referrer">
            Buka peta
          </a>
        </p>
        <p className={styles.mapNote}>
          Gambar di atas ilustrasi, bukan rute sebenarnya.
        </p>
      </section>
    </>
  );
}
