import { describe, expect, it } from "vitest";
import { hasPermission } from "../src/auth/permissions.js";
describe("organization role permissions", () => {
  it("limits counsel to workspace read access", () => {
    expect(hasPermission("counsel", "workspace:read")).toBe(true);
    expect(hasPermission("counsel", "members:manage")).toBe(false);
    expect(hasPermission("counsel", "billing:read")).toBe(false);
  });
  it("grants finance visibility without membership administration", () => {
    expect(hasPermission("finance_analyst", "billing:read")).toBe(true);
    expect(hasPermission("finance_analyst", "members:manage")).toBe(false);
  });
  it("keeps auditor read-only", () => {
    expect(hasPermission("auditor", "audit:read")).toBe(true);
    expect(hasPermission("auditor", "workspace:manage")).toBe(false);
  });

  it("separates organization matter operations from matter-level authorization", () => {
    expect(hasPermission("owner", "matters:create")).toBe(true);
    expect(hasPermission("legal_administrator", "matters:assign")).toBe(true);
    expect(hasPermission("matter_lead", "matters:assign")).toBe(true);
    expect(hasPermission("counsel", "matters:list")).toBe(true);
    expect(hasPermission("counsel", "matters:create")).toBe(false);
    expect(hasPermission("paralegal", "matters:assign")).toBe(false);
    expect(hasPermission("finance_analyst", "matters:create")).toBe(false);
    expect(hasPermission("auditor", "matters:assign")).toBe(false);
  });


  it("restricts ethical-wall administration and privileged document access", () => {
    expect(hasPermission("owner", "matters:walls:manage")).toBe(true);
    expect(hasPermission("legal_administrator", "matters:walls:manage")).toBe(true);
    expect(hasPermission("matter_lead", "matters:walls:manage")).toBe(false);
    expect(hasPermission("matter_lead", "matters:documents:manage")).toBe(true);
    expect(hasPermission("counsel", "matters:documents:manage")).toBe(false);
    expect(hasPermission("auditor", "matters:walls:manage")).toBe(false);
  });

  it("separates legal hold administration from discovery review and production", () => {
    expect(hasPermission("owner", "matters:holds:manage")).toBe(true);
    expect(hasPermission("legal_administrator", "matters:holds:manage")).toBe(true);
    expect(hasPermission("matter_lead", "matters:holds:manage")).toBe(false);
    expect(hasPermission("matter_lead", "matters:discovery:manage")).toBe(true);
    expect(hasPermission("counsel", "matters:discovery:manage")).toBe(false);
    expect(hasPermission("auditor", "matters:holds:manage")).toBe(false);
  });

});
