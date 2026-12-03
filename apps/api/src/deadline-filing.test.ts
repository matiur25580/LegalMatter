import {describe,it,expect} from "vitest";
import {filingReadinessStatus} from "./routes/deadline-filing.js";
describe("filing readiness gating",()=>{
 it("blocks ready status while any mandatory item is incomplete",()=>{expect(filingReadinessStatus([{required:true,status:"complete"},{required:true,status:"pending"}])).toBe("in_review");});
 it("marks ready only when every mandatory item is complete",()=>{expect(filingReadinessStatus([{required:true,status:"complete"},{required:true,status:"complete"},{required:false,status:"pending"}])).toBe("ready_for_filing");});
 it("does not mark an untouched checklist ready",()=>{expect(filingReadinessStatus([{required:true,status:"pending"}])).toBe("not_ready");});
});
