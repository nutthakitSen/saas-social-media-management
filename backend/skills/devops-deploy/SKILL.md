---
name: devops-deploy
description: Containerizes applications with Docker and Docker Compose, sets up CI/CD pipelines, manages environment configuration, and handles deployment workflows. Use when tasks involve Docker, containers, deployment, CI/CD, environment variables, staging, production, GitHub Actions, or infrastructure setup.
---

# DevOps & Deployment

## Workflow

Copy and track progress:

```
DevOps Task:
- [ ] Step 1: Assess application architecture and deployment needs
- [ ] Step 2: Inspect existing infrastructure and configuration
- [ ] Step 3: Containerize with Docker
- [ ] Step 4: Orchestrate with Docker Compose
- [ ] Step 5: Configure environment management
- [ ] Step 6: Set up CI/CD pipeline
- [ ] Step 7: Validate (build, run, test in container)
```

### Step 1: Assess Deployment Needs

Before writing any configuration:
- What services does the app require? (web server, database, cache, queue)
- What are the target environments? (local dev, staging, production)
- What's the deployment target? (VPS, cloud provider, PaaS)
- Are there external service dependencies? (managed DB, S3, CDN)
- What's the expected traffic and scale?

### Step 2: Inspect Existing Configuration

MUST check before creating anything new:
- Existing Dockerfiles, docker-compose files, or deployment configs
- Package manager and build commands (package.json scripts, Makefile)
- Environment variables already in use (.env.example, config files)
- Database connection patterns and credentials management
- Existing CI/CD configuration (.github/workflows, .gitlab-ci.yml)

### Step 3: Containerize with Docker

**Dockerfile principles:**
- Use official base images with specific version tags (not `latest`)
- Multi-stage builds to keep production images small
- Order layers from least to most frequently changed (dependencies before source)
- Run as non-root user in production
- Use `.dockerignore` to exclude unnecessary files
- Set health checks in the Dockerfile

**Standard Dockerfile structure:**
```
Stage 1 (build):  Install dependencies → Copy source → Build
Stage 2 (production):  Copy built artifacts → Set non-root user → Set health check → Define entrypoint
```

**Image size optimization:**
- Use alpine or slim base images where compatible
- Combine RUN commands to reduce layers
- Clean up package manager caches in the same layer as install
- Only copy what's needed for production (no dev dependencies, tests, docs)

### Step 4: Orchestrate with Docker Compose

**docker-compose.yml principles:**
- One service per concern (app, db, cache, worker)
- Use named volumes for persistent data (databases, uploads)
- Use networks to isolate service communication
- Set resource limits (memory, CPU) for each service
- Health checks with proper intervals and retries
- `depends_on` with health check conditions (not just container start)

**Environment-specific compose files:**
```
docker-compose.yml              # Base configuration (shared)
docker-compose.override.yml     # Local dev overrides (auto-loaded)
docker-compose.prod.yml         # Production overrides
```

**Usage pattern:**
```bash
# Local development (auto-loads override)
docker compose up

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

**Local development compose features:**
- Mount source code as volume for hot-reload
- Expose debug ports
- Use development-mode environment variables
- Include dev tools (mailhog, adminer, pgadmin)

**Production compose features:**
- No source mounts (use built image)
- Restart policies (`unless-stopped` or `always`)
- Resource limits
- Logging configuration with log rotation
- No debug ports exposed

### Step 5: Environment Management

**Environment variable strategy:**
```
.env.example         # Template with all variables (committed to git)
.env                 # Local overrides (in .gitignore)
.env.staging         # Staging values (sensitive ones via CI/CD secrets)
.env.production      # Production values (sensitive ones via CI/CD secrets)
```

**Variable categories:**

| Category | Example | Where to store |
|----------|---------|----------------|
| Non-sensitive config | `PORT=3000`, `NODE_ENV=production` | .env files, compose files |
| Sensitive secrets | `DATABASE_URL`, `API_KEY` | CI/CD secrets, vault, cloud secrets manager |
| Build-time config | `NEXT_PUBLIC_API_URL` | Build args in Dockerfile or CI/CD |

**Rules:**
- Every variable used in code MUST appear in `.env.example` with a placeholder
- Fail fast on missing required variables (validate at startup)
- Use sensible defaults for non-critical config
- Never commit `.env` files with real values
- Document each variable's purpose in `.env.example` with comments

### Step 6: CI/CD Pipeline

**GitHub Actions workflow structure:**
```
on push/PR → Lint → Type-check → Test → Build → Deploy
```

**Pipeline stages:**
1. **Lint + Type-check**: Fast feedback, fail early
2. **Test**: Unit and integration tests
3. **Build**: Docker image build, tag with commit SHA
4. **Push**: Push image to container registry (on main/release branches only)
5. **Deploy**: Deploy to target environment

**Branch strategy:**

| Branch | Triggers | Deploys to |
|--------|----------|------------|
| `main` | Push | Staging (auto) |
| `release/*` or tag | Tag/manual | Production |
| Feature branches | PR | Preview (optional) |

**CI/CD best practices:**
- Cache dependencies between runs (npm cache, Docker layer cache)
- Run tests in parallel when possible
- Pin action versions with SHA, not tags
- Store secrets in GitHub Secrets, never in workflow files
- Add timeout to prevent hung pipelines

### Step 7: Validation Loop

Run after every configuration change:
1. **Build**: `docker compose build` succeeds with no errors
2. **Start**: `docker compose up` starts all services
3. **Health**: All health checks pass
4. **Test**: Application responds correctly (hit key endpoints)
5. **Teardown**: `docker compose down -v` cleans up properly
6. If any step fails → fix → re-run from step 1

## Conditional Workflows

**Adding a database service?**
- Use named volume for data persistence
- Set health check (`pg_isready`, `mysqladmin ping`, `mongosh`)
- Initialize with seed scripts via init directory mount
- Connection string via environment variable
- Include a database admin tool for dev (adminer, pgadmin)

**Adding a reverse proxy?**
- Use nginx or traefik as the entry point
- Terminate SSL at the proxy level
- Configure upstream services by Docker network hostname
- Add rate limiting and request size limits at proxy level

**Adding background workers?**
- Same image as app, different entrypoint command
- Share the same network and environment
- Add health check specific to worker (queue connectivity)
- Set restart policy to handle crashes

**Adding caching (Redis)?**
- Use named volume only if persistence needed
- Set maxmemory and eviction policy
- Health check: `redis-cli ping`
- Expose management port only in dev

## Anti-Patterns

- Using `latest` tag for base images (breaks reproducibility)
- Running containers as root in production
- Storing secrets in Dockerfiles, docker-compose files, or git
- Using bind mounts for production data (use named volumes)
- No health checks (orchestrator can't tell if service is actually working)
- No `.dockerignore` (bloated images, potential secret leaks)
- Hardcoding IPs or ports instead of using Docker network DNS
- No resource limits (one service can starve others)
- `docker compose up -d` without checking if services are healthy after
