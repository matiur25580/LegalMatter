import mongoose,{Schema} from "mongoose";
export interface MatterAuditEventDocument extends mongoose.Document {organizationId:mongoose.Types.ObjectId;matterId:mongoose.Types.ObjectId;actorUserId:mongoose.Types.ObjectId;action:string;metadata?:Record<string,unknown>;occurredAt:Date;}
const schema=new Schema<MatterAuditEventDocument>({organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true},matterId:{type:Schema.Types.ObjectId,ref:"Matter",required:true},actorUserId:{type:Schema.Types.ObjectId,ref:"User",required:true},action:{type:String,required:true,maxlength:80},metadata:{type:Schema.Types.Mixed},occurredAt:{type:Date,required:true,default:Date.now}},{timestamps:true,versionKey:false});
schema.index({matterId:1,occurredAt:-1});schema.index({organizationId:1,actorUserId:1,occurredAt:-1});
schema.pre("save",function(){if(!this.isNew)throw new Error("Matter audit events are append-only");});
for(const operation of ["findOneAndUpdate","updateOne","updateMany","deleteOne","deleteMany","findOneAndDelete","replaceOne"] as const)schema.pre(operation,function(){throw new Error("Matter audit events are append-only");});
export const MatterAuditEvent=mongoose.models.MatterAuditEvent as mongoose.Model<MatterAuditEventDocument>||mongoose.model<MatterAuditEventDocument>("MatterAuditEvent",schema);
