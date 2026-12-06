"use client";
import { useState } from "react";
import { MAX_CAPTION, type envelopeCards } from "@/lib/letter";
import { storeEnvelope } from "./actions";
import styles from "../i/[token]/letter.module.css";

type Cards = ReturnType<typeof envelopeCards>;

export default function EnvelopeEditor({
  cards,
  onChange,
}: {
  cards: Cards;
  onChange: (cards: Cards) => void;
}) {
  const [status, say] = useState("");
  const swap = (i: number, j: number) => {
    const next = [...cards];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <section className={styles.form}>
      <h2>Foto di amplop</h2>
      <p>Urutan foto yang keluar dari amplop, dan tulisan di bawah tiap foto.</p>
      {cards.map((c, i) => (
        <div key={c.slot} className={styles.envRow}>
          <label>
            Tulisan foto {i + 1} ({c.alt})
            <input
              value={c.caption}
              maxLength={MAX_CAPTION}
              onChange={(e) =>
                onChange(
                  cards.map((x) =>
                    x === c ? { ...x, caption: e.target.value } : x,
                  ),
                )
              }
            />
          </label>
          <button
            type="button"
            aria-label={`Naikkan foto ${i + 1}`}
            disabled={i === 0}
            onClick={() => swap(i, i - 1)}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={`Turunkan foto ${i + 1}`}
            disabled={i === cards.length - 1}
            onClick={() => swap(i, i + 1)}
          >
            ↓
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={cards.some((c) => !c.caption.trim())}
        onClick={async () => {
          say("");
          try {
            await storeEnvelope(
              cards.map(({ slot, caption }) => ({ slot, caption })),
            );
            say("Amplop tersimpan.");
          } catch {
            say("Amplop belum tersimpan. Coba lagi.");
          }
        }}
      >
        Simpan amplop
      </button>
      <p role="status">{status}</p>
    </section>
  );
}
