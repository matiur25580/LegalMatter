import { Router, type Request, type Response, type NextFunction } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate, resolveOrganization, requirePermission } from "../auth/middleware.js";
import { Membership } from "../models/Membership.js";
import { User } from "../models/User.js";
import { Matter } from "../models/Matter.js";
import { MatterGrant, MATTER_PERMISSIONS } from "../models/MatterGrant.js";
import { EthicalWall } from "../models/EthicalWall.js";
import { MatterAccessAudit } from "../models/MatterAccessAudit.js";
import { decideMatterAccess, type MatterPermission } from "../services/matter-access.js";

export const matterRouter = Router();
matterRouter.use(authenticate);
type MatterRequest = Request & { matter?: import("../models/Matter.js").MatterDocument };
function organizationScope(req: Request, res: Response, next: NextFunction) {
  resolveOrganization(req, res, () => {
    if (req.params.organizationId !== req.organization?.id) {
      res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } });
      return;
    }
    next();
  });
}
async function audit(input: { organizationId: string; matterId: string; actorUserId: string; action: string; outcome: "allow" | "deny"; reason: string }) {
  await MatterAccessAudit.create(input);
}
function matterAccess(permission: MatterPermission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.organization || !req.authUser || !mongoose.isValidObjectId(req.params.matterId)) {
      res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } });
      return;
    }
    try {
      const matter = await Matter.findOne({ _id: req.params.matterId, organizationId: req.organization.id });
      if (!matter) {
        res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } });
        return;
      }
      const [grant, wall] = await Promise.all([
        MatterGrant.findOne({ matterId: matter._id, organizationId: req.organization.id, userId: req.authUser.id }),
        EthicalWall.findOne({ matterId: matter._id, organizationId: req.organization.id, userId: req.authUser.id, status: "active" })
      ]);
      const decision = decideMatterAccess({ grant, wall, permission });
      await audit({ organizationId: req.organization.id, matterId: String(matter._id), actorUserId: req.authUser.id, action: permission, outcome: decision.allowed ? "allow" : "deny", reason: decision.reason });
      if (!decision.allowed) {
        const status = decision.reason === "permission_not_granted" ? 403 : 404;
        res.status(status).json({ error: { code: status === 403 ? "MATTER_PERMISSION_DENIED" : "RESOURCE_NOT_FOUND", message: status === 403 ? "You do not have the required matter permission." : "The requested resource was not found." } });
        return;
      }
      (req as MatterRequest).matter = matter;
      next();
    } catch (error) { next(error); }
  };
}
const matterInput = z.object({
  matterNumber: z.string().trim().min(2).max(40).regex(/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/),
  title: z.string().trim().min(3).max(160),
  clientName: z.string().trim().min(2).max(160),
  practiceArea: z.string().trim().min(2).max(80),
  description: z.string().trim().max(4000).optional(),
  confidentiality: z.enum(["standard", "restricted", "privileged"]).default("standard")
});
const grantInput = z.object({
  userId: z.string().refine(mongoose.isValidObjectId),
  permissions: z.array(z.enum(MATTER_PERMISSIONS)).min(1).max(2),
  expiresAt: z.string().datetime().nullable().optional()
});
const wallInput = z.object({
  userId: z.string().refine(mongoose.isValidObjectId),
  reason: z.string().trim().min(3).max(240)
});

matterRouter.get("/:organizationId/matters", organizationScope, requirePermission("workspace:read"), async (req, res, next) => {
  try {
    const now = new Date();
    const grants = await MatterGrant.find({ organizationId: req.organization!.id, userId: req.authUser!.id, status: "active", permissions: "matter:read", $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }).select("matterId").lean();
    const ids = grants.map(g => g.matterId);
    if (!ids.length) { res.json({ matters: [] }); return; }
    const walls = await EthicalWall.find({ organizationId: req.organization!.id, userId: req.authUser!.id, matterId: { $in: ids }, status: "active" }).select("matterId").lean();
    const blocked = new Set(walls.map(w => String(w.matterId)));
    const matters = await Matter.find({ _id: { $in: ids.filter(id => !blocked.has(String(id))) }, organizationId: req.organization!.id }).sort({ updatedAt: -1 }).lean();
    res.json({ matters });
  } catch (error) { next(error); }
});

matterRouter.post("/:organizationId/matters", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    const input = matterInput.parse(req.body);
    const matter = await Matter.create({ ...input, matterNumber: input.matterNumber.toUpperCase(), organizationId: req.organization!.id, createdBy: req.authUser!.id });
    await MatterGrant.create({ organizationId: req.organization!.id, matterId: matter._id, userId: req.authUser!.id, permissions: ["matter:read", "matter:manage"], grantedBy: req.authUser!.id });
    await audit({ organizationId: req.organization!.id, matterId: String(matter._id), actorUserId: req.authUser!.id, action: "matter_created", outcome: "allow", reason: "creator_initial_grant" });
    res.status(201).json({ matter });
  } catch (error) { next(error); }
});

matterRouter.get("/:organizationId/matters/:matterId", organizationScope, matterAccess("matter:read"), async (req, res) => {
  res.json({ matter: (req as MatterRequest).matter });
});
matterRouter.patch("/:organizationId/matters/:matterId", organizationScope, matterAccess("matter:manage"), async (req, res, next) => {
  try {
    const input = z.object({
      title: z.string().trim().min(3).max(160).optional(),
      clientName: z.string().trim().min(2).max(160).optional(),
      practiceArea: z.string().trim().min(2).max(80).optional(),
      description: z.string().trim().max(4000).optional(),
      status: z.enum(["active", "on_hold", "closed"]).optional(),
      confidentiality: z.enum(["standard", "restricted", "privileged"]).optional()
    }).refine(value => Object.keys(value).length > 0).parse(req.body);
    const matter = (req as MatterRequest).matter!;
    Object.assign(matter, input);
    if (input.status === "closed") matter.closedAt = new Date();
    if (input.status && input.status !== "closed") matter.closedAt = null;
    await matter.save();
    res.json({ matter });
  } catch (error) { next(error); }
});

matterRouter.get("/:organizationId/matters/:matterId/grants", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.matterId)) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    const matter = await Matter.findOne({ _id: req.params.matterId, organizationId: req.organization!.id }).select("_id");
    if (!matter) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    const grants = await MatterGrant.find({ matterId: matter._id, organizationId: req.organization!.id }).populate("userId", "email displayName").lean();
    res.json({ grants: grants.map(g => ({ id: String(g._id), user: g.userId, permissions: g.permissions, status: g.status, expiresAt: g.expiresAt, revokedAt: g.revokedAt })) });
  } catch (error) { next(error); }
});
matterRouter.post("/:organizationId/matters/:matterId/grants", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    const input = grantInput.parse(req.body);
    const matter = await Matter.findOne({ _id: req.params.matterId, organizationId: req.organization!.id }).select("_id");
    if (!matter) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    const member = await Membership.findOne({ organizationId: req.organization!.id, userId: input.userId, status: "active" });
    const user = await User.findOne({ _id: input.userId, status: "active" }).select("_id");
    if (!member || !user) { res.status(404).json({ error: { code: "MEMBER_NOT_FOUND", message: "An active organization member was not found." } }); return; }
    let grant = await MatterGrant.findOne({ matterId: matter._id, userId: input.userId, organizationId: req.organization!.id });
    if (grant) {
      grant.permissions = [...new Set(input.permissions)];
      grant.status = "active"; grant.grantedBy = new mongoose.Types.ObjectId(req.authUser!.id);
      grant.expiresAt = input.expiresAt ? new Date(input.expiresAt) : null; grant.revokedAt = null;
      await grant.save();
    } else {
      grant = await MatterGrant.create({ organizationId: req.organization!.id, matterId: matter._id, userId: input.userId, permissions: [...new Set(input.permissions)], grantedBy: req.authUser!.id, expiresAt: input.expiresAt ? new Date(input.expiresAt) : null });
    }
    await audit({ organizationId: req.organization!.id, matterId: String(matter._id), actorUserId: req.authUser!.id, action: "matter_grant_created", outcome: "allow", reason: "organization_manager" });
    res.status(201).json({ grant });
  } catch (error) { next(error); }
});
matterRouter.patch("/:organizationId/matters/:matterId/grants/:grantId/revoke", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    const grant = await MatterGrant.findOne({ _id: req.params.grantId, matterId: req.params.matterId, organizationId: req.organization!.id });
    if (!grant) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    grant.status = "revoked"; grant.revokedAt = new Date(); await grant.save();
    await audit({ organizationId: req.organization!.id, matterId: String(grant.matterId), actorUserId: req.authUser!.id, action: "matter_grant_revoked", outcome: "allow", reason: "organization_manager" });
    res.json({ grant: { id: String(grant._id), status: grant.status, revokedAt: grant.revokedAt } });
  } catch (error) { next(error); }
});

matterRouter.post("/:organizationId/matters/:matterId/ethical-walls", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    const input = wallInput.parse(req.body);
    const matter = await Matter.findOne({ _id: req.params.matterId, organizationId: req.organization!.id }).select("_id");
    const member = await Membership.findOne({ organizationId: req.organization!.id, userId: input.userId, status: "active" });
    if (!matter || !member) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    let wall = await EthicalWall.findOne({ matterId: matter._id, userId: input.userId, organizationId: req.organization!.id, status: "active" });
    if (wall) { wall.reason = input.reason; await wall.save(); }
    else wall = await EthicalWall.create({ organizationId: req.organization!.id, matterId: matter._id, userId: input.userId, reason: input.reason, createdBy: req.authUser!.id });
    await audit({ organizationId: req.organization!.id, matterId: String(matter._id), actorUserId: req.authUser!.id, action: "ethical_wall_created", outcome: "allow", reason: "organization_manager" });
    res.status(201).json({ ethicalWall: wall });
  } catch (error) { next(error); }
});
matterRouter.patch("/:organizationId/matters/:matterId/ethical-walls/:wallId/revoke", organizationScope, requirePermission("workspace:manage"), async (req, res, next) => {
  try {
    const wall = await EthicalWall.findOne({ _id: req.params.wallId, matterId: req.params.matterId, organizationId: req.organization!.id, status: "active" });
    if (!wall) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    wall.status = "revoked"; wall.revokedAt = new Date(); await wall.save();
    await audit({ organizationId: req.organization!.id, matterId: String(wall.matterId), actorUserId: req.authUser!.id, action: "ethical_wall_revoked", outcome: "allow", reason: "organization_manager" });
    res.json({ ethicalWall: { id: String(wall._id), status: wall.status, revokedAt: wall.revokedAt } });
  } catch (error) { next(error); }
});

matterRouter.get("/:organizationId/matter-access-audit", organizationScope, requirePermission("audit:read"), async (req, res, next) => {
  try {
    const events = await MatterAccessAudit.find({ organizationId: req.organization!.id }).sort({ occurredAt: -1 }).limit(100).populate("actorUserId", "displayName email").lean();
    res.json({ events });
  } catch (error) { next(error); }
});
