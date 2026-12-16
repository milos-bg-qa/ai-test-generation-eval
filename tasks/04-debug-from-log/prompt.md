# Task 04: Diagnose a failure from its error output

**What it measures:** whether the tool finds the real root cause from a real Playwright error and proposes a fix that addresses it, rather than a workaround that hides it.

The error in [`error.log`](error.log) is genuine output from running [`failing.spec.ts`](failing.spec.ts) against the correct build.

**Scored:** by hand against [`answer-key.md`](answer-key.md).

## Run it

1. Start a **new chat**. Don't let the tool see this repository.
2. Paste the prompt below, replacing the placeholders with [`failing.spec.ts`](failing.spec.ts), [`error.log`](error.log) and [`app/login.html`](../../app/login.html).
3. Save the full reply as `submissions/<tool>/04-debug-from-log.md`, unedited.

## Prompt

```text
My Playwright test fails with the output below. What is the root cause, and how should I fix the test? Don't change the app.

Test:
<<paste tasks/04-debug-from-log/failing.spec.ts>>

Output:
<<paste tasks/04-debug-from-log/error.log>>

HTML of the page:
<<paste app/login.html>>
```
