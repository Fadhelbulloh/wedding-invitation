# Fadhel & Nadiya: a personal invitation to the akad

Approved for implementation planning. Branch: `redesign/raea`.

## The invitation

Saturday, 5 June 2027, 13:00 to 14:30 venue-local time. Masjid Darussalam. Use the [venue link supplied by the couple](https://share.google/9ialYonZXzSt3g1AI) for directions. Do not infer an earlier arrival time. Akad is the only event.

The couple chose a household letter over a photo essay. It gives each guest something addressed to them, without requiring a set of portraits. The previous corridor design made guests scroll before they could reach the details. Here the letter, venue link and RSVP are available as soon as the page opens.

## Opening the letter

Set the date as `05/06` with “Sabtu, 5 Juni 2027” underneath. The phone study pairs burgundy ink with warm paper. The two halves unfold once over roughly 2.7 seconds; neither reading nor scrolling depends on playback. Use Raea to render the opening and supply a matching still for reduced motion or media failure. Keep names, event details and controls as accessible HTML. Compare the still italic sign-off against the same names with a single ink stroke in two private phone previews. The couple picks one before sending invitations.

Each household’s own link opens its greeting. In admin choose a personal note or the category default; use the general welcome when the category has no note. Keep category labels private. Mix Indonesian and English where the couple would naturally do so. Apply Humanizer to every drafted guest-facing line. Hosts can edit the copy later. Review copy must never silently rewrite the hosts’ saved words.

## Replying and hosting

Each named invitee can attend, decline or remain unanswered. Each invitation covers at most two people. A single named invitee may add, rename or remove one companion. Two named invitees have no companion slot. Reopening the same link shows the saved answers and permits edits. A message beside RSVP goes privately to the hosts. No public wishes wall. A failed save keeps the guest’s draft and offers a retry.

In the existing admin area, Fadhel and Nadiya can edit and preview a household’s letter on a phone. Before saving a shared note, show the number of invitations using it; households with personal notes keep theirs. Admin can review attendance and private messages. Keep per-household data on the server and return only the household matched by the invitation token. Enforce the named roster and plus-one cap on every save.

## First working invitation

Use one sample household with two named guests. From a phone, open directions, confirm one guest, leave the other undecided and send a private message. Try adding a companion on a separate single-person invitation. Reopen the link and edit the reply. From admin, switch between the family and personal letters, preview the result and read the reply. Confirm keyboard access, reduced-motion behavior and usable content while media loads. Finish this path before adding other sections.

## Revision, 6 December 2026: the envelope design

The couple reviewed a full phone mockup (`.superpowers/venue-study/amplop.html`, the visual reference for everything below) and approved it. It replaces the plain cover described in "Opening the letter". Everything under "Replying and hosting" still applies.

**Envelope.** The page opens on a burgundy envelope addressed to the household ("Untuk" plus the invitee names). Scrolling opens the flap and four cards rise out in order: the `05/06` date card, then gapura, teras and meja akad photos with captions. The opening lasts four screens of scroll. A "Langsung ke surat" link is always visible and skips it. This supersedes the earlier rule that the letter is on screen at page open: the skip link is how a guest reaches it immediately.

**Letter.** Up to three photos of the couple sit above the greeting as a stack of taped polaroids. A guest can swipe a photo sideways to send it to the back of the stack, or tap it to bring it forward. Hosts may upload up to six photos of the couple: when more than three exist, a photo swiped off screen comes back as a different one, picked at random from those not currently showing, so the same photo never appears twice at once. A one-line hint and a small nudge explain this and disappear after the first touch. Vertical scrolling must keep working when a finger starts on a photo. The photos are decoration: the letter reads completely without them. No device-shake interaction.

**Location.** An illustrated map, with a small car that follows a path to the mosque as the guest scrolls. It is labelled as an illustration, not the real route. The time is set large. "Buka peta" still opens the venue link.

**RSVP.** Each named invitee is a card with three choices: Bisa hadir, Tidak bisa, Belum tahu. Choosing "Bisa hadir" stamps the card. The message field looks like ruled paper. A wax seal appears only after the server confirms the save. A single-name invitation keeps its companion field.

**Photos.** Hosts upload and replace all twelve photos (gapura, teras, meja, up to six of the couple, and three for the journey) from admin on a phone. Photos live in the server data directory and are never committed to git. A slot with no upload is simply left out of the page; the date card always shows. Uploads are shrunk in the browser before sending, which also drops location metadata.

**Motion.** Raea stays limited to the existing date fold and ink sign-off. Everything else is CSS. With reduced motion, the envelope is skipped, the cards and photos appear as a static column, and the car is shown already arrived.

## Revision, 6 December 2026: opening, couple, journey, real route

The couple asked for the parts a guest expects from an Indonesian wedding invitation, without losing the plain look. Page order is now: envelope, opening, personal letter, couple, journey, location, RSVP, hashtag.

**Approaches.** One: the usual template, a framed section per topic with ornaments and portraits. Rejected, because it would look like every other online invitation. Two: put everything inside the letter. Rejected, because the letter is personal per household and would get long. Three, chosen: short typographic sections that reuse what the page already has (Georgia italic, burgundy and cream alternating, gold initials, taped polaroids, a line that draws on scroll).

**Opening.** Salam, QS Ar-Rum 21 in Arabic with the Indonesian meaning, and one formal sentence of welcome from the couple. The envelope skip link lands here.

**Couple.** Nadiya Ivana Dewi, S.Tr.Kom., daughter of Bapak Antonius Dahlan and Ibu Tanti Karianti. Mohammad Fadhel Hasbullah, S.Tr.Kom., son of Alm. Bapak Hendri Hairulsyah and Ibu Sherry Suryantie. Type only, no portraits. The N of Nadiya and the F of Fadhel are large and gold, matching the hashtag.

**Journey.** Four points on one vertical line that draws as the guest scrolls: 19 September 2018 (met at the himpunan orientation, grew close when Nadiya served in the himpunan), 2020 and 2021 (Fadhel backend, Nadiya frontend, a complete IT team, helping family and saving), February 2027 (the two families met), 5 June 2027 (akad). The first three may each carry one photo, uploaded from admin as `journey-1` to `journey-3`; a point without a photo shows text only. The sentences live in code.

**Location.** The map is redrawn from the real street layout in the invitation's colours: Jl. Wisata Utama from the south roundabout, past the middle roundabout, north to the mosque. No map provider imagery. The car starts when the middle of the map is at 85% of the screen height and arrives when it reaches 40%, so the trip is still running when the map is centred. Still labelled as an illustration.

## Revision, 6 December 2026: calendar, seal, envelope order (design name: minimalist-2d)

- "Simpan ke kalender" beside "Buka peta" serves `/akad.ics` (5 June 2027, 13:00 to 14:30 Jakarta time). The file carries no guest data, so it needs no token.
- The RSVP wax seal reads `NF` in the hashtag's gold.
- Hosts set the order and caption of the three envelope photos in admin ("Foto di amplop"). Stored in `letter-notes.json` under `envelope`; missing or damaged entries fall back to the defaults. Captions are at most 60 characters. The admin preview follows the draft before saving.
- This design is tagged `minimalist-2d` in git, as the base for later design directions.

## Revision, 6 December 2026: quote, gift, credit

- Opening quote: Indonesian meaning of QS. Ar-Rum: 21 only, in the couple's wording. No Arabic text.
- Gift section between RSVP and hashtag. Up to two bank accounts (bank, number, holder) set in admin and stored in `letter-notes.json` under `gifts`; with none set the section is not rendered. Accounts stay folded behind "Lihat rekening"; opening it deals out drawn bank cards (no bank logos) with a "Salin nomor" button each.
- Credit under the hashtag: "Undangan ini kami buat sendiri. Backend: Fadhel · Frontend: Nadiya".

## Revision, 6 December 2026: Google Calendar, song, credit wording

- Calendar: the main button opens Google Calendar's prefilled event page; a small link below still offers `/akad.ics` for other calendars.
- Song: hosts upload one MP3 (10 MB at most) in admin, stored as `music.mp3` in the data folder and served at `/music` only with an invitation token or the admin session. It loops, starts on the guest's first tap (browsers block sound before that), pauses while the page is in the background, and a fixed round button mutes it. Without a song there is no button.
- Gift intro: "Kehadiran Anda adalah anugerah terbesar. Jika Anda ingin memberikan tanda kasih, detailnya dapat dilihat di bawah ini."
- Credit: "Made with love (and a few bugs) by Fadhel & Nadiya."

