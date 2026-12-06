"use client";
import { useEffect, useRef, useState } from "react";

export default function LetterMotion({
  asset,
  width,
  height,
  play = true,
}: {
  asset: "date-fold" | "ink";
  width: number;
  height: number;
  play?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video || !play) return;
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      if (!video) return;
      if (pref.matches) {
        video.pause();
        setPlaying(false);
      } else {
        video.src = `/akad/${asset}.mp4`;
        void video.play().catch(() => setPlaying(false));
      }
    }
    update();
    pref.addEventListener("change", update);
    return () => {
      pref.removeEventListener("change", update);
      video.pause();
    };
  }, [asset, play]);
  return (
    <span
      aria-hidden="true"
      style={{
        display: "block",
        position: "relative",
        aspectRatio: `${width}/${height}`,
      }}
    >
      <img
        src={`/akad/${asset}.png`}
        alt=""
        width={width}
        height={height}
        style={{ width: "100%", height: "100%" }}
      />
      <video
        ref={ref}
        muted
        playsInline
        preload="none"
        onPlaying={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: playing ? 1 : 0,
        }}
      />
    </span>
  );
}
