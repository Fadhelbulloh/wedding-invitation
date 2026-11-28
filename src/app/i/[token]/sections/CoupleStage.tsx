"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { Invitation, PersonProfile } from "@/content/invitation";
import type { UnifiedStageState } from "@/lib/scroll-scrub";

interface CoupleStageProps {
  invitation: Invitation;
  reducedMotion: boolean;
  registerStageSync?: (fn: (state: UnifiedStageState) => void) => void;
  styles: Record<string, string>;
}

const MAX_TILT_PX = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function ProfileBeat({
  beatIndex,
  beatRef,
  profile,
  reducedMotion,
  styles,
}: {
  beatIndex: number;
  beatRef?: RefObject<HTMLElement | null>;
  profile: PersonProfile;
  reducedMotion: boolean;
  styles: Record<string, string>;
}) {
  return (
    <article
      ref={beatRef}
      className={[styles.stageBeat, styles.stageCard].filter(Boolean).join(" ")}
      data-stage-beat={String(beatIndex)}
      data-active={reducedMotion ? "true" : "false"}
      aria-hidden={reducedMotion ? undefined : true}
      inert={reducedMotion ? undefined : true}
      style={
        reducedMotion
          ? undefined
          : { opacity: 0, visibility: "hidden", pointerEvents: "none" }
      }
    >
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

export default function CoupleStage({
  invitation,
  reducedMotion,
  registerStageSync,
  styles,
}: CoupleStageProps) {
  const tiltMidRef = useRef<HTMLDivElement>(null);
  const tiltCoupleRef = useRef<HTMLDivElement>(null);
  const tiltFgRef = useRef<HTMLDivElement>(null);

  const layerMidRef = useRef<HTMLDivElement>(null);
  const layerCoupleRef = useRef<HTMLDivElement>(null);
  const layerFgRef = useRef<HTMLDivElement>(null);

  const beat0Ref = useRef<HTMLElement>(null);
  const beat1Ref = useRef<HTMLElement>(null);
  const beat2Ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !registerStageSync) return;

    registerStageSync((state) => {
      const { parallax, stageLayersOpacity, coupleOpacity, beats } = state;

      const mid = layerMidRef.current;
      if (mid) {
        mid.style.opacity = String(stageLayersOpacity);
        mid.style.transform = `translate3d(0, ${parallax.midYPercent.toFixed(3)}%, 0) scale(${parallax.midScale.toFixed(4)})`;
      }

      const couple = layerCoupleRef.current;
      if (couple) {
        couple.style.opacity = String(coupleOpacity);
        couple.style.transform = `translate3d(0, ${parallax.coupleYPercent.toFixed(3)}%, 0) scale(${parallax.coupleScale.toFixed(4)})`;
      }

      const fg = layerFgRef.current;
      if (fg) {
        fg.style.opacity = String(stageLayersOpacity);
        fg.style.transform = `translate3d(0, ${parallax.fgYPercent.toFixed(3)}%, 0) scale(${parallax.fgScale.toFixed(4)})`;
      }

      const beatEls = [beat0Ref.current, beat1Ref.current, beat2Ref.current];
      for (let i = 0; i < beatEls.length; i += 1) {
        const el = beatEls[i];
        const beat = beats[i];
        if (!el || !beat) continue;
        const visible = beat.opacity > 0.005;
        el.style.opacity = beat.opacity.toFixed(4);
        el.style.transform = `translate3d(0, ${beat.translateY.toFixed(2)}px, 0)`;
        el.style.visibility = visible ? "visible" : "hidden";
        el.style.pointerEvents = beat.active ? "auto" : "none";
        el.setAttribute("aria-hidden", beat.active ? "false" : "true");
        el.setAttribute("data-active", beat.active ? "true" : "false");
        el.toggleAttribute("inert", !beat.active);
      }
    });

    return () => {
      registerStageSync(() => {});
    };
  }, [reducedMotion, registerStageSync]);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const flushTilt = () => {
      rafId = 0;
      const targets: Array<[HTMLDivElement | null, number]> = [
        [tiltMidRef.current, 0.5],
        [tiltCoupleRef.current, 0.67],
        [tiltFgRef.current, 1],
      ];
      for (const [el, factor] of targets) {
        if (!el) continue;
        const x = targetX * MAX_TILT_PX * factor;
        const y = targetY * MAX_TILT_PX * factor;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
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
    };
  }, [reducedMotion]);

  const { couple, profiles, media } = invitation;

  if (reducedMotion) {
    return (
      <section
        className={[styles.stage, styles.stageReduced].filter(Boolean).join(" ")}
        aria-label={`${couple.partner1} and ${couple.partner2}`}
      >
        <div className={styles.stageViewport} aria-hidden="true">
          <div className={styles.layerBg}>
            <picture>
              <source
                media="(min-width: 768px) and (pointer: fine)"
                srcSet={media.world.desktopEnd}
              />
              <img
                src={media.world.mobileEnd}
                alt=""
                className={styles.layerImg}
                decoding="async"
              />
            </picture>
          </div>
          <div className={styles.layerTilt}>
            <div className={styles.layerMid}>
              <img src={media.stage.archMid} alt="" className={styles.layerImg} decoding="async" />
            </div>
          </div>
          <div className={styles.layerTilt}>
            <div className={styles.layerCouple}>
              <img
                src={media.stage.coupleCutout}
                alt=""
                className={styles.layerCoupleImg}
                decoding="async"
              />
            </div>
          </div>
          <div className={styles.layerTilt}>
            <div className={styles.layerFg}>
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
          <article
            className={[styles.stageBeat, styles.stageHeroBeat].filter(Boolean).join(" ")}
            data-stage-beat="0"
            data-active="true"
          >
            <div className={styles.stageHeroCard}>
              <h2 className={styles.stageHeroTitle}>
                {couple.partner1} &amp; {couple.partner2}
              </h2>
              <p className={styles.stageHeroDate}>{invitation.dateDisplay}</p>
            </div>
          </article>

          <ProfileBeat beatIndex={1} profile={profiles.groom} reducedMotion styles={styles} />
          <ProfileBeat beatIndex={2} profile={profiles.bride} reducedMotion styles={styles} />
        </div>
      </section>
    );
  }

  return (
    <>
      <div className={styles.stageLayers} aria-hidden="true">
        <div ref={tiltMidRef} className={styles.layerTilt}>
          <div ref={layerMidRef} className={styles.layerMid} style={{ opacity: 0 }}>
            <img src={media.stage.archMid} alt="" className={styles.layerImg} decoding="async" />
          </div>
        </div>

        <div ref={tiltCoupleRef} className={styles.layerTilt}>
          <div ref={layerCoupleRef} className={styles.layerCouple} style={{ opacity: 0 }}>
            <img
              src={media.stage.coupleCutout}
              alt=""
              className={styles.layerCoupleImg}
              decoding="async"
            />
          </div>
        </div>

        <div ref={tiltFgRef} className={styles.layerTilt}>
          <div ref={layerFgRef} className={styles.layerFg} style={{ opacity: 0 }}>
            <img
              src={media.stage.fgMashrabiya}
              alt=""
              className={styles.layerImg}
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className={styles.stageBeatsOverlay}>
        <article
          ref={beat0Ref}
          className={[styles.stageBeat, styles.stageHeroBeat].filter(Boolean).join(" ")}
          data-stage-beat="0"
          data-active="false"
          aria-hidden={true}
          inert={true}
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
        >
          <div className={styles.stageHeroCard}>
            <h2 className={styles.stageHeroTitle}>
              {couple.partner1} &amp; {couple.partner2}
            </h2>
            <p className={styles.stageHeroDate}>{invitation.dateDisplay}</p>
          </div>
        </article>

        <ProfileBeat
          beatIndex={1}
          beatRef={beat1Ref}
          profile={profiles.groom}
          reducedMotion={false}
          styles={styles}
        />

        <ProfileBeat
          beatIndex={2}
          beatRef={beat2Ref}
          profile={profiles.bride}
          reducedMotion={false}
          styles={styles}
        />
      </div>
    </>
  );
}
