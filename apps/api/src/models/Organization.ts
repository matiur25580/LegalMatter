import mongoose, { Schema } from "mongoose";
export interface OrganizationDocument extends mongoose.Document { name: string; slug: string; status: "active" | "suspended"; }
const schema = new Schema<OrganizationDocument>({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  slug: { type: String, required: true, lowercase: true, trim: true, unique: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  status: { type: String, enum: ["active", "suspended"], default: "active" }
}, { timestamps: true, versionKey: false });
schema.index({ slug: 1 }, { unique: true });
export const Organization = mongoose.models.Organization as mongoose.Model<OrganizationDocument> || mongoose.model<OrganizationDocument>("Organization", schema);
