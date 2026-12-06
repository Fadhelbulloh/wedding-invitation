"use client";
import { useEffect, useRef } from "react";
import styles from "../letter.module.css";

// Jl. Wisata Utama, south to north past the roundabout, traced by eye from a street map.
const route =
  "M162 376C178 340 168 300 158 268S140 215 130 193S110 150 107 115S108 80 118 68";
// The car leaves when the map is well inside the screen and arrives just after its middle passes the screen's middle.
const startAt = 0.85,
  endAt = 0.4;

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
      const middle = (m.top + m.height / 2) / innerHeight;
      const q = pref.matches
        ? 1
        : Math.min(1, Math.max(0, (startAt - middle) / (startAt - endAt)));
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
    <svg ref={svg} className={styles.map} viewBox="0 0 296 400" role="img" aria-label={label}>
      <path d="M278 20C268 70 300 120 290 175S230 240 226 290S290 320 236 392" stroke="#fff8eb" strokeWidth="5" opacity="0.12" />
      <g stroke="#6f3a50" strokeWidth="4">
        <path d="M0 168C30 120 55 62 96 34" />
        <path d="M112 130L213 88L245 20" />
        <path d="M213 88C235 110 248 150 244 190C240 210 200 212 180 172" />
        <path d="M72 212L130 193L215 150" />
        <path d="M72 212C84 250 100 300 107 345" />
        <path d="M40 350L162 376L296 398" />
        <path d="M160 44L190 0" />
        <path d="M160 44L230 70" />
      </g>
      <path d={`${route}C128 56 145 48 160 44`} stroke="#7d445c" strokeWidth="13" />
      <g fill="#7d445c" stroke="#542638" strokeWidth="2">
        <circle cx="162" cy="376" r="8" />
        <circle cx="130" cy="193" r="8" />
        <circle cx="160" cy="44" r="8" />
      </g>
      <path ref={trail} d={route} stroke="#e9c98f" strokeWidth="3" />
      <text x="172" y="290" transform="rotate(72 172 290)">Jl. Wisata Utama</text>
      <text x="150" y="124" transform="rotate(-22 150 124)">Jl. Raya Kota Wisata</text>
      <circle className={styles.pulse} cx="88" cy="46" r="24" />
      <g transform="translate(88 40) scale(0.62)" fill="#fff8eb">
        <path style={{ fill: "#fff8eb" }} d="M-16 20V8a16 16 0 0 1 32 0v12z" />
        <rect x="-24" y="20" width="48" height="5" />
        <rect x="21" y="-16" width="5" height="36" />
        <circle cx="23.5" cy="-19" r="3.5" />
      </g>
      <g ref={car} transform="translate(118 68)">
        <rect x="-10" y="-6" width="20" height="12" rx="4" fill="#e9c98f" />
        <rect x="-3" y="-4" width="8" height="8" rx="2" fill="#542638" />
      </g>
    </svg>
  );
}
