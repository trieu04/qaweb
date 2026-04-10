# Implementation Plan: Xử lý logic nghiệp vụ cho trang web Bookflow

**Branch**: `003-page-interactions` | **Date**: 2026-04-11 | **Spec**: `/home/devt/projects/qaweb/specs/003-page-interactions/spec.md`
**Input**: Feature specification from `/home/devt/projects/qaweb/specs/003-page-interactions/spec.md`

## Summary

Enable the existing Bookflow frontend exchange flow with a backend-focused service slice that supports nearby discovery, request creation and resolution, chat thread/message persistence, reviews/likes, request expiry, rate limiting, and audit logging. The selected approach is a modular monolith web backend in a new `backend/` workspace backed by a single relational data store, explicit state-transition rules, scheduled request expiry with lazy validation fallback, idempotent mutation endpoints, privacy-minimized discovery-location handling, and HTTP contracts tailored to the already-approved frontend routes from `002-bookflow-ui`.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 24.x  
**Primary Dependencies**: Node.js HTTP service layer, request schema validation with Zod, Fastify routing/middleware, SQLite-backed persistence for MVP transactional state, background scheduler/worker, HTTP contracts  
**Storage**: Relational database for transactional domain state, audit events, idempotency records, and rate-limit counters  
**Testing**: TypeScript unit tests, integration tests for state transitions and persistence, contract tests for HTTP endpoints  
**Target Platform**: Linux server backend supporting the existing responsive web frontend  
**Project Type**: Web application backend service  
**Performance Goals**: Discovery ranking should return nearby results without noticeable delay for the fixture-backed MVP; request creation and accept/reject flows should complete without noticeable user delay; chat sends should persist and become retrievable within 3 seconds under normal conditions; expiry sweeps should keep 7-day timeout accuracy aligned with SC-008  
**Constraints**: Must preserve existing approved frontend slice without introducing new screens, must stay exchange-first, must keep Vietnamese user-facing error strings, must serialize conflicting accept operations safely, must support idempotent retries for mutations, must avoid distributed-service complexity for the first backend slice, and must not expose precise member coordinates through discovery responses  
**Scale/Scope**: Existing Bookflow routes `/exchange`, `/exchange/:listingId`, `/requests`, global chat widget, and `/reviews`; nearby discovery plus exchange/chat/review backend behavior; sized for MVP traffic and a single deployable backend service

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Frontend-first slice defined: **PASS**. The user-visible slice already exists in `002-bookflow-ui`; this plan only enables the approved flows for exchange detail, requests, reviews, and chat without adding new surfaces.
- Figma alignment confirmed: **PASS**. No new or materially changed screens are introduced; the approved design exports under `docs/design` from `002-bookflow-ui` remain the source of truth for existing UI.
- Exchange-first scope preserved: **PASS**. The backend scope only supports listing/request/handoff/trust operations for direct book exchange and does not introduce checkout or generic ecommerce behavior.
- Responsive behavior defined: **PASS**. Existing responsive expectations remain owned by `002-bookflow-ui`; this backend slice does not change responsive behavior and must preserve the current frontend contract unchanged.
- Trust and safety basics covered: **PASS**. The plan includes request integrity, rate limiting, audit logging, owner trust fields in read models, safe handoff location validation, nearby-discovery privacy limits, and an explicit note that report/block remains deferred beyond this backend slice.
- Spec-gated execution preserved: **PASS WITH DOCUMENTED ASSUMPTIONS**. Clarification was skipped, so planning proceeds with explicit defaults recorded in `research.md` for expiry enforcement, completion trigger, discovery location handling, message throttling, and offered-book reservation.

## Project Structure

### Documentation (this feature)

```text
specs/003-page-interactions/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── backend-http-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── app/
│   ├── http/
│   │   ├── routes/
│   │   ├── handlers/
│   │   └── middleware/
│   ├── modules/
│   │   ├── exchange/
│   │   ├── chat/
│   │   ├── review/
│   │   └── safety/
│   ├── db/
│   │   ├── schema/
│   │   ├── queries/
│   │   └── migrations/
│   ├── jobs/
│   └── lib/
└── tests/
    ├── contract/
    ├── integration/
    └── unit/

frontend/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── fixtures/
│   ├── lib/
│   ├── pages/
│   └── styles/
└── tests/
```

**Structure Decision**: Keep the existing `frontend/` application intact and add a single `backend/` workspace for the first real service implementation. The backend is organized as a modular monolith: `exchange` owns discovery location intake, listing ranking, request lifecycle, and reservation rules; `chat` owns threads/messages; `review` owns reviews/likes/rating snapshots; and `safety` owns rate limiting, audit logging, and content guards.

**Frontend Delivery Priority**: The already-approved frontend slice remains first: exchange discovery, exchange detail request initiation, requests management, review feed, and global chat widget. This backend plan exists only to enable those routes with persistent state while intentionally deferring new screens, design changes, authentication UX, moderation UI, notifications UI, and profile/settings flows.

## Backend Slice Definition

### Primary user-facing flow enabled first

1. Member opens `/exchange`, opts into nearby discovery, and receives distance-prioritized listings.
2. Member opens `/exchange/:listingId` and submits an exchange request.
3. Owner opens `/requests` and accepts or rejects the request.
4. Accepted request creates or reuses a chat thread for the global widget.
5. Members complete the exchange and can write a review on `/reviews`.

### Planning defaults adopted because clarification was skipped

- `locationLabel` is a required free-text handoff location field with backend validation for presence, length, and basic unsafe-content rejection.
- Discovery location is a separate opt-in input that may come from browser geolocation or manual area fallback.
- Nearby discovery stores reduced-precision or session-scoped location preference data and returns only computed distance metadata.
- Pending requests expire after 7 days using persisted `expiresAt` plus a scheduled sweeper; read-path lazy validation is used as a safety net.
- `completed` is a manual transition after an accepted exchange is confirmed complete by a participant action or service command.
- Accepted exchanges reserve the requested book and the offered books participating in that accepted request to prevent double-booking.
- Chat throttling defaults to `30 messages / 5 minutes / member`, while exchange request creation remains `10 requests / day / member`.

## Phase Outputs

### Phase 0 research goals

- Resolve skipped clarification decisions into explicit architecture defaults.
- Resolve nearby-discovery privacy and ranking defaults into explicit backend behavior.
- Select safe concurrency and idempotency patterns for conflicting accept operations and repeated mutation retries.
- Define a minimal trust/safety backend posture compatible with the existing frontend slice.

### Phase 1 design goals

- Model discovery, request, book, chat, review, like, audit, idempotency, and throttling data explicitly.
- Define backend HTTP contracts that map directly to the current frontend routes and fixture entities.
- Produce a quickstart that exercises nearby discovery, happy path exchange flow, expiry, retry, and concurrency scenarios.

## Complexity Tracking

No constitutional violations require justification for planning. The only elevated assumption is that backend-only work is allowed because it directly enables an existing approved frontend slice without changing visual behavior.
