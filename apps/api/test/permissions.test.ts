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
});
