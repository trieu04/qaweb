# qaweb Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-10

## Active Technologies
- TypeScript 5.x, React 19, Vite 7.x + Vite, React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, local fixture data adapters (002-bookflow-ui)
- N/A for the first UI slice; fixture JSON/TS modules in frontend until backend integration begins (002-bookflow-ui)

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

## Recent Changes
- 002-bookflow-ui: Added TypeScript 5.x, React 19, Vite 7.x + Vite, React Router, Tailwind CSS 4, class-variance-authority, clsx/tailwind-merge, local fixture data adapters

<!-- MANUAL ADDITIONS START -->

## Commit Guidelines

- **1 commit = 1 task lớn.** Không phân mảnh commit thành nhiều commit nhỏ cho cùng một task.
- Không thêm trailer `Ultraworked with Sisyphus` hay `Co-authored-by: Sisyphus` vào commit message.
- Commit message theo conventional commits: `feat:`, `fix:`, `docs:`, `build:`, `refactor:`, `test:`, `chore:`.
- Squash commits trước khi merge nếu branch có nhiều commit cho cùng 1 task.

<!-- MANUAL ADDITIONS END -->
