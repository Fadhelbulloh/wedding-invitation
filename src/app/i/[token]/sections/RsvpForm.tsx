"use client";
import { useState } from "react";
import type { HouseholdReply, Answer } from "@/lib/household-reply";
import styles from "../letter.module.css";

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
      className={styles.form}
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
          setStatus(
            "Jawaban tersimpan. Kalau rencana berubah, buka lagi tautan ini.",
          );
        } catch {
          setStatus("Jawaban belum tersimpan. Coba kirim lagi, ya.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>Siapa yang bisa hadir?</h2>
      <fieldset disabled={busy}>
        <legend className={styles.sr}>Jawaban keluarga</legend>
        {members.map((m) => (
          <label key={m.id}>
            {m.name}
            <select
              value={answers[m.id]}
              onChange={(e) =>
                setAnswers({ ...answers, [m.id]: e.target.value as Answer })
              }
            >
              <option value="unanswered">Belum menjawab</option>
              <option value="attend">Bisa hadir</option>
              <option value="decline">Tidak bisa hadir</option>
            </select>
          </label>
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
        <button className={styles.button}>
          {busy ? "Menyimpan…" : "Simpan jawaban"}
        </button>
      </fieldset>
      <p role="status">{status}</p>
    </form>
  );
}
