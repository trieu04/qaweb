# qaweb Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-14

## Active Technologies
- TypeScript 5.x, React 19, Vite 7.x + Vite, React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, local fixture data adapters (002-bookflow-ui)
- N/A for the first UI slice; fixture JSON/TS modules in frontend until backend integration begins (002-bookflow-ui)
- TypeScript 5.x on Node.js 24.x + Node.js HTTP service layer, relational database driver/query layer, request schema validation, background scheduler/worker, OpenAPI-style HTTP contracts (003-page-interactions)
- Relational database for transactional domain state, audit events, idempotency records, and rate-limit counters (003-page-interactions)
- TypeScript 5.x, React 19, Vite 7.x on the frontend; TypeScript 5.x on Node.js 24.x for backend support + React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, Fastify routing/middleware, Zod request validation, relational persistence, background-safe moderation decision pipeline (004-exchange-safety-controls)
- Relational database for posted-book listings, moderation queue decisions, age-visibility policy state, audit events, and reusable cover-suggestion metadata cache (004-exchange-safety-controls)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

npm test && npm run lint

## Code Style

TypeScript 5.x, React 19, Vite 7.x: Follow standard conventions

## Constitutional Constraints

[EXTRACT BOOKFLOW DELIVERY RULES SUCH AS FRONTEND-FIRST PRIORITY, FIGMA REFERENCES,
EXCHANGE-FIRST SCOPE, RESPONSIVE EXPECTATIONS, AND TRUST/SAFETY GATES]

<!-- MANUAL ADDITIONS START -->

## Commit Guidelines

- **1 commit = 1 task lớn.** Không phân mảnh commit thành nhiều commit nhỏ cho cùng một task.
- Không thêm trailer `Ultraworked with Sisyphus` hay `Co-authored-by: Sisyphus` vào commit message.
- Commit message theo conventional commits: `feat:`, `fix:`, `docs:`, `build:`, `refactor:`, `test:`, `chore:`.
- Squash commits trước khi merge nếu branch có nhiều commit cho cùng 1 task.

<!-- MANUAL ADDITIONS END -->
