---
name: project-scaffold
description: Initializes new projects from architecture decisions — runs framework CLI, configures linting/formatting/testing, sets up git, creates .env.example, and populates project-context.md. Use when tasks involve scaffolding, initializing, bootstrapping, setting up a new project, or creating project structure.
---

# Project Scaffolding

## Workflow

Copy and track progress:

```
Scaffold Task:
- [ ] Step 1: Read architecture decisions and stack choices
- [ ] Step 2: Initialize project with framework CLI
- [ ] Step 3: Set up folder structure
- [ ] Step 4: Configure linting, formatting, and type checking
- [ ] Step 5: Configure testing framework
- [ ] Step 6: Set up git and environment management
- [ ] Step 7: Populate project-context.md
- [ ] Step 8: Validate (install, lint, type-check, test, build)
```

### Step 1: Read Architecture Decisions

Before scaffolding, confirm the stack:
- Check `project-context.md` — if already filled in, use those decisions
- Check for an ADR file — if one exists, extract stack choices from it
- If neither exists, ask the user what stack they've chosen before proceeding
- Never guess or assume the stack — always confirm first

### Step 2: Initialize Project

Run the appropriate framework CLI:

| Framework | Command |
|-----------|---------|
| Next.js | `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir` |
| Nuxt | `npx nuxi@latest init .` |
| SvelteKit | `npx sv create .` |
| Express | `npm init -y` + install express manually |
| NestJS | `npx @nestjs/cli new . --strict --package-manager npm` |
| Vite (React) | `npm create vite@latest . -- --template react-ts` |
| Django | `django-admin startproject config .` |
| FastAPI | `mkdir -p src && pip init` + install manually |

**Rules:**
- Always use TypeScript / strict mode when available
- Prefer the framework's official CLI — don't manually replicate what it generates
- If the user already ran the CLI, skip this step and inspect what exists
- Use `.` to scaffold in the current directory, not a subdirectory

### Step 3: Set Up Folder Structure

Create the directory layout from the architecture decisions. Common patterns:

**Fullstack (Next.js / Nuxt / SvelteKit):**
```
src/
├── app/            # Routes and pages
├── components/     # Shared UI components
│   └── ui/         # Design system primitives
├── lib/            # Utilities, clients, helpers
├── server/         # Server actions, API logic, services
├── types/          # Shared TypeScript types
└── styles/         # Global styles (if not using Tailwind only)
```

**Backend only (Express / NestJS / FastAPI):**
```
src/
├── modules/        # Feature modules (users, orders, etc.)
├── common/         # Shared middleware, guards, decorators
├── config/         # Configuration and env validation
├── database/       # Migrations, seeds, connection
└── types/          # Shared types/interfaces
```

**Rules:**
- Match the framework's conventions (don't fight the framework)
- Create only top-level directories — let features create subdirectories as needed
- Add a `.gitkeep` in empty directories so git tracks them
- If the framework CLI already created structure, extend it rather than replacing

### Step 4: Configure Linting and Formatting

**ESLint + Prettier (JavaScript/TypeScript):**
- Use the framework's built-in ESLint config as the base
- Add Prettier for formatting (or use the framework's formatter if it has one)
- Add `lint` and `format` scripts to `package.json`
- Configure to work together (eslint-config-prettier to avoid conflicts)

**Ruff (Python):**
- Add `ruff` for linting and formatting
- Configure in `pyproject.toml`

**EditorConfig:**
- Create `.editorconfig` for consistent whitespace across editors

**Rules:**
- Don't install conflicting lint tools (one linter, one formatter)
- Use the framework's recommended config — don't over-customize on day one
- Ensure lint and format commands are available as npm/pip scripts

### Step 5: Configure Testing

**Set up the testing framework from the stack decisions:**

| Stack | Unit/Integration | E2E |
|-------|-----------------|-----|
| Next.js / React | Vitest + React Testing Library | Playwright |
| Nuxt / Vue | Vitest + Vue Test Utils | Playwright |
| SvelteKit | Vitest + Svelte Testing Library | Playwright |
| NestJS | Jest (built-in) | Supertest |
| Express | Vitest or Jest + Supertest | — |
| Django | pytest-django | — |
| FastAPI | pytest + httpx | — |

**Minimum setup:**
1. Install the test runner and any required adapters
2. Create the test config file (vitest.config.ts, jest.config.ts, pytest.ini)
3. Write ONE passing smoke test that proves the setup works
4. Add `test` script to package.json / pyproject.toml

**Smoke test example (proves infrastructure works):**
```
test("project is set up correctly", () => {
  expect(true).toBe(true);
});
```

### Step 6: Git and Environment Management

**Git setup:**
1. `git init` (if not already initialized)
2. Create/update `.gitignore` using the framework's template + common additions:
   - `node_modules/`, `.env`, `.env.local`, `.env.*.local`
   - `.next/`, `.nuxt/`, `dist/`, `build/`, `coverage/`
   - OS files: `.DS_Store`, `Thumbs.db`
   - IDE files: `.idea/`, `.vscode/` (unless sharing settings)
3. Create initial commit: `git add . && git commit -m "Initial project scaffold"`

**Environment management:**
1. Create `.env.example` with all expected variables and placeholder values
2. Add descriptive comments for each variable
3. Create `.env` from the example for local development
4. Ensure `.env` is in `.gitignore`

**.env.example format:**
```bash
# App
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Auth (fill in after setting up auth provider)
# AUTH_SECRET=generate-with-openssl-rand-base64-32

# External Services (add as needed)
# STRIPE_SECRET_KEY=sk_test_...
# SENTRY_DSN=https://...
```

### Step 7: Populate project-context.md

After scaffolding, update `project-context.md` with the real values:
- Replace all placeholder comments with actual stack choices
- Fill in the project structure based on what was created
- Add key conventions established during setup
- Delete the `STATUS: TEMPLATE` comment at the top
- Delete the `How to Fill This File` section at the bottom
- Keep the file under 30 lines — it loads on every conversation

### Step 8: Validation Loop

Run after scaffolding is complete:
1. **Install**: `npm install` / `pip install -r requirements.txt` — clean install with no errors
2. **Lint**: `npm run lint` — passes with no errors
3. **Type-check**: `npx tsc --noEmit` or equivalent — passes
4. **Test**: `npm test` — smoke test passes
5. **Build**: `npm run build` — builds successfully
6. **Dev server**: `npm run dev` — starts without errors (verify manually)
7. If any step fails → fix → re-run from step 1

## Conditional Workflows

**User already initialized the project?**
1. Skip Steps 2-3 (project exists)
2. Inspect what's already configured for linting, testing, git
3. Fill gaps only — don't reconfigure what works
4. Still do Steps 7-8 (populate context, validate)

**Monorepo setup?**
- Use the appropriate monorepo tool (Turborepo, Nx, pnpm workspaces)
- Configure shared ESLint and TypeScript configs at root
- Set up per-package test commands
- Document the monorepo structure in `project-context.md`

**Adding to an existing codebase (not fresh)?**
- Don't use this skill — use backend-agent or frontend-agent instead
- This skill is specifically for Day 0 project initialization

## Anti-Patterns

- Running `create-next-app` AND manually setting up the same things it configures (double work)
- Installing 15 packages before writing any code (start minimal, add as needed)
- Complex ESLint configs with 10+ plugins on day one (start with framework defaults)
- Skipping the smoke test ("I'll add tests later" = never)
- Forgetting to populate `project-context.md` (every future conversation will lack context)
- Creating deeply nested folder structures before any features exist (premature organization)
- Using a monorepo when you have one service (added complexity for no benefit)
