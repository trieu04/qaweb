<!--
Sync Impact Report
- Version change: 0.0.0-template -> 1.0.0
- Modified principles:
  - Template Principle 1 -> I. Frontend-First Delivery
  - Template Principle 2 -> II. Figma-Aligned Experience
  - Template Principle 3 -> III. Exchange-First Product Scope
  - Template Principle 4 -> IV. Responsive and Accessible by Default
  - Template Principle 5 -> V. Trust, Safety, and Spec-Gated Execution
- Added sections:
  - Delivery Constraints
  - Workflow and Quality Gates
- Removed sections:
  - None
- Templates requiring updates:
  - ✅ /home/devt/projects/qaweb/.specify/templates/plan-template.md
  - ✅ /home/devt/projects/qaweb/.specify/templates/spec-template.md
  - ✅ /home/devt/projects/qaweb/.specify/templates/tasks-template.md
  - ✅ /home/devt/projects/qaweb/.specify/templates/checklist-template.md
  - ✅ /home/devt/projects/qaweb/.specify/templates/agent-file-template.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.constitution.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.specify.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.plan.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.tasks.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.clarify.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.implement.md
  - ⚠ pending /home/devt/projects/qaweb/.opencode/command/speckit.checklist.md
- Follow-up TODOs:
  - TODO(RATIFICATION_DATE): initial adoption date was not available in repo context or user input.
-->

# Bookflow Constitution

## Core Principles

### I. Frontend-First Delivery
Bookflow MUST deliver user-visible frontend slices before expanding backend breadth.
Every plan, task list, and implementation increment MUST show the user journey,
screen states, and frontend acceptance path first; backend work exists to enable the
approved frontend slice, not to lead scope. If a feature spans frontend and backend,
the MVP MUST be defined from the frontend user journey and mapped backward to the
minimum supporting APIs, data, and operations.

### II. Figma-Aligned Experience
Approved Figma designs are the source of truth for visual structure, interaction
hierarchy, and content priority. Specifications MUST reference the relevant Figma
frames or exported design artifacts, define any intentional deviations, and reject
implementation that introduces unapproved layout, spacing, state, or flow changes.
Design fidelity is a release gate because Bookflow's frontend quality is a primary
product differentiator.

### III. Exchange-First Product Scope
Bookflow MUST optimize for direct book exchange, not generic ecommerce. Core product
scope MUST reinforce the exchange lifecycle of listing, discovery, request, and safe
handoff. Features that primarily support buying new books, unrelated social features,
or broad marketplace expansion are out of scope unless the constitution is amended.
Backend models, copy, navigation, and success criteria MUST preserve this exchange-
first domain boundary.

### IV. Responsive and Accessible by Default
Every user-facing experience MUST be responsive across supported breakpoints and
usable on mobile, tablet, and desktop without requiring a later retrofit phase.
Specifications MUST define responsive behavior, empty/loading/error states, and core
accessibility expectations for interactive elements. Layout decisions MUST preserve
clarity, readability, and task completion across viewport changes because Bookflow's
primary flows depend on frequent browsing, comparison, and request actions.

### V. Trust, Safety, and Spec-Gated Execution
Trust and safety basics are mandatory for any exchange flow. Specs and plans MUST
cover identity/trust signals, request integrity, abuse reporting or blocking posture,
and safe handoff expectations where relevant. No implementation work begins until a
written spec exists, key ambiguities are clarified or explicitly deferred, and the
plan passes constitution checks. This prevents unsafe exchange behavior and reduces
misaligned delivery.

## Delivery Constraints

- Frontend acceptance criteria MUST appear before backend implementation notes in
  every feature spec and implementation plan.
- Product language MUST describe members exchanging books directly; flows centered on
  catalog sales, checkout, or inventory ownership outside exchange support are out of
  scope by default.
- Figma-derived design artifacts, exported measurements, or annotated references MUST
  be linked or cited for each new or materially changed screen.
- Responsive requirements MUST define the supported breakpoints, layout adjustments,
  and component behavior for primary screens.
- Trust and safety requirements MUST define the minimum protection relevant to scope,
  such as moderated user input, exchange request visibility, reporting, blocking, or
  safe meetup/mailing guidance.

## Workflow and Quality Gates

1. `/speckit.specify` outputs MUST include prioritized user stories, Figma/design
   references, responsive expectations, exchange-scope boundaries, and trust/safety
   requirements where applicable.
2. `/speckit.plan` MUST fail the Constitution Check if a feature lacks a frontend-
   first slice, omits design references, expands beyond exchange-first scope without
   explicit approval, or defers responsive/trust work without justification.
3. `/speckit.tasks` MUST place design-validation and responsive-baseline work before
   backend expansion, and MUST keep each user story independently testable.
4. Reviews MUST verify visible UI fidelity, responsive behavior, and trust/safety
   implications before calling work complete.

## Governance

This constitution supersedes conflicting local process guidance for Bookflow product
delivery. Amendments require an explicit written update to this file, a summary of
the impact on downstream templates or commands, and a semantic version update.

Versioning policy:
- MAJOR: Remove or materially redefine a core principle or governance rule.
- MINOR: Add a principle, add a required section, or materially expand delivery
  constraints or gates.
- PATCH: Clarify wording, fix inconsistencies, or make non-semantic refinements.

Compliance review expectations:
- Every spec, plan, and task artifact MUST be checked against this constitution.
- Any conflict with a MUST rule is a blocker until the artifact is corrected or this
  constitution is amended.
- Deferred constitutional inputs MUST be recorded explicitly in this file or in the
  generated artifact that depends on them.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): initial adoption date unknown | **Last Amended**: 2026-04-10
