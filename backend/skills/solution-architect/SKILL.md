---
name: solution-architect
description: Provides system design, architecture decisions, component decomposition, scalability analysis, and migration strategies. Use when tasks require solution planning, evaluating tradeoffs, choosing technologies, designing integrations, planning rollouts, or making architectural decisions.
---

# Solution Architecture

## Workflow

Copy and track progress:

```
Architecture Task:
- [ ] Step 1: Capture goals, constraints, and requirements
- [ ] Step 2: Inventory existing system and dependencies (skip if fresh project)
- [ ] Step 3: Propose 2-3 options with tradeoff analysis
- [ ] Step 4: Recommend design with component boundaries
- [ ] Step 5: Define data flow and integration points
- [ ] Step 6: Assess risks and plan rollout
- [ ] Step 7: Document decision (ADR)
- [ ] Step 8: Scaffold the project and populate project-context.md
```

### Step 1: Capture Requirements

Gather before designing:
- **Functional**: What must the system do? Core use cases.
- **Non-functional**: Performance targets (latency, throughput), availability (uptime SLA), data volume estimates
- **Constraints**: Budget, timeline, team skills, existing tech stack, compliance requirements
- **Scale**: Current users/load, projected growth (6mo, 1yr, 3yr)

### Step 2: Inventory Existing System

**If this is a fresh project (no codebase yet):** Skip this step — there's nothing to inventory. Move to Step 3 and focus stack selection on the requirements from Step 1.

**If a codebase exists**, map what's already in place:
- Current architecture (monolith, microservices, serverless, hybrid)
- Data stores and their roles (primary DB, cache, search, queue)
- External service dependencies and their SLAs
- Deployment infrastructure (cloud provider, containerization, CI/CD)
- Known pain points and technical debt

### Step 3: Propose Options

Present 2-3 viable options. For each:

```
## Option [N]: [Name]

**Approach**: [1-2 sentence summary]

**Pros**:
- [Specific advantage with justification]

**Cons**:
- [Specific disadvantage with impact]

**Effort**: [Low/Medium/High] - [brief estimate]
**Risk**: [Low/Medium/High] - [primary risk factor]
**Fits when**: [Scenario where this option is best]
```

Guidelines for options:
- Always include a "minimum viable" option
- Include options that vary on build-vs-buy spectrum
- Quantify tradeoffs where possible (latency numbers, cost estimates)
- Don't present options you wouldn't actually recommend in any scenario

### Step 4: Recommended Design

For the chosen approach, define:

**Component boundaries:**
- Each component has a single clear responsibility
- Components communicate through defined interfaces (API, events, shared DB)
- Identify which components are stateful vs stateless
- Mark components that are on the critical path

**Technology selections:**
- Choose boring technology for critical paths (proven, well-documented, team knows it)
- New technology only when it provides a decisive advantage the team agrees on
- Justify each technology choice with specific reasoning

### Step 5: Data Flow

Define how data moves through the system:

**For synchronous flows:**
```
User action → API Gateway → Service A → Database → Response
```

**For asynchronous flows:**
```
Event produced → Message queue → Consumer service → Database
                                       ↓
                                 Retry / Dead letter
```

**For each integration point, specify:**
- Protocol (REST, gRPC, GraphQL, WebSocket, message queue)
- Data format and schema
- Authentication method
- Error handling and retry strategy
- Timeout values

### Step 6: Risks and Rollout

**Risk assessment for each significant risk:**

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| [Specific risk] | Low/Med/High | Low/Med/High | [Concrete action] |

**Rollout strategy:**
- **Phase 1**: [Minimum viable scope] - validate core assumptions
- **Phase 2**: [Extended scope] - add remaining features
- **Phase 3**: [Scale/optimize] - performance tuning, monitoring

**Rollback plan**: How to revert if critical issues arise at each phase.

### Step 7: Document Decision (ADR)

Use Architecture Decision Record format:

```markdown
# ADR-[number]: [Title]

## Status
[Proposed | Accepted | Deprecated | Superseded]

## Context
[What is the issue we're facing? Why does this decision need to be made?]

## Decision
[What is the chosen approach?]

## Consequences
[What are the positive and negative outcomes of this decision?]
```

### Step 8: Scaffold the Project

After architecture decisions are finalized, initialize the project:

1. **Initialize** with the chosen framework's CLI (`npx create-next-app`, `nest new`, `npm init`, `django-admin startproject`, etc.)
2. **Set up folder structure** matching the architecture from Step 4
3. **Install core tooling**: linter (ESLint/Ruff), formatter (Prettier/Black), type checker
4. **Configure testing framework** with a single passing smoke test
5. **Initialize git**: `git init`, create `.gitignore`, initial commit
6. **Create `.env.example`** with placeholder variables for all expected services
7. **Populate `project-context.md`** — replace all placeholder comments with the actual stack decisions from this conversation

**If the user already initialized the project** (e.g., ran `create-next-app` before this conversation): skip steps 1-5, inspect what exists, and fill in `project-context.md` based on the existing setup.

## Stack Selection Framework

Use these when choosing a tech stack for a fresh project. Pair with the Decision Frameworks below for complete coverage.

**Rendering Strategy:**
- **SPA** (React, Vue): When the app is behind auth, SEO doesn't matter, rich interactivity needed
- **SSR** (Next.js, Nuxt, SvelteKit): When SEO matters, fast first load needed, mix of static and dynamic
- **SSG** (Astro, Hugo): When content is mostly static, updates are infrequent
- **Hybrid** (Next.js App Router, SvelteKit): When different pages have different needs — default choice for most web apps

**Hosting Model:**
- **Serverless/PaaS** (Vercel, Railway, Fly.io): When starting fast, low ops overhead, pay-per-use budget
- **Containers** (AWS ECS, GCP Cloud Run, VPS + Docker): When you need full control, predictable pricing, complex services
- **Edge** (Cloudflare Workers, Deno Deploy): When global latency matters, logic is lightweight

**Auth Approach:**
- **Managed** (Clerk, Supabase Auth, Auth0): When speed matters more than control, standard flows suffice
- **Framework-integrated** (NextAuth/Auth.js, Passport): When you need customization but want a proven base
- **Custom** (JWT + bcrypt/argon2): Only when you have unique requirements no managed solution covers

**Fullstack vs Separate Frontend/Backend:**
- **Fullstack framework** (Next.js, Nuxt, SvelteKit): When one team owns everything, simpler deployment
- **Separate** (React + Express, Vue + NestJS): When frontend and backend teams are separate, different scaling needs, or backend serves multiple clients (web + mobile)

**Database:**
- **PostgreSQL** (via Supabase, Neon, RDS): Default choice for most apps — relational, robust, scalable
- **SQLite** (Turso, local): When simplicity is king, single-region, low-medium traffic
- **MongoDB**: When schema genuinely varies per document, not just because "it's easier"
- **BaaS** (Supabase, Firebase): When you want auth + storage + realtime bundled, and vendor lock-in is acceptable

## Decision Frameworks

**Build vs Buy:**
- Build when: core differentiator, unique requirements, team has expertise
- Buy when: commodity capability, faster time-to-market, maintenance burden acceptable

**Monolith vs Microservices:**
- Start monolith when: small team (<10 devs), unclear domain boundaries, moving fast
- Split services when: independent deployment needed, different scaling requirements, clear bounded contexts

**SQL vs NoSQL:**
- SQL when: relationships matter, ACID transactions needed, query patterns are varied
- NoSQL when: schema varies per record, extreme write throughput, hierarchical data

**Sync vs Async:**
- Synchronous when: user needs immediate response, operation is fast (<500ms)
- Asynchronous when: operation is slow, failure is acceptable to retry, decoupling improves resilience

## Anti-Patterns

- Designing for scale you don't have (premature optimization at architecture level)
- Choosing technology based on hype instead of team capability
- Distributed monolith (microservices that must deploy together)
- Shared mutable database between services without clear ownership
- No rollback plan for migrations
- Skipping ADR documentation ("we'll remember why we chose this")
