# Playful Pathways

Therapy activities for therapists and kids to do together, side by side on one
screen or live on two. It joins two prototypes:

- **The site** (React, in `src/`): home page, activity library, therapist accounts
  and the library manager.
- **Kite, the session room** (plain JavaScript, in `public/kite/`): the activities
  themselves, children's saved work, live sessions, session plans, progress and notes.

Kite is served at `/kite/`. It has its own page because it works offline and can run
by itself.

## Run it

```sh
npm install
npm run dev
```

Open the address it prints (usually `http://localhost:5173/`). Everything except
accounts works without any setup. For accounts, follow
[docs/supabase-setup.md](docs/supabase-setup.md) and put the project's values in
`.env.local`, which Git ignores. Never put a secret or service-role key in the site.

Before opening a pull request:

```sh
npm run build
npm run lint
```

The build in `dist/` uses relative paths, so it works from any folder, including
`username.github.io/playfulpathways/`.

## Branches

- `main` is what's released. `develop` is where work comes together.
- Start new work from `develop` on its own branch, and open a pull request back into
  `develop`. When it's ready to release, merge `develop` into `main`.

## Adding or changing an activity

Activities live in one place: `public/kite/js/worksheets.js`. The notes at the top
of that file explain the blocks you can use and how wording changes by age group.

1. Add or edit the activity there.
2. For a new one, add its goals and modalities to `TAGS` in `tools/build-catalog.mjs`.
   The build stops with a message if you forget.
3. Run `npm run dev` or `npm run build`. Both update the library's catalog and Kite's
   offline version number by themselves. Commit those generated changes too.

Emotion Explorer is separate, in `src/games/emotion-explorer/` (made with Phaser).
Its situations and skills are in `data/boardZones.ts`.

## How the parts connect

| | |
|---|---|
| Library to activity | "Use this activity" opens `kite/#/open/<id>`, which asks which child it's for. "Look around first" opens `kite/#/try/<id>` and saves nothing. |
| Activity to library | The Library link in Kite's top bar (`LIBRARY_URL` in `public/kite/js/config.js`). |
| Catalog | `tools/build-catalog.mjs` turns Kite's activities into `src/data/kite-catalog.json`. |
| Live sessions | Kite connects the two devices directly, or through a relay when a network blocks that. The child joins with a room code or link and the therapist lets them in. |

If you change what Kite's devices send each other, or add a new kind of activity
block, raise `PROTOCOL` in `public/kite/js/live.js`. Devices with different versions
are then asked to refresh instead of misreading each other.

## What's saved where

- Children's work, notes and plans: in the therapist's browser only. There's a backup
  download in Kite's settings. Clearing the browser's data deletes it.
- Emotion Explorer's progress, and portal favorites: in that browser.
- Accounts: Supabase.
- Library manager edits: in the browser running the local development server. The
  published site always shows the built-in catalog.

## Not done yet

- **Clinical review.** Nothing here has had one. "Approved" in the library manager
  means "shown in the library".
- **Accounts and sessions aren't linked.** Anyone can open the session room; signing
  in isn't needed. The prototype's server-run invitations (`supabase/functions/shared-sessions`
  and its migration) are kept but not used by the site. They're the starting point for
  tying a live session to a signed-in therapist with an invitation that expires.
- **The catalog isn't in Supabase.** The `games` table exists, but its allowed values
  don't cover the current topics, and the site doesn't read it.
- **Privacy and compliance.** Kite asks for first names or nicknames only and uploads
  nothing. Storing children's information on a server would need a proper privacy and
  legal review first.

## Where things are

- `public/kite/` — the session room ([its own README](public/kite/README.md))
- `src/pages/`, `src/components/` — site pages; `src/pages/admin/` is the library manager
- `src/games/emotion-explorer/` — Emotion Explorer
- `src/lib/launch.ts` — links from the site into activities
- `src/hooks/useGameStore.ts` — catalog plus local edits
- `src/auth/`, `src/lib/supabase.ts` — accounts
- `tools/build-catalog.mjs` — builds the catalog from Kite
- `supabase/`, `docs/` — database setup and design notes
