# Movio

Movio is an open-source movie and TV discovery app built with Next.js. Browse titles, search the TMDB catalog, and launch the available video players. The app does not provide accounts, cloud-synced watchlists, or viewing history.

## Features

- Browse popular, trending, upcoming, and top-rated movies and TV shows.
- Search for titles and find movies or TV shows by country of origin and genre (for example, `Indonesia horror`).
- Responsive layout with light and dark themes.
- Installable as an app from your browser's install menu (web app manifest). It needs an internet connection; there is no offline mode.

## Technology

- Next.js App Router, React, and TypeScript
- Tailwind CSS and HeroUI
- TanStack Query
- TMDB API

## Run locally

1. Install [Bun](https://bun.sh/).
2. Install dependencies with `bun install`.
3. Start the development server with `bun dev` and open `http://localhost:3000`.
4. If no server token is configured, Movio asks for a TMDB API Read Access Token on first launch. You can instead configure one on the server so visitors do not need to enter a token.

## Run without asking visitors for a token

Set `TMDB_API_READ_ACCESS_TOKEN` in the deployment platform's server-side environment variables (or in a local `.env.local` file) to a TMDB API Read Access Token. Restart or redeploy the app after setting it. The server uses this token for requests when a visitor has not supplied their own, and the setup prompt is skipped.

Keep the variable private: do not prefix it with `NEXT_PUBLIC_` or commit its value. This makes the deployment's TMDB access shared by its visitors, so configure appropriate rate limits and follow TMDB's API terms. The existing per-client rate limiter can be backed by Upstash Redis for deployments with multiple server instances.

## Optional: use your own TMDB API Read Access Token

You can use a personal token instead of, or when there is no, server-configured token:

1. Go to [themoviedb.org](https://www.themoviedb.org/) and create a free account.
2. Open **Settings → API** and request API access if needed.
3. Copy the **API Read Access Token** (the long Bearer token, normally beginning with `eyJ`), not the short API Key.
4. Enter it in Movio's setup page. Movio validates it and stores it in an httpOnly cookie in that browser.

The browser token takes precedence for that visitor. It stays saved and is renewed when Movio is used, and can be changed or removed from the About page (or at `/setup`).

For deployment across multiple serverless instances, optional Upstash Redis credentials can be set:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Without them, API rate limiting uses process-local memory and is not shared across instances.

## Android apps

The Android build produces two installable variants:

- **Movio** is the landscape Android TV Capacitor client and loads the hosted app configured in `capacitor.config.ts`.
- **Movio Projector** bundles a native control dashboard in its APK and opens the hosted Movio movie experience inside the app. Movie discovery, TMDB requests, and streaming still require internet and the hosted Movio site.

The projector controls require a compatible Lumina Go API on the projector at port `8899`. Enter its private LAN IPv4 address in the app; the app does not scan the network. The API has no authentication, so use it only on a trusted local network. The app allows only a fixed set of projector commands and cannot power the device on while it is offline.

On Windows, install Node.js and the Android SDK, then run:

```powershell
npm ci
npm run android:assemble-debug
```

The debug APKs are written to `android/app/build/outputs/apk/movio/debug/` and `android/app/build/outputs/apk/projector/debug/`. Android TV remote navigation uses the web UI's visible focus states; a signed release APK requires your own Android signing configuration. If Capacitor plugins change, run `npm run android:sync` before building.

## Architecture

- The App Router serves the UI and uses a visitor's TMDB token from an httpOnly cookie, falling back to the optional server-side `TMDB_API_READ_ACCESS_TOKEN`.
- Browser data requests go through `/api/tmdb/[...path]`, which validates allowed routes and parameters before forwarding requests to TMDB with a timeout.
- Movie and TV player URLs are generated from the enabled provider registry in `src/config/players.ts`. The player page renders the selected provider in a sandboxed iframe, while source selection changes the provider without changing the content route.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow.

## License

Movio is distributed under the MIT License. See [LICENSE](LICENSE) for the original copyright notice and terms.
