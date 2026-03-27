# Frontend Auth Simplified Flow

This document shows how the current frontend auth flow works after the simplification pass.

If you just cloned the repo, start with `docs/frontend-auth-onboarding.md` first.

## File Map

| Responsibility | File |
|---|---|
| Protected-route edge gate | `frontend/proxy.ts` |
| Server auth entry resolution, cookie hints, redirects, and auth-service calls | `frontend/lib/auth/server.ts` |
| Client-side expired-session retry | `frontend/lib/auth/client.ts` |
| Sign-in page entry decision | `frontend/app/(auth)/signin/page.tsx` |
| Sign-up page entry decision | `frontend/app/(auth)/signup/page.tsx` |
| Bootstrap refresh redirect route | `frontend/app/api/auth/bootstrap/route.ts` |
| Sign-in BFF route | `frontend/app/api/auth/signin/route.ts` |
| Sign-up BFF route | `frontend/app/api/auth/signup/route.ts` |
| Refresh BFF route | `frontend/app/api/auth/refresh/route.ts` |
| Logout BFF route | `frontend/app/api/auth/logout/route.ts` |
| Current-user BFF route | `frontend/app/api/auth/me/route.ts` |
| Sign-in submit UI | `frontend/components/auth/signin-form.tsx` |
| Sign-up submit UI | `frontend/components/auth/signup-form.tsx` |
| Protected dashboard shell | `frontend/app/(app)/dashboard/layout.tsx` |
| Logout UI | `frontend/components/app-shell/nav-user.tsx` |

## 1. Protected Route Entry

```mermaid
flowchart TD
    A["Browser requests /dashboard"] --> B["proxy.ts"]
    B --> C{"Auth cookie hints?"}
    C -->|No cookies| D["Redirect to /signin?redirectTo=..."]
    C -->|Refresh only| E["Redirect to /api/auth/bootstrap?redirectTo=..."]
    C -->|Access present| F["Continue to App Router"]
    F --> G["dashboard/layout.tsx"]
    G --> H["serializeCookies(cookies().getAll())"]
    H --> I["getCurrentUserFromCookieHeader() in server.ts"]
    I --> J["executeAuthUpstream('/auth/me')"]
    J --> K{"User returned?"}
    K -->|Yes| L["Render dashboard shell"]
    K -->|No| M["redirect('/signin?redirectTo=/dashboard')"]
```

### Why this split exists

- `proxy.ts` is only a fast cookie-hint gate.
- `dashboard/layout.tsx` plus `server.ts` is the real protected server check.
- This keeps the edge decision cheap while the final gate stays authoritative.

## 2. Auth Entry Page Decision

This flow is shared by `/signin` and `/signup`.

```mermaid
flowchart TD
    A["Browser requests /signin or /signup"] --> B["signin/page.tsx or signup/page.tsx"]
    B --> C["serializeCookies(cookies().getAll())"]
    C --> D["resolveAuthEntryAction() in server.ts"]
    D --> E{"Has any auth cookies?"}
    E -->|No| F["allow"]
    E -->|Refresh only| G["bootstrap -> /api/auth/bootstrap?..."]
    E -->|Access present| H["Call /auth/me through server.ts"]
    H --> I{"Valid user?"}
    I -->|Yes| J["target -> redirect to /dashboard or redirectTo"]
    I -->|No and refresh present| G
    I -->|No and no refresh| F
```

### Important simplification

- Refresh-only entry no longer does a doomed `/auth/me` call first.
- The resolver now returns one explicit action shape:
  - `allow`
  - `target`
  - `bootstrap`

## 3. Bootstrap Refresh Route

```mermaid
flowchart TD
    A["GET /api/auth/bootstrap"] --> B["bootstrap/route.ts"]
    B --> C["resolveAuthEntryAction(cookieHeader, redirectTo) from server.ts"]
    C --> D{"Action type"}
    D -->|target| E["Redirect to target immediately"]
    D -->|allow| F["Redirect to /signin?redirectTo=..."]
    D -->|bootstrap| G["POST /auth/refresh via server.ts"]
    G --> H{"Refresh ok?"}
    H -->|Yes| I["Forward Set-Cookie headers"]
    I --> J["Redirect to target"]
    H -->|No| K["Clear stale auth cookie hints"]
    K --> L["Redirect to /signin?redirectTo=..."]
```

## 4. Sign-In and Sign-Up Submit Flow

```mermaid
flowchart TD
    A["User submits SigninForm or SignupForm"] --> B["Client form component"]
    B --> C["POST /api/auth/signin or /api/auth/signup"]
    C --> D["Route handler validates body"]
    D --> E["executeAuthUpstream()"]
    E --> F["Backend auth service via server.ts"]
    F --> G{"Upstream success?"}
    G -->|Yes| H["Forward Set-Cookie headers to browser"]
    H --> I["Return { user } JSON"]
    I --> J["router.push(...)"]
    J --> K["router.refresh()"]
    G -->|No| L["Return normalized error JSON"]
    L --> M["Form shows toast + inline error"]
```

### Related files

- `frontend/components/auth/signin-form.tsx`
- `frontend/components/auth/signup-form.tsx`
- `frontend/app/api/auth/signin/route.ts`
- `frontend/app/api/auth/signup/route.ts`
- `frontend/lib/auth/server.ts`

## 5. Client Fetch Retry for Expired Sessions

This is the only remaining client-side auth coordination layer.

```mermaid
flowchart TD
    A["Client component calls apiFetch()"] --> B["lib/auth/client.ts"]
    B --> C["fetch(target)"]
    C --> D{"401?"}
    D -->|No| E["Return response"]
    D -->|Yes| F["Read auth error payload"]
    F --> G{"AUTH_REQUIRED or AUTH_EXPIRED?"}
    G -->|AUTH_REQUIRED| H["Redirect browser to /signin?redirectTo=..."]
    G -->|AUTH_EXPIRED and safe retry| I["POST /api/auth/refresh"]
    I --> J{"Refresh ok?"}
    J -->|Yes| K["Retry original request once"]
    J -->|No| H
    G -->|Other response| E
```

### Related files

- `frontend/lib/auth/client.ts`
- client callers such as `frontend/components/app-shell/nav-user.tsx`

## 6. Logout Flow

```mermaid
flowchart TD
    A["User clicks Log out in NavUser"] --> B["nav-user.tsx"]
    B --> C["apiFetch('/api/auth/logout', { method: 'POST' })"]
    C --> D["logout/route.ts"]
    D --> E["POST /auth/logout via server.ts"]
    E --> F{"Upstream success?"}
    F -->|Yes| G["Forward Set-Cookie clears"]
    G --> H["Client pushes /signin"]
    H --> I["router.refresh()"]
    F -->|Auth required| J["apiFetch redirects to /signin"]
    F -->|Other failure| K["Toast error"]
```

## 7. Component Boundary Summary

```mermaid
flowchart LR
    A["Browser / Client"] --> B["Pages and client components"]
    B --> C["Next.js BFF routes"]
    C --> D["lib/auth/server.ts"]
    D --> E["Backend auth service"]

    B --> F["proxy.ts cookie hint gate"]
    B --> G["dashboard layout server gate"]
    G --> D
```

## Notes

- The server is now the source of truth for authenticated user data.
- The removed client user store means protected UI reads the user from server-rendered props, then relies on navigation and refresh after auth mutations.
- `apiFetch()` still exists because expired-session retry is genuinely a client concern when a user is already inside the protected app shell.
