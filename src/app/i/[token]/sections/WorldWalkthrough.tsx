"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Invitation } from "@/content/invitation";
import {
  computeUnifiedStageState,
  createSeekCoalescer,
  mapScrollProgressToTime,
  shouldIgnoreResize,
} from "@/lib/scroll-scrub";
import type { UnifiedStageState } from "@/lib/scroll-scrub";
import CoupleStage from "./CoupleStage";

interface WorldWalkthroughProps {
  invitation: Invitation;
  registerPrime: (fn: () => void) => void;
  styles: Record<string, string>;
}

const MOBILE_MEDIA_QUERY = "(max-width: 767px), (pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const COARSE_POINTER_QUERY = "(pointer: coarse)";

export default function WorldWalkthrough({
  invitation,
  registerPrime,
  styles,
}: WorldWalkthroughProps) {
  const { media, quote } = invitation;
  const worldMedia = media.world;

  const sectionRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const endPosterRef = useRef<HTMLImageElement>(null);
  const quoteRef = useRef<HTMLElement>(null);

  const primeRequestedRef = useRef(false);
  const primedRef = useRef(false);
  const syncFrameRef = useRef<(() => void) | null>(null);
  const stageSyncRef = useRef<((state: UnifiedStageState) => void) | null>(null);
  const gestureCleanupRef = useRef<(() => void) | null>(null);
  const attachGesturePrimeRef = useRef<(() => void) | null>(null);

  const [motionMode, setMotionMode] = useState<"pending" | "full" | "reduced">("pending");
  const [useMobile, setUseMobile] = useState<boolean | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  const registerStageSync = useCallback((fn: (state: UnifiedStageState) => void) => {
    stageSyncRef.current = fn;
    syncFrameRef.current?.();
  }, []);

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
        ? worldMedia.mobileVideo
        : worldMedia.desktopVideo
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
      const totalProgress =
        scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;

      const state = computeUnifiedStageState(totalProgress);

      if (quoteRef.current) {
        quoteRef.current.style.opacity = state.quoteOpacity.toFixed(4);
      }

      if (endPosterRef.current) {
        endPosterRef.current.style.opacity = state.endPosterOpacity.toFixed(4);
        endPosterRef.current.setAttribute(
          "aria-hidden",
          state.endPosterOpacity > 0.5 ? "false" : "true",
        );
      }

      if (mediaWrapRef.current) {
        mediaWrapRef.current.style.transform =
          state.stageProgress > 0
            ? `translate3d(0, ${state.parallax.bgYPercent.toFixed(3)}%, 0) scale(${state.parallax.bgScale.toFixed(4)})`
            : "translate3d(0, 0%, 0) scale(1)";
      }

      stageSyncRef.current?.(state);

      if (Number.isFinite(video.duration) && video.duration > 0) {
        const targetTime = mapScrollProgressToTime(
          state.corridorProgress,
          video.duration,
          0.25,
        );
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
      <>
        <section className={styles.worldReduced} aria-label="Mihrab courtyard">
          <picture>
            <source
              media="(min-width: 768px) and (pointer: fine)"
              srcSet={worldMedia.desktopStart}
            />
            <img
              src={worldMedia.mobileStart}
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

        <CoupleStage invitation={invitation} reducedMotion styles={styles} />
      </>
    );
  }

  const startPosterClass = [styles.worldPoster, videoReady && styles.worldPosterHidden]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      ref={sectionRef}
      className={styles.worldSection}
      aria-label={`Mihrab walkthrough and ${invitation.couple.partner1} & ${invitation.couple.partner2}`}
    >
      <div className={styles.worldSticky}>
        <div ref={mediaWrapRef} className={styles.worldMedia}>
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
          <picture>
            <source
              media="(min-width: 768px) and (pointer: fine)"
              srcSet={worldMedia.desktopStart}
            />
            <img
              src={worldMedia.mobileStart}
              alt=""
              className={startPosterClass}
              style={{ opacity: videoReady ? 0 : 1 }}
              decoding="async"
            />
          </picture>
          <picture>
            <source
              media="(min-width: 768px) and (pointer: fine)"
              srcSet={worldMedia.desktopEnd}
            />
            <img
              ref={endPosterRef}
              src={worldMedia.mobileEnd}
              alt=""
              className={styles.worldEndPoster}
              style={{ opacity: 0 }}
              decoding="async"
              aria-hidden={true}
            />
          </picture>
        </div>

        <CoupleStage
          invitation={invitation}
          reducedMotion={false}
          registerStageSync={registerStageSync}
          styles={styles}
        />

        <figure ref={quoteRef} className={styles.worldQuote} style={{ opacity: 0 }}>
          <blockquote className={styles.worldQuoteText}>{quote.text}</blockquote>
          <figcaption className={styles.worldQuoteAttr}>{quote.attribution}</figcaption>
        </figure>
      </div>
    </section>
  );
}
