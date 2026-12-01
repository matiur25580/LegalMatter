import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "./lib/api";

type Matter = { _id: string; matterNumber: string; title: string; clientName: string; practiceArea: string; status: string; confidentiality: string; description?: string };
type Member = { userId: string; email: string; displayName: string; role: string; status: string };
type Grant = { id: string; user: { _id: string; email: string; displayName: string }; permissions: string[]; status: string; expiresAt?: string | null };
type Event = { _id: string; action: string; outcome: string; reason: string; occurredAt: string; actorUserId?: { displayName?: string; email?: string } };

export default function MatterWorkspace({ organizationId, role }: { organizationId: string; role: string }) {
  const [matters, setMatters] = useState<Matter[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<Matter | null>(null);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [matterNumber, setMatterNumber] = useState("");
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [practiceArea, setPracticeArea] = useState("");
  const [confidentiality, setConfidentiality] = useState("standard");
  const [grantUserId, setGrantUserId] = useState("");
  const [grantPermission, setGrantPermission] = useState("matter:read");
  const [wallUserId, setWallUserId] = useState("");
  const [wallReason, setWallReason] = useState("");
  const canManage = ["owner", "legal_administrator", "matter_lead"].includes(role);
  const headers = { "X-Organization-Id": organizationId };
  const load = useCallback(async () => {
    try {
      const [m, memberResult] = await Promise.all([
        api<{ matters: Matter[] }>(`/organizations/${organizationId}/matters`, { headers }),
        api<{ members: Member[] }>(`/organizations/${organizationId}/members`, { headers }).catch(() => ({ members: [] }))
      ]);
      setMatters(m.matters); setMembers(memberResult.members);
      if (selected) setSelected(m.matters.find(x => x._id === selected._id) ?? null);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load matters."); }
  }, [organizationId, selected?._id]);
  useEffect(() => { void load(); }, [load]);
  async function selectMatter(matter: Matter) {
    setSelected(matter); setError("");
    try {
      const [detail, grantResult] = await Promise.all([
        api<{ matter: Matter }>(`/organizations/${organizationId}/matters/${matter._id}`, { headers }),
        canManage ? api<{ grants: Grant[] }>(`/organizations/${organizationId}/matters/${matter._id}/grants`, { headers }) : Promise.resolve({ grants: [] })
      ]);
      setSelected(detail.matter); setGrants(grantResult.grants);
    } catch (e) { setError(e instanceof Error ? e.message : "Matter details are unavailable."); }
  }
  async function createMatter(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api<{ matter: Matter }>(`/organizations/${organizationId}/matters`, { method: "POST", headers, body: JSON.stringify({ matterNumber, title, clientName, practiceArea, confidentiality }) });
      setMatterNumber(""); setTitle(""); setClientName(""); setPracticeArea("");
      await load(); await selectMatter(result.matter);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to create matter."); } finally { setBusy(false); }
  }
  async function addGrant(e: FormEvent) {
    e.preventDefault(); if (!selected || !grantUserId) return; setBusy(true); setError("");
    try {
      await api(`/organizations/${organizationId}/matters/${selected._id}/grants`, { method: "POST", headers, body: JSON.stringify({ userId: grantUserId, permissions: grantPermission === "matter:manage" ? ["matter:read", "matter:manage"] : ["matter:read"] }) });
      const result = await api<{ grants: Grant[] }>(`/organizations/${organizationId}/matters/${selected._id}/grants`, { headers }); setGrants(result.grants);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to grant matter access."); } finally { setBusy(false); }
  }
  async function addWall(e: FormEvent) {
    e.preventDefault(); if (!selected || !wallUserId) return; setBusy(true); setError("");
    try {
      await api(`/organizations/${organizationId}/matters/${selected._id}/ethical-walls`, { method: "POST", headers, body: JSON.stringify({ userId: wallUserId, reason: wallReason }) });
      setWallReason(""); setWallUserId(""); setError("Ethical wall applied. It overrides any existing matter grant.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to apply ethical wall."); } finally { setBusy(false); }
  }
  async function loadAudit() {
    try { const result = await api<{ events: Event[] }>(`/organizations/${organizationId}/matter-access-audit`, { headers }); setEvents(result.events); }
    catch (e) { setError(e instanceof Error ? e.message : "Audit events are unavailable."); }
  }
  return <section className="matter-workspace">
    <div className="matter-heading"><div><span className="eyebrow">MATTER CONFIDENTIALITY</span><h2>Matter registry</h2><p>Organization membership alone never grants access to a matter. Every matter uses explicit grants and default-deny authorization.</p></div><span className="matter-count">{matters.length} accessible</span></div>
    {error && <p className="matter-feedback" role="status">{error}</p>}
    <div className="matter-layout">
      <div className="matter-list">{matters.length ? matters.map(m => <button key={m._id} className={selected?._id === m._id ? "matter-card active" : "matter-card"} onClick={() => void selectMatter(m)}><span>{m.matterNumber}</span><b>{m.title}</b><small>{m.clientName} · {m.practiceArea}</small><em>{m.confidentiality} · {m.status}</em></button>) : <p className="matter-empty">No matters are currently granted to this account.</p>}</div>
      <div className="matter-detail">
        {selected ? <><span className="eyebrow">SELECTED MATTER</span><h3>{selected.title}</h3><p>{selected.matterNumber} · {selected.clientName}</p><p>{selected.practiceArea} · {selected.confidentiality} confidentiality · {selected.status}</p>{selected.description && <p>{selected.description}</p>}
          {canManage && <><div className="matter-divider"/><h4>Access grants</h4>{grants.map(g => <div className="grant-row" key={g.id}><span><b>{g.user?.displayName || g.user?.email}</b><small>{g.permissions.join(", ")} · {g.status}</small></span>{g.status === "active" && <button onClick={async()=>{await api(`/organizations/${organizationId}/matters/${selected._id}/grants/${g.id}/revoke`,{method:"PATCH",headers});await selectMatter(selected);}}>Revoke</button>}</div>)}<form className="matter-inline-form" onSubmit={addGrant}><label>Grant to member<select required value={grantUserId} onChange={e=>setGrantUserId(e.target.value)}><option value="">Choose a member</option>{members.map(m=><option key={m.userId} value={m.userId}>{m.displayName} · {m.email}</option>)}</select></label><label>Permission<select value={grantPermission} onChange={e=>setGrantPermission(e.target.value)}><option value="matter:read">Read</option><option value="matter:manage">Read and manage</option></select></label><button disabled={busy}>Grant access</button></form>
          <form className="matter-inline-form wall-form" onSubmit={addWall}><h4>Apply ethical wall</h4><label>Restrict member<select required value={wallUserId} onChange={e=>setWallUserId(e.target.value)}><option value="">Choose a member</option>{members.map(m=><option key={m.userId} value={m.userId}>{m.displayName} · {m.email}</option>)}</select></label><label>Reason<input required minLength={3} maxLength={240} value={wallReason} onChange={e=>setWallReason(e.target.value)} placeholder="Conflict / confidentiality restriction"/></label><button disabled={busy}>Apply wall</button></form></>}
        </> : <p className="matter-empty">Select a matter to view its details. Access is default-deny.</p>}
      </div>
    </div>
    {canManage && <form className="matter-create" onSubmit={createMatter}><div><span className="eyebrow">NEW RECORD</span><h3>Create matter</h3></div><div className="matter-fields"><label>Matter number<input required minLength={2} maxLength={40} value={matterNumber} onChange={e=>setMatterNumber(e.target.value)} placeholder="LM-2026-001"/></label><label>Matter title<input required minLength={3} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Client name<input required minLength={2} maxLength={160} value={clientName} onChange={e=>setClientName(e.target.value)}/></label><label>Practice area<input required minLength={2} maxLength={80} value={practiceArea} onChange={e=>setPracticeArea(e.target.value)} placeholder="Corporate / Litigation"/></label><label>Confidentiality<select value={confidentiality} onChange={e=>setConfidentiality(e.target.value)}><option value="standard">Standard</option><option value="restricted">Restricted</option><option value="privileged">Privileged</option></select></label></div><button disabled={busy}>Create matter and grant creator access</button></form>}
    <div className="matter-audit"><button className="matter-audit-toggle" onClick={()=>void loadAudit()}>Load matter access audit history</button>{events.map(ev=><div className="audit-row" key={ev._id}><span>{ev.action} · {ev.outcome} · {ev.reason}</span><small>{ev.actorUserId?.displayName || ev.actorUserId?.email || "Member"} · {new Date(ev.occurredAt).toLocaleString()}</small></div>)}</div>
  </section>;
}
