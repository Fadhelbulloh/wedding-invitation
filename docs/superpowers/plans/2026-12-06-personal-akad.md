# Personal akad invitation implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one complete invitation that the hosts can personalize and a household can answer and reopen on a phone.

**Architecture:** A dynamic server page reads only the household selected by its token. Keep file persistence in `src/lib/storage.ts`; guest and admin views share the same letter renderer. Raea produces decorative local media ahead of time.

**Tech stack:** Next.js 16 App Router, React 19, TypeScript, CSS modules, Node JSON storage and `node:test`, Raea CLI.

**Spec:** [Approved brief](../specs/2026-12-06-personal-akad-design.md)

## Global constraints

- Akad only: Saturday, 5 June 2027, 13:00 to 14:30 venue-local time, Masjid Darussalam. Use the supplied venue link. Never infer an arrival time.
- Household greeting; personal, category or general letter. Humanizer for authored guest-facing copy. Preserve text the hosts save.
- Immediate access to text, directions and RSVP. Maximum two people per invitation; only a one-person roster can add one companion. Private messages to the hosts.
- Read the applicable installed Next.js guides before editing code. Use temporary `DATA_DIR` fixtures for tests. Never overwrite real guest data.
- For SDD use Neon High or Neon Medium workers/reviewers. Keep screenshots local; delegate large visual contexts per the agreed workflow and limit image reads to checked JPEG contact sheets ≤50 KB.

## Review focus

1. A second household cannot read or modify the first household’s roster, replies or message (tasks 1–3).
2. Retrying a partial reply does not create a second plus-one or erase an unanswered person (task 2).
3. Switching note mode and updating shared copy preserves personal notes (task 4).
4. Autoplay blocked, media missing or reduced motion: the invitation stays readable and actionable (task 5).
5. A failed save keeps the guest’s draft; an old token does not silently lose historical data (tasks 1 and 3).

## Task 1: Household and letter model

**Files:** `src/lib/households.ts`, `src/lib/households.test.ts`, `src/lib/storage.ts`, `data/guests.example.json`, `README.md`.

- [ ] Test `resolveNote(household, notes): string`: personal text wins only in personal mode; default mode uses the category then general text. Assert that selecting default does not clear saved personal text.
- [ ] Test `loadHousehold(token): Promise<Household|null>` with two tokens and a legacy string entry in a temporary data directory. Unknown token returns null; legacy string maps to one named invitee without writing back. Do not infer who attended from the old aggregate counts.
- [ ] Run `node --test src/lib/households.test.ts` (red). Implement stable member IDs, household greeting, category, `noteMode: 'personal'|'default'`, personal note and shared notes. Store new records separately from old RSVP/message files. Document the two-person sample household and explicit legacy cutover/backup steps.
- [ ] Run `make lint` (green); commit household model and fixtures.

## Task 2: Editable household reply

**Files:** `src/lib/storage.ts`, `src/lib/household-reply.ts`, `src/lib/household-reply.test.ts`, `src/app/api/rsvp/route.ts`.

- [ ] Test `saveHouseholdReply(token, input): Promise<HouseholdReply>` against `readHouseholdReply(token)`: attend/decline/unanswered per roster ID, one `plusOneName: string|null`, one private `message: string`. Repeat the same save, rename and remove the plus-one, reopen and assert the final snapshot. Reject non-roster IDs, arrays in the plus-one field and malformed statuses. A rejected update must leave the last good snapshot intact.
- [ ] Run `node --test src/lib/household-reply.test.ts` (red). Implement whole-household saves inside the existing lock + atomic rename. Apply token-first validation; bound name to 120 characters and private message to 1,000. Return 403 for unknown token and 400 for invalid input. No public message publication.
- [ ] Run `make lint` (green); commit reply persistence and route.

## Task 3: First guest invitation, end to end

**Files:** `src/content/invitation.ts`, `src/app/i/[token]/page.tsx`, `src/app/i/[token]/sections/PersonalLetter.tsx`, `src/app/i/[token]/sections/RsvpForm.tsx`, `src/app/i/[token]/invitation.module.css`.

- [ ] With a two-person fixture, check the old page against the brief: personal greeting, correct single event, directions, individual responses. Record the missing behaviors before replacement.
- [ ] Render `PersonalLetter({greeting, note, signOff})` as HTML with the burgundy/paper date panel and still `05/06`. Use the approved date/time, map URL and mixed-language copy. Disconnect old walkthrough, event sheet and approved-message loading from this route. Never serialize other households, shared templates or host-only category fields.
- [ ] Connect the form to task 2, prefill saved answers, label each person, give the message its own private field, display save/retry status accessibly and keep input after failure. The same link must allow editing.
- [ ] Test at 390px: save one attending, one unanswered and a message. On a separate single-person invitation, add, change or remove the companion; simulate a failed save and retry. Load household B and check rendered HTML and page data for absence of household A’s details. Run `make lint`; commit the guest flow.

## Task 4: Host editing and private review

**Files:** `src/app/admin/page.tsx`, `src/app/admin/HouseholdEditor.tsx`, `src/app/admin/actions.ts`, `src/lib/storage.ts`, `src/lib/households.test.ts`.

- [ ] Test `countAffected(category, households, notes): number` against a personal override, category default and general fallback; count actual consumers for the note being edited. Test that changing the shared note changes only those resolved letters.
- [ ] Run the household tests (red). Add locked storage mutations and authenticated server actions. Recheck the admin session inside each action. Provide phone controls for greeting, personal/default switch, category/general text and shared-change confirmation with affected count. Preview unsaved edits with task 3’s letter component. Show roster answers, plus-one and private message in the host view.
- [ ] Run `make lint`; exercise editing and preview on a phone, verify personal text survives a round trip through default mode and anonymous writes are denied. Commit host workflow.

## Task 5: Raea opening, private sign-offs and release check

**Files:** versioned Raea `brief.ts` and `compositions/date-fold.tsx` in the chosen Raea project; exports under `public/akad/`; `PersonalLetter.tsx`, `HouseholdEditor.tsx`, `invitation.module.css` and `README.md` for render steps.

- [ ] Resolve workspace/project with the Raea skill before rendering; record project ID and exact render commands. Render a muted `05/06` date fold (~2.7s), a matching final still and the B ink stroke. Keep actual family names and notes out of media. Inspect opening, middle and final frames.
- [ ] Play once; show matching still under reduced motion and on playback failure. Compare A (italic names) and B (same names + stroke) privately in admin with identical copy. Use A until the couple picks a version; apply their choice before sending invitations.
- [ ] Run `make lint` and `npm run build`. Use an isolated fixture with the production build and verify phone, desktop, keyboard, reduced motion and failed media. Verify the map destination and the whole task 3/4 loop. Record results; commit assets, integration and render instructions. Present the private comparison to the couple.
