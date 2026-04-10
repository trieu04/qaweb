# UI Contract: Routes and Screen Ownership

## Purpose

Define the initial Bookflow frontend routes, the design artifact each route implements, and the minimum required states each route must support.

## Route Contract

| Route | Screen | Primary Purpose | Required Shared Components | Required States |
|---|---|---|---|---|
| `/` | HOMEPAGE | Explain the product and drive users into exchange browsing | Header, Footer, Hero CTA, Process section, Mission/Vision cards, Value cards | default, loading-safe image fallback, mobile stacked layout |
| `/exchange` | EXCHANGE | Browse books available for exchange | Header, Footer, Search input, Filter groups, Book cards, Pagination/Load more | default, loading, empty, error, filtered results, mobile filter drawer |
| `/exchange/:listingId` | EXCHANGE DETAIL | Show listing details and allow request initiation | Header, Footer, Breadcrumb, Detail card, Trust panel, Request form, Related book selector | default, loading, error, unavailable listing, mobile stacked layout |
| `/requests` | REQUEST | Review incoming/outgoing exchange requests | Header, Footer, Tabs, Status chips, Request cards | default, loading, empty, error, pending, accepted, rejected, expired, completed |
| `/reviews` | REVIEW | Surface community reviews and trust cues | Header, Footer, Search bar, Filter panel, Review cards | default, loading, empty, error, filtered results |
| global widget | Floating Chat Widget Container | Continue exchange communication without navigation loss | Chat trigger button, Widget shell, Context bar, Message list, Composer | collapsed, expanded, loading, empty history, send disabled, mobile drawer |

## Component Ownership Rules

### Shared shell
- `Header` and `Footer` are shared across all primary routes.
- Navigation labels must remain aligned with the design exports: `Trang chủ`, `Trao đổi sách`, `Review sách`, `Yêu cầu trao đổi`.

### Shared UI primitives
- Buttons, badges, chips, inputs, tabs, cards, avatars, and rating stars belong in shared UI primitives.
- Shared primitives must not contain route-specific business logic.

### Feature-scoped modules
- `exchange` owns listing cards, filters, listing detail panels, and request-entry composition.
- `requests` owns request-card variants and request-status action flows.
- `reviews` owns review feed cards and review filters.
- `chat` owns the floating widget shell, message bubbles, and unread indicators.

## Trust and Safety Contract

- Exchange detail, requests, reviews, and chat surfaces must expose visible trust signals.
- Report/block entry points must exist in exchange-related experiences even if the backend action is stubbed during the first frontend slice.
- Handoff/location messaging must favor safe public meetup guidance.

## Deferred Interfaces

- Authentication routes
- Notification center route/panel
- Profile/settings routes
- Admin/moderation routes

These are out of scope for the current planning slice but must not be blocked by the selected frontend structure.
