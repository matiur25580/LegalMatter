import { describe, expect, it } from "vitest";
import { createAccessToken, verifyAccessToken, hashToken } from "../src/auth/tokens.js";
describe("authentication primitives", () => {
  it("signs and verifies issuer/audience constrained access tokens", () => {
    const token = createAccessToken({ id: "507f1f77bcf86cd799439011", email: "lawyer@example.com" });
    expect(verifyAccessToken(token)).toEqual({ sub: "507f1f77bcf86cd799439011", email: "lawyer@example.com" });
  });
  it("stores only deterministic SHA-256 digests for refresh token lookup", () => {
    expect(hashToken("opaque-refresh-secret")).toHaveLength(64);
    expect(hashToken("opaque-refresh-secret")).toBe(hashToken("opaque-refresh-secret"));
    expect(hashToken("opaque-refresh-secret")).not.toBe("opaque-refresh-secret");
  });
});
