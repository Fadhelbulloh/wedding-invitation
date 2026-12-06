"use client";
import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import styles from "../letter.module.css";

// Content is visible by default; it is only hidden once we know it sits below the fold and motion is allowed.
export default function Reveal({
  as: Tag = "div",
  className = "",
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "div" | "p" | "h1" | "h2" }) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"" | "out" | "in">("");
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      el.getBoundingClientRect().top < innerHeight
    )
      return;
    setState("out");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("in");
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      // @ts-expect-error one ref type for the four allowed tags
      ref={ref}
      data-rv={state}
      className={`${styles.rv} ${className}`}
      {...rest}
    />
  );
}
