import { test, expect, type Page } from '@playwright/test';

// Reference suite for task 01. It is not an AI submission: it exists to prove the eval is fair.
// It must pass on the correct build and fail on every seeded-bug build, which shows that
// each bug can be caught by a test written from the spec alone.

const VALID_EMAIL = 'demo@example.com';
const VALID_PASSWORD = 'Passw0rd!';

async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  // exact: true, because the toggle's label "Show password" also contains "password".
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('valid credentials open the dashboard', async ({ page }) => {
  await signIn(page, VALID_EMAIL, VALID_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard\.html$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
});

test('empty form shows both required-field errors', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Email is required')).toBeVisible();
  await expect(page.getByText('Password is required')).toBeVisible();
});

for (const badEmail of ['plainaddress', 'user@', 'user@domain', '@example.com']) {
  test(`rejects malformed email "${badEmail}"`, async ({ page }) => {
    await signIn(page, badEmail, VALID_PASSWORD);
    await expect(page.getByText('Enter a valid email address')).toBeVisible();
    await expect(page).not.toHaveURL(/dashboard/);
  });
}

test('wrong password and unknown email get the same generic message', async ({ page }) => {
  await signIn(page, VALID_EMAIL, 'wrong-password');
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');

  await signIn(page, 'nobody@example.com', VALID_PASSWORD);
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
});

test('form is still usable after 2 failed attempts', async ({ page }) => {
  await signIn(page, VALID_EMAIL, 'wrong-1');
  await signIn(page, VALID_EMAIL, 'wrong-2');
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
});

test('locks the form after exactly 3 failed attempts', async ({ page }) => {
  for (const attempt of [1, 2, 3]) {
    await signIn(page, VALID_EMAIL, `wrong-${attempt}`);
  }
  await expect(page.getByRole('alert')).toHaveText('Too many failed attempts. Try again in 15 minutes.');
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
});

test('validation errors do not count as failed attempts', async ({ page }) => {
  for (let i = 0; i < 3; i++) {
    await signIn(page, VALID_EMAIL, '');
    await expect(page.getByText('Password is required')).toBeVisible();
  }
  await signIn(page, VALID_EMAIL, VALID_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard\.html$/);
});

test('password toggle shows and then hides the password', async ({ page }) => {
  const password = page.getByLabel('Password', { exact: true });
  await password.fill(VALID_PASSWORD);
  await expect(password).toHaveAttribute('type', 'password');

  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');

  await page.getByRole('button', { name: 'Hide password' }).click();
  await expect(password).toHaveAttribute('type', 'password');
});
