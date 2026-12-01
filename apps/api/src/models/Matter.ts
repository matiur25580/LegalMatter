import mongoose, { Schema } from "mongoose";
export const MATTER_STATUSES = ["active", "on_hold", "closed"] as const;
export const MATTER_CONFIDENTIALITY = ["standard", "restricted", "privileged"] as const;
export interface MatterDocument extends mongoose.Document {
  organizationId: mongoose.Types.ObjectId; matterNumber: string; title: string; description?: string;
  clientName: string; practiceArea: string; status: typeof MATTER_STATUSES[number];
  confidentiality: typeof MATTER_CONFIDENTIALITY[number]; openedAt: Date; closedAt: Date | null; createdBy: mongoose.Types.ObjectId;
}
const schema = new Schema<MatterDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, immutable: true },
  matterNumber: { type: String, required: true, uppercase: true, trim: true, minlength: 2, maxlength: 40 },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 4000 },
  clientName: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  practiceArea: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  status: { type: String, enum: MATTER_STATUSES, default: "active", required: true },
  confidentiality: { type: String, enum: MATTER_CONFIDENTIALITY, default: "standard", required: true },
  openedAt: { type: Date, default: Date.now, required: true },
  closedAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true }
}, { timestamps: true, versionKey: false });
schema.index({ organizationId: 1, matterNumber: 1 }, { unique: true });
schema.index({ organizationId: 1, status: 1, updatedAt: -1 });
export const Matter = mongoose.models.Matter as mongoose.Model<MatterDocument> || mongoose.model<MatterDocument>("Matter", schema);
