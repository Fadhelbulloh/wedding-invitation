"use client";

import { useEffect, useRef, useState } from "react";
import type { Invitation } from "@/content/invitation";
import {
  createSeekCoalescer,
  mapScrollProgressToTime,
  shouldIgnoreResize,
} from "@/lib/scroll-scrub";

interface WorldWalkthroughProps {
  media: Invitation["media"]["world"];
  quote: Invitation["quote"];
  registerPrime: (fn: () => void) => void;
  styles: Record<string, string>;
}

const MOBILE_MEDIA_QUERY = "(max-width: 767px), (pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const COARSE_POINTER_QUERY = "(pointer: coarse)";

function computeQuoteOpacity(progress: number): number {
  if (progress <= 0.12 || progress >= 0.52) return 0;
  if (progress < 0.18) return (progress - 0.12) / 0.06;
  if (progress > 0.46) return (0.52 - progress) / 0.06;
  return 1;
}

export default function WorldWalkthrough({
  media,
  quote,
  registerPrime,
  styles,
}: WorldWalkthroughProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const quoteRef = useRef<HTMLElement>(null);
  const primeRequestedRef = useRef(false);
  const primedRef = useRef(false);
  const atEndRef = useRef(false);
  const syncFrameRef = useRef<(() => void) | null>(null);
  const gestureCleanupRef = useRef<(() => void) | null>(null);
  const attachGesturePrimeRef = useRef<(() => void) | null>(null);

  const [motionMode, setMotionMode] = useState<"pending" | "full" | "reduced">("pending");
  const [useMobile, setUseMobile] = useState<boolean | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const reduceMq = window.matchMedia(REDUCED_MOTION_QUERY);
    const applyPreference = () => {
      if (reduceMq.matches) {
        setMotionMode("reduced");
      } else {
        setMotionMode("full");
        setUseMobile(window.matchMedia(MOBILE_MEDIA_QUERY).matches);
      }
    };
    applyPreference();
    reduceMq.addEventListener("change", applyPreference);
    return () => {
      reduceMq.removeEventListener("change", applyPreference);
    };
  }, []);

  useEffect(() => {
    registerPrime(() => {
      primeRequestedRef.current = true;
      const video = videoRef.current;
      if (!video) return;
      video
        .play()
        .then(() => {
          video.pause();
          primedRef.current = true;
          gestureCleanupRef.current?.();
          gestureCleanupRef.current = null;
          syncFrameRef.current?.();
        })
        .catch(() => {
          attachGesturePrimeRef.current?.();
        });
    });
    return () => {
      registerPrime(() => {});
    };
  }, [registerPrime]);

  const videoSrc =
    motionMode === "full" && useMobile !== null
      ? useMobile
        ? media.mobileVideo
        : media.desktopVideo
      : null;

  useEffect(() => {
    if (!videoSrc) {
      primedRef.current = false;
      setBlobUrl(null);
      setVideoReady(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    primedRef.current = false;
    setVideoReady(false);
    setBlobUrl(null);

    fetch(videoSrc, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch video: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [videoSrc]);

  useEffect(() => {
    const clearGestureListeners = () => {
      gestureCleanupRef.current?.();
      gestureCleanupRef.current = null;
    };

    if (motionMode !== "full" || !blobUrl) {
      attachGesturePrimeRef.current = null;
      clearGestureListeners();
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const attachGestureListeners = () => {
      if (primedRef.current || gestureCleanupRef.current) return;
      const onGesture = () => {
        clearGestureListeners();
        if (primedRef.current) return;
        video
          .play()
          .then(() => {
            video.pause();
            primedRef.current = true;
            syncFrameRef.current?.();
          })
          .catch(() => {});
      };
      window.addEventListener("pointerdown", onGesture, { once: true, passive: true });
      window.addEventListener("touchstart", onGesture, { once: true, passive: true });
      gestureCleanupRef.current = () => {
        window.removeEventListener("pointerdown", onGesture);
        window.removeEventListener("touchstart", onGesture);
      };
    };

    attachGesturePrimeRef.current = attachGestureListeners;

    if (primeRequestedRef.current && !primedRef.current) {
      attachGestureListeners();
    }

    return () => {
      attachGesturePrimeRef.current = null;
      clearGestureListeners();
    };
  }, [motionMode, blobUrl]);

  useEffect(() => {
    if (motionMode !== "full") return;
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    let rafId = 0;
    let lastWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;

    const coalescer = createSeekCoalescer(
      () => video.seeking,
      (targetTime) => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        const clamped = Math.min(video.duration, Math.max(0, targetTime));
        if (Math.abs(video.currentTime - clamped) < 0.008) return;
        video.currentTime = clamped;
      },
    );

    const tick = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - viewportHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;

      if (quoteRef.current) {
        quoteRef.current.style.opacity = String(computeQuoteOpacity(progress));
      }

      const nextAtEnd = progress >= 0.99;
      if (nextAtEnd !== atEndRef.current) {
        atEndRef.current = nextAtEnd;
        setAtEnd(nextAtEnd);
      }

      if (Number.isFinite(video.duration) && video.duration > 0) {
        const targetTime = mapScrollProgressToTime(progress, video.duration, 0.3);
        coalescer.request(targetTime);
      }
    };

    const scheduleTick = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncFrameRef.current = scheduleTick;

    const onLoadedData = () => {
      setVideoReady(true);
      if (primeRequestedRef.current && !primedRef.current) {
        video
          .play()
          .then(() => {
            video.pause();
            primedRef.current = true;
            gestureCleanupRef.current?.();
            gestureCleanupRef.current = null;
            scheduleTick();
          })
          .catch(() => {
            attachGesturePrimeRef.current?.();
          });
      }
      scheduleTick();
    };

    const onSeeked = () => {
      coalescer.flush();
    };

    const onResize = () => {
      const nextWidth = window.innerWidth;
      const isCoarse = window.matchMedia(COARSE_POINTER_QUERY).matches;
      if (shouldIgnoreResize(lastWidth, nextWidth, isCoarse)) return;
      lastWidth = nextWidth;
      viewportHeight = window.innerHeight;
      setUseMobile(window.matchMedia(MOBILE_MEDIA_QUERY).matches);
      scheduleTick();
    };

    const onOrientationChange = () => {
      // Force the ensuing settled resize event to refresh viewportHeight on iOS Safari.
      lastWidth = 0;
      viewportHeight = window.innerHeight;
      setUseMobile(window.matchMedia(MOBILE_MEDIA_QUERY).matches);
      scheduleTick();
    };

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("seeked", onSeeked);
    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange);

    if (video.readyState >= 2) {
      onLoadedData();
    } else {
      scheduleTick();
    }

    return () => {
      syncFrameRef.current = null;
      primedRef.current = false;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientationChange);
    };
  }, [motionMode]);

  if (motionMode === "reduced") {
    return (
      <section className={styles.worldReduced} aria-label="Mihrab courtyard">
        <picture>
          <source media="(min-width: 768px) and (pointer: fine)" srcSet={media.desktopStart} />
          <img
            src={media.mobileStart}
            alt=""
            className={styles.worldPoster}
            decoding="async"
          />
        </picture>
        <figure className={styles.worldQuote}>
          <blockquote className={styles.worldQuoteText}>{quote.text}</blockquote>
          <figcaption className={styles.worldQuoteAttr}>{quote.attribution}</figcaption>
        </figure>
      </section>
    );
  }

  const startPoster = useMobile === false ? media.desktopStart : media.mobileStart;
  const endPoster = useMobile === false ? media.desktopEnd : media.mobileEnd;

  const startPosterClass = [styles.worldPoster, videoReady && styles.worldPosterHidden]
    .filter(Boolean)
    .join(" ");
  const endPosterClass = [styles.worldEndPoster, atEnd && styles.worldEndPosterVisible]
    .filter(Boolean)
    .join(" ");

  return (
    <section ref={sectionRef} className={styles.worldSection} aria-label="Mihrab walkthrough">
      <div className={styles.worldSticky}>
        <div className={styles.worldMedia}>
          {motionMode === "full" && (
            <video
              ref={videoRef}
              className={styles.worldVideo}
              src={blobUrl ?? undefined}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          )}
          {useMobile === null ? (
            <picture>
              <source media="(min-width: 768px) and (pointer: fine)" srcSet={media.desktopStart} />
              <img
                src={media.mobileStart}
                alt=""
                className={startPosterClass}
                style={{ opacity: videoReady ? 0 : 1 }}
                decoding="async"
              />
            </picture>
          ) : (
            <img
              src={startPoster}
              alt=""
              className={startPosterClass}
              style={{ opacity: videoReady ? 0 : 1 }}
              decoding="async"
            />
          )}
          {useMobile !== null && (
            <img
              src={endPoster}
              alt=""
              className={endPosterClass}
              style={{ opacity: atEnd ? 1 : 0 }}
              decoding="async"
              aria-hidden={!atEnd}
            />
          )}
        </div>
        <figure
          ref={quoteRef}
          className={styles.worldQuote}
          style={{ opacity: 0 }}
        >
          <blockquote className={styles.worldQuoteText}>{quote.text}</blockquote>
          <figcaption className={styles.worldQuoteAttr}>{quote.attribution}</figcaption>
        </figure>
      </div>
    </section>
  );
}
