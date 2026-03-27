---
name: monitoring-observability
description: Sets up application monitoring, structured logging, health check endpoints, error tracking, performance metrics, and alerting. Use when tasks involve logging, monitoring, health checks, error tracking, Sentry, metrics, observability, uptime, APM, or alerting.
---

# Monitoring & Observability

## Workflow

Copy and track progress:

```
Monitoring Task:
- [ ] Step 1: Define what needs monitoring and SLIs/SLOs
- [ ] Step 2: Inspect existing logging and monitoring setup
- [ ] Step 3: Implement structured logging
- [ ] Step 4: Add health check endpoints
- [ ] Step 5: Set up error tracking
- [ ] Step 6: Add application metrics
- [ ] Step 7: Configure alerting rules
- [ ] Step 8: Validate (trigger errors, check dashboards)
```

### Step 1: Define Monitoring Requirements

Before implementing, determine:
- What are the critical user journeys? (these need the most monitoring)
- What are your SLIs? (latency, error rate, throughput, availability)
- What are your SLOs? (99.9% uptime, p95 latency < 200ms, error rate < 0.1%)
- What external dependencies need monitoring? (databases, APIs, queues)
- Who gets alerted and how? (Slack, PagerDuty, email)

### Step 2: Inspect Existing Setup

MUST check before adding anything:
- Existing logging libraries and patterns
- Current log output format and destination
- Any existing monitoring/APM tools
- Health check endpoints already in place
- Error handling middleware and patterns

### Step 3: Structured Logging

**Log format (JSON):**
```json
{
  "timestamp": "2025-01-15T10:30:00.000Z",
  "level": "error",
  "message": "Failed to process payment",
  "service": "payment-api",
  "requestId": "req-abc123",
  "userId": "usr-456",
  "error": { "name": "StripeError", "message": "Card declined", "code": "card_declined" },
  "duration_ms": 1250
}
```

**Log levels and when to use them:**

| Level | When | Examples |
|-------|------|---------|
| `error` | Operation failed, needs attention | Unhandled exception, external service down |
| `warn` | Degraded but functional | High latency, retry succeeded, approaching limit |
| `info` | Significant business events | User registered, order placed, deploy started |
| `debug` | Development troubleshooting only | SQL queries, cache hit/miss |

**Logging rules:**
- Use structured JSON format (not string concatenation)
- Include `requestId` for tracing across services
- Include `userId` for user-scoped debugging
- Include `duration_ms` for performance tracking
- NEVER log: passwords, tokens, credit card numbers, full SSN, API keys
- REDACT PII when logging user data (mask email: `j***@example.com`)
- Set log rotation and retention (don't fill up disk)
- In containers: log to stdout/stderr, let the orchestrator handle routing

**Request logging middleware:**
Log every HTTP request with:
- Method, path, status code, duration
- Request ID (generate if not present)
- User ID (if authenticated)
- Client IP (for rate limiting and abuse detection)
- Don't log request/response bodies in production (too verbose, PII risk)

### Step 4: Health Check Endpoints

**Implement two endpoints:**

1. **Liveness** (`GET /healthz` or `GET /health`):
   - Returns 200 if the process is running
   - No dependency checks (fast, always responds)
   - Used by orchestrators to know if the process needs restart

2. **Readiness** (`GET /readyz` or `GET /health/ready`):
   - Returns 200 only if the app can serve traffic
   - Checks critical dependencies (database, cache, required APIs)
   - Returns 503 with detail if any dependency is down
   - Used by load balancers to route traffic

**Readiness response format:**
```json
{
  "status": "healthy",
  "checks": {
    "database": { "status": "healthy", "latency_ms": 5 },
    "redis": { "status": "healthy", "latency_ms": 2 },
    "stripe_api": { "status": "degraded", "latency_ms": 1500 }
  },
  "version": "1.2.3",
  "uptime_seconds": 86400
}
```

**Rules:**
- Health endpoints must not require authentication
- Set timeouts on dependency checks (don't let a slow DB hang the health check)
- Include app version for deployment verification
- Cache health check results briefly (5-10s) to prevent thundering herd
- Use in Docker HEALTHCHECK and docker-compose health conditions

### Step 5: Error Tracking

**Set up error tracking service (Sentry recommended):**
- Capture unhandled exceptions automatically
- Add context to errors (user, request, environment)
- Set up source maps for frontend stack traces
- Configure environment and release tags
- Set sampling rate (100% for errors, 10-20% for transactions)

**Error context to include:**
- User ID and role (for reproduction)
- Request URL, method, and relevant parameters
- Application version / git commit SHA
- Environment (staging, production)
- Breadcrumbs (recent actions leading to the error)

**Error handling best practices:**
- Categorize: operational (expected, handleable) vs programmer (bugs)
- Don't alert on every 404 — track patterns instead
- Group similar errors to reduce noise
- Set up alert rules for new error types and error rate spikes
- Review error dashboard weekly; fix top errors by volume

### Step 6: Application Metrics

**Key metrics to track (RED method):**

| Metric | What | How |
|--------|------|-----|
| **R**ate | Requests per second | Counter, per endpoint |
| **E**rrors | Error percentage | Counter, per endpoint and status code |
| **D**uration | Response time | Histogram, p50/p95/p99 |

**Additional useful metrics:**
- Active database connections (gauge)
- Queue depth and processing time (gauge + histogram)
- Cache hit/miss ratio (counter)
- External API call duration (histogram)
- Background job success/failure rate (counter)
- Memory and CPU usage (gauge, from runtime)

**Frontend metrics (Core Web Vitals):**
- LCP (Largest Contentful Paint): target < 2.5s
- INP (Interaction to Next Paint): target < 200ms
- CLS (Cumulative Layout Shift): target < 0.1
- Use web-vitals library or real user monitoring (RUM)

### Step 7: Alerting

**Alert priority levels:**

| Priority | Response | Examples |
|----------|----------|---------|
| P0 - Critical | Immediate (page on-call) | Service down, data loss, security breach |
| P1 - High | Within 1 hour | Error rate > 5%, p95 latency > 2s |
| P2 - Medium | Within business day | Elevated error rate, disk 80% full |
| P3 - Low | Next sprint | Performance degraded, minor warnings |

**Alerting rules:**
- Alert on symptoms (user impact), not causes (CPU usage alone)
- Set proper thresholds (not too sensitive, not too loose)
- Include runbook link in every alert (what to check, how to fix)
- Avoid alert fatigue: if an alert is always ignored, fix or remove it
- Test alerts during setup (trigger them intentionally)

### Step 8: Validation Loop

After setting up monitoring:
1. **Trigger a test error** → verify it appears in error tracking
2. **Stop a dependency** → verify health check returns unhealthy
3. **Generate load** → verify metrics are recording
4. **Trigger an alert condition** → verify alert fires to correct channel
5. **Check log output** → verify structured format and correct redaction
6. If any step fails → fix → re-run from step 1

## Conditional Workflows

**Setting up monitoring for a new service?**
1. Add structured logging middleware first
2. Add health check endpoints
3. Configure error tracking
4. Add key business metrics
5. Set up baseline alerts after 1 week of data

**Debugging a production issue?**
1. Check error tracking for new/spiking errors
2. Check metrics dashboards for anomalies (latency, error rate)
3. Filter logs by requestId or userId for the affected request
4. Check health endpoints for dependency status
5. Check recent deployments (correlation with issue start time)

**Setting up in Docker/Docker Compose?**
- Map health check endpoints to Docker HEALTHCHECK
- Route container logs to a log aggregator (Loki, ELK, CloudWatch)
- Export metrics via Prometheus endpoint or push to monitoring service
- Include monitoring stack in docker-compose for local dev (Grafana + Prometheus)

## Anti-Patterns

- Logging everything at debug level in production (noise + cost + PII risk)
- Alert on every single error (alert fatigue, team ignores alerts)
- Health checks that test non-critical dependencies (false unhealthy signals)
- String-matching on log messages instead of using structured fields
- No log rotation (disk fills up, service crashes)
- Monitoring only infrastructure (CPU, RAM) without application metrics
- Not testing that alerts actually fire when conditions are met
- Dashboards with 50 graphs nobody looks at (focus on RED metrics)
