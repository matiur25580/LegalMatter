import { describe, expect, it } from "vitest";
import { decideMatterAccess } from "../src/services/matter-access.js";
describe("matter-level access policy", () => {
  const activeGrant = { status: "active", permissions: ["matter:read", "matter:manage"] };
  it("denies access by default when no matter grant exists", () => {
    expect(decideMatterAccess({ grant: null, wall: null, permission: "matter:read" })).toMatchObject({ allowed: false, reason: "no_active_grant" });
  });
  it("lets an active grant allow only its explicit permission", () => {
    expect(decideMatterAccess({ grant: activeGrant, wall: null, permission: "matter:read" }).allowed).toBe(true);
    expect(decideMatterAccess({ grant: { status: "active", permissions: ["matter:read"] }, wall: null, permission: "matter:manage" }).reason).toBe("permission_not_granted");
  });
  it("makes an ethical wall override an otherwise valid grant", () => {
    expect(decideMatterAccess({ grant: activeGrant, wall: { status: "active" }, permission: "matter:read" })).toMatchObject({ allowed: false, reason: "ethical_wall" });
  });
  it("rejects revoked and expired grants", () => {
    expect(decideMatterAccess({ grant: { ...activeGrant, status: "revoked" }, wall: null, permission: "matter:read" }).allowed).toBe(false);
    expect(decideMatterAccess({ grant: { ...activeGrant, expiresAt: new Date("2020-01-01") }, wall: null, permission: "matter:read" }).reason).toBe("grant_expired");
  });
});
