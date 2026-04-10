# Research: Bookflow UI Foundation

## Decision 1: Use a frontend-first web application structure with a dedicated `frontend/` app and deferred `backend/` workspace

- **Decision**: Plan the repository as a web application with `frontend/` as the primary delivery target and `backend/` reserved for later supporting APIs.
- **Rationale**: The repo has no application source yet, the constitution requires frontend-first delivery, and the user request is centered on project structure plus UI completion from exported designs. A dedicated `frontend/` app creates a clean place to ship the visible slice without forcing backend breadth too early.
- **Alternatives considered**:
  - Single root app only: simpler, but less clear when backend work begins.
  - Full monorepo with multiple packages from day one: too heavy for the current greenfield state.

## Decision 2: Use Vite with React and TypeScript for the frontend

- **Decision**: Use Vite with React and TypeScript for the initial frontend implementation.
- **Rationale**: Vite keeps the initial application setup lean for a greenfield, design-heavy frontend while preserving a strong component model and fast iteration loop. Route structure and layouts can be handled explicitly in the app without committing the project to framework-specific server features before they are needed.
- **Alternatives considered**:
  - Next.js App Router: strong routing conventions, but heavier than needed for the current UI-first scope.
  - Plain React without Vite: workable, but slower to set up and less aligned with the goal of quickly validating the Bookflow UI slice.

## Decision 3: Organize frontend code by route shell + shared components + feature modules

- **Decision**: Structure `frontend/src` around `app/`, `components/ui/`, `components/shared/`, `features/`, `lib/`, and `styles/`.
- **Rationale**: The design set contains repeated navigation, footer, book cards, request cards, rating blocks, and chat widgets across multiple screens. Separating reusable primitives and shared shells from exchange-specific features keeps the UI scalable without cross-screen duplication.
- **Alternatives considered**:
  - Page-only organization: too flat for repeated exchange/review/chat building blocks.
  - Type-based folders only (`components`, `pages`, `services`): acceptable for small apps, but weaker at containing domain-specific UI as Bookflow grows.

## Decision 4: Deliver the screens in homepage → exchange listing/detail → requests → reviews/chat order

- **Decision**: Prioritize the homepage and exchange discovery/detail flows first, then request management, then trust-building review/chat surfaces.
- **Rationale**: This sequence matches the constitution's frontend-first rule and reflects the user journey from awareness to browse to exchange action. It also minimizes backend dependency because the first slice can run on mocked data.
- **Alternatives considered**:
  - Start with request management: less valuable before discovery exists.
  - Start with reviews/chat: useful support surfaces, but not the first entry point for exchange activity.

## Decision 5: Support mobile, tablet, and desktop from the start using derived responsive behavior

- **Decision**: Define explicit responsive breakpoints and derive mobile/tablet behavior from the desktop exports.
- **Rationale**: The design assets only show desktop frames, but the constitution makes responsive behavior a release gate. Research on exchange/chat flows showed that sticky actions, filter drawers, stacked cards, and adaptive chat containers are standard patterns that preserve usability.
- **Alternatives considered**:
  - Desktop-only v1: violates the constitution.
  - Wait for separate mobile comps: blocks planning and leaves a major ambiguity unresolved.

## Decision 6: Include trust and safety primitives in the UI contract from the first slice

- **Decision**: Bake trust signals, report/block entry points, and safe handoff guidance into detail, request, review, and chat planning artifacts.
- **Rationale**: Exchange-marketplace research consistently emphasized identity signals, ratings, exchange history, reporting affordances, and public meetup guidance. The constitution also requires these basics before implementation starts.
- **Alternatives considered**:
  - Add trust/safety later: explicitly disallowed by the constitution.
  - Limit safety to copy only: insufficient because the UI needs visible placement and interaction states.

## Decision 7: Use mocked/local fixture data for Phase 1 UI delivery

- **Decision**: Plan the initial frontend slice to use local fixtures or mock API adapters.
- **Rationale**: The repository currently has no backend implementation. Mocked data allows the team to validate Figma fidelity, responsive behavior, and route/component structure before expanding backend scope.
- **Alternatives considered**:
  - Block UI work on backend design: slows the primary goal.
  - Hard-code data directly inside pages: quick, but harder to scale and test.
