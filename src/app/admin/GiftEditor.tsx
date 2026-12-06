"use client";
import { useState } from "react";
import { MAX_GIFTS, cleanGifts, type Gift } from "@/lib/letter";
import GiftCards from "../i/[token]/sections/GiftCards";
import { storeGifts } from "./actions";
import styles from "../i/[token]/letter.module.css";

const fields: [keyof Gift, string][] = [
  ["bank", "Bank"],
  ["number", "Nomor rekening"],
  ["holder", "Atas nama"],
];

export default function GiftEditor({ gifts }: { gifts: Gift[] }) {
  const [rows, setRows] = useState(() =>
    Array.from(
      { length: MAX_GIFTS },
      (_, i) => gifts[i] ?? { bank: "", number: "", holder: "" },
    ),
  );
  const [status, say] = useState("");
  const filled = rows.filter((r) => r.bank || r.number || r.holder);
  const clean = cleanGifts(filled);
  return (
    <>
      <section className={styles.form}>
        <h2>Hadiah</h2>
        <p>
          Rekening yang tampil di bagian hadiah. Kosongkan semua kolom kalau
          bagian ini tidak ingin ditampilkan.
        </p>
        {rows.map((row, i) => (
          <fieldset key={i}>
            {fields.map(([key, label]) => (
              <label key={key}>
                {label} {i + 1}
                <input
                  value={row[key]}
                  inputMode={key === "number" ? "numeric" : undefined}
                  maxLength={60}
                  onChange={(e) =>
                    setRows(
                      rows.map((r, j) =>
                        j === i ? { ...r, [key]: e.target.value } : r,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </fieldset>
        ))}
        <button
          type="button"
          onClick={async () => {
            if (!clean)
              return say(
                "Lengkapi bank, nomor rekening (angka saja), dan nama pemilik.",
              );
            say("");
            try {
              await storeGifts(clean);
              say(clean.length ? "Rekening tersimpan." : "Bagian hadiah disembunyikan.");
            } catch {
              say("Rekening belum tersimpan. Coba lagi.");
            }
          }}
        >
          Simpan rekening
        </button>
        <p role="status">{status}</p>
      </section>
      <GiftCards accounts={clean ?? []} />
    </>
  );
}
