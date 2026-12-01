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

## Milestone 3 — Matter registry & confidentiality controls
- Organization-scoped matter records with unique matter numbers, client, practice area, lifecycle status and confidentiality classification.
- Matter-level access is default-deny: organization membership or organization administrator status does not grant matter visibility.
- Explicit per-user read/manage grants with optional expiry, revocation and active-organization-member validation.
- Ethical walls override otherwise valid grants; access decisions are recorded in an append-only audit collection.
- Matter list/detail/update APIs, grant and ethical-wall administration, access audit endpoint, and React matter workspace.
- Creator receives an explicit initial grant; no broad organization-role bypass is introduced.

See [Milestone 3 matter registry and access controls](docs/milestone-3-matter-access.md).

## Critical legal-data boundary

Organization RBAC is **not** matter authorization. Matter-level grants, default-deny matter visibility, ethical walls/conflict restrictions, privileged-document controls, access-decision audit history, retention and immutable audit history are not implemented in this milestone. Do not store or process confidential client/matter records until those controls are implemented and independently reviewed.

Member addition currently supports already-registered active users; invitation delivery, ownership transfer, SSO, MFA, password reset and legal/regulatory certification are out of scope. The UI contains no real client matter data, and the application does not provide legal advice or privilege guarantees.
