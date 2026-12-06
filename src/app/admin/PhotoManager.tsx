"use client";
import { useState } from "react";
import type { PhotoSlot, PhotoUrls } from "@/lib/photos";
import styles from "../i/[token]/letter.module.css";

const labels: [PhotoSlot, string][] = [
  ["gapura", "Gapura"],
  ["teras", "Teras masjid"],
  ["meja", "Meja akad"],
  ["couple-1", "Foto berdua 1"],
  ["couple-2", "Foto berdua 2"],
  ["couple-3", "Foto berdua 3"],
  ["couple-4", "Foto berdua 4"],
  ["couple-5", "Foto berdua 5"],
  ["couple-6", "Foto berdua 6"],
  ["journey-1", "Perjalanan: 2018"],
  ["journey-2", "Perjalanan: 2020 dan 2021"],
  ["journey-3", "Perjalanan: Februari 2027"],
];

// Shrinking in the browser keeps uploads small and drops EXIF (location) data.
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no(Error())), "image/jpeg", 0.82),
  );
}

export default function PhotoManager({ photos }: { photos: PhotoUrls }) {
  const [urls, setUrls] = useState(photos),
    [busy, setBusy] = useState<PhotoSlot | null>(null),
    [status, say] = useState("");
  async function upload(slot: PhotoSlot, label: string, file: File) {
    setBusy(slot);
    say("");
    const fallback = `${label} belum tersimpan. Pastikan file-nya gambar, lalu coba lagi.`;
    try {
      const body = new FormData();
      body.set("slot", slot);
      body.set("file", await shrink(file), "photo.jpg");
      const res = await fetch("/api/admin/photo", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (res.ok && typeof json.url === "string") {
        setUrls((u) => ({ ...u, [slot]: json.url }));
        say(`${label} tersimpan.`);
      } else say(typeof json.error === "string" ? json.error : fallback);
    } catch {
      // Undecodable file or network failure: browser messages are not for hosts.
      say(fallback);
    } finally {
      setBusy(null);
    }
  }
  return (
    <section className={styles.form}>
      <h2>Foto undangan</h2>
      <p>
        Foto hanya bisa dibuka lewat tautan undangan. Surat menampilkan tiga
        foto berdua sekaligus; sisanya muncul bergantian saat tamu menggeser.
      </p>
      <div className={styles.photoGrid}>
        {labels.map(([slot, label]) => (
          <label key={slot} className={styles.photoTile}>
            {urls[slot] ? (
              <img src={urls[slot]} alt="" />
            ) : (
              <span className={styles.photoEmpty}>Belum ada foto</span>
            )}
            <b>{busy === slot ? "Mengunggah…" : label}</b>
            <input
              type="file"
              accept="image/*"
              aria-label={`Ganti foto ${label}`}
              disabled={busy !== null}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void upload(slot, label, file);
              }}
            />
          </label>
        ))}
      </div>
      <p role="status">{status}</p>
    </section>
  );
}
