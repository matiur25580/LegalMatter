import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function createAccessToken(user: { id: string; email: string }): string {
  return jwt.sign({ email: user.email }, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256", subject: user.id, issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE, expiresIn: env.ACCESS_TOKEN_TTL_SECONDS
  });
}
export function verifyAccessToken(token: string): { sub: string; email: string } {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"], issuer: env.JWT_ISSUER, audience: env.JWT_AUDIENCE
  });
  if (typeof decoded === "string" || !decoded.sub || typeof decoded.email !== "string") throw new Error("Invalid token claims");
  return { sub: decoded.sub, email: decoded.email };
}
export function createRefreshToken(): string { return crypto.randomBytes(48).toString("base64url"); }
export function hashToken(token: string): string { return crypto.createHash("sha256").update(token).digest("hex"); }
