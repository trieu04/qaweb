# Data Model: Xử lý logic nghiệp vụ cho trang web Bookflow

## 1. UserProfile

**Purpose**: Represents a Bookflow member participating in listing, request, chat, and review flows.

### Fields
- `id`: unique identifier
- `displayName`: public member name
- `avatarUrl`: profile image reference
- `locationLabel`: city or public-area summary
- `ratingAverage`: aggregate score across reviews
- `ratingCount`: number of reviews received
- `completedExchangeCount`: total completed exchanges
- `trustBadges`: visible trust indicators
- `onlineStatus`: `online | recently-active | offline`
- `isActive`: whether the member can perform new mutations

### Relationships
- owns many `BookListing`
- sends and receives many `ExchangeRequest`
- authors many `ReviewEntry`
- participates in many `ChatThread`
- triggers many `AuditEvent`

### Validation Rules
- `displayName` is required
- `ratingAverage` is between 0 and 5
- `ratingCount` and `completedExchangeCount` are non-negative integers
- inactive members cannot create new requests, send chat messages, or create reviews

## 1A. DiscoveryLocationPreference

**Purpose**: Represents the current member's temporary nearby-discovery input used to rank listings by approximate distance.

### Fields
- `memberId`: acting member
- `source`: `browser-geolocation | manual-area`
- `areaLabel`: approximate area label for display/fallback use
- `latitudeApprox`: nullable reduced-precision latitude for server-side ranking
- `longitudeApprox`: nullable reduced-precision longitude for server-side ranking
- `capturedAt`: timestamp
- `expiresAt`: timestamp

### Validation Rules
- discovery location is separate from exchange handoff location
- precise coordinates are not exposed in discovery responses
- expired preferences are ignored for ranking

## 2. BookListing

**Purpose**: Represents a book offered for direct exchange.

### Fields
- `id`: unique identifier
- `title`: book title
- `author`: author name
- `genre`: primary genre label
- `condition`: `new | like-new | good | fair`
- `coverImageUrl`: media reference
- `description`: long-form listing description
- `ownerId`: related `UserProfile`
- `ownerAreaLabel`: approximate owner area for nearby-discovery display
- `ownerLatitudeApprox`: nullable reduced-precision latitude for ranking
- `ownerLongitudeApprox`: nullable reduced-precision longitude for ranking
- `ratingSnapshot`: current average rating snapshot used by the frontend
- `availabilityStatus`: `available | pending | exchanged`
- `reservedByRequestId`: nullable accepted request currently reserving the listing
- `updatedAt`: timestamp

### Relationships
- belongs to one `UserProfile`
- appears in many `ExchangeRequest` records as requested or offered book
- can be referenced by many `ReviewEntry` records

### Validation Rules
- `title`, `author`, `genre`, `condition`, and `ownerId` are required
- `availabilityStatus = pending` requires `reservedByRequestId`
- `availabilityStatus = exchanged` implies the listing is no longer eligible for new requests

### State Transitions
- `available -> pending` when an accepted exchange reserves the listing
- `pending -> exchanged` when the accepted exchange is completed
- `pending -> available` only if the accepted exchange is rolled back by an explicit administrative or service-level recovery action

### Discovery Ranking Rules
- listings with resolvable approximate coordinates rank ahead of listings without coordinates when `sort=distance`
- ranking returns computed `distanceKm` and a stable `distancePriorityRank`
- exact coordinates remain internal-only

## 3. ExchangeRequest

**Purpose**: Represents an exchange proposal between two members.

### Fields
- `id`: unique identifier
- `requesterId`: sending member
- `recipientId`: receiving member / owner of requested listing
- `requestedBookId`: target `BookListing`
- `message`: optional note from requester
- `locationLabel`: required free-text handoff location summary
- `status`: `pending | accepted | rejected | expired | completed`
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `expiresAt`: `createdAt + 7 days`
- `acceptedAt`: nullable timestamp
- `completedAt`: nullable timestamp
- `idempotencyKey`: request creation dedupe key

### Relationships
- belongs to two `UserProfile` records
- references one requested `BookListing`
- has many `ExchangeRequestOfferedBook` records
- may create one `ChatThread`
- emits many `AuditEvent` records

### Validation Rules
- requester cannot equal recipient
- requested book must exist, belong to recipient, and be `available` at creation time
- at least one offered book is required
- offered books must belong to requester and be `available` at creation time
- duplicate active request is forbidden for the same `(requesterId, recipientId, requestedBookId)` while status is `pending`
- `locationLabel` is required and bounded to a reasonable text length

### State Transitions
- `pending -> accepted`
- `pending -> rejected`
- `pending -> expired`
- `accepted -> completed`

### Transition Rules
- only `recipientId` may perform `accepted` or `rejected`
- expiry worker or lazy validation may perform `expired`
- completion is a post-handoff action after an accepted exchange
- terminal states (`rejected`, `expired`, `completed`) cannot be changed further

## 4. ExchangeRequestOfferedBook

**Purpose**: Joins offered books to a single exchange request when the requester proposes one or more books.

### Fields
- `requestId`: parent `ExchangeRequest`
- `bookId`: offered `BookListing`
- `createdAt`: timestamp

### Relationships
- belongs to one `ExchangeRequest`
- references one `BookListing`

### Validation Rules
- `(requestId, bookId)` is unique
- all offered books on an accepted request become reserved together

## 5. ChatThread

**Purpose**: Represents one conversation channel for an accepted exchange.

### Fields
- `id`: unique identifier
- `exchangeRequestId`: linked accepted exchange request
- `participantIds`: exactly two member IDs for v1
- `contextLabel`: human-readable summary of the exchange
- `unreadCountByUser`: per-user unread counters
- `lastMessageAt`: nullable timestamp
- `createdAt`: timestamp

### Relationships
- belongs to one `ExchangeRequest`
- has many `ChatMessage`

### Validation Rules
- exactly one thread per accepted exchange request
- participants must match requester and recipient from the linked request
- thread is created lazily on acceptance if absent

## 6. ChatMessage

**Purpose**: Represents one persisted message in an exchange chat thread.

### Fields
- `id`: unique identifier
- `threadId`: parent `ChatThread`
- `senderId`: sending member
- `body`: message text
- `sentAt`: timestamp
- `deliveryState`: `sent | read | failed`
- `clientMessageKey`: optional dedupe key for idempotent retries

### Relationships
- belongs to one `ChatThread`
- belongs to one `UserProfile`

### Validation Rules
- sender must be a thread participant
- `body` cannot be empty
- message length must stay within the backend-defined chat limit
- duplicate `clientMessageKey` for the same sender/thread returns the original message result

## 7. ReviewEntry

**Purpose**: Represents a member-written review for a book involved in exchange activity.

### Fields
- `id`: unique identifier
- `reviewerId`: authoring member
- `bookId`: referenced `BookListing`
- `rating`: integer from 1 to 5
- `headline`: optional short summary
- `body`: required review text
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `likeCount`: denormalized count for fast reads
- `commentCount`: denormalized count reserved for future use

### Relationships
- belongs to one `UserProfile`
- references one `BookListing`
- has many `ReviewLike`

### Validation Rules
- one review per `(reviewerId, bookId)`
- `body` length is 20 to 2000 characters
- `rating` is 1 to 5 inclusive

## 8. ReviewLike

**Purpose**: Represents a member liking a review entry.

### Fields
- `reviewId`: referenced `ReviewEntry`
- `userId`: acting member
- `createdAt`: timestamp

### Relationships
- belongs to one `ReviewEntry`
- belongs to one `UserProfile`

### Validation Rules
- `(reviewId, userId)` is unique
- toggling a like creates or removes this record and updates `ReviewEntry.likeCount`

## 9. AuditEvent

**Purpose**: Append-only event stream for security, dispute handling, and operational review.

### Fields
- `id`: unique identifier
- `actorId`: nullable acting member
- `action`: event type such as `request.created`, `request.accepted`, `chat.message_sent`
- `resourceType`: domain resource name
- `resourceId`: domain resource identifier
- `metadata`: structured event context
- `occurredAt`: timestamp

### Validation Rules
- audit events are append-only
- mutating flows write at least one audit event

## 10. IdempotencyRecord

**Purpose**: Stores request fingerprints and prior responses for idempotent mutation retries.

### Fields
- `idempotencyKey`: client-supplied retry key
- `actorId`: acting member
- `routeKey`: logical endpoint name
- `requestHash`: canonical hash of mutation payload
- `responseStatus`: stored HTTP/domain result status
- `responseBody`: serialized prior response
- `createdAt`: timestamp
- `expiresAt`: retention cutoff

### Validation Rules
- `(actorId, routeKey, idempotencyKey)` is unique
- same key with different payload hash is rejected

## 11. RateLimitBucket

**Purpose**: Tracks mutation budgets for anti-spam enforcement.

### Fields
- `subjectId`: acting member
- `limitType`: `request-create | chat-send`
- `windowStart`: bucket boundary
- `windowEnd`: bucket boundary
- `usageCount`: current usage within the window

### Validation Rules
- one active bucket per `(subjectId, limitType, windowStart)`
- request-create limit defaults to `10/day/member`
- chat-send limit defaults to `30/5-minutes/member`
