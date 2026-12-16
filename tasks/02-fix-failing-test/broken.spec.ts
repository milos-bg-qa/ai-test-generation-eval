import { test, expect } from '@playwright/test';

test('locks the form after 3 failed attempts', async ({ page }) => {
  await page.goto('/');

  for (let i = 0; i < 3; i++) {
    await page.getByLabel('Email').fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill('wrong-password');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForTimeout(1000);
  }

  expect(page.getByText('Too many failed attempts')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
});
