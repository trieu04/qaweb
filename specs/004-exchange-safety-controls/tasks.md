# Tasks: Kiểm duyệt bình luận và quản lý sách trao đổi

**Input**: Design documents from `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/`
**Prerequisites**: `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/plan.md`, `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/spec.md`, `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/research.md`, `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/data-model.md`, `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/contracts/backend-http-contract.md`

**Tests**: Include frontend component tests, backend integration tests, contract tests, and targeted end-to-end coverage because `quickstart.md` explicitly requires them.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. `US1`, `US2`, `US3`)
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare route/module scaffolding, shared types, and test harness updates for the new feature slice.

- [ ] T001 Add feature route constants for listing management, moderation queue, and restricted listing handling in `frontend/src/lib/routes.ts`
- [ ] T002 [P] Register new frontend routes and lazy page shells for listing management and moderation queue in `frontend/src/app/router.tsx`
- [ ] T003 [P] Create page entry files for member listings and moderation queue in `frontend/src/pages/MyListingsPage.tsx` and `frontend/src/pages/ModerationQueuePage.tsx`
- [ ] T004 [P] Create frontend feature folders and barrel exports for listing and moderation flows in `frontend/src/features/listings/index.ts` and `frontend/src/features/moderation/index.ts`
- [ ] T005 [P] Add backend route registration placeholders for listings and moderation HTTP modules in `backend/src/app/create-app.ts`, `backend/src/http/routes/listings-routes.ts`, and `backend/src/http/routes/moderation-routes.ts`
- [ ] T006 [P] Create shared backend type definitions for posted listings, cover suggestions, public comments, moderation decisions, and age visibility in `backend/src/modules/listings/types.ts` and `backend/src/modules/moderation/types.ts`

**Checkpoint**: Route/module scaffolding exists in both frontend and backend codebases.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared infrastructure that every user story depends on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T007 [P] Add backend persistence schema definitions for `UserProfile`, `PostedBookListing`, `BookCoverSuggestion`, `PublicComment`, `ModerationDecision`, `AgeVisibilityPolicy`, and `AuditEvent` in `backend/src/db/schema/listings-schema.ts` and `backend/src/db/schema/moderation-schema.ts`
- [ ] T008 [P] Implement database query modules for listing reads/writes and moderation queue storage in `backend/src/db/queries/listings-queries.ts` and `backend/src/db/queries/moderation-queries.ts`
- [ ] T009 [P] Implement reusable audit-event writing helpers for listings, moderation actions, and restricted-view denials in `backend/src/modules/safety/audit-service.ts`
- [ ] T010 [P] Implement shared age-eligibility resolver and restricted-response helpers in `backend/src/modules/safety/age-visibility-service.ts`
- [ ] T011 [P] Implement shared frontend API clients for listings, suggestions, comments, moderation, and restricted listing reads in `frontend/src/lib/api/listings.ts` and `frontend/src/lib/api/moderation.ts`
- [ ] T012 [P] Add shared frontend state and DTO types for listing management, public comments, moderation queue items, and age-restricted listing payloads in `frontend/src/lib/types.ts`
- [ ] T013 [P] Add responsive/restricted/moderation shared UI primitives in `frontend/src/components/shared/RestrictedContentState.tsx`, `frontend/src/components/shared/CommentStatusNotice.tsx`, and `frontend/src/components/shared/ListingPhotoGuidance.tsx`
- [ ] T014 Validate foundation contracts, Vietnamese copy constraints, and exchange-first naming across `frontend/src/lib/routes.ts`, `frontend/src/lib/types.ts`, `backend/src/modules/listings/types.ts`, and `backend/src/modules/moderation/types.ts`

**Checkpoint**: Shared schema, service helpers, API clients, and UI primitives are ready for story-specific work.

---

## Phase 3: User Story 1 - Tạo và quản lý sách đã đăng để trao đổi (Priority: P1) 🎯 MVP

**Goal**: Let a member open a posted-book management area, create a new exchange listing from title-first input, choose a cover suggestion, review photo guidance, and see the saved listing in their own list.

**Independent Test**: Open the member listings page, create a listing from title-first input with a selected cover suggestion and photo guidance step, save it, then confirm the new listing appears in the member list with the expected state.

### Tests for User Story 1

- [x] T015 [P] [US1] Add backend contract test coverage for `GET /api/my/listings`, `POST /api/listings/suggestions`, and `POST /api/my/listings` in `backend/tests/contract/listings-contract.test.ts`
- [x] T016 [P] [US1] Add backend integration coverage for listing creation, suggestion fallback, and member list reads in `backend/tests/integration/listings-management.integration.test.ts`
- [x] T017 [P] [US1] Add frontend component coverage for empty/list/populated listing states and title-first steps in `frontend/tests/listings-management.test.tsx`
- [x] T018 [P] [US1] Add end-to-end coverage for member listing creation and saved-list refresh in `frontend/tests/e2e/listings-management.spec.ts`

### Implementation for User Story 1

- [x] T019 [P] [US1] Implement backend listing suggestion service and title-anchor fallback behavior in `backend/src/modules/listings/generate-cover-suggestions-service.ts`
- [x] T020 [P] [US1] Implement backend member listing read/create services with `visibilityLabel` support for `public` and `restricted_18_plus` listings in `backend/src/modules/listings/list-my-listings-service.ts` and `backend/src/modules/listings/create-posted-listing-service.ts`
- [x] T021 [US1] Implement listings HTTP handlers and route wiring for member list and create/suggestion endpoints, including persisted 18+ labeling fields, in `backend/src/http/handlers/listings-handlers.ts` and `backend/src/http/routes/listings-routes.ts`
- [x] T022 [P] [US1] Implement listing management page state, loaders, and save flows with visible owner trust/context signals in `frontend/src/pages/MyListingsPage.tsx` and `frontend/src/features/listings/MyListingsView.tsx`
- [x] T023 [P] [US1] Implement title-first create-listing flow, cover choice UI, photo guidance, and 18+ labeling controls in `frontend/src/features/listings/CreateListingFlow.tsx`, `frontend/src/features/listings/CoverSuggestionPicker.tsx`, and `frontend/src/components/shared/ListingPhotoGuidance.tsx`
- [x] T024 [P] [US1] Implement reusable listing owner trust/context card for posted-book and exchange-facing surfaces in `frontend/src/components/shared/TrustCard.tsx` and `frontend/src/features/listings/ListingOwnerTrustSummary.tsx`
- [x] T025 [US1] Wire frontend listing APIs, mutation handling, and optimistic refresh logic in `frontend/src/lib/api/listings.ts` and `frontend/src/features/listings/useListingsController.ts`
- [x] T026 [US1] Validate responsive states, no-suggestion fallback, exchange-first copy, visible trust signals, and 18+ labeling on the US1 journey in `frontend/src/pages/MyListingsPage.tsx`, `frontend/src/features/listings/CreateListingFlow.tsx`, and `frontend/tests/e2e/listings-management.spec.ts`

**Checkpoint**: User Story 1 is independently functional as the MVP slice, including visible trust signals and 18+ labeling support.

---

## Phase 4: User Story 2 - Kiểm soát bình luận công khai an toàn (Priority: P2)

**Goal**: Let public comments across all public web surfaces be screened by rules + AI, default risky comments to pending review, and allow dedicated moderators to approve, hide, or restore them.

**Independent Test**: Submit a safe public comment and confirm it becomes visible; submit a risky comment and confirm it stays pending review; then approve or hide it through the moderator queue and verify the public state updates correctly.

### Tests for User Story 2

- [x] T027 [P] [US2] Add backend contract test coverage for `POST /api/public-comments` and moderator decision endpoints in `backend/tests/contract/moderation-contract.test.ts`
- [x] T028 [P] [US2] Add backend integration coverage for keyword/AI screening, pending-review default, moderator authorization, restore flows, and safe-handoff guidance triggers in `backend/tests/integration/public-comment-moderation.integration.test.ts`
- [x] T029 [P] [US2] Add frontend component coverage for comment-status banners, moderator queue states, and safe-handoff notices in `frontend/tests/public-comment-moderation.test.tsx`
- [x] T030 [P] [US2] Add end-to-end coverage for risky comment submission, moderator queue resolution, and timed moderator decision completion in `frontend/tests/e2e/public-comment-moderation.spec.ts`

### Implementation for User Story 2

- [x] T031 [P] [US2] Implement rule-based and AI-screening moderation pipeline services in `backend/src/modules/moderation/keyword-screening-service.ts`, `backend/src/modules/moderation/ai-screening-service.ts`, and `backend/src/modules/moderation/screen-public-comment-service.ts`
- [x] T032 [P] [US2] Implement public comment submit/read services, moderation queue decision services, and safe-handoff notice triggers in `backend/src/modules/moderation/create-public-comment-service.ts`, `backend/src/modules/moderation/list-moderation-queue-service.ts`, and `backend/src/modules/moderation/apply-moderation-decision-service.ts`
- [x] T033 [US2] Implement moderation HTTP handlers and routes for submit, queue, approve, hide, and restore actions in `backend/src/http/handlers/moderation-handlers.ts` and `backend/src/http/routes/moderation-routes.ts`
- [x] T034 [P] [US2] Implement reusable public comment form, status rendering, and safe-handoff guidance notices for in-scope public surfaces in `frontend/src/components/shared/PublicCommentForm.tsx`, `frontend/src/components/shared/CommentStatusNotice.tsx`, and `frontend/src/components/shared/SafeHandoffNotice.tsx`
- [x] T035 [P] [US2] Integrate public comment submission, moderated-state rendering, and safe-handoff guidance into existing public surfaces in `frontend/src/features/exchange/ExchangeDetailView.tsx` and `frontend/src/features/reviews/ReviewsFeed.tsx`
- [x] T036 [P] [US2] Implement moderator queue page, action controls, queue data handling, and timed-review instrumentation hooks in `frontend/src/pages/ModerationQueuePage.tsx`, `frontend/src/features/moderation/ModerationQueueView.tsx`, and `frontend/src/features/moderation/useModerationQueueController.ts`
- [x] T037 [US2] Validate Vietnamese moderation messaging, pending-review default behavior, safe-handoff guidance, 30-second moderator completion target, and responsive queue layouts in `frontend/src/pages/ModerationQueuePage.tsx`, `frontend/src/components/shared/PublicCommentForm.tsx`, and `frontend/tests/e2e/public-comment-moderation.spec.ts`

**Checkpoint**: User Story 2 is independently functional and safe, including moderator timing validation and safe-handoff guidance.

---

## Phase 5: User Story 3 - Tự động ẩn nội dung 18+ với thành viên dưới 18 tuổi (Priority: P3)

**Goal**: Enforce profile-based 18+ visibility so under-18, unknown-age, or unverified viewers cannot see restricted listings or their public comments in list, recommendation, search, or direct-link states.

**Independent Test**: View a restricted listing as an adult and confirm full content is shown; then view the same listing as an underage or unknown-age account and confirm it is removed from lists and fully blocked on direct access.

### Tests for User Story 3

- [x] T038 [P] [US3] Add backend contract test coverage for age-filtered `GET /api/listings` and restricted `GET /api/listings/{listingId}` responses in `backend/tests/contract/age-visibility-contract.test.ts`
- [x] T039 [P] [US3] Add backend integration coverage for adult vs underage list filtering, direct-link blocking, and restricted comment suppression in `backend/tests/integration/age-visibility.integration.test.ts`
- [x] T040 [P] [US3] Add frontend component coverage for restricted-content state rendering and adult warning-state rendering in `frontend/tests/age-visibility.test.tsx`
- [x] T041 [P] [US3] Add end-to-end coverage for underage direct-link blocking and adult allowed-state rendering in `frontend/tests/e2e/age-visibility.spec.ts`

### Implementation for User Story 3

- [x] T042 [P] [US3] Implement backend age-visibility policy application and restricted listing read services in `backend/src/modules/listings/list-public-listings-service.ts` and `backend/src/modules/listings/get-public-listing-detail-service.ts`
- [x] T043 [P] [US3] Implement backend policy helpers that suppress restricted listing comments and emit restricted-view audit events in `backend/src/modules/safety/age-visibility-service.ts`
- [x] T044 [US3] Extend listings HTTP handlers to enforce adult/underage visibility on list and detail responses in `backend/src/http/handlers/listings-handlers.ts`
- [x] T045 [P] [US3] Implement frontend restricted-state page and warning-state components for adult-visible 18+ listings in `frontend/src/components/shared/RestrictedContentState.tsx` and `frontend/src/features/listings/AdultContentWarning.tsx`
- [x] T046 [P] [US3] Integrate age-filtered listing results and direct-link restricted handling in `frontend/src/features/exchange/ExchangeListView.tsx`, `frontend/src/features/exchange/ExchangeDetailView.tsx`, and `frontend/src/lib/api/listings.ts`
- [x] T047 [US3] Validate that blocked viewers never receive title, cover, owner, description, or public-comment content in `frontend/src/features/exchange/ExchangeDetailView.tsx`, `frontend/src/components/shared/RestrictedContentState.tsx`, and `frontend/tests/e2e/age-visibility.spec.ts`

**Checkpoint**: User Story 3 is independently functional and can be verified without modifying the earlier listing-management or moderation story tests.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish cross-story quality, documentation, and end-to-end validation.

- [x] T048 [P] Update fixture and seed documentation for listings, moderation queue items, safe-handoff examples, and age-eligibility personas in `frontend/src/fixtures/` and `backend/data/README.md`
- [x] T049 [P] Reconcile contract examples, plan notes, and quickstart commands with implemented file paths in `specs/004-exchange-safety-controls/contracts/backend-http-contract.md` and `specs/004-exchange-safety-controls/quickstart.md`
- [x] T050 Run quickstart validation scenarios and capture any follow-up gaps in `specs/004-exchange-safety-controls/quickstart.md`
- [x] T051 Perform final trust-signal, safe-handoff, and responsive regression sweep across `frontend/tests/e2e/listings-management.spec.ts`, `frontend/tests/e2e/public-comment-moderation.spec.ts`, and `frontend/tests/e2e/age-visibility.spec.ts`

**Checkpoint**: All planned stories and cross-cutting validation are complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup** — can start immediately
- **Phase 2: Foundational** — depends on Phase 1 and blocks all user stories
- **Phase 3: US1** — depends on Phase 2 and defines the MVP
- **Phase 4: US2** — depends on Phase 2; can begin after the foundation exists, but integrates more safely after core listing types from US1 are established
- **Phase 5: US3** — depends on Phase 2; should follow the listing/read shapes established in US1 and can reuse comment visibility rules from US2
- **Phase 6: Polish** — depends on all implemented stories being complete

### User Story Dependencies

- **US1 (P1)**: No dependency on later stories; establishes listing-management types and flows used elsewhere
- **US2 (P2)**: Depends on shared foundation and benefits from US1 listing/public-surface shapes, but remains independently testable once integrated
- **US3 (P3)**: Depends on shared foundation and the public listing read shapes from US1; remains independently testable after visibility enforcement is added

### Within Each User Story

- Contract/integration/component/e2e tests are created before or alongside implementation and must fail before completion
- Backend services precede route-handler wiring
- Shared frontend primitives precede page integration
- Responsive and trust/safety validation completes before closing the story

### Parallel Opportunities

- **Setup**: T002-T006 can run in parallel after T001
- **Foundational**: T007-T013 can run in parallel because they touch separate backend/frontend files
- **US1**: T015-T018 can run in parallel; T019 and T020 can run in parallel; T022, T023, and T024 can run in parallel
- **US2**: T027-T030 can run in parallel; T031 and T032 can run in parallel; T034 and T036 can run in parallel
- **US3**: T038-T041 can run in parallel; T042 and T043 can run in parallel; T045 and T046 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Run US1 tests in parallel
Task: "Add backend contract test coverage for listing endpoints in backend/tests/contract/listings-contract.test.ts"
Task: "Add backend integration coverage for listing management in backend/tests/integration/listings-management.integration.test.ts"
Task: "Add frontend component coverage in frontend/tests/listings-management.test.tsx"
Task: "Add e2e coverage in frontend/tests/e2e/listings-management.spec.ts"

# Run US1 implementation work in parallel where files do not overlap
Task: "Implement backend listing suggestion service in backend/src/modules/listings/generate-cover-suggestions-service.ts"
Task: "Implement backend member listing read/create services in backend/src/modules/listings/list-my-listings-service.ts and backend/src/modules/listings/create-posted-listing-service.ts"
Task: "Implement listing management page state in frontend/src/pages/MyListingsPage.tsx and frontend/src/features/listings/MyListingsView.tsx"
Task: "Implement title-first create-listing flow in frontend/src/features/listings/CreateListingFlow.tsx and frontend/src/features/listings/CoverSuggestionPicker.tsx"
```

---

## Parallel Example: User Story 2

```bash
# Run US2 tests in parallel
Task: "Add backend contract test coverage in backend/tests/contract/moderation-contract.test.ts"
Task: "Add backend integration coverage in backend/tests/integration/public-comment-moderation.integration.test.ts"
Task: "Add frontend component coverage in frontend/tests/public-comment-moderation.test.tsx"
Task: "Add e2e coverage in frontend/tests/e2e/public-comment-moderation.spec.ts"

# Run US2 implementation work in parallel where files do not overlap
Task: "Implement moderation pipeline services in backend/src/modules/moderation/keyword-screening-service.ts and backend/src/modules/moderation/ai-screening-service.ts"
Task: "Implement moderation queue services in backend/src/modules/moderation/list-moderation-queue-service.ts and backend/src/modules/moderation/apply-moderation-decision-service.ts"
Task: "Implement public comment UI in frontend/src/components/shared/PublicCommentForm.tsx"
Task: "Implement moderator queue page in frontend/src/pages/ModerationQueuePage.tsx and frontend/src/features/moderation/ModerationQueueView.tsx"
```

---

## Parallel Example: User Story 3

```bash
# Run US3 tests in parallel
Task: "Add backend contract test coverage in backend/tests/contract/age-visibility-contract.test.ts"
Task: "Add backend integration coverage in backend/tests/integration/age-visibility.integration.test.ts"
Task: "Add frontend component coverage in frontend/tests/age-visibility.test.tsx"
Task: "Add e2e coverage in frontend/tests/e2e/age-visibility.spec.ts"

# Run US3 implementation work in parallel where files do not overlap
Task: "Implement restricted listing read services in backend/src/modules/listings/list-public-listings-service.ts and backend/src/modules/listings/get-public-listing-detail-service.ts"
Task: "Extend age visibility helpers in backend/src/modules/safety/age-visibility-service.ts"
Task: "Implement restricted UI state in frontend/src/components/shared/RestrictedContentState.tsx and frontend/src/features/listings/AdultContentWarning.tsx"
Task: "Integrate age-filtered listing reads in frontend/src/features/exchange/ExchangeListView.tsx and frontend/src/features/exchange/ExchangeDetailView.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the member listing-management flow independently
5. Demo the MVP before expanding moderation and age-gating work

### Incremental Delivery

1. Setup + Foundational establish shared contracts and types
2. Add US1 and validate title-first listing management independently
3. Add US2 and validate moderation behavior independently on public surfaces
4. Add US3 and validate adult/underage visibility independently
5. Finish with cross-cutting quickstart and regression validation

### Parallel Team Strategy

1. One engineer completes setup/foundation backend work while another completes setup/foundation frontend scaffolding
2. After foundation, split by story:
   - Engineer A: US1 listing management
   - Engineer B: US2 moderation flow
   - Engineer C: US3 age visibility
3. Rejoin for Phase 6 regression, quickstart validation, and copy/policy sweep

---

## Notes

- `[P]` tasks touch different files and can proceed without incomplete-task dependencies
- Every user-story phase is independently testable using its own contract/integration/component/e2e coverage
- Exact file paths are included so the task list is directly executable by an LLM or engineer
- Private chat moderation, legal-ID verification, and generic social expansion remain out of scope for this feature
