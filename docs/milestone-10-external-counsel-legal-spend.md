# Milestone 10 — External Counsel & Legal Spend Register

## Outcome
Track matter-specific outside-counsel engagements, budgets and invoice decisions with auditable operational totals.

## Capabilities
- Matter-scoped external counsel engagement metadata: firm, contact, email, engagement reference, currency and active/inactive state.
- Matter budgets keyed by fiscal year and currency; updating a budget records the acting user in the current budget record and appends a matter audit event.
- Invoice ledger linked to an active counsel engagement. Invoice reference, date, service period, amount, currency and description are immutable after submission.
- Invoice workflow: submitted → approved/rejected → paid. Each decision requires a note and records actor/time; rejected and paid are terminal.
- Amounts are integer hundredths for supported two-decimal currencies (AUD, BDT, CAD, CHF, CNY, EUR, GBP, HKD, INR, MYR, NZD, PKR, SAR, SGD, THB and USD). The API rejects unsupported currency codes and fractional amounts, and requires the invoice currency to match the selected engagement currency.
- Spend summary groups totals by currency and status. Different currencies are never combined.
- Finance analysts can manage spend with a matter read grant; auditors have read-only spend access. Ethical walls continue to override matter grants.

## API
- POST/GET /api/v1/matters/:matterId/external-counsel
- POST /api/v1/matters/:matterId/spend-budgets
- POST/GET /api/v1/matters/:matterId/spend-entries
- PATCH /api/v1/matters/:matterId/spend-entries/:entryId/decision
- GET /api/v1/matters/:matterId/spend-summary?year=YYYY

## Security and data integrity
All counsel, budget and invoice reads/writes are scoped to the authenticated organization and matter. Invoice and budget uniqueness is enforced with database indexes. Submitted invoice financial fields are immutable; only validated workflow status and decision metadata can change. Finance permissions are separate from contract permissions and matter grants.

## Boundaries
No invoice files are uploaded or verified, no accounting/ERP integration exists, no tax/VAT treatment or FX conversion is performed, and no payment is initiated. A "paid" status is an operator-entered register decision, not bank confirmation. Budget and spend figures are operational data, not audited accounting or financial advice.
