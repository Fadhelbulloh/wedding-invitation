"use client";

import { useEffect, useState } from "react";
import type { Invitation } from "@/content/invitation";
import { buildInvitationIcs } from "@/lib/calendar";

interface CountdownProps {
  invitation: Invitation;
  styles: Record<string, string>;
}

const LABELS = ["Days", "Hours", "Min", "Sec"] as const;

function formatParts(left: number | null): readonly [string, string, string, string] {
  if (left === null) return ["--", "--", "--", "--"];
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor(left / 3_600_000) % 24;
  const m = Math.floor(left / 60_000) % 60;
  const s = Math.floor(left / 1000) % 60;
  return [
    String(d).padStart(2, "0"), // taste-skill-ignore
    String(h).padStart(2, "0"), // taste-skill-ignore
    String(m).padStart(2, "0"), // taste-skill-ignore
    String(s).padStart(2, "0"), // taste-skill-ignore
  ];
}

export default function Countdown({ invitation, styles }: CountdownProps) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const targetMs = new Date(invitation.dateISO).getTime();
    let id: ReturnType<typeof setInterval> | undefined;

    const tick = () => {
      const next = Number.isFinite(targetMs) ? Math.max(0, targetMs - Date.now()) : 0;
      setLeft(next);
      if (next === 0 && id !== undefined) {
        clearInterval(id);
        id = undefined;
      }
    };

    tick();
    if (Number.isFinite(targetMs) && targetMs > Date.now()) {
      id = setInterval(tick, 1000);
    }

    return () => {
      if (id !== undefined) clearInterval(id);
    };
  }, [invitation.dateISO]);

  const handleSaveDate = () => {
    const ics = buildInvitationIcs(invitation);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-invitation.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const parts = formatParts(left);
  const isPast = left === 0;

  return (
    <div className={styles.countdown} aria-label="Countdown to wedding">
      <div className={styles.countdownRow} aria-live="off" data-ui="">
        {LABELS.map((label, idx) => (
          <div key={label} className={styles.countdownCell}>
            <div
              className={styles.countdownNumbers}
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {parts[idx]}
            </div>
            <div className={styles.countdownLabel}>{label}</div>
          </div>
        ))}
      </div>
      {isPast && <p className={styles.countdownPassed}>Today is the day</p>}
      <p className={styles.countdownDate}>{invitation.dateDisplay}</p>
      <button
        type="button"
        className={styles.saveDateButton}
        onClick={handleSaveDate}
      >
        Save the Date
      </button>
    </div>
  );
}
