<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Required Context

At the start of every task, read `AGENTS.md` and `project-context.md` before planning, coding, or running commands.
Use `project-context.md` as the source of truth for product role, stack, routes, commands, and repo conventions.
If `project-context.md` is missing or stale, update it as part of the task when appropriate.

# Frontend Direction

Keep this frontend current, restrained, and visually consistent with the existing landing page, `/signin`, `/signup`, and dashboard pages.

## Stack

- Next.js `16.2.0` with App Router only. Do not introduce Pages Router patterns.
- TypeScript strict.
- Tailwind CSS v4.
- shadcn/ui via the latest CLI and current component patterns.
- Zod + React Hook Form + `@hookform/resolvers` for forms and validation.
- Vitest + React Testing Library for unit and component tests.
- Playwright for auth and other critical end-to-end flows once e2e is added.
- Bun as the package manager and script runner.

## Architecture Defaults

- Prefer a Next.js backend-for-frontend layer for auth and protected app flows.
- Default auth path: browser -> Next.js route handler or server action -> existing auth service.
- Keep `httpOnly` and secure cookie handling on the server whenever possible.
- Treat the existing auth service as the source of truth; keep the frontend separate from it.
- Prefer Server Components, Server Actions, and Route Handlers before adding extra client-state tooling.
- Add TanStack Query only if client-side fetching and mutation needs become too complex for server-first patterns.

## Current Structure

- Keep App Router route groups aligned with the current layout:
  - `app/(marketing)` for public marketing routes
  - `app/(auth)` for `/signin` and `/signup`
  - `app/(app)` for protected product routes such as `/dashboard`
  - `app/api/auth/*` for the BFF auth boundary
- Keep components grouped by domain:
  - `components/auth` for auth forms and auth entry surfaces
  - `components/app-shell` for sidebar, header, and nav shell pieces
  - `components/dashboard` for dashboard-only UI
  - `components/marketing` for landing-page sections
  - `components/ui` for shared shadcn primitives
- Keep library code grouped by responsibility:
  - `lib/auth/server.ts` for server-side auth decisions, cookie hints, user lookup, safe redirects, and upstream auth-service calls
  - `lib/auth/client.ts` for expired-session retry and browser-side sign-in redirects
  - `lib/auth/schema.ts` for auth payload schemas and shared types
  - `lib/config` for validated server configuration
  - `lib/utils.ts` for generic shared utilities
- Keep the auth library compact and clone-first. Do not split tiny auth helpers into new files unless a new responsibility clearly warrants it.

## Auth Config Rules

- All auth-critical configuration must flow through `lib/config/env.ts`.
- Required auth env keys:
  - `AUTH_SERVICE_URL`
  - `AUTH_ACCESS_COOKIE_HINT_NAMES`
  - `AUTH_REFRESH_COOKIE_HINT_NAMES`
- Do not add hardcoded auth service URLs, cookie names, or fallback auth defaults in app code.
- Fail fast when required auth env is missing or empty.
- Keep `.env.example` as placeholders only.
- Store real local values in `.env.local`.
- Store real production values in deployment environment settings, not in the repo.

## Default Packages

Add by default:

- `@hookform/resolvers`
- `zod`
- `react-hook-form`
- `@testing-library/react`
- `jsdom`
- `sonner`
- `lucide-react`

Add only when the use case justifies it:

- `@tanstack/react-query` for heavy client-side data workflows.
- `next-themes` if theme switching is a real product requirement.
- `msw` if mocked API testing becomes important for components or flows.

## Testing Rules

- Every feature, bug fix, refactor that changes behavior, validation, data flow, auth handling, route logic, or user-facing logic MUST include tests in the same task.
- Do not treat implementation as complete until the relevant tests are added or updated under `tests/` and the affected test commands pass.
- Never add new `*.test.ts` or `*.test.tsx` files outside `tests/`.
- If you create new behavior, you must create tests for that behavior. If you change existing behavior, you must update the existing tests or add new ones to cover the change.
- Missing tests for behavior changes should be treated as a defect, not as optional follow-up work.
- Do not rely on manual checking alone when behavior changed.

- Use `tests/validation/` for schema validation, env parsing, redirect guards, pure utilities, response parsing, and other deterministic logic.
- Use `tests/integration/server/` for route handlers, auth/session logic, proxy behavior, BFF flows, cookie handling, and other server-side integrations inside this frontend repo.
- Use `tests/integration/client/` for browser-dependent auth behavior and client-side integration logic that requires `jsdom`.
- Use `tests/helpers/` only for shared test utilities and setup code.
- Use `tests/fixtures/` only for reusable test data builders and fixtures.
- Do not hide business logic inside test helpers or fixtures.

- Prefer the smallest test level that proves the behavior correctly.
- Validation and pure logic changes should usually add or update validation tests first.
- Auth, proxy, cookie, BFF, and route-handler changes should usually add or update server integration tests.
- Browser-dependent auth client changes should usually add or update client integration tests.
- UI-only styling or layout changes do not require new tests unless behavior also changes.
- Do not add visual regression, snapshot-heavy UI tests, or Playwright coverage unless the task explicitly calls for them.

- For focused validation work, run `bun run test:validation`.
- For auth, proxy, route handler, session, or browser auth integration work, run `bun run test:integration`.
- Before finishing a substantial behavior change, prefer running `bun run test`.
- If tests fail, do not ignore or bypass them; fix the code or fix the tests before considering the task complete.

- Until e2e coverage is intentionally introduced, keep critical auth regression coverage in Vitest.
- Once e2e coverage is added, use Playwright only for critical end-to-end flows such as register, login, logout, session refresh, and protected-route redirects.
- Do not rely on Vitest alone for async behavior that truly depends on full server-side routing or end-to-end browser navigation.

- If a requested change cannot be tested reasonably, stop and explain the gap, the risk, and the proposed test approach before considering the task complete.

## Priorities

- Prefer stability and current official patterns over novelty.
- Optimize for low integration risk, especially around cookies, auth, and CORS.
- Reach for the simplest architecture that fits the product.

## Visual Direction

Treat the current landing page, `/signin`, `/signup`, and dashboard pages as the visual reference for all future frontend work unless the user explicitly asks for a different direction.

- Use a neutral shadcn-based palette driven by `background`, `card`, `muted`, `border`, `foreground`, and `primary`.
- Keep typography clean and sans throughout, including headings. Do not introduce decorative or editorial serif heading styles by default.
- Use large rounded panels, restrained layering, calm surface contrast, and subtle shadows.
- Keep layouts polished and intentional, but avoid loud or highly thematic art direction.
- Prefer shadcn primitives and token-driven styling over bespoke one-off visual systems.

## Visual Do Rules

- Keep new pages visually aligned with the current landing, `/signin`, `/signup`, and dashboard pages.
- Prefer token-based colors and surfaces over hard-coded branded color blocks.
- Use calm backgrounds, subtle grid or texture treatments, and low-drama depth effects.
- Keep buttons, inputs, cards, labels, and form controls close to current shadcn proportions and behavior.
- Preserve a polished neutral marketing and product feel without drifting into generic template styling.

## Visual Don't Rules

- Do not reintroduce experimental font pairings or serif display headings by default.
- Do not switch to saturated gradients or loud branded color fields as the default page treatment.
- Do not create isolated page aesthetics that drift away from the current neutral system.
- Do not heavily restyle shadcn primitives into a separate visual language unless the user explicitly asks for it.

## Recommended Skill Order

1. `solution-architect` for auth boundary, app structure, and BFF decisions.
2. `next-best-practices` to stay aligned with Next.js 16 App Router conventions.
3. `project-scaffold` when regenerating or extending project setup from official tooling.
4. `frontend-agent` for pages, forms, components, and loading or error states.
5. `tester-qa` for Vitest and Playwright coverage.
6. `frontend-design` only when UI polish beyond the base implementation is requested.
7. `security-hardening` before production rollout because auth is cookie-based.
