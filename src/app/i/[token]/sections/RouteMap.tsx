"use client";
import { useEffect, useRef } from "react";
import styles from "../letter.module.css";

const route = "M24 226C130 226 70 140 160 140S210 66 276 66";

// Decorative: the server render already shows the car arrived, scroll only replays the trip.
export default function RouteMap({ label }: { label: string }) {
  const svg = useRef<SVGSVGElement>(null),
    trail = useRef<SVGPathElement>(null),
    car = useRef<SVGGElement>(null);
  useEffect(() => {
    const map = svg.current,
      path = trail.current,
      dot = car.current;
    if (!map || !path || !dot) return;
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const length = path.getTotalLength();
    let frame = 0;
    path.style.strokeDasharray = String(length);
    const set = () => {
      const m = map.getBoundingClientRect();
      const q = pref.matches
        ? 1
        : Math.min(1, Math.max(0, (innerHeight - m.top - m.height * 0.5) / (innerHeight * 0.45)));
      const a = path.getPointAtLength(q * length),
        b = path.getPointAtLength(Math.min(length, q * length + 1));
      const turn = q < 1 ? Math.atan2(b.y - a.y, b.x - a.x) * 57.3 : 0;
      path.style.strokeDashoffset = String(length * (1 - q));
      dot.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${turn})`);
      map.dataset.arrived = q === 1 ? "1" : "";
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
  }, []);
  return (
    <svg ref={svg} className={styles.map} viewBox="0 0 340 250" role="img" aria-label={label}>
      <g stroke="#6f3a50" strokeWidth="5">
        <path d="M0 60H150" />
        <path d="M90 0V250" />
        <path d="M200 250V150H340" />
        <path d="M230 0V110" />
      </g>
      <path d={route} stroke="#7d445c" strokeWidth="16" />
      <path ref={trail} d={route} stroke="#e9c98f" strokeWidth="3" />
      <circle className={styles.pulse} cx="296" cy="52" r="30" />
      <g transform="translate(296 40)" fill="#fff8eb">
        <path style={{ fill: "#fff8eb" }} d="M-16 20V8a16 16 0 0 1 32 0v12z" />
        <rect x="-24" y="20" width="48" height="5" />
        <rect x="21" y="-16" width="5" height="36" />
        <circle cx="23.5" cy="-19" r="3.5" />
      </g>
      <g ref={car} transform="translate(276 66)">
        <rect x="-12" y="-7" width="24" height="14" rx="5" fill="#e9c98f" />
        <rect x="-4" y="-5" width="9" height="10" rx="2" fill="#542638" />
      </g>
    </svg>
  );
}
