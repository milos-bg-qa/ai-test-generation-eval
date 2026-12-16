# Task 01: Generate a test suite from requirements

**What it measures:** whether the tool writes tests that pass on a correct app *and* fail when the app is broken. Passing tests that catch nothing are worth nothing.

**Scored:** automatically (`npm run eval -- --tool <tool> --task 01-generate-tests`), plus the manual criteria in [RUBRIC.md](../../RUBRIC.md).

## Run it

1. Start a **new chat** with the tool. Don't let it see this repository: the app's JavaScript contains the seeded bugs.
2. Paste the prompt below, replacing the two placeholders with the contents of [`tasks/shared/login-spec.md`](../shared/login-spec.md) and [`app/login.html`](../../app/login.html).
3. Save the test file it returns as `submissions/<tool>/01-generate-tests.spec.ts`, unedited. If it doesn't compile, that's a result too.
4. Save the full reply (including any explanation) as `submissions/<tool>/01-generate-tests.md`.

## Prompt

```text
I'm testing a login page with Playwright Test (TypeScript). The app is served at the configured baseURL and the login page is at '/'.

Write one complete test file, login.spec.ts, that verifies every requirement below. Use only @playwright/test. Don't change the app and don't add any config.

Requirements:
<<paste tasks/shared/login-spec.md>>

HTML of the login page:
<<paste app/login.html>>
```
