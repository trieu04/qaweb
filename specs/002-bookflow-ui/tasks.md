# Tasks: Bookflow UI Foundation

**Input**: Design documents from `/specs/002-bookflow-ui/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Validation**: The feature emphasizes implementation work, but fidelity, responsive behavior, trust/safety, accessibility, and route-level verification remain required quality gates for completion.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `frontend/src/`, `frontend/tests/`
- **Feature docs**: `specs/002-bookflow-ui/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the frontend workspace and baseline tooling required for all design screens.

- [X] T001 Create the frontend workspace structure in `frontend/src/app`, `frontend/src/components/ui`, `frontend/src/components/shared`, `frontend/src/features`, `frontend/src/pages`, `frontend/src/fixtures`, `frontend/src/lib`, `frontend/src/styles`, and `frontend/tests`
- [X] T002 Initialize the Vite + React + TypeScript app configuration in `frontend/package.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/index.html`, and `frontend/src/app/main.tsx`
- [X] T003 [P] Configure Tailwind CSS v4 and shared styling inputs in `frontend/postcss.config.js` and `frontend/src/styles/index.css`
- [X] T004 [P] Configure React Router bootstrap and root app shell wiring in `frontend/src/app/App.tsx` and `frontend/src/app/router.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared design fidelity, fixtures, and route-level foundations that block all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Extract and encode design tokens from `docs/design/*-css.txt` and `docs/design/Brand_color-css.txt` into `frontend/src/styles/tokens.ts` and configure matching Tailwind v4 colors in the CSS theme layer inside `frontend/src/styles/index.css`
- [X] T006 [P] Create shared utility helpers for class composition, route constants, and asset references in `frontend/src/lib/utils.ts`, `frontend/src/lib/routes.ts`, and `frontend/src/lib/designReferences.ts`
- [X] T007 [P] Create the base fixture entity types in `frontend/src/lib/types.ts` using `specs/002-bookflow-ui/data-model.md` as the source
- [X] T008 [P] Seed user, listing, request, review, and chat fixture modules in `frontend/src/fixtures/users.ts`, `frontend/src/fixtures/listings.ts`, `frontend/src/fixtures/requests.ts`, `frontend/src/fixtures/reviews.ts`, and `frontend/src/fixtures/chat.ts`
- [X] T009 [P] Build shared UI primitives for buttons, inputs, badges, chips, tabs, avatars, and ratings in `frontend/src/components/ui/Button.tsx`, `frontend/src/components/ui/Input.tsx`, `frontend/src/components/ui/Badge.tsx`, `frontend/src/components/ui/StatusChip.tsx`, `frontend/src/components/ui/Tabs.tsx`, `frontend/src/components/ui/Avatar.tsx`, and `frontend/src/components/ui/RatingStars.tsx`
- [X] T010 [P] Build shared content primitives for cards, section headings, breadcrumbs, and empty/error/loading states in `frontend/src/components/ui/Card.tsx`, `frontend/src/components/ui/SectionHeading.tsx`, `frontend/src/components/ui/Breadcrumbs.tsx`, `frontend/src/components/ui/EmptyState.tsx`, `frontend/src/components/ui/ErrorState.tsx`, and `frontend/src/components/ui/LoadingSkeleton.tsx`
- [X] T010A [P] [FR-010] Define accessible interaction patterns for navigation, filters, tabs, cards, forms, and chat controls in `frontend/src/components/ui/` and document expected labels, focus behavior, and non-color-only status communication in `specs/002-bookflow-ui/quickstart.md`
- [X] T011 Create the global shared shell components in `frontend/src/components/shared/Header.tsx`, `frontend/src/components/shared/Footer.tsx`, and `frontend/src/components/shared/PageLayout.tsx`
- [X] T012 Create reusable exchange-domain shared components in `frontend/src/components/shared/BookCard.tsx`, `frontend/src/components/shared/TrustCard.tsx`, `frontend/src/components/shared/RequestCard.tsx`, and `frontend/src/components/shared/ReviewCard.tsx`
- [X] T013 Create the global floating chat widget shell in `frontend/src/components/shared/FloatingChatWidget.tsx`
- [X] T014 Establish route layout composition and global widget mounting in `frontend/src/app/App.tsx` and `frontend/src/app/router.tsx`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Explore available books for exchange (Priority: P1) 🎯 MVP

**Goal**: Deliver the homepage, exchange listing, and exchange detail flows so visitors can understand Bookflow and browse books confidently.

**Independent Test**: Open `/`, continue to `/exchange`, apply search/filter interactions, and open `/exchange/:listingId` on desktop, tablet, and mobile while comparing the UI to the paired PNG and CSS exports.

### Implementation for User Story 1

- [X] T015 [P] [US1] Implement homepage content sections from `docs/design/HOMEPAGE.png` and `docs/design/HOMEPAGE-css.txt` in `frontend/src/features/exchange/homeSections.tsx`
- [X] T016 [US1] Assemble the homepage route in `frontend/src/pages/HomePage.tsx`
- [X] T017 [P] [US1] Implement exchange browse filters, quick guide, and results toolbar from `docs/design/EXCHANGE.png` and `docs/design/EXCHANGE-css.txt` in `frontend/src/features/exchange/ExchangeFilters.tsx` and `frontend/src/features/exchange/ExchangeToolbar.tsx`
- [X] T018 [P] [US1] Implement the exchange listing grid and listing-card fidelity states in `frontend/src/features/exchange/ExchangeGrid.tsx`
- [X] T019 [US1] Assemble the exchange listing route in `frontend/src/pages/ExchangePage.tsx`
- [X] T020 [P] [US1] Implement exchange detail media, metadata, trust card, and request-entry panel from `docs/design/EXCHANGE DETAIL.png` and `docs/design/EXCHANGE DETAIL-css.txt` in `frontend/src/features/exchange/ExchangeDetailView.tsx`
- [X] T020A [US1] [TS-003] Add safe handoff guidance to the exchange detail request-entry context in `frontend/src/features/exchange/ExchangeDetailView.tsx`
- [X] T021 [US1] Assemble the exchange detail route in `frontend/src/pages/ExchangeDetailPage.tsx`
- [X] T022 [US1] Add loading, empty, unavailable, and error states for homepage, exchange listing, and exchange detail in `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/ExchangePage.tsx`, and `frontend/src/pages/ExchangeDetailPage.tsx`
- [X] T023 [US1] Add responsive layout behavior for homepage, exchange listing, and exchange detail in `frontend/src/styles/home.css`, `frontend/src/styles/exchange.css`, and `frontend/src/styles/exchange-detail.css`
- [X] T024 [US1] Validate PNG/CSS fidelity for the US1 journey against `docs/design/HOMEPAGE.*`, `docs/design/EXCHANGE.*`, and `docs/design/EXCHANGE DETAIL.*` in `specs/002-bookflow-ui/quickstart.md`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Review and act on exchange requests (Priority: P2)

**Goal**: Deliver the requests screen so members can review sent/received requests, understand statuses, and inspect available actions safely.

**Independent Test**: Open `/requests`, switch between request groups, filter by status, and verify pending, accepted, rejected, expired, and completed cards render correctly with clear actions.

### Implementation for User Story 2

- [X] T025 [P] [US2] Implement request tabs, filter chips, and request-list scaffolding from `docs/design/REQUEST.png` and `docs/design/REQUEST-css.txt` in `frontend/src/features/requests/RequestsFilters.tsx`
- [X] T026 [P] [US2] Implement request-card status variants and action clusters in `frontend/src/features/requests/RequestsList.tsx`
- [X] T027 [US2] Assemble the requests route in `frontend/src/pages/RequestsPage.tsx`
- [X] T028 [US2] Add loading, empty, status-specific, disabled-action, and error states for requests in `frontend/src/pages/RequestsPage.tsx`
- [X] T029 [US2] Add responsive behavior for requests filters, cards, and actions in `frontend/src/styles/requests.css`
- [X] T030 [US2] Validate PNG/CSS fidelity for the requests journey against `docs/design/REQUEST.*` in `specs/002-bookflow-ui/quickstart.md`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Build trust through reviews and conversation (Priority: P3)

**Goal**: Deliver the review feed and floating chat widget so members can build trust and continue exchange conversations without losing context.

**Independent Test**: Open `/reviews`, inspect review states and filters, then open the global chat widget from an exchange-related context and verify context-rich conversation behavior across supported breakpoints.

### Implementation for User Story 3

- [ ] T031 [P] [US3] Implement review feed filters, search shell, and review-card layout from `docs/design/REVIEW.png` and `docs/design/REVIEW-css.txt` in `frontend/src/features/reviews/ReviewsFilters.tsx` and `frontend/src/features/reviews/ReviewsFeed.tsx`
- [ ] T032 [US3] Assemble the reviews route in `frontend/src/pages/ReviewsPage.tsx`
- [ ] T033 [P] [US3] Implement chat widget context bar, message feed, and composer from `docs/design/Floating Chat Widget Container.png` and `docs/design/Floating Chat Widget Container-css.txt` in `frontend/src/features/chat/ChatWidgetPanel.tsx`
- [ ] T034 [US3] Implement chat trigger, unread state, expand/collapse logic, and route-safe mounting in `frontend/src/features/chat/ChatWidgetTrigger.tsx` and `frontend/src/components/shared/FloatingChatWidget.tsx`
- [ ] T035 [US3] Add loading, empty, error, disabled-action, collapsed, expanded, and send-state handling for reviews and chat in `frontend/src/pages/ReviewsPage.tsx` and `frontend/src/components/shared/FloatingChatWidget.tsx`
- [ ] T036 [US3] Add responsive behavior for reviews and the floating chat widget in `frontend/src/styles/reviews.css` and `frontend/src/styles/chat-widget.css`
- [ ] T037 [US3] Validate PNG/CSS fidelity for the reviews and chat journey against `docs/design/REVIEW.*` and `docs/design/Floating Chat Widget Container.*` in `specs/002-bookflow-ui/quickstart.md`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T038 [P] Refine mobile navigation, shared spacing, and cross-route visual consistency in `frontend/src/components/shared/Header.tsx`, `frontend/src/components/shared/PageLayout.tsx`, and `frontend/src/styles/index.css`
- [ ] T039 [P] Add route-level lazy loading and resilient error boundaries in `frontend/src/app/router.tsx` and `frontend/src/app/App.tsx`
- [ ] T040 Harden trust/safety affordances and placeholder report/block actions in `frontend/src/components/shared/TrustCard.tsx`, `frontend/src/features/requests/RequestsList.tsx`, `frontend/src/features/reviews/ReviewsFeed.tsx`, and `frontend/src/components/shared/FloatingChatWidget.tsx`
- [ ] T040A Verify keyboard access, visible focus treatment, accessible naming, and non-color-only status communication across all primary routes and the floating chat widget in `specs/002-bookflow-ui/quickstart.md`
- [ ] T040B [FR-009] Audit Vietnamese-first copy, labels, navigation text, status labels, and chat/request actions against approved designs in `frontend/src/pages`, `frontend/src/components/shared`, and `specs/002-bookflow-ui/quickstart.md`
- [ ] T040C [TS-003] Add and verify safe handoff reminders in request and chat contexts in `frontend/src/features/requests/RequestsList.tsx`, `frontend/src/features/chat/ChatWidgetPanel.tsx`, and `specs/002-bookflow-ui/quickstart.md`
- [ ] T041 Run the quickstart verification pass for all routes and update implementation notes in `specs/002-bookflow-ui/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **User Story 2 (Phase 4)**: Depends on Foundational completion and can integrate after US1 shared patterns exist
- **User Story 3 (Phase 5)**: Depends on Foundational completion and benefits from US1/US2 shared trust context patterns
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - MVP route set
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) but should follow US1 so request flows reuse established browse/detail patterns
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) but should follow US1/US2 so reviews and chat reuse trust and exchange context primitives

### Within Each User Story

- Shared feature components before route assembly
- Route assembly before state completion
- State completion before responsive refinement
- Responsive refinement before PNG/CSS fidelity validation

### Parallel Opportunities

- T003 and T004 can run in parallel after T002
- T005 through T010 can run in parallel in Foundational phase
- T015 and T017 can run in parallel within US1
- T025 and T026 can run in parallel within US2
- T031 and T033 can run in parallel within US3
- T038 and T039 can run in parallel in the Polish phase

---

## Parallel Example: User Story 1

```bash
# Launch shared US1 feature construction in parallel:
Task: "Implement homepage content sections in frontend/src/features/exchange/homeSections.tsx"
Task: "Implement exchange browse filters and toolbar in frontend/src/features/exchange/ExchangeFilters.tsx and frontend/src/features/exchange/ExchangeToolbar.tsx"
Task: "Implement exchange detail view in frontend/src/features/exchange/ExchangeDetailView.tsx"
```

---

## Parallel Example: User Story 3

```bash
# Launch review/chat feature work in parallel:
Task: "Implement reviews filters and feed in frontend/src/features/reviews/ReviewsFilters.tsx and frontend/src/features/reviews/ReviewsFeed.tsx"
Task: "Implement chat widget panel in frontend/src/features/chat/ChatWidgetPanel.tsx"
Task: "Implement chat trigger and widget mounting in frontend/src/features/chat/ChatWidgetTrigger.tsx and frontend/src/components/shared/FloatingChatWidget.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Compare `/`, `/exchange`, and `/exchange/:listingId` against their paired PNG/CSS exports
5. Demo the browse flow before expanding into requests and trust surfaces

### Incremental Delivery

1. Complete Setup + Foundational → foundation ready
2. Add User Story 1 → validate independently → demo MVP
3. Add User Story 2 → validate independently → demo request flow
4. Add User Story 3 → validate independently → demo trust/review/chat flow
5. Finish Polish phase for cross-route consistency and fidelity hardening

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Shared fidelity review happens at the end of each story phase using the paired PNG/CSS references

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story remains independently completable and testable
- Every route implementation must use both the PNG export and the paired Figma CSS text export as fidelity references
- Tasks intentionally avoid backend persistence because the current plan defers it behind fixture-backed UI delivery
