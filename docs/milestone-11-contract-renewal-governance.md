# Milestone 11 — Contract renewal & expiry governance

## Outcome
Create an auditable, matter-scoped review of renewal and non-renewal decisions before a contract's recorded notice deadline.

## Capabilities
- Open one renewal review for an active contract with a recorded expiry date.
- Snapshot contract number, title, counterparty, prior effective/expiry dates and renewal notice days.
- Calculate the notice deadline deterministically as expiry date minus the recorded notice days.
- Record either a reasoned renewal approval with proposed effective/expiry dates or a reasoned non-renewal approval.
- Require an independent approver; the review creator cannot decide the same review.
- Use conditional pending-state updates to prevent competing final decisions.
- Preserve the prior contract snapshot and append a matter audit event for review creation and decision.
- Unique organization/matter/contract/expiry index prevents duplicate reviews for the same expiry cycle.

## API
- `POST /api/v1/matters/:matterId/contracts/:contractId/renewal-reviews` — open a review from an active expiring contract.
- `GET /api/v1/matters/:matterId/renewal-reviews?status=&page=&limit=` — bounded renewal review register.
- `PATCH /api/v1/matters/:matterId/renewal-reviews/:reviewId/decision` — approve renewal proposal or non-renewal.

## Authorization and integrity
All operations require authenticated organization membership and matter access; active ethical walls override matter grants. Opening a review requires contract management permission. Final decisions require the owner/legal-administrator contract approval permission and matter management access. The creator cannot approve their own review. Source contract details are immutable snapshots; final decisions require an actor, timestamp and rationale.

## Boundaries
An approved renewal is a recorded internal proposal only. It does not amend the executed contract, extend its expiry, create a new signed instrument, provide legal advice, send notice to a counterparty, schedule reminders, or prove that notice was delivered. Qualified legal staff must verify contract language, notice periods, governing law and execution requirements.
