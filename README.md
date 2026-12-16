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

<!-- Fill this in after the runs: copy the totals from results/scores.md. -->

| Task | GitHub Copilot | Claude |
|---|---|---|
| 01 Generate tests (bugs caught) | – /10 (–/4) | – /10 (–/4) |
| 02 Fix failing test | – /10 | – /10 |
| 03 Design test cases | – /10 | – /10 |
| 04 Diagnose failure | – /10 | – /10 |
| **Total** | **– /40** | **– /40** |

Full scores: [results/scores.md](results/scores.md) · Auto-scored runs: [results/auto-summary.md](results/auto-summary.md) · Raw outputs: [submissions/](submissions/)

## Findings

<!--
Write 3–5 findings in your own words once you've scored the runs. Be specific:
- Which seeded bug did each tool miss, and why? (e.g. tested "invalid-email" but never "user@")
- Did any fix in task 02 make the test pass by weakening it?
- Did a tool invent a selector, message, API option or requirement?
- What would you tell a team that wants to rely on AI-generated tests?
-->

## Method notes

- **No contamination.** The tools only see the prompt, the spec and the page's HTML, in a fresh chat per task. They never see this repo, because the app's JavaScript contains the seeded bugs and the answer keys live here.
- **Same prompt for every tool**, and outputs saved **unedited** in [`submissions/`](submissions/), so anyone can re-run the scoring.
- **A catch only counts if the suite passes on the correct build.** A suite that fails everywhere hasn't caught anything.
- **Real errors only.** The error output in tasks 02 and 04 is genuine output from running those tests.
- **Limitations:** one small app, one run per tool (LLM output varies between runs), and a single person scoring the manual criteria.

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

The harness was built with AI assistance (Claude) and validated with the reference suite. The tool runs, scores and findings are my own.
