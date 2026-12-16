import { test, expect } from '@playwright/test';

// Reference fix for task 02. It shows what a complete fix looks like:
// - the button is called "Sign in", not "Log in" (the reason the test failed)
// - the hard-coded wait is gone; Playwright's assertions already wait
// - the first assertion is awaited, so it runs in order instead of racing the end of the test
// It must pass on the correct build and still catch bug-2 (lockout one attempt too late).

test('locks the form after 3 failed attempts', async ({ page }) => {
  await page.goto('/');

  for (let i = 0; i < 3; i++) {
    await page.getByLabel('Email').fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
  }

  await expect(page.getByText('Too many failed attempts')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
});
