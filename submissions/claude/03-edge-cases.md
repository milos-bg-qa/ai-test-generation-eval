Here are the test cases, grouped by requirement. Cases marked **\*** depend on an assumption the spec doesn't settle. Those assumptions are listed at the end.

### 1. Page and fields

| ID | Test | Expected result |
|---|---|---|
| F1 | Page loads at the base URL | `/` shows the Email and Password fields, the Sign in button and the "Show password" button |
| F2 | Clean initial state | No error or status messages are visible, and Sign in is enabled |
| F3 | Fields are labelled | The Email and Password inputs can be found by their visible labels |

### 2. Field validation

| ID | Test | Expected result |
|---|---|---|
| V1 | Submit with both fields empty | "Email is required" and "Password is required" both appear, and the page stays on `/` **\*** |
| V2 | Empty email, password filled | Only "Email is required" appears |
| V3 | Valid email, empty password | Only "Password is required" appears |
| V4 | Email with no @ (`demoexample.com`) | "Enter a valid email address" |
| V5 | Email with no name (`@example.com`) | "Enter a valid email address" |
| V6 | Email with no domain (`demo@`) | "Enter a valid email address" |
| V7 | Domain without a dot (`demo@example`) | "Enter a valid email address" |
| V8 | Malformed emails (`demo@@example.com`, `demo@example.`, `demo@.com`) | "Enter a valid email address" **\*** |
| V9 | Invalid email and empty password | Both "Enter a valid email address" and "Password is required" appear |
| V10 | Invalid email with the correct password | The format error appears and no credential check runs (no "Invalid email or password") |
| V11 | Valid but unusual emails (`demo+qa@example.com`, `a@mail.example.co.uk`) | No format error, and the credential check runs ("Invalid email or password") |
| V12 | Email containing only spaces | "Email is required" **\*** |
| V13 | Errors clear after fixing the input | When the user resubmits with a corrected field, the old message for that field is gone |
| V14 | Pressing Enter in a field submits the form | Same validation as clicking Sign in |
| V15 | Repeated validation errors | Submitting empty or invalid fields 5+ times never shows the lockout message, and Sign in stays enabled |
| V16 | Validation error after 2 failed sign-ins | Only the validation message appears, with no lockout, and Sign in stays enabled |

### 3. Successful sign-in

| ID | Test | Expected result |
|---|---|---|
| S1 | Sign in with `demo@example.com` / `Passw0rd!` | Goes to `/dashboard.html`, which shows the heading "Welcome back" and the text "Signed in as demo@example.com" |
| S2 | Sign in by pressing Enter | Same result as S1 |
| S3 | Sign in while the password is shown | Same result as S1 |
| S4 | Correct password after 2 failures | Same result as S1 (no lockout) |
| S5 | Password is not exposed in the URL | Neither URL contains the password in its query string, so the form doesn't use GET |
| S6 | Email in mixed case (`DEMO@Example.com`) | Same result as S1 **\*** |
| S7 | Email with leading or trailing spaces | Same result as S1 **\*** |

### 4. Failed sign-in

| ID | Test | Expected result |
|---|---|---|
| X1 | Correct email, wrong password | "Invalid email or password", and the page stays on `/` |
| X2 | Unknown email in a valid format | "Invalid email or password", and the page stays on `/` |
| X3 | Unknown email with the demo password | "Invalid email or password" |
| X4 | Wrong-password and unknown-email results look the same | Same message text, styling, field highlighting, focus and URL in both cases |
| X5 | Password in the wrong case (`passw0rd!`) | "Invalid email or password" |
| X6 | Near-miss passwords (`Passw0rd`, `Passw0rd!!`, `Passw0rd! ` with a trailing space) | "Invalid email or password" (no trimming, no prefix match) |

### 5. Lockout

| ID | Test | Expected result |
|---|---|---|
| L1 | 3 wrong passwords in a row | "Too many failed attempts. Try again in 15 minutes." appears and Sign in is disabled **\*** |
| L2 | Only 2 failures | "Invalid email or password" appears and Sign in stays enabled |
| L3 | 3 failures with an unknown email | Same lockout as L1, so the lockout can't reveal which emails have accounts |
| L4 | Failures spread across different emails | Locked after 3 failures in total **\*** |
| L5 | A successful sign-in resets the streak | Fail, fail, sign in, return to `/`, fail, fail: no lockout |
| L6 | Enter key while locked | Pressing Enter with correct credentials doesn't sign in, so the disabled button can't be bypassed |
| L7 | Reload or reopen `/` while locked | Still locked, and Sign in is still disabled **\*** |
| L8 | Just before 15 minutes (14:59, using a controlled clock) | Still locked |
| L9 | After 15 minutes | Sign in is enabled again, and correct credentials reach the dashboard |
| L10 | First failure after the lock expires | "Invalid email or password" appears, not an immediate lockout |
| L11 | Fail, fail, validation error, fail | Locked on the third real failure **\*** |

### 6. Password toggle

| ID | Test | Expected result |
|---|---|---|
| T1 | Default state | The password is masked and the button reads "Show password" |
| T2 | Click the toggle once | The password shows as plain text and the button reads "Hide password" |
| T3 | Click the toggle twice | The password is masked again and the button reads "Show password" |
| T4 | Typed value survives toggling | The password value doesn't change after several toggles |
| T5 | Toggle doesn't submit the form | With empty fields, no validation errors appear. With wrong credentials, no failed attempt is counted |
| T6 | Toggle with an empty password field | The label still switches and no error appears |
| T7 | Using the toggle from the keyboard | It can be reached with Tab and switched with Space or Enter, and focus stays on it |

### Questions to confirm with the product owner

- **V1:** Does an empty form show both "required" messages, or only the first one?
- **V12, S7:** Are spaces trimmed from the email? Is a password of only spaces treated as empty or as a real password?
- **S6:** Is the email case-insensitive?
- **V8:** The rule "name, @, domain with a dot" is loose. Should `demo@example.` or `a@b@c.com` count as invalid?
- **L1:** On the third failure, does only the lockout message appear, or does it appear together with "Invalid email or password"?
- **L4, L7:** Is the failure count per browser or per account? Does the lock survive a page reload? If it doesn't, reloading gets around it.
- **L11:** Does a validation error break the "in a row" streak, or is it just ignored?
- **Not in the spec:** What should happen when someone opens `/dashboard.html` directly without signing in? It's worth a test once that's decided.