import { Activity, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, CheckCircle2, ChevronDown, CircleDollarSign, Clock3, FileText, FolderOpen, Gavel, LayoutDashboard, Plus, Search, ShieldCheck, Users } from "lucide-react";

const matters = [
  { id: "MAT-2026-0142", title: "Northstar acquisition review", client: "Northstar Holdings", type: "Corporate", owner: "A. Morgan", due: "Today · 4:30 PM", status: "In review", tone: "blue" },
  { id: "MAT-2026-0138", title: "Commercial lease renewal", client: "Meridian Properties", type: "Real estate", owner: "J. Patel", due: "Tomorrow", status: "Action needed", tone: "amber" },
  { id: "MAT-2026-0129", title: "Data processing addendum", client: "Brightline Health", type: "Privacy", owner: "S. Chen", due: "Dec 04", status: "On track", tone: "green" }
];

function App() {
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Gavel size={20}/></div><div><strong>LegalMatter</strong><span>LEGAL OPERATIONS</span></div></div>
      <div className="workspace"><div className="workspace-avatar">AC</div><div><b>Atlas Counsel</b><small>Workspace preview</small></div><ChevronDown size={15}/></div>
      <p className="nav-label">WORKSPACE</p>
      <nav>
        <a className="active"><LayoutDashboard/>Overview</a>
        <a><BriefcaseBusiness/>Matters <span className="nav-count">24</span></a>
        <a><FileText/>Contracts</a>
        <a><CalendarDays/>Calendar & deadlines</a>
        <a><FolderOpen/>Documents</a>
        <a><Users/>People & counsel</a>
      </nav>
      <p className="nav-label second">INSIGHTS</p>
      <nav><a><Activity/>Workload analytics</a><a><CircleDollarSign/>Legal spend</a></nav>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={16}/><span><b>Confidential workspace</b><small>Access controls are a future milestone</small></span></div><div className="profile"><div className="avatar">AM</div><span><b>Alex Morgan</b><small>Product preview</small></span><ChevronDown size={15}/></div></div>
    </aside>
    <main className="main">
      <header><div className="crumb">Workspace <span>/</span> Overview</div><div className="header-actions"><button className="icon-button" aria-label="Search"><Search/></button><button className="icon-button" aria-label="Notifications"><Bell/></button><div className="avatar">AM</div></div></header>
      <section className="welcome"><div><p className="eyebrow">MONDAY, NOVEMBER 30, 2026</p><h1>Good morning, Alex</h1><p>Here’s what’s moving across your legal workspace today.</p></div><button className="primary"><Plus size={17}/> New matter intake</button></section>
      <section className="stats">
        <article><div className="stat-top"><span>Active matters</span><BriefcaseBusiness/></div><strong>24</strong><small><span className="positive">+3</span> opened this month</small></article>
        <article><div className="stat-top"><span>Upcoming deadlines</span><Clock3/></div><strong>08</strong><small>Across 6 matters</small></article>
        <article><div className="stat-top"><span>Pending reviews</span><FileText/></div><strong>05</strong><small>2 require attention</small></article>
        <article><div className="stat-top"><span>Budget monitored</span><CircleDollarSign/></div><strong>$184k</strong><small>Illustrative workspace data</small></article>
      </section>
      <section className="content-grid">
        <div className="panel matters-panel"><div className="panel-heading"><div><h2>Priority matters</h2><p>Recent matters that may need your attention</p></div><button className="text-button">View all <ArrowUpRight size={15}/></button></div>
          <div className="table-wrap"><table><thead><tr><th>MATTER</th><th>TYPE</th><th>OWNER</th><th>NEXT DEADLINE</th><th>STATUS</th></tr></thead><tbody>{matters.map(m=><tr key={m.id}><td><b>{m.title}</b><small>{m.id} · {m.client}</small></td><td>{m.type}</td><td>{m.owner}</td><td>{m.due}</td><td><span className={`status ${m.tone}`}>{m.status}</span></td></tr>)}</tbody></table></div>
        </div>
        <div className="panel deadlines"><div className="panel-heading"><div><h2>Upcoming deadlines</h2><p>Keep critical dates in view</p></div><CalendarDays size={18}/></div><div className="deadline-item"><div className="date"><b>30</b><small>NOV</small></div><div><b>Acquisition review comments</b><small>Northstar acquisition · 4:30 PM</small></div><span className="dot urgent"/></div><div className="deadline-item"><div className="date"><b>01</b><small>DEC</small></div><div><b>Lease renewal response</b><small>Meridian Properties · 12:00 PM</small></div><span className="dot warning"/></div><div className="deadline-item"><div className="date"><b>04</b><small>DEC</small></div><div><b>DPA review sign-off</b><small>Brightline Health · 5:00 PM</small></div><span className="dot calm"/></div><button className="calendar-link">Open calendar <ArrowUpRight size={14}/></button></div>
      </section>
      <section className="bottom-grid"><div className="panel activity-panel"><div className="panel-heading"><div><h2>Workspace activity</h2><p>A sample of recent operational updates</p></div><Activity size={18}/></div><div className="activity-row"><div className="activity-icon"><CheckCircle2/></div><div><b>Review marked ready for approval</b><small>Northstar acquisition · 32 minutes ago</small></div></div><div className="activity-row"><div className="activity-icon"><FileText/></div><div><b>Contract metadata updated</b><small>Meridian Properties · 2 hours ago</small></div></div></div><div className="notice"><ShieldCheck size={19}/><div><b>Built for careful legal operations</b><p>This foundation uses sample interface data only. Matter permissions, ethical walls, privileged document controls and audit history must be implemented and validated in later milestones.</p></div></div></section>
      <footer>LegalMatter · Enterprise legal operations <span>Foundation preview · Not for handling confidential matter data</span></footer>
    </main>
  </div>;
}
export default App;