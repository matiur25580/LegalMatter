# Milestone 9 — Contract Registry & Obligation Tracking

## Outcome
Add matter-scoped contract metadata and operational obligations without creating an uncontrolled document repository or representing that contract terms have been legally interpreted.

## Capabilities
- Tenant- and matter-scoped contract records with organization-unique contract numbers, counterparty, type, owner, currency, optional effective/expiry dates and renewal-notice window.
- Contract lifecycle: draft → in_review → approved → active → expired/terminated. Approval is restricted to organization owners and legal administrators; every transition requires a reason and appends a matter audit event.
- Contract obligations link to an approved/active contract and include a stable obligation key, title, due date and active organization-member owner.
- Obligation lifecycle: open → in_progress → completed/waived. Completion and waiver require a documented note; terminal states cannot be reopened.
- Pagination, matter grant checks, organization role permissions, ethical-wall enforcement and indexes for register/expiry/due-date queries.

## API
- POST/GET /api/v1/matters/:matterId/contracts
- PATCH /api/v1/matters/:matterId/contracts/:contractId/status
- POST /api/v1/matters/:matterId/contracts/:contractId/obligations
- GET /api/v1/matters/:matterId/obligations
- PATCH /api/v1/matters/:matterId/obligations/:obligationId/status

## Security and data integrity
Every query binds organizationId and matterId from the authenticated server context and URL resource. Client-supplied organization IDs are not accepted. Organization roles do not replace matter-level read/manage grants. Active ethical walls deny access even when a matter grant exists. Owners are resolved against active memberships in the current organization. Contract numbers and obligation keys are protected by scoped unique indexes.

## Boundaries
This is a metadata register. It does not upload or parse agreements, perform clause extraction, calculate jurisdiction-specific notice periods, send renewal reminders, interpret legal obligations, execute signatures or provide legal advice. Dates and notice windows must be independently verified by legal staff.
