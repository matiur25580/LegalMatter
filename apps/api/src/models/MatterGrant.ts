import mongoose, { Schema } from "mongoose";
export const MATTER_PERMISSIONS = ["matter:read", "matter:manage"] as const;
export interface MatterGrantDocument extends mongoose.Document {
  organizationId: mongoose.Types.ObjectId; matterId: mongoose.Types.ObjectId; userId: mongoose.Types.ObjectId;
  permissions: typeof MATTER_PERMISSIONS[number][]; status: "active" | "revoked"; grantedBy: mongoose.Types.ObjectId;
  expiresAt: Date | null; revokedAt: Date | null;
}
const schema = new Schema<MatterGrantDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, immutable: true },
  matterId: { type: Schema.Types.ObjectId, ref: "Matter", required: true, immutable: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  permissions: { type: [{ type: String, enum: MATTER_PERMISSIONS }], required: true, validate: (v: string[]) => v.length > 0 },
  status: { type: String, enum: ["active", "revoked"], default: "active", required: true },
  grantedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  expiresAt: { type: Date, default: null },
  revokedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
schema.index({ matterId: 1, userId: 1 }, { unique: true });
schema.index({ organizationId: 1, userId: 1, status: 1 });
export const MatterGrant = mongoose.models.MatterGrant as mongoose.Model<MatterGrantDocument> || mongoose.model<MatterGrantDocument>("MatterGrant", schema);
