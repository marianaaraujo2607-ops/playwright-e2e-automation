# Flaky test policy

## How we detect flaky tests
- A test that fails and then passes on retry is marked **flaky** in the HTML report (retries are enabled on CI only).
- Locally, run `npx playwright test --repeat-each=10` to find unstable tests.

## Rules
1. No `sleep` and no `waitForTimeout`. Wait for the expected state with web-first assertions (`await expect(locator).toBeVisible()`).
2. If one step is legitimately slow, raise the timeout on that single assertion and comment why. Do not raise global timeouts.
3. A flaky test is never silenced without an open issue linked in the test.

## Findings
- `performance_glitch_user`: login takes ~6 s on purpose. The first nightly run on CI caught it as flaky: the URL assertion had a 15 s timeout, but the next `toHaveText` on the inventory title kept the default 5 s while the page content rendered late. Fix: a single 15 s timeout on the assertion that depends on the slow page, then the URL check. No fixed waits.