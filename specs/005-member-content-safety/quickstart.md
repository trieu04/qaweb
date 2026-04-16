# Quickstart: Member Content Safety

## Goal

Stand up the first implementation slice for post-login age/policy acknowledgement, public blog and membership information, profile/report trust actions, and safe 18+ bookmark signaling in Bookflow.

## 1. Extend the frontend in this order

1. Add the login page and post-login consent gate.
2. Add the profile page with visible rating and report actions.
3. Add public blog list/detail pages and the membership-information section.
4. Add 18+ bookmark/tag states on exchange surfaces.
5. Add admin blog authoring only after the public content surfaces are working.

## 2. Extend the backend in this order

1. Add consent-gate reads/writes for age declaration and policy acknowledgements.
2. Add public blog list/detail reads.
3. Add admin draft/publish blog endpoints.
4. Add membership-package information reads.
5. Add profile trust/rating reads and report submission endpoints.
6. Add exchange bookmark metadata support for 18+ warning states.

## 3. Seed baseline data

- Seed at least 3 public blog posts, including 1 draft and 2 published posts
- Seed at least 3 membership packages with distinct value positioning
- Seed at least 3 user profiles with distinct rating states, including one with limited or missing rating data
- Seed policy content and acknowledgement versions for privacy, comments, exchange, and age
- Seed at least 4 reportable targets across reviews and user profiles
- Seed exchange bookmark metadata including one 18+ warning marker

## 4. Verify the primary happy path

1. Open the login page and complete a successful login.
2. Confirm the post-login flow asks for age and blocks progress until required policy checkboxes are completed.
3. Finish the consent gate and confirm the main app becomes accessible.
4. Open the public blog page, read a published article, and verify article metadata appears correctly.
5. Open the membership-information section and verify the cards read like value-oriented content rather than checkout pricing.
6. Open a user profile and confirm the rating signal is visible.
7. Submit a report from a review and from a profile, then confirm both show a success acknowledgement.
8. Open the exchange page and confirm the 18+ bookmark/tag state matches eligibility and uses a red warning treatment.
9. Log in as an admin, create a blog draft, publish it, and confirm it appears on the public blog after refresh.

## 5. Verify failure and safety paths

- Attempt to continue past the post-login gate without completing required acknowledgements and verify the block is explicit.
- Declare an under-18 age and confirm the age-policy message is shown clearly.
- Attempt to publish a blog post with a duplicate slug or missing summary and verify publish-time validation blocks it.
- Open the public blog detail route for a draft article and verify it is not publicly visible.
- Submit a duplicate report for the same target within the guard window and verify the response prevents spam-like repetition.
- View exchange bookmark metadata as a restricted user and verify warning signals do not leak restricted content details.

## 6. Required test coverage

- **Frontend unit/component**: consent-gate validation, policy tabs, rating display, report actions, 18+ tag rendering, membership card layout states
- **Backend integration**: acknowledgement capture, admin draft/publish flow, duplicate-report guard, safe bookmark metadata resolution
- **Contract**: request/response shapes in `contracts/backend-http-contract.md`
- **End-to-end**: login-to-consent completion, admin publish to public blog visibility, review/profile report submission, age-aware 18+ bookmark state

## 7. Frontend compatibility checks

- New routes and surfaces preserve Bookflow’s Vietnamese-first exchange vocabulary.
- Mobile, tablet, and desktop states exist for login, consent, blog, membership, profile, report, and 18+ bookmark views.
- The membership-information layout clearly inherits the visual rhythm of homepage core values.
- Restricted 18+ states do not expose hidden content through labels, metadata fragments, or layout placeholders.

## 8. Implementation done signal

- A member can log in, complete the mandatory age/policy gate, and continue into the product.
- Public blog content and membership information are readable and maintain Bookflow’s product positioning.
- Profiles expose rating and direct report actions in the right contexts.
- Exchange surfaces show 18+ bookmark signals safely and consistently.
- Admins can create and publish blog posts without leaving the website.
