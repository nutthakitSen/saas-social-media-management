# Frontend Auth Onboarding

This guide is for the first 15 to 20 minutes after cloning the repo.

The goal is simple: understand where auth really lives, which files matter,
and where to edit when you want to change behavior.

## Start Here

Read the auth flow in this order:

1. `frontend/lib/auth/server.ts`
2. `frontend/proxy.ts`
3. `frontend/app/(auth)/signin/page.tsx`
4. `frontend/app/(auth)/signup/page.tsx`
5. `frontend/app/(app)/dashboard/layout.tsx`
6. `frontend/app/api/auth/*`
7. `frontend/lib/auth/client.ts`
8. `frontend/lib/auth/schema.ts`

If you want the visual map after that, open `docs/frontend-auth-simplified-flow.md`.

## The Mental Model

The auth system is intentionally centered around three library files:

- `frontend/lib/auth/server.ts`
  Server-side auth decisions, cookie hints, safe redirects, user lookup, and upstream auth-service calls.
- `frontend/lib/auth/client.ts`
  Client-only recovery for expired sessions when the user is already inside the protected app.
- `frontend/lib/auth/schema.ts`
  Shared auth payload schemas and types.

Everything else is a framework entrypoint that calls into those files:

- `frontend/proxy.ts` is the fast cookie-hint gate for protected routes.
- `frontend/app/(auth)/*` decides whether to show auth pages or redirect away from them.
- `frontend/app/(app)/dashboard/layout.tsx` is the real protected server check before rendering the app shell.
- `frontend/app/api/auth/*` is the BFF boundary between the browser and the backend auth service.

## Read The Main Use Cases

### 1. User types `/signin`

- `signin/page.tsx` reads request cookies.
- It calls `resolveAuthEntryAction()` in `server.ts`.
- That resolver returns one of three outcomes:
  - `allow`
  - `target`
  - `bootstrap`
- `allow` means render the sign-in page.
- `target` means the user is already signed in, so redirect to `/dashboard` or `redirectTo`.
- `bootstrap` means the browser should go through `/api/auth/bootstrap` and try refresh first.

### 2. User types `/dashboard`

- `proxy.ts` checks only cookie hints.
- No auth cookies means redirect to `/signin`.
- Refresh-only cookies mean redirect to `/api/auth/bootstrap`.
- Access-cookie presence lets the request continue to the route tree.
- `dashboard/layout.tsx` then performs the real server check through `getCurrentUserFromCookieHeader()` in `server.ts`.
- If the auth service does not return a user, the layout redirects back to `/signin`.

### 3. User is already on the dashboard and a request gets `401 AUTH_EXPIRED`

- Client code calls `apiFetch()` in `client.ts`.
- `apiFetch()` attempts one shared refresh through `/api/auth/refresh`.
- If refresh succeeds, it retries the original safe request once.
- If refresh fails, it redirects the browser back to `/signin`.

## Where To Edit

- Change auth-page redirect behavior:
  `frontend/lib/auth/server.ts`
  The main entry is `resolveAuthEntryAction()`.
- Change protected-route behavior:
  `frontend/proxy.ts`
  `frontend/app/(app)/dashboard/layout.tsx`
  `frontend/lib/auth/server.ts`
- Change backend auth request or response handling:
  `frontend/lib/auth/server.ts`
  `frontend/lib/auth/schema.ts`
- Change sign-in or sign-up API route behavior:
  `frontend/app/api/auth/signin/route.ts`
  `frontend/app/api/auth/signup/route.ts`
- Change expired-session retry in the browser:
  `frontend/lib/auth/client.ts`
- Change auth form UX:
  `frontend/components/auth/signin-form.tsx`
  `frontend/components/auth/signup-form.tsx`

## Keep The Starter Simple

- Keep auth library code inside `server.ts`, `client.ts`, and `schema.ts` unless a new responsibility clearly does not fit there.
- Do not add a global auth user store unless multiple client-only surfaces truly need live shared auth state.
- Keep route handlers thin, but readable on their own.
- Prefer short comments that explain why a branch exists, especially for refresh-only bootstrap behavior and expired-session retry.
- If a change affects auth behavior, update the tests under `frontend/tests/`.

## Recommended Checks After Auth Changes

Run these from `frontend/`:

```bash
bun run lint .
bun run test
bun run build
```

## Related Docs

- `docs/frontend-auth-simplified-flow.md` for the detailed flow diagrams
- `frontend/README.md` for frontend setup and folder map
- `frontend/project-context.md` for current routes, conventions, and scope
