# Secure shared game sessions

> **Not in use right now.** Live sessions run through Kite (see the main README). This
> describes the prototype's server-run invitations, whose database and function code are
> kept as the starting point for linking sessions to therapist accounts.

The application now has a server-backed therapist/client session flow. It
requires the Supabase database migration and Edge Function deployment below;
local sample games alone are not sufficient to authorize a session.

## Session flow and access controls

- `shared-sessions` verifies a signed-in therapist/admin role before creating,
  listing, or ending a session. It checks the selected game's server-side
  `approved` status on creation and redemption.
- Invitation tokens contain 256 bits of randomness. The database stores only
  their SHA-256 hashes. Tokens carry no client or therapist identity.
- Redemption returns the approved game and a signed, short-lived JWT whose
  claims scope access to one session and participant role. The client does not
  need an account. The frontend removes the invitation token from browser
  history after redemption.
- A private Realtime channel and RLS-protected session-state row are scoped to
  the session claim. Session state is size-limited, persisted for reconnects,
  and not attached to a client profile.
- Sessions expire after one hour. The therapist can end a session; active
  participants receive a close event, and RLS denies further state access.
- The server limits session creation to five sessions per therapist per
  minute. Tokens and complete invitation URLs are not written to function logs.

## Required deployment

1. Apply `supabase/migrations/20261214000000_secure_shared_game_sessions.sql`
   after the profile/role and approved-games migrations.
2. Deploy with `supabase functions deploy shared-sessions`. Its
   `supabase/config.toml` entry disables platform JWT pre-verification so
   account-free invitation redemption can reach the function; protected
   management actions verify the user token and role in the function.
3. Set the Edge Function secret `SUPABASE_JWT_SECRET` to the project's JWT
   signing secret. The function uses it only to issue scoped guest JWTs.
   Never expose it through `VITE_` variables, frontend code, or logs.
4. Set `SHARED_SESSION_ALLOWED_ORIGINS` to a comma-separated allowlist of
    exact frontend origins (for example, localhost development and the HTTPS
    production app origin).
5. Assign therapist roles through the platform-owner process. New accounts
   default to `user` and are intentionally not authorized to create sessions.
6. Populate `public.games` with owner-approved records. The current browser
   catalog is prototype data and is not synchronized to the database.

## Remaining production requirements

Configure automated deletion of expired session and state rows and abuse
monitoring for invitation redemption. Set the production CORS allowlist using
`SHARED_SESSION_ALLOWED_ORIGINS`.
Review HTTPS, Content Security Policy, Referrer-Policy, third-party scripts,
secret rotation, backup/retention, incident response, and the complete threat
model. Verify expiry, owner checks, role violations, cross-session access,
token leakage, reconnects, and session ending using separate accounts and
devices before therapeutic use. This implementation is not a security,
clinical-suitability, or regulatory-compliance certification.
