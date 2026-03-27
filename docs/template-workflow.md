# Template Workflow

## What This Repo Is For

`auth-starter` is a reusable starter for:

- Next.js frontend auth pages and protected routes
- a Next.js BFF auth boundary under `frontend/`
- a Bun + Express auth backend under `backend/`
- PostgreSQL-backed auth persistence with Prisma

Keep these parts generic in the starter:

- sign-up, sign-in, refresh, logout, and current-user auth flow
- cookie/session behavior
- frontend/backend separation
- starter-safe docs and setup

Replace these in each real SaaS project:

- product name and branding
- marketing copy and dashboard placeholder content
- product-specific data models and app features
- deployment config and secrets for that specific app

## One-Time Setup for `auth-starter`

1. Push this repo to GitHub.
2. Open the repo on GitHub.
3. Go to `Settings` -> `General`.
4. Enable `Template repository`.
5. Keep this repo generic and reusable.

Important:

- GitHub template behavior is a repo setting, not a code change in this repository.
- You do not need to rename folders or change runtime code just to make this a template repo.

## Recommended Workflow for a New App

Use this flow when you want to start a new SaaS from `auth-starter`.

### 1. Create the new repo from GitHub

1. Open the `auth-starter` repo on GitHub.
2. Click `Use this template`.
3. Create a new repository with your real app name.
4. Clone the new repository locally.

```bash
git clone <new-repo-url>
cd <new-repo-name>
```

### 2. Install dependencies

```bash
cd frontend
bun install
cd ../backend
bun install
cd ..
```

### 3. Read the auth starter in the intended order

Before changing auth behavior in the new app, read:

1. `docs/frontend-auth-onboarding.md`
2. `docs/frontend-auth-simplified-flow.md`
3. `frontend/project-context.md`

This gives a new team the current mental model before product-specific edits start.

### 4. Copy environment files

Frontend:

```bash
cp frontend/.env.example frontend/.env.local
```

Backend:

```bash
cp backend/.env.example backend/.env
```

Optional production-like Docker file for backend:

```bash
cp backend/.env.production.example backend/.env.production
```

### 5. Generate fresh secrets and infrastructure

For every new app:

- create new `JWT_ACCESS_SECRET`
- create new `JWT_REFRESH_SECRET`
- use a fresh PostgreSQL database
- do not reuse secrets from another app
- do not reuse another app's production database

### 6. Rename starter identity and product copy

Update the product identity before building real features:

- root `README.md`
- `docs/project-context.md`
- `frontend/project-context.md`
- `backend/project-context.md`
- `frontend/package.json`
- `backend/package.json`
- frontend metadata and visible UI copy that says `Auth Starter`

Keep `frontend/` and `backend/` folder names unless you intentionally want a different repo structure.

### 7. Validate the new project immediately

Frontend:

```bash
cd frontend
bun run test:validation
bun run test:integration
bun run build
cd ..
```

Backend:

```bash
cd backend
bun test
cd ..
```

Manual auth smoke test:

- sign up
- sign in
- access `/dashboard`
- refresh the page with a valid session
- log out

### 8. Make the first product-baseline commit

After renaming the starter identity and verifying the project works:

```bash
git status
git add .
git commit -m "chore: initialize <your-app-name> from auth-starter"
```

This gives the new product a clean baseline commit before real app features begin.

## Local Clone Fallback

Use this only when you do not want to use GitHub template mode.

### 1. Copy the repo locally

You can clone or copy the repo directory.

```bash
git clone <auth-starter-repo-url> <new-app-name>
cd <new-app-name>
```

### 2. Remove or change the remote

Check the current remote:

```bash
git remote -v
```

Remove the old remote if needed:

```bash
git remote remove origin
```

### 3. Create a new GitHub repo

Create a brand-new empty repository on GitHub for the new app.

### 4. Add the new remote and push

```bash
git remote add origin <new-repo-url>
git push -u origin main
```

### 5. Continue with the same rename/setup flow

After that, use the same steps from the recommended workflow:

- install dependencies
- copy env files
- generate fresh secrets
- rename starter identity
- run tests/builds
- make the product-baseline commit

## What to Rename in Every New Project

Always review and rename these:

- package names in `frontend/package.json` and `backend/package.json`
- root `README.md`
- `docs/project-context.md`
- `frontend/project-context.md`
- `backend/project-context.md`
- frontend metadata and visible `Auth Starter` UI text
- `docs/frontend-auth-onboarding.md` if you want a product-specific onboarding guide instead of the starter one
- `docs/frontend-auth-simplified-flow.md` if your auth flow changes materially

Do not rename `frontend/` and `backend/` unless you intentionally want a different monorepo layout.

## First Validation Checklist

Run these after bootstrapping a new app from the starter.

Frontend:

```bash
cd frontend
bun run test:validation
bun run test:integration
bun run build
```

Backend:

```bash
cd ../backend
bun test
```

Manual checks:

- registration works
- sign-in works
- protected dashboard access works
- refresh/session persistence works
- logout works

## Rules of Thumb

- Keep reusable improvements in `auth-starter`.
- Keep product-specific features in the new app repo.
- If a change will help every future app, port it back into `auth-starter`.
- Use fresh secrets and a fresh database for every new app.
- Keep this repo neutral and auth-focused instead of turning it into one specific product.
