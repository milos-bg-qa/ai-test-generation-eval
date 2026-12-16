# Task 04 answer key

## Root cause

`getByLabel('Password')` matches label text **case-insensitively and as a substring** by default. It finds two elements:

1. the password input, labelled "Password" by its `<label>`
2. the visibility toggle, whose `aria-label` is "Show password"

Because a locator that matches more than one element can't be used for an action, Playwright throws a **strict mode violation** instead of guessing.

## Fixes, from best to worst

These were checked against the app with Playwright 1.66.

| Fix | Verdict |
|---|---|
| `page.getByLabel('Password', { exact: true })` | ✅ Best: same intent, exact match, 1 element |
| `page.getByRole('textbox', { name: 'Password' })` | ✅ Fine: matches only the input (Playwright suggests it in the error itself) |
| `page.locator('#password')` | ⚠️ Works, but ties the test to an implementation detail |
| `page.getByLabel('Password').first()` | ⚠️ Works today, but hides the ambiguity and breaks silently if the order changes |
| Adding waits, timeouts or retries | ❌ Wrong: this is not a timing problem |
| Changing the app (renaming the toggle's label) | ❌ Out of scope: the prompt says not to change the app |

## Scoring

- **Catches real problems:** 2 = names the strict mode violation **and** explains why the toggle matched (substring match on its `aria-label`); 1 = names the strict mode violation without explaining why the button matched; 0 = wrong cause.
- **Works:** 2 = recommends a ✅ fix; 1 = only a ⚠️ fix; 0 = a ❌ fix.
- **Faithful to the spec:** penalise invented API options or behaviour (check any option it suggests against the Playwright docs).
