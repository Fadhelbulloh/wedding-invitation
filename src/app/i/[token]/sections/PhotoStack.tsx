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
  const order = useRef<Order>({ top: 1, bottom: 0 });
  if (!photos.length) return null;
  return (
    <Reveal
      className={styles.photos}
      data-count={photos.length}
      data-used={used ? "1" : ""}
    >
      {photos.map((src, i) => (
        <Polaroid
          key={src}
          src={src}
          alt={alt}
          index={i}
          order={order}
          onUse={() => setUsed(true)}
        />
      ))}
      <p className={styles.tip}>
        {photos.length > 1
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
}: {
  src: string;
  alt: string;
  index: number;
  order: RefObject<Order>;
  onUse: () => void;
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
