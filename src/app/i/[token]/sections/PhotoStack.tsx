"use client";
import { useRef, useState, type PointerEvent, type RefObject } from "react";
import styles from "../letter.module.css";
import Reveal from "./Reveal";

type Order = { top: number; bottom: number };

export default function PhotoStack({
  photos,
  alt,
}: {
  photos: string[];
  alt: string;
}) {
  const [used, setUsed] = useState(false);
  // Three frames at most; the rest wait off screen and trade places on a swipe.
  const [frames, setFrames] = useState(() => photos.slice(0, 3));
  const order = useRef<Order>({ top: 1, bottom: 0 });
  if (!frames.length) return null;
  const use = () => {
    if (used) return;
    setUsed(true);
    // Warm the cache so a swapped-in photo is ready when its frame returns.
    for (const src of photos.slice(3)) new Image().src = src;
  };
  const swap = (i: number) =>
    setFrames((now) => {
      const waiting = photos.filter((src) => !now.includes(src));
      if (!waiting.length) return now;
      const next = [...now];
      next[i] = waiting[Math.floor(Math.random() * waiting.length)];
      return next;
    });
  return (
    <Reveal
      className={styles.photos}
      data-count={frames.length}
      data-used={used ? "1" : ""}
    >
      {frames.map((src, i) => (
        <Polaroid
          key={i}
          src={src}
          alt={alt}
          index={i}
          order={order}
          onUse={use}
          onGone={() => swap(i)}
        />
      ))}
      <p className={styles.tip}>
        {frames.length > 1
          ? "Geser fotonya ke samping, atau ketuk"
          : "Fotonya bisa digeser"}
      </p>
    </Reveal>
  );
}

function Polaroid({
  src,
  alt,
  index,
  order,
  onUse,
  onGone,
}: {
  src: string;
  alt: string;
  index: number;
  order: RefObject<Order>;
  onUse: () => void;
  onGone: () => void;
}) {
  const drag = useRef<{ x: number; y: number; dx: number } | null>(null);
  const end = (el: HTMLElement, released: boolean) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    el.dataset.drag = "";
    if (released && Math.abs(d.dx) > 70) {
      el.style.translate = `${Math.sign(d.dx) * innerWidth}px 0`;
      setTimeout(() => {
        el.style.zIndex = String(--order.current.bottom);
        onGone();
        el.style.translate = "";
      }, 300);
      return;
    }
    el.style.translate = "";
    if (released && Math.abs(d.dx) < 6) el.dataset.wig = "1";
  };
  return (
    <figure
      className={`${styles.ph} ${styles[`p${index + 1}`]}`}
      onPointerDown={(e: PointerEvent<HTMLElement>) => {
        const el = e.currentTarget;
        drag.current = { x: e.clientX, y: e.clientY, dx: 0 };
        el.setPointerCapture(e.pointerId);
        el.style.zIndex = String(++order.current.top);
        el.dataset.drag = "1";
        onUse();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        d.dx = e.clientX - d.x;
        e.currentTarget.style.translate = `${d.dx}px ${(e.clientY - d.y) * 0.3}px`;
      }}
      onPointerUp={(e) => end(e.currentTarget, true)}
      // The browser cancels the pointer when a vertical move becomes a page scroll.
      onPointerCancel={(e) => end(e.currentTarget, false)}
      onAnimationEnd={(e) => (e.currentTarget.dataset.wig = "")}
    >
      <img src={src} alt={alt} draggable={false} />
    </figure>
  );
}
