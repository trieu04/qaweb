# Implementation Plan: Nội dung blog, gói thành viên, báo cáo và cổng đồng thuận độ tuổi

**Branch**: `005-member-content-safety` | **Date**: 2026-04-15 | **Spec**: `/home/devt/projects/qaweb/specs/005-member-content-safety/spec.md`
**Input**: Feature specification from `/home/devt/projects/qaweb/specs/005-member-content-safety/spec.md`

## Summary

Deliver a frontend-first Bookflow slice that adds a post-login age-and-policy consent gate, public blog and membership-information surfaces, admin blog authoring with SEO-ready fields, profile/report trust actions, and clear 18+ bookmark signals across exchange surfaces. The selected approach extends the existing React/Vite frontend with new content, account, and reporting pages while the backend adds minimal support for blog publishing, acknowledgement records, reporting intake, and age-aware visibility state.

## Technical Context

**Language/Version**: TypeScript 5.x, React 19, Vite 7.x on the frontend; TypeScript 5.x on Node.js 24.x for backend support  
**Primary Dependencies**: React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, Fastify routing/middleware, Zod request validation, relational persistence  
**Storage**: Relational database for blog posts, membership package definitions, user-profile trust signals, policy acknowledgements, report tickets, and age-related visibility markers  
**Testing**: Vitest + React Testing Library for route and component behavior, Playwright for primary responsive journeys, backend integration/contract tests for publishing, reporting, and acknowledgement flows  
**Target Platform**: Responsive web application for mobile, tablet, and desktop browsers with Linux-hosted backend support  
**Project Type**: Web application  
**Performance Goals**: Blog list/detail and profile/report entry flows should render actionable content within 2 seconds under standard conditions; post-login consent completion should require no more than one linear guided step sequence; admin publish actions should reflect on the public blog within one normal refresh cycle  
**Constraints**: Must remain exchange-first; must preserve Vietnamese-first UI copy; must keep membership information informational rather than transactional; must apply age-policy and consent gating before unrestricted account use; must provide visible report entry points without turning Bookflow into a generic social moderation product; must support mobile/tablet/desktop states from the first delivery slice  
**Scale/Scope**: Existing web app plus backend service; one public blog area, one admin blog-authoring area, one post-login consent gate, profile/report additions, membership-information surface, and 18+ bookmark-state adjustments sized for MVP traffic and a single deployable backend service

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Frontend-first slice defined: **PASS**. The plan starts with the member-visible consent gate, public content pages, trust/report surfaces, and 18+ UI signals before backend expansion.
- Figma alignment confirmed: **PASS WITH DOCUMENTED EXTENSION RULE**. Existing `docs/design` exports remain the baseline; new blog, policy, and admin surfaces must extend Bookflow’s current hierarchy and spacing, with the membership package layout explicitly borrowing the homepage core-value rhythm.
- Exchange-first scope preserved: **PASS**. Blog, membership info, reporting, and age gating are framed as exchange-supporting content and trust layers rather than commerce or generic social expansion.
- Responsive behavior defined: **PASS**. The plan explicitly covers mobile, tablet, and desktop behavior plus loading/empty/error/blocked/draft/published/reported states.
- Trust and safety basics covered: **PASS**. The plan includes post-login consent, age messaging, visible rating context, report entry points, and restricted 18+ signaling.
- Spec-gated execution preserved: **PASS**. No unresolved clarifications remain in the spec.

## Project Structure

### Documentation (this feature)

```text
specs/005-member-content-safety/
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
│   │   ├── content/
│   │   ├── membership/
│   │   ├── profile/
│   │   ├── reporting/
│   │   └── safety/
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
│   │   ├── account/
│   │   ├── blog/
│   │   ├── exchange/
│   │   ├── membership/
│   │   ├── profile/
│   │   └── reporting/
│   ├── fixtures/
│   ├── lib/
│   └── pages/
└── tests/
```

**Structure Decision**: Keep the current split between `frontend/` and `backend/`. Extend the frontend with public content pages, post-login policy flow, trust/report interactions, and membership information surfaces, while extending the backend modular monolith with small content, profile, reporting, and acknowledgement modules following the same Fastify route + service/query style already established by `003-page-interactions` and `004-exchange-safety-controls`.

**Frontend Delivery Priority**: Deliver the user-visible slice in this order: (1) login page and post-login age/policy consent gate, (2) profile page with rating and visible report entry points, (3) public blog list/detail and membership-information section, (4) 18+ bookmark/tag states on exchange surfaces, and only then (5) admin blog authoring needed to keep the public blog fresh. Backend work is limited to the minimum contracts and persistence needed to support those screens.

## Frontend Slice Definition

### Primary user-facing flow delivered first

1. Member logs in and completes the age-and-policy consent gate.
2. Member or visitor reads public blog content and membership information.
3. Member views a profile with rating and can report a review or user profile.
4. Member sees clear 18+ tag signals and an extra bookmark on exchange surfaces without policy leakage.

### Explicitly deferred beyond this plan

- Payment, billing, or subscription checkout flows for membership packages
- Advanced SEO analytics, campaign tooling, or external CMS sync
- Full moderation backoffice beyond report intake and basic queue handling
- Broad social publishing features unrelated to Bookflow content and exchange trust
- Non-web clients

## Responsive and State Coverage Plan

### Breakpoints

- **Mobile**: 320-479px
- **Large mobile**: 480-767px
- **Tablet**: 768-1023px
- **Desktop**: 1024px+

### Required responsive behavior

- The login and consent flow remains linear, readable, and easy to complete on small screens without hidden required actions.
- Public blog list/detail pages preserve reading hierarchy and metadata clarity across breakpoints.
- Membership information cards keep the same visual rhythm as homepage core-value cards while stacking cleanly on smaller screens.
- Profile and report surfaces keep rating and report actions visible without horizontal scrolling.
- 18+ bookmark indicators remain visible but non-leaky on all supported screen sizes.

### Required state coverage

- **Login/consent**: idle, validation error, incomplete acknowledgement blocked, success
- **Blog**: loading, empty list, published list, detail not found, draft hidden from public
- **Membership info**: loading, empty, populated
- **Profile/reporting**: loading, empty, report submitted, duplicate-report guarded, submission error
- **18+ bookmark states**: visible red-tagged, restricted, hidden-content-safe
- **Admin blog**: draft, validation error, saved draft, published

## Backend Support Definition

### Minimum backend needed for the frontend slice

- Authentication-adjacent read/write support for post-login age declaration and policy acknowledgements
- Public read endpoints for blog list/detail and membership-package information
- Admin-only blog draft/publish endpoints
- Profile trust/rating read endpoints plus report submission endpoints for review and profile targets
- Exchange-surface read support that returns 18+ bookmark/tag metadata in a policy-safe way

### Planning defaults adopted from the spec and repo context

- Membership packages are informational content only in this slice.
- Age declaration and policy acknowledgements are required before unrestricted account use when not yet completed.
- The age policy warning for under-18 users is informational and aligned with existing content-restriction posture.
- Report entry points exist on reviews and public user profiles, with duplicate-report protection.
- Blog publishing distinguishes at least `draft` and `published` states, with public pages showing only published content.
- SEO support in this slice means editor-visible public metadata fields, human-readable public paths, and publish-time validation rather than a full optimization suite.

## Phase Outputs

### Phase 0 research goals

- Confirm the minimum SEO-ready blog authoring fields that fit Bookflow’s current content scope.
- Confirm a low-friction but enforceable post-login consent gate pattern for age and policy acknowledgement.
- Confirm report intake behavior that is visible to users without expanding into a full social-moderation product.
- Confirm how 18+ bookmark indicators can remain clear for eligible users while staying policy-safe for restricted users.

### Phase 1 design goals

- Model blog posts, membership packages, policy acknowledgements, age declarations, report tickets, and bookmark markers explicitly.
- Define backend HTTP contracts for content reads, admin publishing, report submission, and consent capture.
- Produce a quickstart that exercises the consent gate, public content flow, report flow, and 18+ bookmark behavior.

## Post-Design Constitution Re-check

- Frontend-first slice defined: **PASS**. `research.md`, `data-model.md`, `contracts/backend-http-contract.md`, and `quickstart.md` all center the member-visible login, content, trust, and warning-state flows first.
- Figma alignment confirmed: **PASS WITH DOCUMENTED EXTENSION RULE**. New content and admin surfaces are explicitly constrained to existing Bookflow layout rhythm, with membership info tied to homepage core-value styling.
- Exchange-first scope preserved: **PASS**. Artifacts keep the feature anchored to community trust, product explanation, and age-safe exchange behavior rather than sales expansion.
- Responsive behavior defined: **PASS**. Quickstart and plan both require responsive verification for login, blog, membership, profile, report, and 18+ bookmark states.
- Trust and safety basics covered: **PASS**. Research and contracts encode acknowledgement capture, age messaging, rating display, direct report actions, and restricted-content-safe signaling.
- Spec-gated execution preserved: **PASS**. No `NEEDS CLARIFICATION` items remain in the plan artifacts.

## Complexity Tracking

No constitutional violations require justification for this plan. The only explicit extension is adding new user-facing surfaces not yet present in `docs/design`; those surfaces are constrained to Bookflow’s existing visual hierarchy and must document deviations instead of inventing a separate design language.
