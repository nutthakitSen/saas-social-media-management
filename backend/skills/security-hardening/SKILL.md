---
name: security-hardening
description: Hardens application security with OWASP best practices, dependency scanning, HTTP security headers, authentication hardening, input sanitization, and secret management. Use when tasks involve security, vulnerabilities, authentication hardening, CORS, CSP, OWASP, penetration testing, or dependency auditing.
---

# Security Hardening

## Workflow

Copy and track progress:

```
Security Task:
- [ ] Step 1: Identify attack surface and assets to protect
- [ ] Step 2: Audit dependencies for known vulnerabilities
- [ ] Step 3: Harden HTTP headers and transport security
- [ ] Step 4: Validate and sanitize all inputs
- [ ] Step 5: Harden authentication and session management
- [ ] Step 6: Secure secrets and configuration
- [ ] Step 7: Validate (scan, test, verify)
```

### Step 1: Identify Attack Surface

Before hardening, map what needs protecting:
- Public endpoints (APIs, web pages, webhooks)
- Authentication flows (login, registration, password reset, OAuth)
- File uploads and user-generated content
- Admin and internal endpoints
- Third-party integrations and callbacks
- Database access patterns
- Sensitive data in transit and at rest (PII, payment, health data)

### Step 2: Dependency Audit

**Run dependency scanning:**
```bash
# Node.js
npm audit
npx audit-ci --moderate

# Python
pip-audit
safety check

# Docker images
docker scout cves
```

**Dependency hygiene rules:**
- Run `npm audit` / `pip-audit` in CI pipeline (fail on high/critical)
- Pin major versions; allow patch updates
- Review changelogs before major version bumps
- Remove unused dependencies (`depcheck` for Node.js)
- Prefer well-maintained packages (check last commit date, open issues)
- Enable Dependabot or Renovate for automated update PRs

### Step 3: HTTP Security Headers

**Required headers for every response:**

| Header | Value | Purpose |
|--------|-------|---------|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS |
| `X-Content-Type-Options` | `nosniff` | Prevent MIME sniffing |
| `X-Frame-Options` | `DENY` or `SAMEORIGIN` | Prevent clickjacking |
| `Content-Security-Policy` | App-specific policy | Prevent XSS, injection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Control referrer info |
| `Permissions-Policy` | Disable unused APIs | Limit browser features |

**Content Security Policy (CSP) approach:**
- Start strict: `default-src 'self'`
- Add exceptions as needed: `script-src 'self' cdn.example.com`
- Never use `unsafe-inline` or `unsafe-eval` unless absolutely required
- Use nonces or hashes for inline scripts when needed
- Test with `Content-Security-Policy-Report-Only` first

**CORS configuration:**
- Whitelist specific origins; never use `*` with credentials
- List only the HTTP methods your API actually uses
- Limit allowed headers to what's needed
- Set `Access-Control-Max-Age` to reduce preflight requests
- In development, allow localhost origins; never ship this to production

### Step 4: Input Validation and Sanitization

**Validation rules:**
- Validate ALL input at the boundary (API handlers, form handlers)
- Use schema validation (Zod, Joi, Pydantic) — not manual checks
- Validate: type, length, format, range, allowed values
- Reject unexpected fields (use strict schemas that strip unknown keys)

**Sanitization by context:**

| Context | Threat | Defense |
|---------|--------|---------|
| SQL queries | SQL injection | Parameterized queries (NEVER concatenate) |
| HTML output | XSS | HTML-escape output, use framework auto-escaping |
| URLs | Open redirect | Validate against allowlist of domains |
| File paths | Path traversal | Resolve and validate against base directory |
| File uploads | Malware, overwrite | Validate MIME type, limit size, rename files |
| Shell commands | Command injection | Avoid shell execution; use parameterized APIs |
| Regex input | ReDoS | Set timeout, avoid user-supplied patterns |

**File upload checklist:**
- Validate file type by magic bytes, not just extension
- Enforce size limits (both per-file and total)
- Generate random filenames; never use user-provided names
- Store outside the web root or in object storage
- Scan for malware if handling untrusted uploads
- Serve uploaded files from a different domain/CDN

### Step 5: Authentication and Session Hardening

**Password handling:**
- Hash with bcrypt (cost factor 12+) or argon2id
- Never store plaintext or reversibly encrypted passwords
- Enforce minimum 8 characters; check against breach databases (HaveIBeenPwned API)
- Rate-limit login attempts (5 attempts per minute per account)
- Lock account temporarily after repeated failures

**Session management:**
- Set cookie flags: `httpOnly`, `secure`, `sameSite=Lax` (or `Strict`)
- Generate cryptographically random session IDs (min 128 bits entropy)
- Rotate session ID after login (prevent session fixation)
- Set reasonable expiry (24h idle timeout, 7d absolute timeout)
- Invalidate sessions on password change and logout

**JWT (if used):**
- Short-lived access tokens (15 minutes)
- Longer-lived refresh tokens with rotation (revoke old on use)
- Store refresh tokens in httpOnly cookies, never localStorage
- Validate issuer, audience, and expiration on every request
- Use RS256 or ES256 for multi-service architectures
- Maintain a token deny-list for emergency revocation

**OAuth / Third-party auth:**
- Validate `state` parameter to prevent CSRF
- Verify `id_token` signature and claims
- Use PKCE for public clients (SPAs, mobile)
- Store only necessary claims; fetch profile data server-side

### Step 6: Secrets Management

**Rules:**
- Never commit secrets to git (API keys, database URLs, private keys)
- Use `.gitignore` for `.env`, `*.pem`, `*.key` files
- Use git-secrets or pre-commit hooks to prevent accidental commits
- Rotate secrets on schedule and immediately if compromised
- Use different secrets per environment (dev/staging/prod)
- Document all required secrets in `.env.example` with placeholder values

**Storage hierarchy (prefer higher):**
1. Cloud secrets manager (AWS Secrets Manager, GCP Secret Manager, Vault)
2. CI/CD encrypted secrets (GitHub Secrets, GitLab CI variables)
3. Environment variables (injected at runtime, not baked into images)
4. `.env` files (local development only, never committed)

### Step 7: Validation Loop

After every security change:
1. **Scan**: Run dependency audit and fix critical/high vulnerabilities
2. **Headers**: Verify security headers with `curl -I` or securityheaders.com
3. **Test**: Run security-focused tests (auth bypass, injection attempts)
4. **Review**: Check for exposed secrets in git history
5. If any step fails → fix → re-run from step 1

## Conditional Workflows

**Setting up rate limiting?**
- Apply at reverse proxy level (nginx, Cloudflare) for broad protection
- Apply at application level for endpoint-specific limits
- Use sliding window algorithm for accuracy
- Return `429 Too Many Requests` with `Retry-After` header
- Different limits for authenticated vs unauthenticated users
- Stricter limits on auth endpoints (login, register, password reset)

**Adding CSRF protection?**
- Use framework's built-in CSRF protection
- Synchronizer token pattern for traditional forms
- SameSite cookies + Origin header check for APIs
- Double-submit cookie pattern as alternative

**Handling PII / compliance?**
- Encrypt sensitive fields at rest (not just database-level encryption)
- Log access to sensitive data for audit trail
- Implement data export and deletion for GDPR compliance
- Mask sensitive data in logs and error messages
- Define data retention policies and automate cleanup

## Anti-Patterns

- Relying on client-side validation alone (always validate server-side)
- Using MD5 or SHA-256 for password hashing (use bcrypt/argon2)
- Storing JWTs in localStorage (use httpOnly cookies)
- Disabling HTTPS in production "because it's behind a load balancer"
- Returning detailed error messages to clients in production (info leakage)
- Using wildcard CORS origins with credentials
- Security through obscurity (hidden admin URLs, obfuscated parameters)
- "We'll add security later" — it's always more expensive to retrofit
