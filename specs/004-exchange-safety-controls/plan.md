# Implementation Plan: Kiểm duyệt bình luận và quản lý sách trao đổi

**Branch**: `004-exchange-safety-controls` | **Date**: 2026-04-12 | **Spec**: `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/spec.md`
**Input**: Feature specification from `/home/devt/projects/qaweb/specs/004-exchange-safety-controls/spec.md`

## Summary

Deliver a frontend-first Bookflow web slice that adds a member-owned posted-book management flow, applies public-comment moderation across all public web surfaces, and enforces account-profile-based 18+ visibility rules. The selected approach extends the existing React/Vite frontend with new listing-management and restricted-state surfaces, while the backend adds book-listing, moderation, and visibility-policy modules using the same Fastify + service/query structure already established by `003-page-interactions`.

## Technical Context

**Language/Version**: TypeScript 5.x, React 19, Vite 7.x on the frontend; TypeScript 5.x on Node.js 24.x for backend support  
**Primary Dependencies**: React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, Fastify routing/middleware, Zod request validation, relational persistence, background-safe moderation decision pipeline  
**Storage**: Relational database for posted-book listings, moderation queue decisions, age-visibility policy state, audit events, and reusable cover-suggestion metadata cache  
**Testing**: Vitest + React Testing Library for frontend components and route behavior, Playwright for primary responsive user journeys, backend integration/contract tests for moderation and visibility rules  
**Target Platform**: Responsive web application for mobile, tablet, and desktop browsers with Linux-hosted backend support  
**Project Type**: Web application  
**Performance Goals**: The title-first suggestion request should return an actionable result or explicit no-suggestion state within 2 seconds for standard inputs; public comment submission should return a published or pending-review status within 2 seconds; restricted-content checks must complete before any 18+ listing content is rendered for blocked viewers; moderators should be able to open a queued comment, understand the reason, and complete an approve/hide/restore action within 30 seconds in the primary review flow  
**Constraints**: Must stay exchange-first; must preserve Vietnamese-first UI copy; must apply 18+ blocking server-side and not rely on client-only hiding; must default risky comments to pending review; must keep private chat out of scope; must align all new or changed screens with `docs/design` references or documented deviations; must support mobile/tablet/desktop states from the first delivery slice  
**Scale/Scope**: Existing web app plus backend service; one new member listing-management area, one title-first listing creation flow, moderation behavior across all public web comment surfaces, and age gating for 18+ listings/comment surfaces sized for MVP traffic and a single deployable backend service

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Frontend-first slice defined: **PASS**. The plan delivers member-visible listing management, moderated comment states, and restricted 18+ states first, then maps the minimum backend support needed for those UI flows.
- Figma alignment confirmed: **PASS WITH DOCUMENTED EXTENSION RULE**. Existing approved design exports in `docs/design` remain the baseline; the new member listing-management, moderation-status, and restricted-content screens must extend the same hierarchy and rhythm, with deviations documented because no dedicated frame exists yet.
- Exchange-first scope preserved: **PASS**. The feature strengthens book exchange supply, trust/safety, and age visibility without introducing buying, checkout, or generic social-network behavior.
- Responsive behavior defined: **PASS**. The plan explicitly covers mobile, tablet, and desktop behavior plus loading/empty/error/flagged/restricted states for all affected surfaces.
- Trust and safety basics covered: **PASS**. The plan includes moderator-only review authority, pending-review default for risky comments, profile-based age gating, audit logging, and direct-link blocking for 18+ listings.
- Spec-gated execution preserved: **PASS**. Clarifications are resolved in the spec and Phase 0 research closes the remaining implementation-level decisions before tasks begin.

## Project Structure

### Documentation (this feature)

```text
specs/004-exchange-safety-controls/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── backend-http-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── app/
│   ├── http/
│   │   ├── routes/
│   │   ├── handlers/
│   │   └── middleware/
│   ├── modules/
│   │   ├── exchange/
│   │   ├── review/
│   │   ├── safety/
│   │   ├── listings/
│   │   └── moderation/
│   ├── db/
│   │   ├── schema/
│   │   ├── queries/
│   │   └── migrations/
│   └── lib/
└── tests/
    ├── contract/
    ├── integration/
    └── unit/

frontend/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── shared/
│   │   └── ui/
│   ├── features/
│   │   ├── exchange/
│   │   ├── reviews/
│   │   ├── listings/
│   │   └── moderation/
│   ├── fixtures/
│   ├── lib/
│   └── pages/
└── tests/
```

**Structure Decision**: Keep the current split between `frontend/` and `backend/`. Extend the frontend with a new member-facing listings feature module and route-level surfaces, while extending the backend modular monolith with `listings` and `moderation` modules that follow the existing Fastify route + service/query style from `003-page-interactions`.

**Frontend Delivery Priority**: Deliver the user-visible slice in this order: (1) member posted-book list page and empty/loading/error states, (2) title-first create-listing flow with cover suggestions and photo guidance, (3) comment submission/status states across existing public surfaces, (4) 18+ restricted states and direct-link blocking behavior, and only then (5) moderator queue views required to keep the public experience safe. Backend work is limited to the minimum contracts and policy enforcement needed to support those screens.

## Frontend Slice Definition

### Primary user-facing flow delivered first

1. Member opens the new posted-book management area and sees their current exchange listings or an empty state.
2. Member starts a new listing by entering a title, receives cover suggestions, selects a cover, reviews the photo guidance note, and saves the listing.
3. A visitor or member submits a public comment on an existing public surface and immediately sees whether it is published or pending review.
4. An under-18 member browses listings and is blocked from 18+ content in list, search, recommendation, and direct-link states.

### Explicitly deferred beyond this plan

- Full age-verification onboarding or legal-identity verification workflows beyond profile-based age eligibility
- AI model tuning, policy authoring UI, or advanced moderator analytics
- Private chat moderation
- Generic social features unrelated to exchange listings and trust/safety
- Non-web clients

## Responsive and State Coverage Plan

### Breakpoints

- **Mobile**: 320-479px
- **Large mobile**: 480-767px
- **Tablet**: 768-1023px
- **Desktop**: 1024px+

### Required responsive behavior

- The posted-book management list compresses from multi-column desktop cards to stacked mobile cards without hiding listing state or actions.
- The title-first listing creation flow becomes a vertical step flow on mobile while preserving progress context and cover selection clarity.
- Public comment submission and comment-status messaging remain readable without horizontal scrolling at all breakpoints.
- Restricted 18+ states replace full listing content cleanly on small screens and preserve focus/navigation clarity.
- Moderator review surfaces, if exposed in the MVP UI, keep queue context and actions usable on tablet and desktop, with a compact stacked layout on mobile if mobile access is allowed.

### Required state coverage

- **Posted-book management**: loading, empty list, populated list, save success, save error
- **Create listing**: loading suggestions, no suggestions, suggestion selected, invalid input, save success, save error
- **Public comments**: published, pending review, rejected/hidden, moderator-restored
- **18+ visibility**: allowed, filtered from lists, direct-link restricted, unknown-age restricted
- **Moderator queue**: loading, empty queue, flagged item open, action success, action failure

## Backend Support Definition

### Minimum backend needed for the frontend slice

- Listing-management endpoints to create, list, and view a member’s posted exchange listings
- Cover-suggestion endpoint or service contract that derives editable suggestions from title-first input
- Public-comment moderation pipeline combining rule-based and AI-based screening with a pending-review default
- Moderator-only decision endpoints for approve/hide/restore actions plus audit events
- Server-side age-visibility enforcement derived from account-profile age/date-of-birth data for list/detail/comment reads

### Planning defaults adopted from clarification and research

- Only dedicated `admin`/`moderator` roles may review flagged comments and finalize moderation decisions.
- Any keyword-rule hit or AI risk signal defaults the comment to `pending_review` until moderator review completes.
- All public web comment surfaces are in scope; private chat is explicitly out of scope.
- Age eligibility is derived from account profile age/date of birth; unknown or unverified age defaults to restricted.
- Direct access to 18+ listings by under-18 members reveals no listing content, cover, description, public comments, or owner information.
- Title is the anchor field for listing creation; generated cover/metadata suggestions remain editable and non-destructive.

## Phase Outputs

### Phase 0 research goals

- Confirm the hybrid moderation pipeline and queue semantics that best fit Bookflow’s trust/safety posture.
- Confirm server-side age gating and restricted-state patterns for direct-link and list/search behavior.
- Confirm the title-first metadata/cover-suggestion flow and fallback behavior when no strong suggestion exists.
- Map the new feature cleanly onto the existing frontend/backend split without breaking exchange-first scope.

### Phase 1 design goals

- Model posted-book listings, cover suggestions, public comments, moderation decisions, and age-eligibility state explicitly.
- Define backend HTTP contracts that map to the new listing-management, moderation, and age-visibility reads/writes.
- Produce a quickstart that exercises the primary frontend slice, the moderation queue, and 18+ blocking scenarios.

## Post-Design Constitution Re-check

- Frontend-first slice defined: **PASS**. `research.md`, `data-model.md`, `contracts/backend-http-contract.md`, and `quickstart.md` all center the member-visible listing-management and safety states first.
- Figma alignment confirmed: **PASS WITH DOCUMENTED EXTENSION RULE**. Design references remain tied to `docs/design`, and new surfaces are explicitly treated as extensions that must preserve approved hierarchy and spacing.
- Exchange-first scope preserved: **PASS**. Contracts and data model stay focused on exchange listings, public trust/safety, and age visibility rather than commerce or broad social expansion.
- Responsive behavior defined: **PASS**. Quickstart and plan both require responsive verification for list/create/restricted/comment states.
- Trust and safety basics covered: **PASS**. Research and contracts encode moderator-only decisions, risk-first comment holding, profile-based age gating, and auditability.
- Spec-gated execution preserved: **PASS**. No `NEEDS CLARIFICATION` items remain in the plan artifacts.

## Complexity Tracking

No constitutional violations require justification for this plan. The only explicit extension is adding new user-facing surfaces that are not yet present in `docs/design`; those surfaces are constrained to Bookflow’s existing visual hierarchy and must document deviations instead of inventing a separate design language.
