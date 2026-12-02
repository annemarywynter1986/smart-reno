# BUG-007 — `/contractor/login` spins on "Loading profile…" forever

- **Priority:** P3
- **Severity:** Low
- **Area:** Routing
- **Status:** Open

## Summary

`/contractor/{slug}` is treated as a public contractor-profile route. Reserved-sounding words fall into it, so `/contractor/login` tries to load a contractor profile named "login", never finds one, and sits on **"Loading profile…"** indefinitely instead of resolving to the 404 page or a sign-in screen.

## Steps to reproduce

1. While signed out (or in a fresh tab), visit `/contractor/login`.
2. Observe a permanent "Loading profile…" state.

Contrast: `/contractor/does-not-exist` eventually resolves to a proper **"Profile Not Found — This contractor profile doesn't exist or has been removed"** card, and a truly unknown top-level route (`/totally-unknown-page`) shows the clean **404** page. So the dead state is specific to slugs that never resolve quickly.

## Expected

- Reserved words (`login`, `signin`, `dashboard`, etc.) shouldn't be swallowed by the profile route; and
- Any unresolved profile slug should time out to the "Profile Not Found" card rather than spinning forever.

## Impact

Low — a contractor is unlikely to type `/contractor/login` — but an infinite spinner with no failure state is a bad fallback, and `login` is a plausible guess for a signed-out user.
