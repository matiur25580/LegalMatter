import mongoose, { Schema } from "mongoose";
export interface UserDocument extends mongoose.Document {
  email: string; displayName: string; passwordHash: string; status: "active" | "disabled";
}
const userSchema = new Schema<UserDocument>({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true, maxlength: 254 },
  displayName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  passwordHash: { type: String, required: true, select: false },
  status: { type: String, enum: ["active", "disabled"], default: "active", required: true }
}, { timestamps: true, versionKey: false });
userSchema.index({ email: 1 }, { unique: true });
export const User = mongoose.models.User as mongoose.Model<UserDocument> || mongoose.model<UserDocument>("User", userSchema);
