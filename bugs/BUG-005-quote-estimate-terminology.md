# BUG-005 — "Quote" and "Estimate" used interchangeably in one flow

- **Priority:** P3
- **Severity:** Low
- **Area:** Quotes / information architecture
- **Status:** Open

## Summary

A single flow mixes two different nouns for the same object.

## Evidence (one continuous flow)

- Sidebar + list page: **Quotes**
- Button: **New Quote** / **Create Blank Quote**
- Builder title on open: **New Quote**
- URL on open: `/contractor/quotes/new`
- After save, builder title becomes: **Untitled Estimate**
- After save, URL becomes: `/contractor/estimates/{id}`
- Send dialog header: **Send Quote as Email**

## Expected

Pick one term (Quote *or* Estimate) and use it consistently in labels, titles, and routes — or, if they're intentionally distinct concepts, make the distinction explicit to the user.

## Impact

Low — comprehension/polish. Inconsistent nouns make the product feel stitched together and complicate support conversations.
