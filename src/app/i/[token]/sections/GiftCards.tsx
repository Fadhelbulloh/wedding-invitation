"use client";
import { useState, type CSSProperties } from "react";
import type { Gift } from "@/lib/letter";
import styles from "../letter.module.css";

export default function GiftCards({ accounts }: { accounts: Gift[] }) {
  const [status, say] = useState("");
  if (!accounts.length) return null;
  return (
    <section className={styles.gift} aria-label="Hadiah">
      <h2>Hadiah</h2>
      <p>
        Kehadiran Anda adalah anugerah terbesar. Jika Anda ingin memberikan
        tanda kasih, detailnya dapat dilihat di bawah ini.
      </p>
      <details>
        <summary>Lihat rekening</summary>
        {accounts.map((a, i) => (
          <div
            key={a.number}
            className={styles.bankCard}
            style={{ "--i": i } as CSSProperties}
          >
            <span className={styles.chip} aria-hidden="true" />
            <b className={styles.bankName}>{a.bank}</b>
            <span className={styles.bankNo}>
              {a.number.replace(/(.{4})(?=.)/g, "$1 ")}
            </span>
            <div>
              <span>{a.holder}</span>
              <button
                type="button"
                aria-label={`Salin nomor rekening ${a.bank}`}
                onClick={() =>
                  navigator.clipboard.writeText(a.number).then(
                    () => say(`Nomor rekening ${a.bank} tersalin.`),
                    () => say("Belum tersalin. Tekan lama nomornya untuk menyalin."),
                  )
                }
              >
                Salin nomor
              </button>
            </div>
          </div>
        ))}
        <p role="status">{status}</p>
      </details>
    </section>
  );
}
