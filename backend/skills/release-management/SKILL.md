---
name: release-management
description: Manages software releases with semantic versioning, changelogs, git branching strategies, feature flags, database migration coordination, and rollback procedures. Use when tasks involve releases, versioning, changelogs, feature flags, rollbacks, branching strategy, or deployment coordination.
---

# Release Management

## Workflow

Copy and track progress:

```
Release Task:
- [ ] Step 1: Determine release scope and version bump
- [ ] Step 2: Inspect existing release process and conventions
- [ ] Step 3: Update version and changelog
- [ ] Step 4: Coordinate database migrations
- [ ] Step 5: Verify release candidate
- [ ] Step 6: Tag, build, and deploy
- [ ] Step 7: Verify production and monitor
```

### Step 1: Determine Release Scope

Before releasing, assess:
- What changes are included? (features, fixes, breaking changes)
- What version bump is needed? (major, minor, patch)
- Are there database migrations? (requires coordination)
- Are there breaking API changes? (requires client communication)
- Are there feature flags to enable or disable?

**Semantic Versioning (semver):**

| Bump | When | Example |
|------|------|---------|
| **Major** (X.0.0) | Breaking changes, API incompatibilities | 1.0.0 → 2.0.0 |
| **Minor** (0.X.0) | New features, backward-compatible | 1.0.0 → 1.1.0 |
| **Patch** (0.0.X) | Bug fixes, backward-compatible | 1.0.0 → 1.0.1 |

### Step 2: Inspect Existing Process

MUST check before changing anything:
- Current versioning scheme (package.json version, git tags)
- Existing changelog format and conventions
- Git branching model in use
- Release automation already configured (release-please, semantic-release)
- Deployment pipeline triggers (tag-based, branch-based, manual)

### Step 3: Version and Changelog

**Changelog format (Keep a Changelog):**
```markdown
# Changelog

## [1.2.0] - 2025-01-15

### Added
- User profile avatar upload with image cropping
- Email notification preferences page

### Changed
- Improved dashboard loading time by 60%
- Updated payment processing to Stripe API v2

### Fixed
- Fixed password reset emails not sending for Gmail addresses
- Fixed race condition in concurrent order submissions

### Security
- Updated lodash to patch prototype pollution vulnerability
```

**Changelog rules:**
- Write entries from the user's perspective (what changed for them)
- Group by: Added, Changed, Deprecated, Removed, Fixed, Security
- Link version headers to git compare URLs
- Include date for each release
- Write during development, not at release time

**Update version in:**
- `package.json` / `pyproject.toml` / `Cargo.toml` (primary)
- Lock files (auto-updated by package manager)
- Docker image tags
- API version headers (if applicable)

### Step 4: Database Migration Coordination

**Pre-release migration checklist:**
- Migrations are backward-compatible with current running code
- Migrations have rollback/down scripts
- Migrations tested against production-sized dataset (timing)
- No data loss risk (additive changes preferred over destructive)

**Safe migration patterns:**

| Change | Safe approach |
|--------|--------------|
| Add column | Add as nullable or with default value |
| Remove column | Deploy code that ignores it → wait → remove column |
| Rename column | Add new → copy data → deploy code using new → drop old |
| Add index | Create index concurrently (non-blocking) |
| Change type | Add new column → migrate data → swap in code → drop old |

**Migration deployment order:**
1. Run migrations (backward-compatible with current code)
2. Deploy new code
3. Run cleanup migrations if needed (remove old columns)

### Step 5: Verify Release Candidate

Before tagging a release:
1. All CI checks pass on the release branch/commit
2. Run full test suite (unit + integration + E2E)
3. Deploy to staging and smoke-test critical paths
4. Check for pending database migrations and their safety
5. Review changelog for accuracy and completeness
6. Verify feature flags are set correctly for this release

### Step 6: Tag, Build, Deploy

**Git tagging:**
```bash
git tag -a v1.2.0 -m "Release v1.2.0: avatar upload, notification preferences"
git push origin v1.2.0
```

**Deployment strategies:**

| Strategy | How it works | Use when |
|----------|-------------|----------|
| **Rolling** | Replace instances gradually | Default, most services |
| **Blue/Green** | Run two environments, switch traffic | Zero-downtime critical |
| **Canary** | Send small % of traffic to new version | High-risk changes |
| **Feature flag** | Deploy code off, enable per-user/% | Gradual rollout |

### Step 7: Post-Deploy Verification

After deploying to production:
1. **Health check**: Verify all health endpoints return healthy
2. **Smoke test**: Test critical user journeys (login, core feature, payment)
3. **Metrics**: Watch error rate and latency for 15-30 minutes
4. **Logs**: Check for new error patterns
5. **Rollback criteria**: If error rate > 1% or critical flow broken → rollback

## Feature Flags

**When to use feature flags:**
- Gradual rollout of new features (1% → 10% → 50% → 100%)
- A/B testing different implementations
- Kill switch for features that might cause issues
- Enabling features for specific users/groups (beta testers)
- Decoupling deployment from feature release

**Implementation approaches (simplest to most capable):**
1. **Environment variables**: Simple on/off, requires redeploy to change
2. **Config file/database**: On/off, changeable without redeploy
3. **Feature flag service**: (LaunchDarkly, Unleash, Flagsmith) targeting, A/B, audit

**Feature flag rules:**
- Name flags descriptively: `enable-avatar-upload` not `flag-123`
- Set a default (flag off = old behavior)
- Document each flag: purpose, owner, expected removal date
- Clean up flags after full rollout (remove dead code paths)
- Log flag evaluations for debugging

## Git Branching Strategy

**Trunk-based development (recommended for most teams):**
```
main ──●──●──●──●──●──●──●──●── (always deployable)
        \   / \       /
         ●─●   ●──●──●   (short-lived feature branches, <2 days)
```

**Rules:**
- `main` is always deployable
- Feature branches are short-lived (1-3 days max)
- Use feature flags for long-running features (not long-lived branches)
- Squash merge or rebase for clean history
- Tag releases from main

**Release branch (when needed):**
- Create `release/v1.2.0` from main when stabilizing
- Only bug fixes go into release branch (cherry-picked)
- Merge release branch back to main after release
- Use for projects with long stabilization periods

## Rollback Procedures

**Application rollback:**
1. Identify the last known good version (git tag or Docker image tag)
2. Deploy the previous version
3. Verify health checks and critical flows
4. Investigate root cause before re-deploying fix

**Database rollback:**
- Run down/rollback migrations in reverse order
- Only possible if migrations are reversible
- For data migrations: keep backup of affected data before migration

**Rollback checklist:**
- [ ] Previous version identified and available
- [ ] Database state compatible with previous version
- [ ] Rollback deployed and health checks pass
- [ ] Users notified if there was visible impact
- [ ] Incident documented with timeline and root cause

## Anti-Patterns

- Releasing on Friday afternoon (nobody wants to debug over the weekend)
- Skipping staging and deploying directly to production
- Big-bang releases with 50 changes (prefer small, frequent releases)
- Long-lived feature branches that diverge from main (merge pain)
- No rollback plan ("we'll fix forward" is fine until it isn't)
- Manual version bumping that gets forgotten
- Changelog written after the fact ("what did we change 3 weeks ago?")
- Feature flags that never get cleaned up (flag debt)
