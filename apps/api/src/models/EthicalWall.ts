import mongoose, { Schema } from "mongoose";
export interface EthicalWallDocument extends mongoose.Document {
  organizationId: mongoose.Types.ObjectId; matterId: mongoose.Types.ObjectId; userId: mongoose.Types.ObjectId;
  reason: string; status: "active" | "revoked"; createdBy: mongoose.Types.ObjectId; revokedAt: Date | null;
}
const schema = new Schema<EthicalWallDocument>({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, immutable: true },
  matterId: { type: Schema.Types.ObjectId, ref: "Matter", required: true, immutable: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  reason: { type: String, required: true, trim: true, minlength: 3, maxlength: 240 },
  status: { type: String, enum: ["active", "revoked"], default: "active", required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  revokedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
schema.index({ matterId: 1, userId: 1, status: 1 });
schema.index({ organizationId: 1, userId: 1, status: 1 });
export const EthicalWall = mongoose.models.EthicalWall as mongoose.Model<EthicalWallDocument> || mongoose.model<EthicalWallDocument>("EthicalWall", schema);
