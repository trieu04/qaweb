# Backend HTTP Contract: Bookflow Exchange Logic

## Purpose

Define the HTTP surface needed to replace the current frontend fixture-backed flows for exchange requests, chat, reviews, and likes without changing route structure or UI ownership.

## Contract Principles

- All mutating endpoints accept `Idempotency-Key`.
- All user-facing error messages returned to the frontend are Vietnamese-ready.
- Read models must preserve existing frontend field names where already established by fixtures (`requesterId`, `recipientId`, `locationLabel`, `contextLabel`, `ratingSnapshot`, `deliveryState`).
- No new frontend routes are introduced by this contract.
- Discovery location is separate from exchange handoff location.
- Discovery responses may include `distanceKm`, `distancePriorityRank`, and `ownerAreaLabel`, but never precise coordinates.

## Endpoints

### 0. Save discovery location preference

- **Method**: `POST /api/discovery-location`
- **Purpose**: Persist the current member's opt-in nearby-discovery input for ranking exchange listings.

#### Request body

```json
{
  "source": "browser-geolocation",
  "areaLabel": "Quận 1, TP. Hồ Chí Minh",
  "latitude": 10.7765,
  "longitude": 106.7009
}
```

#### Success response

```json
{
  "source": "browser-geolocation",
  "areaLabel": "Quận 1, TP. Hồ Chí Minh",
  "expiresAt": "2026-04-11T12:00:00.000Z"
}
```

### 0A. List nearby-ranked exchange listings

- **Method**: `GET /api/listings?query=&genre=&condition=&sort=default|distance`
- **Purpose**: Back `/exchange` with default or distance-priority ranking.

#### Success response

```json
{
  "items": [
    {
      "id": "listing-2",
      "title": "Project Hail Mary",
      "ownerId": "user-1",
      "ownerAreaLabel": "Quận 1, TP. Hồ Chí Minh",
      "distanceKm": 1.8,
      "distancePriorityRank": 1,
      "ratingSnapshot": 4.6,
      "availabilityStatus": "available"
    }
  ],
  "sort": "distance",
  "distanceSource": "browser-geolocation"
}
```

### 1. Create exchange request

- **Method**: `POST /api/exchange-requests`
- **Purpose**: Create a pending exchange request from the exchange detail flow.

#### Request body

```json
{
  "requestedBookId": "listing-2",
  "offeredBookIds": ["listing-1"],
  "locationLabel": "Thư viện Tổng hợp Quận 1",
  "message": "Mình muốn đổi sách vào cuối tuần này."
}
```

#### Success response

```json
{
  "id": "request-101",
  "status": "pending",
  "requesterId": "user-2",
  "recipientId": "user-1",
  "requestedBookId": "listing-2",
  "offeredBookIds": ["listing-1"],
  "locationLabel": "Thư viện Tổng hợp Quận 1",
  "message": "Mình muốn đổi sách vào cuối tuần này.",
  "createdAt": "2026-04-11T09:00:00.000Z",
  "updatedAt": "2026-04-11T09:00:00.000Z",
  "expiresAt": "2026-04-18T09:00:00.000Z"
}
```

#### Error cases

- duplicate pending request
- offered book does not belong to requester
- requested book is unavailable
- invalid or empty `locationLabel`

### 2. List exchange requests

- **Method**: `GET /api/exchange-requests?tab=incoming|outgoing&status=pending|accepted|rejected|expired|completed`
- **Purpose**: Back `/requests` with tab and status filtering.

#### Response shape

```json
{
  "items": [
    {
      "id": "request-1",
      "status": "pending",
      "requesterId": "user-2",
      "recipientId": "user-1",
      "requestedBookId": "listing-2",
      "offeredBookIds": ["listing-1"],
      "locationLabel": "Thư viện Tổng hợp Quận 1",
      "createdAt": "2026-04-07T09:00:00.000Z",
      "updatedAt": "2026-04-07T09:00:00.000Z"
    }
  ]
}
```

### 3. Accept exchange request

- **Method**: `POST /api/exchange-requests/{requestId}/accept`
- **Purpose**: Owner accepts a pending exchange request.

#### Behavior

- locks the request and involved listings
- transitions request to `accepted`
- reserves requested and offered books
- expires conflicting pending requests for the same requested book
- creates the chat thread if absent

### 4. Reject exchange request

- **Method**: `POST /api/exchange-requests/{requestId}/reject`
- **Purpose**: Owner rejects a pending exchange request.

### 5. Complete accepted exchange

- **Method**: `POST /api/exchange-requests/{requestId}/complete`
- **Purpose**: Mark a previously accepted exchange as completed after handoff.

#### Behavior

- request transitions `accepted -> completed`
- participating books transition `pending -> exchanged`
- member exchange counters can be updated asynchronously or in the same transaction

### 6. List chat threads

- **Method**: `GET /api/chat/threads`
- **Purpose**: Feed the global chat widget with available exchange conversations.

### 7. List chat messages for a thread

- **Method**: `GET /api/chat/threads/{threadId}/messages`
- **Purpose**: Load message history in chronological order.

### 8. Send chat message

- **Method**: `POST /api/chat/threads/{threadId}/messages`
- **Purpose**: Persist a new chat message for a valid participant.

#### Request body

```json
{
  "body": "Mình xác nhận gặp ở thư viện công cộng nhé.",
  "clientMessageKey": "msg-client-123"
}
```

#### Success response

```json
{
  "id": "message-21",
  "threadId": "thread-1",
  "senderId": "user-1",
  "body": "Mình xác nhận gặp ở thư viện công cộng nhé.",
  "sentAt": "2026-04-11T09:02:00.000Z",
  "deliveryState": "sent"
}
```

### 9. Create review

- **Method**: `POST /api/reviews`
- **Purpose**: Create one review per member/book pair.

### 10. List reviews

- **Method**: `GET /api/reviews?filter=all|top-rated|fiction|non-fiction|recent&q=`
- **Purpose**: Back the existing review feed filters.

### 11. Toggle review like

- **Method**: `POST /api/reviews/{reviewId}/like-toggle`
- **Purpose**: Toggle like state for the acting member.

#### Success response

```json
{
  "reviewId": "review-1",
  "liked": true,
  "likeCount": 25
}
```

## Shared Error Contract

```json
{
  "error": {
    "code": "REQUEST_ALREADY_EXISTS",
    "message": "Yêu cầu trao đổi tương tự đã tồn tại.",
    "details": {
      "requestId": "request-1"
    }
  }
}
```

## Shared Security and Reliability Rules

- `Idempotency-Key` is required for all mutating endpoints.
- Accept/reject/complete operations require actor authorization against the request.
- Request creation is limited to `10/day/member`.
- Chat send is limited to `30 messages / 5 minutes / member`.
- Every mutating endpoint emits an audit event.
- Nearby-discovery location input is only accepted after explicit user action.
