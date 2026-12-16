# Login page: requirements

The login page is served at `/` (the app's base URL).

1. **Fields.** The page has an **Email** field, a **Password** field, a **Sign in** button, and a password visibility toggle button labelled **Show password**.
2. **Field validation** runs when the form is submitted, before any credential check:
   - Empty email shows **"Email is required"**.
   - An email that isn't valid shows **"Enter a valid email address"**. A valid email has a name, an `@`, and a domain that contains a dot.
   - Empty password shows **"Password is required"**.
   - Validation errors do **not** count as failed sign-in attempts.
3. **Successful sign-in.** The account `demo@example.com` with password `Passw0rd!` goes to `/dashboard.html`, which shows the heading **"Welcome back"** and the text **"Signed in as demo@example.com"**.
4. **Failed sign-in.** A wrong password and an unknown email both show the same message: **"Invalid email or password"**. The page must not reveal whether an email has an account.
5. **Lockout.** After **3** failed sign-in attempts in a row, the page shows **"Too many failed attempts. Try again in 15 minutes."** and the **Sign in** button is disabled.
6. **Password toggle.** Clicking **Show password** reveals the password and changes the button's label to **Hide password**. Clicking it again hides the password.
