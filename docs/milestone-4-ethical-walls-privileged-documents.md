# Milestone 4 — Ethical Walls & Privileged Document Metadata

## Outcome
Add ethical-wall restrictions that override existing matter grants, plus a versioned matter document metadata register with separate privileged/work-product visibility. This milestone does not implement file upload, download or object-storage delivery.

## Ethical walls
- A wall is scoped to one organization, matter and active organization member.
- Active walls override all matter-specific grants: matter list, detail, updates, access administration, audit history and document endpoints are denied.
- Wall impose/release requires owner or legal-administrator organization permission plus matter-manager access.
- Only active organization members can be restricted. Self-imposed walls are rejected.
- The final active matter manager cannot be walled, revoked or stripped of the last manager permission.
- Releasing a wall restores the underlying grant if it remains active; it does not create a grant.
- Wall creation, release and denied access attempts are recorded in append-only matter audit events.

## Document metadata and classification
- Records include a logical document key, immutable version, filename, MIME type, byte size, classification, opaque storage reference, SHA-256 checksum, uploader and timestamp.
- Classifications: internal, confidential, privileged and work product.
- Organization-scoped unique storage references and matter/document-key/version indexes prevent duplicate object references and version collisions.
- New versions must increment the latest version; existing versions cannot be updated or deleted through model query hooks.
- Privileged and work-product documents are excluded unless the caller has the separate `matter:documents:privileged:read` grant.
- Document read, document metadata management and privileged visibility are separate matter-level permissions.
- Creating privileged/work-product metadata requires both document-manage and privileged-document-read permissions.

## Secure storage boundary
- The API stores only an opaque object key; it rejects URLs, path traversal and unsafe reference characters.
- No file bytes are uploaded, no signed URLs are issued, and no download route is provided.
- A future storage integration must independently enforce tenant/matter authorization, encryption, malware scanning, DLP, immutable version storage and retention before serving files.
- Metadata checksum and size are declared by the trusted storage integration caller; this milestone does not verify the referenced object exists or that the checksum matches file bytes.

## API
All endpoints require bearer authentication, active organization membership, `X-Organization-Id`, and matter-specific authorization.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/v1/matters/:matterId/ethical-walls` | Impose an ethical wall |
| GET | `.../matters/:matterId/ethical-walls` | List active walls for authorized administrators |
| PATCH | `.../matters/:matterId/ethical-walls/:userId/release` | Release a wall |
| GET | `.../matters/:matterId/documents` | List document metadata visible to the caller |
| POST | `.../matters/:matterId/documents` | Add the next immutable metadata version |

## Verification
Role tests cover wall/document administration boundaries. Model tests cover unique ethical-wall constraints, document metadata validation and immutable-version indexes. CI runs TypeScript checks, tests and production builds.

## Remaining controls
No actual file storage, upload/download, signed URL, malware scanning, DLP, key management, legal hold, retention automation, e-discovery export, privileged review workflow, conflict-check intake or independent legal/security certification is implemented. Legal privilege is not guaranteed by classification metadata alone.
