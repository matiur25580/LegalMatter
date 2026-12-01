import type { OrganizationRole } from "../models/Membership.js";
export const permissions = [
  "organization:read", "organization:manage", "members:read", "members:manage",
  "workspace:read", "workspace:manage", "billing:read", "audit:read"
] as const;
export type Permission = typeof permissions[number];
const rolePermissions: Record<OrganizationRole, readonly Permission[]> = {
  owner: permissions,
  legal_administrator: ["organization:read", "organization:manage", "members:read", "members:manage", "workspace:read", "workspace:manage", "audit:read"],
  matter_lead: ["organization:read", "members:read", "workspace:read", "workspace:manage", "audit:read"],
  counsel: ["organization:read", "workspace:read"],
  paralegal: ["organization:read", "workspace:read"],
  contract_reviewer: ["organization:read", "workspace:read"],
  finance_analyst: ["organization:read", "workspace:read", "billing:read"],
  auditor: ["organization:read", "members:read", "workspace:read", "billing:read", "audit:read"]
};
export function hasPermission(role: OrganizationRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}
