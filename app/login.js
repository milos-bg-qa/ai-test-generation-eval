// Demo login page. Correct behaviour is defined in tasks/shared/login-spec.md.
//
// scripts/serve.mjs injects window.APP_VARIANT into every page.
// "good" is the correct build; each "bug-*" variant switches on exactly one seeded defect,
// so a test suite's quality can be measured by which defects it catches.
(() => {
  const variant = window.APP_VARIANT || 'good';
  const isVariant = (name) => variant === name;

  const VALID_USER = { email: 'demo@example.com', password: 'Passw0rd!' };

  // bug-2: the lockout triggers one attempt too late.
  const MAX_FAILED_ATTEMPTS = isVariant('bug-2-lockout-off-by-one') ? 4 : 3;

  // bug-1: the weak pattern accepts "user@" and "user@domain".
  const EMAIL_PATTERN = isVariant('bug-1-weak-email-validation')
    ? /^\S+@\S*$/
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const form = document.getElementById('login-form');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');
  const formError = document.getElementById('form-error');
  const signInButton = document.getElementById('sign-in');
  const toggle = document.getElementById('toggle-password');

  let failedAttempts = 0;

  toggle.addEventListener('click', () => {
    const willShow = password.type === 'password';
    // bug-4: once shown, the password can never be hidden again.
    if (isVariant('bug-4-toggle-stuck') && !willShow) return;
    password.type = willShow ? 'text' : 'password';
    toggle.textContent = willShow ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', willShow ? 'Hide password' : 'Show password');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) return;

    emailError.textContent = '';
    passwordError.textContent = '';
    formError.textContent = '';

    // Field validation runs first and does not count as a sign-in attempt.
    let valid = true;
    if (!email.value) {
      emailError.textContent = 'Email is required';
      valid = false;
    } else if (!EMAIL_PATTERN.test(email.value)) {
      emailError.textContent = 'Enter a valid email address';
      valid = false;
    }
    if (!password.value) {
      passwordError.textContent = 'Password is required';
      valid = false;
    }
    if (!valid) return;

    if (email.value === VALID_USER.email && password.value === VALID_USER.password) {
      sessionStorage.setItem('signedInAs', email.value);
      window.location.assign('/dashboard.html');
      return;
    }

    failedAttempts += 1;
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      formError.textContent = 'Too many failed attempts. Try again in 15 minutes.';
      signInButton.disabled = true;
      return;
    }

    // bug-3: the message reveals whether the email has an account.
    if (isVariant('bug-3-account-enumeration')) {
      formError.textContent = email.value === VALID_USER.email
        ? 'Incorrect password'
        : 'No account found for this email';
    } else {
      formError.textContent = 'Invalid email or password';
    }
  });
})();
