# M13 — Matter Deadline Change Control & Filing Readiness Review

## Outcome
Provide an auditable workflow for proposed deadline changes and internal filing-readiness checks without representing legal advice or court filing.

## Acceptance criteria
- Create tenant-scoped deadline change requests linked to a matter, source deadline, jurisdiction, and documented triggering event.
- Capture proposed date, reason, source reference, responsible attorney, and evidence-reference metadata.
- Preserve the original deadline and calculate the active deadline only from an approved change decision.
- Require authorized legal reviewer approval/rejection with mandatory rationale and reviewer separation where configured.
- Provide a versioned filing-readiness checklist with required items, owner, status, and review notes.
- Block internal ready-for-filing status while mandatory checklist items remain incomplete; use conditional transitions and append-only events.
- Add bounded APIs, deadline-change queue, checklist UI, and tests for date boundaries, concurrency, RBAC, and tenant isolation.

## Boundaries
No legal advice, jurisdictional deadline calculation engine, court e-filing, docket scraping, or guarantee that a filing is timely or sufficient.