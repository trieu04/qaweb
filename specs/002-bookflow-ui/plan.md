# Implementation Plan: Bookflow UI Foundation

**Branch**: `002-bookflow-ui` | **Date**: 2026-04-10 | **Spec**: `/home/devt/projects/qaweb/specs/002-bookflow-ui/spec.md`
**Input**: Feature specification from `/home/devt/projects/qaweb/specs/002-bookflow-ui/spec.md`

## Summary

Create the implementation plan for building every screen represented in `docs/design`: homepage, exchange listing, exchange detail, requests, reviews, and the floating chat widget. The selected approach is a frontend-first Bookflow web application using a dedicated `frontend/` Vite + React codebase, explicit client-side routing with React Router, reusable shared UI primitives, feature-scoped modules for exchange/request/review/chat flows, and local fixture data for the initial delivery slice. Every page implementation must use the exported PNG references and accompanying Figma CSS text files as fidelity anchors so the delivered UI matches the approved design as closely as possible.

## Technical Context

**Language/Version**: TypeScript 5.x, React 19, Vite 7.x  
**Primary Dependencies**: Vite, React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, local fixture data adapters  
**Storage**: N/A for the first UI slice; fixture JSON/TS modules in frontend until backend integration begins  
**Testing**: Vitest + React Testing Library for component coverage, Playwright for primary route verification  
**Target Platform**: Responsive web for mobile, tablet, and desktop browsers  
**Project Type**: Web application  
**Performance Goals**: Initial static route render should feel immediate for fixture-backed content, route transitions should avoid noticeable blocking during primary navigation, and chat/list interactions should remain usable on mid-tier mobile devices. These are UI guidance targets for the first slice and are not release-blocking unless later converted into measured benchmarks.  
**Constraints**: Must preserve Figma hierarchy from `docs/design`, must use paired PNG and Figma CSS exports as implementation references, must stay exchange-first, must define responsive and trust/safety states before implementation, must cover all design-exported pages explicitly, and should avoid backend coupling for the first slice  
**Scale/Scope**: 6 user-facing design artifacts consisting of 5 primary routes plus 1 global widget, shared shell plus 4 feature modules (exchange, requests, reviews, chat)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Frontend-first slice defined: **PASS**. Initial delivery covers homepage, exchange listing, exchange detail, requests, reviews, and the global chat widget using local fixtures before backend expansion.
- Figma alignment confirmed: **PASS**. Exported design references exist in `docs/design` for every planned page/surface: `HOMEPAGE`, `EXCHANGE`, `EXCHANGE DETAIL`, `REQUEST`, `REVIEW`, and `Floating Chat Widget Container`.
- Exchange-first scope preserved: **PASS**. The plan centers on listing, discovery, request, trust/review, and exchange conversation flows without introducing checkout or generic ecommerce behavior.
- Responsive behavior defined: **PASS**. The plan requires mobile, tablet, and desktop behaviors for every primary route and the chat widget, including empty/loading/error states.
- Trust and safety basics covered: **PASS**. Trust signals, report/block posture, request integrity, and safe handoff guidance are explicitly carried into detail, request, review, and chat surfaces.
- Spec-gated execution preserved: **PASS**. No unresolved clarifications remain in the current spec, and the plan stays within the constitution's exchange-first delivery rules.

## Project Structure

### Documentation (this feature)

```text
specs/002-bookflow-ui/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── router.tsx
│   ├── components/
│   │   ├── ui/
│   │   └── shared/
│   ├── features/
│   │   ├── exchange/
│   │   ├── requests/
│   │   ├── reviews/
│   │   └── chat/
│   ├── fixtures/
│   ├── lib/
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ExchangePage.tsx
│   │   ├── ExchangeDetailPage.tsx
│   │   ├── RequestsPage.tsx
│   │   └── ReviewsPage.tsx
│   └── styles/
└── tests/

backend/
├── src/
│   ├── api/
│   ├── models/
│   └── services/
└── tests/
```

**Structure Decision**: Use a dedicated `frontend/` application as the first real code surface, with Vite app bootstrap files in `frontend/src/app`, route screens in `frontend/src/pages`, shared visual primitives in `frontend/src/components/ui`, shared shells in `frontend/src/components/shared`, and domain modules in `frontend/src/features`. Reserve `backend/` for the minimum API/model/service surface required after the frontend slice is validated.

**Frontend Delivery Priority**: Deliver every design-exported page in the following order: homepage (`HOMEPAGE`), exchange browse (`EXCHANGE`), exchange detail (`EXCHANGE DETAIL`), request management (`REQUEST`), review feed (`REVIEW`), then the global chat widget (`Floating Chat Widget Container`). Backend persistence, authentication, notifications, and moderation implementation remain intentionally deferred behind mocked data adapters so the initial milestone can focus on Figma fidelity, responsive behavior, and exchange-safe interaction design.

## Screen Coverage Plan

### Screen inventory

| Design Artifact | Route/Surface | Core Purpose | Key Sections |
|---|---|---|---|
| `docs/design/HOMEPAGE.png` + `docs/design/HOMEPAGE-css.txt` | `/` | Explain the product and move users into exchange browsing | Hero, how-it-works process, about section, mission/vision, values, CTA, footer |
| `docs/design/EXCHANGE.png` + `docs/design/EXCHANGE-css.txt` | `/exchange` | Browse and filter available books for exchange | Header, quick guide, search, genre/condition filters, book grid, pagination/load-more, progress ribbon |
| `docs/design/EXCHANGE DETAIL.png` + `docs/design/EXCHANGE DETAIL-css.txt` | `/exchange/:listingId` | Explain a specific book and allow request initiation | Breadcrumb, book media, metadata, owner trust card, rating, exchange CTA/request-entry panel |
| `docs/design/REQUEST.png` + `docs/design/REQUEST-css.txt` | `/requests` | Manage incoming/outgoing exchange requests | Title, filters, request list, status indicators, partner profile, book-pair visualization, actions |
| `docs/design/REVIEW.png` + `docs/design/REVIEW-css.txt` | `/reviews` | Build trust through community reviews | Forum header, search, filters, review cards, book reference, tags, share/engagement actions |
| `docs/design/Floating Chat Widget Container.png` + `docs/design/Floating Chat Widget Container-css.txt` | Global floating widget | Continue exchange conversations without navigation loss | Exchange context bar, message feed, timestamps, composer, send action |

### Shared component inventory

- Global header with logo, navigation, contact strip, social links, profile area, notification affordance, and primary CTA
- Global footer aligned with homepage and content screens
- Reusable button, input, badge, tab, avatar, rating, and card primitives
- Book card and book metadata clusters shared across browse, detail, request, and review surfaces
- Trust/identity blocks shared across detail, request, review, and chat contexts
- Floating chat shell, message bubble, context bar, and composer components
- Shared design tokens from exports: primary orange, green accents, cream background, Fz Poppins/GIRENIT styling cues, 16px radius pattern, card shadows, and spacing rhythm
- Brand color tokens must be sourced from `docs/design/Brand_color.png` and `docs/design/Brand_color-css.txt` and configured in Tailwind v4's CSS theme layer under a `brand` color namespace

### Fidelity execution rule

- Each page must be assembled by comparing the PNG export and CSS export together rather than relying on one artifact alone
- PNG files define visual hierarchy, spacing perception, imagery usage, and final page composition
- Figma CSS text files define measurable layout details such as sizing, spacing, colors, typography, border radius, and shadow treatment
- `docs/design/Brand_color-css.txt` is the canonical source for Bookflow brand colors and must drive Tailwind v4 theme color configuration in the CSS entrypoint
- If the PNG and CSS export appear to conflict, implementation must preserve the visible result from the PNG while using the CSS export to guide measurable values
- Derived responsive/mobile states may extend the desktop exports, but desktop implementations must stay as close as possible to the exported look and structure

### Feature module ownership

- `exchange`: listing filters, listing grid, detail panels, book metadata clusters, request-entry composition
- `requests`: request-card variants, status treatments, action clusters, timeline/state messaging
- `reviews`: review feed cards, review filter/search shells, engagement affordances
- `chat`: widget shell, unread state, context bar, message bubbles, composer

## Responsive and State Coverage Plan

### Breakpoints

- **Mobile**: 320-479px
- **Large mobile**: 480-767px
- **Tablet**: 768-1023px
- **Desktop**: 1024px+

### Required responsive behavior

- Homepage sections stack vertically with preserved reading order on mobile/tablet
- Exchange filters collapse into drawers/sheets on smaller screens while the book grid reduces to 1-column, then 2-column, then desktop multi-column layouts
- Exchange detail shifts from split desktop layout to stacked detail/request content on mobile
- Requests and reviews compress side content into stacked cards and mobile-friendly filter controls
- Chat widget becomes a mobile-friendly drawer/panel while preserving exchange context and message composition visibility
- Shared header navigation must remain usable across breakpoints, including a compact/mobile navigation treatment

### Required state coverage

- **Homepage**: image fallback, CTA ready state
- **Exchange**: loading, empty results, filtered results, error, pagination/load-more disabled state
- **Exchange Detail**: loading, unavailable listing, error, image fallback, request CTA disabled/unavailable state
- **Requests**: loading, empty list, pending, accepted, rejected, expired, completed, disabled action states
- **Reviews**: loading, empty list, filtered results, error, share/action disabled state
- **Chat Widget**: collapsed, expanded, loading history, empty history, send disabled, message failure/retry state

## Fixture and Data Readiness Plan

- Seed enough fixture book listings to exercise search, filtering, grid density, and pagination/load-more states
- Include multiple member profiles with avatars, trust badges, locations, and ratings
- Provide sample request records for all visible request statuses: pending, accepted, rejected, expired, completed
- Provide review entries with varied ratings, tags, engagement counts, and long/short text content
- Provide chat threads with contextual exchange labels, timestamps, unread counts, and mixed sender messages

## Scope Boundaries for This Plan

### In scope

- All 6 design-exported pages/surfaces in `docs/design`
- Shared layout and component system needed to render them consistently
- Responsive behavior and required state variants derived from the approved exports
- Fixture-backed data adapters needed to demonstrate all primary user journeys

### Explicitly deferred

- Authentication screens
- Profile/settings screens
- Notification center/history UI
- Book upload/create-listing flow
- Full meetup/fulfillment coordination flow beyond trust/safety guidance and chat context
- Backend persistence, real-time chat infrastructure, and production moderation workflows

## Verification Expectations Before Tasks

- All design artifacts in `docs/design` have an explicit route or surface owner
- Shared components needed across screens are listed and grouped by module ownership
- Mobile, tablet, and desktop behaviors are defined for each primary page/surface
- Loading, empty, error, and status variants are defined for every route that needs them
- Trust and safety placements are defined for detail, requests, reviews, and chat
- Fixture data requirements are sufficient to exercise all major UI states
- Every page has a named PNG reference and matching CSS export reference recorded before implementation begins
- Desktop UI verification compares the built page against the paired PNG export and its CSS token/layout details

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitutional violations require justification for this plan.
