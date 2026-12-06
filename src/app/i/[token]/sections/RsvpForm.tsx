"use client";
import { useState } from "react";
import type { HouseholdReply, Answer } from "@/lib/household-reply";
import { invitation } from "@/content/invitation";
import Reveal from "./Reveal";
import styles from "../letter.module.css";

const saved = "Jawaban tersimpan. Kalau rencana berubah, buka lagi tautan ini.";
const choices: [Answer, string][] = [
  ["attend", "Bisa hadir"],
  ["decline", "Tidak bisa"],
  ["unanswered", "Belum tahu"],
];

export default function RsvpForm({
  token,
  members,
  reply,
}: {
  token: string;
  members: { id: string; name: string }[];
  reply: HouseholdReply | null;
}) {
  const [answers, setAnswers] = useState<Record<string, Answer>>(
    Object.fromEntries(
      members.map((m) => [m.id, reply?.answers[m.id] ?? "unanswered"]),
    ),
  );
  const [extra, setExtra] = useState(reply?.plusOneName ?? ""),
    [message, setMessage] = useState(reply?.message ?? "");
  const [busy, setBusy] = useState(false),
    [status, setStatus] = useState("");
  return (
    <form
      id="rsvp"
      className={`${styles.form} ${styles.rsvp}`}
      onChange={() => setStatus("")}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const res = await fetch("/api/rsvp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token,
              answers,
               plusOneName: members.length === 1 && extra ? extra : null,
              message,
            }),
          });
          if (!res.ok) throw Error();
          setStatus(saved);
        } catch {
          setStatus("Jawaban belum tersimpan. Coba kirim lagi, ya.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Reveal as="h2">Siapa yang bisa hadir?</Reveal>
      <fieldset disabled={busy}>
        <legend className={styles.sr}>Jawaban keluarga</legend>
        {members.map((m) => (
          <fieldset key={m.id} className={styles.who} data-answer={answers[m.id]}>
            <legend>{m.name}</legend>
            <div className={styles.pills}>
              {choices.map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name={`answer-${m.id}`}
                    value={value}
                    checked={answers[m.id] === value}
                    onChange={() => setAnswers({ ...answers, [m.id]: value })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <i className={styles.stamp} aria-hidden="true">
              HADIR
            </i>
          </fieldset>
        ))}
        {members.length === 1 && <label>
          Nama satu pendamping (opsional)
          <input
            maxLength={120}
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
          />
        </label>}
        <label>
          Pesan untuk kami berdua (opsional)
          <textarea
            maxLength={1000}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <div className={styles.send}>
          <button className={styles.button}>
            {busy ? "Menyimpan…" : "Simpan jawaban"}
          </button>
          <span
            className={styles.seal}
            data-on={status === saved ? "1" : ""}
            aria-hidden="true"
          >
            {invitation.couple.partner2[0]}
            {invitation.couple.partner1[0]}
          </span>
        </div>
      </fieldset>
      <p role="status">{status}</p>
    </form>
  );
}
