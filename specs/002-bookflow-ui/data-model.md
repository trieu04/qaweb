# Data Model: Bookflow UI Foundation

## 1. UserProfile

**Purpose**: Represents a Bookflow member visible across exchange, request, review, and chat experiences.

### Fields
- `id`: unique identifier
- `displayName`: public member name
- `avatarUrl`: profile image
- `locationLabel`: city/district or safe location summary
- `ratingAverage`: average rating value
- `ratingCount`: number of ratings/reviews
- `completedExchangeCount`: completed exchange total
- `trustBadges`: list of visible trust markers (`verified-email`, `verified-phone`, `trusted-member`, etc.)
- `onlineStatus`: `online | recently-active | offline`

### Relationships
- owns many `BookListing`
- sends and receives many `ExchangeRequest`
- authors many `ReviewEntry`
- participates in many `ChatThread`

### Validation Rules
- `displayName` is required
- `ratingAverage` must be between 0 and 5
- `ratingCount` and `completedExchangeCount` must be non-negative integers

## 2. BookListing

**Purpose**: Represents a book available for exchange.

### Fields
- `id`: unique identifier
- `title`: book title
- `author`: author name
- `genre`: primary genre label
- `condition`: `new | like-new | good | fair`
- `coverImageUrl`: cover image path
- `description`: longer listing description
- `ownerId`: related `UserProfile`
- `ratingSnapshot`: optional displayed rating summary for card/detail use
- `availabilityStatus`: `available | pending | exchanged`

### Relationships
- belongs to one `UserProfile`
- can appear in many `ExchangeRequest` records as requested or offered item
- can be referenced by many `ReviewEntry` records

### Validation Rules
- `title`, `author`, `genre`, and `condition` are required
- `description` should clamp safely in UI cards and expand in detail view

## 3. ExchangeRequest

**Purpose**: Represents an exchange proposal between two members.

### Fields
- `id`: unique identifier
- `requesterId`: sending member
- `recipientId`: receiving member
- `requestedBookId`: target `BookListing`
- `offeredBookIds`: one or more offered `BookListing` IDs
- `message`: optional note from requester
- `status`: `pending | accepted | rejected | expired | completed`
- `createdAt`: timestamp
- `updatedAt`: timestamp
- `locationLabel`: meetup or handoff context shown in UI

### Relationships
- belongs to two `UserProfile` records (requester, recipient)
- references one requested `BookListing`
- references one or more offered `BookListing` records
- may spawn one `ChatThread`

### Validation Rules
- must include exactly one requested book
- must include at least one offered book
- action buttons depend on `status`

### State Transitions
- `pending -> accepted`
- `pending -> rejected`
- `pending -> expired`
- `accepted -> completed`

## 4. ReviewEntry

**Purpose**: Represents a community review shown on the review screen.

### Fields
- `id`: unique identifier
- `reviewerId`: authoring member
- `bookId`: related `BookListing`
- `rating`: numeric value from 1 to 5
- `headline`: optional short summary
- `body`: review text
- `createdAt`: timestamp
- `likeCount`: visible engagement count
- `commentCount`: visible engagement count

### Relationships
- belongs to one `UserProfile`
- references one `BookListing`

### Validation Rules
- `rating` must be between 1 and 5
- `body` is required for full review cards

## 5. ChatThread

**Purpose**: Represents contextual exchange messaging inside the floating chat widget.

### Fields
- `id`: unique identifier
- `exchangeRequestId`: linked exchange context
- `participantIds`: exactly two user IDs for v1
- `contextLabel`: human-readable exchange context text
- `unreadCount`: unread message count for current viewer
- `lastMessageAt`: timestamp

### Relationships
- belongs to one `ExchangeRequest`
- has many `ChatMessage`

### Validation Rules
- `contextLabel` is required so the widget always shows the exchange context

## 6. ChatMessage

**Purpose**: Represents a single message inside a chat thread.

### Fields
- `id`: unique identifier
- `threadId`: parent `ChatThread`
- `senderId`: sending member
- `body`: message text
- `sentAt`: timestamp
- `deliveryState`: `sending | sent | failed | read`

### Relationships
- belongs to one `ChatThread`
- belongs to one `UserProfile`

### Validation Rules
- `body` cannot be empty
- `deliveryState` controls UI feedback for the widget
