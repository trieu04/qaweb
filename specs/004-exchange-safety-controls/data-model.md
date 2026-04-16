# Data Model: Kiểm duyệt bình luận và quản lý sách trao đổi

## 1. UserProfile

**Purpose**: Represents a Bookflow member who owns listings, submits public comments, and is subject to age-based visibility rules.

### Fields
- `id`: unique identifier
- `displayName`: public member name
- `avatarUrl`: profile image reference
- `locationLabel`: public-area summary shown in trust surfaces
- `trustBadges`: visible trust indicators
- `ratingSnapshot`: aggregate exchange/review signal shown to other members
- `birthDate`: nullable profile birth date used for age eligibility
- `ageEligibilityStatus`: `adult | underage | unknown | unverified`
- `isActive`: whether the member can create listings or comments

### Relationships
- owns many `PostedBookListing`
- authors many `PublicComment`
- triggers many `ModerationDecision` records as moderator when permitted

### Validation Rules
- `displayName` is required
- `ageEligibilityStatus` is derived from `birthDate` and profile verification state
- inactive members cannot create new listings or submit public comments

## 2. PostedBookListing

**Purpose**: Represents a member-created book listing intended for direct exchange and visible in member management plus public discovery surfaces.

### Fields
- `id`: unique identifier
- `ownerId`: related `UserProfile`
- `title`: required anchor field for listing creation
- `author`: optional or suggested author metadata
- `genre`: optional or suggested genre label
- `description`: optional listing description
- `selectedCoverImageUrl`: chosen suggested cover image
- `photoImageUrls`: one or more member-supplied real photos
- `photoGuidanceShownAt`: timestamp indicating the photo note was presented before upload
- `visibilityLabel`: `public | restricted_18_plus`
- `availabilityStatus`: `draft | active | paused | exchanged | archived`
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Relationships
- belongs to one `UserProfile`
- has many `BookCoverSuggestion` records
- has many `PublicComment` records
- references zero or one `AgeVisibilityPolicy`

### Validation Rules
- `title` is required to start the creation flow
- `selectedCoverImageUrl` may be null only if the flow explicitly allows continuing without a suggested cover
- `photoGuidanceShownAt` must be recorded before final photo upload completion in the guided flow
- `visibilityLabel = restricted_18_plus` requires age-based filtering on all public reads

### State Transitions
- `draft -> active`
- `active -> paused`
- `active -> exchanged`
- `active -> archived`
- `paused -> active`

## 3. BookCoverSuggestion

**Purpose**: Represents an editable cover/metadata suggestion returned from title-first input during listing creation.

### Fields
- `id`: unique identifier
- `listingDraftKey`: draft or client context key for the in-progress listing
- `sourceTitle`: the title string that generated the suggestion
- `coverImageUrl`: suggested cover image reference
- `subtitle`: optional suggested subtitle
- `author`: optional suggested author
- `genre`: optional suggested genre
- `confidenceLabel`: `high | medium | low`
- `createdAt`: timestamp

### Relationships
- may be selected by one `PostedBookListing`

### Validation Rules
- suggestions are advisory and editable, not authoritative
- suggestions must remain tied to the originating title input
- low-confidence or empty suggestion sets must not block listing creation

## 4. PublicComment

**Purpose**: Represents a public comment submitted on any public web surface within Bookflow scope.

### Fields
- `id`: unique identifier
- `surfaceType`: `listing | review | public_feed | other_public_surface`
- `surfaceId`: identifier of the related public surface
- `authorId`: related `UserProfile`
- `body`: comment text
- `visibilityStatus`: `published | pending_review | hidden | rejected | restored`
- `riskSource`: `none | keyword_rule | ai_screening | multiple`
- `submittedAt`: timestamp
- `updatedAt`: timestamp

### Relationships
- belongs to one `UserProfile`
- may reference one `PostedBookListing`
- has many `ModerationDecision` records over time

### Validation Rules
- `body` is required
- all submitted comments pass rule checks and AI screening before final visibility is decided
- if any risk signal is present, initial `visibilityStatus` must be `pending_review`

## 5. ModerationDecision

**Purpose**: Captures moderator-only review actions on risky public comments.

### Fields
- `id`: unique identifier
- `commentId`: related `PublicComment`
- `moderatorId`: related `UserProfile`
- `decision`: `approve | hide | reject | restore`
- `reasonCode`: policy or workflow reason
- `reasonDetail`: optional operator note
- `createdAt`: timestamp

### Relationships
- belongs to one `PublicComment`
- belongs to one moderator `UserProfile`

### Validation Rules
- only `admin` or `moderator` actors may create this record
- every decision must reference an existing comment and a decision value
- the latest decision determines the current public visibility state

## 6. AgeVisibilityPolicy

**Purpose**: Represents the rule set that determines whether a listing or its public comments are restricted to adults.

### Fields
- `id`: unique identifier
- `resourceType`: `listing | comment_surface`
- `resourceId`: related resource identifier
- `restrictionLabel`: `restricted_18_plus`
- `policyVersion`: policy version applied to the resource
- `appliedAt`: timestamp

### Relationships
- may apply to one `PostedBookListing`
- may affect many related `PublicComment` reads on that listing/surface

### Validation Rules
- only explicit 18+ resources receive this policy
- reads for `underage`, `unknown`, or `unverified` viewers must resolve to restricted output

## 7. AuditEvent

**Purpose**: Append-only security and moderation audit trail for listing, moderation, and age-gating actions.

### Fields
- `id`: unique identifier
- `actorId`: nullable acting member or moderator
- `action`: event type such as `listing.created`, `comment.queued`, `comment.restored`, `listing.restricted_view_blocked`
- `resourceType`: domain resource name
- `resourceId`: domain resource identifier
- `metadata`: structured event context
- `occurredAt`: timestamp

### Validation Rules
- audit events are append-only
- listing creation, comment moderation transitions, and restricted-view blocks emit audit records

## Derived Read Rules

- Public listing queries exclude `restricted_18_plus` listings for viewers with `underage`, `unknown`, or `unverified` eligibility.
- Direct detail reads for blocked viewers return a restricted-state payload with no listing content fields.
- Public comments attached to restricted 18+ listings are hidden whenever the parent listing is hidden for the viewer.
- Moderator queue queries only return comments with `pending_review` or reviewable historical decisions.
