# M12 — Contract renewal portfolio oversight

## Purpose
Give legal operations teams a matter-scoped view of renewal decisions and notice-deadline exposure.

## API
- `GET /api/v1/matters/:matterId/renewal-oversight`
- Requires contract-read permission, matter access and ethical-wall checks.
- Summarizes pending, renewal-approved and non-renewal-approved reviews, overdue notice deadlines, deadlines within 30 days and the oldest pending contract.

## Workspace
The contract and counsel workspace presents renewal-decision backlog and upcoming/overdue notice dates.

## Boundaries
An approved renewal remains an internal decision record. The dashboard does not amend executed contracts, send counterparty notices, schedule reminders or provide legal advice.
