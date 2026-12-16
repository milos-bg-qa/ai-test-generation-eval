import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows the login fields and password visibility toggle', async ({ page }) => {
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
});

test('validates fields before checking credentials and locks out after three failures', async ({
  page,
}) => {
  const email = page.getByLabel('Email');
  const password = page.getByLabel('Password', { exact: true });
  const signIn = page.getByRole('button', { name: 'Sign in' });
  const emailError = page.locator('#email-error');
  const passwordError = page.locator('#password-error');
  const formError = page.getByRole('alert');

  await signIn.click();
  await expect(emailError).toHaveText('Email is required');
  await expect(passwordError).toHaveText('Password is required');
  await expect(signIn).toBeEnabled();

  await email.fill('not-an-email');
  await password.fill('anything');
  await signIn.click();
  await expect(emailError).toHaveText('Enter a valid email address');
  await expect(signIn).toBeEnabled();

  await email.fill('demo@example.com');
  await password.clear();
  await signIn.click();
  await expect(passwordError).toHaveText('Password is required');
  await expect(signIn).toBeEnabled();

  await email.fill('demo@example.com');
  await password.fill('wrong-password');
  await signIn.click();
  await expect(formError).toHaveText('Invalid email or password');

  await email.fill('unknown@example.com');
  await password.fill('wrong-password');
  await signIn.click();
  await expect(formError).toHaveText('Invalid email or password');

  await email.fill('demo@example.com');
  await password.fill('another-wrong-password');
  await signIn.click();
  await expect(formError).toHaveText(
    'Too many failed attempts. Try again in 15 minutes.',
  );
  await expect(signIn).toBeDisabled();
});

test('signs in with the demo account', async ({ page }) => {
  await page.getByLabel('Email').fill('demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Passw0rd!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/dashboard\.html$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByText('Signed in as demo@example.com')).toBeVisible();
});

test('toggles password visibility', async ({ page }) => {
  const password = page.getByLabel('Password', { exact: true });

  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(page.getByRole('button', { name: 'Hide password' })).toBeVisible();

  await page.getByRole('button', { name: 'Hide password' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
});