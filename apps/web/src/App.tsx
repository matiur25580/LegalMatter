import { useEffect, useState } from "react";
import { Gavel, ShieldCheck, Building2, LogOut } from "lucide-react";
import { api, setAccessToken } from "./lib/api";
import MatterWorkspace from "./MatterWorkspace.js";
import "./styles.css";
type Membership = { id: string; name: string; slug: string; role: string };
type Session = { user: { id: string; email: string; displayName: string }; memberships: Membership[] };
function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [displayName, setDisplayName] = useState("");
  const [orgName, setOrgName] = useState(""); const [activeOrg, setActiveOrg] = useState<Membership | null>(null);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { let live = true; api<{accessToken:string;user:Session["user"]}>("/auth/refresh", { method: "POST" }).then(async r => { if (!live) return; setAccessToken(r.accessToken); setToken(r.accessToken); const me = await api<Session>("/auth/me"); if (live) setSession(me); }).catch(() => undefined); return () => { live = false; }; }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api<{accessToken:string;user:Session["user"];memberships:Membership[]}>(`/auth/${mode === "login" ? "login" : "register"}`, { method: "POST", body: JSON.stringify(mode === "login" ? { email, password } : { email, password, displayName }) });
      setAccessToken(result.accessToken); setToken(result.accessToken);
      const me = mode === "login" ? await api<Session>("/auth/me") : { user: result.user, memberships: [] };
      setSession(me);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); } finally { setBusy(false); }
  }
  async function createWorkspace(e: React.FormEvent) { e.preventDefault(); setError(""); try { await api("/organizations", { method: "POST", body: JSON.stringify({ name: orgName }) }); const me = await api<Session>("/auth/me"); setSession(me); } catch (err) { setError(err instanceof Error ? err.message : "Unable to create workspace."); } }
  async function logout() { try { await api("/auth/logout", { method: "POST" }); } finally { setAccessToken(null); setToken(null); setSession(null); setActiveOrg(null); } }
  if (!session || !token) return <main className="auth-shell"><section className="auth-card"><div className="brand"><span className="brand-icon"><Gavel/></span><div><b>LegalMatter</b><small>LEGAL OPERATIONS PLATFORM</small></div></div><div className="auth-intro"><span className="eyebrow">SECURE WORKSPACE ACCESS</span><h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1><p>Sign in to your legal operations workspace. Access is governed by your active organization membership.</p></div><form onSubmit={submit}>{mode === "register" && <label>Full name<input required minLength={2} value={displayName} onChange={e=>setDisplayName(e.target.value)} /></label>}<label>Work email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" required minLength={mode === "register" ? 12 : 1} value={password} onChange={e=>setPassword(e.target.value)} /></label>{error && <p className="error">{error}</p>}<button className="primary" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in securely" : "Create account"}</button></form><button className="link-button" onClick={()=>{setMode(mode === "login" ? "register" : "login");setError("");}}>{mode === "login" ? "New to LegalMatter? Create an account" : "Already registered? Sign in"}</button><div className="security-note"><ShieldCheck/><span><b>Security-first access</b><small>Access tokens remain in memory; refresh credentials use HttpOnly cookies.</small></span></div></section></main>;
  return <main className="workspace-shell"><header className="topbar"><div className="brand"><span className="brand-icon"><Gavel/></span><b>LegalMatter</b></div><div className="user-area"><span>{session.user.displayName}</span><button onClick={logout}><LogOut size={16}/> Sign out</button></div></header><section className="workspace-content"><span className="eyebrow">IDENTITY & ORGANIZATION ACCESS</span><h1>Your legal workspace</h1><p className="muted">Choose an organization you belong to, or create a new workspace. Membership is resolved by the server.</p>{session.memberships.length ? <div className="org-grid">{session.memberships.map(org=><button className="org-card" key={org.id} onClick={()=>setActiveOrg(org)}><Building2/><b>{org.name}</b><small>{org.role.replaceAll("_"," ")}</small></button>)}</div> : <p className="empty-state">You do not belong to an active organization yet.</p>}{activeOrg && <div className="selected-org"><b>{activeOrg.name}</b><span>Selected workspace · {activeOrg.role}</span><p>Organization membership establishes the workspace boundary; each confidential matter still requires an explicit matter-specific access grant.</p><MatterWorkspace key={activeOrg.id} organizationId={activeOrg.id} role={activeOrg.role} /></div>}<form className="create-org" onSubmit={createWorkspace}><h2>Create an organization</h2><label>Organization or firm name<input required minLength={2} maxLength={120} value={orgName} onChange={e=>setOrgName(e.target.value)} placeholder="e.g. Atlas Counsel"/></label>{error && <p className="error">{error}</p>}<button className="primary">Create workspace</button></form></section></main>;
}
export default App;
