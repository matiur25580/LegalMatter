import {Router,type Request,type Response,type NextFunction} from "express";
import mongoose from "mongoose";
import {z} from "zod";
import {authenticate,resolveOrganization,requirePermission} from "../auth/middleware.js";
import {Matter} from "../models/Matter.js";
import {MatterAccessGrant} from "../models/MatterAccessGrant.js";
import {MatterEthicalWall} from "../models/MatterEthicalWall.js";
import {MatterAuditEvent} from "../models/MatterAuditEvent.js";
import {Membership} from "../models/Membership.js";
import {MatterWorkItem} from "../models/MatterWorkItem.js";
import {DeadlineChangeRequest} from "../models/DeadlineChangeRequest.js";
import {FilingReadinessChecklist,FILING_ITEM_STATUSES} from "../models/FilingReadinessChecklist.js";
export const deadlineFilingRouter=Router();
deadlineFilingRouter.use(authenticate,resolveOrganization,requirePermission("matters:list"));
const validId=(v:string)=>mongoose.isValidObjectId(v);
const pageSchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(25)});
function missing(res:Response){return res.status(404).json({error:{code:"RESOURCE_NOT_FOUND",message:"The requested resource was not found."}});}
async function matterAccess(req:Request,matterId:string,permission:"matter:read"|"matter:manage"){
 if(await MatterEthicalWall.exists({organizationId:req.organization!.id,matterId,userId:req.authUser!.id,status:"active"})){
  await MatterAuditEvent.create({organizationId:req.organization!.id,matterId,actorUserId:req.authUser!.id,action:"matter.access_denied_ethical_wall",metadata:{resource:"deadline_filing",permission},occurredAt:new Date()});return false;
 }
 return !!await MatterAccessGrant.exists({organizationId:req.organization!.id,matterId,userId:req.authUser!.id,status:"active",permissions:permission});
}
async function audit(req:Request,matterId:string,action:string,metadata:Record<string,unknown>){await MatterAuditEvent.create({organizationId:req.organization!.id,matterId,actorUserId:req.authUser!.id,action,metadata,occurredAt:new Date()});}
export function filingReadinessStatus(items:Array<{required:boolean;status:string}>):"not_ready"|"in_review"|"ready_for_filing"{
 const required=items.filter(i=>i.required);if(required.length>0&&required.every(i=>i.status==="complete"))return "ready_for_filing";
 return items.some(i=>i.status==="in_progress"||i.status==="complete")?"in_review":"not_ready";
}
const deadlineCreate=z.object({
 sourceDeadlineId:z.string().refine(validId),proposedDueAt:z.coerce.date(),jurisdiction:z.string().trim().min(2).max(120),
 triggeringEvent:z.string().trim().min(8).max(1200),sourceReference:z.string().trim().min(2).max(250),
 responsibleAttorneyUserId:z.string().refine(validId),evidenceReferences:z.array(z.string().trim().min(2).max(300)).max(20).default([])
});
deadlineFilingRouter.get("/:matterId/deadline-change-requests",requirePermission("matters:docket:read"),async(req,res,next)=>{try{
 const matterId=req.params.matterId;if(typeof matterId!=="string"||!validId(matterId)||!await matterAccess(req,matterId,"matter:read"))return missing(res);
 const q=pageSchema.parse(req.query),filter={organizationId:req.organization!.id,matterId};const [requests,total]=await Promise.all([
 DeadlineChangeRequest.find(filter).populate("responsibleAttorneyUserId","displayName email").populate("createdBy","displayName email").populate("reviewedBy","displayName email").sort({createdAt:-1}).skip((q.page-1)*q.limit).limit(q.limit).lean(),
 DeadlineChangeRequest.countDocuments(filter)]);
 const approved=new Map<string,Date>();for(const r of await DeadlineChangeRequest.find({...filter,status:"approved"}).sort({decidedAt:-1}).select("sourceDeadlineId proposedDueAt").lean())if(!approved.has(String(r.sourceDeadlineId)))approved.set(String(r.sourceDeadlineId),r.proposedDueAt);
 res.json({requests:requests.map(r=>({...r,activeDueAt:approved.get(String(r.sourceDeadlineId))||r.originalDueAt})),page:q.page,limit:q.limit,total,pages:Math.ceil(total/q.limit)});
 }catch(e){next(e);}});
deadlineFilingRouter.post("/:matterId/deadline-change-requests",requirePermission("matters:docket:manage"),async(req,res,next)=>{try{
 const matterId=req.params.matterId;if(typeof matterId!=="string"||!validId(matterId)||!await matterAccess(req,matterId,"matter:manage"))return missing(res);
 if(!await Matter.exists({_id:matterId,organizationId:req.organization!.id}))return missing(res);
 const input=deadlineCreate.parse(req.body);
 const deadline=await MatterWorkItem.findOne({_id:input.sourceDeadlineId,organizationId:req.organization!.id,matterId,type:"deadline",status:{$nin:["completed","cancelled"]}}).select("_id title dueAt");
 if(!deadline)return missing(res);
 const responsible=await Membership.exists({organizationId:req.organization!.id,userId:input.responsibleAttorneyUserId,status:"active"});
 const responsibleGrant=await MatterAccessGrant.exists({organizationId:req.organization!.id,matterId,userId:input.responsibleAttorneyUserId,status:"active",permissions:"matter:read"});
 if(!responsible||!responsibleGrant)return missing(res);
 const priorApproved=await DeadlineChangeRequest.findOne({organizationId:req.organization!.id,matterId,sourceDeadlineId:deadline._id,status:"approved"}).sort({decidedAt:-1}).select("proposedDueAt").lean();
 const currentActiveDueAt=priorApproved?.proposedDueAt||deadline.dueAt;
 if(input.proposedDueAt.getTime()===currentActiveDueAt.getTime())return res.status(400).json({error:{code:"UNCHANGED_PROPOSED_DATE",message:"The proposed date must differ from the currently active deadline."}});
 if(await DeadlineChangeRequest.exists({organizationId:req.organization!.id,matterId,sourceDeadlineId:deadline._id,status:"pending_review"}))return res.status(409).json({error:{code:"PENDING_CHANGE_EXISTS",message:"A deadline change request is already awaiting review for this source deadline."}});
 const request=await DeadlineChangeRequest.create({organizationId:req.organization!.id,matterId,sourceDeadlineId:deadline._id,sourceDeadlineTitle:deadline.title,originalDueAt:currentActiveDueAt,proposedDueAt:input.proposedDueAt,jurisdiction:input.jurisdiction,triggeringEvent:input.triggeringEvent,sourceReference:input.sourceReference,responsibleAttorneyUserId:input.responsibleAttorneyUserId,evidenceReferences:input.evidenceReferences,createdBy:req.authUser!.id});
 await audit(req,matterId,"matter.deadline_change.proposed",{requestId:String(request._id),sourceDeadlineId:String(deadline._id),originalDueAt:deadline.dueAt,proposedDueAt:input.proposedDueAt});
 res.status(201).json({request,activeDueAt:currentActiveDueAt,notice:"The original deadline remains active until an authorized reviewer approves this request. Dates and procedural requirements must be independently verified by qualified legal staff."});
 }catch(e){next(e);}});
deadlineFilingRouter.patch("/:matterId/deadline-change-requests/:requestId/decision",requirePermission("matters:contracts:approve"),async(req,res,next)=>{try{
 const {matterId,requestId}=req.params;if(typeof matterId!=="string"||typeof requestId!=="string"||!validId(matterId)||!validId(requestId)||!await matterAccess(req,matterId,"matter:manage"))return missing(res);
 const input=z.object({decision:z.enum(["approved","rejected"]),decisionNote:z.string().trim().min(12).max(1200),revision:z.number().int().min(1)}).parse(req.body);
 const current=await DeadlineChangeRequest.findOne({_id:requestId,organizationId:req.organization!.id,matterId});if(!current)return missing(res);
 if(current.status!=="pending_review")return res.status(409).json({error:{code:"DECISION_ALREADY_FINAL",message:"This deadline change request already has a final decision."}});
 if(String(current.createdBy)===req.authUser!.id)return res.status(409).json({error:{code:"SEPARATION_OF_DUTIES",message:"The requester cannot review their own deadline change."}});
 const request=await DeadlineChangeRequest.findOneAndUpdate({_id:requestId,organizationId:req.organization!.id,matterId,status:"pending_review",revision:input.revision},{$set:{status:input.decision,decisionNote:input.decisionNote,reviewedBy:req.authUser!.id,decidedAt:new Date()},$inc:{revision:1}},{new:true,runValidators:true});
 if(!request)return res.status(409).json({error:{code:"CONCURRENT_DECISION",message:"The request changed during review. Refresh before retrying."}});
 await audit(req,matterId,"matter.deadline_change.decided",{requestId,decision:input.decision,proposedDueAt:request.proposedDueAt,decisionNote:input.decisionNote});
 res.json({request,activeDueAt:input.decision==="approved"?request.proposedDueAt:request.originalDueAt,notice:"Approval changes the internal active deadline snapshot only; it does not validate a jurisdictional deadline or file anything with a court."});
 }catch(e){next(e);}});
const checklistCreate=z.object({filingReference:z.string().trim().min(2).max(80),jurisdiction:z.string().trim().min(2).max(120),templateVersion:z.number().int().min(1).default(1),items:z.array(z.object({itemKey:z.string().trim().min(2).max(80),label:z.string().trim().min(2).max(180),required:z.boolean().default(true),ownerUserId:z.string().refine(validId).optional()})).min(1).max(60)});
deadlineFilingRouter.get("/:matterId/filing-readiness",requirePermission("matters:docket:read"),async(req,res,next)=>{try{
 const matterId=req.params.matterId;if(typeof matterId!=="string"||!validId(matterId)||!await matterAccess(req,matterId,"matter:read"))return missing(res);
 const q=pageSchema.parse(req.query),filter={organizationId:req.organization!.id,matterId};const [checklists,total]=await Promise.all([
 FilingReadinessChecklist.find(filter).populate("items.ownerUserId","displayName email").populate("createdBy","displayName email").populate("updatedBy","displayName email").sort({updatedAt:-1}).skip((q.page-1)*q.limit).limit(q.limit).lean(),
 FilingReadinessChecklist.countDocuments(filter)]);
 res.json({checklists,page:q.page,limit:q.limit,total,pages:Math.ceil(total/q.limit)});
 }catch(e){next(e);}});
deadlineFilingRouter.post("/:matterId/filing-readiness",requirePermission("matters:docket:manage"),async(req,res,next)=>{try{
 const matterId=req.params.matterId;if(typeof matterId!=="string"||!validId(matterId)||!await matterAccess(req,matterId,"matter:manage"))return missing(res);
 const input=checklistCreate.parse(req.body);
 for(const item of input.items)if(item.ownerUserId){const active=await Membership.exists({organizationId:req.organization!.id,userId:item.ownerUserId,status:"active"});const grant=await MatterAccessGrant.exists({organizationId:req.organization!.id,matterId,userId:item.ownerUserId,status:"active",permissions:"matter:read"});if(!active||!grant)return missing(res);}
 const checklist=await FilingReadinessChecklist.create({organizationId:req.organization!.id,matterId,filingReference:input.filingReference,jurisdiction:input.jurisdiction,templateVersion:input.templateVersion,items:input.items.map(i=>({...i,status:"pending",updatedAt:new Date()})),status:"not_ready",revision:1,createdBy:req.authUser!.id,updatedBy:req.authUser!.id});
 await audit(req,matterId,"matter.filing_readiness.created",{checklistId:String(checklist._id),filingReference:checklist.filingReference,templateVersion:checklist.templateVersion,itemCount:checklist.items.length});
 res.status(201).json({checklist});
 }catch(e){if((e as {code?:number})?.code===11000){res.status(409).json({error:{code:"CHECKLIST_VERSION_EXISTS",message:"This filing reference already has that checklist template version."}});return;}next(e);}});
deadlineFilingRouter.patch("/:matterId/filing-readiness/:checklistId/items/:itemId",requirePermission("matters:docket:manage"),async(req,res,next)=>{try{
 const {matterId,checklistId,itemId}=req.params;if(typeof matterId!=="string"||typeof checklistId!=="string"||typeof itemId!=="string"||!validId(matterId)||!validId(checklistId)||!validId(itemId)||!await matterAccess(req,matterId,"matter:manage"))return missing(res);
 const input=z.object({status:z.enum(FILING_ITEM_STATUSES),reviewNotes:z.string().trim().max(1200).optional(),ownerUserId:z.string().refine(validId).nullable().optional(),revision:z.number().int().min(1)}).parse(req.body);
 if(input.ownerUserId){const active=await Membership.exists({organizationId:req.organization!.id,userId:input.ownerUserId,status:"active"});const grant=await MatterAccessGrant.exists({organizationId:req.organization!.id,matterId,userId:input.ownerUserId,status:"active",permissions:"matter:read"});if(!active||!grant)return missing(res);}
 const current=await FilingReadinessChecklist.findOne({_id:checklistId,organizationId:req.organization!.id,matterId});if(!current)return missing(res);
 const item=current.items.find(i=>String(i._id)===itemId);if(!item)return missing(res);
  const items=current.items.map(i=>({ _id:i._id,itemKey:i.itemKey,label:i.label,required:i.required,ownerUserId:String(i._id)===itemId?(input.ownerUserId===undefined?i.ownerUserId:(input.ownerUserId?new mongoose.Types.ObjectId(input.ownerUserId):undefined)):i.ownerUserId,status:String(i._id)===itemId?input.status:i.status,reviewNotes:String(i._id)===itemId?(input.reviewNotes??i.reviewNotes):i.reviewNotes,updatedAt:String(i._id)===itemId?new Date():i.updatedAt }));
 const status=filingReadinessStatus(items);
 const checklist=await FilingReadinessChecklist.findOneAndUpdate({_id:checklistId,organizationId:req.organization!.id,matterId,revision:input.revision},{$set:{items,status,updatedBy:req.authUser!.id},$inc:{revision:1}},{new:true,runValidators:true});
 if(!checklist)return res.status(409).json({error:{code:"CHECKLIST_REVISION_CONFLICT",message:"The checklist changed during this update. Refresh and retry."}});
 await audit(req,matterId,"matter.filing_readiness.item_updated",{checklistId,itemId,itemKey:item.itemKey,status:input.status,checklistStatus:status,revision:checklist.revision});
 res.json({checklist,readyForFiling:status==="ready_for_filing",notice:status==="ready_for_filing"?"All mandatory checklist items are complete. This is an internal readiness state only, not a legal sufficiency or filing confirmation.":"Mandatory incomplete items prevent ready-for-filing status."});
 }catch(e){next(e);}});
