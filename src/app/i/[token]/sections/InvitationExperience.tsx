"use client";

import { useCallback, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Invitation } from "@/content/invitation";
import styles from "../invitation.module.css";
import CoverGate from "./CoverGate";
import WorldWalkthrough from "./WorldWalkthrough";
import CoupleStage from "./CoupleStage";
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
          media={invitation.media.world}
          quote={invitation.quote}
          registerPrime={registerPrime}
          styles={styles}
        />

        <CoupleStage invitation={invitation} styles={styles} />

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
