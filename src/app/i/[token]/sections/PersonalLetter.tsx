import { invitation } from "@/content/invitation";
import { akadSpan } from "@/lib/akad-time";
import { envelopeCards } from "@/lib/letter";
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
  envelope,
  signOff = "still",
  preview = false,
}: {
  greeting: string;
  note: string;
  addressee: string;
  photos: PhotoUrls;
  envelope: ReturnType<typeof envelopeCards>;
  signOff?: "ink" | "still";
  preview?: boolean;
}) {
  const event = invitation.events[0];
  const names = `${invitation.couple.partner1} & ${invitation.couple.partner2}`;
  const cards = envelope.flatMap((c) => {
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
      <section id="pembuka" className={styles.opening} aria-label="Pembuka">
        <Reveal as="p" className={styles.salam}>
          {invitation.opening.salam}
        </Reveal>
        <Reveal as="p" className={styles.meaning}>
          {invitation.opening.meaning}
          <cite>{invitation.opening.source}</cite>
        </Reveal>
        <Reveal as="p">{invitation.opening.welcome}</Reveal>
      </section>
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
      <section className={styles.pair} aria-label="Mempelai">
        {invitation.people.map((person, i) => {
          const at = person.fullName.indexOf(person.call);
          return (
            <Reveal key={person.call}>
              {i > 0 && (
                <span className={styles.amp} aria-hidden="true">
                  &amp;
                </span>
              )}
              <h2 aria-label={`${person.fullName}, ${person.degree}`}>
                {person.fullName.slice(0, at)}
                <b>{person.fullName[at]}</b>
                {person.fullName.slice(at + 1)}
                <small>{person.degree}</small>
              </h2>
              <p>{person.parents}</p>
            </Reveal>
          );
        })}
      </section>
      <section className={styles.journey} aria-label="Perjalanan kami">
        <Reveal as="h2">Perjalanan kami</Reveal>
        <ol>
          {invitation.journey.map((step) => {
            const src = step.slot && photos[step.slot];
            return (
              <li key={step.when}>
                <Reveal>
                  <h3>{step.when}</h3>
                  {src && (
                    <figure>
                      <img src={src} alt={`${names}, ${step.when}`} />
                    </figure>
                  )}
                  <p>{step.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>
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
        <p className={styles.goRow}>
          <a className={styles.go} href={event.mapUrl} referrerPolicy="no-referrer">
            Buka peta
          </a>
          <a
            className={styles.go}
            href={`https://calendar.google.com/calendar/render?${new URLSearchParams(
              {
                action: "TEMPLATE",
                text: `${event.name} ${invitation.couple.partner2} & ${invitation.couple.partner1}`,
                dates: akadSpan().join("/"),
                location: event.venue,
                details: event.mapUrl ?? "",
              },
            )}`}
            target="_blank"
            rel="noreferrer"
          >
            Simpan ke Google Calendar
          </a>
        </p>
        <p className={styles.mapNote}>
          Pakai kalender lain? <a href="/akad.ics">Unduh file kalender</a>.
        </p>
        <p className={styles.mapNote}>
          Gambar di atas ilustrasi, bukan rute sebenarnya.
        </p>
      </section>
    </>
  );
}
