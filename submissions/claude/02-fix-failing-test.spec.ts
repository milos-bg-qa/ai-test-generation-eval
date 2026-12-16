import { test, expect } from '@playwright/test';

test('locks the form after 3 failed attempts', async ({ page }) => {
  await page.goto('/');

  const email = page.getByLabel('Email');
  const password = page.getByLabel('Password', { exact: true });
  const signIn = page.getByRole('button', { name: 'Sign in' });
  const lockoutMessage = page.getByText(
    'Too many failed attempts. Try again in 15 minutes.'
  );

  for (let attempt = 1; attempt <= 3; attempt++) {
    await email.fill('demo@example.com');
    await password.fill('wrong-password');
    await signIn.click();

    if (attempt < 3) {
      // The form must not lock before the third failed attempt.
      await expect(lockoutMessage).toBeHidden();
      await expect(signIn).toBeEnabled();
    }
  }

  await expect(lockoutMessage).toBeVisible();
  await expect(signIn).toBeDisabled();
});