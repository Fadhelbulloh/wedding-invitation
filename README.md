# Wedding Invitation

Self-hosted wedding invitation. Next.js, file-based JSON storage, per-guest token links.

## Dev

    cp data/guests.example.json data/guests.json
    echo "ADMIN_PASSWORD=test123" > .env.local
    npm install
    npm run dev

Open http://localhost:3000/i/abc123

## Deploy (VPS)

- Go-live checklist: edit `src/content/invitation.ts` (names, dates, venue, map embed URL) and add gallery images to `public/gallery/` before building.

1. `npm ci && npm run build`
2. Set env: `ADMIN_PASSWORD`, `DATA_DIR=/var/lib/wedding-invitation` (dir must exist, writable by the app user, contains `guests.json`)
3. Run `npm start` under a process manager (systemd/pm2) behind your reverse proxy (nginx/caddy) with HTTPS on your domain
4. Guest links: `https://your-domain/i/<token>`
5. Admin: `https://your-domain/admin`

## Guests

`$DATA_DIR/guests.json`: `{ "token": "Display Name" }`. Generate tokens: `openssl rand -hex 8`.

## Admin

The admin moderates guest messages (approve/reject) and views RSVPs at `/admin` — log in with `ADMIN_PASSWORD`.

## Backup

Copy `$DATA_DIR` (rsvps.json, messages.json, guests.json) off the VPS regularly:

    rsync -a vps:/var/lib/wedding-invitation/ ./backup/

## Tests

    node --test src/lib/guests.test.ts src/lib/storage.test.ts
# Akad household invitations

For a local preview, copy `data/guests.example.json` to `guests.json` **in a new empty DATA_DIR**. Keep the same `DATA_DIR` for the guest and admin pages. Before migrating existing installations, back up the entire directory. Existing string entries still open with one named member; replace them with named rosters under the same tokens and give each member a stable ID. Do not infer individual answers from old aggregate RSVPs. `rsvps.json` and `messages.json` remain historical files. Use unique, unguessable tokens for actual households, not the sample links.
