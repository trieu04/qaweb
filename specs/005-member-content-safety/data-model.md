# Data Model: Nội dung blog, gói thành viên, báo cáo và cổng đồng thuận độ tuổi

## 1. BlogPost

**Purpose**: Represents a blog article authored by an admin and surfaced publicly when published.

### Fields
- `id`: unique identifier
- `title`: public article title
- `slug`: human-readable public path segment
- `summary`: short description suitable for public previews and search display
- `body`: main article content
- `coverImageUrl`: optional lead image reference
- `seoTitle`: optional search-facing title override
- `seoDescription`: optional search-facing description override
- `status`: `draft | published | archived`
- `publishedAt`: nullable publish timestamp
- `authorId`: related admin profile
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Relationships
- belongs to one admin-capable `UserProfile`

### Validation Rules
- `title`, `slug`, `summary`, and `body` are required before publish
- only `published` blog posts appear on public blog surfaces
- `slug` must be unique among publishable posts

## 2. MembershipPackage

**Purpose**: Represents an informational membership offering displayed as a value-oriented content card rather than a checkout item.

### Fields
- `id`: unique identifier
- `name`: package name
- `summary`: short positioning statement
- `benefitList`: visible benefit bullets or value points
- `highlightLabel`: optional emphasis marker such as recommended or popular
- `displayOrder`: sorting priority
- `status`: `draft | published | hidden`
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Validation Rules
- published packages must include a visible name, summary, and benefit content
- package content remains informational and must not require billing data in this feature slice

## 3. UserProfile

**Purpose**: Represents a Bookflow member profile with trust context, visible rating, and eligibility state relevant to content restrictions.

### Fields
- `id`: unique identifier
- `displayName`: public user name
- `avatarUrl`: profile image reference
- `bio`: optional profile summary
- `ratingSnapshot`: visible user rating signal
- `ageValue`: nullable declared age or normalized age-group value
- `ageEligibilityStatus`: `adult | underage | unknown | unverified`
- `profileVisibilityStatus`: `active | limited | reported | hidden`
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Relationships
- can author many `ReportTicket`
- can be the target of many `ReportTicket`
- can own many `PolicyAcknowledgement` records

### Validation Rules
- `displayName` is required
- `ratingSnapshot` must resolve to a clear visible state even when insufficient rating data exists
- age eligibility is derived from declaration and any related policy rules

## 4. PolicyAcknowledgement

**Purpose**: Records whether a member completed mandatory post-login acknowledgements.

### Fields
- `id`: unique identifier
- `userId`: related `UserProfile`
- `policyType`: `privacy | comments | exchange | age`
- `acknowledgementType`: `agreed | read`
- `acknowledgedAt`: timestamp
- `policyVersion`: version or revision label shown to the user

### Relationships
- belongs to one `UserProfile`

### Validation Rules
- required policy types must be acknowledged before unrestricted continuation beyond the post-login gate
- acknowledgements are version-aware so future policy changes can re-open the gate if needed

## 5. AgeDeclaration

**Purpose**: Represents the user-provided age information collected after login for policy application.

### Fields
- `id`: unique identifier
- `userId`: related `UserProfile`
- `declaredAgeValue`: submitted age or bucketed age answer
- `declaredAt`: timestamp
- `source`: `post_login_gate | profile_update`
- `effectiveEligibilityStatus`: `adult | underage | unknown`

### Validation Rules
- age declaration must be collected before completing the post-login gate if missing
- underage or unknown outcomes must map to restricted-safe visibility behavior for 18+ surfaces

## 6. ReportTicket

**Purpose**: Captures a user-submitted report for a review or public user profile.

### Fields
- `id`: unique identifier
- `reporterId`: related `UserProfile`
- `targetType`: `review | user_profile`
- `targetId`: identifier of the reported resource
- `reasonCode`: selected report reason
- `reasonDetail`: optional free-text explanation
- `status`: `submitted | queued | reviewed | resolved | dismissed`
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Relationships
- belongs to one reporting `UserProfile`
- may reference one target `UserProfile`

### Validation Rules
- `targetType`, `targetId`, and a reason are required
- duplicate rapid-fire submissions for the same reporter and target should be guarded or merged

## 7. ExchangeBookmarkMarker

**Purpose**: Represents the bookmark or navigation marker used to signal age-restricted exchange content safely.

### Fields
- `id`: unique identifier
- `surfaceKey`: exchange surface where the bookmark or marker appears
- `label`: visible bookmark/tag label
- `restrictionLabel`: `restricted_18_plus`
- `colorToken`: warning-style color token mapped to a red visual treatment
- `visibilityMode`: `visible_to_adults | restricted_safe | hidden`
- `createdAt`: timestamp

### Validation Rules
- markers for 18+ content must use the warning treatment consistently
- restricted viewers must not receive marker payloads that disclose more than policy allows

## Derived Read Rules

- Public blog reads only return `published` posts.
- Membership-package reads only return published informational packages.
- Users with incomplete acknowledgements remain blocked by the post-login gate until required records exist.
- Underage or unknown eligibility states trigger restricted-safe handling for 18+ bookmark signals and related exchange surfaces.
- Reported targets may continue to render publicly until a separate moderation decision changes their visibility, because this feature covers report intake rather than full enforcement workflow.
