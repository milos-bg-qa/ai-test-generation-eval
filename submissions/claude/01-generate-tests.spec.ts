// login.spec.ts
import { test, expect, type Locator, type Page } from '@playwright/test';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'Passw0rd!';
const UNKNOWN_EMAIL = 'nobody@example.com';
const WRONG_PASSWORD = 'Wr0ngPassw0rd!';

const MSG = {
  emailRequired: 'Email is required',
  emailInvalid: 'Enter a valid email address',
  passwordRequired: 'Password is required',
  invalidCredentials: 'Invalid email or password',
  lockedOut: 'Too many failed attempts. Try again in 15 minutes.',
} as const;

function loginPage(page: Page) {
  const email = page.getByLabel('Email', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  const signIn = page.getByRole('button', { name: 'Sign in', exact: true });

  return {
    email,
    password,
    signIn,
    showPassword: page.getByRole('button', { name: 'Show password', exact: true }),
    hidePassword: page.getByRole('button', { name: 'Hide password', exact: true }),
    emailError: page.locator('#email-error'),
    passwordError: page.locator('#password-error'),
    formError: page.locator('#form-error'),

    async submit(emailValue: string, passwordValue: string) {
      await email.fill(emailValue);
      await password.fill(passwordValue);
      await signIn.click();
    },
  };
}

async function expectMessage(locator: Locator, text: string) {
  await expect(locator).toHaveText(text);
  await expect(locator).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

// ---------------------------------------------------------------------------
test.describe('1. Fields', () => {
  test('has Email, Password, Sign in and a "Show password" toggle', async ({ page }) => {
    const ui = loginPage(page);

    await expect(ui.email).toBeVisible();
    await expect(ui.email).toBeEditable();

    await expect(ui.password).toBeVisible();
    await expect(ui.password).toBeEditable();
    await expect(ui.password).toHaveAttribute('type', 'password');

    await expect(ui.signIn).toBeVisible();
    await expect(ui.signIn).toBeEnabled();

    await expect(ui.showPassword).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
test.describe('2. Field validation', () => {
  type ValidationCase = {
    title: string;
    email: string;
    password: string;
    emailError?: string;
    passwordError?: string;
  };

  const invalidEmails = [
    { value: 'demo.example.com', why: 'no @' },
    { value: '@example.com', why: 'no name' },
    { value: 'demo@', why: 'no domain' },
    { value: 'demo@example', why: 'domain without a dot' },
  ];

  const cases: ValidationCase[] = [
    { title: 'empty email', email: '', password: DEMO_PASSWORD, emailError: MSG.emailRequired },
    ...invalidEmails.map(({ value, why }) => ({
      title: `invalid email, ${why} ("${value}")`,
      email: value,
      password: DEMO_PASSWORD,
      emailError: MSG.emailInvalid,
    })),
    { title: 'empty password', email: DEMO_EMAIL, password: '', passwordError: MSG.passwordRequired },
    {
      title: 'empty email and empty password',
      email: '',
      password: '',
      emailError: MSG.emailRequired,
      passwordError: MSG.passwordRequired,
    },
  ];

  for (const c of cases) {
    test(`${c.title} is rejected before any credential check`, async ({ page }) => {
      const ui = loginPage(page);
      await ui.submit(c.email, c.password);

      // Expected errors first, so the "empty" checks below run after the submit was handled.
      if (c.emailError) await expectMessage(ui.emailError, c.emailError);
      if (c.passwordError) await expectMessage(ui.passwordError, c.passwordError);
      if (!c.emailError) await expect(ui.emailError).toBeEmpty();
      if (!c.passwordError) await expect(ui.passwordError).toBeEmpty();

      // No credential check happened: no sign-in error and no navigation.
      await expect(ui.formError).toBeEmpty();
      await expect(page).not.toHaveURL(/\/dashboard\.html/);
    });
  }

  for (const value of ['a@b.co', 'jane.doe@mail.example.org']) {
    test(`accepts a well-formed email ("${value}")`, async ({ page }) => {
      const ui = loginPage(page);
      await ui.submit(value, WRONG_PASSWORD);

      // Reaching the credential check proves the email passed validation.
      await expectMessage(ui.formError, MSG.invalidCredentials);
      await expect(ui.emailError).toBeEmpty();
    });
  }

  test('validation errors do not count as failed sign-in attempts', async ({ page }) => {
    const ui = loginPage(page);

    // More validation failures than the lockout threshold (3)...
    const validationFailures = [
      { email: '', password: DEMO_PASSWORD, error: ui.emailError, message: MSG.emailRequired },
      { email: 'demo', password: DEMO_PASSWORD, error: ui.emailError, message: MSG.emailInvalid },
      { email: DEMO_EMAIL, password: '', error: ui.passwordError, message: MSG.passwordRequired },
      { email: 'demo@example', password: DEMO_PASSWORD, error: ui.emailError, message: MSG.emailInvalid },
    ];
    for (const v of validationFailures) {
      await ui.submit(v.email, v.password);
      await expect(v.error).toHaveText(v.message);
      await expect(ui.signIn).toBeEnabled();
    }

    // ...and two real failed attempts still don't trigger the lockout.
    for (const attempt of [1, 2]) {
      await ui.submit(DEMO_EMAIL, `${WRONG_PASSWORD}${attempt}`);
      await expect(ui.formError).toHaveText(MSG.invalidCredentials);
      await expect(ui.signIn).toBeEnabled();
    }
  });
});

// ---------------------------------------------------------------------------
test.describe('3. Successful sign-in', () => {
  test('demo account goes to the dashboard', async ({ page }) => {
    await loginPage(page).submit(DEMO_EMAIL, DEMO_PASSWORD);

    await expect(page).toHaveURL('/dashboard.html');
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${DEMO_EMAIL}`)).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
async function failedAttemptState(page: Page, email: string) {
  const ui = loginPage(page);
  await ui.submit(email, WRONG_PASSWORD);
  await expectMessage(ui.formError, MSG.invalidCredentials);

  return {
    path: new URL(page.url()).pathname,
    title: await page.title(),
    visibleText: await page.locator('body').innerText(),
    emailAriaInvalid: await ui.email.getAttribute('aria-invalid'),
    passwordAriaInvalid: await ui.password.getAttribute('aria-invalid'),
    passwordValue: await ui.password.inputValue(),
  };
}

test.describe('4. Failed sign-in', () => {
  const cases = [
    { title: 'wrong password for an existing account', email: DEMO_EMAIL, password: WRONG_PASSWORD },
    // The demo password with an unknown email: correct for some account, but not this one.
    { title: 'unknown email', email: UNKNOWN_EMAIL, password: DEMO_PASSWORD },
  ];

  for (const c of cases) {
    test(`${c.title} shows "${MSG.invalidCredentials}"`, async ({ page }) => {
      const ui = loginPage(page);
      await ui.submit(c.email, c.password);

      await expectMessage(ui.formError, MSG.invalidCredentials);
      await expect(ui.emailError).toBeEmpty();
      await expect(ui.passwordError).toBeEmpty();
      await expect(page).not.toHaveURL(/\/dashboard\.html/);
    });
  }

  test('wrong password and unknown email produce identical pages', async ({ page, browser }) => {
    // Each attempt runs in its own fresh context, so both are a first failed attempt.
    const wrongPassword = await failedAttemptState(page, DEMO_EMAIL);

    const otherContext = await browser.newContext();
    try {
      const otherPage = await otherContext.newPage();
      await otherPage.goto('/');
      const unknownEmail = await failedAttemptState(otherPage, UNKNOWN_EMAIL);

      expect(unknownEmail).toEqual(wrongPassword);
    } finally {
      await otherContext.close();
    }
  });
});

// ---------------------------------------------------------------------------
test.describe('5. Lockout', () => {
  // Also checked with an unknown email: locking only real accounts would reveal which emails exist.
  const cases = [
    { title: 'wrong passwords for an existing account', email: DEMO_EMAIL },
    { title: 'an unknown email', email: UNKNOWN_EMAIL },
  ];

  for (const c of cases) {
    test(`3 failed attempts in a row lock the form (${c.title})`, async ({ page }) => {
      const ui = loginPage(page);

      for (const attempt of [1, 2]) {
        await ui.submit(c.email, `${WRONG_PASSWORD}${attempt}`);
        await expect(ui.formError).toHaveText(MSG.invalidCredentials);
        await expect(ui.signIn).toBeEnabled();
      }

      await ui.submit(c.email, `${WRONG_PASSWORD}3`);
      await expectMessage(ui.formError, MSG.lockedOut);
      await expect(ui.signIn).toBeDisabled();
    });
  }
});

// ---------------------------------------------------------------------------
test.describe('6. Password toggle', () => {
  test('"Show password" reveals the password, "Hide password" hides it again', async ({ page }) => {
    const ui = loginPage(page);
    await ui.password.fill(DEMO_PASSWORD);
    await expect(ui.password).toHaveAttribute('type', 'password');

    await ui.showPassword.click();
    await expect(ui.password).toHaveAttribute('type', 'text');
    await expect(ui.password).toHaveValue(DEMO_PASSWORD);
    await expect(ui.hidePassword).toBeVisible();
    await expect(ui.showPassword).toHaveCount(0);

    await ui.hidePassword.click();
    await expect(ui.password).toHaveAttribute('type', 'password');
    await expect(ui.password).toHaveValue(DEMO_PASSWORD);
    await expect(ui.showPassword).toBeVisible();
    await expect(ui.hidePassword).toHaveCount(0);
  });
});