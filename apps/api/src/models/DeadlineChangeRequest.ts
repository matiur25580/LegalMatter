import mongoose,{Schema} from "mongoose";
export const DEADLINE_CHANGE_STATUSES=["pending_review","approved","rejected"] as const;
export interface DeadlineChangeRequestDocument extends mongoose.Document {
 organizationId:mongoose.Types.ObjectId;matterId:mongoose.Types.ObjectId;sourceDeadlineId:mongoose.Types.ObjectId;
 sourceDeadlineTitle:string;originalDueAt:Date;proposedDueAt:Date;jurisdiction:string;triggeringEvent:string;
 sourceReference:string;responsibleAttorneyUserId:mongoose.Types.ObjectId;evidenceReferences:string[];
 status:typeof DEADLINE_CHANGE_STATUSES[number];createdBy:mongoose.Types.ObjectId;reviewedBy?:mongoose.Types.ObjectId;
 decisionNote?:string;decidedAt?:Date;revision:number;createdAt:Date;updatedAt:Date;
}
const schema=new Schema<DeadlineChangeRequestDocument>({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,immutable:true},
 matterId:{type:Schema.Types.ObjectId,ref:"Matter",required:true,immutable:true},
 sourceDeadlineId:{type:Schema.Types.ObjectId,ref:"MatterWorkItem",required:true,immutable:true},
 sourceDeadlineTitle:{type:String,required:true,immutable:true,maxlength:180},
 originalDueAt:{type:Date,required:true,immutable:true},proposedDueAt:{type:Date,required:true},
 jurisdiction:{type:String,required:true,trim:true,maxlength:120,immutable:true},
 triggeringEvent:{type:String,required:true,trim:true,minlength:8,maxlength:1200,immutable:true},
 sourceReference:{type:String,required:true,trim:true,minlength:2,maxlength:250,immutable:true},
 responsibleAttorneyUserId:{type:Schema.Types.ObjectId,ref:"User",required:true,immutable:true},
 evidenceReferences:{type:[{type:String,trim:true,maxlength:300}],default:[],immutable:true},
 status:{type:String,enum:DEADLINE_CHANGE_STATUSES,default:"pending_review",required:true},
 createdBy:{type:Schema.Types.ObjectId,ref:"User",required:true,immutable:true},
 reviewedBy:{type:Schema.Types.ObjectId,ref:"User"},decisionNote:{type:String,trim:true,maxlength:1200},decidedAt:Date,
 revision:{type:Number,default:1,min:1}
},{timestamps:true,versionKey:false});
schema.index({organizationId:1,matterId:1,sourceDeadlineId:1,status:1,createdAt:-1});
schema.index({organizationId:1,matterId:1,sourceDeadlineId:1},{unique:true,partialFilterExpression:{status:"pending_review"}});
schema.index({organizationId:1,matterId:1,status:1,createdAt:-1});
schema.pre("validate",function(){
 if(this.proposedDueAt.getTime()===this.originalDueAt.getTime())this.invalidate("proposedDueAt","A proposed deadline change must differ from the currently active source deadline.");
 if(this.status!=="pending_review"&&(!this.reviewedBy||!this.decidedAt||!this.decisionNote))this.invalidate("decisionNote","A final decision requires a reviewer, timestamp and rationale.");
});
schema.pre("save",function(){if(!this.isNew&&this.isModified(["organizationId","matterId","sourceDeadlineId","sourceDeadlineTitle","originalDueAt","jurisdiction","triggeringEvent","sourceReference","responsibleAttorneyUserId","evidenceReferences","createdBy"]))throw new Error("Deadline change source snapshots are immutable");});
export const DeadlineChangeRequest=mongoose.models.DeadlineChangeRequest as mongoose.Model<DeadlineChangeRequestDocument>||mongoose.model<DeadlineChangeRequestDocument>("DeadlineChangeRequest",schema);
