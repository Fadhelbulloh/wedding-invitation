"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Invitation, PersonProfile } from "@/content/invitation";
import Countdown from "./Countdown";

interface CoupleStageProps {
  invitation: Invitation;
  styles: Record<string, string>;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MAX_TILT_PX = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function ProfileBeat({
  profile,
  styles,
}: {
  profile: PersonProfile;
  styles: Record<string, string>;
}) {
  return (
    <article className={[styles.stageBeat, styles.stageCard].filter(Boolean).join(" ")} data-stage-beat="">
      <h2 className={styles.profileShortName}>{profile.shortName}</h2>
      <p className={styles.profileFullName}>{profile.fullName}</p>
      <p className={styles.profileRelation}>{profile.relation}</p>
      <p className={styles.profileParents}>{profile.parents}</p>
      {profile.socialUrl && profile.socialHandle && (
        <a
          href={profile.socialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.profileSocial}
        >
          {profile.socialHandle}
        </a>
      )}
    </article>
  );
}

export default function CoupleStage({ invitation, styles }: CoupleStageProps) {
  const containerRef = useRef<HTMLElement>(null);

  const tiltBgRef = useRef<HTMLDivElement>(null);
  const tiltMidRef = useRef<HTMLDivElement>(null);
  const tiltCoupleRef = useRef<HTMLDivElement>(null);
  const tiltFgRef = useRef<HTMLDivElement>(null);

  const layerBgRef = useRef<HTMLDivElement>(null);
  const layerMidRef = useRef<HTMLDivElement>(null);
  const layerCoupleRef = useRef<HTMLDivElement>(null);
  const layerFgRef = useRef<HTMLDivElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const container = containerRef.current;
    if (!container) return;

    gsap.registerPlugin(ScrollTrigger);

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    let setTilt: ((nx: number, ny: number) => void) | null = null;

    const ctx = gsap.context(() => {
      const bg = layerBgRef.current;
      const mid = layerMidRef.current;
      const couple = layerCoupleRef.current;
      const fg = layerFgRef.current;

      if (bg && mid && couple && fg) {
        const tl = gsap.timeline({
          defaults: { ease: "none", force3D: true },
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });

        tl.fromTo(bg, { yPercent: 0, scale: 1 }, { yPercent: -4, scale: 1.08 }, 0)
          .fromTo(mid, { yPercent: 0, scale: 1 }, { yPercent: -8, scale: 1.14 }, 0)
          .fromTo(couple, { yPercent: 0, scale: 1 }, { yPercent: -5, scale: 1.06 }, 0)
          .fromTo(fg, { yPercent: 0, scale: 1 }, { yPercent: -14, scale: 1.22 }, 0);
      }

      const tiltTargets = [
        { el: tiltBgRef.current, factor: 0.25 },
        { el: tiltMidRef.current, factor: 0.5 },
        { el: tiltCoupleRef.current, factor: 0.67 },
        { el: tiltFgRef.current, factor: 1 },
      ]
        .filter((item): item is { el: HTMLDivElement; factor: number } => item.el !== null)
        .map(({ el, factor }) => ({
          factor,
          xTo: gsap.quickTo(el, "x", { duration: 0.45, ease: "power2.out", force3D: true }),
          yTo: gsap.quickTo(el, "y", { duration: 0.45, ease: "power2.out", force3D: true }),
        }));

      setTilt = (nx: number, ny: number) => {
        for (const { factor, xTo, yTo } of tiltTargets) {
          xTo(nx * MAX_TILT_PX * factor);
          yTo(ny * MAX_TILT_PX * factor);
        }
      };
    }, containerRef);

    const flushTilt = () => {
      rafId = 0;
      setTilt?.(targetX, targetY);
    };

    const scheduleTilt = (nx: number, ny: number) => {
      targetX = clamp(nx, -1, 1);
      targetY = clamp(ny, -1, 1);
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushTilt);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      scheduleTilt((event.clientX / w - 0.5) * 2, (event.clientY / h - 0.5) * 2);
    };

    const onPointerReset = () => {
      scheduleTilt(0, 0);
    };

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null && event.beta === null) return;
      const nx = event.gamma !== null ? event.gamma / 30 : 0;
      const ny = event.beta !== null ? (event.beta - 45) / 30 : 0;
      scheduleTilt(nx, ny);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerReset);
    window.addEventListener("blur", onPointerReset);
    if (typeof DeviceOrientationEvent !== "undefined") {
      window.addEventListener("deviceorientation", onDeviceOrientation, { passive: true });
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerReset);
      window.removeEventListener("blur", onPointerReset);
      if (typeof DeviceOrientationEvent !== "undefined") {
        window.removeEventListener("deviceorientation", onDeviceOrientation);
      }
      ctx.revert();
    };
  }, [reducedMotion]);

  const { couple, profiles, events, liveStream, dressCode, closing, media } = invitation;
  const stageClass = [styles.stage, reducedMotion && styles.stageReduced]
    .filter(Boolean)
    .join(" ");
  const cardBeatClass = [styles.stageBeat, styles.stageCard].filter(Boolean).join(" ");

  return (
    <section
      ref={containerRef}
      className={stageClass}
      aria-label={`${couple.partner1} and ${couple.partner2}`}
    >
      <div className={styles.stageViewport} aria-hidden="true">
        <div ref={tiltBgRef} className={styles.layerTilt}>
          <div ref={layerBgRef} className={styles.layerBg}>
            <picture>
              <source media="(min-width: 768px)" srcSet={media.world.desktopEnd} />
              <img
                src={media.world.mobileEnd}
                alt=""
                className={styles.layerImg}
                decoding="async"
              />
            </picture>
          </div>
        </div>

        <div ref={tiltMidRef} className={styles.layerTilt}>
          <div ref={layerMidRef} className={styles.layerMid}>
            <img
              src={media.stage.archMid}
              alt=""
              className={styles.layerImg}
              decoding="async"
            />
          </div>
        </div>

        <div ref={tiltCoupleRef} className={styles.layerTilt}>
          <div ref={layerCoupleRef} className={styles.layerCouple}>
            <img
              src={media.stage.coupleCutout}
              alt=""
              className={styles.layerCoupleImg}
              decoding="async"
            />
          </div>
        </div>

        <div ref={tiltFgRef} className={styles.layerTilt}>
          <div ref={layerFgRef} className={styles.layerFg}>
            <img
              src={media.stage.fgMashrabiya}
              alt=""
              className={styles.layerImg}
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className={styles.stageTrack}>
        {/* Beat 1: Couple Hero */}
        <article
          className={[styles.stageBeat, styles.stageHeroBeat].filter(Boolean).join(" ")}
          data-stage-beat=""
        >
          <div className={styles.stageHeroCard}>
            <h2 className={styles.stageHeroTitle}>
              {couple.partner1} &amp; {couple.partner2}
            </h2>
            <p className={styles.stageHeroDate}>{invitation.dateDisplay}</p>
          </div>
        </article>

        {/* Beat 2: Groom Profile */}
        <ProfileBeat profile={profiles.groom} styles={styles} />

        {/* Beat 3: Bride Profile */}
        <ProfileBeat profile={profiles.bride} styles={styles} />

        {/* Beat 4: Events & optional Live Stream */}
        <article className={cardBeatClass} data-stage-beat="">
          <div className={styles.eventList}>
            {events.map((event) => (
              <div key={event.name} className={styles.eventItem}>
                <h2 className={styles.eventName}>{event.name}</h2>
                {event.dateDisplay && (
                  <p className={styles.eventDate}>{event.dateDisplay}</p>
                )}
                <p className={styles.eventTime}>{event.time}</p>
                <p className={styles.eventVenue}>{event.venue}</p>
                <p className={styles.eventAddress}>{event.address}</p>
                {event.mapUrl && (
                  <a
                    href={event.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.eventMapLink}
                  >
                    Open Maps
                  </a>
                )}
              </div>
            ))}
          </div>
          {liveStream && (
            <div className={styles.liveStream}>
              <h2 className={styles.liveStreamTitle}>{liveStream.title}</h2>
              <p className={styles.liveStreamNote}>{liveStream.note}</p>
              <a
                href={liveStream.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.liveStreamLink}
              >
                Watch Live
              </a>
            </div>
          )}
        </article>

        {/* Beat 5: Dress Code */}
        <article className={cardBeatClass} data-stage-beat="">
          <h2 className={styles.dressCodeTitle}>{dressCode.title}</h2>
          <p className={styles.dressCodeText}>{dressCode.text}</p>
          <ul className={styles.swatchList}>
            {dressCode.swatches.map((swatch) => (
              <li key={swatch.name} className={styles.swatchItem}>
                <span
                  className={styles.swatchCircle}
                  style={{ backgroundColor: swatch.hex }}
                  title={swatch.name}
                  aria-hidden="true"
                />
                <span className={styles.swatchName}>{swatch.name}</span>
              </li>
            ))}
          </ul>
        </article>

        {/* Beat 6: Countdown & Save the Date */}
        <article className={cardBeatClass} data-stage-beat="">
          <Countdown invitation={invitation} styles={styles} />
        </article>

        {/* Beat 7: Closing Beat */}
        <article className={cardBeatClass} data-stage-beat="">
          <h2 className={styles.closingGreeting}>{closing.greeting}</h2>
          <p className={styles.closingMessage}>{closing.message}</p>
          <p className={styles.closingSignature}>
            {couple.partner1} &amp; {couple.partner2}
          </p>
        </article>
      </div>
    </section>
  );
}
