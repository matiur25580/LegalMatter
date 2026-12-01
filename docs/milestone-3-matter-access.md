# Milestone 3 — Matter Registry & Default-Deny Confidentiality Controls

## Delivered
- Organization-scoped matter records with a unique matter number per organization, title, client, practice area, lifecycle status, description and confidentiality classification.
- Matter listing exposes only matters with an active, unexpired `matter:read` grant for the authenticated user.
- Matter detail and update routes require an explicit per-user grant. `matter:manage` is distinct from `matter:read`.
- Matter creation is restricted to organization roles with workspace management permission. The creator receives an explicit read/manage grant; no role receives implicit access to every matter.
- Grant creation validates that the target is an active user with an active membership in the same organization. Grants can expire or be revoked.
- Ethical walls are explicit per-user, per-matter deny rules. An active ethical wall overrides a valid grant.
- Access decisions record actor, organization, matter, action, allow/deny outcome, reason and timestamp in a dedicated append-only audit collection. The API exposes a read-only, bounded audit feed to organization auditors and administrators.
- React workspace supports matter creation, accessible matter listing, explicit grant management, ethical-wall creation and audit inspection.

## API
All routes require a valid bearer access token and an `X-Organization-Id` header matching the organization ID in the URL.

- `GET /api/v1/organizations/:organizationId/matters`
- `POST /api/v1/organizations/:organizationId/matters`
- `GET /api/v1/organizations/:organizationId/matters/:matterId`
- `PATCH /api/v1/organizations/:organizationId/matters/:matterId`
- `GET|POST /api/v1/organizations/:organizationId/matters/:matterId/grants`
- `PATCH /api/v1/organizations/:organizationId/matters/:matterId/grants/:grantId/revoke`
- `POST /api/v1/organizations/:organizationId/matters/:matterId/ethical-walls`
- `PATCH /api/v1/organizations/:organizationId/matters/:matterId/ethical-walls/:wallId/revoke`
- `GET /api/v1/organizations/:organizationId/matter-access-audit`

## Security invariants
1. Organization membership and organization-wide roles never imply matter access.
2. Missing, revoked, expired or insufficient grants deny access.
3. An active ethical wall always denies access, even when a grant exists.
4. Matter and target-member queries are scoped to the active organization; the target must be an active organization member.
5. Matter detail/update requests return a non-disclosing 404 for missing or ungranted matters. A user with a read grant but no manage grant receives 403 for management.
6. The audit model marks event fields immutable and no mutation endpoint is exposed. Audit data excludes matter descriptions and client content.

## Validation
CI runs API and web TypeScript checks, API tests, dependency audit and production builds. Policy unit tests cover default-deny, explicit permissions, expiry, revocation and ethical-wall precedence.

## Not included
No document storage/upload, privileged document viewer, conflict-of-interest workflow, matter team groups, time/billing, tasks/deadlines, retention automation, external counsel portal, legal advice, or legal privilege guarantee. This milestone is a foundation for access control, not a claim of regulatory certification. Do not load real confidential client records until the access model receives independent security and legal review.
