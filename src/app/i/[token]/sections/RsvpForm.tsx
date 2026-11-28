"use client";

import { useId, useState } from "react";

interface RsvpFormProps {
  token: string;
  guestName: string;
  styles: Record<string, string>;
}

async function readErrorMessage(res: Response | null, fallback: string): Promise<string> {
  if (!res) return fallback;
  try {
    const raw = await res.text();
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw) as { error?: unknown; message?: unknown };
      if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error;
      if (typeof parsed.message === "string" && parsed.message.trim()) return parsed.message;
    } catch {
      // Plain-text response body
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export default function RsvpForm({ token, guestName, styles }: RsvpFormProps) {
  const idPrefix = useId();
  const [name, setName] = useState(guestName);
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [count, setCount] = useState("1");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  function handleAttendingChange(next: "yes" | "no") {
    setAttending(next);
    setCount(next === "yes" ? "1" : "0");
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    const submittedCount = attending === "yes" ? Number(count) : 0;
    if (
      attending === "yes" &&
      (!Number.isInteger(submittedCount) || submittedCount < 1 || submittedCount > 10)
    ) {
      setErrorMessage("Please enter a valid number of guests (1–10).");
      setState("error");
      return;
    }

    setState("saving");

    const res = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        name,
        attending: attending === "yes",
        count: submittedCount,
        note,
      }),
    }).catch(() => null);

    if (res?.ok) {
      setState("done");
      return;
    }

    setErrorMessage(await readErrorMessage(res, "Could not save your RSVP. Please try again."));
    setState("error");
  }

  if (state === "done") {
    return (
      <p className={styles.formSuccess} role="status">
        Thank you! Your RSVP has been recorded.
      </p>
    );
  }

  const nameId = `${idPrefix}-name`;
  const attendingId = `${idPrefix}-attending`;
  const countId = `${idPrefix}-count`;
  const noteId = `${idPrefix}-note`;

  return (
    <form onSubmit={submit} className={styles.form}>
      <div className={styles.formField}>
        <label htmlFor={nameId} className={styles.formLabel}>
          Name
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
          placeholder="Your name"
          className={styles.formInput}
        />
      </div>

      <div className={styles.formField}>
        <label htmlFor={attendingId} className={styles.formLabel}>
          Attendance
        </label>
        <select
          id={attendingId}
          name="attending"
          value={attending}
          onChange={(e) => handleAttendingChange(e.target.value === "no" ? "no" : "yes")}
          required
          className={styles.formSelect}
        >
          <option value="yes">Joyfully attending</option>
          <option value="no">Unable to attend</option>
        </select>
      </div>

      {attending === "yes" && (
        <div className={styles.formField}>
          <label htmlFor={countId} className={styles.formLabel}>
            Number of guests
          </label>
          <input
            id={countId}
            name="count"
            type="number"
            min={1}
            max={10}
            step={1}
            value={count}
            onChange={(e) => setCount(e.target.value)}
            required
            className={styles.formInput}
          />
        </div>
      )}

      <div className={styles.formField}>
        <label htmlFor={noteId} className={styles.formLabel}>
          Note
        </label>
        <textarea
          id={noteId}
          name="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          placeholder="Note (optional)"
          rows={3}
          className={styles.formTextarea}
        />
      </div>

      <button type="submit" disabled={state === "saving"} className={styles.formSubmit}>
        {state === "saving" ? "Sending..." : "Send RSVP"}
      </button>

      {state === "error" && (
        <p role="alert" className={styles.formError}>
          {errorMessage}
        </p>
      )}
    </form>
  );
}
