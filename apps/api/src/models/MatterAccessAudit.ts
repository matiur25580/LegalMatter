import mongoose, { Schema } from "mongoose";
export interface MatterAccessAuditDocument extends mongoose.Document {
  organizationId: mongoose.Types.ObjectId; matterId: mongoose.Types.ObjectId; actorUserId: mongoose.Types.ObjectId;
  action: string; outcome: "allow" | "deny"; reason: string; occurredAt: Date;
}
const schema = new Schema<MatterAccessAuditDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, immutable: true },
  matterId: { type: Schema.Types.ObjectId, ref: "Matter", required: true, immutable: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  action: { type: String, required: true, maxlength: 80, immutable: true },
  outcome: { type: String, enum: ["allow", "deny"], required: true, immutable: true },
  reason: { type: String, required: true, maxlength: 80, immutable: true },
  occurredAt: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false, timestamps: false });
schema.index({ organizationId: 1, occurredAt: -1 });
schema.index({ matterId: 1, occurredAt: -1 });
export const MatterAccessAudit = mongoose.models.MatterAccessAudit as mongoose.Model<MatterAccessAuditDocument> || mongoose.model<MatterAccessAuditDocument>("MatterAccessAudit", schema);
