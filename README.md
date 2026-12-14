# Drop4Life

Blood donor discovery and blood request app for Android, built with React Native CLI + TypeScript and Supabase.

> **Important:** Drop4Life is a discovery and communication tool only. A hospital, blood bank, and qualified medical staff must confirm donor eligibility, blood group compatibility, and transfusion suitability. The app is not a medical or diagnostic service.

App name: **Drop4Life** (Android application ID `com.dropforlife`).

## What is implemented

- Email/password authentication with Supabase Auth, plus native Google Sign-In ("Continue with Google") exchanged for a Supabase session via `signInWithIdToken`. A clearly labelled local demo mode is used when credentials are blank.
- Profile setup, blood group selection, and Donor/Recipient mode switching from one account.
- Foreground GPS location with permission explanation, manual location search via a secure OpenCage Edge Function, stale-location labels, and a visible stop-sharing control.
- Donor search with working filters: required blood group (compatible groups, or exact group only), city, and exact radius (5–50 km, expandable from results). Applying filters searches immediately. PostGIS distance sorting, city-boundary enforcement when a boundary is configured (radius-only otherwise), daily donor exclusion, and safe donor cards with no exact coordinates or phone numbers.
- Blood requests, donor accept/decline, consent-controlled phone reveal, dialer action (`tel:` URL only), request history.
- Donation feedback restricted to a valid completed request, with duplicate prevention and abuse reporting.
- Optional Gemini explanations through a server-side Edge Function with deterministic fallback.
- English-only UI with reusable components, navigation, settings, privacy, help and safety screens.
- SQL migrations with RLS on all user-data tables and secure RPC functions.

## What is not included in v1

- Google Maps, in-app chat/video, payments, hospital verification, AI medical advice, or push notifications. See [SETUP.md](./SETUP.md) for the Google Cloud SHA-1 and Supabase Google provider configuration required by Google Sign-In.
- Background GPS: no paid library or foreground service is enabled. The app works with foreground GPS and manual location only.

## Quick start

See [SETUP.md](./SETUP.md) for complete instructions.

```bash
npm install
cp .env.example .env   # then fill public Supabase values
npm run typecheck
npm test
npm run lint
npx react-native start
npx react-native run-android
```

With blank `.env` values the app runs in **local demo mode**. No donor accounts, coordinates, ratings, or service responses are fabricated.
