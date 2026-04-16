# Quickstart: Exchange Safety Controls

## Goal

Stand up the first implementation slice for member-owned posted-book management, public comment moderation, and profile-based 18+ visibility in Bookflow.

## 1. Extend the frontend in this order

1. Add the member posted-book management route and page shell.
2. Add the title-first create-listing flow with cover suggestions and photo guidance.
3. Add public comment submission and status messaging on one public surface, then roll the pattern across the remaining public surfaces.
4. Add restricted-state UI for blocked 18+ listing access.
5. Add moderator queue UI only after the public-side states are working.

## 2. Extend the backend in this order

1. Add listing-management reads/writes for member-owned posted book listings.
2. Add title-to-suggestion support for cover/metadata suggestions.
3. Add public-comment submission with hybrid moderation screening and `pending_review` default.
4. Add moderator-only review decision endpoints.
5. Add age-visibility enforcement on listing list/detail reads.
6. Emit audit events for listing, moderation, and restricted-view actions.

## 3. Seed baseline data

- Seed at least 3 members with distinct `ageEligibilityStatus` values: `adult`, `underage`, and `unknown`
- Seed at least 6 posted book listings, including 2 marked `restricted_18_plus`
- Seed at least 3 cover suggestion sets tied to title-first input examples
- Seed at least 6 public comments across multiple public surfaces
- Seed at least 3 moderation queue examples: one approved, one hidden, one pending review

## 4. Verify the primary happy path

1. Open the member posted-book management page and verify empty or existing listing states render correctly.
2. Start a new listing with only a title and confirm the suggestion request returns editable cover options.
3. Select a cover suggestion, review the photo guidance note, and save the listing.
4. Confirm the new listing appears in the member management list with the expected status.
5. Submit a safe public comment and verify it becomes visible or returns a published-safe status.
6. Submit a risky comment and verify the response status is `pending_review`.
7. Open the moderator queue as a moderator and approve or hide the pending comment.
8. Confirm the public surface updates to the final moderated state.
9. Open an 18+ listing as an adult viewer and confirm full content is visible.
10. Open the same 18+ listing as an underage or unknown-age viewer and confirm only the restricted-state payload/UI appears.

## 5. Verify failure and safety paths

- Enter a title that produces weak or no cover suggestions and verify the member still has a clear continuation path.
- Attempt listing creation without completing required fields and verify Vietnamese validation feedback.
- Submit a comment containing blocked keywords and verify it is not published immediately.
- Trigger disagreement between keyword rules and AI screening and verify the result remains `pending_review`.
- Attempt to call moderator decision endpoints as a non-moderator and verify authorization failure.
- Attempt direct-link access to an 18+ listing for an underage viewer and verify no title, cover, description, comment, or owner information leaks.

## 6. Required test coverage

- **Frontend unit/component**: listing-management states, create-listing steps, comment-status banners, restricted-state rendering
- **Backend integration**: listing create/list, moderation pipeline transitions, moderator authorization, server-side age gating
- **Contract**: request/response shapes in `contracts/backend-http-contract.md`
- **End-to-end**: title-first listing creation, risky comment moderation path, underage direct-link blocking

## 7. Frontend compatibility checks

- New routes and surfaces preserve Bookflow’s Vietnamese-first exchange vocabulary.
- Mobile, tablet, and desktop states exist for listing management, creation, public comment status, and restricted-content pages.
- Restricted-state UI does not expose hidden listing content through layout placeholders or metadata fragments.
- Moderation-state messaging remains understandable without requiring moderator access.

## 8. Implementation done signal

- A member can create and review their posted exchange listings through the new management flow.
- Public comments on in-scope public surfaces are screened and safely transitioned through moderation states.
- 18+ visibility rules are enforced consistently for adult and non-adult viewers on both list and direct-detail reads.

## 9. Validation results captured during implementation

### Verified scenarios

1. Listing-management flow renders empty, populated, and saved-list refresh states through `frontend/tests/e2e/listings-management.spec.ts`.
2. Risky public comments default to `pending_review`, can be resolved in the moderator queue, and propagate back to the public surface through `frontend/tests/e2e/public-comment-moderation.spec.tsx`.
3. Adult viewers can see 18+ listings with an explicit warning state, while blocked viewers are routed to a restricted screen with no sensitive metadata via `frontend/tests/e2e/age-visibility.spec.ts`.

### Commands validated

- `cd backend && npm test`
- `cd backend && npm run lint`
- `cd backend && npm run build`
- `cd frontend && npm test`
- `cd frontend && npm run lint`
- `cd frontend && npm run build`

### Follow-up gaps noted

- The frontend “e2e” coverage currently runs as Vitest user journeys rather than browser-automation acceptance tests.
- Public review comments use the existing `public_feed` frontend surface model because the current frontend data layer does not yet expose per-review comment-thread reads.
