# M13 implementation — Matter deadline change control & filing readiness

## Delivered scope
- Matter-scoped deadline change requests linked to an existing open docket deadline.
- Immutable request snapshots capture the source deadline date/title, jurisdiction, triggering event, source reference, responsible attorney and opaque evidence references.
- Only one pending request may exist for a source deadline. Subsequent requests use the most recently approved internal active date as their baseline.
- Independent approval/rejection requires a rationale and requester/reviewer separation. Conditional revision checks prevent duplicate or stale decisions.
- The source docket record is not silently overwritten. The active internal deadline is derived from the latest approved change; pending/rejected requests leave the prior active date in force.
- Versioned filing-readiness checklist records include jurisdiction, filing reference, template version, mandatory/optional items, owner, status and review notes.
- Checklist updates use optimistic revision checks and append matter audit events. The API computes ready_for_filing only when every mandatory item is complete.
- All routes enforce authenticated organization membership, role permission, matter grant and ethical-wall checks. Assignees must be active organization members with matter read access.
- React workspace supports request submission, independent review and checklist creation/update.

## API
- GET /api/v1/matters/:matterId/deadline-change-requests
- POST /api/v1/matters/:matterId/deadline-change-requests
- PATCH /api/v1/matters/:matterId/deadline-change-requests/:requestId/decision
- GET /api/v1/matters/:matterId/filing-readiness
- POST /api/v1/matters/:matterId/filing-readiness
- PATCH /api/v1/matters/:matterId/filing-readiness/:checklistId/items/:itemId

## Data and audit
- DeadlineChangeRequest stores immutable source context and a revision-guarded decision.
- FilingReadinessChecklist stores versioned checklist snapshots and revision-guarded item state.
- MatterAuditEvent records proposed/decided deadline changes and checklist creation/item updates; the audit model remains append-only.

## Validation
- Pure readiness-gate tests verify that incomplete mandatory items block the ready state and that optional incomplete items do not.
- Run npm run typecheck, npm test and npm run build; inspect the exact-head GitHub Actions run before treating validation as complete.

## Explicit boundaries
This is an internal matter-management workflow, not legal advice, legal deadline computation, or court filing. No jurisdictional rule engine, court-calendar integration, docket scraping, notification delivery or e-filing is included. Legal staff must independently verify dates, source authority and filing requirements. Evidence fields are opaque references only; no files are uploaded or delivered. The internal ready_for_filing state does not certify legal sufficiency, timeliness, acceptance or privilege.
