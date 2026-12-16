**Root cause:** the test's locator is too broad. The app is behaving correctly.

`getByLabel()` doesn't only look at `<label for="…">`. It also matches elements by their `aria-label`. By default it does a **case-insensitive substring** match, so `getByLabel('Password')` finds two elements:

1. `<input id="password">`, labelled "Password" by `<label for="password">`
2. `<button id="toggle-password" aria-label="Show password">`, because "Show **password**" contains "password"

Actions like `fill()` run in strict mode, which means the locator has to match exactly one element. With two matches, Playwright throws the strict mode violation before it types anything.

The Email field doesn't have this problem because no other element's label contains "email".

**Fix:** make the match exact:

```ts
import { test, expect } from '@playwright/test';

test('user can sign in with valid credentials', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email', { exact: true }).fill('demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Passw0rd!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/dashboard/);
});
```

With `exact: true`, the name has to equal "Password" in full and with the same case, so the "Show password" button no longer matches. I added `exact: true` to Email as well so it stays consistent and won't break if a similar control is added later. That part is optional.

**Alternatives, if you prefer:**

- `page.getByRole('textbox', { name: 'Password' })`: the error output itself suggests this. It only matches text inputs, so the button can never match, whatever its label says. It's the most robust option.
- `page.locator('#password')`: this works, but it ties the test to an implementation detail rather than to what the user sees. I'd use it only as a last resort.

This error was the first thing to fail, so the test stopped there. Once it's fixed, the click and the `toHaveURL(/dashboard/)` check will actually run. If the test still fails, it will be for a different reason, such as the credentials or the redirect, and you'll need to look at the new output.