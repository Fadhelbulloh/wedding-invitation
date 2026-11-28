# Cahaya Mihrab Wedding Invitation Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **SDD Subagent Model Policy (User Requirement):** When executing with Subagent-Driven Development (`subagent-driven-development`), **every** dispatched subagent (implementer, spec reviewer, code-quality reviewer) MUST explicitly set `model` to either `9router/ag/gemini-4-neon-high` (recommended for 3D pipeline, Act I/II animation, and reviews) or `9router/ag/gemini-4-neon-medium` (for bounded helpers/UI components). Never omit `model` or fall back to other models.

**Goal:** Redesign `/i/[token]` into the mobile-first "Cahaya Mihrab" hybrid experience: Cover Gate → Act I local 3D mosque interior scroll-scrubbed walkthrough → Act II 2.5D multi-layer couple & event stage → Act III editorial sheet (Love Story, Gallery, RSVP, Approved Wishes, Map, Wedding Gift), keeping all existing backend routes and JSON storage intact.

**Architecture:** Offline Three.js (`pro-3d-animator` Path A) + Playwright SwiftShader + `ffmpeg` pre-render a continuous 10s interior mosque walkthrough in native 9:16 mobile and 16:9 desktop MP4s plus matching transparent architectural depth layers and a bespoke `1080×1620` RGBA WebP editorial couple silhouette placeholder. At runtime, Next.js 16 serves `/i/[token]` as a Server Component hydrating a client orchestrator (`InvitationExperience`) that primes video playback inside the `Open Invitation` click gesture, scrubs Blob-loaded video frames with seek coalescing, seamlessly hands off frame 239 into a GSAP 2.5D parallax stage, and transitions cleanly into a tone-stepped editorial sheet.

**Tech Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), GSAP + ScrollTrigger, CSS Modules, Node `node:test` runner; offline dev-only asset toolchain: `three`, `playwright-core`, system `ffmpeg 9.1`.

**Spec:** `docs/superpowers/specs/2026-11-28-cahaya-mihrab-redesign-design.md`

---

## Global Constraints

- Next.js 16 route guard remains `src/proxy.ts`; do not touch `src/proxy.ts`, `src/lib/storage.ts`, `src/lib/guests.ts`, `/api/rsvp`, `/api/messages`, or `/admin`.
- All couple/venue/event/story/gift/media strings live in `src/content/invitation.ts` — no hardcoded couple/venue/date copy in components.
- Zero paid external APIs (no Higgsfield/Monid) and zero Three.js/WebGL runtime bundles in guest pages (`three` and `playwright-core` live strictly in `devDependencies` for offline `scripts/3d/` generation).
- Palette tokens (exact hexes): `--bg-ivory: #F7F2E8`, `--bg-sandstone: #EBE2D2`, `--tone-stone: #D8C7AE`, `--accent-gold: #B89352`, `--accent-gold-ink: #84642C`, `--ink-primary: #2A2E28`, `--ink-muted: #595D55`, `--scrim-dark: rgba(30, 26, 20, 0.48)`.
- Typography: `Cormorant Garamond` (display, `400`/`600`, leading `0.95–1.05`, tracking `-0.02em`) + `Inter` (body, `400`/`500`, `16px+`, `tabular-nums` for countdown/dates). Headlines ≤ 2 lines at `390px` and `1440px`.
- Banned UI chrome (`design-taste-frontend` house rules): no monospace, no eyebrow pill badges, no tiny uppercase tracked labels, no `01/02/03` numbering, no backdrop-blur glass cards, no drop shadows on resting elements, no 1px card grids, no gradients on buttons.
- Mosque venue is strictly interior — zero outdoor garden or pavilion visuals.
- Full `prefers-reduced-motion: reduce` fallback: skip video fetch, show static posters and normal vertical reading flow.
- Verification floor: `make lint` (`tsc --noEmit` + `node --test`) and `npm run build` must pass before completion.

## Review Focus

1. **iOS Safari blank video & non-seekable static hosts** — Blob URL fetch + `Open Invitation` click-gesture priming + `createSeekCoalescer` so rapid flicks never freeze decoding (pinned in Task 3 unit tests + Task 7 browser QA).
2. **Mobile URL-bar height-only resize jitter** — Touch browsers firing `resize` as the address bar collapses must not recompute scroll scrub geometry (pinned in Task 3 `shouldIgnoreResize` unit test).
3. **`.ics` calendar escaping & CRLF formatting** — Commas, semicolons, backslashes, or newlines in mosque venue/address strings break calendar imports (pinned in Task 1 `calendar.test.ts`).
4. **RSVP declining with stale guest count** — Selecting `Unable to attend` must reset and submit `count: 0` instead of leaving default `1` (pinned in Task 5 `RsvpForm` + Task 7 live API check).
5. **Optional content omitted (`story: []`, `gift: undefined`, `liveStream: undefined`)** — Must omit sections/buttons cleanly without orphan headings or empty tabs (pinned in Task 4 & Task 5 conditional rendering + Task 7 verification).

---

## File Map

| Path | Responsibility | Task |
|---|---|---|
| `src/content/invitation.ts` | Typed Cahaya Mihrab invitation content & media manifest | 1 |
| `src/lib/calendar.ts` + `src/lib/calendar.test.ts` | Pure RFC 5545 `.ics` generator + unit tests | 1 |
| `src/app/layout.tsx` + `src/app/globals.css` + `Makefile` | `viewportFit: "cover"`, Cahaya Mihrab global CSS tokens, expanded test target | 1 |
| `scripts/3d/mihrab-scene.html` + `scripts/3d/render-world.mjs` | Offline Three.js PBR mosque scene + Playwright/ffmpeg asset generator | 2 |
| `public/world/*`, `public/stage/*`, `public/gallery/*` | Generated mobile/desktop MP4s, WebP posters, depth layers, couple silhouette, gallery samples | 2 |
| `src/lib/scroll-scrub.ts` + `src/lib/scroll-scrub.test.ts` | Pure progress→time linger mapping, seek coalescer, touch resize guard + tests | 3 |
| `src/app/i/[token]/sections/CoverGate.tsx` | Full-bleed cover gate + iOS video-prime click trigger | 3 |
| `src/app/i/[token]/sections/WorldWalkthrough.tsx` | Sticky Act I Blob-scrubbed 3D video + opening quote + reduced-motion fallback | 3 |
| `src/app/i/[token]/sections/CoupleStage.tsx` + `Countdown.tsx` | Act II 4-layer 2.5D parallax stage + floating beats + hydration-safe countdown & `.ics` download | 4 |
| `src/app/i/[token]/sections/LoveStorySection.tsx` | Act III alternating editorial Love Story chapters | 5 |
| `src/app/i/[token]/sections/GalleryGrid.tsx` | Consistent aspect-ratio grid + keyboard/swipe accessible lightbox | 5 |
| `src/app/i/[token]/sections/RsvpForm.tsx` + `MessageForm.tsx` + `WishesWall.tsx` | Styled RSVP/Wishes forms preserving API contracts + calm editorial approved wishes feed | 5 |
| `src/app/i/[token]/sections/WeddingGiftSection.tsx` | Optional Transfer / Gift Address tabs with clipboard copy feedback | 5 |
| `src/app/i/[token]/sections/InvitationExperience.tsx` + `page.tsx` + `invitation.module.css` | End-to-end page composition, styling, and deletion of superseded section files | 6 |

---

### Task 1: Content Schema, `.ics` Calendar Generator, and Global Design Tokens

**Files:**
- Modify: `src/content/invitation.ts`
- Create: `src/lib/calendar.ts`
- Create: `src/lib/calendar.test.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Modify: `Makefile`

**Interfaces:**
- Produces in `src/content/invitation.ts`:
  - `PersonProfile = { shortName: string; fullName: string; relation: string; parents: string; socialHandle?: string; socialUrl?: string; photo?: string }`
  - `InvitationEvent = { name: string; dateDisplay?: string; time: string; venue: string; address: string; mapUrl?: string }`
  - `GiftAccount = { provider: string; holder: string; number: string }`
  - `invitation` object with existing keys (`couple`, `dateISO`, `dateDisplay`, `events`, `mapEmbedUrl`, `gallery`, `dressCode`) plus `quote`, `profiles: { groom: PersonProfile; bride: PersonProfile }`, `liveStream?: { title: string; note: string; url: string }`, `dressCode: { title: string; text: string; swatches: Array<{ name: string; hex: string }> }`, `closing: { greeting: string; message: string }`, `story: Array<{ title: string; date?: string; text: string }>`, `gift?: { intro: string; accounts: GiftAccount[]; address?: { recipient: string; lines: string } }`, `media: { world: { mobileVideo: string; mobileStart: string; mobileEnd: string; desktopVideo: string; desktopStart: string; desktopEnd: string }; stage: { coupleCutout: string; archMid: string; fgMashrabiya: string } }`
  - `export type Invitation = typeof invitation`
- Produces in `src/lib/calendar.ts`:
  - `export function buildInvitationIcs(inv: Pick<Invitation, "couple" | "dateISO" | "events">): string`

- [ ] **Step 1: Write failing unit tests for `buildInvitationIcs` in `src/lib/calendar.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { buildInvitationIcs } from "./calendar.ts";

test("buildInvitationIcs emits valid UTC VEVENT with CRLF endings", () => {
  const ics = buildInvitationIcs({
    couple: { partner1: "Fadhel", partner2: "Nadia" },
    dateISO: "2026-12-12T09:00:00+07:00",
    events: [
      {
        name: "Akad Nikah",
        time: "09:00 WIB",
        venue: "Masjid Al-Ikhlas, Jakarta",
        address: "Jl. Kemang Raya No. 1; South Jakarta\nIndonesia",
      },
    ],
  });
  assert.ok(ics.includes("\r\n"), "must use CRLF line endings");
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20261212T020000Z\r\n"));
  assert.ok(ics.includes("DTEND:20261212T050000Z\r\n"));
  assert.ok(ics.includes("SUMMARY:The Wedding of Fadhel & Nadia\r\n"));
  assert.ok(ics.includes("LOCATION:Masjid Al-Ikhlas\\, Jakarta — Jl. Kemang Raya No. 1\\; South Jakarta\\nIndonesia\r\n"));
  assert.ok(ics.trimEnd().endsWith("END:VCALENDAR"));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test src/lib/calendar.test.ts`
Expected: FAIL with module not found for `./calendar.ts`.

- [ ] **Step 3: Implement `buildInvitationIcs` in `src/lib/calendar.ts`**

Implement `escapeIcsText(s: string): string` (escaping `\`, `;`, `,`, and `\n`→`\\n`) and `formatUtcTimestamp(date: Date): string` (`YYYYMMDDTHHMMSSZ`), defaulting event duration to 3 hours from `dateISO` and joining with `\r\n`.

- [ ] **Step 4: Run calendar test to verify it passes**

Run: `node --test src/lib/calendar.test.ts`
Expected: PASS (1/1).

- [ ] **Step 5: Expand `src/content/invitation.ts` with Cahaya Mihrab typed content**

Populate realistic Indonesian mosque-wedding placeholder copy (`couple`, `quote` e.g. QS. Ar-Rum 21, `profiles.groom`/`bride`, `events` Akad & Walimatul Ursy inside mosque venue with `mapUrl`, `dressCode` with 4 flat Cahaya Mihrab swatches `#F7F2E8`, `#D8C7AE`, `#B89352`, `#595D55`, `closing`, 4 `story` chapters, `gallery: ["/gallery/1.webp", "/gallery/2.webp", "/gallery/3.webp"]`, `gift` with sample Transfer + Gift Address, and `media` pointing to `/world/mihrab-*.mp4|webp` and `/stage/*.webp`).

- [ ] **Step 6: Update `src/app/layout.tsx`, `src/app/globals.css`, and `Makefile`**

- In `src/app/layout.tsx`: export `viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#F7F2E8" }` (import `Viewport` from `"next"`). Keep `Cormorant Garamond` (400/600) and `Inter` (400/500) Google Fonts links.
- In `src/app/globals.css`: define `:root` tokens (`--bg-ivory: #F7F2E8`, `--bg-sandstone: #EBE2D2`, `--tone-stone: #D8C7AE`, `--accent-gold: #B89352`, `--accent-gold-ink: #84642C`, `--ink-primary: #2A2E28`, `--ink-muted: #595D55`, `--scrim-dark: rgba(30, 26, 20, 0.48)`), set `body` to `var(--bg-ivory)` and `var(--ink-primary)`, `h1, h2, h3` to `'Cormorant Garamond', Georgia, serif` with `line-height: 1.05` and `letter-spacing: -0.02em`, preserve `prefers-reduced-motion: reduce`.
- In `Makefile`: update `test` target to run `node --test src/lib/*.test.ts`.

- [ ] **Step 7: Run `make lint` and commit**

Run: `make lint`
Expected: `tsc --noEmit` exits 0 and all `node --test` suites pass.

```bash
git add src/content/invitation.ts src/lib/calendar.ts src/lib/calendar.test.ts src/app/layout.tsx src/app/globals.css Makefile
git commit -m "feat: add Cahaya Mihrab content schema, calendar helper, and theme tokens"
```

---

### Task 2: Offline 3D Mosque Walkthrough Pipeline (`pro-3d-animator` Path A + `ffmpeg`) & Stage Assets

**Files:**
- Modify: `package.json` (devDependencies only: `three`, `playwright-core`)
- Create: `scripts/3d/mihrab-scene.html`
- Create: `scripts/3d/render-world.mjs`
- Create (generated outputs):
  - `public/world/mihrab-mobile.mp4`, `public/world/mihrab-mobile-start.webp`, `public/world/mihrab-mobile-end.webp`
  - `public/world/mihrab-desktop.mp4`, `public/world/mihrab-desktop-start.webp`, `public/world/mihrab-desktop-end.webp`
  - `public/stage/arch-mid.webp`, `public/stage/fg-mashrabiya.webp`, `public/stage/couple-cutout.webp`
  - `public/gallery/1.webp`, `public/gallery/2.webp`, `public/gallery/3.webp`

**Interfaces:**
- Consumes: `ffmpeg` / `ffprobe` on `$PATH`, local Chromium/Chrome binary (`CHROME_PATH` env or `~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing` or `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`).
- Produces:
  - `scripts/3d/mihrab-scene.html` exposing `window.__ready: boolean` and `window.__seek(t: number): void` for `t ∈ [0, 10]`, plus query modes `?layer=full|mid|fg|gallery1|gallery2|gallery3` and `?res=<w>x<h>`.
  - Committed static media matching all paths in `src/content/invitation.ts` `media` and `gallery`.

- [ ] **Step 1: Install offline-only `devDependencies` (`three`, `playwright-core`)**

Run: `npm install -D three playwright-core`
Expected: `three` and `playwright-core` appear under `devDependencies` only (verify `dependencies` remains `gsap`, `next`, `react`, `react-dom`).

- [ ] **Step 2: Author `scripts/3d/mihrab-scene.html` following `pro-3d-animator` Path A Warm Architectural PBR bible**

Build a deterministic Three.js ES module scene loading `/vendor/three.module.js` (served locally by `render-world.mjs`, zero CDN dependency):
- Architecture: warm sandstone/travertine interior mosque corridor (`#F7F2E8`, `#EBE2D2`, `#D8C7AE`) leading to a sunlit akad nave with pointed horseshoe/ogive limestone arches, carved warm timber entry threshold, antique brass mashrabiya lattice screens (`#B89352`, `metalness: 0.72`, `roughness: 0.34`), volumetric-feel additive sunbeam planes angled from high side clerestory windows, subtle floating golden dust motes, soft contact shadows, `ACESFilmicToneMapping`, zero `#808080` default gray.
- Camera spline (`t ∈ [0, 10]`, strictly forward, eased velocity with smooth settle into `t = 10` — zero camera reversal):
  - `0.0–3.0s`: Mosque threshold doorway opening forward into corridor.
  - `3.0–6.5s`: Steady glide through arched stone corridor with angled mashrabiya light shafts.
  - `6.5–10.0s`: Entering bright sunlit akad mihrab hall, easing smoothly to rest centered on the illuminated central arch (this final frame becomes Act II's exact `layer-bg`).
- Layer query modes (`preserveDrawingBuffer: true`, transparent alpha canvas when `layer=mid|fg`):
  - `?layer=mid`: renders only the inner brass arch + soft light shaft framing at `t = 10` on transparent background (`arch-mid.webp`).
  - `?layer=fg`: renders only closest foreground brass mashrabiya bottom/side corner silhouettes at `t = 10` on transparent background (`fg-mashrabiya.webp`).
  - `?layer=gallery1|gallery2|gallery3`: three distinct composed architectural interior stills (`4:3` or `3:4`) for placeholder gallery slots so `/gallery/1..3.webp` never 404.
- Set `window.__seek(t)` to update camera, dust motes, and render synchronously; set `window.__ready = true` after first render.

- [ ] **Step 3: Author `scripts/3d/render-world.mjs`**

Node ESM script that:
1. Starts an ephemeral `node:http` server on `127.0.0.1:0` serving `scripts/3d/` and mapping `/vendor/three.module.js` to `node_modules/three/build/three.module.js`.
2. Launches Chromium via `playwright-core` with `['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']` using auto-detected local Chromium/Chrome executable path.
3. Captures preview frames (`t = 0, 5, 10`) when `--preview` is passed, or full 24fps×10s (`240` frames) into a temp directory (`os.tmpdir()`) for both mobile (`720×1280`) and desktop (`1280×720`), then invokes `ffmpeg` via `child_process.execFileSync`:
   - Mobile MP4: `-framerate 24 -i f%04d.png -an -vf "unsharp=5:5:0.6:5:5:0.0" -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -g 4 -keyint_min 4 -sc_threshold 0 -movflags +faststart public/world/mihrab-mobile.mp4`
   - Desktop MP4: `-framerate 24 -i f%04d.png -an -vf "unsharp=5:5:0.6:5:5:0.0" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart public/world/mihrab-desktop.mp4`
   - Start/End WebP posters from frames `f0000.png` and `f0239.png` (`-c:v libwebp -quality 84`) for both mobile and desktop.
4. Captures transparent PNGs (`omitBackground: true`) for `?layer=mid` (`1080×1620`) and `?layer=fg` (`1080×1620`) and converts to RGBA WebP (`public/stage/arch-mid.webp`, `public/stage/fg-mashrabiya.webp`).
5. Renders a clean, warm-architectural editorial couple silhouette SVG at `1080×1620` with transparent background via Playwright (`omitBackground: true`) and encodes to RGBA WebP (`public/stage/couple-cutout.webp`, zero checkerboard).
6. Captures `public/gallery/1.webp`, `2.webp`, `3.webp` (`1200×900`) and cleans up temp PNG directories.

- [ ] **Step 4: Run preview render & inspect lookdev frames before full encode**

Run: `node scripts/3d/render-world.mjs --preview`
Inspect the generated start/mid/end preview images (keeping image payload small — use resized JPEG thumbnails if viewing) to verify warm sandstone/gold lighting, no `#808080` gray, no outdoor elements, and clean arch framing at `t = 10`.

- [ ] **Step 5: Run full render & verify outputs with `ffprobe`**

Run: `node scripts/3d/render-world.mjs`
Then verify:
```bash
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name,nb_frames -show_entries format=duration,size -of default=noprint_wrappers=1 public/world/mihrab-mobile.mp4 public/world/mihrab-desktop.mp4
ffprobe -v error -show_entries stream=width,height,pix_fmt -of default=noprint_wrappers=1 public/stage/couple-cutout.webp public/stage/arch-mid.webp public/stage/fg-mashrabiya.webp
```
Expected:
- `mihrab-mobile.mp4`: `720×1280`, `h264`, ~`10s`, no audio stream, size ≤ 4 MB.
- `mihrab-desktop.mp4`: `1280×720`, `h264`, ~`10s`, no audio stream, size ≤ 6 MB.
- All three `public/stage/*.webp` files report `pix_fmt=yuva420p` or `rgba` (true alpha channel).

- [ ] **Step 6: Commit offline 3D pipeline and generated assets**

```bash
git add package.json package-lock.json scripts/3d/ public/world/ public/stage/ public/gallery/
git commit -m "feat: add offline 3D Cahaya Mihrab pipeline and pre-rendered assets"
```

---

### Task 3: Scroll-Scrub Math, `CoverGate`, and `WorldWalkthrough` (Act I)

**Files:**
- Create: `src/lib/scroll-scrub.ts`
- Create: `src/lib/scroll-scrub.test.ts`
- Create: `src/app/i/[token]/sections/CoverGate.tsx`
- Create: `src/app/i/[token]/sections/WorldWalkthrough.tsx`

**Interfaces:**
- Produces in `src/lib/scroll-scrub.ts`:
  - `export function mapScrollProgressToTime(progress: number, duration: number, linger?: number): number`
  - `export function createSeekCoalescer(isSeeking: () => boolean, applySeek: (time: number) => void): { request: (time: number) => void; flush: () => void }`
  - `export function shouldIgnoreResize(prevWidth: number, nextWidth: number, isCoarsePointer: boolean): boolean`
- Produces in `CoverGate.tsx`:
  - `export default function CoverGate(props: { partner1: string; partner2: string; dateDisplay: string; guest: string; mobilePoster: string; desktopPoster: string; opened: boolean; onOpen: () => void; styles: Record<string, string> })`
- Produces in `WorldWalkthrough.tsx`:
  - `export default function WorldWalkthrough(props: { media: Invitation["media"]["world"]; quote: Invitation["quote"]; registerPrime: (fn: () => void) => void; styles: Record<string, string> })`

- [ ] **Step 1: Write failing unit tests in `src/lib/scroll-scrub.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { mapScrollProgressToTime, createSeekCoalescer, shouldIgnoreResize } from "./scroll-scrub.ts";

test("mapScrollProgressToTime clamps boundaries and preserves endpoints with linger", () => {
  assert.equal(mapScrollProgressToTime(-0.5, 10, 0.35), 0);
  assert.equal(mapScrollProgressToTime(0, 10, 0.35), 0);
  assert.equal(mapScrollProgressToTime(1, 10, 0.35), 10);
  assert.equal(mapScrollProgressToTime(1.5, 10, 0.35), 10);
  const a = mapScrollProgressToTime(0.4, 10, 0.4);
  const b = mapScrollProgressToTime(0.5, 10, 0.4);
  const c = mapScrollProgressToTime(0.6, 10, 0.4);
  assert.ok(a < b && b < c, "must stay strictly monotonic");
});

test("createSeekCoalescer queues latest target while decoder is seeking", () => {
  let busy = false;
  const applied: number[] = [];
  const coalescer = createSeekCoalescer(() => busy, (t) => { applied.push(t); busy = true; });
  coalescer.request(1.0);
  coalescer.request(2.0);
  coalescer.request(3.5);
  assert.deepEqual(applied, [1.0]);
  busy = false;
  coalescer.flush();
  assert.deepEqual(applied, [1.0, 3.5]);
});

test("shouldIgnoreResize ignores height-only resize on coarse pointers", () => {
  assert.equal(shouldIgnoreResize(390, 390, true), true);
  assert.equal(shouldIgnoreResize(390, 844, true), false);
  assert.equal(shouldIgnoreResize(1440, 1440, false), false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test src/lib/scroll-scrub.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/scroll-scrub.ts`**

Implement `mapScrollProgressToTime` using smooth `p - (linger / (2 * Math.PI)) * Math.sin(2 * Math.PI * p)` (monotonic for `0 <= linger <= 0.6`, exact `f(0)=0`, `f(1)=duration`), `createSeekCoalescer`, and `shouldIgnoreResize`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test src/lib/scroll-scrub.test.ts`
Expected: PASS (3/3).

- [ ] **Step 5: Implement `src/app/i/[token]/sections/CoverGate.tsx`**

Full-viewport cover overlay using `<picture>` (`min-width: 768px` → `desktopPoster`, default → `mobilePoster`), flat `--scrim-dark`, plain sentence-case `The Wedding of`, `<h1>{partner1} & {partner2}</h1>`, `{dateDisplay}`, `Dear, {guest}`, and flat `--accent-gold` `<button type="button" onClick={onOpen}>Open Invitation</button>`. Locks `document.body.style.overflow = "hidden"` while `!opened` and restores cleanly on open/unmount.

- [ ] **Step 6: Implement `src/app/i/[token]/sections/WorldWalkthrough.tsx`**

- Selects mobile (`≤ 767px` or coarse pointer) vs desktop video/posters from `media`.
- Fetches chosen MP4 via `fetch(src)` → `blob()` → `URL.createObjectURL(blob)` (revoked on cleanup) so `video.seekable` always spans `[0, duration]`.
- Exposes `prime()` via `registerPrime`: calls `video.play().then(() => video.pause()).catch(() => {})` synchronously inside `Open Invitation` click handler to unlock iOS Safari video frame painting.
- Keeps start poster visible until `loadeddata` fires; shows end poster (`mobileEnd` / `desktopEnd`) when progress `>= 0.99` for seamless handoff to Act II.
- Drives `video.currentTime` from scroll progress over a `320vh` sticky container via `requestAnimationFrame` + `mapScrollProgressToTime(..., 0.3)` + `createSeekCoalescer` (flushed on `seeked` event), ignoring height-only resize on coarse pointers via `shouldIgnoreResize`.
- Overlays the opening quote (`quote.text` + `quote.attribution`) cleanly during progress `0.12–0.52` over a subtle flat scrim.
- Under `prefers-reduced-motion: reduce`: skips `fetch` and `<video>` completely, rendering static start poster + opening quote card.

- [ ] **Step 7: Run `make lint` and commit**

Run: `make lint`
Expected: PASS.

```bash
git add src/lib/scroll-scrub.ts src/lib/scroll-scrub.test.ts src/app/i/\[token\]/sections/CoverGate.tsx src/app/i/\[token\]/sections/WorldWalkthrough.tsx
git commit -m "feat: add scroll-scrub helpers, CoverGate, and Act I WorldWalkthrough"
```

---

### Task 4: Act II 2.5D Multi-Layer Couple Stage (`CoupleStage`) & Hydration-Safe `Countdown`

**Files:**
- Modify: `src/app/i/[token]/sections/Countdown.tsx`
- Create: `src/app/i/[token]/sections/CoupleStage.tsx`

**Interfaces:**
- Consumes: `buildInvitationIcs` from `src/lib/calendar.ts`, `Invitation` from `src/content/invitation.ts`.
- Produces in `Countdown.tsx`:
  - `export default function Countdown(props: { invitation: Invitation; styles: Record<string, string> })`
- Produces in `CoupleStage.tsx`:
  - `export default function CoupleStage(props: { invitation: Invitation; styles: Record<string, string> })`

- [ ] **Step 1: Upgrade `src/app/i/[token]/sections/Countdown.tsx`**

Preserve hydration safety (`left === null` initial render returns a non-shifting placeholder skeleton `"--"` values in `tabular-nums`, updated inside `useEffect`). Add a flat `Save the Date` button that calls `buildInvitationIcs(invitation)` and triggers an in-browser `.ics` Blob download (`wedding-invitation.ics`).

- [ ] **Step 2: Implement `src/app/i/[token]/sections/CoupleStage.tsx`**

- Pinned multi-beat 2.5D stage (`min-height` scroll track on standard motion; plain stacked vertical flow under `prefers-reduced-motion: reduce`).
- 4 GPU-accelerated depth layers (`will-change: transform`, `translate3d` + `scale` via GSAP ScrollTrigger):
  1. `layerBg`: `<picture>` matching Act I final frame (`media.world.mobileEnd` / `desktopEnd`) — zero handoff pop.
  2. `layerMid`: `media.stage.archMid` (transparent brass/light frame).
  3. `layerCouple`: `media.stage.coupleCutout` (transparent RGBA couple cutout/silhouette, bottom-aligned).
  4. `layerFg`: `media.stage.fgMashrabiya` (transparent foreground brass lattice corners).
- Subtle pointer-move tilt (desktop) and optional `DeviceOrientationEvent` tilt (mobile, capped at `±12px`, throttled via rAF, disabled under reduced-motion).
- Sequential readable story beats positioned cleanly on solid `--bg-ivory` surface cards (no backdrop-blur glass, no 1px card grid chrome):
  1. **Couple Hero Beat** (subtle breathing pause highlighting couple cutout + names).
  2. **Groom Profile** (`profiles.groom`: short name, full name, relation + parents, optional social link).
  3. **Bride Profile** (`profiles.bride`: short name, full name, relation + parents, optional social link).
  4. **Events** (maps `invitation.events`: name, dateDisplay, time, venue, address, optional `Open Maps` anchor; plus optional `liveStream` block only if `invitation.liveStream` is defined).
  5. **Dress Code** (`dressCode.title`, `dressCode.text`, and flat circular color swatches from `dressCode.swatches` with accessible `title`/label).
  6. **Countdown & Save the Date** (`<Countdown invitation={invitation} styles={styles} />`).
  7. **Closing Beat** (`closing.greeting`, `closing.message`, couple signature `{partner1} & {partner2}`).

- [ ] **Step 3: Run `make lint` and commit**

Run: `make lint`
Expected: PASS.

```bash
git add src/app/i/\[token\]/sections/Countdown.tsx src/app/i/\[token\]/sections/CoupleStage.tsx
git commit -m "feat: add Act II 2.5D CoupleStage and Save-the-Date Countdown"
```

---

### Task 5: Act III Editorial Sheet Components (Love Story, Gallery, RSVP, Wishes, Gift)

**Files:**
- Create: `src/app/i/[token]/sections/LoveStorySection.tsx`
- Modify: `src/app/i/[token]/sections/GalleryGrid.tsx`
- Modify: `src/app/i/[token]/sections/RsvpForm.tsx`
- Modify: `src/app/i/[token]/sections/MessageForm.tsx`
- Create: `src/app/i/[token]/sections/WishesWall.tsx`
- Create: `src/app/i/[token]/sections/WeddingGiftSection.tsx`

**Interfaces:**
- Produces:
  - `LoveStorySection({ chapters, styles }: { chapters: Invitation["story"]; styles: Record<string, string> })`
  - `GalleryGrid({ images, styles }: { images: string[]; styles: Record<string, string> })`
  - `RsvpForm({ token, guestName, styles }: { token: string; guestName: string; styles: Record<string, string> })`
  - `MessageForm({ token, guestName, styles }: { token: string; guestName: string; styles: Record<string, string> })`
  - `WishesWall({ messages, styles }: { messages: Array<{ id: string; name: string; text: string; createdAt: string }>; styles: Record<string, string> })`
  - `WeddingGiftSection({ gift, styles }: { gift?: Invitation["gift"]; styles: Record<string, string> })`

- [ ] **Step 1: Implement `LoveStorySection.tsx`**

Return `null` when `chapters.length === 0`. Render heading `Our Story` and alternating asymmetric editorial chapters (title, optional date in `--ink-muted`, body in `--ink-primary`) with subtle GSAP staggered entrance (`once: true`, disabled on reduced-motion).

- [ ] **Step 2: Refine `GalleryGrid.tsx`**

Keep square-corner consistent aspect-ratio grid (`aspect-ratio: 4 / 3` or `3 / 4`), make thumbnails real `<button type="button">` wrappers for keyboard focusability, add `ArrowLeft` / `ArrowRight` navigation alongside `Escape` and touch swipe inside lightbox, restore focus to opening trigger on close, and keep accessible `aria-label` on close/prev/next buttons.

- [ ] **Step 3: Upgrade `RsvpForm.tsx` & `MessageForm.tsx`**

- `RsvpForm`: track `attending` state (`"yes" | "no"`). When `"no"`, automatically set `count` to `0` and hide/disable the guest count input so declining never submits a stale `count: 1`. When `"yes"`, default `count` to `1` (`min={1} max={10}`). Preserve exact `POST /api/rsvp` JSON payload `{ token, name, attending: attending === "yes", count, note }`. Apply CSS module classes instead of inline styles.
- `MessageForm`: add live character count (`{text.length} / 1000`, `tabular-nums`), preserve exact `POST /api/messages` JSON payload `{ token, name, text }`, apply CSS module classes.

- [ ] **Step 4: Implement `WishesWall.tsx` and `WeddingGiftSection.tsx`**

- `WishesWall`: calm editorial list of approved messages (sender name, message text, formatted date) with an honest empty state (`"Be the first to share your prayers and wishes."`).
- `WeddingGiftSection`: return `null` if `!gift`. Render flat two-tab switcher (`Transfer` / `Send Gift`, only showing tabs with data), bank/e-wallet rows with account number (`tabular-nums`) and `Copy` button using `navigator.clipboard.writeText` + textarea fallback + 2-second `"Copied"` feedback state (`aria-live="polite"`).

- [ ] **Step 5: Run `make lint` and commit**

Run: `make lint`
Expected: PASS.

```bash
git add src/app/i/\[token\]/sections/LoveStorySection.tsx src/app/i/\[token\]/sections/GalleryGrid.tsx src/app/i/\[token\]/sections/RsvpForm.tsx src/app/i/\[token\]/sections/MessageForm.tsx src/app/i/\[token\]/sections/WishesWall.tsx src/app/i/\[token\]/sections/WeddingGiftSection.tsx
git commit -m "feat: add Act III editorial sections, accessible gallery, and gift copy tabs"
```

---

### Task 6: Page Composition (`InvitationExperience`), Cahaya Mihrab Stylesheet, and Cleanup

**Files:**
- Create: `src/app/i/[token]/sections/InvitationExperience.tsx`
- Modify: `src/app/i/[token]/page.tsx`
- Modify: `src/app/i/[token]/invitation.module.css`
- Delete (if unreferenced after grep): `src/app/i/[token]/sections/HeroSection.tsx`, `src/app/i/[token]/sections/ParallaxLayers.tsx`, `src/app/i/[token]/sections/MessageFlight.tsx`, `src/app/i/[token]/sections/ScrollReveal.tsx`

**Interfaces:**
- Consumes: `CoverGate`, `WorldWalkthrough`, `CoupleStage`, `LoveStorySection`, `GalleryGrid`, `RsvpForm`, `MessageForm`, `WishesWall`, `WeddingGiftSection`.
- Produces: complete `/i/[token]` page experience preserving server-side `getGuest(token)` 404 gate and `listMessages("approved")` SSR fetch.

- [ ] **Step 1: Create `src/app/i/[token]/sections/InvitationExperience.tsx`**

Client orchestrator holding `opened` boolean and a `primeRef` (`() => void`) registered by `WorldWalkthrough`:
- `handleOpen()` synchronously invokes `primeRef.current?.()` (inside the user click gesture for iOS Safari) and sets `opened = true`.
- Composes:
  1. `<CoverGate ... opened={opened} onOpen={handleOpen} />`
  2. `<WorldWalkthrough ... registerPrime={(fn) => { primeRef.current = fn; }} />`
  3. `<CoupleStage invitation={invitation} styles={styles} />`
  4. Act III `<div className={styles.sheet}>` containing alternating `--bg-ivory` / `--bg-sandstone` bands: `LoveStorySection`, Gallery (`GalleryGrid`), RSVP (`#rsvp` `RsvpForm`), Wishes (`#messages` `MessageForm` + `WishesWall`), Location Map (`<iframe>` + external Google Maps link), `WeddingGiftSection`, and full-width closing footer with couple names & date.

- [ ] **Step 2: Wire `src/app/i/[token]/page.tsx`**

Keep `export const dynamic = "force-dynamic"`, `getGuest(token)` + `notFound()`, and `listMessages("approved")`; pass `token`, `guest`, `invitation`, and serialized `approved` (`id`, `name`, `text`, `createdAt`) into `<InvitationExperience />`.

- [ ] **Step 3: Write `src/app/i/[token]/invitation.module.css`**

Implement complete Cahaya Mihrab styling:
- Mobile-first (`360px–430px`) with safe-area padding (`env(safe-area-inset-top/bottom)`), generous vertical section rhythm on desktop (`120px–180px` band padding), max reading measure `45–68ch`.
- Display headlines sized cleanly so every `h1`/`h2`/`h3` stays ≤ 2 lines at `390px` and `1440px`.
- Flat tone-stepped surfaces (`--bg-ivory` / `--bg-sandstone`), solid flat buttons (`--accent-gold`, square corners `border-radius: 0`), visible `:focus-visible` outlines, zero backdrop-blur, zero resting drop shadows, zero 1px box card grids, zero gradients on UI chrome.
- `@media (prefers-reduced-motion: reduce)` turns sticky scrub containers into clean normal-flow static bands so every beat is immediately visible without scroll trapping.

- [ ] **Step 4: Remove superseded section files after verifying zero remaining imports**

Run `grep` for `HeroSection`, `ParallaxLayers`, `MessageFlight`, `ScrollReveal` across `src/`. Delete only files with zero remaining references.

- [ ] **Step 5: Run `make lint` and `npm run build`, then commit**

Run: `make lint && npm run build`
Expected: TypeScript clean, all `node:test` suites pass, Next.js production build succeeds with zero errors.

```bash
git add -A src/app/i/\[token\]/
git commit -m "feat: compose Cahaya Mihrab invitation experience and styles"
```

---

### Task 7: Real-Browser Visual QA, Design Gate (`lint.mjs` / `inspect.mjs`), and End-to-End Verification

**Files:**
- Modify (only if QA finds defects): targeted CSS/TSX fixes in `src/app/i/[token]/`

- [ ] **Step 1: Boot production server against isolated temp `DATA_DIR`**

Create temp dir `/private/var/folders/8k/rdjtj_2n25974sfg5nwqf9hw0000gp/T/antigravity/qa-data` with `guests.json` (`{"demo-token": "Budi Santoso"}`), start `DATA_DIR=... PORT=3099 npm run start` in background, wait until `http://127.0.0.1:3099/i/demo-token` responds HTTP 200.

- [ ] **Step 2: Run `design-taste-frontend` lint and inspector gates**

Run:
```bash
node ~/.agents/skills/design-taste-frontend/scripts/lint.mjs src/app/i/[token]/
node ~/.agents/skills/design-taste-frontend/scripts/inspect.mjs http://127.0.0.1:3099/i/demo-token
```
Address any `FAIL`s and justifiable `WARN`s (passing `--allow` only if explicitly justified by architectural media scrims).

- [ ] **Step 3: Run Playwright interactive QA across Mobile (`390×844`), Desktop (`1440×900`), and `prefers-reduced-motion`**

Verify in real Chromium:
- Cover shows `Dear, Budi Santoso`, clicking `Open Invitation` unlocks scroll and removes cover.
- Mobile serves `mihrab-mobile.mp4` (`videoWidth < videoHeight`, `video.seekable.end(0) > 0`, `currentTime` advances smoothly on scroll); desktop serves `mihrab-desktop.mp4` (`videoWidth > videoHeight`).
- Act I → Act II handoff at end of walkthrough shows zero visual pop and zero checkerboard on `couple-cutout.webp`.
- Countdown renders live numbers without hydration warnings; `Save the Date` triggers `.ics` download.
- RSVP declining resets `count` to `0` and `POST /api/rsvp` succeeds (200); Wishes form submits `POST /api/messages` (200); Wedding Gift `Copy` updates inline status; Gallery lightbox opens, navigates with keyboard, and closes on `Escape`.
- `prefers-reduced-motion: reduce` makes zero `.mp4` network requests and renders all sections cleanly.
- Zero console errors, zero page errors, zero horizontal overflow at `390px`, `768px`, and `1440px`.

- [ ] **Step 4: Clean up temporary QA server/files, run final `make lint && npm run build`, and commit any QA fixes**

Stop background server, remove temp QA dir and `.taste-skill/inspect/` scratch artifacts (keep repo clean), run `make lint && npm run build`, and commit any fixes made during QA.
