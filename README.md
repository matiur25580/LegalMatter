# LegalMatter

**Enterprise Legal Matter, Contract & Obligation Operations Platform**

LegalMatter supports in-house legal departments, law firms, and compliance teams organizing matters, contracts, deadlines, approvals, obligations, external counsel, and legal spend.

## Product modules
- Tenant workspaces, legal teams, matter participants, and granular permissions
- Matter intake, classification, ownership, status, and conflict-check metadata
- Contract registry, version metadata, clauses, renewal dates, and obligations
- Document references, review assignments, approval workflows, and deadlines
- External counsel/vendor directory, budgets, invoices, and spend tracking
- Calendar, risk/exception queues, reporting, and immutable audit history

## Engineering direction
- React + TypeScript + Vite; Express + TypeScript; MongoDB/Mongoose
- Strict matter-level authorization in addition to tenant-level RBAC
- Metadata-first document handling with controlled storage integration boundaries
- Versioned approvals, auditable edits, validated transitions, and indexed search

## Milestone plan
1. Monorepo foundation, CI, configuration, API conventions
2. Identity, organizations, memberships, and RBAC
3. Matter intake, matter registry, teams, and access controls
4. Contract registry, document metadata, deadlines, and obligations
5. Review/approval workflows, external counsel, budgets, and spend
6. Reporting, retention controls, audit, and security hardening

## Boundaries
No legal advice, automated legal conclusions, privilege guarantees, or uncontrolled document hosting is provided. Access controls, retention, and jurisdiction-specific requirements need legal/security review.