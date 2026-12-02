# SmartReno Contractor Portal — Exploratory QA Findings

**Target:** https://smartreno.io/contractor/dashboard (contractor portal, SPA on Supabase)
**Tester:** Anne Mary Wynter
**Date:** 2026-12-02
**Account:** AnneMary Test Assignment (contractor role, fresh/empty data)
**Method:** Manual exploratory session + route sweep across all 31 contractor routes, header controls, the onboarding wizard (step 1), the New Quote builder, chat/concierge, and a 390px mobile pass.

## TL;DR

The portal is in good shape for an early-stage product. **Every route renders, the core flows complete, nothing crashes, and the mobile layout is genuinely well done** (bottom tab bar, no horizontal scroll). The 404 page is clean, and the global search safely escapes HTML input.

Per our priority rule, **nothing here is P1** — a P1 is a defect that blocks the core job (receive bid → quote → win → get paid), and none of these do. The findings are a mix of one money-path clarity issue worth a product decision (BUG-001), input-validation gaps (BUG-002), and polish/consistency items.

## Findings

| ID | Title | Priority | Severity | Area |
|----|-------|----------|----------|------|
| [BUG-001](BUG-001-unlabeled-default-markup-doubles-quote.md) | Quote subtotal silently doubles with no markup multiplier selected | P2 | High | Quotes / money path |
| [BUG-002](BUG-002-onboarding-accepts-invalid-input.md) | Onboarding step 1 accepts invalid data (negative years, huge crew, non-URL, `javascript:` URL) | P2 | Medium | Onboarding / validation |
| [BUG-003](BUG-003-onboarding-progress-inconsistent.md) | Onboarding progress % disagrees across 3 surfaces | P3 | Low | Onboarding / UI |
| [BUG-004](BUG-004-quote-number-changes-on-save.md) | Quote number shown in builder differs from the saved number | P3 | Low | Quotes / UI |
| [BUG-005](BUG-005-quote-estimate-terminology.md) | "Quote" vs "Estimate" terminology is mixed across the same flow | P3 | Low | Quotes / IA |
| [BUG-006](BUG-006-form-accessibility-gaps.md) | Form inputs lack programmatic labels & `aria-invalid`; stepper buttons unnamed | P3 | Medium (a11y) | Accessibility |
| [BUG-007](BUG-007-reserved-route-infinite-loading.md) | `/contractor/login` spins on "Loading profile…" forever | P3 | Low | Routing |

## Observations (not filed as bugs)

- **Concierge AI wording on money.** Asked "How does escrow milestone payment work?", the concierge replied with "**guaranteed funds**" and "**instant release**… no chasing payments or delayed checks!". For an AI speaking about an escrow/payments product, absolute guarantees are a compliance/trust risk. Recommend softening to describe the mechanism, not promise outcomes.
- **Chat quick-questions are homeowner-oriented.** The contractor chat surfaces chips like "Match with a vetted contractor" and "Check my estimate status" — these read as homeowner prompts shown to a contractor. Minor, but worth tailoring per role.
- **Setup modal cadence.** "Connect Your Website Leads" pops on every dashboard load until dismissed; "Remind Me Later" does persist across reloads (good). The dashboard also carries 4 stacked setup banners (insurance, license, lead intake, onboarding) which is a lot of simultaneous nagging for a first session.

## How this maps to the smoke suite

The runnable Playwright smoke suite (`../tests/smoke/`) covers the healthy paths and carries regression guards for BUG-001 and BUG-002 as `test.fixme` — they'll start passing the moment those are fixed, and fail loudly if the behavior regresses further.
