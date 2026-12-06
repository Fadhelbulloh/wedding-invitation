# Envelope Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the approved envelope mockup as the real guest page, with all six photos uploadable from admin.

**Architecture:** Photos are files in `$DATA_DIR/photos/`, written by an admin-only route and served by a public route. The guest page stays a server component that passes household data and photo URLs to small client components (envelope, photo stack, map, RSVP). Styling is ported from the mockup into `letter.module.css`.

**Tech Stack:** Next.js 16 App Router, React 19, CSS modules, `node:test`, Playwright via `playwright-core`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-personal-akad-design.md` (section "Revision, 6 December 2026"). Visual reference: `.superpowers/venue-study/amplop.html`. Copy CSS values and motion timings from it unless a step says otherwise.

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before writing route handlers or client components.
- Resolve `DATA_DIR` at call time. Photos are never written under `public/` or committed.
- Photo slots are exactly: `gapura`, `teras`, `meja`, `couple-1` to `couple-6` (extended from three after the plan was first executed; the letter shows three at a time).
- Upload limit 1,000,000 bytes after browser-side shrinking; JPEG, PNG or WebP only, checked by file signature.
- Max 2 people per invitation; the companion field appears only for one-name invitations.
- Guest-facing copy is fixed by this plan and already humanized; do not reword it.
- Envelope opening is 400svh; "Langsung ke surat" is always visible.
- `prefers-reduced-motion`: no envelope, no entrance or stamp animation, car at destination.
- Commit prefix `feat:` / `fix:` (no Jira code was given). Do not push.

## Review Focus

- Upload with a slot name outside the list (for example `../guests`): rejected, nothing written.
- Upload that is not an image, or over the limit: rejected with a readable message, old photo stays.
- Guest page with zero photos uploaded: envelope shows the date card only, letter shows no empty frames, no broken images.
- Finger starting on a photo and moving vertically: page scrolls, photo does not fling.
- RSVP save fails: draft kept, no wax seal, retry works.

---

### Task 1: Photo store

**Files:** Create `src/lib/photos.ts`, `src/lib/photos.test.ts`.

**Interfaces (produces):**
- `PHOTO_SLOTS: readonly ["gapura","teras","meja","couple-1","couple-2","couple-3"]`, `type PhotoSlot`
- `savePhoto(slot: string, bytes: Uint8Array): Promise<void>` throws `Error("invalid_slot" | "invalid_image" | "too_large")`
- `readPhoto(slot: string): Promise<{ bytes: Buffer; type: string } | null>`
- `listPhotos(): Promise<Partial<Record<PhotoSlot, string>>>` mapping each uploaded slot to `/photo/<slot>?v=<mtimeMs>`

- [ ] Write failing tests (temp `DATA_DIR`): save then read returns same bytes and `image/jpeg`; `listPhotos` lists only uploaded slots; slot `../guests` throws `invalid_slot` and creates no file; text bytes throw `invalid_image`; 1,000,001 bytes throw `too_large`; saving a slot twice changes its `v`.
- [ ] Run `make test`, confirm they fail.
- [ ] Implement. One file per slot with no extension, type detected from signature on read; write to a temp file then rename.
- [ ] Run `make test`, confirm pass. Commit.

### Task 2: Photo routes and admin upload

**Files:** Create `src/app/photo/[slot]/route.ts`, `src/app/admin/photo/route.ts`, `src/app/admin/PhotoManager.tsx`. Modify `src/app/admin/page.tsx`.

**Interfaces:** consumes Task 1. `GET /photo/<slot>` returns the image with `Cache-Control: public, max-age=31536000, immutable`, or 404. `POST /admin/photo` takes form fields `slot` and `file`; checks the `admin_session` cookie itself (401), maps store errors to 400 with `{ error }`, else `{ url }`.

- [ ] `PhotoManager` (client): six labelled tiles (Gapura, Teras masjid, Meja akad, Foto berdua 1 to 3) showing the current photo or "Belum ada foto", each with a file input (`accept="image/*"`). On pick: draw to a canvas at most 1400px on the long side, export JPEG quality 0.82, POST, then show the new photo. Show the server's error text on failure and keep the old photo.
- [ ] Render it in the admin page above the household editor, fed by `listPhotos()`.
- [ ] Verify with curl against a local server: POST without cookie is 401; with cookie and a JPEG is 200 and `GET /photo/gapura` returns it; bad slot is 400; unknown slot GET is 404.
- [ ] Move the three placeholder files from `public/akad/couple-*.jpg` into the QA data directory as `photos/couple-1..3`, and copy `gapura.jpg`, `src-teras1.jpg`, `src-meja.jpg` from the venue study as `gapura`, `teras`, `meja`. Delete the `public/akad/couple-*.jpg` copies. Commit.

### Task 3: Envelope and letter

**Files:** Create `src/app/i/[token]/sections/Envelope.tsx`, `PhotoStack.tsx`. Modify `PersonalLetter.tsx`, `LetterMotion.tsx` if needed, `page.tsx`, `letter.module.css`, `src/content/invitation.ts`, `src/app/admin/HouseholdEditor.tsx` (pass new props to the preview).

**Interfaces:** `PersonalLetter` gains `addressee: string` (member names joined with " & ") and `photos: Partial<Record<PhotoSlot, string>>`. Captions live in `invitation.ts`: "Masuk lewat gapura ini", "Teras masjid", "Meja akad kami".

- [ ] `Envelope` (client): port the mockup's sticky stage, flap, front with "Untuk" and addressee, date card, then one card per uploaded venue slot in order gapura, teras, meja. Card start offsets are spread evenly so fewer cards still finish by the end. The date card holds the existing `date-fold` motion plus the date and "Akad nikah, Masjid Darussalam" as text. Scroll hint "Scroll untuk membuka"; top bar with the couple's names and "Langsung ke surat" linking to `#surat`.
- [ ] `PhotoStack` (client): port the polaroid stack and the pointer logic (swipe past 70px sends to back, tap brings forward and wiggles, hint "Geser fotonya ke samping, atau ketuk" hides after first touch). Renders nothing when no couple photo exists. Works with one, two or three photos.
- [ ] `PersonalLetter`: envelope, then `#surat` with photo stack, greeting, note, sign-off (ink option unchanged). In admin `preview`, render the envelope cards as a static column instead of the scroll stage.
- [ ] Reduced motion per Global Constraints.
- [ ] `make lint`, `npm run build`. Commit.

### Task 4: Location and RSVP

**Files:** Create `src/app/i/[token]/sections/RouteMap.tsx`. Modify `PersonalLetter.tsx`, `RsvpForm.tsx`, `letter.module.css`.

- [ ] `RouteMap` (client): port the SVG, scroll-driven trail and car, arrival pulse, `role="img"` with label "Ilustrasi perjalanan menuju Masjid Darussalam", and the note "Gambar di atas ilustrasi, bukan rute sebenarnya."
- [ ] Details section: venue name, map, event name and date, large time, "Buka peta" pill.
- [ ] `RsvpForm`: replace each select with a radio group in a card (`attend` "Bisa hadir", `decline` "Tidak bisa", `unanswered` "Belum tahu"), "HADIR" stamp on attend, dimmed card on decline, ruled-paper message field, companion input kept for one-name invitations. The wax seal shows only while the status is the success message. Request body, statuses and error handling are unchanged.
- [ ] `make lint`, `npm run build`. Commit.

### Task 5: Browser QA

**Files:** Modify `.superpowers/sdd/2026-12-06-personal-akad/browser.mjs` (not committed).

- [ ] Update selectors for radios; keep every existing check (failed-save retry, reopen, household isolation, admin edit and preview, map link, keyboard).
- [ ] Add at 390x844: scroll opens the envelope and shows four cards; skip link lands on the letter; swipe sends a photo to the back; vertical drag on a photo scrolls the page; seal absent after a failed save and present after success; admin upload replaces a photo and the guest page shows the new URL; page with an empty photo directory has no broken images; reduced-motion emulation shows letter content without scrolling through the stage; no horizontal overflow; no page errors.
- [ ] Rebuild, restart the preview server on port 3017, run the script, fix what fails.
- [ ] Hand the phone link to the couple for a real-device check and the sign-off choice.

## Out of scope

Deploying to the VPS. It needs its own go-ahead; note for then that `DATA_DIR` must be a persistent path and the reverse proxy must accept 1 MB request bodies.
