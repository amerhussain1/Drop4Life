# Drop4Life setup

This project is a React Native CLI + TypeScript Android app. It is **not** an Expo app.

The display name and Android launcher label are both exactly **Drop4Life**. The Android application ID / namespace is `com.dropforlife`.

## 1. Prerequisites

- Node.js `>= 22.11.0` (the project was built with Node 26).
- JDK 17.
- Android Studio with Android SDK Platform **37** and Build Tools **37.0.0** installed.
- An Android emulator or a physical device with USB debugging enabled (`adb devices` should list it).
- Supabase CLI for the database and Edge Functions.
- A Supabase project with the PostGIS extension available.

No API keys or credentials are included in this repository.

## 2. Install dependencies

From `C:\amer\DropForLife`:

```bash
npm install
```

## 3. Configure the mobile app

```bash
copy .env.example .env
```

Edit `.env` and fill only client-safe values:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
APP_ENV=development
APP_DEFAULT_COUNTRY=Pakistan
APP_DEFAULT_CITY=Multan
APP_DEFAULT_SEARCH_RADIUS_KM=5
APP_MAX_SEARCH_RADIUS_KM=50
GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID.apps.googleusercontent.com
ENABLE_BACKGROUND_LOCATION=false
ENABLE_GEMINI_ASSISTANT=true
```

Important:

- `SUPABASE_URL` and `SUPABASE_ANON_KEY` are public client values and are protected by Row Level Security.
- Never put `SUPABASE_SERVICE_ROLE_KEY`, `OPENCAGE_API_KEY`, or `GEMINI_API_KEY` in `.env` or in the app bundle.
- If the Supabase URL or anon key is blank, the app shows a **Local demo mode** banner. It uses local storage only; it does not fabricate donors, coordinates, ratings, or service responses.
- `ENABLE_BACKGROUND_LOCATION` is intentionally false and has no background service in v1.
- `GOOGLE_WEB_CLIENT_ID` is the OAuth **Web** client ID used by native Google Sign-In and by Supabase to verify the ID token. There is no feature flag hiding Google Sign-In; the button is always shown on the auth screens and reports a clear error if configuration is missing.

### Configure Google Sign-In

The Welcome, Sign in and Create account screens show a live **Continue with Google** button. It uses the native Google account picker and exchanges the returned ID token via Supabase `signInWithIdToken` — no web redirect is needed.

1. In Google Cloud Console, create (or reuse) an OAuth client of type **Web application**. Copy its client ID into `GOOGLE_WEB_CLIENT_ID` in `.env`.
2. Add the Android app's SHA-1 certificate fingerprint to the **Android** OAuth client in the same Google Cloud project. Debug and release builds have different fingerprints; add both if you test both.
3. In Supabase Dashboard → Authentication → Providers → Google, enable the provider and enter the **same** Web Client ID and its client secret.
4. Restart Metro with `npm run start -- --reset-cache` after changing `.env`, then rebuild the Android app with `npx react-native run-android` so the native Google Sign-In module is linked.

If the client ID is blank, Google Play Services are unavailable, or Supabase is in local demo mode, the button shows an explanatory message instead of silently doing nothing.

## 4. Apply the database migrations

The SQL files are in `supabase/migrations/`:

1. `0001_initial_schema.sql` — tables, indexes, triggers, no seed data.
2. `0002_rls_policies.sql` — RLS on every user-data table.
3. `0003_location_functions.sql` — city-restricted PostGIS donor search, phone reveal, and app-data deletion.
4. `0004_request_workflows.sql` — reviewed feedback, status notifications, contact-request ownership check.
5. `0005_username_helpers.sql` — case-insensitive username availability, display-name based suggestions, and Google display-name fallback.
6. `0006_api_role_grants.sql` — table privileges for the Supabase `authenticated` role and signed-in-only RPC execution.
7. `0007_search_filter_and_request_sync.sql` — workable search filters (compatible/exact blood group, optional city boundary, seeded Multan row), donor phone-consent policy, and blood-request status sync. **Required for this app version's search; run it in the Supabase SQL Editor if `supabase db push` has not applied it.**

For a hosted Supabase project:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

For a local Supabase stack:

```bash
supabase start
supabase db reset
```

Enable email/password sign-in in Supabase Auth. If email confirmation is enabled, confirm the test user's email before signing in.

### Configure a real city boundary (optional)

Donor search works by radius without a city boundary (migration `0007` seeds the Multan city row). If you add a trusted boundary, it is enforced as well. No boundary or coordinates are invented by this project.

Insert the city boundary from an authoritative GIS source. Do not paste demo coordinates into production:

```sql
insert into public.cities (name, country, boundary, boundary_source)
values (
  'Multan',
  'Pakistan',
  ST_GeomFromText('PASTE_VERIFIED_MULTIPOLYGON_WKT_HERE', 4326)::geometry(MultiPolygon, 4326),
  'Name and URL of the authoritative boundary dataset'
)
on conflict (name, country) do update
set boundary = excluded.boundary,
    boundary_source = excluded.boundary_source;
```

Use `APP_DEFAULT_CITY` and `APP_DEFAULT_COUNTRY` to select which configured city the app searches. The database RPC checks `ST_Intersects` against this boundary and never returns exact coordinates.

## 5. Deploy the Edge Functions

Secrets stay in Supabase, not in the mobile app:

```bash
supabase secrets set OPENCAGE_API_KEY=YOUR_OPENCAGE_KEY
supabase secrets set OPENCAGE_COUNTRY_CODE=PK
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_KEY
supabase secrets set GEMINI_MODEL=gemini-2.5-flash
```

Deploy both functions. Authentication is required (`verify_jwt = true` in `supabase/config.toml`):

```bash
supabase functions deploy opencage-geocode --verify-jwt
supabase functions deploy gemini-assistant --verify-jwt
```

- `opencage-geocode` proxies manual place search so the OpenCage key is never shipped in the app.
- `gemini-assistant` receives only sanitized, non-identifying search facts and returns a non-medical explanation. Any error or unsafe answer falls back to deterministic facts. Core search works without Gemini.

### OpenCage account

Create an OpenCage account, obtain an API key, and set it as the `OPENCAGE_API_KEY` function secret above. Review OpenCage plan limits, attribution, and usage restrictions before release. Test the deployed function with an authenticated user from the app's Manual Location screen. The key is never placed in `.env` or the app bundle.

### Gemini account

Create a Google AI Studio API key and set it as the `GEMINI_API_KEY` function secret above. Gemini is optional: core donor search, request handling, and deterministic fallback explanations work without it. The function validates input, sanitizes facts, restricts output, and rejects medical claims, percentages, phone numbers, and exact coordinates.

## 6. Run the app

Terminal 1:

```bash
npm run start
```

Terminal 2:

```bash
npm run android
```

To install and launch manually:

```bash
npx react-native run-android
```

### Location permission testing

On a physical Android device, test:

- Granting foreground location permission and sharing GPS.
- Denying permission: the app explains the denial, offers Android settings, and still offers manual location.
- Choosing a manual place and confirming it is labelled **Manually selected location**, never live GPS.
- Stopping sharing and deleting the saved location.
- Searching with no location configured: the app explains what is missing.

Background GPS is disabled in v1. No exact background update interval is promised because Android Doze, battery optimisation, force-stop, and manufacturer restrictions can delay or stop background work.

On first launch:

1. Create an account or sign in.
2. Complete profile setup and choose a blood group.
3. Choose foreground GPS or a manually searched location.
4. Switch between donor and recipient mode from Home or Profile.
5. Recipients can search available donors by blood group (compatible or exact), city and radius, send a contact request, and only see a phone number after the donor accepts and consents to sharing it. Donors see incoming requests in the Requests tab and choose whether to share their phone when accepting.

## 7. Verify the project

```bash
npm run typecheck
npm test -- --runInBand
npm run lint
```

The test suite includes an explicit check that `app.json` and Android `strings.xml` both use exactly `Drop4Life`.

## 8. Troubleshooting

- **No emulator/device found:** start an emulator or connect a device, then run `adb devices`.
- **Android SDK 37 missing:** install Android SDK Platform 37 and Build Tools 37.0.0 through Android Studio SDK Manager.
- **Metro cache issues:** run `npm run start -- --reset-cache`.
- **Manual location search fails:** check that the OpenCage Edge Function is deployed and the `OPENCAGE_API_KEY` secret is set.
- **Search errors mentioning `search_nearby_donors` / `p_exact_only`:** migration `0007_search_filter_and_request_sync.sql` has not run on that Supabase project yet. Paste it into Supabase Dashboard → SQL Editor → Run, then search again.
- **Gemini explanations look generic:** that is the intentional deterministic fallback; check `GEMINI_API_KEY` and `ENABLE_GEMINI_ASSISTANT` only if AI explanations are desired.
- **App shows Local demo mode:** fill `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env`, then restart Metro with a cache reset.
- **"Username already taken" for every name / profile details do not persist:** the connected Supabase project has no app tables, so reads and writes fail. Run `supabase link --project-ref YOUR_PROJECT_REF` followed by `supabase db push --remote` to apply migrations `0001`–`0006`, then restart the app. The UI now shows the real database error instead of blaming the username. Google sign-in pre-fills the display name from the Google account; the name typed in profile setup is saved as the display name, and usernames are suggested from it.
- **Google Sign-In reports DEVELOPER_ERROR / 12500:** check that the installed app's SHA-1 fingerprint is added to the Android OAuth client, and that `GOOGLE_WEB_CLIENT_ID` matches the client ID configured in Supabase's Google provider. Rebuild after changing `.env`.

## Google Sign-In

Google Sign-In is implemented in `src/services/auth/authService.ts` with the native Google Sign-In SDK and Supabase `signInWithIdToken`. The button is shared by the Welcome, Sign in and Create account screens. See section 3 for the required Google Cloud SHA-1/Client ID and Supabase provider setup. No feature flag or demo-mode condition hides it.

## Notifications

Version 1 creates in-app notification records for contact-status changes. Push notifications are not configured. Settings labels push notifications as unavailable; no Firebase Cloud Messaging or APNs configuration is included.

## Security model

- RLS is enabled on all user-data tables.
- Direct profile reads are private because profiles contain phone numbers.
- Donor discovery uses a security-definer RPC that whitelists safe fields and excludes exact locations and phone numbers.
- Phone reveal is allowed only for an accepted contact request with explicit donor consent.
- Feedback is allowed only once, by the recipient of a completed request.
- Declining or being unavailable is not a rating.
- The mobile client never receives server-side API keys or a service-role key.
