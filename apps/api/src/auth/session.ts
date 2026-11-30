import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { RefreshSession } from "../models/RefreshSession.js";
import { User } from "../models/User.js";
import { createRefreshToken, hashToken } from "./tokens.js";
export async function issueRefreshSession(userId: string, familyId: string = randomUUID()) {
  const token = createRefreshToken();
  const tokenHash = hashToken(token);
  await RefreshSession.create({ userId, tokenHash, familyId, expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86400000) });
  return { token, familyId };
}
export async function rotateRefreshSession(token: string) {
  const tokenHash = hashToken(token);
  const current = await RefreshSession.findOne({ tokenHash }).select("+tokenHash");
  if (!current) return null;
  if (current.revokedAt) {
    await RefreshSession.updateMany({ familyId: current.familyId, revokedAt: { $exists: false } }, { $set: { revokedAt: new Date() } });
    return null;
  }
  if (current.expiresAt.getTime() <= Date.now()) {
    await RefreshSession.updateOne({ _id: current._id, revokedAt: { $exists: false } }, { $set: { revokedAt: new Date() } });
    return null;
  }
  const user = await User.findById(current.userId).select("_id email status");
  if (!user || user.status !== "active") return null;
  const replacement = await issueRefreshSession(String(user._id), current.familyId);
  const updated = await RefreshSession.findOneAndUpdate(
    { _id: current._id, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date(), replacedByHash: hashToken(replacement.token) } },
    { new: true }
  );
  if (!updated) {
    await RefreshSession.updateMany({ familyId: current.familyId, revokedAt: { $exists: false } }, { $set: { revokedAt: new Date() } });
    await RefreshSession.updateOne({ tokenHash: hashToken(replacement.token) }, { $set: { revokedAt: new Date() } });
    return null;
  }
  return { user: { id: String(user._id), email: user.email }, token: replacement.token };
}
export async function revokeRefreshToken(token: string) {
  await RefreshSession.updateOne({ tokenHash: hashToken(token), revokedAt: { $exists: false } }, { $set: { revokedAt: new Date() } });
}
