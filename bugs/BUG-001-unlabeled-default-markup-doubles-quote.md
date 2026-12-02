# BUG-001 — Quote subtotal silently doubles when no markup multiplier is selected

- **Priority:** P2
- **Severity:** High (affects the price a client sees)
- **Area:** Quotes / pricing
- **Status:** Open — needs product confirmation of intended default
- **URL:** `/contractor/quotes/new` → `/contractor/estimates/{id}`

## Summary

In the New Quote builder, the **Markup Multiplier** dropdown is empty by default, yet the client-facing **Subtotal (with markup)** comes out at **2× the entered cost basis**. There is no visible indication that a markup was applied, so a contractor can reasonably believe the client sees the cost they typed in.

## Steps to reproduce

1. Dashboard → **New Quote** → **Create Blank Quote**.
2. **Add Line Item**. Enter: Qty `3`, Materials `$100`, Labor `$50`.
3. Click out of the fields to recalculate.
4. Read the item row, the Subtotal, and the Internal Profit Analysis.

## Actual

- **LINE COST:** `$450.00`  (correct: 3 × (100 + 50))
- **Subtotal (with markup):** `$900.00`  ← exactly 2× the cost basis
- NJ tax (6.625%) applied on $900 → `$59.63`
- **Total:** `$959.63`
- Internal Profit Analysis: Materials $300, Labor $150, **Gross Profit $450, Gross Margin 50.0%** (i.e. the system is treating the entered amounts as cost and adding a 100% / 2× markup)

### The multiplier displayed does not match the markup applied

The behavior was **inconsistent across two runs**, which is itself the problem:

- **Run 1 (first session):** Markup Multiplier dropdown was **blank**, subtotal `$900.00`.
- **Run 2 (evidence shot):** Markup Multiplier auto-showed **"20% (1.20×)"** — yet the subtotal was **still `$900.00`**.

$450 × 1.20 = **$540**, not $900. The effective multiplier is exactly **2.0×** regardless of what the field shows. So the number in the Markup Multiplier control is not the number actually used to compute the client price. Changing the dropdown value did not change the $900 subtotal in the brief check performed. Whatever the intended default, **the displayed multiplier and the computed subtotal must agree**, and right now they don't.

## Expected

One of:
- With **no** markup multiplier selected, Subtotal should equal the line-item sum (`$450.00`, 1× / no markup); **or**
- If a default markup is intended, the Markup Multiplier field should **show** the applied value (e.g. "2.0×") rather than appearing empty, so the contractor sees that the client price is double their cost.

The current state — a blank multiplier field producing a 2× client price — is the dangerous combination: the markup is real but invisible.

## Impact

This is the money path. A contractor who reads "LINE COST $450" and sends the quote may be surprised the client was billed $900 (+ tax), or — worse in the other direction — may not understand their own margin. Silent price transformations on a quoting tool erode trust fast.

## Notes

- Negative quantity *is* correctly clamped (see BUG-002 for the fields that aren't).
- Could not confirm whether the 2× is a hard-coded placeholder default or a config value; filing as "confirm intended behavior" rather than asserting a pure math error.

## Regression guard

`tests/smoke/quote.smoke.spec.ts` → `subtotal equals line-item sum when no markup multiplier is chosen (BUG-001)` (`test.fixme`). Re-enable once fixed.
