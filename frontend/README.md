# Auth Starter Frontend

Next.js 16 App Router frontend for the auth starter. The app uses a Next.js BFF layer for auth, secure cookie-based sessions, and protected dashboard routes.

For the product role, stack boundaries, and current maturity of this starter, see `project-context.md`.

## Local Setup

1. Copy `.env.example` to `.env.local`.
2. Fill in all required auth values.
3. Start the app with `bun dev`.

The app intentionally fails fast when auth env is missing or empty.

Required local env:

```bash
AUTH_SERVICE_URL=http://127.0.0.1:4000
AUTH_ACCESS_COOKIE_HINT_NAMES=access_token
AUTH_REFRESH_COOKIE_HINT_NAMES=refresh_token
```

In production, set the same keys in your deployment environment instead of committing real values.

## Scripts

```bash
bun run dev
bun run lint
bun run test
bun run test:validation
bun run test:integration
bun run build
```

## Folder Map

```text
app/
  (marketing)/        Public landing routes
  (auth)/             Sign-in and sign-up routes
  (app)/              Protected product routes
  api/auth/           Next.js BFF auth endpoints

components/
  auth/               Auth forms and auth entry surfaces
  app-shell/          Sidebar, nav, and shell components
  dashboard/          Dashboard-only UI sections
  marketing/          Landing-page sections
  ui/                 Shared shadcn/ui primitives

lib/
  auth/               Auth subsystem helpers
  config/             Validated server config
  utils.ts            Generic UI utility helpers

tests/
  validation/         Env, schema, redirect, and response-guard tests
  integration/server/ BFF route, proxy, and server auth flow tests
  integration/client/ Browser-dependent auth client tests
  helpers/            Shared test setup and HTTP helpers
  fixtures/           Shared auth payload builders
```

## Testing Strategy

- All tests live under `tests/`.
- `bun run test:validation` runs Node-based validation coverage for schemas, env parsing, and redirect guards.
- `bun run test:integration` runs frontend-contained integration coverage for the auth BFF boundary, proxy, session resolution, and client auth fetch behavior.
- Visual regression, snapshot-heavy UI testing, and Playwright are intentionally deferred in this phase.

## Auth Structure

- Start with `../docs/frontend-auth-onboarding.md` if you just cloned the repo and want the shortest path to understanding auth.
- Use `../docs/frontend-auth-simplified-flow.md` after that when you want the route-by-route diagrams.
- `lib/auth/server.ts` groups the server-side auth helpers used by the proxy, auth pages, protected layouts, and BFF routes.
- `lib/auth/client.ts` handles client-side retry on `401 AUTH_EXPIRED` and sign-in redirects.
- `lib/auth/schema.ts` holds shared auth payload schemas and types.
- `app/api/auth/*` contains the BFF auth routes that talk to the auth backend.
- The auth library is intentionally kept compact so a new cloner only has to learn three files before reading the framework entrypoints.

## Notes

- Real local values belong in `.env.local`.
- `.env.example` is only a safe template for required keys.
- Paths like `/signin`, `/signup`, and `/dashboard` remain unchanged even though the app now uses route groups internally.
