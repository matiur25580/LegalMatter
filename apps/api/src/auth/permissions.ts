import type { OrganizationRole } from "../models/Membership.js";
export const permissions = [
  "organization:read", "organization:manage", "members:read", "members:manage",
  "workspace:read", "workspace:manage", "billing:read", "audit:read", "matters:list", "matters:create", "matters:assign", "matters:walls:manage", "matters:documents:manage", "matters:conflicts:manage", "matters:docket:read", "matters:docket:manage", "matters:holds:manage", "matters:discovery:manage",
  "matters:contracts:read", "matters:contracts:manage", "matters:contracts:approve", "matters:spend:read", "matters:spend:manage"
] as const;
export type Permission = typeof permissions[number];
const rolePermissions: Record<OrganizationRole, readonly Permission[]> = {
  owner: permissions,
  legal_administrator: ["organization:read","organization:manage","members:read","members:manage","workspace:read","workspace:manage","audit:read","matters:list","matters:create","matters:assign","matters:walls:manage","matters:documents:manage","matters:conflicts:manage","matters:docket:read","matters:docket:manage","matters:holds:manage","matters:discovery:manage","matters:contracts:read","matters:contracts:manage","matters:contracts:approve","matters:spend:read","matters:spend:manage"],
  matter_lead: ["organization:read","members:read","workspace:read","workspace:manage","audit:read","matters:list","matters:create","matters:assign","matters:documents:manage","matters:conflicts:manage","matters:docket:read","matters:docket:manage","matters:discovery:manage","matters:contracts:read","matters:contracts:manage","matters:spend:read"],
  counsel: ["organization:read","workspace:read","matters:list","matters:docket:read","matters:contracts:read","matters:spend:read"],
  paralegal: ["organization:read","workspace:read","matters:list","matters:contracts:read"],
  contract_reviewer: ["organization:read","workspace:read","matters:list","matters:contracts:read"],
  finance_analyst: ["organization:read","workspace:read","billing:read","matters:list","matters:spend:read","matters:spend:manage"],
  auditor: ["organization:read","members:read","workspace:read","billing:read","audit:read","matters:list","matters:contracts:read","matters:spend:read"]
};
export function hasPermission(role: OrganizationRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}
