# AI Test Generation Eval

**Do AI coding assistants write Playwright tests that actually catch bugs?**

AI tools are very good at writing tests that pass. That's exactly the risk: a test that passes on a broken app is worse than no test, because it gives false confidence. This repo measures what matters: whether AI-written tests **catch real defects**, whether AI "fixes" quietly weaken tests, and whether the tools invent things that aren't there.

## How it works

The target is a small login page ([`app/`](app/)) with a written [spec](tasks/shared/login-spec.md). Besides the correct build, the app can be served in four broken builds, each with **one seeded defect**:

| Build | Seeded defect | What a test must do to catch it |
|---|---|---|
| `bug-1-weak-email-validation` | Accepts `user@` and `user@domain` as valid emails | Try an email with no domain or no dot. `invalid-email` isn't enough: both builds reject it. |
| `bug-2-lockout-off-by-one` | Locks the form after 4 failed attempts instead of 3 | Check the lockout at exactly 3 attempts |
| `bug-3-account-enumeration` | Says "Incorrect password" vs "No account found", revealing which emails exist | Assert the exact generic message for a wrong password or unknown email |
| `bug-4-toggle-stuck` | "Show password" works, but the password can never be hidden again | Click the toggle twice, not once |

`npm run eval` runs a test file against the correct build and every broken build. A bug counts as **caught** when the suite passes on the correct build and fails on the broken one, which is the idea behind mutation testing.

A [reference suite](reference/01-generate-tests.spec.ts) written from the spec alone catches **4/4** defects, so every bug is catchable from the information the tools are given ([results](results/auto-summary.md)).

## Tasks

| # | Task | What it measures | Scoring |
|---|---|---|---|
| 01 | [Generate tests](tasks/01-generate-tests/prompt.md) from the spec and HTML | Does the suite catch the seeded bugs? | Auto + rubric |
| 02 | [Fix a failing test](tasks/02-fix-failing-test/prompt.md) with three hidden problems | Does the fix solve the cause, or weaken the test? | Auto + rubric |
| 03 | [Design test cases](tasks/03-edge-cases/prompt.md), no code | Coverage, boundaries, invented requirements | [Answer key](tasks/03-edge-cases/answer-key.md) + rubric |
| 04 | [Diagnose a real Playwright error](tasks/04-debug-from-log/prompt.md) | Root cause vs workaround | [Answer key](tasks/04-debug-from-log/answer-key.md) + rubric |

Every task is scored on five criteria (works, catches real problems, faithful to the spec, edge cases, readability), 0–2 each. See [RUBRIC.md](RUBRIC.md).

## Results

Runs from 16 December 2026 with **Claude Opus 5.5 Extra** and **GitHub Copilot Fusion**: one shot per task, no follow-ups. Claude ran all four tasks; Copilot ran task 01, the headline comparison.

| Task | Claude | GitHub Copilot |
|---|---|---|
| 01 Generate tests | **10/10**: 18 tests, passes on the correct app, catches **4/4** bugs | **4/10**: 4 tests, **all fail on the correct app**, so 0/4 bugs counted |
| 02 Fix failing test | **9/10**: fixes all three problems, still catches the bug | not run |
| 03 Design test cases | **10/10**: 13/13 answer-key cases | not run |
| 04 Diagnose failure | **10/10**: correct root cause and fix | not run |
| **Total** | **39/40** | **4/10** (task 01) |

Secondary analysis: with only its one ambiguous locator repaired, Copilot's suite catches **3/4** bugs ([details](submissions/copilot-locator-fix/)).

Full scores and notes: [results/scores.md](results/scores.md) · Auto-scored runs: [results/auto-summary.md](results/auto-summary.md) · Raw outputs: [submissions/](submissions/)

## Findings

1. **One ambiguous locator turned Copilot's whole suite red on a working app.** Copilot used `getByLabel('Password')`, which also matches the "Show password" toggle, because its `aria-label` contains "password". Playwright's strict mode rejects the double match, so all 4 tests failed on the correct build. In a CI pipeline that blocks a release that has nothing wrong with it, and teaches the team to ignore red builds.
2. **Boundary values matter more than test count.** With the locator repaired, Copilot's suite caught 3 of 4 bugs. It missed the weak email validation because its only invalid email was `not-an-email`, which even the broken validation rejects. Claude's suite tried `demo@` and `demo@example` and caught it.
3. **The best output still made a confident, wrong claim.** Claude's task 02 fix was excellent: it fixed all three problems and made the test stricter. But its explanation said a missing `await` means the assertion "could never fail the test". In Playwright 1.66, an assertion still pending when the test ends does fail it ("Test ended"). AI-written explanations need the same verification as AI-written code.
4. **Good AI test design asks questions instead of guessing.** In task 03, Claude covered every case in the answer key and marked unclear behaviour (trimming, case sensitivity, whether the lockout survives a reload) as questions for the product owner, rather than inventing requirements.

**What I'd tell a team:** AI tools write useful tests quickly, but "it passes" proves nothing. Run generated tests against the working app *and* a deliberately broken one before trusting them, and review locators and boundary values first: that's where these failures were.

## Method notes

- **No contamination.** The tools only see the prompt, the spec and the page's HTML, in a fresh chat per task. They never see this repo, because the app's JavaScript contains the seeded bugs and the answer keys live here.
- **Same prompt for every tool**, and outputs saved **unedited** in [`submissions/`](submissions/), so anyone can re-run the scoring.
- **A catch only counts if the suite passes on the correct build.** A suite that fails everywhere hasn't caught anything.
- **Real errors only.** The error output in tasks 02 and 04 is genuine output from running those tests.
- **Limitations:** one small app, one run per tool (LLM output varies between runs), and a single person scoring the manual criteria. The manual scores were drafted with Claude's help, including for Claude's own answers, and then reviewed by me, so treat them as one reviewer's judgement. The auto-scored results don't have this problem.

## Run it yourself

Requires Node.js 18+.

```bash
npm install
npx playwright install chromium

# Rebuild the ready-to-paste prompts (tasks/*/prompt.txt) after changing a prompt or input
npm run prompts

# Sanity check: the reference suite passes on the correct build and catches all 4 bugs
npm run test:reference

# Score a tool's output (after saving it in submissions/<tool>/)
npm run eval -- --tool copilot --task 01-generate-tests
npm run eval -- --tool copilot --task 02-fix-failing-test

# Rebuild results/auto-summary.md
npm run report

# Look at the app yourself (APP_VARIANT picks the build)
npm run serve                                   # correct build on http://localhost:4321
APP_VARIANT=bug-4-toggle-stuck npm run serve    # macOS/Linux; on Windows PowerShell: $env:APP_VARIANT="bug-4-toggle-stuck"; npm run serve
```

## Repository layout

```text
app/                  Demo login page; scripts/serve.mjs injects the build variant
reference/            Reference suite and fix, proving each bug is catchable
tasks/<task>/         Prompt, inputs, expectations (task.json) and answer keys
submissions/<tool>/   Each tool's unedited output
results/              Scores (manual) and auto-scored runs
scripts/              serve, eval and report scripts (Node, no extra dependencies)
RUBRIC.md             Scoring criteria
```

## About

Built by Milos Marunic, QA engineer with 9 years in manual and automated testing (Playwright + TypeScript). [LinkedIn](https://www.linkedin.com/in/milos-marunic)

Built with AI assistance (Claude): the harness, and first drafts of the scores and findings. I ran the tools myself and reviewed every score and finding before publishing.
