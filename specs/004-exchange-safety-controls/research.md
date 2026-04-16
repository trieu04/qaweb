# Research: Kiểm duyệt bình luận và quản lý sách trao đổi

## Decision 0: Keep the delivery slice frontend-first with minimum backend support

- **Decision**: Plan the feature around the member-visible listing-management flow, public comment status states, and 18+ restricted states first; backend work exists only to enable those surfaces.
- **Rationale**: The Bookflow constitution requires frontend-first delivery and Figma-aligned user flows before backend breadth. This feature adds new safety-heavy behavior, so anchoring the plan in the visible slice prevents it from drifting into a moderation platform buildout.
- **Alternatives considered**:
  - Backend-first moderation subsystem: rejected because it delays the user-visible exchange flow and violates the repo’s delivery bias.
  - Spec-only UI placeholders with no backend planning: rejected because the feature includes server-enforced visibility and moderation behavior.

## Decision 1: Use a hybrid moderation pipeline of rules, AI screening, then moderator review

- **Decision**: Public comments pass through keyword/rule checks first, then AI moderation, and any risk signal routes the comment to `pending_review` for moderator-only resolution.
- **Rationale**: Repo trust/safety patterns already favor explicit validation, auditability, and rate limits. External best practices also converge on combining deterministic rules for obvious violations with AI/context screening for nuance, while keeping human review for ambiguous cases.
- **Alternatives considered**:
  - Keyword-only moderation: rejected because it is brittle and easy to evade.
  - AI-only moderation: rejected because it is less explainable and harder to audit consistently.
  - Human-only moderation: rejected because it is too slow for first-pass protection on public surfaces.

## Decision 2: Restrict moderation authority to dedicated admin/moderator roles

- **Decision**: Only dedicated `admin` or `moderator` roles may approve, hide, or restore flagged public comments.
- **Rationale**: The spec clarification resolved this explicitly, and it reduces permission sprawl, makes audit trails clearer, and keeps policy decisions consistent across all public surfaces.
- **Alternatives considered**:
  - Let listing owners self-moderate: rejected because it creates inconsistent enforcement and weaker auditability.
  - Shared owner + moderator permissions: rejected because it complicates role boundaries in the MVP.

## Decision 3: Enforce 18+ visibility server-side using profile-based age eligibility

- **Decision**: Derive age eligibility from account-profile age/date-of-birth data and enforce 18+ filtering on the server for list, search, recommendation, and direct-detail reads.
- **Rationale**: The clarified spec requires unknown or unverified age to default to hidden. Server-side enforcement avoids leaking restricted content through direct links or client-only filtering, which matches high-signal age-gating practices.
- **Alternatives considered**:
  - Client-only hiding: rejected because it is too easy to bypass.
  - Session self-declaration only: rejected because the spec chose profile data as the authority.
  - Full legal-ID verification in this slice: rejected as too broad for the MVP.

## Decision 4: Hide all restricted listing content for under-18 direct-link access

- **Decision**: When an under-18 or age-unverified member opens a direct link to an 18+ listing, the response returns only a restricted-state payload and hides the cover, title, description, public comments, and owner information.
- **Rationale**: The clarified spec explicitly requires full blocking of direct-link access. This also avoids accidental disclosure through metadata fragments or partial page rendering.
- **Alternatives considered**:
  - Hide only comments: rejected because the listing content itself remains restricted.
  - Show minimal title/owner metadata: rejected because the spec requires no listing content leakage.

## Decision 5: Make title the anchor field for posted-book creation and keep suggestions non-destructive

- **Decision**: The create-listing flow starts from a required title input, then returns editable cover and metadata suggestions without locking the member into generated values.
- **Rationale**: The user request explicitly says members only need to enter the title first. External metadata and publishing patterns also treat title as the anchor signal for discoverability, while keeping generated covers/descriptions editable reduces mismatch risk.
- **Alternatives considered**:
  - Cover-first listing creation: rejected because it weakens searchability and metadata consistency.
  - Template-first metadata entry: rejected because this feature targets quick member-created listings rather than bulk import workflows.

## Decision 6: Reuse the repo’s modular frontend/backend split for new listing and moderation behavior

- **Decision**: Extend `frontend/src/features` and `frontend/src/pages` for new member-visible surfaces, and add backend `listings` and `moderation` modules alongside the existing `exchange`, `review`, and `safety` modules.
- **Rationale**: Repo patterns from `002-bookflow-ui` and `003-page-interactions` already establish this split. Reusing the same route/service/query structure lowers planning risk and keeps contracts consistent with the existing HTTP style.
- **Alternatives considered**:
  - Introduce a separate moderation app or admin repo: rejected as unnecessary complexity for the MVP.
  - Keep everything frontend-fixture-only: rejected because server-enforced age gating and moderation states are in scope.

## Decision 7: Preserve exchange-first language and keep private chat out of scope

- **Decision**: All new docs and contracts keep the Bookflow exchange vocabulary (`member`, `book listing`, `exchange`) and limit moderation to public comment surfaces; private chat moderation is explicitly deferred.
- **Rationale**: The constitution forbids drifting into generic social or ecommerce behavior. The spec also explicitly bounded comments to public web surfaces.
- **Alternatives considered**:
  - Broaden to generic social posting: rejected as constitution-breaking scope creep.
  - Extend moderation to private chat now: rejected because it materially expands safety scope beyond the clarified spec.
