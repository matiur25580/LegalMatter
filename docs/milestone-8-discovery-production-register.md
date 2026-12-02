# Milestone 6 — Discovery Review & Production Register

## Outcome
Track discovery evidence references and review decisions, then create controlled production batches. No file bytes are uploaded, redacted, copied or transmitted by this milestone.

## Capabilities
- Register evidence against an existing matter document metadata key/version; require an active organization custodian and collection reference.
- Track source description, collection timestamp, custodian and unique matter evidence key.
- Review status: pending, reviewed, withheld or approved_for_production.
- Privilege status: not_reviewed, non_privileged, privileged or redacted. Production approval requires non_privileged or redacted; withheld decisions require privileged status.
- Reviewer identity, timestamp and required notes are recorded for each review.
- Create draft production batches from unique evidence item IDs. All items must be approved, non-privileged or redacted, and unassigned to another batch.
- Authorized release revalidates every item and records release identity, time and notes. Evidence items become bound to the released batch and cannot be re-reviewed or placed in another batch.
- Legal operations audit events are append-only. Ethical walls and privileged-document access continue to apply.

## API
- POST /api/v1/matters/:matterId/discovery-items
- GET /api/v1/matters/:matterId/discovery-items
- PATCH /api/v1/matters/:matterId/discovery-items/:itemId/review
- POST /api/v1/matters/:matterId/production-batches
- GET /api/v1/matters/:matterId/production-batches
- PATCH /api/v1/matters/:matterId/production-batches/:batchId/release

Discovery write access requires the organization discovery-management permission plus matter document-management grant. Reading respects document and privileged-document grants.

## Boundaries
No actual e-discovery collection, forensic imaging, hash verification against bytes, redaction, Bates stamping, file packaging, secure export, disclosure transmission, court filing, evidence authenticity guarantee, automated privilege detection or legal advice. Collection references and declared metadata are not independently verified. Use synthetic data until independent legal/security review.