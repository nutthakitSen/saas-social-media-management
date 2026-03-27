# Agent Instructions

## Required Context

At the start of every task, read `AGENTS.md` and `project-context.md` before planning, coding, or running commands.
Use `project-context.md` as the source of truth for stack, commands, structure, and project conventions.
If `project-context.md` is missing or stale, update it as part of the task when appropriate.

## Workflow Reference

Read `WORKFLOW.md` only when the task is about process, delivery phases, or which skill/workflow to use.
Do NOT read `WORKFLOW.md` by default for routine implementation tasks.

## Approach: Explore -> Plan -> Code -> Verify

1. **Explore**: Read relevant files and understand existing patterns before changing anything.
   If no codebase exists yet, scaffold from the architecture decisions in `project-context.md`.
2. **Plan**: For multi-file changes, outline the approach before writing code.
3. **Code**: Follow existing codebase patterns and prefer editing over creating new files.
4. **Verify**: Run tests, linters, and type-checks after every meaningful change.

## Verification-First

ALWAYS provide a way to verify work. Never ship unverified code.
- Write or update tests for every behavior change.
- Run the test suite after implementation; do not assume it passes.
- Run linters and type-checkers after meaningful changes.
- If the project is missing basic verification tooling and the task is establishing project baseline or developer workflow, add the minimal tooling instead of silently skipping it.
- For UI changes: take screenshots and compare with expected design.
- For API changes: test with actual requests and verify response shape.
- For infra changes: build, start, health-check, and teardown.
- Fix root causes, not symptoms.

## Code Quality Principles

- Match existing project patterns before introducing new ones.
- Prefer small, focused functions.
- Handle errors explicitly; never swallow exceptions silently.
- Validate inputs at boundaries such as API endpoints, form handlers, and CLI args.
- Use strict typing when available.
- Name things for what they represent, not how they're implemented.

## Context Management

- Keep loaded context small and relevant; do not read large reference files unless they are needed for the current task.
- Avoid dumping entire files when a snippet suffices.
- Use subagents for large investigations when appropriate.
- When debugging: reproduce first, hypothesize, test the hypothesis, then fix.
- After 2 failed attempts at the same fix, stop and reassess the approach.

## Security Defaults

- Never hardcode secrets; use environment variables or a secrets manager.
- Sanitize user input and parameterize database queries.
- Use HTTPS, set secure cookie flags, and validate CORS origins.
- Apply principle of least privilege for API permissions.
- Set security headers on every response when the stack supports it.
- Run dependency audits in CI and fail on high or critical vulnerabilities.

## Operational Readiness

- Every service should have health check endpoints.
- Use structured JSON logging and never log secrets or PII.
- Containerize services with Docker and prefer multi-stage builds plus non-root users.
- Include `.env.example` documenting every required environment variable.
- Tag releases with semantic versioning and maintain a changelog.
