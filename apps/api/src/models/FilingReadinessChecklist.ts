import mongoose,{Schema} from "mongoose";
export const FILING_ITEM_STATUSES=["pending","in_progress","complete","blocked"] as const;
export const FILING_CHECKLIST_STATUSES=["not_ready","in_review","ready_for_filing"] as const;
const itemSchema=new Schema({itemKey:{type:String,required:true,trim:true,lowercase:true,maxlength:80},label:{type:String,required:true,trim:true,minlength:2,maxlength:180},required:{type:Boolean,default:true},ownerUserId:{type:Schema.Types.ObjectId,ref:"User"},status:{type:String,enum:FILING_ITEM_STATUSES,default:"pending"},reviewNotes:{type:String,trim:true,maxlength:1200},updatedAt:{type:Date,default:Date.now}},{_id:true});
export interface FilingReadinessChecklistDocument extends mongoose.Document {
 organizationId:mongoose.Types.ObjectId;matterId:mongoose.Types.ObjectId;filingReference:string;jurisdiction:string;
 templateVersion:number;items:Array<{_id:mongoose.Types.ObjectId;itemKey:string;label:string;required:boolean;ownerUserId?:mongoose.Types.ObjectId;status:typeof FILING_ITEM_STATUSES[number];reviewNotes?:string;updatedAt:Date}>;
 status:typeof FILING_CHECKLIST_STATUSES[number];revision:number;createdBy:mongoose.Types.ObjectId;updatedBy:mongoose.Types.ObjectId;createdAt:Date;updatedAt:Date;
}
const schema=new Schema<FilingReadinessChecklistDocument>({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,immutable:true},
 matterId:{type:Schema.Types.ObjectId,ref:"Matter",required:true,immutable:true},
 filingReference:{type:String,required:true,trim:true,uppercase:true,maxlength:80,immutable:true},
 jurisdiction:{type:String,required:true,trim:true,maxlength:120,immutable:true},
 templateVersion:{type:Number,required:true,min:1,immutable:true},
 items:{type:[itemSchema],required:true,validate:{validator:(v:unknown[])=>v.length>0&&v.length<=60,message:"A checklist must contain between 1 and 60 items."}},
 status:{type:String,enum:FILING_CHECKLIST_STATUSES,default:"not_ready",required:true},
 revision:{type:Number,default:1,min:1},
 createdBy:{type:Schema.Types.ObjectId,ref:"User",required:true,immutable:true},
 updatedBy:{type:Schema.Types.ObjectId,ref:"User",required:true}
},{timestamps:true,versionKey:false});
schema.index({organizationId:1,matterId:1,filingReference:1,templateVersion:1},{unique:true});
schema.index({organizationId:1,matterId:1,status:1,updatedAt:-1});
export const FilingReadinessChecklist=mongoose.models.FilingReadinessChecklist as mongoose.Model<FilingReadinessChecklistDocument>||mongoose.model<FilingReadinessChecklistDocument>("FilingReadinessChecklist",schema);
