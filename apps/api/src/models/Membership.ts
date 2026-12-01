import mongoose, { Schema } from "mongoose";
export const ORGANIZATION_ROLES = ["owner", "legal_administrator", "matter_lead", "counsel", "paralegal", "contract_reviewer", "finance_analyst", "auditor"] as const;
export type OrganizationRole = typeof ORGANIZATION_ROLES[number];
export interface MembershipDocument extends mongoose.Document {
  userId: mongoose.Types.ObjectId; organizationId: mongoose.Types.ObjectId;
  role: OrganizationRole; status: "active" | "invited" | "suspended";
}
const schema = new Schema<MembershipDocument>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
  role: { type: String, enum: ORGANIZATION_ROLES, required: true },
  status: { type: String, enum: ["active", "invited", "suspended"], default: "active" }
}, { timestamps: true, versionKey: false });
schema.index({ organizationId: 1, userId: 1 }, { unique: true });
schema.index({ userId: 1, status: 1 });
schema.index({ organizationId: 1, status: 1, role: 1 });
export const Membership = mongoose.models.Membership as mongoose.Model<MembershipDocument> || mongoose.model<MembershipDocument>("Membership", schema);
