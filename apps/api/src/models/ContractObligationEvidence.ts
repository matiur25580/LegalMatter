import mongoose,{Schema} from "mongoose";

export const OBLIGATION_EVIDENCE_STATUSES=["pending_review","accepted","rejected"] as const;
export const OBLIGATION_EVIDENCE_TYPES=["notice","deliverable","certificate","report","correspondence","other"] as const;
export interface ContractObligationEvidenceDocument extends mongoose.Document {
 organizationId:mongoose.Types.ObjectId;matterId:mongoose.Types.ObjectId;contractId:mongoose.Types.ObjectId;obligationId:mongoose.Types.ObjectId;
 evidenceType:typeof OBLIGATION_EVIDENCE_TYPES[number];storageReference:string;description:string;observedAt?:Date;
 status:typeof OBLIGATION_EVIDENCE_STATUSES[number];submittedBy:mongoose.Types.ObjectId;submittedAt:Date;
 reviewNote?:string;reviewedBy?:mongoose.Types.ObjectId;reviewedAt?:Date;createdAt:Date;updatedAt:Date;
}
const schema=new Schema<ContractObligationEvidenceDocument>({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,immutable:true},
 matterId:{type:Schema.Types.ObjectId,ref:"Matter",required:true,immutable:true},
 contractId:{type:Schema.Types.ObjectId,ref:"Contract",required:true,immutable:true},
 obligationId:{type:Schema.Types.ObjectId,ref:"ContractObligation",required:true,immutable:true},
 evidenceType:{type:String,enum:OBLIGATION_EVIDENCE_TYPES,required:true},
 storageReference:{type:String,required:true,trim:true,minlength:3,maxlength:240,immutable:true,match:/^[A-Za-z0-9][A-Za-z0-9._:/-]{2,239}$/},
 description:{type:String,required:true,trim:true,minlength:8,maxlength:1200},
 observedAt:Date,status:{type:String,enum:OBLIGATION_EVIDENCE_STATUSES,default:"pending_review",required:true},
 submittedBy:{type:Schema.Types.ObjectId,ref:"User",required:true,immutable:true},submittedAt:{type:Date,required:true,default:Date.now,immutable:true},
 reviewNote:{type:String,trim:true,minlength:12,maxlength:1200},reviewedBy:{type:Schema.Types.ObjectId,ref:"User"},reviewedAt:Date
},{timestamps:true,versionKey:false});
schema.index({organizationId:1,matterId:1,obligationId:1,submittedAt:-1});
schema.index({organizationId:1,matterId:1,status:1,submittedAt:1});
schema.pre("validate",function(){
 if(this.status==="pending_review"&&(this.reviewedBy||this.reviewedAt||this.reviewNote))this.invalidate("reviewNote","Pending evidence cannot contain review metadata");
 if(this.status!=="pending_review"&&(!this.reviewedBy||!this.reviewedAt||!this.reviewNote))this.invalidate("reviewNote","A final evidence review requires a reviewer, timestamp and rationale");
});
schema.pre("save",function(){
 if(!this.isNew&&this.isModified(["organizationId","matterId","contractId","obligationId","storageReference","submittedBy","submittedAt"]))throw new Error("Evidence source references are immutable");
 if(!this.isNew&&this.isModified("status")&&this.status!=="pending_review")throw new Error("Evidence review decisions must use the conditional review endpoint");
});
export const ContractObligationEvidence=mongoose.models.ContractObligationEvidence as mongoose.Model<ContractObligationEvidenceDocument>||mongoose.model<ContractObligationEvidenceDocument>("ContractObligationEvidence",schema);
