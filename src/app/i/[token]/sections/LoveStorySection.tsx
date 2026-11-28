"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Invitation } from "@/content/invitation";

interface LoveStorySectionProps {
  chapters: Invitation["story"];
  styles: Record<string, string>;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function LoveStorySection({ chapters, styles }: LoveStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingId = useId();

  useEffect(() => {
    if (chapters.length === 0) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const items = section.querySelectorAll<HTMLElement>("[data-story-chapter]");
      if (items.length === 0) return;

      gsap.from(items, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [chapters]);

  if (chapters.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className={styles.storySection}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className={styles.storyHeading}>
        Our Story
      </h2>
      <div className={styles.storyList}>
        {chapters.map((chapter, index) => {
          const chapterClass = [
            styles.storyChapter,
            index % 2 === 1 && styles.storyChapterAlt,
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <article
              key={`${chapter.title}-${chapter.date ?? index}`}
              className={chapterClass}
              data-story-chapter=""
            >
              {chapter.date && <p className={styles.storyDate}>{chapter.date}</p>}
              <h3 className={styles.storyTitle}>{chapter.title}</h3>
              <p className={styles.storyBody}>{chapter.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
