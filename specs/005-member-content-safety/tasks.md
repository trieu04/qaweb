# Tasks: Nội dung blog, gói thành viên, báo cáo và cổng đồng thuận độ tuổi

**Input**: Design documents from `/home/devt/projects/qaweb/specs/005-member-content-safety/`
**Prerequisites**: `/home/devt/projects/qaweb/specs/005-member-content-safety/plan.md`, `/home/devt/projects/qaweb/specs/005-member-content-safety/spec.md`, `/home/devt/projects/qaweb/specs/005-member-content-safety/research.md`, `/home/devt/projects/qaweb/specs/005-member-content-safety/data-model.md`, `/home/devt/projects/qaweb/specs/005-member-content-safety/contracts/backend-http-contract.md`

**Tests**: Include frontend component tests, backend integration tests, contract tests, and targeted end-to-end coverage because `quickstart.md` explicitly requires them.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g. `US1`, `US2`, `US3`)
- Every task includes an exact file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare shared routes, feature shells, and backend module scaffolding for content, consent, and reporting work.

- [ ] T001 Add route constants for login, consent gate, blog, membership info, profile, and admin blog pages in `frontend/src/lib/routes.ts`
- [ ] T002 [P] Register new frontend routes and page shells in `frontend/src/app/router.tsx`
- [ ] T003 [P] Create page entry files for `LoginPage`, `ConsentGatePage`, `BlogPage`, `BlogPostPage`, `MembershipPage`, `ProfilePage`, and `AdminBlogPage` in `frontend/src/pages/`
- [ ] T004 [P] Create frontend feature folders and barrel exports for `account`, `blog`, `membership`, `profile`, and `reporting` in `frontend/src/features/`
- [ ] T005 [P] Add backend route registration placeholders for content, profile, and reporting modules in `backend/src/app/create-app.ts`, `backend/src/http/routes/content-routes.ts`, and `backend/src/http/routes/reporting-routes.ts`
- [ ] T006 [P] Create shared backend type definitions for blog posts, membership packages, acknowledgements, report tickets, and bookmark markers in `backend/src/modules/content/types.ts`, `backend/src/modules/profile/types.ts`, and `backend/src/modules/reporting/types.ts`

**Checkpoint**: Route and module scaffolding exists in both frontend and backend codebases.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared infrastructure that every user story depends on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T007 [P] Add backend persistence schema definitions for `BlogPost`, `MembershipPackage`, `PolicyAcknowledgement`, `AgeDeclaration`, `ReportTicket`, and `ExchangeBookmarkMarker` in `backend/src/db/schema/content-schema.ts`, `backend/src/db/schema/profile-schema.ts`, and `backend/src/db/schema/reporting-schema.ts`
- [ ] T008 [P] Implement database query modules for content reads/writes, acknowledgement records, and report intake in `backend/src/db/queries/content-queries.ts`, `backend/src/db/queries/profile-queries.ts`, and `backend/src/db/queries/reporting-queries.ts`
- [ ] T009 [P] Implement shared consent-gate and age-eligibility service helpers in `backend/src/modules/safety/consent-gate-service.ts` and `backend/src/modules/safety/age-eligibility-service.ts`
- [ ] T010 [P] Implement shared frontend API clients for blog, membership, consent gate, profiles, and reports in `frontend/src/lib/api/content.ts`, `frontend/src/lib/api/profile.ts`, and `frontend/src/lib/api/reports.ts`
- [ ] T011 [P] Add shared frontend DTO and state types for content, profile trust, reports, and 18+ bookmark metadata in `frontend/src/lib/types.ts`
- [ ] T012 [P] Add shared UI primitives for rating display, report action, policy tabs, and warning tags in `frontend/src/components/shared/RatingBadge.tsx`, `frontend/src/components/shared/ReportAction.tsx`, `frontend/src/components/shared/PolicyTabs.tsx`, and `frontend/src/components/shared/AgeWarningTag.tsx`
- [ ] T013 Validate foundational contracts, Vietnamese copy constraints, exchange-first naming, and membership-information non-checkout scope across `frontend/src/lib/routes.ts`, `frontend/src/lib/types.ts`, and the backend module type files

**Checkpoint**: Shared schema, API clients, types, and UI primitives are ready for story-specific work.

---

## Phase 3: User Story 1 - Hoàn tất đăng nhập và đồng thuận trước khi dùng nền tảng (Priority: P1) 🎯 MVP

**Goal**: Let a member log in, declare age, acknowledge required policies, and continue only after completing the mandatory gate.

**Independent Test**: Log in, complete the age declaration and required acknowledgement checkboxes, and confirm the app unlocks only after all required items are complete.

### Tests for User Story 1

- [ ] T014 [P] [US1] Add backend contract coverage for `GET /api/me/consent-gate` and `POST /api/me/consent-gate` in `backend/tests/contract/consent-gate-contract.test.ts`
- [ ] T015 [P] [US1] Add backend integration coverage for acknowledgement completion and underage handling in `backend/tests/integration/consent-gate.integration.test.ts`
- [ ] T016 [P] [US1] Add frontend component coverage for login and policy-tab completion states in `frontend/tests/consent-gate.test.tsx`
- [ ] T017 [P] [US1] Add end-to-end coverage for login-to-consent completion in `frontend/tests/e2e/consent-gate.spec.ts`

### Implementation for User Story 1

- [ ] T018 [P] [US1] Implement backend read/write services for age declaration and policy acknowledgement capture in `backend/src/modules/profile/get-consent-gate-service.ts` and `backend/src/modules/profile/complete-consent-gate-service.ts`
- [ ] T019 [US1] Implement content/profile HTTP handlers and route wiring for the consent gate in `backend/src/http/handlers/profile-handlers.ts` and `backend/src/http/routes/content-routes.ts`
- [ ] T020 [P] [US1] Implement login page and consent-gate page flow in `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/ConsentGatePage.tsx`, and `frontend/src/features/account/ConsentGateView.tsx`
- [ ] T021 [US1] Wire consent-gate APIs, completion state, and blocked-navigation handling in `frontend/src/lib/api/profile.ts` and `frontend/src/features/account/useConsentGateController.ts`
- [ ] T022 [US1] Validate underage warning copy, required checkbox blocking, and responsive consent completion behavior in `frontend/src/pages/ConsentGatePage.tsx` and `frontend/tests/e2e/consent-gate.spec.ts`

**Checkpoint**: User Story 1 is independently functional as the MVP slice.

---

## Phase 4: User Story 2 - Xem blog và thông tin gói thành viên rõ ràng (Priority: P2)

**Goal**: Let visitors and members read published blog content and scan membership information cards aligned with the homepage core-value rhythm.

**Independent Test**: Open the public blog, read a post detail page, then open membership information and confirm the cards are easy to scan and do not behave like checkout pricing.

### Tests for User Story 2

- [ ] T023 [P] [US2] Add backend contract coverage for public blog and membership reads in `backend/tests/contract/public-content-contract.test.ts`
- [ ] T024 [P] [US2] Add backend integration coverage for published-only content reads in `backend/tests/integration/public-content.integration.test.ts`
- [ ] T025 [P] [US2] Add frontend component coverage for blog list/detail and membership-card states in `frontend/tests/public-content.test.tsx`
- [ ] T026 [P] [US2] Add end-to-end coverage for public blog reading and membership browsing in `frontend/tests/e2e/public-content.spec.ts`

### Implementation for User Story 2

- [ ] T027 [P] [US2] Implement backend public content read services for blog and membership packages in `backend/src/modules/content/list-blog-posts-service.ts`, `backend/src/modules/content/get-blog-post-detail-service.ts`, and `backend/src/modules/content/list-membership-packages-service.ts`
- [ ] T028 [US2] Implement public content HTTP handlers and routes in `backend/src/http/handlers/content-handlers.ts` and `backend/src/http/routes/content-routes.ts`
- [ ] T029 [P] [US2] Implement public blog pages and content views in `frontend/src/pages/BlogPage.tsx`, `frontend/src/pages/BlogPostPage.tsx`, and `frontend/src/features/blog/BlogListView.tsx`
- [ ] T030 [P] [US2] Implement membership-information page and core-value-style cards in `frontend/src/pages/MembershipPage.tsx` and `frontend/src/features/membership/MembershipPackagesView.tsx`
- [ ] T031 [US2] Validate public empty/error states, Vietnamese copy, and core-value layout alignment in `frontend/src/pages/BlogPage.tsx`, `frontend/src/pages/MembershipPage.tsx`, and `frontend/tests/e2e/public-content.spec.ts`

**Checkpoint**: User Story 2 is independently functional and readable across supported breakpoints.

---

## Phase 5: User Story 3 - Admin soạn và xuất bản blog hỗ trợ SEO (Priority: P3)

**Goal**: Let an admin create, edit, save draft, and publish blog posts with essential SEO-ready fields directly in the website.

**Independent Test**: Log in as admin, create a draft post, publish it with a valid slug and summary, then confirm it appears on the public blog.

### Tests for User Story 3

- [ ] T032 [P] [US3] Add backend contract coverage for admin blog create/update endpoints in `backend/tests/contract/admin-blog-contract.test.ts`
- [ ] T033 [P] [US3] Add backend integration coverage for draft/publish validation and slug uniqueness in `backend/tests/integration/admin-blog.integration.test.ts`
- [ ] T034 [P] [US3] Add frontend component coverage for admin blog editor states in `frontend/tests/admin-blog-editor.test.tsx`
- [ ] T035 [P] [US3] Add end-to-end coverage for admin publish to public visibility in `frontend/tests/e2e/admin-blog.spec.ts`

### Implementation for User Story 3

- [ ] T036 [P] [US3] Implement backend admin blog create/update services with publish-time validation in `backend/src/modules/content/create-blog-post-service.ts` and `backend/src/modules/content/update-blog-post-service.ts`
- [ ] T037 [US3] Extend content handlers and routes for admin blog management in `backend/src/http/handlers/content-handlers.ts` and `backend/src/http/routes/content-routes.ts`
- [ ] T038 [P] [US3] Implement admin blog page, editor form, and draft/publish actions in `frontend/src/pages/AdminBlogPage.tsx`, `frontend/src/features/blog/AdminBlogEditorView.tsx`, and `frontend/src/features/blog/BlogPostEditorForm.tsx`
- [ ] T039 [US3] Wire admin content APIs, slug validation messages, and publish success feedback in `frontend/src/lib/api/content.ts` and `frontend/src/features/blog/useAdminBlogController.ts`
- [ ] T040 [US3] Validate draft-versus-public behavior and SEO-field completion requirements in `frontend/src/pages/AdminBlogPage.tsx` and `frontend/tests/e2e/admin-blog.spec.ts`

**Checkpoint**: User Story 3 is independently functional and keeps draft content off public surfaces.

---

## Phase 6: User Story 4 - Xem hồ sơ cá nhân, rating và gửi report khi cần (Priority: P4)

**Goal**: Let members view profiles with rating signals and submit contextual reports from reviews or user profiles.

**Independent Test**: Open a profile with rating, submit a report from a review and from a profile, and confirm both submissions are acknowledged while duplicate spam is guarded.

### Tests for User Story 4

- [ ] T041 [P] [US4] Add backend contract coverage for profile read and report submission endpoints in `backend/tests/contract/profile-reporting-contract.test.ts`
- [ ] T042 [P] [US4] Add backend integration coverage for report intake and duplicate-report guardrails in `backend/tests/integration/profile-reporting.integration.test.ts`
- [ ] T043 [P] [US4] Add frontend component coverage for rating display and report actions in `frontend/tests/profile-reporting.test.tsx`
- [ ] T044 [P] [US4] Add end-to-end coverage for profile/review report submission in `frontend/tests/e2e/profile-reporting.spec.ts`

### Implementation for User Story 4

- [ ] T045 [P] [US4] Implement backend profile trust read service and report submission service in `backend/src/modules/profile/get-profile-detail-service.ts` and `backend/src/modules/reporting/create-report-ticket-service.ts`
- [ ] T046 [US4] Implement reporting HTTP handlers and routes in `backend/src/http/handlers/reporting-handlers.ts` and `backend/src/http/routes/reporting-routes.ts`
- [ ] T047 [P] [US4] Implement profile page with rating signal in `frontend/src/pages/ProfilePage.tsx` and `frontend/src/features/profile/ProfileView.tsx`
- [ ] T048 [P] [US4] Implement reusable report action UI and profile/review integrations in `frontend/src/components/shared/ReportAction.tsx`, `frontend/src/features/profile/ProfileReportAction.tsx`, and `frontend/src/features/reviews/ReviewReportAction.tsx`
- [ ] T049 [US4] Validate visible rating placement, report confirmation messaging, and duplicate-report handling in `frontend/src/pages/ProfilePage.tsx` and `frontend/tests/e2e/profile-reporting.spec.ts`

**Checkpoint**: User Story 4 is independently functional and provides visible trust/safety actions.

---

## Phase 7: User Story 5 - Nhận biết nội dung 18+ trong bookmark và trang trao đổi sách (Priority: P5)

**Goal**: Add clear red 18+ tagging and a dedicated exchange bookmark while preserving policy-safe behavior for restricted users.

**Independent Test**: Open exchange surfaces as eligible and restricted users, confirm red 18+ tag behavior and the additional bookmark state, and verify restricted users do not receive leaked content detail.

### Tests for User Story 5

- [ ] T050 [P] [US5] Add backend contract coverage for exchange bookmark metadata in `backend/tests/contract/exchange-bookmark-contract.test.ts`
- [ ] T051 [P] [US5] Add backend integration coverage for eligibility-aware bookmark metadata in `backend/tests/integration/exchange-bookmark.integration.test.ts`
- [ ] T052 [P] [US5] Add frontend component coverage for red-tag rendering and restricted-safe bookmark states in `frontend/tests/exchange-bookmark.test.tsx`
- [ ] T053 [P] [US5] Add end-to-end coverage for adult versus restricted bookmark visibility in `frontend/tests/e2e/exchange-bookmark.spec.ts`

### Implementation for User Story 5

- [ ] T054 [P] [US5] Implement backend exchange bookmark marker read service in `backend/src/modules/content/list-exchange-bookmarks-service.ts`
- [ ] T055 [US5] Extend content handlers/routes for bookmark metadata reads in `backend/src/http/handlers/content-handlers.ts` and `backend/src/http/routes/content-routes.ts`
- [ ] T056 [P] [US5] Implement exchange-page bookmark view updates and red 18+ tag styling in `frontend/src/features/exchange/ExchangeBookmarksView.tsx` and `frontend/src/components/shared/AgeWarningTag.tsx`
- [ ] T057 [US5] Integrate eligibility-aware bookmark API handling into `frontend/src/lib/api/content.ts` and `frontend/src/features/exchange/useExchangeBookmarksController.ts`
- [ ] T058 [US5] Validate warning clarity, policy-safe restricted rendering, and responsive bookmark layouts in `frontend/src/features/exchange/ExchangeBookmarksView.tsx` and `frontend/tests/e2e/exchange-bookmark.spec.ts`

**Checkpoint**: User Story 5 is independently functional and policy-safe.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Finish cross-story quality, documentation, and end-to-end validation.

- [ ] T059 [P] Update fixture and seed documentation for blog posts, membership packages, consent-gate states, report targets, and bookmark markers in `frontend/src/fixtures/` and `backend/data/README.md`
- [ ] T060 [P] Reconcile contract examples, plan notes, and quickstart commands with implemented file paths in `specs/005-member-content-safety/contracts/backend-http-contract.md` and `specs/005-member-content-safety/quickstart.md`
- [ ] T061 Run quickstart validation scenarios and capture any follow-up gaps in `specs/005-member-content-safety/quickstart.md`
- [ ] T062 Perform final responsive, trust-signal, and restricted-content regression sweep across `frontend/tests/e2e/consent-gate.spec.ts`, `frontend/tests/e2e/public-content.spec.ts`, `frontend/tests/e2e/admin-blog.spec.ts`, `frontend/tests/e2e/profile-reporting.spec.ts`, and `frontend/tests/e2e/exchange-bookmark.spec.ts`

**Checkpoint**: All planned stories and cross-cutting validation are complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup** — can start immediately
- **Phase 2: Foundational** — depends on Phase 1 and blocks all user stories
- **Phase 3: US1** — depends on Phase 2 and defines the MVP
- **Phase 4: US2** — depends on Phase 2 and benefits from routes and trust types established in US1
- **Phase 5: US3** — depends on Phase 2 and integrates with public content shapes from US2
- **Phase 6: US4** — depends on Phase 2 and reuses profile/reporting types established earlier
- **Phase 7: US5** — depends on Phase 2 and uses the age-eligibility rules introduced in US1
- **Phase 8: Polish** — depends on all implemented stories being complete

### User Story Dependencies

- **US1 (P1)**: No dependency on later stories; establishes the compliance gate used by later protected surfaces
- **US2 (P2)**: No dependency on later stories; establishes the public content model used by admin authoring
- **US3 (P3)**: Depends on the public content shapes from US2
- **US4 (P4)**: Depends on shared foundation only; remains independently testable once profile and report flows are integrated
- **US5 (P5)**: Depends on shared foundation and age-eligibility rules from US1; remains independently testable after bookmark metadata is added

### Within Each User Story

- Contract/integration/component/e2e tests are created before or alongside implementation and must fail before completion
- Backend services precede route-handler wiring
- Shared frontend primitives precede page integration
- Responsive and trust/safety validation completes before closing the story

### Parallel Opportunities

- **Setup**: T002-T006 can run in parallel after T001
- **Foundational**: T007-T012 can run in parallel because they touch separate backend/frontend files
- **US1**: T014-T017 can run in parallel; T018 and T020 can run in parallel
- **US2**: T023-T026 can run in parallel; T027 and T029-T030 can run in parallel
- **US3**: T032-T035 can run in parallel; T036 and T038 can run in parallel
- **US4**: T041-T044 can run in parallel; T045 and T047-T048 can run in parallel
- **US5**: T050-T053 can run in parallel; T054 and T056 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the post-login consent gate independently
5. Demo the MVP before expanding to public content, report flows, and bookmark work

### Incremental Delivery

1. Setup + Foundational establish shared contracts and types
2. Add US1 and validate account entry/compliance independently
3. Add US2 and validate public content reading independently
4. Add US3 and validate admin publishing independently
5. Add US4 and validate profile/report trust flows independently
6. Add US5 and validate 18+ bookmark behavior independently
7. Finish with quickstart validation and cross-cutting regression
