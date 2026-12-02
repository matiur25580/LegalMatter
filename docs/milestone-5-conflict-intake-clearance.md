# Milestone 5 — Conflict Intake & Independent Clearance

## Outcome
Adds a tenant-scoped intake register for prospective clients and adverse/related parties, a limited internal matter-register candidate search, and append-only independent reviewer decisions.

## Intake and matching
- Conflict checks are linked to a matter and scoped to the active organization.
- Party names are normalized for case, whitespace and diacritic-insensitive exact matching against existing matter client names in the same organization.
- Candidate matches preserve matter number/title/client name and the matched party as a review snapshot.
- Checks are immutable; every review is a separate append-only record.
- The check creator cannot review their own check (separation of duties).
- Outcomes: cleared, potential conflict, confirmed conflict, waiver required.
- Every intake and review appends a matter audit event.

## API
All routes require authentication, active organization membership, and matter-specific authorization. Ethical walls override access.
- POST /api/v1/matters/:matterId/conflict-checks
- GET /api/v1/matters/:matterId/conflict-checks?page=1&limit=20
- POST /api/v1/matters/:matterId/conflict-checks/:checkId/reviews

## Important limitations
This is an internal candidate-matching aid, not an automated legal conflict determination. It searches only exact normalized client-name matches in the organization's existing matter register (up to 5,000 records), not external court, sanctions, corporate, beneficial ownership or commercial databases. It does not perform fuzzy/phonetic/alias matching, identity resolution, adverse-interest analysis, waiver execution or legal advice. A reviewer must document the decision; absence of a match is not proof that no conflict exists.
