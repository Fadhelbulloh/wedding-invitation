"use client";

import { useCallback, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Invitation } from "@/content/invitation";
import styles from "../invitation.module.css";
import CoverGate from "./CoverGate";
import WorldWalkthrough from "./WorldWalkthrough";
import Countdown from "./Countdown";
import LoveStorySection from "./LoveStorySection";
import GalleryGrid from "./GalleryGrid";
import RsvpForm from "./RsvpForm";
import MessageForm from "./MessageForm";
import WishesWall from "./WishesWall";
import WeddingGiftSection from "./WeddingGiftSection";

export interface ApprovedMessage {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface InvitationExperienceProps {
  token: string;
  guest: string;
  invitation: Invitation;
  approvedMessages: ApprovedMessage[];
}

interface SheetBand {
  key: string;
  id?: string;
  headingId?: string;
  asDiv?: boolean;
  content: ReactNode;
}

export default function InvitationExperience({
  token,
  guest,
  invitation,
  approvedMessages,
}: InvitationExperienceProps) {
  const [opened, setOpened] = useState(false);
  const primeRef = useRef<(() => void) | null>(null);

  const registerPrime = useCallback((fn: () => void) => {
    primeRef.current = fn;
  }, []);

  const handleOpen = useCallback(() => {
    primeRef.current?.();
    setOpened(true);
  }, []);

  const mapUrl = invitation.events.find((event) => Boolean(event.mapUrl))?.mapUrl;
  const hasGift = Boolean(
    invitation.gift &&
      (invitation.gift.accounts.length > 0 || Boolean(invitation.gift.address)),
  );

  const bands: SheetBand[] = [];

  if (invitation.events.length > 0 || invitation.liveStream) {
    bands.push({
      key: "events",
      id: "events",
      headingId: "events-heading",
      content: (
        <div className={styles.sheetCentered}>
          <h2 id="events-heading" className={styles.bandHeading}>
            Wedding Events
          </h2>
          <div className={styles.eventList}>
            {invitation.events.map((event) => (
              <div key={event.name} className={styles.eventItem}>
                <h3 className={styles.eventName}>{event.name}</h3>
                {event.dateDisplay && (
                  <p className={styles.eventDate}>{event.dateDisplay}</p>
                )}
                <p className={styles.eventTime}>{event.time}</p>
                <p className={styles.eventVenue}>{event.venue}</p>
                <p className={styles.eventAddress}>{event.address}</p>
                {event.mapUrl && (
                  <a
                    href={event.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.eventMapLink}
                  >
                    Open Maps
                  </a>
                )}
              </div>
            ))}
          </div>
          {invitation.liveStream && (
            <div className={styles.liveStream}>
              <h3 className={styles.liveStreamTitle}>{invitation.liveStream.title}</h3>
              <p className={styles.liveStreamNote}>{invitation.liveStream.note}</p>
              <a
                href={invitation.liveStream.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.liveStreamLink}
              >
                Watch Live
              </a>
            </div>
          )}
        </div>
      ),
    });
  }

  bands.push({
    key: "countdown",
    headingId: "countdown-heading",
    content: (
      <div className={styles.sheetCentered}>
        <h2 id="countdown-heading" className={styles.bandHeading}>
          Save the Date
        </h2>
        <div className={styles.countdownWrap}>
          <Countdown invitation={invitation} styles={styles} />
        </div>
      </div>
    ),
  });

  bands.push({
    key: "dress-code",
    headingId: "dress-code-heading",
    content: (
      <div className={styles.sheetCentered}>
        <h2 id="dress-code-heading" className={styles.bandHeading}>
          {invitation.dressCode.title}
        </h2>
        <p className={styles.dressCodeText}>{invitation.dressCode.text}</p>
        <ul className={styles.swatchList}>
          {invitation.dressCode.swatches.map((swatch) => (
            <li key={swatch.name} className={styles.swatchItem}>
              <span
                className={styles.swatchCircle}
                style={{ backgroundColor: swatch.hex }}
                title={swatch.name}
                aria-hidden="true"
              />
              <span className={styles.swatchName}>{swatch.name}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  });

  if (invitation.story.length > 0) {
    bands.push({
      key: "story",
      asDiv: true,
      content: <LoveStorySection chapters={invitation.story} styles={styles} />,
    });
  }

  if (invitation.gallery.length > 0) {
    bands.push({
      key: "gallery",
      headingId: "gallery-heading",
      content: (
        <>
          <h2 id="gallery-heading" className={styles.bandHeading}>
            Gallery
          </h2>
          <GalleryGrid images={invitation.gallery} styles={styles} />
        </>
      ),
    });
  }

  bands.push({
    key: "rsvp",
    id: "rsvp",
    headingId: "rsvp-heading",
    content: (
      <>
        <h2 id="rsvp-heading" className={styles.bandHeading}>
          RSVP
        </h2>
        <RsvpForm token={token} guestName={guest} styles={styles} />
      </>
    ),
  });

  bands.push({
    key: "messages",
    id: "messages",
    headingId: "wishes-heading",
    content: (
      <>
        <h2 id="wishes-heading" className={styles.bandHeading}>
          Wishes
        </h2>
        <MessageForm token={token} guestName={guest} styles={styles} />
        <div className={styles.wishesWrap}>
          <WishesWall messages={approvedMessages} styles={styles} />
        </div>
      </>
    ),
  });

  if (invitation.mapEmbedUrl || mapUrl) {
    bands.push({
      key: "location",
      headingId: "location-heading",
      content: (
        <>
          <h2 id="location-heading" className={styles.bandHeading}>
            Location
          </h2>
          {invitation.mapEmbedUrl && (
            <iframe
              src={invitation.mapEmbedUrl}
              className={styles.map}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Wedding venue map"
            />
          )}
          {mapUrl && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mapLink}
            >
              Open in Google Maps
            </a>
          )}
        </>
      ),
    });
  }

  if (hasGift && invitation.gift) {
    bands.push({
      key: "gift",
      asDiv: true,
      content: <WeddingGiftSection gift={invitation.gift} styles={styles} />,
    });
  }

  bands.push({
    key: "closing",
    headingId: "closing-heading",
    content: (
      <div className={styles.sheetCentered}>
        <h2 id="closing-heading" className={styles.closingGreeting}>
          {invitation.closing.greeting}
        </h2>
        <p className={styles.closingMessage}>{invitation.closing.message}</p>
        <p className={styles.closingSignature}>
          {invitation.couple.partner1} &amp; {invitation.couple.partner2}
        </p>
      </div>
    ),
  });

  const footerToneClass =
    bands.length % 2 === 0 ? styles.bandIvory : styles.bandSandstone;

  return (
    <main className={styles.main}>
      <CoverGate
        partner1={invitation.couple.partner1}
        partner2={invitation.couple.partner2}
        dateDisplay={invitation.dateDisplay}
        guest={guest}
        mobilePoster={invitation.media.world.mobileStart}
        desktopPoster={invitation.media.world.desktopStart}
        opened={opened}
        onOpen={handleOpen}
        styles={styles}
      />

      <div inert={!opened} aria-hidden={!opened}>
        <WorldWalkthrough
          invitation={invitation}
          registerPrime={registerPrime}
          styles={styles}
        />

        <div className={styles.sheet}>
          {bands.map((band, index) => {
            const toneClass =
              index % 2 === 0 ? styles.bandIvory : styles.bandSandstone;
            const bandClass = `${styles.band} ${toneClass}`;

            if (band.asDiv) {
              return (
                <div key={band.key} id={band.id} className={bandClass}>
                  <div className={styles.bandInner}>{band.content}</div>
                </div>
              );
            }

            return (
              <section
                key={band.key}
                id={band.id}
                className={bandClass}
                aria-labelledby={band.headingId}
              >
                <div className={styles.bandInner}>{band.content}</div>
              </section>
            );
          })}

          <footer className={`${styles.footer} ${footerToneClass}`}>
            <div className={styles.footerInner}>
              <p className={styles.footerNames}>
                {invitation.couple.partner1} &amp; {invitation.couple.partner2}
              </p>
              <p className={styles.footerDate}>{invitation.dateDisplay}</p>
            </div>
          </footer>
        </div>
      </div>
    </main>
  );
}
