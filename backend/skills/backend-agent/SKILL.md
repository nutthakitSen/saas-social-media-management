---
name: backend-agent
description: Implements server-side features, REST/GraphQL APIs, database operations, authentication, background jobs, and service integrations. Use when tasks involve endpoints, data models, migrations, middleware, server performance, or backend testing.
---

# Backend Implementation

## Workflow

Copy and track progress:

```
Backend Task:
- [ ] Step 1: Clarify requirements, inputs/outputs, error cases
- [ ] Step 2: Inspect existing architecture and patterns
- [ ] Step 3: Design data model and API contract
- [ ] Step 4: Implement with validation, error handling, logging
- [ ] Step 5: Write tests
- [ ] Step 6: Validate (lint, type-check, test, manual verify)
```

### Step 1: Clarify Requirements

Before writing code, confirm:
- Request/response shapes (fields, types, required vs optional)
- Authentication/authorization requirements
- Error scenarios and expected HTTP status codes
- Rate limiting, pagination, or caching needs
- Side effects (emails, webhooks, queue messages)

### Step 2: Inspect Existing Patterns

MUST check before creating anything new:
- Routing structure and URL conventions
- Middleware chain (auth, logging, error handling, CORS)
- ORM/query patterns and model definitions
- Validation approach (schema-based, decorator-based, manual)
- Error response format and error handling pattern
- Existing service/repository layer structure

### Step 3: Data Model and API Contract

**API design:**
- Use consistent resource naming (plural nouns: `/users`, `/orders`)
- Standard HTTP methods: GET (read), POST (create), PUT/PATCH (update), DELETE (remove)
- Return appropriate status codes: 200/201/204 success, 400 bad request, 401 unauthorized, 403 forbidden, 404 not found, 409 conflict, 422 validation error, 500 server error
- Include pagination for list endpoints: `{ data: [...], meta: { total, page, limit } }`
- Version APIs if the project uses versioning

**Data modeling:**
- Add `created_at`, `updated_at` timestamps by default
- Use soft deletes (`deleted_at`) for user-facing data
- Add database indexes for fields used in WHERE, JOIN, ORDER BY
- Foreign key constraints for referential integrity
- Keep migrations reversible (include rollback/down logic)

### Step 4: Implementation

**Request handling flow:**
```
Request → Auth middleware → Input validation → Business logic → Response serialization → Response
                                                    ↓
                                              Error handler → Structured error response
```

**Input validation:**
- Validate at the boundary (controller/handler level)
- Use schema validation (Zod, Joi, Pydantic, class-validator)
- Return specific field-level errors:
```json
{ "error": "validation_error", "details": [{ "field": "email", "message": "Invalid email format" }] }
```

**Error handling:**
- Use custom error classes that map to HTTP status codes
- Catch errors at middleware level; never let raw exceptions reach the client
- Log errors with context (request ID, user ID, operation)
- Return consistent error response format across all endpoints

**Logging:**
- Structured JSON logs (not string concatenation)
- Include request ID for tracing across services
- Log level: ERROR for failures, WARN for degraded states, INFO for key operations
- Never log passwords, tokens, PII, or full request bodies in production

**Database operations:**
- Use transactions for multi-step writes
- Use parameterized queries (never concatenate user input into SQL)
- Implement optimistic locking for concurrent updates where relevant
- Connection pooling configured appropriately

### Step 5: Testing

**Test structure:**
```
Unit tests    → Business logic, utilities, validators (fast, no I/O)
Integration   → API endpoints with real/test database (slower, full stack)
```

**Minimum test coverage per endpoint:**
- Happy path with valid input → expected success response
- Invalid input → 400/422 with validation errors
- Unauthorized request → 401
- Resource not found → 404
- Edge cases specific to the business logic

**Test patterns:**
- Use factories/fixtures for test data, not hardcoded values
- Clean up test data between tests (transactions or truncation)
- Test error paths, not just happy paths
- Assert response status AND body shape

### Step 6: Validation Loop

Run after every significant change:
1. **Lint**: Run project linter; fix all new warnings
2. **Type-check**: Run type checker if applicable
3. **Test**: Run backend test suite; fix all failures
4. **Manual verify**: Hit the endpoint with actual request; check response
5. If any step fails → fix → re-run from step 1

## Conditional Workflows

**Adding authentication/authorization?**
- Use existing auth middleware; don't create a new one
- Implement role-based or permission-based checks
- Hash passwords (bcrypt/argon2); never store plaintext
- JWT: set reasonable expiry, implement refresh token rotation
- Session: set httpOnly, secure, sameSite cookie flags

**Adding a background job?**
- Make jobs idempotent (safe to retry)
- Include timeout and retry logic with exponential backoff
- Log job start, completion, and failure with context
- Dead-letter queue for permanently failed jobs

**Adding a webhook/integration?**
- Verify webhook signatures
- Process asynchronously (acknowledge fast, process in background)
- Implement retry with exponential backoff for outbound calls
- Store raw webhook payload for debugging

## Anti-Patterns

- Putting business logic in controllers (use service/use-case layer)
- Raw SQL strings with user input concatenation
- Catching errors without logging or re-throwing
- N+1 queries (use eager loading, joins, or batching)
- Returning different error formats from different endpoints
- Hardcoding configuration values instead of using environment variables
- Skipping input validation because "the frontend validates it"
