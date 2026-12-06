"use client";
import { useState } from "react";
import {
  countAffected,
  envelopeCards,
  giftAccounts,
  resolveNote,
  type Household,
  type Notes,
} from "@/lib/letter";
import type { HouseholdReply } from "@/lib/household-reply";
import type { PhotoUrls } from "@/lib/photos";
import PersonalLetter from "../i/[token]/sections/PersonalLetter";
import EnvelopeEditor from "./EnvelopeEditor";
import GiftEditor from "./GiftEditor";
import MusicManager from "./MusicManager";
import PhotoManager from "./PhotoManager";
import { storeLetter, storeShared, storeSignOff } from "./actions";
import styles from "../i/[token]/letter.module.css";

type Props = {
  households: Record<string, Household>;
  notes: Notes;
  replies: Record<string, HouseholdReply>;
  photos: PhotoUrls;
  music: string | null;
};
export default function HouseholdEditor(props: Props) {
  const entries = Object.entries(props.households);
  const [token, setToken] = useState(entries[0]?.[0]);
  const [envelope, setEnvelope] = useState(() => envelopeCards(props.notes));
  return (
    <main className={styles.paper}>
      <section className={styles.form}>
        <h1>Undangan keluarga</h1>
        {entries.length ? (
          <label>
            Pilih undangan
            <select value={token} onChange={(e) => setToken(e.target.value)}>
              {entries.map(([id, h]) => (
                <option key={id} value={id}>
                  {h.members.map((m) => m.name).join(" & ")}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p>Belum ada undangan.</p>
        )}
      </section>
      <PhotoManager photos={props.photos} />
      <MusicManager music={props.music} />
      <EnvelopeEditor cards={envelope} onChange={setEnvelope} />
      <GiftEditor gifts={giftAccounts(props.notes)} />
      {token && (
        <Editor key={token} {...props} token={token} envelope={envelope} />
      )}
    </main>
  );
}
function Editor({
  token,
  households,
  notes,
  replies,
  photos,
  envelope,
}: Props & { token: string; envelope: ReturnType<typeof envelopeCards> }) {
  const h = households[token],
    r = replies[token];
  const [draft, setDraft] = useState(h),
    [choice, pick] = useState(notes.signOff ?? "still");
  const [scope, scopeTo] = useState(""),
    [text, write] = useState(notes.general),
    [busy, setBusy] = useState(false),
    [status, say] = useState("");
  const count = countAffected(scope || null, Object.values(households), notes);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
      say("Tersimpan.");
    } catch {
      say("Belum tersimpan. Periksa isian dan coba lagi.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <section className={styles.form}>
        <fieldset disabled={busy}>
          <legend>Surat keluarga</legend>
          <label>
            Sapaan
            <input
              value={draft.greeting}
              maxLength={160}
              onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
            />
          </label>
          <label>
            Pesan
            <select
              value={draft.noteMode}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  noteMode: e.target.value as Household["noteMode"],
                })
              }
            >
              <option value="default">Pakai pesan bersama</option>
              <option value="personal">Tulis pesan khusus</option>
            </select>
          </label>
          {draft.noteMode === "personal" && (
            <label>
              Pesan khusus
              <textarea
                maxLength={3000}
                value={draft.personalNote}
                onChange={(e) =>
                  setDraft({ ...draft, personalNote: e.target.value })
                }
              />
            </label>
          )}
          <button
            onClick={() =>
              run(() =>
                storeLetter(
                  token,
                  draft.greeting,
                  draft.noteMode,
                  draft.personalNote,
                ),
              )
            }
          >
            Simpan surat
          </button>
          <details>
            <summary>Edit pesan bersama</summary>
            <label>
              Penerima
              <select
                value={scope}
                onChange={(e) => {
                  scopeTo(e.target.value);
                  write(
                    e.target.value
                      ? (notes.categories[e.target.value] ?? "")
                      : notes.general,
                  );
                }}
              >
                <option value="">Umum</option>
                {Array.from(
                  new Set(
                    Object.values(households)
                      .map((x) => x.category)
                      .filter(Boolean),
                  ),
                ).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Isi pesan
              <textarea
                value={text}
                onChange={(e) => write(e.target.value)}
                maxLength={3000}
              />
            </label>
            <button
              onClick={() => {
                if (window.confirm(`Ubah pesan untuk ${count} undangan?`))
                  void run(() => storeShared(scope || null, text, count));
              }}
            >
              Ubah pesan untuk {count} undangan
            </button>
          </details>
          <label>
            Pratinjau tanda tangan
            <select
              value={choice}
              onChange={(e) => pick(e.target.value as "ink" | "still")}
            >
              <option value="still">A · Diam</option>
              <option value="ink">B · Sapuan tinta</option>
            </select>
          </label>
          <button onClick={() => run(() => storeSignOff(choice))}>
            Pakai tanda tangan ini
          </button>
        </fieldset>
        <p role="status">{status}</p>
        <h2>Jawaban keluarga</h2>
        {h.members.map((m) => (
          <p key={m.id}>
            {m.name}:{" "}
            {
              {
                attend: "Hadir",
                decline: "Tidak hadir",
                unanswered: "Belum menjawab",
              }[r?.answers[m.id] ?? "unanswered"]
            }
          </p>
        ))}
        {r?.plusOneName && <p>Pendamping: {r.plusOneName}</p>}
        {r?.message && <p>Pesan pribadi: {r.message}</p>}
        <h2>Pratinjau surat</h2>
      </section>
      <PersonalLetter
        preview
        greeting={draft.greeting}
        note={resolveNote(draft, notes)}
        addressee={h.members.map((m) => m.name).join(" & ")}
        photos={photos}
        envelope={envelope}
        signOff={choice}
      />
    </>
  );
}
