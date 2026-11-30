import mongoose, { Schema } from "mongoose";
export interface RefreshSessionDocument extends mongoose.Document {
  userId: mongoose.Types.ObjectId; tokenHash: string; familyId: string;
  expiresAt: Date; revokedAt?: Date; replacedByHash?: string;
}
const schema = new Schema<RefreshSessionDocument>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true, unique: true, select: false },
  familyId: { type: String, required: true, index: true },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date },
  replacedByHash: { type: String }
}, { timestamps: true, versionKey: false });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
schema.index({ familyId: 1, revokedAt: 1 });
export const RefreshSession = mongoose.models.RefreshSession as mongoose.Model<RefreshSessionDocument> || mongoose.model<RefreshSessionDocument>("RefreshSession", schema);
