# Cursor + Skills: The Complete Development Workflow

## How the System Works

```
Always ON:     .cursor/rules/best-practices.mdc     (how to work — loads every conversation)
               .cursor/rules/project-context.mdc    (what we build with — create after Phase 1)
On-Demand:     Skills auto-load when relevant keywords appear
               ├── solution-architect       → "design", "architecture", "tradeoff"
               ├── project-scaffold         → "scaffold", "initialize", "bootstrap", "set up project"
               ├── backend-agent            → "API", "endpoint", "database", "migration"
               ├── frontend-agent           → "component", "style", "responsive", "UI"
               ├── tester-qa                → "test", "bug", "QA", "coverage"
               ├── devops-deploy            → "Docker", "container", "deploy", "CI/CD"
               ├── security-hardening       → "security", "OWASP", "auth hardening", "CSP"
               ├── monitoring-observability  → "logging", "health check", "Sentry", "metrics"
               └── release-management       → "release", "version", "changelog", "rollback"
```

You don't manually activate skills. The agent reads each skill's description and loads it when relevant. Your job is to **prompt strategically** so the right skill fires at the right time.

---

## The Master Workflow: Building a Feature End-to-End

### Phase 0: Project Bootstrap

> Before any code exists. This is your Day 0.

**Starting completely fresh (no code yet)?** Use the bootstrap prompt below to design your stack, then scaffold the project.

**Already initialized a project** (e.g., ran `create-next-app` or `nest new`)? Skip Phase 0. Fill in `project-context.mdc` with your current stack and jump to whichever phase matches your next task.

**Bootstrap prompt:**

```
I'm starting a new project from scratch. I want to build [describe what you're building].
Interview me about: target users, scale expectations, team size,
deployment preferences, and technical constraints.
Then propose 2-3 stack options with tradeoffs.
After we decide, scaffold the project, set up linting/formatting/testing,
initialize git, and update project-context.mdc with our decisions.
```

**What happens:**
1. Solution-architect skill activates — walks you through requirements
2. You choose a stack together
3. Project gets scaffolded with the chosen framework's CLI
4. Core tooling is configured (linter, formatter, type checker, test runner)
5. `project-context.mdc` is populated with real values — every future conversation knows your stack

**After Phase 0:** You have a running project with `git init`, `.env.example`, a passing smoke test, and a filled-in `project-context.mdc`. You're ready for Phase 1.

---

### Phase 1: Architecture First

> Triggers: **solution-architect** skill

Start every significant feature with design. Never jump to code.

**Example prompt:**

```
I want to build a real-time collaborative document editor.
Interview me about the requirements, then propose 2-3 architecture
options with tradeoffs. Consider WebSockets vs SSE, conflict
resolution strategy, and data persistence.
```

**What happens:**
- Agent walks you through requirements capture
- Presents options with pros/cons template
- Produces an Architecture Decision Record (ADR)
- Defines component boundaries and data flow

**Pro tip:** Start a **fresh conversation** for architecture. Don't mix it with implementation. The output becomes your reference spec.

---

### Phase 2: Backend Foundation

> Triggers: **backend-agent** skill

Build the API layer next. Data and contracts come before UI.

**Example prompt:**

```
Based on the architecture we designed, implement the document API.
Start with the data model and migrations, then build the CRUD
endpoints. Follow the existing patterns in the codebase.
Write tests for each endpoint and run them.
```

**What happens:**
1. Inspects existing patterns first (won't introduce new conventions)
2. Designs data model with timestamps, indexes, proper constraints
3. Implements with full request flow: validation → logic → response
4. Writes tests (happy path + error paths + edge cases)
5. Runs validation loop: lint → type-check → test → verify

**Pro tips:**
- Say **"follow existing patterns"** — forces the agent to read your codebase before writing
- Say **"write tests and run them"** — verification is the #1 leverage point
- Be specific about error cases: *"handle duplicate emails with 409 Conflict"*

---

### Phase 3: Frontend Implementation

> Triggers: **frontend-agent** skill

Build the UI after the API is stable.

**Example prompt:**

```
Build the document editor page. Check existing components and
styling patterns first. It needs: loading skeleton, empty state,
error state, and the main editor view. Make it responsive.
Add keyboard shortcuts for save (Cmd+S) and undo (Cmd+Z).
Run lint and type-check when done.
```

**What happens:**
1. Inspects your design system, component library, CSS approach
2. Builds with proper state management (loading/error/success)
3. Ensures accessibility (keyboard nav, focus indicators, ARIA)
4. Optimizes performance (lazy loading, memoization where needed)
5. Validates: lint → type-check → test → visual review

**Pro tips:**
- **Paste a screenshot or mockup** if you have one — say *"implement this design, take a screenshot and compare"*
- Say **"check existing components before creating new ones"** — prevents duplicates
- Break complex UI into sub-tasks: *"First build the toolbar, then the editor panel, then the sidebar"*

---

### Phase 4: Testing Pass

> Triggers: **tester-qa** skill

After implementation, do a dedicated testing pass.

**Example prompt:**

```
Review the document editor feature we just built. Create a test
plan covering P0 and P1 scenarios. Write automated tests for the
critical paths. Check for edge cases we might have missed.
```

**What happens:**
1. Identifies risk areas and scope
2. Creates test cases with priority matrix (P0/P1/P2)
3. Writes tests following Arrange-Act-Assert
4. Runs them and reports defects with reproduction steps
5. Suggests regression tests for future safety

**Pro tip:** Run testing in a **separate conversation** from implementation. Fresh context means the agent reviews with unbiased eyes.

---

### Phase 5: Security Hardening

> Triggers: **security-hardening** skill

Before any deployment, harden the application.

**Example prompt:**

```
Review the document editor feature for security. Check for XSS
vulnerabilities in the editor input, CSRF on the API endpoints,
and proper authentication on all routes. Audit our dependencies
for known vulnerabilities. Set up security headers.
```

**What happens:**
1. Maps attack surface (inputs, endpoints, auth flows)
2. Audits dependencies for known CVEs
3. Adds security headers (CSP, HSTS, X-Content-Type-Options)
4. Validates input sanitization and output encoding
5. Hardens auth and session handling
6. Runs verification: dependency scan + header check + test

**Pro tips:**
- Say **"check OWASP top 10"** to trigger a comprehensive review
- Say **"audit dependencies and fail on high severity"** for CI integration
- Run security in a **separate conversation** — fresh eyes catch more

---

### Phase 6: DevOps & Containerization

> Triggers: **devops-deploy** skill

Containerize and prepare for deployment.

**Example prompt:**

```
Containerize the application with Docker. Create a multi-stage
Dockerfile and docker-compose.yml with the app, PostgreSQL, and
Redis. Include health checks, proper environment variable handling,
and a .env.example file. Make sure docker compose up works cleanly.
```

**What happens:**
1. Creates optimized multi-stage Dockerfile
2. Sets up docker-compose.yml with all services
3. Adds docker-compose.override.yml for local dev (hot-reload, debug ports)
4. Creates .env.example with all required variables documented
5. Adds .dockerignore to keep images lean
6. Runs validation: build → start → health check → test → teardown

**Pro tips:**
- Say **"include health checks for all services"** — critical for orchestration
- Say **"create both dev and production compose files"** for environment separation
- Say **"test that docker compose up works end-to-end"** — the verification loop

---

### Phase 7: Monitoring & Observability

> Triggers: **monitoring-observability** skill

Add visibility into the running application.

**Example prompt:**

```
Add monitoring to the application. Set up structured JSON logging
with request IDs, add health check endpoints (/healthz and /readyz),
configure error tracking with Sentry, and add basic request metrics.
```

**What happens:**
1. Implements structured logging middleware
2. Adds liveness and readiness health endpoints
3. Configures error tracking with context (user, request, version)
4. Sets up key metrics (request rate, error rate, duration)
5. Validates by triggering test errors and checking they appear

**Pro tips:**
- Say **"never log passwords or PII"** to enforce redaction
- Say **"integrate health checks with Docker"** to connect monitoring with containers
- Say **"set up alerts for error rate spikes"** for proactive monitoring

---

### Phase 8: Release

> Triggers: **release-management** skill

Ship it with proper versioning and rollback safety.

**Example prompt:**

```
Prepare a release for the document editor feature. Update the
version to 1.1.0, write the changelog entry, verify all CI checks
pass, and tag the release. Document the rollback procedure.
```

**What happens:**
1. Bumps version following semver
2. Writes changelog entry (Added/Changed/Fixed)
3. Verifies release candidate (CI, tests, staging)
4. Creates git tag and triggers deployment
5. Documents rollback procedure

**Pro tips:**
- Say **"check database migration safety"** before releasing migrations
- Say **"use feature flags for gradual rollout"** for high-risk features
- Say **"document rollback steps"** so you're never stuck in a bad deploy

---

## Power Patterns

### 1. Explore First

Always start complex tasks with exploration:

```
Read the /src/auth directory and explain how authentication works
in this project. Don't change anything yet.
```

Then in the same conversation:

```
Now add OAuth2 support following the patterns you found.
```

### 2. Writer / Reviewer (Two Conversations)

| Conversation A (Writer) | Conversation B (Reviewer) |
|--------------------------|---------------------------|
| "Implement the payment processing service with Stripe" | "Review the payment code in /src/services/payment.ts. Check for security issues, race conditions, missing error handling." |
| "Here's the review feedback: [paste]. Fix these issues." | |

Fresh context = better review. Never self-review in the same conversation.

### 3. Subagent Investigation

When exploring a large codebase, delegate to keep context clean:

```
Use subagents to investigate how our notification system works,
what events trigger notifications, and where the email templates live.
```

### 4. Spec-Driven Development

For large features, split into two conversations:

**Conversation 1 — Spec:**

```
I want to build [feature]. Interview me about requirements, edge
cases, and tradeoffs. Then write a complete spec to SPEC.md.
```

**Conversation 2 — Implementation:**

```
Read SPEC.md and implement the feature described. Follow existing patterns.
```

Clean context + written spec = best results.

### 5. Verification-Driven Debugging

Never say just "fix the bug." Always include what "fixed" looks like:

```
Users report the dashboard takes 8 seconds to load. Profile the
/api/dashboard endpoint, identify slow queries, fix them, and
verify response time drops below 500ms.
```

---

## Prompt Templates

### New Project (Fresh Start)

```
I'm starting a new project from scratch. I want to build [description].
Interview me about: target users, scale expectations, team size,
deployment preferences, and technical constraints.
Then propose 2-3 stack options with tradeoffs.
After we decide, scaffold the project, set up linting/formatting/testing,
initialize git, and update project-context.mdc with our decisions.
```

### Existing Project (Onboarding)

```
I already set up this project. Read the codebase and fill in
project-context.mdc with the actual tech stack, project structure,
and patterns you find. Don't change any code — just document what exists.
```

### New Feature (Full Stack)

```
Build [feature]. Start by reading the existing code in [directory]
to understand the patterns. Design the data model, implement the
API endpoints with validation and error handling, build the frontend
components, write tests, and run everything to verify.
```

### Bug Fix

```
Bug: [symptom]. Likely in [area]. Write a failing test that
reproduces it, then fix the root cause and verify the test passes.
Run the full test suite to check for regressions.
```

### Refactor

```
Refactor [component/module]. Read it first, identify problems,
propose a plan, then implement. Run tests after each change to
ensure nothing breaks.
```

### Performance

```
The [feature] is slow. Profile it, identify bottlenecks, fix
the top 3, and measure the improvement.
```

### Code Review

```
Review [file or directory]. Check for bugs, security issues,
and deviations from project patterns. Format feedback as:
- Critical: must fix
- Suggestion: consider improving
- Nice to have: optional
```

### Containerize

```
Containerize [service] with Docker and Docker Compose. Include
health checks, environment variable management, and both dev and
production configurations. Verify with docker compose up.
```

### Security Audit

```
Audit [area] for security vulnerabilities. Check OWASP top 10,
dependency vulnerabilities, security headers, and auth hardening.
Fix critical issues and document remaining risks.
```

### Add Monitoring

```
Add monitoring to [service]. Set up structured logging, health
check endpoints, error tracking, and key metrics. Verify by
triggering a test error and confirming it appears in tracking.
```

### Prepare Release

```
Prepare release v[X.Y.Z]. Update version, write changelog,
verify CI passes, check migration safety, tag the release, and
document rollback steps.
```

---

## Context Management Cheat Sheet

| Situation | Action |
|-----------|--------|
| Starting a new feature | Fresh conversation |
| Switching topics mid-conversation | Clear context first |
| Corrected the agent twice on the same issue | Clear and re-prompt with better instructions |
| Large codebase exploration | Use subagents |
| Code review after implementation | New conversation (fresh eyes) |
| Security review after implementation | New conversation (fresh eyes) |
| Small fix (typo, rename, one-liner) | Just do it directly, no planning needed |

---

## The Golden Rule

> **Always give the agent a way to verify its own work.**

Every prompt should end with one of:

- *"Run the tests and fix any failures"*
- *"Take a screenshot and compare with the design"*
- *"Hit the endpoint and verify the response shape"*
- *"Run lint and type-check, fix any errors"*
- *"Build the Docker image and verify it starts healthy"*
- *"Trigger a test error and confirm it appears in Sentry"*
- *"Run the dependency audit and fix critical vulnerabilities"*

Without verification, you are the only feedback loop.
With verification, the agent self-corrects until it's right.

---

## AI Walkthrough Guide: How to Lead the AI Through Your Files

When starting a new project or onboarding the AI, tell it to read files in this order. Each phase builds on the previous one.

### Step 1: Read the Foundation (Every Conversation)

This happens automatically — `best-practices.mdc` loads on every conversation because `alwaysApply: true`. No action needed.

### Step 1.5: Create Project Context After Architecture

After your architecture conversation (Phase 1), **create a project context rule** so the AI always knows your stack. This prevents you from repeating "I'm using Next.js and Supabase" in every conversation.

**Create `.cursor/rules/project-context.mdc`** with `alwaysApply: true`:

```markdown
---
description: Project tech stack and architecture decisions
alwaysApply: true
---

# Project Context

## What We're Building
[One sentence: "A SaaS dashboard for managing inventory"]

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Styling**: Tailwind CSS v4
- **State**: Zustand for client state, React Query for server state
- **Testing**: Vitest + Playwright
- **Deployment**: Vercel (production), Docker (local dev)

## Project Structure
- `src/app/` — Next.js routes
- `src/components/` — Shared UI components
- `src/lib/` — Utilities and Supabase client
- `src/server/` — Server actions and API logic

## Key Conventions
- Use server components by default; client components only when needed
- All database access through Supabase client in `src/lib/supabase.ts`
- Use `zod` for all validation
```

**Rules for this file:**
- Keep it under 30 lines — it loads on every conversation
- Only include facts true for **every** conversation (stack, structure, conventions)
- Don't put feature specs, ADR rationale, or things that change frequently
- Update it only when the stack changes (which is rare)

**When to create it:**

| Step | What happens |
|------|-------------|
| Conversation 1 | Talk to solution-architect, explore options, decide the stack |
| After Conversation 1 | Create `project-context.mdc` with your stack decisions |
| Conversation 2+ | Every future conversation automatically knows your stack |

**What the AI context looks like after this:**

| File | Who reads it | Lines | Content |
|------|-------------|-------|---------|
| `best-practices.mdc` | AI (auto) | ~57 | **How** to work (process, quality, security) |
| `project-context.mdc` | AI (auto) | ~25 | **What** you're building and **with what** |
| Skills (on-demand) | AI (auto) | ~180 | **Deep knowledge** for the current phase |

Total always-on context: ~80 lines. Cheap, but now the AI never guesses your stack wrong.

### Step 2: Tell the AI What Phase You're In

Use keywords that trigger the right skill. The AI reads the skill description and decides whether to load it:

| You say... | Skill that fires | What the AI does |
|------------|-----------------|------------------|
| "Design the architecture for..." | solution-architect | Requirements → options → ADR |
| "Scaffold the project..." | project-scaffold | Initialize → tooling → git → validate |
| "Implement the API for..." | backend-agent | Data model → endpoints → tests |
| "Build the UI component for..." | frontend-agent | Inspect patterns → build → accessibility → validate |
| "Write tests for..." | tester-qa | Test plan → implement → execute → report |
| "Containerize with Docker..." | devops-deploy | Dockerfile → compose → env → validate |
| "Harden security for..." | security-hardening | Attack surface → headers → input validation → secrets |
| "Add monitoring and logging..." | monitoring-observability | Logging → health checks → error tracking → metrics |
| "Prepare release v1.0.0..." | release-management | Version → changelog → verify → tag → rollback plan |

### Step 3: The Recommended Build Order

For a new production project, follow this exact sequence. Each step is a **separate conversation** for clean context:

```
Conversation 0:  "I'm starting a new project. I want to build [description]..."
  (Phase 0)      → Produces: Stack decisions, scaffolded project, project-context.mdc filled in
                 → project-context.mdc is now populated — every future conversation knows your stack

Conversation 1:  "Design the architecture for [first feature]"
                 → Produces: ADR, component diagram, data flow

Conversation 2:  "Read the ADR. Implement the backend API"
                 → Produces: Data model, endpoints, backend tests

Conversation 3:  "Read the API. Build the frontend"
                 → Produces: Components, pages, frontend tests

Conversation 4:  "Review and test the feature end-to-end"
                 → Produces: Test plan, automated tests, bug reports

Conversation 5:  "Audit security for the feature"
                 → Produces: Security fixes, hardened headers, audit report

Conversation 6:  "Containerize with Docker and Docker Compose"
                 → Produces: Dockerfile, docker-compose, .env.example

Conversation 7:  "Add monitoring, logging, and health checks"
                 → Produces: Structured logging, health endpoints, error tracking

Conversation 8:  "Prepare release v1.0.0"
                 → Produces: Version bump, changelog, tag, rollback docs
```

### Step 4: For Ongoing Development

After the initial build, you won't always need all 8 phases. Match the scope to the task:

| Task size | Phases needed |
|-----------|--------------|
| Bug fix | Backend or Frontend → Test |
| Small feature | Backend → Frontend → Test |
| Medium feature | Architecture → Backend → Frontend → Test → Security |
| Major feature | All 8 phases |
| Infrastructure change | DevOps → Monitoring → Release |
| Security incident | Security → Test → Release (hotfix) |

### Step 5: The Onboarding Prompt

When you open a new project for the first time, use this prompt to orient the AI:

```
Read WORKFLOW.md to understand the development process for this project.
Then explore the codebase structure and summarize:
1. What tech stack is being used
2. What patterns exist for backend, frontend, and testing
3. What's already containerized or configured for deployment
4. Any security measures already in place
```

---

## File Reference

| File | Purpose | Loads When |
|------|---------|------------|
| `.cursor/rules/best-practices.mdc` | Core dev workflow and principles | Every conversation |
| `.cursor/rules/project-context.mdc` | Tech stack, structure, conventions | Every conversation (create after Phase 0) |
| `skills/solution-architect/SKILL.md` | Architecture and design guide | Design/planning tasks |
| `skills/project-scaffold/SKILL.md` | Project initialization and setup guide | Scaffolding tasks |
| `skills/backend-agent/SKILL.md` | Backend/API implementation guide | Server/API tasks |
| `skills/frontend-agent/SKILL.md` | Frontend implementation guide | UI/component tasks |
| `skills/tester-qa/SKILL.md` | Testing and QA guide | Testing tasks |
| `skills/security-hardening/SKILL.md` | Security hardening guide | Security tasks |
| `skills/devops-deploy/SKILL.md` | Docker, CI/CD, deployment guide | DevOps tasks |
| `skills/monitoring-observability/SKILL.md` | Logging, metrics, alerting guide | Monitoring tasks |
| `skills/release-management/SKILL.md` | Versioning, changelog, rollback guide | Release tasks |
