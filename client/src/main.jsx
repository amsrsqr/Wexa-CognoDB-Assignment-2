import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, Network, BriefcaseBusiness, MapPin, Sparkles, Database, AlertTriangle, ArrowRight, Users, Code2, RefreshCw } from 'lucide-react';
import './styles.css';

const API = 'https://wexa-cognodb-assignment-2.onrender.com/api';

async function api(path) {
  const response = await fetch(`${API}${path}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || 'Request failed');
  return data;
}

function App() {
  const [candidates, setCandidates] = useState([]); const [selected, setSelected] = useState(null);
  const [overview, setOverview] = useState(null); const [connections, setConnections] = useState([]); const [network, setNetwork] = useState([]);
  const [search, setSearch] = useState(''); const [loading, setLoading] = useState(true); const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState(''); const [db, setDb] = useState('checking');

  const loadCandidates = async (q = '') => { setLoading(true); setError(''); try { const rows = await api(`/candidates?search=${encodeURIComponent(q)}`); setCandidates(rows); if (!selected && rows[0]) setSelected(rows[0].id); } catch (e) { setError(e.message) } finally { setLoading(false) } };
  useEffect(() => { loadCandidates(); api('/health').then(() => setDb('connected')).catch(() => setDb('offline')); }, []);
  useEffect(() => { if (!selected) return; setDetailLoading(true); Promise.all([api(`/candidates/${selected}`), api(`/candidates/${selected}/connections`), api(`/candidates/${selected}/network`)]).then(([o, c, n]) => { setOverview(o); setConnections(c); setNetwork(n) }).catch(e => setError(e.message)).finally(() => setDetailLoading(false)); }, [selected]);

  const stats = useMemo(() => ({ skills: overview?.skills?.length || 0, projects: overview?.projects?.length || 0, companies: overview?.companies?.length || 0, connections: connections.length }), [overview, connections]);

  return <div className="app">
    <header className="topbar"><div className="brand"><div className="brandIcon"><Network size={21} /></div><div><div className="brandName">SkillGraph</div><div className="brandSub">Career relationship explorer</div></div></div><div className={`dbStatus ${db}`}><span className="dot" />{db === 'connected' ? 'CognoDB connected' : db === 'offline' ? 'Database unavailable' : 'Checking database…'}</div></header>
    <main className="layout">
      <aside className="sidebar">
        <div className="sideTitle">People</div><div className="search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadCandidates(search)} placeholder="Search candidates" /></div>
        <button className="searchBtn" onClick={() => loadCandidates(search)}><Search size={15} /> Search</button>
        <div className="people">{loading ? <div className="empty">Loading candidates…</div> : candidates.length === 0 ? <div className="empty">No candidates found.</div> : candidates.map(c => <button key={c.id} className={`person ${selected === c.id ? 'active' : ''}`} onClick={() => setSelected(c.id)}><div className="avatar">{c.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div><div><strong>{c.name}</strong><span>{c.title}</span></div><ArrowRight size={15} /></button>)}</div>
        <div className="sideFooter"><Database size={15} /> Powered by CognoDB</div>
      </aside>
      <section className="content">
        {error && <div className="error"><AlertTriangle size={17} /><span>{error}</span><button onClick={() => setError('')}>Dismiss</button></div>}
        {detailLoading || !overview ? <div className="loadingPanel"><RefreshCw className="spin" /><span>Exploring the graph…</span></div> : <>
          <div className="hero"><div><div className="eyebrow">CANDIDATE PROFILE</div><h1>{overview.candidate.name}</h1><p>{overview.candidate.title} · {overview.candidate.experience} years experience</p><div className="location"><MapPin size={15} />{overview.candidate.location}</div></div><div className="heroBadge"><Sparkles size={17} /><span>Graph insights</span></div></div>
          <div className="stats"><Stat icon={<Code2 />} value={stats.skills} label="Skills" /><Stat icon={<BriefcaseBusiness />} value={stats.projects} label="Projects" /><Stat icon={<Database />} value={stats.companies} label="Companies" /><Stat icon={<Users />} value={stats.connections} label="Strong connections" /></div>
          <div className="grid">
            <Card title="Skills" subtitle="Capabilities connected to this candidate"><div className="chips">{overview.skills.filter(s => s.id).map(s => <span className="chip" key={s.id}>{s.name}<small>{s.category}</small></span>)}</div></Card>
            <Card title="Project history" subtitle="Projects and organizations connected in the graph"><div className="projects">{overview.projects.filter(p => p.id).map(p => <div className="project" key={p.id}><div className="projectIcon"><BriefcaseBusiness size={17} /></div><div><strong>{p.name}</strong><span>{p.description}</span></div><em>{p.status}</em></div>)}</div></Card>
            <Card wide title="Relationship insights" subtitle="People connected through shared skills and project experience"><div className="connections">{connections.length === 0 ? <div className="empty">No relationship data found.</div> : connections.map(x => <div className="connection" key={x.candidate.id}><div className="avatar">{x.candidate.name.split(' ').map(y => y[0]).join('').slice(0, 2)}</div><div className="connMain"><strong>{x.candidate.name}</strong><span>{x.candidate.title}</span></div><div className="relation"><span>{x.sharedSkills} shared skill{x.sharedSkills === 1 ? '' : 's'}</span><span>{x.sharedProjects} shared project{x.sharedProjects === 1 ? '' : 's'}</span></div><div className="score">{x.connectionScore}<small>score</small></div></div>)}</div></Card>
            <Card title="Graph paths" subtitle="Multi-hop traversal: Candidate → Project → Company → Industry"><div className="paths">{network.map((x, i) => <div className="path" key={i}><span>{overview.candidate.name}</span><ArrowRight size={14} /><span>{x.project.name}</span><ArrowRight size={14} /><span>{x.company.name}</span><ArrowRight size={14} /><span>{x.industry || '—'}</span></div>)}</div></Card>
            <Card title="Why a graph?" subtitle="What this model makes easy"><p className="why">SkillGraph can discover indirect relationships without repeatedly joining many relational tables. For example, it can rank people who share both skills and project history, then traverse onward to companies and industries.</p></Card>
          </div>
        </>}
      </section>
    </main>
  </div>
}
function Stat({ icon, value, label }) { return <div className="stat"><div className="statIcon">{icon}</div><div><strong>{value}</strong><span>{label}</span></div></div> }
function Card({ title, subtitle, children, wide }) { return <div className={`card ${wide ? 'wide' : ''}`}><div className="cardHead"><div><h2>{title}</h2><p>{subtitle}</p></div></div>{children}</div> }
createRoot(document.getElementById('root')).render(<App />);
