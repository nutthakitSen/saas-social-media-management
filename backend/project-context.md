# Project Context

## Product Role

This repository is the backend half of an authentication starter built around secure cookie-based sessions and protected routes.

The purpose of this repo is not to represent a full product backend. Its purpose is to provide a clean, reusable Bun + Express auth service for:

- registration and login
- secure cookie issuance
- refresh token rotation
- logout and authenticated user lookup
- a backend session layer that a protected frontend can rely on

Today, this repo should be treated as:

- the source of truth for identity and session APIs
- a stable auth boundary for a frontend BFF layer
- a starter backend for cookie-based authentication flows

It should be described as an auth starter backend, not as a complete application backend.

## Current Capability

Implemented now:

- user registration
- login
- refresh token rotation
- logout
- authenticated profile lookup
- database-backed refresh token persistence
- health check endpoint

Not implemented yet:

- role-aware access control beyond the current auth flow
- domain-specific business models unrelated to authentication
- non-auth application APIs

## Tech Stack

- **Framework**: Express 4 running on Bun
- **Runtime**: Bun 1.3
- **Language**: TypeScript 5 with ESM modules
- **Database**: PostgreSQL
- **ORM/Query**: Prisma ORM with `@prisma/adapter-pg`
- **Auth**: Custom JWT access/refresh tokens stored in secure `httpOnly` cookies
- **Validation**: Zod for env parsing plus request/response schemas
- **Testing**: `bun:test` with centralized `tests/` suites plus `supertest` for HTTP integration coverage
- **Delivery**: Dockerfile + Docker Compose

## Commands

- **Install dependencies**: `bun install`
- **Generate Prisma client**: `bun run prisma:generate`
- **Run in development**: `bun run dev`
- **Run tests**: `bun test`
- **Run validation tests**: `bun run test:validation`
- **Run unit tests**: `bun run test:unit`
- **Run integration tests**: `bun run test:integration`
- **Create/apply a dev migration**: `bun run prisma:migrate`
- **Build the Docker image**: `bun run build`
- **Start Docker services**: `bun run docker:up`
- **Stop Docker services**: `bun run docker:down`

Important setup notes:

- `postinstall` automatically runs Prisma client generation after `bun install`
- copy `.env.example` to `.env` for local Bun-based development
- copy `.env.production.example` to `.env.production` before using Docker Compose

## API Surface

Current routes:

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

Successful auth responses return `{ user }` and set `access_token` and `refresh_token` cookies.

## Project Structure

- `src/server.ts` - service bootstrap and listen
- `src/app.ts` - Express app setup, middleware, `/health`, router mounting, error handler
- `src/routes/` - route definitions
- `src/controllers/` - request parsing, response shaping, and cookie handling
- `src/services/` - auth business logic and token rotation
- `src/lib/` - shared JWT, logging, and Prisma helpers
- `src/middleware/` - auth guard and global error handling
- `src/schemas/` - Zod schemas and DTO definitions
- `src/types/` - shared TypeScript types and Express augmentation
- `tests/validation/` - env and schema validation coverage
- `tests/unit/` - service-layer unit tests
- `tests/integration/server/` - HTTP-level Express integration tests
- `tests/helpers/` - shared backend test setup helpers
- `tests/fixtures/` - shared test fixtures
- `prisma/` - Prisma schema and migrations
- `generated/prisma/` - generated Prisma client output

## Key Conventions

- Keep controllers thin and put business logic in services.
- Validate incoming bodies with Zod at the controller boundary.
- Parse response DTOs with Zod before returning them.
- Reuse `src/lib/jwt.ts` for signing, verification, and cookie options.
- Reuse `src/lib/prisma.ts` for DB access.
- API error responses follow `{ error: string }`.
- Do not hand-edit `generated/prisma`.
- Keep secrets in local env files only; commit placeholders and examples only.
- Treat this repo as starter-ready: no local machine artifacts, caches, or secret-bearing env files should be committed.

## Constraints

- This repo is Bun-first; prefer `bun`, `bun test`, and `bunx prisma ...`.
- `bun.lock` should remain tracked for reproducible installs and Docker builds.
- Docker Compose is a convenience runtime, not the meaning of "build".
- The current health endpoint is `GET /health`.
