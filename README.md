# playwright-e2e-automation

[![E2E Tests](https://github.com/marianaaraujo2607-ops/playwright-e2e-automation/actions/workflows/tests.yml/badge.svg)](https://github.com/marianaaraujo2607-ops/playwright-e2e-automation/actions/workflows/tests.yml)

End-to-end UI test suite for [Sauce Demo](https://www.saucedemo.com), built with **Playwright** and **TypeScript**. It runs on GitHub Actions for every pull request and every night, across Chromium, Firefox and WebKit, and publishes reports, traces and a metrics summary.

## Goal

Show how I would structure and operate a UI test suite end to end: readable tests (Page Object Model and fixtures), a reliable pipeline, branch protection, and visibility into pipeline health (flaky tests, pass rate, duration). It completes my automation portfolio together with an API suite in pytest and another in Postman/Newman.

## Stack

- Playwright Test, TypeScript
- GitHub Actions (PR check and scheduled nightly run)
- A small Node script that turns the JSON report into a metrics summary

## What is covered

| Area | Tests |
|---|---|
| Login (happy path and 5 negative cases: locked out, wrong password, unknown user, empty username, empty password) | 6 |
| Full purchase flow, including order summary math (item total, 8% tax, total) | 1 |
| Checkout validation (4 required-field cases) | 4 |
| Product list with a reused login session | 1 |
| Known site bug documented with `test.fail` (`problem_user`) | 1 |
| Slow login user (`performance_glitch_user`) | 1 |

14 tests x 3 browsers + 1 shared login setup = 43 test runs per pipeline execution.

## Run it locally

Requirements: Node.js 22 or newer.

```bash
npm ci
npx playwright install chromium

npm run test:chromium     # full suite on Chromium
npm run test:smoke        # only @smoke tests
npm run test:ui           # interactive UI mode
npm run report            # open the last HTML report
```

Firefox and WebKit run in CI. Locally, use `--project=chromium` (some Linux distributions are not officially supported for all browsers).

Tests are tagged: `@smoke` (happy-path login and purchase) and `@regression` (everything else). Run a tag with `npx playwright test --project=chromium --grep @regression`.

## Repository structure

```
.github/workflows/
  tests.yml          # PR and main: job "test" (required check)
  nightly.yml        # scheduled run: job "nightly"
data/users.ts        # test users and password
docs/                # flaky test policy and screenshots
pages/               # Page Objects: login, inventory, cart, checkout
scripts/             # metrics summary from the JSON report
tests/               # specs and the login setup
fixtures.ts          # custom fixtures that provide the Page Objects
playwright.config.ts
```

## Pipeline

```mermaid
flowchart LR
  A["Pull request"] --> T["Job: test (Chromium, Firefox, WebKit)"]
  B["Push to main"] --> T
  N["Nightly 03:00 Sao Paulo"] --> M["Job: nightly (same suite)"]
  T --> R["HTML report and traces (artifact)"]
  T --> S["Metrics summary"]
  M --> R
  M --> S
  T --> C{"Required check"}
  C -->|green| OK["Merge allowed"]
  C -->|red| NO["Merge blocked"]
```

- `main` is protected by a ruleset: changes need a pull request and the `test` job must pass.
- The nightly job has a different name (`nightly`) on purpose, so it never interferes with the required check.
- Each run publishes the Playwright HTML report and traces as an artifact, and a metrics table in the run summary.

![Branch protection blocking a pull request with a failing test](docs/images/branch-protection.png)

![Nightly metrics summary](docs/images/nightly-summary.png)

## Design decisions

- **Page Object Model.** Locators and actions live in `pages/`; assertions stay in the tests. A UI change is fixed in one place.
- **Fixtures.** Page Objects are provided through `test.extend`, so tests do not build them by hand.
- **Reused login session (`storageState`).** A setup project logs in once and saves the session. Only tests where login is the target start logged out. This keeps tests faster and less fragile.
- **No fixed waits.** No `sleep` and no `waitForTimeout`. Tests use web-first assertions that wait for the expected state. When a step is legitimately slow, the timeout is raised on that single assertion, with a comment.
- **Flaky tests.** Retries run on CI only, so a test that passes on retry is reported as flaky instead of hiding. `--repeat-each=10` is used locally to look for instability. See [docs/flaky-tests.md](docs/flaky-tests.md).
- **Locators.** `getByTestId` (configured to the site's `data-test` attribute), no brittle CSS selectors.
- **Money in cents.** The order summary math compares integers to avoid floating point errors.

## Pipeline metrics

`scripts/summarize-results.mjs` reads the Playwright JSON report and writes total, passed, failed, flaky, skipped, duration, clean pass rate and a per-browser breakdown to the GitHub run summary. The clean pass rate counts only tests that passed on the first attempt, so flaky tests lower it.

## Findings

- `problem_user` sees the same product image on every product. Reproduced in all three browsers and documented with `test.fail`, so the suite notices when the site is fixed.
- `performance_glitch_user` has a login that takes about 6 seconds. The first nightly run on CI reported this test as flaky: the next assertion kept the default 5 s timeout while the page rendered late. The fix was a single explicit timeout on the assertion that depends on the slow page, with no fixed wait.
- A `--repeat-each=10` run caught a regression where two specs had lost their navigation step. It failed 10 out of 10 times: a test that always fails is a bug, not a flaky test.

## Playwright vs Selenium vs Cypress

| | Playwright | Selenium | Cypress |
|---|---|---|---|
| Waiting | Built-in auto-wait | Explicit waits, more code | Automatic retries on commands |
| Browsers | Chromium, Firefox, WebKit | All, through drivers | Chromium and Firefox; WebKit experimental |
| Languages | TypeScript/JS, Python, Java, .NET | Many | JavaScript/TypeScript only |
| Debugging | Trace viewer, video, screenshots | Depends on external tools | Time-travel in the runner |
| Parallelism | Native, with sharding | Grid or framework | Paid cloud or own setup |
| Good fit | New projects, modern web | Legacy and large Java ecosystems | Front-end teams focused on JS |

I choose Playwright for new projects for the auto-wait and trace-based debugging; I would keep Selenium where a large suite already exists and the team knows it.

## Limitations

- Demo site with no API to create test data, so tests depend on an external service.
- No visual (screenshot comparison) or accessibility tests.
- No real mobile testing.
- `error_user` is not covered yet.
- The metrics summary looks at one run at a time, with no history.
- Scheduled workflows run only from the default branch and GitHub may delay them or pause them on inactive repositories.

## Possible next steps

- Accessibility checks with `@axe-core/playwright`.
- Visual regression with `toHaveScreenshot`.
- Mobile layer with Appium.
- Keep a history of run summaries to compare executions.

## Author

Mariana Silva Araujo, QA engineer. https://www.linkedin.com/in/mariana-silva-araujo.