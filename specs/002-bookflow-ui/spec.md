# Feature Specification: Bookflow UI Foundation

**Feature Branch**: `002-bookflow-ui`  
**Created**: 2026-04-10  
**Status**: Draft  
**Input**: User description: "thiết kế cấu trúc dự án, hoàn thành ui như trong docs/design"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore available books for exchange (Priority: P1)

A visitor arrives on Bookflow, quickly understands how the exchange experience works, and can browse available books and open a book detail page with confidence.

**Why this priority**: This is the first value the product delivers. If visitors cannot understand the exchange model or browse listings clearly, the rest of the experience has little value.

**Independent Test**: Open the homepage, move to the exchange browsing experience, use search or filters, and open a specific book detail page on desktop, tablet, and mobile.

**Acceptance Scenarios**:

1. **Given** a visitor opens Bookflow, **When** the homepage loads, **Then** the page explains the exchange journey, highlights the product purpose, and gives the visitor a clear next step to start browsing books.
2. **Given** a visitor is browsing available books, **When** they use search or filter options, **Then** the list updates clearly and remains easy to scan.
3. **Given** a visitor selects a book, **When** the detail page opens, **Then** they can review the book, its owner context, and the exchange opportunity without confusion.

---

### User Story 2 - Review and act on exchange requests (Priority: P2)

An active member can review incoming and outgoing exchange requests, understand their status, and take the right next action safely.

**Why this priority**: Requests are the core step that turns browsing into real exchange activity.

**Independent Test**: Open the request management experience, switch between sent and received requests, filter by status, and review the available actions for a pending request.

**Acceptance Scenarios**:

1. **Given** a member has exchange activity, **When** they open the requests experience, **Then** they can clearly distinguish between requests they sent and requests they received.
2. **Given** a member is reviewing a pending request, **When** they inspect it, **Then** they can understand which books are involved, who the other member is, and what actions are available.
3. **Given** a request has already been accepted, rejected, or expired, **When** the member views it, **Then** the status is obvious and invalid follow-up actions are not presented as available.

---

### User Story 3 - Build trust through reviews and conversation (Priority: P3)

A member can evaluate community feedback and continue an exchange conversation within the product, helping them feel safer about moving forward.

**Why this priority**: Reviews and conversation strengthen trust, which is essential in a peer-to-peer exchange flow.

**Independent Test**: Open the review experience, inspect multiple reviews, and open the chat widget from an exchange-related context to read and send messages.

**Acceptance Scenarios**:

1. **Given** a member is evaluating another member or a book exchange opportunity, **When** they browse reviews, **Then** they can see who wrote the review, what was reviewed, and the overall sentiment.
2. **Given** a member is in an exchange-related context, **When** they open the chat widget, **Then** they can continue the conversation without losing sight of what exchange the messages refer to.

## Design Alignment *(mandatory for user-facing work)*

### Figma References

- **Primary design source**: Approved Bookflow design exports in `docs/design`
- **Screens covered by this spec**: Homepage, Exchange, Exchange Detail, Requests, Reviews, and Floating Chat Widget
- **Approved deviations**: Additional responsive, empty, loading, error, and accessibility states may be added if they preserve the same hierarchy, tone, and exchange-first intent shown in the approved designs

### Responsive Expectations

- **Supported breakpoints**: Mobile, tablet, and desktop
- **Layout behavior**: Long-form homepage sections must stack clearly on small screens; browsing and request-management experiences must remain easy to scan and act on at every supported size; chat must remain usable without hiding the exchange context
- **State coverage**: The experience must define default, loading, empty, error, success, disabled, and selected states where relevant

### Accessibility Expectations

- Interactive elements MUST be keyboard reachable and show a visible focus state
- Icon-only controls MUST include an accessible name
- Navigation, filters, tabs, and chat controls MUST expose clear labels and state
- Color usage for status, trust, and review signals MUST remain understandable with text or icon support, not color alone
- Images that communicate book or member context MUST provide meaningful alternative text; decorative imagery should be hidden from assistive technologies
- Form controls, search inputs, filter groups, and message composer fields MUST have persistent labels or equivalent accessible naming
- Error, empty, and loading states MUST communicate meaningfully to assistive technologies where relevant

### Edge Cases

- When no books match the selected search or filter, the browsing experience must explain that no results were found and help the user recover
- When a book has incomplete information or missing imagery, the layout must remain stable and understandable
- When a request is no longer actionable, the member must still be able to understand its outcome and history
- When titles, names, or review content are unusually long, they must remain readable without breaking the layout
- When chat history grows longer than the visible area, older messages must remain accessible without hiding the message composer
- When unsafe or abusive behavior needs to be addressed, the experience must make it clear how a member can report or block that activity

## Requirements *(mandatory)*

### Functional Requirements

- **FR-000**: The feature MUST preserve Bookflow's exchange-first product scope and MUST NOT introduce purchase-first or generic ecommerce behavior unless explicitly approved.
- **FR-001**: The experience MUST present a clear, consistent structure across all primary screens so users can move between discovery, requests, reviews, and conversation without disorientation.
- **FR-002**: The homepage MUST communicate what Bookflow is, how the exchange flow works, and why members should participate.
- **FR-003**: Users MUST be able to browse exchange listings using search and filter controls that help them narrow results by relevant book attributes.
- **FR-004**: Users MUST be able to open a book detail experience that explains the item, the other member, and the exchange opportunity.
- **FR-005**: Members MUST be able to review incoming and outgoing exchange requests from a dedicated experience.
- **FR-006**: Members MUST be able to understand the status of each request, including whether it is pending, accepted, rejected, expired, or completed.
- **FR-007**: Members MUST be able to inspect community reviews that connect reviewer identity, rating, and book-related context.
- **FR-008**: Members MUST be able to continue exchange-related conversations in a persistent chat surface that keeps the exchange context visible.
- **FR-009**: The user-facing copy, labels, and navigation MUST remain consistent with the Vietnamese-first language shown in the approved designs unless localization is intentionally expanded later.
- **FR-010**: The experience MUST provide the missing but necessary supporting states needed for a complete user journey, including loading, empty, and error outcomes.

### Trust & Safety Requirements *(mandatory for exchange flows)*

- **TS-001**: The experience MUST show enough trust information for members to judge who they are interacting with before sending or accepting an exchange.
- **TS-002**: The experience MUST make it possible to identify and act on unsafe, abusive, spam, or invalid exchange behavior.
- **TS-003**: The experience MUST communicate safe handoff expectations whenever location or meetup context is involved, including a visible reminder to confirm exchange details carefully and use safe public handoff practices.
- **TS-004**: Conversation and request experiences MUST keep the exchange context visible so members are less likely to lose track of what they are agreeing to.

### Key Entities *(include if feature involves data)*

- **User Profile**: A Bookflow member shown through identity, trust, rating, and location context
- **Book Listing**: A book made available for exchange, including descriptive and condition information
- **Exchange Request**: A proposal between two members that links the requested book, offered book or books, status, and notes
- **Review Entry**: A member-written review connected to a book or exchange-related context
- **Chat Thread**: An exchange-related conversation between members that keeps the exchange context attached to messages

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-000**: Users can complete the primary journey defined in this spec using the approved Figma-aligned flow on supported screen sizes.
- **SC-001**: 90% of first-time test participants can identify how Bookflow's exchange flow works within 60 seconds of landing on the homepage.
- **SC-002**: 85% of test participants can move from homepage to a relevant book detail page without external guidance.
- **SC-003**: 90% of members in usability testing can correctly identify the status and next action for a request from the requests experience.
- **SC-004**: 80% of members in usability testing report that the review and chat surfaces provide enough context to feel confident continuing an exchange conversation.

## Assumptions

- The approved designs describe the primary user-facing scope for this feature
- The first release of this feature focuses on the core exchange journey rather than unrelated commerce behavior
- Member identity, trust information, and exchange history are available to display where needed
- Mobile and tablet behavior will be derived from the approved screen hierarchy because only desktop-style exports were provided
- Authentication, notifications, and deeper fulfillment workflows may exist elsewhere, but this feature focuses on the visible exchange UI covered by the approved designs
