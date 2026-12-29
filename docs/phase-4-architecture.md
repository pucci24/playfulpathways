# Phase 4: accounts and shared sessions

> **Not in use right now.** Live sessions run through Kite (see the main README). This
> describes the prototype's server-run invitations, whose database and function code are
> kept as the starting point for linking sessions to therapist accounts.

## Current implementation

- Supabase Auth handles account registration, sign-in, sign-out, and password
  recovery. New profiles receive the `user` role; the owner must assign
  therapist/admin roles.
- The game table has owner-controlled approval policies, but the application's
  sample catalog and admin editing workflow remain browser-local. The server
  requires a matching `public.games` row with `status = 'approved'` before a
  game can be shared.
- `shared-sessions` is an Edge Function for therapist session creation,
  owner-only listing/ending, and anonymous invitation redemption. It checks
  profile role and approved-game status server-side.
- The function stores a SHA-256 invitation-token hash, expires sessions after
  one hour, and issues a signed JWT scoped to one session and participant
  role. The guest does not need an Auth account.
- Game state is persisted in a session-only RLS-protected row and synchronized
  through a private Supabase Realtime channel. The snapshot enables late joins
  and reconnection. No client identity or therapist identity is attached to
  participant access.
- The migration and function must be applied/deployed, and the JWT signing
  secret configured, before the flow works against Supabase. Expired-row
  cleanup and production operations still need configuration.

## Identity and roles

- Never accept a role supplied by the browser as proof of permission.
- Verify therapist/admin roles in every protected Edge Function. Admin access
  remains distinct from therapist access.
- New account registration does not grant therapist role. A platform-owner
  onboarding process must verify and assign it.
- Guests receive only short-lived, session-scoped access and do not need an
  account.

## Data and access rules

- Keep client identity and clinical notes out of invitation URLs and shared
  game state.
- Keep server game approval authoritative. Therapists can read/play approved
  activities but cannot create, edit, approve, publish, or archive them.
- Session metadata is hidden from direct client queries. Realtime and state
  table policies require a signed session claim and an active session.
- Configure automated deletion of expired session and state rows. The current
  deployment code enforces expiry for access but does not schedule deletion.

## Invitation and realtime flow

1. A signed-in therapist requests a session for an approved database game.
2. The server generates a 256-bit invitation token and stores only its hash.
   The database binds the session to its owner and game, with a one-hour
   expiry.
3. The guest redeems the token over HTTPS. The server checks status, expiry,
   and game approval, then issues a participant JWT scoped to one session.
   The browser removes the invitation token from the visible URL.
4. Both participants join a private realtime topic authorized by Postgres RLS.
   State writes are limited to that session, validated to 64 KiB, and
   broadcast to the other participant.
5. Session state is reloaded when a participant reconnects. Ending the
   session updates server state and prevents further reads/writes; the
   therapist can also leave it to expire.

## Deployment and validation

1. Apply profile/role and game-table migrations before
   `20261214000000_secure_shared_game_sessions.sql`.
2. Deploy `supabase/functions/shared-sessions` and set
   `SUPABASE_JWT_SECRET` as a server-side Edge Function secret.
3. Assign therapist roles using an owner-controlled process and ensure
   `public.games` has approved rows matching the activities the UI offers.
4. Configure production CORS allowlisting, automated data cleanup, abuse
   monitoring for redemption, HTTPS/security headers, secret rotation, and
   incident response.
5. Test expiry, owner checks, role violations, cross-session access, token
   leakage, reconnects, and session ending with separate users/devices before
   therapeutic use.

Authentication and session code do not establish clinical suitability,
security certification, or regulatory compliance. Favorites, recent-game
preferences, and the admin publishing workflow remain local prototype
features. See `secure-game-sharing.md` and `supabase-setup.md`.
