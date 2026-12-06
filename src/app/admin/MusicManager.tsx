"use client";
import { useState } from "react";
import styles from "../i/[token]/letter.module.css";

export default function MusicManager({ music }: { music: string | null }) {
  const [url, setUrl] = useState(music),
    [busy, setBusy] = useState(false),
    [status, say] = useState("");
  async function upload(file: File) {
    setBusy(true);
    say("");
    const fallback = "Lagu belum tersimpan. Pastikan file-nya MP3, lalu coba lagi.";
    try {
      const res = await fetch("/api/admin/music", { method: "POST", body: file });
      const json = await res.json().catch(() => ({}));
      if (res.ok && typeof json.url === "string") {
        setUrl(json.url);
        say("Lagu tersimpan.");
      } else say(typeof json.error === "string" ? json.error : fallback);
    } catch {
      say(fallback);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={styles.form}>
      <h2>Lagu</h2>
      <p>
        Satu file MP3, paling besar 10 MB. Lagu mulai setelah tamu menyentuh
        layar, dan tamu bisa mematikannya.
      </p>
      {url ? <audio controls preload="none" src={url} /> : <p>Belum ada lagu.</p>}
      <label>
        {busy ? "Mengunggah…" : url ? "Ganti lagu" : "Unggah lagu"}
        <input
          type="file"
          accept="audio/mpeg,.mp3"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void upload(file);
          }}
        />
      </label>
      <p role="status">{status}</p>
    </section>
  );
}
