# Playful Pathways

A React + TypeScript prototype for a therapist-facing therapeutic game
library and administrator dashboard. Supabase Auth handles account
registration, sign-in, sign-out, and password recovery. The welcome page,
searchable library, game details, sharing preview, and child-facing preview
remain part of the app.

## Run locally

From this folder, install dependencies if needed and start the Vite development
server:

```sh
npm install
npm run dev
```

Open the address printed in the terminal (usually `http://localhost:5173/`).
Register or sign in to open the account workspace. The Admin link is shown
only to the account assigned the administrator role. Stop the server with
`Ctrl+C`.

## Supabase account setup

The Supabase JavaScript client is configured through the ignored `.env.local`
file. Follow [docs/supabase-setup.md](docs/supabase-setup.md) to apply the
profile migration, configure email/redirect settings, assign the owner role,
and test registration and recovery. Never put a secret/service-role key in the
frontend.

## Try the administrator workflow

1. **Overview:** See total games, approved, draft, pending-review counts, and
   recently updated games.
2. **Create:** Select **Create a Game**, complete the required fields, choose
   multiple modalities/goals/age groups if needed, then save as Draft.
3. **Manage:** In **Game Library**, edit, duplicate, preview, archive, or
   change a game's status. Duplicates start as Drafts.
4. **Review:** Change a Draft to **Pending Review**. Open its preview and choose
   **Approve game**, or change it back to Draft.
5. **Publish visibility:** Approved-status games appear in the account
   workspace's library. Editing one returns it to Draft, removing it from that
   library.
6. **Archive and restore:** Archive a game to hide it from users. Restore it
   to Draft before submitting it for review again.
7. **Preview:** Use the therapist/child tabs in **Preview** to inspect both
   views before approval.
8. **Settings:** Reset the browser's game data to the original sample records.

Only the profile assigned the `admin` role can see the Admin navigation and
routes. See the Supabase setup guide to assign the platform owner's role.
These are local prototype game records and are not backed by server-side game
authorization.

## Try the creative games

1. In **Games Library**, choose **Creative and Art-Based Games** from the
   category filter.
2. Open **Creative Drawing Studio** and select a pencil, marker, paintbrush,
   crayon, eraser, shape, or sticker. Pick a palette or custom color, adjust
   thickness, and draw with a mouse, touchscreen, or stylus. Undo/redo, clear
   with confirmation, enter full-screen mode (exit with its button or Escape),
   and download the canvas as a PNG.
3. Open **Build a Feelings Monster** and choose a part category, then select
   body shapes/colors, facial features, limbs, wings, accessories, patterns,
   decorations, and backgrounds. Try **Surprise me**, undo, remove optional
   parts, or start over. The reflection prompts are optional; no answer is
   required. Download the finished monster as a PNG.
4. These play screens keep artwork in page memory only. Use the download
   buttons to save an image to your device; artwork is not uploaded or tied to
   a client account.

## Shared therapist/client sessions

Shared sessions use Supabase Edge Functions, Postgres RLS, and private
Supabase Realtime channels. Before enabling them:

1. Apply the profile/role migration, the approved-games migration, and
   `supabase/migrations/20261214000000_secure_shared_game_sessions.sql`.
2. Deploy `supabase/functions/shared-sessions` with
   `supabase functions deploy shared-sessions`.
3. Configure the Edge Function secret `SUPABASE_JWT_SECRET` with the project's
   JWT signing secret and `SHARED_SESSION_ALLOWED_ORIGINS` with the exact
   app-origin allowlist. Never put secrets in `VITE_` variables or browser code.
4. Assign therapist roles through the owner-controlled profile process. New
   accounts have the `user` role and cannot create sessions.
5. Ensure each launchable game exists in `public.games` with `status =
   'approved'`. The local sample catalog is not proof of approval.

An authorized therapist can use **Start a Shared Session** or **Share a game**,
copy the one-hour invitation, and launch the game. A client opens the link
without registering; the invitation is exchanged for access scoped to that
session, and its bearer token is removed from the URL. Game state is persisted
only for reconnection and synchronized over a private realtime channel. Ending
the session revokes access. Do not include names, clinical notes, or other
identifying information in activity state.

## Prototype boundaries

- Game edits are stored in this browser's `localStorage` under
  `playful-pathways.admin-games.v1` when running `npm run dev`. Settings can
  restore the sample set.
- All included games and status assignments are fictional workflow examples.
  An “Approved” status here is not clinical review or approval for actual
  client use.
- The account library filters to Approved status only. The browser check is
  for demonstrating the workflow, not a security boundary.
- New accounts receive the standard `user` role. Only the platform owner
  should assign the `admin` role; normal users cannot grant themselves roles.
- Therapist portal routes require authentication. Admin routes check for an
  `admin` profile role.
- The game catalog and edits remain in browser local storage. The UI role
  check does not protect game data from browser-side modification; use a
  server-backed database and RLS before relying on owner-only game control.
- Production builds do not load or persist the prototype administrator data.
- The sample game catalog, admin edits, favorites, and recent games remain
  local prototype data. The server verifies that a corresponding approved row
  exists in `public.games` before creating an invitation.
- Shared session records store a token hash, session scope, expiry/end state,
  and temporary game state. Session tables are inaccessible to ordinary
  clients; guests receive short-lived session-only JWTs.
- A secure implementation does not establish clinical suitability, legal
  compliance, or HIPAA compliance. Review privacy, retention, operational
  monitoring, and deployment settings before therapeutic use. See
  `docs/phase-4-architecture.md` and `docs/secure-game-sharing.md`.

## Project structure

- `index.html` — page title and metadata.
- `src/main.tsx` — React entry point.
- `src/auth/AuthProvider.tsx` — Supabase Auth session and profile state.
- `src/App.tsx` — hash-based page navigation and shared game actions.
- `src/pages/` — public homepage, library, details, and sharing previews.
- `src/pages/admin/` — dashboard overview, game lists, form, previews, and settings.
- `src/games/creative/` — reusable canvas drawing, monster parts, and image-export code.
- `src/collaboration/` — server-backed session creation, invitation redemption, and realtime state synchronization.
- `src/lib/supabase.ts` — Supabase client configuration and a read-only Auth endpoint connectivity check.
- `src/pages/TherapistAccessPage.tsx` and `src/pages/TherapistPortalPage.tsx` — account flows and authenticated local workspace.
- `src/pages/ClientJoinPage.tsx` — account-free server invitation redemption.
- `src/components/` — reusable site header, game cards, filters, and admin layout.
- `src/data/games.ts` — fictional sample games and initial workflow statuses.
- `src/types/` — game and filter TypeScript types.
- `src/hooks/useGameStore.ts` — local development storage and sample reset.
- `supabase/migrations/` — profile, approved-game, and shared-session schema/RLS setup.
- `supabase/functions/shared-sessions/` — therapist session management and guest invitation redemption.
- `src/styles/` — responsive library, administrator, and creative-game styles.
- `docs/secure-game-sharing.md` — shared-session deployment and remaining security requirements.
- `docs/phase-4-architecture.md` — account authorization and realtime architecture.
- `docs/supabase-setup.md` — Supabase Auth, profile migration, roles, and dashboard setup.

Check the production build and lint rules with:

```sh
npm run build
npm run lint
```
