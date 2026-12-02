# Milestone 5 — Legal Hold & Preservation Register

## Outcome
Provide a matter-scoped legal hold register with custodian acknowledgements and a controlled release record. This is a workflow and evidence register; it does not technically preserve data in connected systems.

## Capabilities
- Issue a uniquely numbered hold within an organization and matter, with title, reason, preservation instructions, optional notice reference and response due date.
- Select active organization members who already have an active matter read grant. Duplicate custodians, non-members, members without matter access and ethically walled members are rejected.
- Custodians with matter read access record an acknowledgement or exception with a required response note and timestamp.
- Authorized owner/legal administrator roles can release an active hold with a documented release reason.
- Hold issuance, custodian responses and release are recorded in append-only legal-operations and matter audit events.
- Ethical walls continue to override matter access; a walled member cannot view or acknowledge a hold.

## API
- POST /api/v1/matters/:matterId/legal-holds
- GET /api/v1/matters/:matterId/legal-holds
- PATCH /api/v1/matters/:matterId/legal-holds/:holdId/acknowledgements
- PATCH /api/v1/matters/:matterId/legal-holds/:holdId/release
- GET /api/v1/matters/:matterId/legal-operations-audit

All requests require authentication, active organization membership, X-Organization-Id, organization role permissions and matter-level grants. Hold administration is restricted to owner/legal_administrator; acknowledgements are limited to listed custodians with matter read access.

## Boundaries
No email delivery, custodian notification service, automated deletion suspension, backup/snapshot lock, data-source connector, hold conflict detection, retention policy automation, legal advice or compliance certification. The notice reference is metadata; custodians must complete preservation through independently approved systems.