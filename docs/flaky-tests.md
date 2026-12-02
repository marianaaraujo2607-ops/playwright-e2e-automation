# Flaky test policy

## How we detect flaky tests
- A test that fails and then passes on retry is marked **flaky** in the HTML report (retries are enabled on CI only).
- Locally, run `npx playwright test --repeat-each=10` to find unstable tests.

## Rules
1. No `sleep` and no `waitForTimeout`. Wait for the expected state with web-first assertions (`await expect(locator).toBeVisible()`).
2. If one step is legitimately slow, raise the timeout on that single assertion and comment why. Do not raise global timeouts.
3. A flaky test is never silenced without an open issue linked in the test.

## Findings
- `performance_glitch_user`: the login is slow on purpose. The URL assertion after login uses a 15 s timeout instead of a fixed wait.