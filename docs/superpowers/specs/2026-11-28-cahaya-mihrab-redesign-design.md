# Design Spec: "Cahaya Mihrab" Wedding Invitation Redesign

**Date:** 2026-11-28
**Status:** Approved
**Target Route:** `/i/[token]` (self-hosted Next.js 16 wedding invitation)

---

## 1. Intent & Why

Redesign the existing self-hosted wedding invitation (`/i/[token]`) from a basic GSAP reveal page into an immersive, mobile-first scroll narrative that combines:

1. **Continuous 3D camera flight** (`scroll-world` + `pro-3d-animator` Path A) moving inside a warm architectural mosque interior as the guest scrolls — rendered locally via Three.js + headless Playwright + `ffmpeg`, with **zero paid AI video APIs** (no Higgsfield/Monid) and **zero runtime WebGL overhead** on guest phones.
2. **2.5D multi-layer parallax stage** inspired by `momentus.id/preview/sun-of-monet`, where the couple's transparent cutout photograph sits between architectural depth layers and responds smoothly to scroll and subtle tilt while profile, event, dress code, and countdown beats appear.
3. **Editorial post-stage sheet** delivering Love Story, Gallery + Lightbox, RSVP, Approved Wishes Wall, Location Map, and optional Wedding Gift copy actions — wired directly to the existing token-validated APIs and JSON storage.

The wedding takes place **inside a mosque**, so every architectural visual stays strictly interior (no outdoor garden or pavilion imagery in the final invitation).

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Mobile-first portrait fluency (`360px–430px`)** with responsive desktop framing (`>= 768px`) and native aspect-ratio video renders (9:16 mobile + 16:9 desktop, never a sloppy center-crop).
- **Zero-cost local 3D asset pipeline** reproducible inside this repo using Three.js (`pro-3d-animator` Path A) + Playwright headless frame capture + `ffmpeg`.
- **Seamless Act I → Act II handoff:** Act I's final 3D video frame is exported as Act II's static background layer (`mihrab-*-end.webp`), eliminating any visual pop between the 3D walkthrough and the 2.5D couple stage.
- **Full feature parity + `sun-of-monet` section coverage:** Cover gate with guest greeting, opening quote, Groom & Bride profiles, Akad & Reception events with Maps + optional Live Stream, Dress Code color swatches, real-time Countdown + `.ics` Save the Date, Love Story, Gallery with accessible Lightbox, RSVP form, moderated Wishes Wall, embedded Map, and optional Wedding Gift (bank transfer + shipping address copy).
- **Accessible & resilient:** Full `prefers-reduced-motion: reduce` fallback (static high-res posters, zero video downloads, standard vertical reading flow), keyboard-accessible controls, and iOS Safari video priming via the `Open Invitation` tap gesture.
- **Editorial craft (`design-taste-frontend` guardrails):** Maximum 2 font families (`Cormorant Garamond` + `Inter`), flat tone-stepped surfaces, no eyebrow pill badges, no index numbering, no 1px card grids, no glass blur panels, no gradients on buttons, and headlines capped at ≤ 2 lines across viewports.

### Non-Goals
- Modifying backend routes (`/api/rsvp`, `/api/messages`, `/admin`), token auth (`src/lib/guests.ts`, `src/proxy.ts`), or file storage format (`src/lib/storage.ts`).
- Running live Three.js/WebGL inside the guest's browser (too heavy for mid/low-end mobile devices; pre-rendered scrubbed MP4 is far lighter and predictable).
- Background audio auto-play or music player (omitted by default; can be added later if requested).
- Paying for or integrating Higgsfield/Monid/external SaaS APIs.

### Anti-Goals
- **Baked checkerboard cutouts:** `/Users/fadhel/Downloads/hasil_gambar/foreground.png` (`489×817`, RGB `colortype 2`) has a non-transparent fake checkerboard baked into pixels and low resolution. Shipping visible checkerboard squares or jagged edges is unacceptable.
- **Frozen or blank video on mobile:** Relying on HTTP byte-range seeking (`video.seekable = [0, 0]`) or failing to prime muted `<video>` on iOS Safari.
- **Camera reversal stutter:** Pulling the camera backward across a seam during a grounded architectural walkthrough.
- **Outdoor/garden drift:** Using outdoor lawn/park backdrops (`background.png` or `sun-of-monet` gardens) when the event is inside a mosque.

---

## 3. Approaches Considered

| Approach | Summary | Trade-offs |
|---|---|---|
| **1. Pure 3D Scroll-World** | Full 3D mosque walkthrough (`pro-3d-animator` + `ffmpeg`) with HTML overlay cards; couple photos appear only inside profile cards & gallery. | Lowest asset friction for photos, closest to pure `scroll-world`, but loses the signature `sun-of-monet` 2.5D couple depth stage. |
| **2. Hybrid 3D Scroll-World + 2.5D Cutout Stage (Chosen)** | Act I = local 3D mosque fly-through MP4 scrubbed by scroll; Act II = 2.5D multi-layer parallax stage featuring the couple's transparent cutout + architectural foreground layers; Act III = scrollable editorial sheet. | Delivers both continuous 3D spatial immersion (zero API cost) and natural real-photo presentation of the couple. Requires a clean high-res transparent couple cutout before final wedding launch (clean swappable slot during build). |
| **3. Pure 2.5D Multi-Layer Stage** | 5 static image layers with GSAP parallax + post-stage sheet (identical to `sun-of-monet`), no 3D or video. | Lightest payload on mobile, but drops the `scroll-world` 3D camera journey the user prioritized. |

**Decision:** User chose **Approach 2** with **Theme 1: Cahaya Mihrab (Warm Architectural)**.

---

## 4. Art Direction: "Cahaya Mihrab" (Warm Architectural)

### Palette & Surface System
Flat surfaces separated by tone steps; no gradients on UI chrome or buttons.

| Role | Token | Hex / Value | Usage |
|---|---|---|---|
| Ground | `--bg-ivory` | `#F7F2E8` | Page ground, Act III primary sections |
| Surface step | `--bg-sandstone` | `#EBE2D2` | Alternating Act III sections, form/gift surfaces |
| Architectural midtone | `--tone-stone` | `#D8C7AE` | 3D stone arches, subtle dividers via fill blocks |
| Accent | `--accent-gold` | `#B89352` | Primary CTA fill, active tabs, brass accents |
| Accent (text-safe) | `--accent-gold-ink` | `#84642C` | Gold text/links on `#F7F2E8` (WCAG AA contrast) |
| Primary ink | `--ink-primary` | `#2A2E28` | Headlines, body text (full ink, never washed-out grey) |
| Secondary ink | `--ink-muted` | `#595D55` | Dates, timestamps, helper captions |
| Media scrim | `--scrim-dark` | `rgba(30, 26, 20, 0.48)` | Flat neutral scrim behind light text over video/cover only |

### Typography
- **Display:** `Cormorant Garamond` (weights `400`, `600`), tight leading `0.95–1.05`, tracking `-0.02em`. Headlines max 2 lines at both `390px` and `1440px`.
- **Body / UI:** `Inter` (weights `400`, `500`), base `16px`, leading `1.55`, `font-variant-numeric: tabular-nums` for countdown and dates.
- **Banned chrome:** No monospace, no eyebrow pills, no tiny uppercase letter-spaced labels, no `01/02/03` numbering, no backdrop-blur glass cards, no drop shadows on resting elements.

---

## 5. Page Architecture & User Journey

All copy and media paths live in `src/content/invitation.ts`. Guest greeting (`guest`) is server-resolved via existing `getGuest(token)` in `src/app/i/[token]/page.tsx`.

### Gate: Cover Screen (Full-Viewport, Scroll-Locked Until Opened)
- **Visual:** Full-bleed `mihrab-mobile-start.webp` (mobile) / `mihrab-desktop-start.webp` (desktop) with `--scrim-dark` neutral scrim.
- **Content:**
  - Plain intro line: `The Wedding of` (sentence case, readable size)
  - Couple display title (`h1`): `{partner1} & {partner2}`
  - Event date: `{dateDisplay}`
  - Personalized greeting: `Dear, {guest}`
  - Primary flat button: `Open Invitation`
- **Behavior:** Clicking `Open Invitation` (1) primes the muted `playsInline` `<video>` element inside the click handler (required for iOS Safari frame painting), (2) unlocks document scroll, and (3) fades out the cover into Act I frame 0.
- **Reduced motion / No-JS safety:** Cover remains dismissible with instant reveal (no fade delay) and jumps straight to static Act I/II content.

### Act I: 3D Mosque Walkthrough (Scroll-Scrubbed Video)
- **Mechanic:** Single continuous 10-second forward walkthrough (Architecture A — zero camera reversals, zero connector seams) rendered via `pro-3d-animator` Path A (`Three.js` + Playwright SwiftShader + `ffmpeg`), driven by a sticky full-viewport container (`scrollHeight ~ 320vh`, configurable).
- **Camera Beats (within one spline, eased with `linger` around architectural focal points):**
  1. `0.0s – 3.0s` — **Ambang Pintu Interior:** Carved warm timber & sandstone doorway opens forward into morning shafts of light. Minimal floating opening quote (`invitation.quote`) appears with subtle fade/rise.
  2. `3.0s – 6.5s` — **Koridor Berlengkung:** Steady forward glide beneath repeating limestone pointed arches; brass mashrabiya lattices cast geometric light beams across travertine stone.
  3. `6.5s – 10.0s` — **Ruang Akad:** Camera glides into a bright, serene sunlit nave facing an illuminated central mihrab arch, slowing smoothly to rest at `t = 10.0s`.
- **Technical Contract (from `scroll-world`):**
  - Fetch MP4 as `Blob` → `URL.createObjectURL(blob)` so `video.seekable` covers `[0, duration]` regardless of reverse proxy / static host byte-range behavior.
  - Keep start poster visible until `loadeddata`/first painted frame; switch cleanly to `mihrab-*-end.webp` at progress `>= 0.99`.
  - Coalesce seeks (`if (!video.seeking) video.currentTime = target`, queueing latest pending time) so fast phone flicks never freeze decoding.
  - Ignore height-only mobile browser URL-bar resize events (recalculate only on width change or `orientationchange`).
  - `prefers-reduced-motion: reduce`: skip video fetch entirely; display static architectural triptych/hero still and allow immediate scroll.

### Act II: 2.5D Multi-Layer Couple & Event Stage (`sun-of-monet` Inspired)
- **Handoff:** Background layer (`bg`) uses `mihrab-*-end.webp` — pixel-identical to the final frame of Act I — so scrolling past Act I dissolves effortlessly into the 2.5D stage.
- **Depth Stack (GPU `translate3d` + `scale` via GSAP ScrollTrigger + subtle pointer/gyro tilt capped at ±12px, disabled on reduced-motion):**
  1. `layer-bg` (`z: 1`, slowest): `public/world/mihrab-{mobile|desktop}-end.webp`
  2. `layer-mid` (`z: 2`): `public/stage/arch-mid.webp` (transparent brass/light-ray frame rendered from the same Three.js scene for 100% lighting match)
  3. `layer-couple` (`z: 3`): `public/stage/couple-cutout.webp` (transparent RGBA cutout portrait of the couple). For this delivery, ships with a clean, bespoke warm-architectural editorial couple silhouette placeholder (`1080×1620`, RGBA WebP, zero checkerboard) so Act II is fully verifiable immediately; launching with real photography requires swapping only this single file (`public/stage/couple-cutout.webp`, keeping `2:3` portrait ratio and bottom-aligned framing).
  4. `layer-fg` (`z: 4`, fastest): `public/stage/fg-mashrabiya.webp` (transparent foreground brass lattice corners framing bottom/sides)
- **Scroll-Driven Story Beats (displayed sequentially over the pinned stage with clean readability scrims/solid ivory cards — no glass blur):**
  1. **Couple Hero Reveal:** Couple cutout eases into full scale between mid and foreground layers.
  2. **Groom Profile:** Nickname, full name, `Son of {parents}`, optional social link.
  3. **Bride Profile:** Nickname, full name, `Daughter of {parents}`, optional social link.
  4. **Events:** Akad & Reception details (date, time WIB, mosque venue name, full address, `Open Maps` link, plus optional `Watch Live Stream` button when configured).
  5. **Dress Code:** Attire guidance text + flat solid color swatches matching the Cahaya Mihrab palette.
  6. **Countdown & Save the Date:** Live `Days / Hours / Minutes / Seconds` (`tabular-nums`, hydrated safely without SSR mismatch) + `Save the Date` button downloading a client-generated `.ics` calendar file.
  7. **Closing Beat:** Short blessing/closing note & couple signature, transitioning cleanly into Act III.

### Act III: Editorial Scrollable Sheet (Normal Document Flow)
Grounded on `--bg-ivory` (`#F7F2E8`) with alternating `--bg-sandstone` (`#EBE2D2`) tone bands.

1. **Love Story** *(rendered when `invitation.story.length > 0`)*: Asymmetric alternating editorial chapters (`title`, optional `date`, `text`) with subtle staggered entrance.
2. **Gallery ("A Glimpse of Us")**: Consistent aspect-ratio photo grid with keyboard/swipe accessible Lightbox (reusing/refining existing `GalleryGrid` behavior, fixed contrast and controls).
3. **RSVP & Wishes Wall:**
   - **RSVP Form:** Wired to existing `POST /api/rsvp` (`{ token, name, attending, count, note }`). Pre-fills `name` with `guest`, toggling `attending` (`yes`/`no`) automatically adjusts `count` (defaults to `1` when attending, `0` and disabled/hidden when declining).
   - **Wishes Form:** Wired to existing `POST /api/messages` (`{ token, name, text }`) with live character counter (`0 / 1000`) and moderation notice.
   - **Approved Wishes Feed:** Server-fetched `listMessages("approved")` displayed as calm editorial entries (name + message + formatted date). Replaces the previous 3D zoom `MessageFlight` to match the serene architectural tone.
4. **Location Map:** Responsive Google Maps `<iframe>` embed (`invitation.mapEmbedUrl`) + direct external `Open in Google Maps` action.
5. **Wedding Gift** *(rendered when `invitation.gift` is configured)*: Polite intro + two flat tabs:
   - `Transfer`: Bank / e-wallet entries with account holder, account number, and instant `Copy` button with `"Copied"` feedback.
   - `Send Gift`: Recipient name, shipping address, and `Copy Address` button.
6. **Footer:** Full-width editorial closing with couple names and wedding date.

---

## 6. Offline 3D Render Pipeline (`pro-3d-animator` + `ffmpeg`)

Stored under `scripts/3d/` (excluded from production Next.js bundle; outputs committed to `public/world/` and `public/stage/`):

- **Scene file:** `scripts/3d/mihrab-scene.html` — self-contained Three.js scene implementing the **Realistic PBR Warm Architectural** palette & lighting (warm key sunlight through mashrabiya cutouts, hemisphere bounce, contact shadows, soft volumetric-style light cones, no `#808080` default gray, eased camera spline). Exposes:
  - `window.__ready = true` once shaders/geometry initialize
  - `window.__seek(t)` deterministic pure function of `t ∈ [0, 10]`
  - `?layer=mid|fg` query modes to render matching transparent PNG layers (`arch-mid.webp`, `fg-mashrabiya.webp`) with identical lighting/camera for Act II!
- **Capture script:** `scripts/3d/render-world.mjs` — Playwright headless Chromium (`--enable-unsafe-swiftshader`) capturing deterministic PNG frames at `24 fps × 10s = 240 frames` for:
  - Mobile portrait: `720×1280` (9:16)
  - Desktop landscape: `1280×720` (16:9)
- **Encoding (`ffmpeg`):**
  - Mobile: `-an -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -g 4 -keyint_min 4 -sc_threshold 0 -movflags +faststart` → `public/world/mihrab-mobile.mp4` (target ≤ 4 MB).
  - Desktop: `-an -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart` → `public/world/mihrab-desktop.mp4` (target ≤ 6 MB).
  - Posters: Frame `0` and Frame `239` converted to WebP (`-q:v 82`) for both mobile and desktop.

---

## 7. Data Contract (`src/content/invitation.ts`)

Extend the existing single typed object in `src/content/invitation.ts` (preserving `couple`, `dateISO`, `dateDisplay`, `events`, `mapEmbedUrl`, `gallery`, `dressCode` so existing metadata and routes remain compatible):

- `quote: { text: string; attribution: string }`
- `profiles: { groom: PersonProfile; bride: PersonProfile }` (`shortName`, `fullName`, `relation`, `parents`, `socialHandle?`, `socialUrl?`, `photo?`)
- `events`: add optional `dateDisplay?`, `mapUrl?`
- `liveStream?: { title: string; note: string; url: string }`
- `dressCode`: add `swatches: Array<{ name: string; hex: string }>`
- `closing: { greeting: string; message: string }`
- `story: Array<{ title: string; date?: string; text: string }>`
- `gift?: { intro: string; accounts: Array<{ provider: string; holder: string; number: string }>; address?: { recipient: string; lines: string } }`
- `media`: paths for `world` videos/posters and `stage` layers (`coupleCutout`, `archMid`, `fgMashrabiya`).

All personal data ships with clear, realistic Indonesian mosque-wedding sample placeholders ready for swap in `src/content/invitation.ts`.

---

## 8. Constraints & Repo Rules

- Preserve `src/proxy.ts`, `src/lib/storage.ts`, `src/lib/guests.ts`, `/api/rsvp`, `/api/messages`, and `/admin` behavior and tests.
- Add `viewport` export (`viewportFit: "cover"`) in `src/app/layout.tsx` for mobile safe-area handling.
- Do not add heavy runtime dependencies; use existing `gsap` + native browser APIs (`Blob`, `URL.createObjectURL`, `Clipboard`, `DeviceOrientationEvent` optional). Three.js is only used in the offline `scripts/3d/` asset generator (loaded locally or via dev tooling, never bundled into `/i/[token]`).
- Must pass `make lint` (`tsc --noEmit` + `node --test`), `npm run build`, and Playwright browser QA at `390×844` (mobile) and `1440×900` (desktop), plus `prefers-reduced-motion` check and `design-taste-frontend` `lint.mjs` / `inspect.mjs` review.

---

## 9. Decisions Made by Agent (Review During Approval)

- **Single 10s continuous 3D clip per orientation** instead of multiple clips + connectors: deterministic Three.js camera splines eliminate seam pops and reduce network fetches on mobile. *(Builder can split if a single file exceeds mobile budget.)*
- **No background music player** in v1 (keeps mobile UX unobstructed; easy to add later if desired).
- **Wishes Wall replaces `MessageFlight` 3D zoom** with calm editorial cards to fit Cahaya Mihrab's warm architectural feel.
- **Couple cutout slot (`public/stage/couple-cutout.webp`)** *(confirmed by user)*: ships with a clean warm-architectural editorial silhouette placeholder (`1080×1620`, RGBA WebP) rather than using the low-res checkerboard `foreground.png`; user swaps this single file when final high-res transparent pre-wedding photography is ready.
- **Subagent execution model preference** *(confirmed by user, carried into implementation plan)*: when executing via Subagent-Driven Development (SDD), all subagents use `9router/ag/gemini-4-neon-high` or `9router/ag/gemini-4-neon-medium`.

## 10. Left to the Builder

- Exact Three.js procedural mosque arch/mashrabiya geometry, material roughness values, and lighting rig coordinates within the Cahaya Mihrab palette.
- Exact GSAP ScrollTrigger scroll lengths, easing curves, and CSS module class breakdown under `src/app/i/[token]/`.
- Exact `.ics` calendar formatting helper and copy-to-clipboard toast/inline state implementation.
- Exact image compression tuning for WebP posters and gallery images.
