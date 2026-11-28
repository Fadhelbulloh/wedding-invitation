"use client";

import { useEffect } from "react";

interface CoverGateProps {
  partner1: string;
  partner2: string;
  dateDisplay: string;
  guest: string;
  mobilePoster: string;
  desktopPoster: string;
  opened: boolean;
  onOpen: () => void;
  styles: Record<string, string>;
}

export default function CoverGate({
  partner1,
  partner2,
  dateDisplay,
  guest,
  mobilePoster,
  desktopPoster,
  opened,
  onOpen,
  styles,
}: CoverGateProps) {
  useEffect(() => {
    if (opened) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [opened]);

  const rootClass = [styles.coverGate, opened && styles.coverGateOpened]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={rootClass}
      aria-label="Invitation cover"
      aria-hidden={opened}
      inert={opened}
    >
      <picture>
        <source media="(min-width: 768px) and (pointer: fine)" srcSet={desktopPoster} />
        <img
          src={mobilePoster}
          alt=""
          className={styles.coverMedia}
          decoding="async"
          fetchPriority="high"
        />
      </picture>
      <div className={styles.coverScrim} aria-hidden="true" />
      <div className={styles.coverContent}>
        <p className={styles.coverIntro}>The Wedding of</p>
        <h1 className={styles.coverTitle}>
          {partner1} &amp; {partner2}
        </h1>
        <p className={styles.coverDate}>{dateDisplay}</p>
        <p className={styles.coverGuest}>Dear, {guest}</p>
        <button
          type="button"
          className={styles.coverButton}
          onClick={onOpen}
          disabled={opened}
          tabIndex={opened ? -1 : undefined}
        >
          Open Invitation
        </button>
      </div>
    </section>
  );
}
