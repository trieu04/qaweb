# Quickstart: Bookflow UI Foundation

## Goal

Stand up the Bookflow frontend skeleton that matches the approved design exports in `docs/design` and supports the initial exchange-first user journey. Use each screen's PNG export together with its paired Figma CSS text export as the primary fidelity reference during implementation.

## 1. Create the application structure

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
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ExchangePage.tsx
│   │   ├── ExchangeDetailPage.tsx
│   │   ├── RequestsPage.tsx
│   │   └── ReviewsPage.tsx
│   ├── lib/
│   ├── styles/
│   └── fixtures/
└── tests/
```

## 2. Initialize the frontend stack

- Create a Vite React application inside `frontend/`
- Enable TypeScript
- Add React Router for multi-screen navigation
- Add Tailwind CSS and map design tokens for Bookflow colors, spacing, typography, and radii
- Configure Tailwind v4 theme colors from `docs/design/Brand_color-css.txt` in the CSS theme layer inside `frontend/src/styles/index.css`
- Add a fixture data layer for books, requests, reviews, and chat threads

## 3. Build shared layout and primitives first

Create these shared components before screen assembly:

- `Header`
- `Footer`
- `Button`
- `Input`
- `Badge`
- `Tabs`
- `BookCard`
- `RatingStars`
- `Avatar`
- `FloatingChatWidget`

## 4. Implement screens in delivery order

1. `/` from `docs/design/HOMEPAGE.*`
2. `/exchange` from `docs/design/EXCHANGE.*`
3. `/exchange/:listingId` from `docs/design/EXCHANGE DETAIL.*`
4. `/requests` from `docs/design/REQUEST.*`
5. `/reviews` from `docs/design/REVIEW.*`
6. global floating chat widget from `docs/design/Floating Chat Widget Container.*`

For every screen above:

- compare the built UI against the PNG export for visual fidelity
- use the paired `-css.txt` file for measurable spacing, sizing, color, typography, border radius, and shadow values
- prefer matching the visible composition from the PNG when export details appear inconsistent

## 5. Responsive verification checklist

- Mobile: 320-479px
- Large mobile: 480-767px
- Tablet: 768-1023px
- Desktop: 1024px+

For each screen verify:

- navigation remains usable
- cards clamp safely
- actions remain visible without horizontal overflow
- filters convert to stacked or drawer layouts
- chat widget becomes a mobile-friendly drawer/panel

## 5.1 Accessibility interaction patterns

- Navigation links, tabs, filters, cards, forms, and chat controls must always expose visible focus treatment on cream and white surfaces.
- Status communication must use text labels (`Đang chờ`, `Đã chấp nhận`, `Từ chối`, etc.) in addition to color.
- Filter and tab controls should use semantic buttons with clear accessible names and `aria-selected` when active.
- Cards that trigger navigation should keep one primary action target instead of nested competing click zones.
- Form inputs require visible labels or equivalent accessible names; helper copy should reinforce trust/safety expectations where relevant.
- Chat controls must preserve readable labels for expand/collapse/send states and keep the safe handoff reminder visible in text.

## 5.2 US1 fidelity and state verification

Use the first-slice route files and feature modules below during desktop-to-mobile review:

- `/` → `frontend/src/pages/HomePage.tsx` + `frontend/src/features/exchange/homeSections.tsx`
- `/exchange` → `frontend/src/pages/ExchangePage.tsx` + `frontend/src/features/exchange/ExchangeFilters.tsx` + `frontend/src/features/exchange/ExchangeToolbar.tsx` + `frontend/src/features/exchange/ExchangeGrid.tsx`
- `/exchange/:listingId` → `frontend/src/pages/ExchangeDetailPage.tsx` + `frontend/src/features/exchange/ExchangeDetailView.tsx`

Responsive refinements for these routes now live in:

- `frontend/src/styles/home.css`
- `frontend/src/styles/exchange.css`
- `frontend/src/styles/exchange-detail.css`

For route-state verification, use preview query params during local review:

- Homepage: `/?state=loading`, `/?state=empty`, `/?state=unavailable`, `/?state=error`
- Exchange listing: `/exchange?state=loading`, `/exchange?state=empty`, `/exchange?state=unavailable`, `/exchange?state=error`
- Exchange detail: `/exchange/listing-1?state=loading`, `/exchange/listing-1?state=unavailable`, `/exchange/listing-1?state=error`

During detail-page review, confirm the request-entry panel keeps the safe-handoff guidance visible in text, prioritizes public meetup locations, and preserves the trust card next to the listing metadata.

## 5.3 US2 requests fidelity and state verification

Use these files during requests-route review:

- `/requests` → `frontend/src/pages/RequestsPage.tsx`
- Requests filters/tabs → `frontend/src/features/requests/RequestsFilters.tsx`
- Requests list/status rendering → `frontend/src/features/requests/RequestsList.tsx`
- Request card variants → `frontend/src/components/shared/RequestCard.tsx`
- Responsive refinements → `frontend/src/styles/requests.css`

Preview state URLs for local review:

- `/requests?state=loading`
- `/requests?state=empty`
- `/requests?state=error`
- `/requests?tab=incoming&status=pending`
- `/requests?tab=incoming&status=accepted`
- `/requests?tab=incoming&status=rejected`
- `/requests?tab=incoming&status=expired`
- `/requests?tab=incoming&status=completed`
- `/requests?tab=outgoing&status=pending`

During review, confirm:

- incoming/outgoing tabs switch counts and card sets clearly
- filter chips expose every request status with readable labels
- pending incoming requests keep accept/reject actions visible
- rejected, expired, and completed requests communicate non-actionable state clearly
- request cards remain readable on mobile, with stacked book-pair content and vertically wrapping action buttons

## 5.4 US3 reviews and chat fidelity verification

Use these files during review/chat-route validation:

- `/reviews` → `frontend/src/pages/ReviewsPage.tsx`
- Review filters/search → `frontend/src/features/reviews/ReviewsFilters.tsx`
- Review feed/sidebar → `frontend/src/features/reviews/ReviewsFeed.tsx`
- Review cards → `frontend/src/components/shared/ReviewCard.tsx`
- Chat panel → `frontend/src/features/chat/ChatWidgetPanel.tsx`
- Chat trigger + widget shell → `frontend/src/features/chat/ChatWidgetTrigger.tsx` and `frontend/src/components/shared/FloatingChatWidget.tsx`
- Responsive refinements → `frontend/src/styles/reviews.css` and `frontend/src/styles/chat-widget.css`

Preview state URLs for local review:

- `/reviews?state=loading`
- `/reviews?state=empty`
- `/reviews?state=error`
- `/reviews?state=disabled-action`
- `/reviews?filter=top-rated`
- `/reviews?q=midnight`
- `/exchange/listing-1?chat=expanded`
- `/exchange/listing-1?chat=expanded&chatState=loading`
- `/exchange/listing-1?chat=expanded&chatState=empty`
- `/exchange/listing-1?chat=expanded&chatState=error`
- `/exchange/listing-1?chat=expanded&chatState=send-disabled`
- `/exchange/listing-1?chat=expanded&chatState=send-failed`

During review, confirm:

- review search and filter chips narrow the feed without breaking the trending sidebar layout
- review cards keep rating, book reference, and share action readable on mobile
- the floating chat widget stays hidden on non-exchange-related routes and mounts safely inside routed content
- the expanded chat panel preserves exchange context, safe-handoff reminder text, message alignment, and disabled/send-failed states clearly

## 5.5 Phase 6 polish verification

Use these files during the final polish verification pass:

- Shared shell polish → `frontend/src/components/shared/Header.tsx`, `frontend/src/components/shared/PageLayout.tsx`, `frontend/src/styles/index.css`
- Route resilience → `frontend/src/app/App.tsx`, `frontend/src/app/router.tsx`
- Trust & moderation placeholders → `frontend/src/components/shared/TrustCard.tsx`, `frontend/src/features/requests/RequestsList.tsx`, `frontend/src/features/reviews/ReviewsFeed.tsx`, `frontend/src/components/shared/FloatingChatWidget.tsx`
- Safe handoff reminder coverage → `frontend/src/features/requests/RequestsList.tsx`, `frontend/src/features/chat/ChatWidgetPanel.tsx`

Manual verification checklist:

- keyboard users can tab to the skip link, mobile menu, navigation links, route actions, and floating chat controls with a visible focus ring
- mobile header menu opens, closes with Escape, and keeps contact/navigation content readable on narrow screens
- route-level loading and error fallbacks appear cleanly while lazy-loaded pages resolve
- placeholder report/block actions clearly communicate that moderation wiring is not yet connected, without pretending to complete an action
- request and chat surfaces repeat safe public handoff reminders in visible text, not only color cues
- Vietnamese-first labels remain consistent in navigation, footer, review/share actions, request actions, and chat controls
- preview-state URLs from earlier phases still behave correctly after the shared shell and lazy-loading refinements

## 6. Data strategy for the first slice

- Use fixtures in `frontend/src/fixtures`
- Keep route-level pages dumb; move reusable view logic into `features/*`
- Add API adapters later without rewriting the presentational layer

## 7. Definition of ready before implementation

- spec, plan, research, data model, and UI contract are present
- screen-to-route ownership is explicit
- trust/safety placements are defined
- responsive states are documented
- each page has a recorded PNG reference and matching CSS export reference
