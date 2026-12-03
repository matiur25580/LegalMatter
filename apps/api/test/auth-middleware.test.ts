import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  findById: vi.fn(),
}));

vi.mock("../src/auth/tokens.js", () => ({ verifyAccessToken: mocks.verifyAccessToken }));
vi.mock("../src/models/User.js", () => ({ User: { findById: mocks.findById } }));

import { authenticate } from "../src/auth/middleware.js";

function context() {
  return {
    request: { header: vi.fn().mockReturnValue("Bearer access-token") } as any,
    response: { status: vi.fn().mockReturnThis(), json: vi.fn() } as any,
    next: vi.fn(),
  };
}

describe("authentication infrastructure error handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifyAccessToken.mockReturnValue({ sub: "507f1f77bcf86cd799439011", email: "lawyer@example.test" });
  });

  it("keeps invalid tokens as 401 responses", async () => {
    mocks.verifyAccessToken.mockImplementation(() => { throw new Error("invalid signature"); });
    const { request, response, next } = context();

    await authenticate(request, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: { code: "INVALID_SESSION", message: "Your session is invalid or expired." },
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("forwards database failures instead of returning an invalid-session response", async () => {
    const databaseError = new Error("MongoDB unavailable");
    mocks.findById.mockReturnValue({
      select: vi.fn().mockReturnValue({ lean: vi.fn().mockRejectedValue(databaseError) }),
    });
    const { request, response, next } = context();

    await authenticate(request, response, next);

    expect(next).toHaveBeenCalledWith(databaseError);
    expect(response.status).not.toHaveBeenCalled();
    expect(response.json).not.toHaveBeenCalled();
  });
});
