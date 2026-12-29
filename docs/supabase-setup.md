# Supabase setup: therapist accounts

The app now uses Supabase Auth for email/password registration, sign-in,
sign-out, and password recovery. A database profile is created for each Auth
user. New accounts receive the `user` role and can use the account workspace;
the browser cannot grant therapist or administrator roles.

The application also contains server-backed shared-session code, but it
requires the game/session migrations, Edge Function deployment, a therapist
role, and approved database game records before invitations work. The local
game catalog and favorites remain prototypes. Authentication alone does not
establish security or HIPAA compliance.

## 1. Check the frontend configuration

The project reads only these public values from the ignored `.env.local` file:

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Use the project URL and a key whose value starts with `sb_publishable_`. Never
put a Supabase secret/service-role key in a Vite variable, frontend source, or
version control. Restart Vite after changing environment values.

## 2. Apply the profile migration

In the Supabase Dashboard for the connected project:

1. Open **SQL Editor** and create a new query.
2. Copy and run the complete file
   `supabase/migrations/20261212000000_profiles_and_roles.sql`.
3. Confirm the `public.profiles` table exists and has Row Level Security
   enabled.

The migration creates a row keyed to each `auth.users.id`, defaults its role
to `user`, and inserts new profiles through a database trigger. Authenticated
users can read only their own profile; they receive no insert/update/delete
permission on the table. The owner-controlled `is_platform_admin()` function
is available for future database policies.

## 3. Configure Auth and redirects

In **Authentication → Sign In / Providers → Email**:

- Ensure the Email provider is enabled.
- The app enforces passwords of at least 8 characters; configure the project
  password policy to require at least 8 characters as well.
- To provide a session immediately after registration, turn **Confirm email**
  off. This follows the requested no-manual-approval, immediate-access flow,
  but means an unverified email can be used to create an account. For a
  production service, email verification is generally the safer choice; with
  it enabled, users get portal access after confirming their address (still
  with no manual therapist approval).

In **Authentication → URL Configuration**:

- Set **Site URL** to the app origin, such as `http://localhost:5173` for
  local development.
- Add the local origin and the exact HTTPS production origin to **Redirect
  URLs**. For local Vite development, `http://localhost:5173/**` allows the
  app's confirmation and recovery redirects. Add your actual deployed origin
  separately; do not use an unrestricted wildcard in production.
- The app sends signup confirmation redirects to
  `/#therapist/login?confirmed=1` and password recovery redirects to
  `/#therapist/recover?reset=1`.
- The app uses Supabase's PKCE Auth flow so its `?code=...` callback does not
  overwrite the hash-based route. Keep the confirmation/recovery link's
  `redirect_to` parameter intact in custom email templates and open the
  callback in the same browser profile that started the flow.

Use the default Supabase confirmation and recovery email templates or ensure
custom templates preserve Supabase's confirmation link. Configure a trusted
SMTP provider before relying on delivery in production.

## 4. Set the platform owner account

Register and sign in with the account you control. Then, in SQL Editor, assign
that account the administrator role by replacing the example email:

```sql
update public.profiles as profile
set role = 'admin'
from auth.users as auth_user
where profile.id = auth_user.id
  and lower(auth_user.email) = lower('OWNER_EMAIL_HERE');
```

Run this only for the platform owner's account. The frontend does not provide
an admin promotion screen, and a normal user cannot update their own role.
You may assign the `therapist` role manually in SQL later if/when therapist-
specific privileges are introduced. New registrations always get `user`.

The app hides the Admin navigation and blocks admin routes unless the loaded
profile has role `admin`. This is a front-end access gate. The existing game
catalog and admin edits still live in local browser storage, so this phase
does **not** make game management server-authorized. To enforce owner-only
game writes, move game records to Supabase and add RLS policies that allow
writes only when `is_platform_admin()` is true before treating the catalog as
protected.

## 5. Try account flows

1. Restart Vite and open `#therapist/register`.
2. Create an account with a display name, email, and password. If email
   confirmation is disabled, the app takes you directly to the workspace. If
   it is enabled, confirm the email first, then sign in.
3. Refresh the page and verify that the session is restored. The therapist
   workspace and every `#therapist/...` portal route require a signed-in
   account.
4. Open `#therapist/recover`, request a reset link, and follow it to choose a
   new password.
5. Sign out from the workspace. Direct navigation to the portal should then
   require sign-in.
6. Confirm a standard account cannot see the Admin navigation or open any
   `#admin/...` screen.
7. Standard `user` accounts cannot create sessions. A platform owner must
   assign `therapist` to an eligible account before testing session creation.

## 6. Enable shared game sessions (not used by the site right now)

Live sessions run through Kite and need no setup. Skip this step unless you're
working on linking sessions to accounts.

1. Apply `supabase/migrations/20261213000000_games_and_owner_policies.sql`
   after the profile migration if it has not already been applied.
2. Apply
   `supabase/migrations/20261214000000_secure_shared_game_sessions.sql`.
3. Ensure approved game rows exist in `public.games`. The browser's sample
   catalog and local admin edits are not synchronized to the database.
4. Deploy the Edge Function with `supabase functions deploy shared-sessions`.
   The function config disables platform JWT pre-verification so anonymous
   invitation redemption can reach it; management operations verify the
   therapist's Supabase Auth token and role in the function.
5. Set Edge Function secrets `SUPABASE_JWT_SECRET` to the project's JWT
   signing secret and `SHARED_SESSION_ALLOWED_ORIGINS` to a comma-separated
   exact origin allowlist. Do not put the JWT secret in `.env.local` or any
   `VITE_` variable.
6. Sign in as a therapist, create an invitation, and open it on another
   device/browser. Confirm the activity updates live, then end the session.
   The guest does not need an account.

## Current limitations

- Game data and statuses are browser-local prototype data, not protected
  Supabase records. The UI role gate is not a substitute for server-side game
  policies.
- An administrator-only local development backup tool is available under
  **Admin → Settings**. Export a JSON file separately from each browser profile
  that may contain game edits. The preview checks selected files for invalid
  records, repeated IDs, and conflicts with the catalog currently loaded in
  that browser. It does not import or upload records.
- The Reset to Sample Data action is temporarily unavailable so existing
  browser catalogs remain unchanged while the migration is in progress.
- No centralized `public.games` table or game-library migration has been
  applied as part of this phase yet. A read-only dashboard inspection found
  the existing `public.profiles` table with RLS enabled, the existing
  `public.is_platform_admin()` helper, and no `public.games` table. It also
  found no migration ledger table in the `supabase_migrations` schema, so the
  project does not expose a CLI migration-history table there.
- A non-destructive game-table migration has been prepared at
  `supabase/migrations/20261213000000_games_and_owner_policies.sql`. It has
  **not** been run. Review and export every browser-profile backup before
  running it in the Supabase SQL Editor; preserve the SQL output and verify
  the new table and RLS policies before importing any games.
- Favorites and recent games remain browser-local. The admin publishing
  workflow is also prototype data; server session creation only recognizes
  approved records already in `public.games`.
- Automated deletion for expired session/state rows, production CORS
  allowlisting, redemption abuse monitoring, and security/privacy review still
  need to be configured before real therapeutic use.
- Do not infer security, clinical suitability, or HIPAA compliance from the
  existence of Auth, profile RLS, or shared-session authorization.
- Do not infer security, clinical suitability, or HIPAA compliance from the
  existence of Auth, profile RLS, or an authenticated UI.
