# Supabase setup for Gold Rush Tycoon

The game can run in local-account mode without Supabase. Configure Supabase to enable accounts and game saves shared between the website and Android app.

## 1. Create the project and database tables

1. Create a project at https://supabase.com/.
2. Open SQL Editor → New query.
3. Paste and run `supabase/schema.sql` from this repository.
4. Check that `profiles` and `game_saves` exist under the public schema.

The schema enables Row Level Security. A signed-in user can read and write only the row whose `id` / `user_id` matches `auth.uid()`.

## 2. Configure public application settings

In Project Settings → API, copy the Project URL and the public `anon` key. Add them to `website/shared/config.js`:

```js
window.TYCOON_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR_PUBLIC_ANON_KEY'
};
```

Never use the `service_role` key in this file. It is not safe to publish.

## 3. Authentication URLs

In Authentication → URL Configuration:

- Set the Site URL to `https://fundedmc.github.io/Gold-Rush-Tycoon/`.
- Add `https://fundedmc.github.io/Gold-Rush-Tycoon/` to Redirect URLs.
- Add `goldrushtycoon://auth-callback` to Redirect URLs for the Android OAuth return.

For preview deployments or a different domain, add those exact URLs too.

Email/password sign-up uses Supabase Auth. If email confirmation is enabled, the user must confirm the email before the game unlocks.

## 4. Google provider (optional)

1. In Supabase Authentication → Providers, enable Google.
2. Create an OAuth client in Google Cloud Console.
3. Add the Supabase callback URL shown in the Google provider settings as an authorized redirect URI (normally `https://YOUR-PROJECT.supabase.co/auth/v1/callback`).
4. Paste the Google client ID and secret into the Supabase Google provider settings.
5. Save, deploy the website and rebuild the Android APK.

The website uses the current HTTPS page as its OAuth return. Android opens the provider in the external browser and returns through `goldrushtycoon://auth-callback`.

## 5. Verify cloud saves

Create a test account, sign in, hire or upgrade an employee, then sign in using the same account on another device. The client stores a local backup and syncs the authenticated player's save to `public.game_saves`.

If cloud sync fails, the game continues using the local save and displays a save-status warning. Check the browser console and Supabase Logs for API / RLS errors.

## Security notes

- Keep `service_role` keys, OAuth client secrets, database passwords and signing keys out of `website/`.
- `anon` is a public client key; RLS policies are what restrict rows.
- This project stores a client-authoritative idle-game state. It is suitable for a casual single-player game, not for competitive leaderboards, real-money balances or purchases without server validation.
