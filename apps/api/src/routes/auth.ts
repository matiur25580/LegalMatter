import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { User } from "../models/User.js";
import { Membership } from "../models/Membership.js";
import { Organization } from "../models/Organization.js";
import { RefreshSession } from "../models/RefreshSession.js";
import { env } from "../config/env.js";
import { createAccessToken } from "../auth/tokens.js";
import { issueRefreshSession, rotateRefreshSession, revokeRefreshToken } from "../auth/session.js";
import { authenticate } from "../auth/middleware.js";
export const authRouter = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const registerSchema = z.object({ email: z.string().email().max(254), displayName: z.string().trim().min(2).max(100), password: z.string().min(12).max(128) });
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) });
const cookieName = "legalmatter_refresh";
const cookieOptions = () => ({ httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/v1/auth", maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86400000 });
function setCookie(res: import("express").Response, token: string) { res.cookie(cookieName, token, cookieOptions()); }
function clearCookie(res: import("express").Response) { res.clearCookie(cookieName, { ...cookieOptions(), maxAge: undefined }); }
function trustedOrigin(req: import("express").Request, res: import("express").Response, next: import("express").NextFunction) {
  if (req.get("origin") !== env.WEB_ORIGIN) { res.status(403).json({ error: { code: "UNTRUSTED_ORIGIN", message: "Request origin is not allowed." } }); return; }
  next();
}
authRouter.post("/register", limiter, async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const email = input.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({ email, displayName: input.displayName, passwordHash });
    const accessToken = createAccessToken({ id: String(user._id), email });
    const session = await issueRefreshSession(String(user._id));
    setCookie(res, session.token);
    res.status(201).json({ accessToken, user: { id: String(user._id), email, displayName: user.displayName }, memberships: [] });
  } catch (error) { next(error); }
});
authRouter.post("/login", limiter, async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const user = await User.findOne({ email: input.email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || user.status !== "active" || !(await bcrypt.compare(input.password, user.passwordHash))) {
      res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } }); return;
    }
    const session = await issueRefreshSession(String(user._id));
    setCookie(res, session.token);
    const memberships = await Membership.find({ userId: user._id, status: "active" }).populate("organizationId", "name slug status").lean();
    res.json({ accessToken: createAccessToken({ id: String(user._id), email: user.email }), user: { id: String(user._id), email: user.email, displayName: user.displayName }, memberships: memberships.filter(m => m.organizationId && typeof m.organizationId === "object" && "status" in m.organizationId && m.organizationId.status === "active").map(m => ({ id: String(m.organizationId && typeof m.organizationId === "object" ? m.organizationId._id : ""), role: m.role, name: (m.organizationId as any).name, slug: (m.organizationId as any).slug })) });
  } catch (error) { next(error); }
});
authRouter.post("/refresh", limiter, trustedOrigin, async (req, res) => {
  const token = req.cookies?.[cookieName];
  if (!token) { res.status(401).json({ error: { code: "INVALID_SESSION", message: "Your session is invalid or expired." } }); return; }
  const rotated = await rotateRefreshSession(token);
  if (!rotated) { clearCookie(res); res.status(401).json({ error: { code: "INVALID_SESSION", message: "Your session is invalid or expired." } }); return; }
  setCookie(res, rotated.token);
  const user = await User.findById(rotated.user.id).select("displayName");
  res.json({ accessToken: createAccessToken(rotated.user), user: { ...rotated.user, displayName: user?.displayName ?? "" } });
});
authRouter.post("/logout", trustedOrigin, async (req, res) => {
  const token = req.cookies?.[cookieName];
  if (token) await revokeRefreshToken(token);
  clearCookie(res); res.status(204).end();
});
authRouter.post("/logout-all", authenticate, async (req, res) => {
  await RefreshSession.updateMany({ userId: req.authUser!.id, revokedAt: { $exists: false } }, { $set: { revokedAt: new Date() } });
  clearCookie(res); res.status(204).end();
});
authRouter.get("/me", authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.authUser!.id).select("_id email displayName");
    if (!user) { res.status(401).end(); return; }
    const memberships = await Membership.find({ userId: user._id, status: "active" }).populate("organizationId", "name slug status").lean();
    res.json({ user: { id: String(user._id), email: user.email, displayName: user.displayName }, memberships: memberships.flatMap(m => {
      const org = m.organizationId as any;
      return org && org.status === "active" ? [{ id: String(org._id), name: org.name, slug: org.slug, role: m.role }] : [];
    }) });
  } catch (error) { next(error); }
});
