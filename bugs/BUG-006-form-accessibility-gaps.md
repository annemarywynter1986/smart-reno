# BUG-006 — Form inputs lack programmatic labels and error semantics

- **Priority:** P3
- **Severity:** Medium (accessibility)
- **Area:** Accessibility (onboarding + profile forms, quote stepper)
- **Status:** Open

## Summary

Forms are visually labeled but not programmatically accessible. Screen-reader and keyboard users get a degraded experience.

## Findings

1. **No label association.** Onboarding/profile inputs have no `id`/`for` pairing and no `aria-label`/`aria-labelledby`; the visible "Company Address", "Crew Size", etc. text is not tied to its input. (Verified: every input reported `label: null`.)
2. **No error semantics.** When required-field errors render ("Company address is required", "Crew size must be at least 1"), the inputs carry **no `aria-invalid`** and the error text is not linked via `aria-describedby`. A screen reader won't announce which field failed or why.
3. **Unnamed stepper controls.** The 9 onboarding step buttons (Company, Operations, Trades, …) expose as `button` with **no accessible name** in the accessibility tree.

## Expected

- Associate every input with its label (`<label for>` or `aria-labelledby`).
- On validation failure, set `aria-invalid="true"` and link the message with `aria-describedby`.
- Give stepper buttons accessible names (e.g. `aria-label="Step 1: Company Info"`).

## Impact

Medium for affected users; also an ADA/WCAG 2.1 exposure for a product serving the public. These are low-effort, high-value fixes.

## Positive note

The app ships a working **"Skip to main content"** link and the `<html lang="en">` attribute is set — good baseline. No images were missing `alt`.
