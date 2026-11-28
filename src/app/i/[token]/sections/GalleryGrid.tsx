"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface GalleryGridProps {
  images: string[];
  styles: Record<string, string>;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function GalleryGrid({ images, styles }: GalleryGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerIndexRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);
  const touchStartRef = useRef<number | null>(null);

  const [lightbox, setLightbox] = useState<number | null>(null);

  const openLightbox = useCallback((index: number) => {
    lastTriggerIndexRef.current = index;
    setLightbox(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  const goPrev = useCallback(() => {
    setLightbox((prev) => {
      if (prev === null || images.length <= 1) return prev;
      return (prev - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const goNext = useCallback(() => {
    setLightbox((prev) => {
      if (prev === null || images.length <= 1) return prev;
      return (prev + 1) % images.length;
    });
  }, [images.length]);

  // Subtle staggered scroll reveal
  useEffect(() => {
    if (images.length === 0) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const grid = gridRef.current;
    if (!grid) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const items = grid.querySelectorAll<HTMLElement>("[data-gallery-item]");
      if (items.length === 0) return;

      gsap.from(items, {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: grid,
          start: "top 88%",
          once: true,
        },
      });
    }, gridRef);

    return () => ctx.revert();
  }, [images]);

  // Lock body scroll while lightbox is open
  useEffect(() => {
    if (lightbox === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox]);

  // Move focus into lightbox on open and restore to opening trigger on close
  useEffect(() => {
    const isOpen = lightbox !== null;
    if (isOpen && !wasOpenRef.current) {
      closeBtnRef.current?.focus();
    } else if (!isOpen && wasOpenRef.current) {
      const idx = lastTriggerIndexRef.current;
      if (idx !== null) {
        triggerRefs.current[idx]?.focus();
      }
    }
    wasOpenRef.current = isOpen;
  }, [lightbox]);

  // Keyboard navigation while lightbox is open
  useEffect(() => {
    if (lightbox === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightbox, closeLightbox, goPrev, goNext]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    touchStartRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartRef.current === null || e.changedTouches.length === 0) return;
      const diff = touchStartRef.current - e.changedTouches[0].clientX;
      touchStartRef.current = null;
      if (Math.abs(diff) < 50) return;
      if (diff > 0) goNext();
      else goPrev();
    },
    [goNext, goPrev],
  );

  if (images.length === 0) return null;

  const hasMultiple = images.length > 1;

  return (
    <>
      <div ref={gridRef} className={styles.gallery}>
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            ref={(el) => {
              triggerRefs.current[index] = el;
            }}
            type="button"
            className={styles.galleryItem}
            onClick={() => openLightbox(index)}
            aria-label={`View photo ${index + 1} of ${images.length}`}
            data-gallery-item=""
          >
            <img
              src={src}
              alt={`Wedding photo ${index + 1} of ${images.length}`}
              className={styles.galleryImage}
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>

      {lightbox !== null && (
        <div
          className={styles.lightboxOverlay}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
        >
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.lightboxClose}
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label="Close lightbox"
          >
            &times;
          </button>

          {hasMultiple && (
            <button
              type="button"
              className={styles.lightboxPrev}
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous photo"
            >
              &lsaquo;
            </button>
          )}

          <img
            className={styles.lightboxImage}
            src={images[lightbox]}
            alt={`Wedding photo ${lightbox + 1} of ${images.length}`}
            onClick={(e) => e.stopPropagation()}
          />

          {hasMultiple && (
            <button
              type="button"
              className={styles.lightboxNext}
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next photo"
            >
              &rsaquo;
            </button>
          )}
        </div>
      )}
    </>
  );
}
