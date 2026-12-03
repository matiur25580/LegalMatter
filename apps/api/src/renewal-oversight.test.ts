import {describe,expect,it} from "vitest";
import {summarizeRenewalOversight} from "./renewal-oversight.js";
describe("contract renewal oversight",()=>{
 it("summarizes pending decisions and notice deadline risk",()=>expect(summarizeRenewalOversight([{_id:"pending_review",count:3},{_id:"renewal_approved",count:2},{_id:"non_renewal_approved",count:1}],1,2,"CN-17","2026-11-20T00:00:00Z",new Date("2026-12-01T00:00:00Z"))).toEqual({asOf:"2026-12-01T00:00:00.000Z",total:6,pending:3,renewalApproved:2,nonRenewalApproved:1,noticeOverdue:1,noticeDueWithinThirtyDays:2,oldestPendingContract:"CN-17",oldestPendingNoticeDueAt:"2026-11-20T00:00:00.000Z"}));
 it("bounds deadline subsets to pending reviews",()=>expect(summarizeRenewalOversight([{_id:"pending_review",count:1}],5,4,null,null).noticeOverdue).toBe(1));
});
