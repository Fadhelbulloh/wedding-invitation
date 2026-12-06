"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "../letter.module.css";
import LetterMotion from "./LetterMotion";

export type EnvelopeCard = { src: string; alt: string; caption: string };
const tilt = [
  [-3, -6],
  [4, 8],
  [-2, -4],
  [2, 4],
];

export default function Envelope({
  addressee,
  names,
  dateISO,
  dateDisplay,
  eventLine,
  cards,
  preview,
}: {
  addressee: string;
  names: string;
  dateISO: string;
  dateDisplay: string;
  eventLine: string;
  cards: EnvelopeCard[];
  preview: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The date fold plays once, when its card has risen out of the envelope.
  const [dateOut, setDateOut] = useState(preview);
  useEffect(() => {
    const trip = ref.current;
    if (!trip || preview) return;
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const set = () => {
      if (pref.matches) {
        trip.style.removeProperty("--p");
        trip.dataset.open = "";
        setDateOut(true);
        return;
      }
      const r = trip.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      trip.style.setProperty("--p", String(p));
      trip.dataset.open = p > 0.07 ? "1" : "";
      if (p > 0.2) setDateOut(true);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(set);
    };
    set();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    pref.addEventListener("change", set);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      pref.removeEventListener("change", set);
    };
  }, [preview]);
  const total = cards.length + 1;
  const place = (i: number) =>
    ({
      "--a": 0.1 + (i * 0.74) / total,
      "--r": `${tilt[i % 4][0]}deg`,
      "--x": `${tilt[i % 4][1]}px`,
    }) as CSSProperties;
  return (
    <div
      ref={ref}
      className={`${styles.trip} ${preview ? styles.still : ""}`}
      style={{ "--n": total } as CSSProperties}
    >
      <div className={styles.stage}>
        {!preview && (
          <div className={styles.top}>
            <span className={styles.mast}>{names}</span>
            <a href="#pembuka">Langsung ke surat</a>
          </div>
        )}
        <figure className={`${styles.card} ${styles.dateCard}`} style={place(0)}>
          <div className={styles.dateFace}>
            <LetterMotion
              asset="date-fold"
              width={700}
              height={276}
              play={dateOut}
            />
            <time dateTime={dateISO}>{dateDisplay}</time>
            <span>{eventLine}</span>
          </div>
        </figure>
        {cards.map((c, i) => (
          <figure key={c.src} className={styles.card} style={place(i + 1)}>
            <img src={c.src} alt={c.alt} />
            <figcaption>{c.caption}</figcaption>
          </figure>
        ))}
        <div className={styles.env}>
          <div className={styles.envBack} />
          <div className={styles.flap} />
          <div className={styles.envFront}>
            <small>Untuk</small>
            <b>{addressee}</b>
          </div>
        </div>
        <p className={styles.hint}>Scroll untuk membuka</p>
      </div>
    </div>
  );
}
