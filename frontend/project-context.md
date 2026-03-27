# Project Context

## Product Role

This repository is the frontend half of an authentication starter built around secure cookie-based sessions and protected routes.

The purpose of this repo is not to represent a full product. Its purpose is to provide a clean, reusable Next.js foundation for:

- sign-in and sign-up flows
- protected application routes
- a server-side auth boundary through Next.js route handlers
- cookie-aware session refresh and redirect behavior

This repo currently delivers the public landing surface, the sign-in and sign-up experience, the protected app shell, and the Next.js backend-for-frontend auth boundary.

Today, this repo should be treated as:

- the user-facing entry point for the starter
- the protected app shell used to prove auth-gated navigation
- the BFF layer that shields browser auth flows from direct backend coupling

It should be described as a starter for cookie-based authentication and protected routes, not as a complete product application.

## Current Capability

Implemented now:

- public landing page
- sign-in page
- sign-up page
- protected `/dashboard` route
- Next.js auth BFF routes under `/api/auth/*`
- session-aware redirects and refresh bootstrap behavior

Partially implemented:

- app shell, navigation, and dashboard presentation

Not implemented yet:

- role-aware product features beyond authentication
- real application data behind the protected dashboard shell
- domain-specific workflows unrelated to auth

## Tech Stack

- **Framework**: Next.js 16 App Router
- **UI runtime**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with shadcn-style component patterns
- **Forms and validation**: Zod + React Hook Form + `@hookform/resolvers`
- **Client auth state**: Server-provided user props plus navigation revalidation
- **Testing**: Vitest + Testing Library
- **Package/runtime tooling**: Bun

## Commands

- **Install dependencies**: `bun install`
- **Run in development**: `bun run dev`
- **Lint**: `bun run lint`
- **Run all tests**: `bun run test`
- **Run validation tests**: `bun run test:validation`
- **Run integration tests**: `bun run test:integration`
- **Build production app**: `bun run build`
- **Start production app**: `bun run start`

Setup notes:

- copy `.env.example` to `.env.local`
- keep real local values in `.env.local`
- keep deployment secrets in hosting environment settings, not in the repo

## Route Surface

Current user-facing routes:

- `/`
- `/signin`
- `/signup`
- `/dashboard`

Current auth BFF routes:

- `GET /api/auth/bootstrap`
- `POST /api/auth/signin`
- `POST /api/auth/signup`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Project Structure

- `app/(marketing)` - public marketing route group
- `app/(auth)` - sign-in and sign-up routes
- `app/(app)` - protected product routes such as `/dashboard`
- `app/api/auth/*` - auth BFF boundary
- `components/auth` - auth forms and auth entry surfaces
- `components/app-shell` - sidebar, header, and navigation shell
- `components/dashboard` - dashboard-specific UI
- `components/marketing` - landing page sections
- `components/ui` - shared UI primitives
- `lib/auth/server.ts` - server-side auth helpers for entry resolution, protected rendering, and BFF routes
- `lib/auth/client.ts` - client-side auth retry and redirect behavior
- `lib/auth/schema.ts` - auth schemas and shared types
- `lib/config` - validated server config
- `tests/` - validation, server integration, and client integration coverage

Read auth in this order when cloning the starter:

1. `lib/auth/server.ts`
2. `proxy.ts`
3. `app/(auth)/signin/page.tsx`
4. `app/(auth)/signup/page.tsx`
5. `app/(app)/dashboard/layout.tsx`
6. `app/api/auth/*`
7. `lib/auth/client.ts`
8. `lib/auth/schema.ts`

## Key Conventions

- Keep auth-sensitive logic on the server side when possible.
- Treat the backend auth service as the source of truth and keep browser auth flows behind the BFF boundary.
- Prefer Server Components, Route Handlers, and server-first patterns before adding heavier client-side data layers.
- Keep the auth library clone-first and compact. New auth helpers should usually stay inside `lib/auth/server.ts`, `lib/auth/client.ts`, or `lib/auth/schema.ts` unless a new responsibility clearly justifies another boundary.
- Keep tests under `tests/` only.
- Treat this repo as starter-ready: no local env files, caches, or build output should be committed.

## Constraints

- Required auth env keys are `AUTH_SERVICE_URL`, `AUTH_ACCESS_COOKIE_HINT_NAMES`, and `AUTH_REFRESH_COOKIE_HINT_NAMES`.
- The dashboard is currently a protected shell with mostly static/sample content; do not describe it as a complete product workflow.
- Paths like `/signin`, `/signup`, and `/dashboard` are stable public routes even though route groups organize them internally.
