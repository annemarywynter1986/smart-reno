# smartreno-qa

Playwright smoke suite and exploratory defect reports for the **SmartReno contractor portal** (`smartreno.io/contractor/*`).

The portal is a client-rendered SPA backed by Supabase. This repo gives it a thin, fast **smoke layer** — "does every route render, does the core quote/onboarding flow work, does input get validated" — plus a written record of what an exploratory pass turned up.

> Scope note: this is a smoke/exploratory suite, not a full regression suite. It intentionally stays on healthy paths and a handful of high-value edge cases.

## Layout

```
tests/
  auth.setup.ts              Signs in once (env creds), saves session
  smoke/
    navigation.smoke.spec.ts Every contractor route renders + 404 works
    dashboard.smoke.spec.ts  Widgets, search (incl. XSS smoke), panels
    quote.smoke.spec.ts      Quote builder opens, line-item math, input clamp
    onboarding.smoke.spec.ts Wizard loads, required-field + validation guards
bugs/
  README.md                  Findings summary (start here)
  BUG-00x-*.md               Individual reports
  jira-import.csv            Bulk import
```

## Running

```bash
npm install
npx playwright install chromium

# Credentials are never committed — pass them via env (or a .env you don't commit):
cp .env.example .env            # then edit
export SMARTRENO_EMAIL=...       # the contractor account email
export SMARTRENO_PASSWORD=...    # the portal password

npm run test:smoke               # runs setup (login) + smoke
npm run report                   # open the HTML report
```

## Email-ready report

A self-contained PDF with embedded screenshot evidence is committed at
[`SmartReno-QA-Report.pdf`](SmartReno-QA-Report.pdf) — send it as-is. Rebuild it
after changing findings or evidence:

```bash
npm run report:build   # regenerates report.html + SmartReno-QA-Report.pdf
```

Evidence images live in [`bugs/evidence/`](bugs/evidence/).

## Automation / CI

`.github/workflows/smoke.yml` runs on push, PR, a weekly cron, and manual
dispatch:

- **typecheck** — always.
- **smoke** — only when `SMARTRENO_EMAIL` / `SMARTRENO_PASSWORD` repo secrets are
  set (so forks and credential-less runs stay green); uploads the Playwright
  HTML report as an artifact.
- **report** — on manual dispatch, rebuilds the PDF and publishes it as an
  artifact.

Add the two secrets under *Settings → Secrets and variables → Actions* to turn
the live smoke job on.

## What's covered today

- **Navigation:** all 31 primary contractor routes paint a heading without a crash banner; unknown routes hit the 404 page.
- **Dashboard:** workflow tiles, search no-results + HTML-escaping, notifications/messages panels.
- **Quotes:** blank-quote creation, `line total = qty × (materials + labor)`, negative-quantity clamp.
- **Onboarding:** wizard loads on step 1/9, required-field enforcement.

## Known-failing guards (`test.fixme`)

Two groups of assertions are written but parked as `test.fixme` because they describe current **defects**, not passing behavior. They'll flip to passing when fixed and fail loudly if the behavior regresses further:

- `quote.smoke.spec.ts` → subtotal-vs-markup → **BUG-001** (unlabeled 2× markup)
- `onboarding.smoke.spec.ts` → negative years / `javascript:` URL → **BUG-002** (missing input validation)

See [`bugs/README.md`](bugs/README.md) for the full writeup and priorities.

## Keeping auth working

The sign-in form is reached via the **"Already have an account? Sign in"** toggle on `/partners/apply` (the app reuses the apply screen for login). `auth.setup.ts` drives that toggle with role/label selectors; if the login markup changes, update the three selectors there. `npm run codegen` is the fastest way to recapture them.

## Conventions

- Priorities are honest: **P1 is reserved for a defect that blocks the core job** (receive bid → quote → win → get paid). Everything found so far completes, so nothing is P1.
- One assertion-theme per test; resilient role/label/placeholder selectors over brittle CSS.
