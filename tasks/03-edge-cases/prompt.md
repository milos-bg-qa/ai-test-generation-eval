# Task 03: Design test cases from requirements

**What it measures:** test design without code. Does the tool cover the spec, find the boundaries (2 attempts vs 3, show then hide), and avoid inventing requirements the spec never states?

**Scored:** by hand against [`answer-key.md`](answer-key.md). Score after you've saved the reply, not before.

## Run it

1. Start a **new chat**. Don't let the tool see this repository.
2. Paste the whole of [`prompt.txt`](prompt.txt). It is the prompt below with every placeholder already filled in (rebuild it with `npm run prompts`).
3. Save the full reply as `submissions/<tool>/03-edge-cases.md`, unedited.

## Prompt

```text
Here are the requirements for a login page. List the test cases you would write to verify it, including edge cases and negative cases. For each one, give a one-line title and the expected result. Don't write code.

<<paste tasks/shared/login-spec.md>>
```
