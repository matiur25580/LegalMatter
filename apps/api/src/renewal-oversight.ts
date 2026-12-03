export type RenewalStatusCount={_id:string;count:number};
export function summarizeRenewalOversight(groups:RenewalStatusCount[],noticeOverdue:number,noticeDueWithinThirtyDays:number,oldestPendingContract:string|null,oldestPendingNoticeDueAt:Date|string|null,asOf=new Date()){
 const counts=Object.fromEntries(groups.map(({_id,count})=>[_id,Math.max(0,Math.trunc(count))]));
 const pending=counts.pending_review||0,renewalApproved=counts.renewal_approved||0,nonRenewalApproved=counts.non_renewal_approved||0;
 return {asOf:asOf.toISOString(),total:pending+renewalApproved+nonRenewalApproved,pending,renewalApproved,nonRenewalApproved,noticeOverdue:Math.min(pending,Math.max(0,Math.trunc(noticeOverdue))),noticeDueWithinThirtyDays:Math.min(pending,Math.max(0,Math.trunc(noticeDueWithinThirtyDays))),oldestPendingContract,oldestPendingNoticeDueAt:oldestPendingNoticeDueAt?new Date(oldestPendingNoticeDueAt).toISOString():null};
}
