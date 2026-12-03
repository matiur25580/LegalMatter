import mongoose,{Schema} from "mongoose";
export const RENEWAL_REVIEW_STATUSES=["pending_review","renewal_approved","non_renewal_approved"] as const;
export interface ContractRenewalReviewDocument extends mongoose.Document{
 organizationId:mongoose.Types.ObjectId;matterId:mongoose.Types.ObjectId;contractId:mongoose.Types.ObjectId;
 contractNumber:string;contractTitle:string;counterparty:string;previousEffectiveAt?:Date;previousExpiresAt:Date;
 noticeDueAt:Date;renewalNoticeDays:number;status:typeof RENEWAL_REVIEW_STATUSES[number];
 decision:"renew"|"do_not_renew"|null;proposedEffectiveAt?:Date;proposedExpiresAt?:Date;
 decisionNote?:string;createdBy:mongoose.Types.ObjectId;decidedBy?:mongoose.Types.ObjectId;decidedAt?:Date;
 createdAt:Date;updatedAt:Date;
}
const schema=new Schema<ContractRenewalReviewDocument>({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,immutable:true},
 matterId:{type:Schema.Types.ObjectId,ref:"Matter",required:true,immutable:true},
 contractId:{type:Schema.Types.ObjectId,ref:"Contract",required:true,immutable:true},
 contractNumber:{type:String,required:true,immutable:true},contractTitle:{type:String,required:true,immutable:true},
 counterparty:{type:String,required:true,immutable:true},previousEffectiveAt:{type:Date,immutable:true},
 previousExpiresAt:{type:Date,required:true,immutable:true},noticeDueAt:{type:Date,required:true,immutable:true},
 renewalNoticeDays:{type:Number,required:true,min:0,max:730,immutable:true},
 status:{type:String,enum:RENEWAL_REVIEW_STATUSES,default:"pending_review",required:true},
 decision:{type:String,enum:["renew","do_not_renew"],default:null},
 proposedEffectiveAt:Date,proposedExpiresAt:Date,decisionNote:{type:String,trim:true,maxlength:1200},
 createdBy:{type:Schema.Types.ObjectId,ref:"User",required:true,immutable:true},
 decidedBy:{type:Schema.Types.ObjectId,ref:"User"},decidedAt:Date
},{timestamps:true,versionKey:false});
schema.index({organizationId:1,matterId:1,contractId:1,previousExpiresAt:1},{unique:true});
schema.index({organizationId:1,matterId:1,status:1,noticeDueAt:1});
schema.pre("validate",function(){
 if(this.status!=="pending_review"&&(!this.decision||!this.decidedBy||!this.decidedAt||!this.decisionNote))this.invalidate("decision","A final renewal decision requires an actor, timestamp and rationale");
 if(this.decision==="renew"&&(!this.proposedEffectiveAt||!this.proposedExpiresAt||this.proposedExpiresAt<=this.proposedEffectiveAt))this.invalidate("proposedExpiresAt","A renewal approval requires valid proposed effective and expiry dates");
 if(this.decision==="do_not_renew"&&(this.proposedEffectiveAt||this.proposedExpiresAt))this.invalidate("proposedExpiresAt","Non-renewal decisions cannot include proposed renewal dates");
});
schema.pre("save",function(){if(!this.isNew&&this.isModified(["organizationId","matterId","contractId","contractNumber","contractTitle","counterparty","previousEffectiveAt","previousExpiresAt","noticeDueAt","renewalNoticeDays","createdBy"]))throw new Error("Renewal review source snapshots are immutable");});
export const ContractRenewalReview=mongoose.models.ContractRenewalReview as mongoose.Model<ContractRenewalReviewDocument>||mongoose.model<ContractRenewalReviewDocument>("ContractRenewalReview",schema);
