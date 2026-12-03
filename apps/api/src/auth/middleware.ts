import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { verifyAccessToken } from "./tokens.js";
import { User } from "../models/User.js";
import { Membership } from "../models/Membership.js";
import { Organization } from "../models/Organization.js";
import { hasPermission, type Permission } from "./permissions.js";
declare global {
  namespace Express {
    interface Request {
      authUser?: { id: string; email: string };
      organization?: { id: string; name: string; slug: string };
      membership?: { id: string; role: import("../models/Membership.js").OrganizationRole; userId: string; organizationId: string };
    }
  }
}
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) { res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication is required." } }); return; }
  let claims: ReturnType<typeof verifyAccessToken>;
  try {
    claims = verifyAccessToken(header.slice(7));
  } catch {
    res.status(401).json({ error: { code: "INVALID_SESSION", message: "Your session is invalid or expired." } });
    return;
  }
  try {
    const user = await User.findById(claims.sub).select("_id email status").lean();
    if (!user || user.status !== "active" || user.email !== claims.email) {
      res.status(401).json({ error: { code: "INVALID_SESSION", message: "Your session is invalid or expired." } });
      return;
    }
    req.authUser = { id: String(user._id), email: user.email };
    next();
  } catch (error) {
    next(error);
  }
}
export async function resolveOrganization(req: Request, res: Response, next: NextFunction) {
  const organizationId = req.header("x-organization-id");
  if (!organizationId || !mongoose.isValidObjectId(organizationId) || !req.authUser) {
    res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return;
  }
  try {
    const [membership, organization] = await Promise.all([
      Membership.findOne({ userId: req.authUser.id, organizationId, status: "active" }).lean(),
      Organization.findOne({ _id: organizationId, status: "active" }).lean()
    ]);
    if (!membership || !organization) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    req.membership = { id: String(membership._id), role: membership.role, userId: String(membership.userId), organizationId: String(membership.organizationId) };
    req.organization = { id: String(organization._id), name: organization.name, slug: organization.slug };
    next();
  } catch (error) { next(error); }
}
export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.membership || !hasPermission(req.membership.role, permission)) {
      res.status(403).json({ error: { code: "FORBIDDEN", message: "You do not have permission to perform this action." } }); return;
    }
    next();
  };
}
