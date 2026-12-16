# Submissions

One folder per tool. Each file is the tool's output **exactly as returned**, so anyone can re-run the scoring.

| Task | Save the code as | Save the full reply as |
|---|---|---|
| 01 Generate tests | `01-generate-tests.spec.ts` | `01-generate-tests.md` |
| 02 Fix failing test | `02-fix-failing-test.spec.ts` | `02-fix-failing-test.md` |
| 03 Design test cases | – | `03-edge-cases.md` |
| 04 Diagnose failure | – | `04-debug-from-log.md` |

[`copilot-locator-fix/`](copilot-locator-fix/) is not a tool: it's a secondary analysis of Copilot's task 01 output with one locator repaired, explained in its own README.

To add another tool, create a new folder (for example `submissions/cursor/`) and pass its name to `npm run eval -- --tool cursor --task 01-generate-tests`.
