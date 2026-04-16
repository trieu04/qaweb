# Backend HTTP Contract: Exchange Safety Controls

## Purpose

Define the HTTP surface required to support member-owned posted-book management, public-comment moderation, and profile-based 18+ visibility rules without changing Bookflow’s exchange-first product model.

## Contract Principles

- All user-facing error messages are Vietnamese-ready.
- Age-based visibility is enforced server-side on list and detail reads.
- Public comments use a hybrid moderation pipeline and default to `pending_review` when any risk signal is detected.
- Only `admin` or `moderator` roles can access moderation-decision endpoints.
- Private exchange chat is out of scope for this contract.

## Endpoints

### 1. List my posted book listings

- **Method**: `GET /api/my/listings?status=draft|active|paused|exchanged|archived`
- **Purpose**: Populate the member’s posted-book management page.

#### Success response

```json
{
  "items": [
    {
      "id": "listing-101",
      "title": "Dune",
      "selectedCoverImageUrl": "https://cdn.example.com/covers/dune.jpg",
      "visibilityLabel": "public",
      "availabilityStatus": "active",
      "updatedAt": "2026-04-12T08:00:00.000Z"
    }
  ]
}
```

### 2. Suggest cover and metadata from title

- **Method**: `POST /api/listings/suggestions`
- **Purpose**: Support the title-first create-listing flow.

#### Request body

```json
{
  "title": "The Hobbit"
}
```

#### Success response

```json
{
  "title": "The Hobbit",
  "items": [
    {
      "id": "suggestion-1",
      "coverImageUrl": "https://cdn.example.com/covers/hobbit.jpg",
      "author": "J.R.R. Tolkien",
      "genre": "Fantasy",
      "confidenceLabel": "high"
    }
  ]
}
```

### 3. Create posted book listing

- **Method**: `POST /api/my/listings`
- **Purpose**: Save a new exchange listing from the member flow.

#### Request body

```json
{
  "title": "The Hobbit",
  "selectedSuggestionId": "suggestion-1",
  "selectedCoverImageUrl": "https://cdn.example.com/covers/hobbit.jpg",
  "photoImageUrls": ["https://cdn.example.com/photos/hobbit-1.jpg"],
  "visibilityLabel": "public"
}
```

#### Success response

```json
{
  "id": "listing-101",
  "title": "The Hobbit",
  "visibilityLabel": "public",
  "availabilityStatus": "active",
  "updatedAt": "2026-04-12T08:05:00.000Z"
}
```

### 4. Read public listing collection with age visibility applied

- **Method**: `GET /api/listings?query=&genre=&visibility=all`
- **Purpose**: Return public listings filtered for the viewer’s age eligibility.

#### Response behavior

- Adult viewers can receive both unrestricted and `restricted_18_plus` listings.
- Underage, unknown, or unverified viewers never receive `restricted_18_plus` listings in the result set.

#### Adult-visible restricted example

```json
{
  "items": [
    {
      "id": "listing-201",
      "title": "Bóng đêm sau cửa sổ",
      "author": "Ẩn danh",
      "genre": "Fiction",
      "condition": "good",
      "coverImageUrl": "https://cdn.example.com/covers/window.jpg",
      "description": "Bản dành cho người đọc trưởng thành.",
      "ownerId": "adult-1",
      "ownerAreaLabel": "Quận 1",
      "availabilityStatus": "available",
      "visibilityLabel": "restricted_18_plus"
    }
  ]
}
```

### 5. Read public listing detail with direct-link restriction handling

- **Method**: `GET /api/listings/{listingId}`
- **Purpose**: Return either full listing detail or a restricted-state payload.

#### Restricted response

```json
{
  "restricted": true,
  "reason": "AGE_RESTRICTED",
  "message": "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi."
}
```

#### Adult-allowed response notes

- Adult viewers can still receive the full listing detail payload.
- When the listing is `restricted_18_plus`, the payload may include `visibilityLabel: "restricted_18_plus"` so the frontend can render an explicit adult-warning state.
- Public comments attached to restricted listings are only returned for allowed viewers.

### 6. Submit a public comment

- **Method**: `POST /api/public-comments`
- **Purpose**: Submit a comment on a public Bookflow surface.

#### Request body

```json
{
  "surfaceType": "listing",
  "surfaceId": "listing-101",
  "body": "Cuốn này còn trao đổi không?"
}
```

#### Success response

```json
{
  "id": "comment-201",
  "visibilityStatus": "pending_review",
  "message": "Bình luận của bạn đang chờ duyệt."
}
```

### 7. List moderator queue

- **Method**: `GET /api/moderation/comments?status=pending_review`
- **Purpose**: Show reviewable public comments to admins/moderators only.

### 8. Approve a moderated comment

- **Method**: `POST /api/moderation/comments/{commentId}/approve`
- **Purpose**: Publish a queued comment.

### 9. Hide or reject a moderated comment

- **Method**: `POST /api/moderation/comments/{commentId}/hide`
- **Purpose**: Hide or reject a queued/published comment with a reason.

#### Request body

```json
{
  "reasonCode": "ABUSIVE_LANGUAGE",
  "reasonDetail": "Contains personal attack"
}
```

### 10. Restore a hidden comment

- **Method**: `POST /api/moderation/comments/{commentId}/restore`
- **Purpose**: Restore a previously hidden comment when moderation review changes.

## Shared Error Contract

```json
{
  "error": {
    "code": "AGE_RESTRICTED",
    "message": "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi.",
    "details": {
      "listingId": "listing-101"
    }
  }
}
```

## Shared Security and Reliability Rules

- Viewer age eligibility is resolved on the server before public listing results are returned.
- Any rule hit or AI risk result places the submitted comment into `pending_review`.
- Moderator endpoints require `admin` or `moderator` authority.
- Listing creation, moderation actions, and restricted-view denials emit audit events.
- Cover suggestions are advisory and do not overwrite member-edited listing fields automatically.
- Restricted listing comments are suppressed alongside the restricted listing detail for blocked viewers.
