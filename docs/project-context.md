# Project Context

## Purpose

`auth-starter` is a reusable starter for secure cookie-based authentication with a protected frontend shell and a separate backend auth service.

The goal of this repository is not to showcase a finished product. The goal is to provide a clean baseline for:

- sign-up and sign-in flows
- secure `httpOnly` cookie sessions
- refresh token rotation
- protected frontend routes
- a Next.js backend-for-frontend auth boundary
- a Bun + Express auth backend backed by PostgreSQL and Prisma

## Monorepo Layout

- `frontend/` - Next.js 16 frontend, auth pages, protected dashboard shell, and `/api/auth/*` BFF routes
- `backend/` - Bun + Express auth service, Prisma models, migrations, and Docker runtime setup
- `docs/` - shared documentation for the starter

This repository should contain one Git repository at the root only.

## Current Capability

Implemented now:

- register, sign in, refresh, logout, and current-user lookup
- secure cookie issuance in the backend
- frontend sign-in and sign-up pages
- protected `/dashboard` route
- cookie-aware redirect and refresh bootstrap behavior
- test structure for frontend and backend auth behavior

Partially implemented:

- dashboard shell and starter UI used to demonstrate protected navigation

Not included by default:

- application-specific business domains
- non-auth backend modules
- product-specific data models
- role systems beyond the current auth baseline

## Public Interfaces

Frontend routes:

- `/`
- `/signin`
- `/signup`
- `/dashboard`
- `/api/auth/bootstrap`
- `/api/auth/signin`
- `/api/auth/signup`
- `/api/auth/refresh`
- `/api/auth/logout`
- `/api/auth/me`

Backend routes:

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

## Tech Grounding

Frontend:

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- Zod + React Hook Form
- server-driven auth user state with a small client retry helper
- Vitest

Backend:

- Bun
- Express
- TypeScript
- Prisma
- PostgreSQL
- JWT access/refresh tokens in secure cookies
- Docker Compose

## Working Rules

- Keep starter identity neutral and auth-focused.
- Do not describe this repo as a finished application product.
- Keep the frontend and backend separated by the existing BFF/auth-service boundary.
- Keep the frontend auth library compact and clone-friendly:
  `frontend/lib/auth/server.ts`, `frontend/lib/auth/client.ts`, and `frontend/lib/auth/schema.ts` are the main auth modules to learn first.
- Preserve route names and auth behavior unless intentionally changing the starter contract.
- Keep local env files, caches, build output, and nested Git repos out of version control.
