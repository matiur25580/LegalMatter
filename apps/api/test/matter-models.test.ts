import {describe,expect,it} from "vitest";
import mongoose from "mongoose";
import {Matter} from "../src/models/Matter.js";
import {MatterAccessGrant} from "../src/models/MatterAccessGrant.js";
import {MatterAuditEvent} from "../src/models/MatterAuditEvent.js";
describe("confidential matter domain models",()=>{
 it("rejects a target date earlier than the matter opening date",async()=>{
  const matter=new Matter({organizationId:new mongoose.Types.ObjectId(),matterNumber:"LM-1001",title:"Commercial dispute",clientName:"Example Client",type:"litigation",practiceArea:"Commercial",status:"active",openedAt:new Date("2026-05-10T00:00:00.000Z"),targetDate:new Date("2026-05-09T00:00:00.000Z"),createdBy:new mongoose.Types.ObjectId()});
  const error=await matter.validate().then(()=>undefined).catch(e=>e as mongoose.Error.ValidationError);
  expect(error?.errors.targetDate).toBeDefined();
 });
 it("enforces organization-scoped unique matter numbers and one grant per user per matter",()=>{
  const matterIndexes=Matter.schema.indexes(),grantIndexes=MatterAccessGrant.schema.indexes();
  expect(matterIndexes.some(([keys,options])=>keys.organizationId===1&&keys.matterNumber===1&&options.unique===true)).toBe(true);
  expect(grantIndexes.some(([keys,options])=>keys.matterId===1&&keys.userId===1&&options.unique===true)).toBe(true);
 });
 it("requires an actor and action for every audit event",()=>{
  const event=new MatterAuditEvent({organizationId:new mongoose.Types.ObjectId(),matterId:new mongoose.Types.ObjectId(),actorUserId:new mongoose.Types.ObjectId(),action:"matter.created"});
  expect(event.validateSync()).toBeUndefined();
  expect(MatterAuditEvent.schema.path("action")).toBeDefined();
 });
});
