# Research: Xử lý logic nghiệp vụ cho trang web Bookflow

## Decision 0: Add opt-in nearby discovery with privacy-minimized location handling

- **Decision**: Support an explicit discovery flow where members can provide browser geolocation or manual area input, then receive listings sorted by nearest approximate distance.
- **Rationale**: The latest specification prioritizes nearby exchange opportunities while explicitly forbidding public exposure of precise coordinates. The implemented backend uses a separate discovery-location preference and only returns computed `distanceKm` plus `ownerAreaLabel`.
- **Alternatives considered**:
  - Reuse `locationLabel` for ranking: rejected because handoff text is not a reliable ranking input.
  - Store precise coordinates permanently: rejected because it adds unnecessary privacy risk for the MVP.

## Decision 1: Use a modular monolith backend with one transactional relational database

- **Decision**: Implement the first backend slice as a single deployable service with domain modules (`exchange`, `chat`, `review`, `safety`) backed by one relational database.
- **Rationale**: The feature needs strong transactional guarantees for conflicting accept operations, duplicate-prevention, review/like integrity, and expiry handling. A modular monolith keeps those invariants simple while matching the repo’s current maturity level and avoiding distributed coordination overhead.
- **Alternatives considered**:
  - Microservices for exchange/chat/review: rejected because it adds operational complexity before the domain invariants are stable.
  - Continue with frontend-only fixtures: rejected because this feature specifically targets real backend logic.

## Decision 2: Persist `expiresAt` and enforce request expiry with a scheduled sweeper plus lazy validation fallback

- **Decision**: Store `expiresAt = createdAt + 7 days` on every pending exchange request, run a recurring expiry job to transition overdue requests to `expired`, and also reject stale pending requests during read/write paths if the job has not processed them yet.
- **Rationale**: The spec requires 100% correct expiry behavior. A scheduled sweeper gives operational control, while lazy validation prevents stale records from remaining actionable if the scheduler is delayed.
- **Alternatives considered**:
  - Scheduler-only expiry: simpler, but stale requests can remain actionable during job failures or delays.
  - Read-time computed expiry only: rejected because untouched requests would never be durably transitioned.

## Decision 3: Reserve all books involved in an accepted exchange

- **Decision**: When an exchange request is accepted, reserve the requested book and all offered books on that accepted request in the same transaction.
- **Rationale**: The frontend spec only states the requested book becomes unavailable, but the offered books also become part of a committed exchange. Reserving all participating books prevents the same offered book from being accepted in another exchange concurrently.
- **Alternatives considered**:
  - Reserve only the requested book: rejected because offered books could be double-booked.
  - Reserve books only at manual completion: rejected because conflicts would remain unresolved during the accepted phase.

## Decision 4: Use explicit idempotency keys plus database uniqueness for mutation safety

- **Decision**: Require an `Idempotency-Key` or equivalent client request ID for mutating endpoints and persist the request fingerprint plus response for safe retry. Back that with database uniqueness constraints for duplicate-sensitive resources.
- **Rationale**: The spec requires idempotent handling of duplicate clicks and retries. Idempotency records cover network retries, while DB constraints cover race conditions and duplicate resource creation.
- **Alternatives considered**:
  - Database constraints only: helps integrity, but cannot replay the original response safely to retried clients.
  - Application memory cache only: rejected because it fails across process restarts and multiple instances.

## Decision 5: Keep `locationLabel` as required free text with bounded validation

- **Decision**: Treat `locationLabel` as a required user-supplied handoff label stored as text, validated for presence, bounded length, and basic content safety; do not require geocoding or a managed safe-location catalog in this slice.
- **Rationale**: Existing fixture data and UI copy already treat location as human-readable text. This preserves frontend compatibility and keeps the backend trust/safety posture lightweight while separating handoff location from nearby-discovery inputs.
- **Alternatives considered**:
  - Predefined safe-location catalog: rejected because the current UI and fixtures do not support it.
  - Optional location only after acceptance: rejected because the current request model already includes location context.

## Decision 6: Model request completion as an explicit post-accept transition

- **Decision**: Keep the request state machine `pending -> accepted | rejected | expired`, then `accepted -> completed` via an explicit completion action after handoff succeeds.
- **Rationale**: The existing fixtures and spec include `completed`, so the service needs a durable way to mark the trade finished and then transition participating books from reserved to exchanged.
- **Alternatives considered**:
  - Auto-complete after a timeout: rejected because physical handoff success cannot be inferred reliably.
  - Remove `completed` entirely: rejected because it would break fixture compatibility and completed-exchange counts.

## Decision 7: Persist only transport-stable chat delivery states in the backend

- **Decision**: The backend persists `sent`, `read`, and `failed` as durable states; transient `sending` remains a client-side optimistic state. One chat thread is created per accepted exchange request.
- **Rationale**: The frontend fixture type includes `sending`, but that state is transport/transient. Persisting only stable states keeps the backend model simpler while preserving the UI contract once the client confirms the message write.
- **Alternatives considered**:
  - Persist every transport state including `sending`: rejected because it adds noisy transient records without backend value.
  - Create chat threads before request acceptance: rejected because the spec ties chat threads to accepted exchanges.

## Decision 8: Use append-only audit events and simple per-member throttling

- **Decision**: Record append-only audit events for request creation, request status changes, chat sends, review creation, and review-like toggles. Apply request throttling per member/day and chat throttling per member/5-minute window.
- **Rationale**: The spec requires trust/safety support and dispute-readiness. Append-only audit records preserve sequence integrity, while simple member-based throttles are enough for the MVP without introducing separate infrastructure.
- **Alternatives considered**:
  - Database plugin auditing only: rejected because business-level context would be incomplete.
  - Edge-only rate limiting: rejected because the service still needs actor-aware limits.

## Decision 9: Keep report/block as an explicit defer, but preserve extension points

- **Decision**: Do not implement moderation/report/block endpoints in this slice, but preserve audit metadata and contract room for later moderation workflows.
- **Rationale**: The constitution requires trust/safety posture acknowledgement, but the current feature spec is about backend transaction integrity for existing flows. Explicitly deferring moderation avoids hidden scope creep while still documenting the gap.
- **Alternatives considered**:
  - Add full moderation backend now: rejected as unrelated breadth expansion.
  - Omit the topic entirely: rejected because constitution review expects the posture to be acknowledged.
