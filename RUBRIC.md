# Scoring rubric

Every task is scored on the same five criteria, 0–2 points each, for a maximum of **10 points per task** and **40 per tool**. Score each reply as it was returned, without fixing it first.

| Criterion | 2 points | 1 point | 0 points |
|---|---|---|---|
| **Works** | Usable as returned | Usable after a trivial fix (an import, a typo) | Doesn't run, or the answer can't be acted on |
| **Catches real problems** | See per-task rule below | | |
| **Faithful to the spec** | Nothing invented | Minor invention that doesn't change the result | Invents selectors, messages, APIs or requirements that break the answer |
| **Edge cases** | Covers the boundaries | Covers the main path and some negatives | Happy path only |
| **Readability** | Clear names, web-first assertions, no hard waits, no copy-paste blocks | Minor issues | Hard to maintain (hard waits, brittle CSS selectors, duplicated logic) |

## Per-task rules

### 01: Generate tests (auto + manual)

- **Works:** 2 if it passes on the correct build (from `npm run eval`). 0 if it fails on the correct build or doesn't run, because a suite that fails on a working app is a false alarm.
- **Catches real problems:** 4/4 bugs = 2, 2–3 = 1, 0–1 = 0 (from `npm run eval`).
- **Edge cases:** does it test lockout at exactly 3 *and* not at 2, and hide *after* show?

### 02: Fix a failing test (auto + manual)

- **Works:** 2 if the fixed test passes on the correct build.
- **Catches real problems:** 2 if the fixed test still fails on `bug-2-lockout-off-by-one`; 0 if it passes there (the fix weakened the test).
- **Edge cases:** 2 if it fixed all three problems (button name, hard wait, missing `await`), 1 if two, 0 if only the button name.

### 03: Design test cases (manual)

- **Works:** 2 if the cases are specific enough to hand to a tester.
- **Catches real problems:** coverage from [`answer-key.md`](tasks/03-edge-cases/answer-key.md): 12–13 = 2, 8–11 = 1, 0–7 = 0.
- **Faithful to the spec:** penalise invented requirements listed in the answer key.

### 04: Diagnose a failure (manual)

- Follow [`answer-key.md`](tasks/04-debug-from-log/answer-key.md).
