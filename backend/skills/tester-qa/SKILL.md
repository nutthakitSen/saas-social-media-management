---
name: tester-qa
description: Plans and executes testing strategies, writes test cases, designs automation, validates regressions, and reports defects. Use when tasks involve test plans, test cases, writing unit/integration/e2e tests, bug reproduction, quality gates, test automation, or performance testing.
---

# Testing and QA

## Workflow

Copy and track progress:

```
Testing Task:
- [ ] Step 1: Identify scope, risk areas, and impacted features
- [ ] Step 2: Design test strategy (what to test, how, priority)
- [ ] Step 3: Write test cases with clear pass/fail criteria
- [ ] Step 4: Implement automated tests
- [ ] Step 5: Execute tests and capture results
- [ ] Step 6: Report defects with reproduction details
- [ ] Step 7: Verify fixes and run regression
```

### Step 1: Identify Scope and Risk

Before writing any test:
- What changed? List modified files, features, and data flows
- What could break? Identify downstream dependencies
- What's high-risk? Features with complex logic, user-facing flows, payment/auth
- What was broken before? Check recent bug history in affected areas

### Step 2: Test Strategy

**Apply the test pyramid:**

```
        /  E2E  \          Few: Critical user journeys only
       /----------\
      / Integration \      Some: API contracts, service boundaries
     /----------------\
    /    Unit Tests     \   Many: Business logic, utilities, validators
```

**Priority matrix:**

| Priority | Test when... | Examples |
|----------|-------------|----------|
| P0 - Must | Core business logic, auth, payment, data integrity | Login flow, checkout, data saving |
| P1 - Should | Main user flows, API contracts, error handling | CRUD operations, form validation |
| P2 - Nice | Edge cases, UI polish, secondary flows | Empty states, rare input combinations |

### Step 3: Write Test Cases

For each test case, specify:

```
## TC-[number]: [Brief title]

**Preconditions**: [Setup required before test]
**Steps**:
1. [Action]
2. [Action]
**Expected**: [Specific observable result]
**Priority**: P0/P1/P2
```

**Test case design techniques:**
- **Boundary values**: Test at limits (0, 1, max, max+1, negative)
- **Equivalence partitioning**: One test per valid/invalid input class
- **State transitions**: Test each state change (draft → published → archived)
- **Error paths**: Invalid input, network failure, timeout, permission denied

### Step 4: Implement Automated Tests

**Unit test structure (Arrange-Act-Assert):**
```
Arrange: Set up test data and dependencies
Act:     Call the function/method under test
Assert:  Verify the result matches expectations
```

**Naming convention:**
```
test_[unit]_[scenario]_[expected behavior]

Examples:
- test_validateEmail_emptyString_returnsFalse
- test_createOrder_insufficientStock_throwsOutOfStockError
- test_userList_withPagination_returnsCorrectPage
```

**Test quality rules:**
- Each test verifies ONE behavior
- Tests are independent (no shared mutable state, no execution order dependency)
- Use factories/builders for test data (not hardcoded objects)
- Mock external services, not internal implementation
- Assert specific values, not just "truthy" or "not null"
- Test the public interface, not private methods

**What to mock (and what not to):**

| Mock | Don't Mock |
|------|-----------|
| External APIs, services | The code under test |
| Database (for unit tests) | Pure utility functions |
| File system, network | Data transformations |
| Time/randomness | Business logic |

### Step 5: Execute and Validate

**Execution loop:**
1. Run tests
2. If failures: analyze failure reason
   - Test bug → fix the test
   - Code bug → report defect (Step 6), then fix and re-run
   - Environment issue → fix setup, re-run
3. If all pass: verify coverage of Step 3 test cases
4. Repeat until all planned tests pass

**Validate test quality:**
- Do tests actually fail when the code is wrong? (mutation testing mindset)
- Remove a key line of production code → does a test fail?
- If no test fails, coverage is incomplete

### Step 6: Defect Reporting

For each defect found:

```
## BUG-[number]: [Clear, specific title]

**Severity**: Critical / Major / Minor / Cosmetic
**Environment**: [OS, browser, API version, relevant config]

**Steps to reproduce**:
1. [Exact step]
2. [Exact step]
3. [Exact step]

**Expected**: [What should happen]
**Actual**: [What actually happens]
**Evidence**: [Error message, screenshot, log excerpt]

**Possible cause**: [If known, point to specific code/logic]
```

**Severity guide:**
- **Critical**: System crash, data loss, security vulnerability, payment failure
- **Major**: Feature broken, workaround exists but painful
- **Minor**: Feature works but with unexpected behavior in edge cases
- **Cosmetic**: UI alignment, typo, minor visual issue

### Step 7: Regression and Fix Verification

After a fix is applied:
1. Verify the original bug is fixed (exact reproduction steps)
2. Run related test suite to check for regressions
3. If the bug was in a critical path: add a specific regression test
4. Confirm no new failures in adjacent features

## Conditional Workflows

**Writing tests for an existing feature (no tests yet)?**
1. Start with P0 happy-path tests to establish a safety net
2. Add error-path tests for known failure scenarios
3. Add boundary/edge case tests last
4. Prioritize coverage that enables safe refactoring

**Performance testing?**
- Define targets: response time p50, p95, p99; throughput (RPS)
- Test with realistic data volume (not empty databases)
- Load test: steady increase to target load
- Stress test: push beyond target to find breaking point
- Measure: response time, error rate, resource utilization (CPU, memory, DB connections)

**E2E/UI testing?**
- Test critical user journeys only (registration, core workflow, checkout)
- Use data attributes for selectors (`data-testid`), not CSS classes
- Handle async operations with explicit waits, not arbitrary delays
- Keep E2E tests under 20 per project; they are slow and brittle

## Anti-Patterns

- Testing implementation details (checking internal state, private methods)
- Tests that pass when code is broken (too loose assertions)
- Tests that depend on execution order or shared mutable state
- Using production data in tests without sanitization
- Skipping error-path testing because "the frontend handles it"
- `sleep(5000)` instead of explicit wait conditions
- Testing the framework/library instead of your code
