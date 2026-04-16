# Research: Nội dung blog, gói thành viên, báo cáo và cổng đồng thuận độ tuổi

## Decision 0: Keep the slice frontend-first and treat content as exchange-supporting

- **Decision**: Plan the feature around the visible member journey first: login consent gate, public blog/membership information, profile trust/report actions, and 18+ bookmark signals. Backend support exists only to enable those surfaces.
- **Rationale**: The Bookflow constitution requires frontend-first delivery and exchange-first scope. This feature introduces broader content and trust surfaces, so grounding it in visible user flows prevents drift into CMS-first or admin-first scope.
- **Alternatives considered**:
  - Admin-first content-management buildout: rejected because it delays the user-visible product value.
  - Backend-only policy capture with later UI: rejected because it violates the repo’s delivery bias and leaves safety flows unclear to users.

## Decision 1: Support SEO through essential publish-time metadata, not a full SEO suite

- **Decision**: Treat SEO support as a small set of author-managed fields required for public publishing, such as title, human-readable public path, and short search-oriented description.
- **Rationale**: The request explicitly asks for SEO support, but the repo scope and constitution favor lean exchange-supporting features. Essential metadata meets the need without creating a marketing-platform feature set.
- **Alternatives considered**:
  - Advanced SEO tooling with analytics and optimization scoring: rejected as over-scoped for MVP.
  - No editor-side SEO fields: rejected because it would fail the stated requirement.

## Decision 2: Make post-login consent a required gate when acknowledgement is incomplete

- **Decision**: After successful login, users who have not yet completed age declaration and mandatory policy acknowledgements are routed through a blocking guided step before unrestricted app use.
- **Rationale**: The user request explicitly requires asking age and showing policy tabs with required checkboxes after login. A blocking gate enforces consistency more safely than passive reminders.
- **Alternatives considered**:
  - Non-blocking banner reminder: rejected because users could bypass mandatory acknowledgement.
  - Forcing the flow on every login: rejected because it adds friction after acknowledgement is already complete.

## Decision 3: Keep membership packages informational rather than transactional

- **Decision**: Membership-package content is presented as value-focused cards that visually mirror the homepage core-value section and does not introduce checkout or billing behavior in this slice.
- **Rationale**: The user asked for package information and specifically referenced the homepage core-value visual style, not purchase flows. This also keeps the feature within Bookflow’s exchange-first boundary.
- **Alternatives considered**:
  - Pricing table plus checkout: rejected because it expands into ecommerce behavior.
  - Plain text FAQ-style package list: rejected because it misses the requested presentation style.

## Decision 4: Put report entry points directly on reviews and public profiles

- **Decision**: Reviews and public user profiles each get a direct report action that opens a simple submission flow with reason capture and duplicate-report guardrails.
- **Rationale**: The constitution requires trust and safety basics to be visible at the point of need. Direct placement avoids forcing users to search for a separate reporting center.
- **Alternatives considered**:
  - One global report page only: rejected because it hides the safety action from context.
  - Immediate moderator backoffice in this feature: rejected because the request only asked for report buttons and intake.

## Decision 5: Treat user rating as a trust signal, not a separate social system

- **Decision**: Profile rating is exposed as a visible trust indicator on personal/profile surfaces without expanding into a full reputation product redesign.
- **Rationale**: The request calls out “có chỗ rating cho người dùng.” In Bookflow, rating is best treated as a trust signal that helps exchange decisions rather than as a gamified network feature.
- **Alternatives considered**:
  - Build a detailed reputation dashboard: rejected as too broad.
  - Hide rating deep in the profile: rejected because it weakens its trust purpose.

## Decision 6: Use a red 18+ tag and dedicated bookmark while preventing policy leakage

- **Decision**: 18+ bookmark states use a clear red tag and a dedicated exchange-page bookmark, but restricted users only receive the minimum safe signal needed by policy.
- **Rationale**: The request explicitly asks for a red 18+ tag and one more bookmark in the exchange page. The constitution also requires trust/safety handling, so the tag must warn without leaking restricted details.
- **Alternatives considered**:
  - Reuse a neutral tag color: rejected because it weakens the warning signal.
  - Hide all bookmark evidence of 18+ categories entirely: rejected because it removes clarity for eligible users and misses the explicit request.

## Decision 7: Reuse the repo’s existing web split and module style

- **Decision**: Extend `frontend/src/features` and `frontend/src/pages` for content, account, membership, profile, and reporting flows, and add backend modules for content, reporting, and acknowledgement state using the same Fastify route + service/query structure already used elsewhere.
- **Rationale**: Existing feature docs already establish this pattern, and reusing it keeps future implementation aligned with the rest of the repository.
- **Alternatives considered**:
  - Separate admin application or CMS repo: rejected as unnecessary complexity for the requested scope.
  - Fixture-only delivery with no backend planning: rejected because publishing, reporting, and acknowledgement records need durable state.
