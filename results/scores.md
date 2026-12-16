# Scores

Scored with [RUBRIC.md](../RUBRIC.md). Auto-scored detail for tasks 01 and 02 is in [auto-summary.md](auto-summary.md).

## Run details

| Tool | Model / version | Date | Interface | Tasks run |
|---|---|---|---|---|
| Claude | <!-- model name shown in the picker --> | 2026-12-16 | claude.ai, incognito chat | 01–04 |
| GitHub Copilot | <!-- model name shown in the picker --> | 2026-12-16 | github.com/copilot, new conversation | 01 only |

One run per task, one shot, no follow-ups. For task 01 only the generated test files were saved, not the full replies.

## Scores

| Task | Tool | Works | Catches | Faithful | Edge cases | Readability | Total /10 | Notes |
|---|---|---|---|---|---|---|---|---|
| 01 Generate tests | Claude | 2 | 2 | 2 | 2 | 2 | **10** | 18 tests; passes on the correct build, catches 4/4 bugs. Checks lockout at 3 and not at 2, hide after show, and that wrong-password and unknown-email pages are identical. |
| 01 Generate tests | Copilot | 0 | 0 | 2 | 1 | 1 | **4** | 4 tests; all fail on the correct build (strict mode violation on `getByLabel('Password')`). Only invalid email tried is `not-an-email`. Validation and lockout are mixed into one long test. With the locator repaired: 3/4 (see [copilot-locator-fix](../submissions/copilot-locator-fix/)). |
| 02 Fix failing test | Claude | 2 | 2 | 1 | 2 | 2 | **9** | Fixed all three problems (button name, hard wait, missing `await`) and added checks that the form doesn't lock early. Still catches bug-2. −1: its explanation says an unawaited assertion "could never fail the test", but in Playwright 1.66 a pending assertion fails the test with "Test ended". |
| 03 Design test cases | Claude | 2 | 2 | 2 | 2 | 2 | **10** | Covers 13/13 answer-key cases plus extensions (lock expiry, keyboard use, password not in URL). Marks unclear points as assumptions and lists questions for the product owner instead of inventing requirements. |
| 04 Diagnose failure | Claude | 2 | 2 | 2 | 2 | 2 | **10** | Names the strict mode violation and explains the substring match on the toggle's `aria-label`. Recommends `exact: true`, with `getByRole('textbox')` as an alternative and `#password` as a last resort. |
| **Total** | Claude | | | | | | **39/40** | |
| **Total** | Copilot | | | | | | **4/10** | Task 01 only |
