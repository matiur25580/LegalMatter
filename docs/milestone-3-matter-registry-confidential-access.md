# Milestone 3 — Matter Registry & Default-Deny Confidential Access

## Outcome
Add organization-scoped matter records while keeping organization membership separate from confidential matter authorization. A user sees only matters with an active matter-specific grant containing `matter:read`. Organization owners and administrators do not receive implicit access to every matter.

## Matter record
- Organization-unique matter number, title, client display name, matter type, practice area and active/on-hold/closed status.
- Opened date, optional target date and internal summary.
- Matter number uniqueness is enforced by a compound organization/matter-number index.
- Target date cannot precede the opening date.

## Matter access grants
- Grants bind an existing active organization member to one matter.
- Permissions are explicit: `matter:read`, `matter:manage`, `matter:audit:read`.
- The matter creator receives all three permissions at creation; no other user receives automatic access.
- Matter managers can grant and revoke access for other active members in the same organization.
- Revocation disables access immediately. A revoked grant may be reactivated by a later authorized grant operation.
- A unique matter/user index prevents duplicate grant records.

## Default-deny authorization
- Organization membership is resolved server-side from the authenticated session and `X-Organization-Id`.
- Organization roles only authorize the ability to list assigned matters, create matters or administer grants.
- List results are derived from the caller's active `matter:read` grants; matter detail, updates and audit history require the corresponding matter-specific permission.
- Missing, revoked, foreign-organization and invalid matter grants return a not-found response to avoid revealing confidential matter existence.
- Matter assignment accepts only active members of the selected organization; client-supplied organization identity is never trusted.

## Audit events
- Append-only matter events record creation, detail access, updates, grant and revocation actions.
- Events capture organization, matter, actor user, action, metadata and occurrence time.
- Audit reads require the separate `matter:audit:read` grant.
- Update, replacement and deletion query operations are blocked by model middleware.

## API
All endpoints require bearer authentication, an active organization membership and the `X-Organization-Id` header.

| Method | Route | Authorization |
|---|---|---|
| GET | `/api/v1/matters` | Organization `matters:list`; results filtered by matter grants |
| POST | `/api/v1/matters` | Organization `matters:create`; creator receives initial matter grant |
| GET | `/api/v1/matters/:matterId` | Active `matter:read` grant |
| PATCH | `/api/v1/matters/:matterId` | Active `matter:manage` grant |
| POST | `/api/v1/matters/:matterId/access` | Organization `matters:assign` plus active `matter:manage` grant |
| PATCH | `/api/v1/matters/:matterId/access/:userId/revoke` | Same grant/assignment checks |
| GET | `/api/v1/matters/:matterId/audit` | Active `matter:audit:read` grant |

## Frontend
The selected organization workspace displays only assigned matters. Matter creation, matter-specific grant management, revocation and audit history are available subject to the API's permissions. The member selector is restricted to active organization members.

## Verification
Role permission unit tests and CI typecheck/build validate the implementation. Additional independent security review and integration testing against a production-like MongoDB deployment are required before handling real client-confidential records.

## Remaining controls / limitations
- Ethical walls and conflict-of-interest restrictions are not implemented.
- Privileged-document classification, secure document storage, versioning, retention and download controls are not implemented.
- Denied access attempts and authorization-decision audit logging are not yet persisted.
- No legal advice, privilege guarantee, retention certification or regulatory compliance claim is made.
- Keep production client-confidential data out of the system until the remaining controls and an independent security review are complete.
