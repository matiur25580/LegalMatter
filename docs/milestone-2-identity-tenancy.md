# Milestone 2 — Identity, Tenant & Organization Access

## Delivered scope
- Individual registration and login with normalized unique email and bcrypt password hashing.
- Short-lived HS256 access tokens validated for signature, issuer, audience, subject and expiry.
- Opaque refresh tokens stored as SHA-256 digests, delivered in HttpOnly cookies, rotated on use, and revoked on logout/logout-all. Reuse of a rotated token revokes its session family.
- Active user and organization membership resolution is server-side. Organization-scoped endpoints require the `X-Organization-Id` selector and an active membership; inaccessible organizations return a non-disclosing 404.
- Central role-to-permission policy for owner, legal administrator, matter lead, counsel, paralegal, contract reviewer, finance analyst and auditor.
- Organization creation, membership listing, adding an existing active registered user, and membership suspension with last-owner protection.
- React registration/sign-in, refresh bootstrap, organization chooser and workspace creation. Access tokens remain in memory; refresh tokens are not readable by JavaScript.
- Zod validation, auth rate limits, explicit credentialed CORS, origin checks for cookie refresh/logout, security headers and safe error envelopes.

## Security boundaries and limitations
- Adding members requires an already registered active account. Invitation email delivery is not implemented.
- Ownership transfer, SSO, MFA, password reset, matter registry, matter-level grants, ethical walls, privileged document access, document upload, immutable audit history and legal/regulatory certification are not implemented.
- Organization RBAC is not a substitute for matter-level authorization. Do not store or process confidential matter data until matter-level default-deny grants and ethical-wall controls are implemented and reviewed.
- The UI is an identity/workspace shell; selecting an organization is not evidence of matter access.
- No real client/matter data or legal advice is included.

## Validation
`npm run typecheck`, `npm test`, and `npm run build` are required CI gates. MongoDB-backed endpoint tests should be added with the matter domain milestone; this milestone includes auth primitive and permission-policy unit tests.
