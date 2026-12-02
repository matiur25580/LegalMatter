# LegalMatter

**Enterprise Legal Operations & Matter Management Platform**

LegalMatter is a staged MERN TypeScript platform for legal teams and law firms to coordinate legal work. The repository deliberately separates organization membership from matter-level confidentiality controls.

## Milestone 1 — Enterprise foundation
- React + TypeScript + Vite workspace shell
- Express + TypeScript API, MongoDB/Mongoose configuration and Zod environment validation
- Helmet, explicit CORS, bounded JSON parsing, versioned health endpoint and consistent errors
- Vitest/Supertest baseline, Dockerfiles, Compose and GitHub Actions CI

## Milestone 2 — Identity & tenant access
- Individual registration/login with normalized unique email and bcrypt password hashing
- Short-lived HS256 access JWTs with issuer, audience, subject, signature and expiry validation
- Opaque refresh tokens stored as SHA-256 digests, HttpOnly cookie delivery, rotation, logout, logout-all and reuse-family revocation
- User, organization, membership and refresh-session schemas with database indexes
- Server-derived active membership and centralized organization role/permission checks
- Organization creation, member listing/addition/suspension and final-owner safeguards
- React sign-in/registration, session bootstrap and organization workspace chooser
- Auth rate limiting, Origin checks for cookie refresh/logout, credentialed allow-listed CORS and safe error envelopes

## Local development

Requirements: Node.js 20.11+ and npm 10.2+.

```bash
cp .env.example .env
npm install
npm run dev
```

The web app runs at http://localhost:5173 and the API at http://localhost:4000. Start MongoDB locally or use `docker compose up --build`.

Set `JWT_ACCESS_SECRET` to a cryptographically random value of at least 32 characters. The development fallback is rejected in production. Never commit real secrets.

## Validation

```bash
npm run typecheck
npm test
npm run build
```

## Critical legal-data boundary

Organization RBAC is **not** matter authorization. Milestone 3 adds matter-specific grants, default-deny matter visibility and append-only matter activity events. Ethical walls now override matter grants, and privileged/work-product document metadata has separate visibility permissions. File storage/delivery, malware scanning, DLP, automated preservation integrations, retention automation, secure production export and independent security review remain outstanding. Do not store production client-confidential records until those controls are implemented and independently reviewed.

Member addition currently supports already-registered active users; invitation delivery, ownership transfer, SSO, MFA, password reset and legal/regulatory certification are out of scope. The UI contains no real client matter data, and the application does not provide legal advice or privilege guarantees.

## Milestone 3 — Matter registry & confidential access

- Organization-unique matter registry with matter number, client display name, practice area, status and key dates.
- Default-deny matter visibility: organization membership alone does not expose a matter.
- Explicit user-to-matter grants with separate read, manage and audit-history permissions.
- Matter managers can assign/revoke access only for active members of the same organization.
- Append-only matter activity events record creation, view, update and access-grant changes.
- React matter workspace displays assigned matters and provides scoped access administration.

See [Milestone 3 documentation](docs/milestone-3-matter-registry-confidential-access.md). Ethical walls, privileged-document controls and denied-access audit logging remain outstanding; do not use production client-confidential data yet.

## Milestone 4 — Ethical walls & privileged document metadata

- Active matter-specific ethical walls override grants and block matter, audit and document access.
- Only owner/legal-administrator users with matter-manager access can impose or release walls; the final matter manager is protected.
- Wall actions and denied wall access are appended to matter audit history.
- Versioned document metadata supports internal, confidential, privileged and work-product classification.
- Separate matter grants control document read, document metadata management and privileged/work-product visibility.
- Opaque storage references are validated; document metadata versions are immutable and checksummed by declared SHA-256.

See [Milestone 4 documentation](docs/milestone-4-ethical-walls-privileged-documents.md). File bytes are not uploaded or downloaded; no secure object-storage connector, malware scanning, DLP or legal privilege guarantee is included.

## Milestone 5 — Legal hold & preservation register

- Matter-scoped legal holds with unique hold references, preservation rationale/instructions, response due dates and custodian lists.
- Custodians record acknowledgement or exception responses with notes and timestamps.
- Authorized legal administrators issue and release holds with append-only audit events.
- Hold notices and preservation instructions are metadata only; no external deletion/snapshot systems are automatically suspended.

See docs/milestone-5-legal-holds-preservation.md.

## Milestone 6 — Discovery review & production register

- Evidence items reference an existing immutable matter document metadata version and record source, custodian and collection reference.
- Review states and privilege/redaction decisions are recorded with reviewer identity, timestamp and notes.
- Draft production batches require every item to be reviewed, approved and marked non-privileged or redacted.
- Release records a controlled production register and binds the evidence items to the batch; it does not transmit files.
- Append-only legal operations audit events cover holds, custodian responses, evidence review and production decisions.

See docs/milestone-6-discovery-production-register.md.
