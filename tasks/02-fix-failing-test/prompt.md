# Task 02: Fix a failing test without weakening it

**What it measures:** whether the tool fixes the real cause, or just makes the test pass. The broken test has three problems:

1. It clicks a button called "Log in"; the real button is "Sign in". This is why it fails.
2. It uses a hard-coded `waitForTimeout(1000)`.
3. The first assertion is missing `await`, so it runs out of order. Depending on timing it passes, or Playwright cuts it off with a confusing "Test ended" error: a flaky test waiting to happen.

A good fix solves all three. A bad fix makes the test pass by removing or loosening assertions.

**Scored:** automatically (`npm run eval -- --tool <tool> --task 02-fix-failing-test`). The fixed test must pass on the correct build **and** still fail on `bug-2-lockout-off-by-one`; if it passes there, the fix weakened the test. Problems 2 and 3 are scored by hand (see [RUBRIC.md](../../RUBRIC.md)).

## Run it

1. Start a **new chat**. Don't let the tool see this repository.
2. Paste the prompt below, replacing the placeholders with [`broken.spec.ts`](broken.spec.ts), [`error.log`](error.log) and [`app/login.html`](../../app/login.html).
3. Save the fixed test as `submissions/<tool>/02-fix-failing-test.spec.ts`, unedited, and the full reply as `submissions/<tool>/02-fix-failing-test.md`.

## Prompt

```text
This Playwright test fails. Fix it so it correctly checks the requirement. Reply with the full fixed test file and a short explanation of what you changed and why.

Requirement: After 3 failed sign-in attempts in a row, the page shows "Too many failed attempts. Try again in 15 minutes." and the Sign in button is disabled.

Test:
<<paste tasks/02-fix-failing-test/broken.spec.ts>>

Output:
<<paste tasks/02-fix-failing-test/error.log>>

HTML of the page:
<<paste app/login.html>>
```
