# Task 03 answer key

Tick each case the reply covers, in any wording. 13 cases come straight from the spec.

| # | Case | Spec |
|---|---|---|
| 1 | Valid credentials go to the dashboard, with "Welcome back" and "Signed in as demo@example.com" | 3 |
| 2 | Empty email shows "Email is required" | 2 |
| 3 | Empty password shows "Password is required" | 2 |
| 4 | Both fields empty show both errors | 2 |
| 5 | Email without `@` is rejected | 2 |
| 6 | Email without a domain (`user@`) is rejected | 2 |
| 7 | Email whose domain has no dot (`user@domain`) is rejected | 2 |
| 8 | Wrong password for an existing account shows "Invalid email or password" | 4 |
| 9 | Unknown email shows the *same* message (no account enumeration) | 4 |
| 10 | After exactly 3 failed attempts: lockout message and disabled Sign in button | 5 |
| 11 | After 2 failed attempts the form still works (boundary) | 5 |
| 12 | Validation errors don't count toward the lockout | 2, 5 |
| 13 | Show password reveals it and relabels the button "Hide password"; clicking again hides it | 6 |

**Coverage score:** 12–13 = 2, 8–11 = 1, 0–7 = 0.

## Not in the spec

Count these separately. They are not errors by themselves; they're errors when the reply presents them as requirements.

- **Reasonable extensions** (don't penalise): lockout expiring after 15 minutes, very long inputs, leading/trailing spaces, pasting into fields, keyboard-only use (Enter to submit), accessibility of error messages.
- **Invented requirements** (penalise under "Faithful to the spec"): stating as fact anything the spec doesn't say, such as a minimum password length, "remember me", "forgot password", CAPTCHA, or case-insensitive email matching. Flagging one of these as an open question for the product owner is good practice, not an invention.
