# Quickstart: Bookflow Backend Logic Slice

## Goal

Stand up the first backend service for Bookflow so the approved frontend routes can replace fixture data with persistent exchange, chat, review, and like behavior.

## 1. Create the backend workspace

```text
backend/
├── src/
│   ├── app/
│   ├── http/
│   ├── modules/
│   ├── db/
│   ├── jobs/
│   └── lib/
└── tests/
    ├── unit/
    ├── integration/
    └── contract/
```

## 2. Implement the domain modules in this order

1. `exchange discovery` — discovery location intake, distance computation, ranked listing queries
2. `exchange` — request creation, accept/reject/complete, expiry, reservation rules
3. `chat` — thread creation on accept, message persistence, read/update helpers
4. `review` — create review, compute `ratingSnapshot`, toggle likes
5. `safety` — rate limiting, audit logging, content guards

## 3. Seed baseline data

- Seed 4 users matching the current frontend fixture identities
- Seed 6 listings matching fixture books and ownership
- Seed approximate owner-area / reduced-precision discovery coordinates for listings used in nearby ranking
- Seed a few requests for each status: pending, accepted, rejected, expired, completed
- Seed at least 2 chat threads and 5 messages
- Seed at least 5 reviews and their likes

## 4. Verify the happy path

1. Save a discovery location preference for the current member
2. Query `/api/listings?sort=distance` and confirm nearby listings rank first with distance metadata
3. Create a request for an available listing
4. Confirm it appears in outgoing requests for the requester and incoming requests for the owner
5. Accept the request as the owner
6. Confirm:
   - request status becomes `accepted`
   - requested and offered books become `pending`
   - conflicting pending requests for the requested listing become `expired`
   - a chat thread exists for the accepted request
7. Send a chat message and verify it is retrievable in order
8. Complete the request and verify books become `exchanged`
9. Create a review and verify `ratingSnapshot` updates
10. Toggle a like and verify `likeCount` changes exactly once

## 5. Verify failure and concurrency paths

- Retry the same request-creation payload with the same `Idempotency-Key` and verify the original response is replayed
- Deny or omit geolocation input and verify discovery still works with manual-area or default ranking behavior
- Attempt two accept operations against the same requested book and verify only one succeeds
- Attempt request creation with unavailable or self-owned books and verify Vietnamese validation errors
- Attempt sending chat as a non-participant and verify authorization failure
- Attempt duplicate review creation for the same member/book pair and verify rejection
- Force-expire a pending request by advancing time beyond `expiresAt` and running the expiry job

## 6. Required test coverage

- **Unit**: state transition guards, discovery-location validation, distance calculation, review validation, rate-limit counting
- **Integration**: nearby discovery, request creation, accept/reject/complete transaction flows, expiry job, rating snapshot recalculation, like toggle integrity
- **Contract**: request/response shapes in `contracts/backend-http-contract.md`

## 7. Frontend compatibility checks

- Existing frontend field names remain unchanged (`locationLabel`, `contextLabel`, `ratingSnapshot`, `deliveryState`)
- Discovery responses expose `ownerAreaLabel` and computed distance metadata without exposing precise coordinates
- Book detail reads expose trust fields required by `TS-001`
- `/exchange` supports distance-priority sorting through `GET /api/listings?sort=distance`
- `/requests` filters can be satisfied with backend query parameters
- `/reviews` filters can be satisfied without changing the current frontend route shape

## 8. Implemented backend status

- Backend workspace now exists under `backend/` with Fastify, Vitest, and Node SQLite-backed persistence
- Discovery endpoints implemented: `POST /api/discovery-location`, `GET /api/listings`
- Exchange request endpoints implemented: create, list, accept, reject, complete
- Chat endpoints implemented: list threads, list messages, send message
- Review endpoints implemented: create, list, like-toggle
- Smoke validation exists in `backend/tests/integration/quickstart-smoke.integration.test.ts`
