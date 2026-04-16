## Bookflow 004 seed notes

This directory stores the local SQLite database used during backend development and test-adjacent manual verification.

### Seed coverage expected for feature 004

- **Age-eligibility personas**
  - `adult`: viewer can see `restricted_18_plus` listings and their public comments
  - `underage`: viewer is blocked from restricted list/detail content
  - `unknown` / unverified: viewer is treated as blocked by default for safety
- **Posted listings**
  - include both `public` and `restricted_18_plus` examples
  - include list/detail examples that exercise owner trust signals and direct-link reads
- **Moderation queue examples**
  - one safe public comment published immediately
  - one risky comment left in `pending_review`
  - one hidden/restored moderation history example
- **Safe-handoff examples**
  - comments mentioning meetup, phone number, address, delivery, or handoff language

### Manual verification personas

- `adult-1`: use for allowed 18+ list/detail validation
- `underage-1`: use for blocked direct-link and list filtering validation
- `unknown-age-1`: use for default-safe blocked behavior when profile evidence is incomplete

### Notes

- Restricted viewers must never receive listing title, cover, owner, description, or public-comment content for blocked detail responses.
- Restricted-view denials, listing creation, and moderation decisions should emit audit events.
