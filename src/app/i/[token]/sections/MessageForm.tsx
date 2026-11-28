"use client";

import { useId, useState } from "react";

interface MessageFormProps {
  token: string;
  guestName: string;
  styles: Record<string, string>;
}

const MAX_LENGTH = 1000;

async function readErrorMessage(res: Response | null, fallback: string): Promise<string> {
  if (!res) return fallback;
  if (res.status === 429) {
    return "You have sent too many messages. Please try again later.";
  }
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

export default function MessageForm({ token, guestName, styles }: MessageFormProps) {
  const idPrefix = useId();
  const [name, setName] = useState(guestName);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("saving");
    setErrorMessage("");

    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, name, text }),
    }).catch(() => null);

    if (res?.ok) {
      setState("done");
      return;
    }

    setErrorMessage(await readErrorMessage(res, "Could not send your message. Please try again."));
    setState("error");
  }

  if (state === "done") {
    return (
      <p className={styles.formSuccess} role="status">
        Thank you! Your message will appear after review.
      </p>
    );
  }

  const nameId = `${idPrefix}-name`;
  const textId = `${idPrefix}-text`;
  const charCountClass = [styles.formCharCount, styles.tabularNums]
    .filter(Boolean)
    .join(" ");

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
        <div className={styles.formMeta}>
          <label htmlFor={textId} className={styles.formLabel}>
            Wishes
          </label>
          <span className={charCountClass} aria-live="off">
            {text.length} / {MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={textId}
          name="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          maxLength={MAX_LENGTH}
          rows={4}
          placeholder="Write your prayers and wishes..."
          className={styles.formTextarea}
        />
      </div>

      <button type="submit" disabled={state === "saving"} className={styles.formSubmit}>
        {state === "saving" ? "Sending..." : "Send wishes"}
      </button>

      {state === "error" && (
        <p role="alert" className={styles.formError}>
          {errorMessage}
        </p>
      )}
    </form>
  );
}
