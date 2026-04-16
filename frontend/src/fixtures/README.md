## Fixture notes for feature 004

Frontend fixtures remain presentation-oriented and do **not** act as the source of truth for moderation or age-policy decisions. Those decisions now come from API responses.

### Current fixture intent

- `users.ts`
  - represents trust-signal presentation data used in listing/review surfaces
  - does not encode age eligibility directly; backend/API responses own that state
- `listings.ts`
  - provides exchange-facing demo content for public listings and review surfaces
  - should include examples that pair well with `public` and `restricted_18_plus` API responses during UI verification
- `reviews.ts`
  - supports public-surface moderation rendering and safe-handoff examples in the review feed

### Scenario coverage expected by feature 004

- Listing-management flow with title-first creation and cover suggestions
- Public-comment moderation with:
  - published-safe comment state
  - `pending_review` state
  - hidden/restored state messaging
- Age-visibility journeys with:
  - adult-visible 18+ warning state
  - blocked restricted-content state for underage/unknown viewers

### Important boundary

If a UI state depends on `ageVisibility`, `visibilityLabel`, restricted payloads, moderation queue status, or suppressed comments, prefer API-driven test data over static fixtures.
