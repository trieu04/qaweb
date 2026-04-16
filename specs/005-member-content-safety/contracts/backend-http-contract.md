# Backend HTTP Contract: Member Content Safety

## 1. Authentication-adjacent consent flow

### `GET /api/me/consent-gate`

Returns whether the current user must complete the post-login age-and-policy gate.

**Response 200**

```json
{
  "requiresCompletion": true,
  "ageEligibilityStatus": "unknown",
  "requiredPolicies": [
    {
      "policyType": "privacy",
      "label": "Chính sách và quyền riêng tư",
      "acknowledgementType": "agreed",
      "version": "2026-04"
    },
    {
      "policyType": "comments",
      "label": "Chính sách bình luận",
      "acknowledgementType": "read",
      "version": "2026-04"
    },
    {
      "policyType": "exchange",
      "label": "Chính sách trao đổi sách",
      "acknowledgementType": "read",
      "version": "2026-04"
    },
    {
      "policyType": "age",
      "label": "Chính sách độ tuổi",
      "acknowledgementType": "read",
      "version": "2026-04"
    }
  ]
}
```

### `POST /api/me/consent-gate`

Captures age declaration and required acknowledgements.

**Request**

```json
{
  "declaredAgeValue": 17,
  "acknowledgements": [
    { "policyType": "privacy", "acknowledgementType": "agreed" },
    { "policyType": "comments", "acknowledgementType": "read" },
    { "policyType": "exchange", "acknowledgementType": "read" },
    { "policyType": "age", "acknowledgementType": "read" }
  ]
}
```

**Response 200**

```json
{
  "completed": true,
  "ageEligibilityStatus": "underage",
  "nextPath": "/"
}
```

## 2. Public blog

### `GET /api/blog/posts`

Returns published public blog summaries.

### `GET /api/blog/posts/{slug}`

Returns a published blog post detail page by slug.

**Response 200**

```json
{
  "slug": "huong-dan-trao-doi-sach-an-toan",
  "title": "Hướng dẫn trao đổi sách an toàn",
  "summary": "Những lưu ý giúp thành viên Bookflow trao đổi sách tự tin hơn.",
  "body": "...",
  "seoTitle": "Hướng dẫn trao đổi sách an toàn | Bookflow",
  "seoDescription": "Các nguyên tắc giúp bạn trao đổi sách an toàn trên Bookflow.",
  "publishedAt": "2026-04-15T09:00:00Z"
}
```

## 3. Admin blog authoring

### `GET /api/admin/blog/posts`

Returns blog posts visible to admin, including drafts.

### `POST /api/admin/blog/posts`

Creates a draft or published blog post.

### `PATCH /api/admin/blog/posts/{postId}`

Updates a draft or published post.

**Request example**

```json
{
  "title": "Giới thiệu gói thành viên Bookflow",
  "slug": "gioi-thieu-goi-thanh-vien-bookflow",
  "summary": "Tổng quan các lợi ích chính của gói thành viên trên Bookflow.",
  "body": "...",
  "seoTitle": "Giới thiệu gói thành viên Bookflow",
  "seoDescription": "Khám phá các lợi ích chính của gói thành viên Bookflow.",
  "status": "published"
}
```

**Validation expectations**

- `status=published` requires a non-empty title, slug, summary, and body
- duplicate slugs are rejected with a clear validation error

## 4. Membership information

### `GET /api/membership-packages`

Returns published informational membership packages for public or member-facing display.

**Response 200**

```json
[
  {
    "id": "pkg-plus",
    "name": "Bookflow Plus",
    "summary": "Dành cho thành viên muốn nhiều tín hiệu tin cậy và tiện ích hơn.",
    "benefitList": [
      "Ưu tiên hiển thị tín hiệu thành viên",
      "Truy cập nội dung hướng dẫn chuyên sâu",
      "Nhận cập nhật cộng đồng sớm hơn"
    ],
    "highlightLabel": "Đề xuất"
  }
]
```

## 5. Profile and trust reads

### `GET /api/profiles/{profileId}`

Returns public profile detail including visible trust/rating information.

**Response 200**

```json
{
  "id": "user-001",
  "displayName": "Mai An",
  "bio": "Yêu thích tiểu thuyết và sách thiếu nhi",
  "ratingSnapshot": {
    "value": 4.8,
    "label": "4.8/5"
  },
  "reportable": true
}
```

## 6. Report submission

### `POST /api/reports`

Submits a report against a review or profile.

**Request**

```json
{
  "targetType": "review",
  "targetId": "review-100",
  "reasonCode": "abusive_content",
  "reasonDetail": "Nội dung dùng từ ngữ công kích cá nhân"
}
```

**Response 201**

```json
{
  "id": "report-001",
  "status": "submitted",
  "submittedMessage": "Báo cáo của bạn đã được ghi nhận."
}
```

**Guardrail behavior**

- duplicate submissions for the same reporter and target within the guard window return a friendly duplicate warning or the existing queued ticket reference

## 7. Exchange 18+ bookmark metadata

### `GET /api/exchange/bookmarks`

Returns bookmark metadata for exchange surfaces, including safe 18+ marker state when allowed.

**Adult-eligible response example**

```json
[
  { "key": "all", "label": "Tất cả" },
  { "key": "restricted-18-plus", "label": "18+", "tagColor": "red", "visible": true }
]
```

**Restricted-safe response example**

```json
[
  { "key": "all", "label": "Tất cả" },
  { "key": "restricted-18-plus", "label": "18+", "tagColor": "red", "visible": false, "restricted": true }
]
```
