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

## Milestone 5 — Conflict intake & independent clearance

- Tenant-scoped prospective client and adverse-party intake linked to a matter.
- Exact normalized client-name candidate matching against the organization's existing matter register.
- Immutable conflict check snapshots and append-only independent reviewer outcomes.
- Initiator/reviewer separation of duties and matter audit events.

See [Milestone 5 documentation](docs/milestone-5-conflict-intake-clearance.md). This is an internal register candidate search only; it is not an external database search or an automated legal conflict determination.

## Milestone 6 — Matter docket, tasks & deadlines

- Matter-scoped tasks and deadlines with due date/time, priority and optional active member assignment.
- Paginated docket, validated lifecycle transitions and server-maintained completion timestamps.
- Role and matter-grant authorization with ethical-wall enforcement and append-only audit events.

See [Milestone 6 documentation](docs/milestone-6-matter-docket-deadlines.md). No court-calendar integration, jurisdiction-specific deadline calculation, notifications or filing confirmation is included.

## Additional security boundary

Conflict matching is limited to exact normalized client-name matches in the existing organization's matter register (up to 5,000 records); a missing match is not proof of no conflict. Docket dates and procedural obligations must be independently verified by qualified legal staff. Do not treat LegalMatter as a source of legal advice or a guarantee of privilege.

## Milestone 7 — Legal hold & preservation register

- Matter-scoped legal holds with unique references, rationale, preservation instructions, notice metadata and response due dates.
- Custodians must be active organization members with an existing matter read grant and no active ethical wall.
- Custodians record acknowledgement or exception with response notes and timestamps.
- Owner/legal administrator can issue and release holds with documented reasons.
- Append-only legal operations and matter audit events.

See [Milestone 7 documentation](docs/milestone-7-legal-holds-preservation.md). Notices and instructions are metadata only; no external deletion, backup or retention system is automatically suspended.

## Milestone 8 — Discovery review & production register

- Evidence items reference an existing immutable matter document metadata version and capture source, custodian and collection reference.
- Review states and privilege/redaction decisions are recorded with reviewer identity, timestamp and notes.
- Production batches require all items to be approved and marked non-privileged or redacted; release revalidates eligibility and binds items to the batch.
- Privileged/work-product visibility is checked through matter document grants.
- Append-only legal operations audit events cover evidence and production decisions.

See [Milestone 8 documentation](docs/milestone-8-discovery-production-register.md). No document bytes are uploaded, redacted, copied or exported.


## Milestone 9 — Contract registry & obligation tracking

- Matter-scoped contract metadata with organization-unique contract numbers, counterparty/type/owner/currency and optional effective/expiry/renewal-notice dates.
- Validated lifecycle: draft → in_review → approved → active → expired/terminated; only owners/legal administrators can approve.
- Contract obligations linked to approved/active contracts, active organization-member owners, due dates and documented completion/waiver decisions.
- Matter-grant checks, ethical-wall enforcement, role permissions, scoped indexes and append-only matter audit events.

See [Milestone 9 documentation](docs/milestone-9-contract-registry-obligations.md). This is a metadata register only; it does not parse agreement files, interpret clauses, calculate legal notice periods, send reminders or execute signatures.

## Milestone 10 — External counsel & legal spend register

- Matter-scoped external counsel engagements and fiscal-year/currency budgets.
- Invoice ledger with immutable financial details and a submitted → approved/rejected → paid decision lifecycle.
- Finance analyst spend-management permissions and auditor read-only access, still bounded by matter grants and ethical walls.
- Integer minor-unit amounts and spend summaries grouped by currency and invoice status; no cross-currency summation.

See [Milestone 10 documentation](docs/milestone-10-external-counsel-legal-spend.md). The ledger does not upload/verify invoices, integrate with accounting systems, convert currencies or initiate payments. "Paid" is an operator-entered status, not bank confirmation.


## Milestone 11 — Contract renewal & expiry governance

- Matter-scoped renewal review snapshots for active contracts with expiry dates and calculated notice deadlines.
- Reasoned independent approval of renewal proposals or non-renewal decisions; review creators cannot decide their own submissions.
- Conditional decision updates, unique expiry-cycle constraints and matter audit events.
- Renewal proposal terms are recorded without silently amending the executed contract.

See [Milestone 11 documentation](docs/milestone-11-contract-renewal-governance.md). The workflow does not amend or sign contracts, send counterparty notices, schedule reminders or provide legal advice.

---

## Milestone 12 — Contract renewal notice oversight

**Implemented on `main`** and documented in [`docs/milestone-12-portfolio-oversight.md`](docs/milestone-12-portfolio-oversight.md).

- **Portfolio endpoint:** `GET /api/v1/matters/:matterId/renewal-oversight`
- **Oversight:** Summarizes pending, renewal-approved and non-renewal-approved reviews, overdue notice deadlines, deadlines within 30 days and the oldest pending contract. Access remains subject to contract-read permission, matter access and ethical-wall checks.
- **Workspace:** The contract and counsel workspace presents renewal-decision backlog and upcoming or overdue notice dates.
- **Governance boundary:** An approved renewal remains an internal decision record. The dashboard does not amend executed contracts, send counterparty notices, schedule reminders or provide legal advice.

The overview is derived from persisted tenant- or matter-scoped workflow records; it is an operational visibility feature, not an autonomous decision engine.

## Milestone 13 — Matter deadline change control & filing readiness

- Independent, rationale-backed deadline change requests with immutable source snapshots and approved-only active-date changes.
- Versioned filing-readiness checklists with mandatory-item gating, assigned owners, review notes and append-only audit events.
- Matter grant, role permission and ethical-wall enforcement across the new workflows.

See [Milestone 13 implementation](docs/milestone-13-deadline-change-filing-readiness-implementation.md). This is an internal governance register only; no jurisdictional deadline engine, legal advice, court filing or filing-sufficiency guarantee is provided.

## Product brief and intended users
LegalMatter is intended for law firms and in-house legal departments, matter managers, legal operations, counsel, conflicts reviewers, finance analysts and auditors. Its defining design principle is that organization membership is not equivalent to access to confidential matter content.

## Enterprise capability map
- Matter registry with default-deny matter-level grants.
- Ethical walls that override grants, plus privileged/work-product metadata controls.
- Conflict intake and independent clearance records.
- Matter docket, task and deadline tracking with explicit legal-staff verification.
- Legal hold, discovery review, production register and contract obligation workflows.
- External counsel and currency-aware spend ledger with role separation.
- Deadline change governance and filing-readiness checklist review.

## Architecture and quality
React/TypeScript/Vite, Express/TypeScript and MongoDB/Mongoose. Authorization must be checked at matter, document and audit-history boundaries, with ethical-wall checks taking precedence. Run `npm run typecheck`, `npm test` and `npm run build`; review CI independently.

## Confidentiality and safety boundary
Do not store real client-confidential material until secure document storage/delivery, malware scanning, DLP, retention, export, incident response and independent security review are complete. Opaque evidence references are not file storage. Dates and procedural obligations must be verified by qualified legal staff; this platform does not provide legal advice or guarantee privilege.

## Illustrative dashboard gallery
The 12 vertically arranged panels are **illustrative UI mockups** with fictional matters and financial figures. They do not show real client records or prove secure document delivery.

![LegalMatter twelve illustrative dashboard screens](docs/assets/dashboard-gallery.svg)

1. **Legal operations overview** — Matter workload, deadlines and review activity.
2. **Matter portfolio register** — Practice areas, matter states and key dates.
3. **Confidential access workspace** — Default-deny matter access and explicit grants.
4. **Ethical wall administration** — Wall status, scope, decision rationale and denials.
5. **Privileged document metadata** — Versioned document metadata and confidentiality labels.
6. **Conflict intake and clearance** — Prospective client intake and independent reviewer outcome.
7. **Docket and deadline board** — Tasks, due dates, assignments and matter history.
8. **Legal hold register** — Custodians, acknowledgement and preservation responses.
9. **Discovery review workspace** — Evidence review, privilege decisions and production readiness.
10. **Contract obligation tracker** — Contract lifecycle, obligations and accountable owners.
11. **External counsel and spend** — Counsel engagements, budgets and currency-aware spend.
12. **Audit and access governance** — Ethical wall enforcement, matter grants and audit trail.

### M12 renewal notice dashboard

![LegalMatter M12 renewal notice oversight dashboard](docs/assets/dashboard-gallery-m12.svg)

## Roadmap and production readiness
Existing milestone descriptions remain authoritative. Candidate future work includes secure object-storage integration, malware scanning, DLP, configurable retention, notification delivery, court-calendar integrations, observability, backup/restore drills and independent confidentiality/security review. These are not claimed as delivered. Use synthetic data only until institutional and legal controls are validated.
