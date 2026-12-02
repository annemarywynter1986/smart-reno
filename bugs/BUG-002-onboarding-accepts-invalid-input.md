# BUG-002 — Onboarding step 1 accepts invalid input and advances

- **Priority:** P2
- **Severity:** Medium
- **Area:** Onboarding / input validation
- **Status:** Open
- **URL:** `/contractor/onboarding` (Step 1 of 9 — Company Info)

## Summary

Step 1 enforces *presence* of required fields but not *validity*. A single character passes as an address, years-in-business accepts a negative number, crew size accepts an 8-digit value, the website field accepts a non-URL, and the social-link fields accept a `javascript:` URL. All of it saves and the wizard advances to step 2. The values then persist to the live **Company Profile**.

## Steps to reproduce

1. Go to `/contractor/onboarding` (Step 1).
2. Company Address: `x`
3. Years in Business: `-3`
4. Crew Size: `99999999`
5. Website: `not a url`
6. Google Business: `javascript:alert(1)`
7. Click **Save & Continue**.
8. Open `/contractor/company-profile` to confirm persistence.

## Actual

- Save succeeds and the wizard moves to **Step 2 of 9 (Operations)**.
- No validation error on any of the six values above.
- All values persist to Company Profile (verified: address `x`, years `-3`, crew `99999999`, website `not a url`, Google Business `javascript:alert(1)`).

## Expected

- **Years in business:** reject negatives; cap at a sane max (e.g. 0–150).
- **Crew size:** cap at a sane max; reject absurd values.
- **Website / social URLs:** validate as `http(s)://` URLs; **reject `javascript:` and other non-http schemes** outright.
- **Address:** minimal sanity (length / format) check.

## Impact

- **Data quality:** garbage flows into matching, the public contractor directory, and client-facing proposals.
- **Security (low, but real):** a stored `javascript:` URL is a stored-XSS vector *if* any surface ever renders these social links as clickable `<a href>` without scheme-checking. On the profile page they were stored but not rendered as live links during this session — so this is "latent," not confirmed exploitable. Worth closing at the input boundary regardless.

## Accessibility note

Error messages ("Company address is required", "Crew size must be at least 1") render as plain text with **no `aria-invalid` on the inputs and no programmatic label association**, so screen-reader users won't reliably hear which field failed. Tracked separately in BUG-006.

## Regression guards

`tests/smoke/onboarding.smoke.spec.ts` → the two `test.fixme` cases (`rejects a negative "years in business"`, `rejects a javascript: URL`). Re-enable once validation lands.
