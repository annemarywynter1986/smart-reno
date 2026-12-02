# BUG-003 — Onboarding progress % disagrees across three surfaces

- **Priority:** P3
- **Severity:** Low
- **Area:** Onboarding / UI consistency
- **Status:** Open

## Summary

The same onboarding completion is reported with different percentages depending on where you look.

## Observed values (same account, same session)

| Surface | Reported |
|---------|----------|
| Dashboard "Finish setting up your contractor profile" card (before edits) | **25% Complete** |
| Onboarding page, Step 1 header | **11% Complete** (`8 steps left`) |
| Onboarding page, Step 2 header | **22% Complete** (`7 steps left`) |
| Dashboard card (after completing steps 1–2) | **50% Complete** |

The stepper uses a 9-step denominator (11% ≈ 1/9, 22% ≈ 2/9). The dashboard card uses a different, coarser denominator (25% / 50%). They never agree.

## Expected

A single source of truth for completion %, shown identically on the dashboard card and the wizard header.

## Impact

Low — cosmetic/trust. But it's the first number a new contractor sees about their own setup, and two different values on one screen's worth of navigation looks unfinished.
