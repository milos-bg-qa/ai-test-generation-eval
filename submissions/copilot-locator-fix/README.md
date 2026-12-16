# Copilot, task 01, with one locator repaired (secondary analysis)

**This is not Copilot's score.** Copilot's official result is in [`../copilot/`](../copilot/): its suite fails on the correct build, so it scores 0 bugs caught.

Every one of Copilot's 4 tests failed for the same reason: `getByLabel('Password')` also matches the "Show password" toggle (its `aria-label` contains "password"), so Playwright throws a strict mode violation.

This copy changes exactly that and nothing else: the 4 occurrences of `getByLabel('Password')` became `getByLabel('Password', { exact: true })`. It answers one question: *apart from that locator, would Copilot's tests have caught the bugs?*

Result: passes on the correct build and catches **3 of 4** seeded bugs. It misses `bug-1-weak-email-validation`, because its only invalid email is `not-an-email`, which the broken validation also rejects.

To reproduce:

```bash
npm run eval -- --tool copilot-locator-fix --task 01-generate-tests
```
