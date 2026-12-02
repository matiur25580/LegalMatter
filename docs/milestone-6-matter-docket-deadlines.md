# Milestone 6 — Matter Docket, Tasks & Deadlines

## Outcome
Adds a tenant- and matter-scoped work register for legal tasks and deadlines.

## Capabilities
- Task and deadline items with title, description, due date/time, priority and optional active organization-member assignee.
- Paginated, due-date ordered matter docket.
- Status lifecycle: open → in progress → completed/cancelled; in-progress items may return to open. Completed and cancelled items are terminal.
- Completion timestamps are maintained by the server.
- Only matter managers with organization docket-management permission can create or update items. Readers need organization docket-read permission plus matter read grant.
- Every creation and update appends an immutable matter audit event.
- Ethical walls override docket reads and writes.

## API
- GET /api/v1/matters/:matterId/work-items?page=1&limit=20
- POST /api/v1/matters/:matterId/work-items
- PATCH /api/v1/matters/:matterId/work-items/:workItemId

## Limitations
No court-calendar integration, jurisdiction-specific deadline computation, filing/service confirmation, deadline reminders/notifications, billing/time capture, task dependencies, document automation or legal advice is provided. Users must independently verify all dates and procedural rules.
