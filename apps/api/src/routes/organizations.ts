import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { authenticate, resolveOrganization, requirePermission } from "../auth/middleware.js";
import { Membership, ORGANIZATION_ROLES } from "../models/Membership.js";
import { Organization } from "../models/Organization.js";
import { User } from "../models/User.js";
export const organizationRouter = Router();
organizationRouter.use(authenticate);
organizationRouter.get("/", async (req, res, next) => {
  try {
    const memberships = await Membership.find({ userId: req.authUser!.id, status: "active" }).populate("organizationId", "name slug status").lean();
    res.json({ organizations: memberships.flatMap(m => { const org = m.organizationId as any; return org && org.status === "active" ? [{ id: String(org._id), name: org.name, slug: org.slug, role: m.role }] : []; }) });
  } catch (error) { next(error); }
});
organizationRouter.post("/", async (req, res, next) => {
  let organizationId: string | undefined;
  try {
    const input = z.object({ name: z.string().trim().min(2).max(120) }).parse(req.body);
    const base = input.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "workspace";
    const slug = `${base}-${randomBytes(3).toString("hex")}`;
    const organization = await Organization.create({ name: input.name, slug });
    organizationId = String(organization._id);
    await Membership.create({ userId: req.authUser!.id, organizationId, role: "owner", status: "active" });
    res.status(201).json({ organization: { id: organizationId, name: organization.name, slug: organization.slug }, role: "owner" });
  } catch (error) {
    if (organizationId) await Organization.deleteOne({ _id: organizationId });
    next(error);
  }
});
organizationRouter.get("/:organizationId/members", resolveOrganization, requirePermission("members:read"), async (req, res, next) => {
  try {
    const members = await Membership.find({ organizationId: req.organization!.id }).populate("userId", "email displayName status").lean();
    res.json({ members: members.map(m => { const user = m.userId as any; return { id: String(m._id), userId: String(user?._id), email: user?.email, displayName: user?.displayName, userStatus: user?.status, role: m.role, status: m.status }; }) });
  } catch (error) { next(error); }
});
organizationRouter.post("/:organizationId/members", resolveOrganization, requirePermission("members:manage"), async (req, res, next) => {
  try {
    const input = z.object({ email: z.string().email(), role: z.enum(ORGANIZATION_ROLES).refine(role => role !== "owner", "Use owner transfer to assign ownership.") }).parse(req.body);
    if (input.role === "legal_administrator" && req.membership!.role !== "owner") { res.status(403).json({ error: { code: "FORBIDDEN", message: "Only an owner can grant administrator access." } }); return; }
    const user = await User.findOne({ email: input.email.trim().toLowerCase(), status: "active" }).select("_id");
    if (!user) { res.status(404).json({ error: { code: "USER_NOT_FOUND", message: "An active registered user with this email was not found." } }); return; }
    const member = await Membership.create({ userId: user._id, organizationId: req.organization!.id, role: input.role, status: "active" });
    res.status(201).json({ membership: { id: String(member._id), userId: String(user._id), role: member.role, status: member.status } });
  } catch (error) { next(error); }
});
organizationRouter.patch("/:organizationId/members/:membershipId/suspend", resolveOrganization, requirePermission("members:manage"), async (req, res, next) => {
  try {
    const member = await Membership.findOne({ _id: req.params.membershipId, organizationId: req.organization!.id });
    if (!member) { res.status(404).json({ error: { code: "RESOURCE_NOT_FOUND", message: "The requested resource was not found." } }); return; }
    if (member.role === "owner" && member.status === "active") {
      const owners = await Membership.countDocuments({ organizationId: req.organization!.id, role: "owner", status: "active" });
      if (owners <= 1) { res.status(409).json({ error: { code: "LAST_OWNER", message: "Transfer ownership before suspending the final active owner." } }); return; }
    }
    member.status = "suspended"; await member.save();
    res.json({ membership: { id: String(member._id), status: member.status } });
  } catch (error) { next(error); }
});
