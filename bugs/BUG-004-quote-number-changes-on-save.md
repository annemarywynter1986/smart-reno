# BUG-004 — Quote number shown in the builder differs from the saved quote number

- **Priority:** P3
- **Severity:** Low
- **Area:** Quotes / UI
- **Status:** Open

## Summary

The quote builder displays a quote number (`QUOTE #`) before the quote is persisted, but the number it actually saves under is different.

## Steps to reproduce

1. New Quote → Create Blank Quote.
2. Note the `QUOTE #` shown in the summary panel: observed **#8419**.
3. Trigger a save (e.g. open Send Quote, which auto-saves the draft).
4. Note the number now shown on the saved draft: **#5138**.

## Actual

Pre-save number (**#8419**) ≠ persisted number (**#5138**). The pre-save value appears to be a throwaway/random preview.

## Expected

Either reserve the real number up front and keep it, or don't show a number until one is assigned. A contractor should never see two different identifiers for the same document.

## Impact

Low, but confusing if a contractor references the on-screen number verbally or in notes before saving.
