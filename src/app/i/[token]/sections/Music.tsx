"use client";
import { useEffect, useRef, useState } from "react";
import styles from "../letter.module.css";

// Browsers refuse sound before the guest touches the page, so the song starts on the first tap or key press.
export default function Music({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const a = audio.current;
    if (!a || !on) return;
    const events = ["click", "touchend", "keydown"];
    const stop = () => events.forEach((e) => removeEventListener(e, start));
    const start = () => void a.play().then(stop, () => {});
    // Silence while the invitation is in the background.
    const onHide = () => (document.hidden ? a.pause() : start());
    start();
    events.forEach((e) => addEventListener(e, start));
    document.addEventListener("visibilitychange", onHide);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onHide);
      a.pause();
    };
  }, [on]);
  return (
    <>
      <audio ref={audio} src={src} loop preload="none" />
      <button
        type="button"
        className={styles.music}
        aria-pressed={on}
        aria-label="Lagu"
        title={on ? "Matikan lagu" : "Nyalakan lagu"}
        onClick={() => setOn(!on)}
      >
        ♪
      </button>
    </>
  );
}
