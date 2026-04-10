# Tasks: Xử lý logic nghiệp vụ cho trang web Bookflow

**Input**: Design documents from `/home/devt/projects/qaweb/specs/003-page-interactions/`
**Prerequisites**: `/home/devt/projects/qaweb/specs/003-page-interactions/plan.md`, `/home/devt/projects/qaweb/specs/003-page-interactions/spec.md`, `/home/devt/projects/qaweb/specs/003-page-interactions/research.md`, `/home/devt/projects/qaweb/specs/003-page-interactions/data-model.md`, `/home/devt/projects/qaweb/specs/003-page-interactions/contracts/backend-http-contract.md`, `/home/devt/projects/qaweb/specs/003-page-interactions/quickstart.md`

**Tests**: Include contract, integration, and targeted unit tests because `quickstart.md` defines required backend test coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US0`, `US1`, `US2`, `US3`, `US4`, `US5`)
- Every task includes an exact file path

## Path Conventions

- **Backend app**: `backend/src/`
- **Backend tests**: `backend/tests/`
- **Feature docs**: `specs/003-page-interactions/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the backend workspace and baseline toolchain required by all stories.

- [x] T001 Create backend workspace package manifest in `backend/package.json`
- [x] T002 [P] Create backend TypeScript configuration in `backend/tsconfig.json`
- [x] T003 [P] Create backend environment template in `backend/.env.example`
- [x] T004 [P] Create backend application entrypoint in `backend/src/app/server.ts`
- [x] T005 [P] Create backend test runner configuration in `backend/tests/setup.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before any user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T006 Create HTTP app bootstrap and route registration in `backend/src/app/create-app.ts`
- [x] T007 [P] Create shared request validation utilities in `backend/src/lib/validation.ts`
- [x] T008 [P] Create shared domain error types and Vietnamese error mapping in `backend/src/lib/errors.ts`
- [x] T009 [P] Create database connection and transaction helpers in `backend/src/db/connection.ts`
- [x] T010 Create initial relational schema migration for core entities in `backend/src/db/migrations/001_initial_exchange_logic.sql`
- [x] T011 [P] Create repository/query layer scaffolding for core entities in `backend/src/db/queries/`
- [x] T012 [P] Create actor context/auth middleware for current member resolution in `backend/src/http/middleware/actor-context.ts`
- [x] T013 [P] Create idempotency middleware and persistence hooks in `backend/src/http/middleware/idempotency.ts`
- [x] T014 [P] Create audit event writer and helpers in `backend/src/modules/safety/audit-service.ts`
- [x] T015 [P] Create rate-limit service and bucket storage logic in `backend/src/modules/safety/rate-limit-service.ts`
- [x] T016 Create expiry job runner scaffold in `backend/src/jobs/expire-exchange-requests.ts`
- [x] T017 Create shared contract test helpers in `backend/tests/contract/helpers/http-client.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 0 - Tìm sách gần vị trí hiện tại (Priority: P1) 🎯 MVP Slice A

**Goal**: Let a member opt into location-aware discovery and receive exchange listings prioritized by distance, with privacy-preserving fallback behavior.

**Independent Test**: Submit browser or manual discovery location input, query `/api/listings?sort=distance`, and verify nearby listings rank first while denied/missing location falls back safely.

### Tests for User Story 0

- [x] T018 [P] [US0] Add contract test for `POST /api/discovery-location` in `backend/tests/contract/discovery-location.contract.test.ts`
- [x] T019 [P] [US0] Add contract test for `GET /api/listings?sort=distance` in `backend/tests/contract/listings-distance-sort.contract.test.ts`
- [x] T020 [P] [US0] Add integration test for discovery ranking and manual-area fallback in `backend/tests/integration/discovery-ranking.integration.test.ts`

### Implementation for User Story 0

- [x] T021 [P] [US0] Create discovery location repository logic in `backend/src/db/queries/discovery-location-queries.ts`
- [x] T022 [P] [US0] Create listing discovery repository with distance sort support in `backend/src/db/queries/listing-discovery-queries.ts`
- [x] T023 [P] [US0] Implement approximate-distance and privacy helpers in `backend/src/modules/exchange/distance-service.ts`
- [x] T024 [US0] Implement discovery location service in `backend/src/modules/exchange/discovery-location-service.ts`
- [x] T025 [US0] Implement listings discovery service in `backend/src/modules/exchange/listing-discovery-service.ts`
- [x] T026 [US0] Implement `POST /api/discovery-location` handler in `backend/src/http/handlers/post-discovery-location.ts`
- [x] T027 [US0] Implement `GET /api/listings` distance-sort handler in `backend/src/http/handlers/get-listings.ts`
- [x] T028 [US0] Register discovery routes in `backend/src/http/routes/discovery-routes.ts`

**Checkpoint**: Nearby discovery works independently of request/chat/review flows.

---

## Phase 4: User Story 1 - Gửi yêu cầu trao đổi sách (Priority: P1) 🎯 MVP Slice B

**Goal**: Allow a member to create a valid exchange request from an available listing with idempotency, validation, and persistence.

**Independent Test**: Create an exchange request for an available listing and verify the request persists as `pending`, appears in outgoing/incoming views, and rejects invalid/self-owned/duplicate requests.

### Tests for User Story 1

- [x] T029 [P] [US1] Add contract test for `POST /api/exchange-requests` in `backend/tests/contract/create-exchange-request.contract.test.ts`
- [x] T030 [P] [US1] Add integration test for request creation validation and idempotency in `backend/tests/integration/create-exchange-request.integration.test.ts`

### Implementation for User Story 1

- [x] T031 [P] [US1] Create exchange request repository logic in `backend/src/db/queries/exchange-request-queries.ts`
- [x] T032 [P] [US1] Create offered-book join repository logic in `backend/src/db/queries/exchange-request-offered-book-queries.ts`
- [x] T033 [US1] Implement exchange request creation service in `backend/src/modules/exchange/create-exchange-request-service.ts`
- [x] T034 [US1] Implement `POST /api/exchange-requests` handler in `backend/src/http/handlers/post-exchange-request.ts`
- [x] T035 [US1] Implement `GET /api/exchange-requests` listing handler for incoming/outgoing tabs in `backend/src/http/handlers/get-exchange-requests.ts`
- [x] T036 [US1] Register exchange request routes in `backend/src/http/routes/exchange-request-routes.ts`

**Checkpoint**: A member can create and retrieve pending requests without the later accept/chat/review flows.

---

## Phase 5: User Story 2 - Phản hồi yêu cầu trao đổi (Priority: P2)

**Goal**: Allow the listing owner to accept or reject a pending request while enforcing permissions, transactional book reservation, and expiry of conflicting requests.

**Independent Test**: Accept or reject a pending request and verify state transitions, book reservations, permission checks, and expiration of conflicting requests.

### Tests for User Story 2

- [x] T037 [P] [US2] Add contract test for accept/reject/complete request endpoints in `backend/tests/contract/exchange-request-transitions.contract.test.ts`
- [x] T038 [P] [US2] Add integration test for request transition concurrency in `backend/tests/integration/exchange-request-transitions.integration.test.ts`

### Implementation for User Story 2

- [x] T039 [P] [US2] Create book reservation query helpers in `backend/src/db/queries/book-listing-queries.ts`
- [x] T040 [US2] Implement exchange request transition service in `backend/src/modules/exchange/transition-exchange-request-service.ts`
- [x] T041 [US2] Implement `POST /api/exchange-requests/{requestId}/accept` handler in `backend/src/http/handlers/post-exchange-request-accept.ts`
- [x] T042 [US2] Implement `POST /api/exchange-requests/{requestId}/reject` handler in `backend/src/http/handlers/post-exchange-request-reject.ts`
- [x] T043 [US2] Implement `POST /api/exchange-requests/{requestId}/complete` handler in `backend/src/http/handlers/post-exchange-request-complete.ts`

**Checkpoint**: Request lifecycle management works independently once requests exist.

---

## Phase 6: User Story 3 - Gửi và nhận tin nhắn trong cuộc trao đổi (Priority: P3)

**Goal**: Create exchange-linked chat threads on acceptance and allow participants to send and retrieve messages safely.

**Independent Test**: For an accepted request, verify a chat thread exists, a participant can send a message, non-participants are blocked, and message history returns in order.

### Tests for User Story 3

- [x] T044 [P] [US3] Add contract test for chat thread and message endpoints in `backend/tests/contract/chat.contract.test.ts`
- [x] T045 [P] [US3] Add integration test for accepted-request chat flow in `backend/tests/integration/chat.integration.test.ts`

### Implementation for User Story 3

- [x] T046 [P] [US3] Create chat thread repository logic in `backend/src/db/queries/chat-thread-queries.ts`
- [x] T047 [P] [US3] Create chat message repository logic in `backend/src/db/queries/chat-message-queries.ts`
- [x] T048 [US3] Implement chat service for thread creation and message send/list in `backend/src/modules/chat/chat-service.ts`
- [x] T049 [US3] Implement chat handlers in `backend/src/http/handlers/chat-handlers.ts`
- [x] T050 [US3] Register chat routes in `backend/src/http/routes/chat-routes.ts`

**Checkpoint**: Chat is independently testable for already-accepted requests.

---

## Phase 7: User Story 4 - Viết và đăng đánh giá sách (Priority: P4)

**Goal**: Allow a member to create one valid review per book and update book rating snapshots.

**Independent Test**: Create a review for a book, verify duplicate review prevention, content validation, and recalculation of `ratingSnapshot`.

### Tests for User Story 4

- [x] T051 [P] [US4] Add contract test for `POST /api/reviews` and `GET /api/reviews` in `backend/tests/contract/reviews.contract.test.ts`
- [x] T052 [P] [US4] Add integration test for review creation and rating snapshot recalculation in `backend/tests/integration/reviews.integration.test.ts`

### Implementation for User Story 4

- [x] T053 [P] [US4] Create review repository logic in `backend/src/db/queries/review-queries.ts`
- [x] T054 [US4] Implement review service with rating snapshot recalculation in `backend/src/modules/review/review-service.ts`
- [x] T055 [US4] Implement review handlers in `backend/src/http/handlers/review-handlers.ts`
- [x] T056 [US4] Register review routes in `backend/src/http/routes/review-routes.ts`

**Checkpoint**: Reviews can be created and listed independently after books exist.

---

## Phase 8: User Story 5 - Tương tác với đánh giá của cộng đồng (Priority: P5)

**Goal**: Allow a member to toggle likes on reviews with correct uniqueness and count maintenance.

**Independent Test**: Toggle a review like twice and verify the like record and `likeCount` move between liked/unliked states exactly once.

### Tests for User Story 5

- [x] T057 [P] [US5] Add contract test for `POST /api/reviews/{reviewId}/like-toggle` in `backend/tests/contract/review-like-toggle.contract.test.ts`
- [x] T058 [P] [US5] Add integration test for review like toggling in `backend/tests/integration/review-likes.integration.test.ts`

### Implementation for User Story 5

- [x] T059 [P] [US5] Create review like repository logic in `backend/src/db/queries/review-like-queries.ts`
- [x] T060 [US5] Implement review like toggle service in `backend/src/modules/review/review-like-service.ts`
- [x] T061 [US5] Implement like-toggle handler in `backend/src/http/handlers/post-review-like-toggle.ts`

**Checkpoint**: Review-like interactions work independently for existing review entries.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Finish cross-story operational and compatibility work.

- [x] T062 [P] Add fixture-aligned seed script for users, listings, requests, chats, and reviews in `backend/src/db/seeds/bookflow-seed.ts`
- [x] T063 Add expiry job integration and lazy-expiry guard wiring in `backend/src/modules/exchange/expiry-service.ts`
- [x] T064 [P] Add end-to-end quickstart verification script in `backend/tests/integration/quickstart-smoke.integration.test.ts`
- [x] T065 Update backend implementation notes and runbook references in `specs/003-page-interactions/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies.
- **Phase 2 (Foundational)**: Depends on Phase 1 and blocks all story work.
- **Phase 3 (US0)**: Depends on Phase 2 only.
- **Phase 4 (US1)**: Depends on Phase 2 only.
- **Phase 5 (US2)**: Depends on US1 because requests must exist before owner actions.
- **Phase 6 (US3)**: Depends on US2 because accepted requests create chat threads.
- **Phase 7 (US4)**: Depends on US2 because completed exchanges/books are the first meaningful review source.
- **Phase 8 (US5)**: Depends on US4 because reviews must exist before likes can toggle.
- **Phase 9 (Polish)**: Depends on all desired user stories.

### User Story Dependencies

- **US0 (Nearby discovery)**: Independent after foundations.
- **US1 (Create request)**: Independent after foundations.
- **US2 (Respond to request)**: Depends on US1.
- **US3 (Chat)**: Depends on US2.
- **US4 (Reviews)**: Best implemented after US2.
- **US5 (Review likes)**: Depends on US4.

### Parallel Opportunities

- `T002`, `T003`, `T004`, `T005` can run in parallel.
- `T007` through `T016` are largely parallel after `T006` establishes the app shell.
- In **US0**, `T018`, `T019`, `T020` and `T021`, `T022`, `T023` can run in parallel.
- In **US1**, `T029`, `T030` and `T031`, `T032` can run in parallel.
- In **US3**, repository tasks `T046` and `T047` can run in parallel.
- In **US4/US5**, contract tests and repository tasks can run in parallel before service wiring.

---

## Parallel Example: User Story 0

```bash
# Tests in parallel
Task: "Add contract test for POST /api/discovery-location in backend/tests/contract/discovery-location.contract.test.ts"
Task: "Add contract test for GET /api/listings?sort=distance in backend/tests/contract/listings-distance-sort.contract.test.ts"
Task: "Add integration test for discovery ranking and manual-area fallback in backend/tests/integration/discovery-ranking.integration.test.ts"

# Data/repository work in parallel
Task: "Create discovery location repository logic in backend/src/db/queries/discovery-location-queries.ts"
Task: "Create listing discovery repository with distance sort support in backend/src/db/queries/listing-discovery-queries.ts"
Task: "Implement approximate-distance and privacy helpers in backend/src/modules/exchange/distance-service.ts"
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: US0 nearby discovery
4. Complete Phase 4: US1 request creation
5. **STOP and VALIDATE** nearby search + request creation as the first end-to-end MVP

### Incremental Delivery

1. Setup + Foundations
2. Add **US0** → validate nearby discovery
3. Add **US1** → validate request creation
4. Add **US2** → validate request lifecycle
5. Add **US3** → validate accepted-request chat
6. Add **US4** → validate reviews and rating updates
7. Add **US5** → validate community review interactions

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together.
2. After foundations:
   - Developer A: US0 nearby discovery
   - Developer B: US1 request creation
3. After US1 completes:
   - Developer A: US2 request transitions
   - Developer B: US4 reviews
4. After US2 completes:
   - Developer A: US3 chat
   - Developer B: US5 review likes

---

## Notes

- Every task follows the required checklist format with checkbox, task ID, optional `[P]`, optional story label, and exact file path.
- Contract, integration, and targeted unit-adjacent tasks are included because the design artifacts explicitly require backend test coverage.
- The current design artifacts are slightly inconsistent on nearby-discovery details; tasks prioritize the latest `spec.md` requirements while preserving the existing backend plan structure.
