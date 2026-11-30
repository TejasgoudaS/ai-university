import React from 'react';
import {
  Rocket,
  CheckCircle2,
  ArrowRight,
  Award,
  TrendingUp,
  ExternalLink,
  Layers,
  Sparkles,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function RoadmapView({ checklistData, progressState, updateProgressState, navigateToPhase }) {
  if (!checklistData) return null;

  const itemsState = progressState.items || {};
  const projectsState = progressState.projects || {};
  const certsState = progressState.certifications || {};

  const projects = checklistData.projects || [];
  const phases = checklistData.phases || [];
  const sections = checklistData.sections || [];
  const hiring = checklistData.hiring || { skillClusters: [], targetRoles: [] };
  const certifications = checklistData.certifications || [];
  const sources = checklistData.sources || [];

  const toggleProjectCompleted = (projId) => {
    const currentlyDone = !!projectsState[projId]?.completed;
    updateProgressState(prev => ({
      ...prev,
      projects: {
        ...(prev.projects || {}),
        [projId]: {
          ...(prev.projects?.[projId] || {}),
          completed: !currentlyDone
        }
      }
    }));
    if (!currentlyDone) {
      confetti({ particleCount: 45, spread: 70, origin: { y: 0.65 } });
    }
  };

  const toggleProjectCapability = (projId, capIdx) => {
    const existingProj = projectsState[projId] || {};
    const existingCaps = existingProj.capabilities || {};
    updateProgressState(prev => ({
      ...prev,
      projects: {
        ...(prev.projects || {}),
        [projId]: {
          ...existingProj,
          capabilities: {
            ...existingCaps,
            [capIdx]: !existingCaps[capIdx]
          }
        }
      }
    }));
  };

  const cycleCertStatus = (certId) => {
    const order = ['planned', 'in_progress', 'earned'];
    const current = certsState[certId] || 'planned';
    const next = order[(order.indexOf(current) + 1) % order.length];
    updateProgressState(prev => ({
      ...prev,
      certifications: {
        ...(prev.certifications || {}),
        [certId]: next
      }
    }));
    if (next === 'earned') {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
    }
  };

  const completedProjects = projects.filter(p => projectsState[p.id]?.completed).length;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

      {/* Portfolio Projects Section */}
      <section>
        <div className="glass-panel" style={{ padding: '24px 28px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-purple"><Rocket size={12} /> Proof of Work</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>5 Production-Grade Platforms</span>
            </div>
            <h1 style={{ fontSize: '1.65rem', marginBottom: '4px' }}>Portfolio Projects Tracker</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Build these five systems incrementally and check off each must-have capability as you ship.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-cyan-light)' }}>
              {completedProjects} / {projects.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Projects Shipped</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {projects.map(proj => {
            const pState = projectsState[proj.id] || {};
            const isDone = !!pState.completed;
            const caps = proj.capabilities || [];
            const builtCaps = caps.filter((_, idx) => !!pState.capabilities?.[idx]).length;
            const capPct = caps.length > 0 ? Math.round((builtCaps / caps.length) * 100) : 0;

            return (
              <article
                key={proj.id}
                className="glass-panel"
                style={{
                  padding: '22px 26px',
                  borderLeft: `4px solid ${isDone ? 'var(--accent-emerald)' : builtCaps > 0 ? 'var(--accent-cyan)' : 'var(--border-strong)'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <div style={{ flex: '1 1 420px' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '6px', color: isDone ? '#6ee7b7' : 'var(--text-main)' }}>
                      {proj.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{proj.description}</p>
                  </div>

                  <button
                    className={`btn ${isDone ? 'btn-emerald' : 'btn-secondary'}`}
                    onClick={() => toggleProjectCompleted(proj.id)}
                  >
                    <CheckCircle2 size={16} />
                    {isDone ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                {/* Tech Stack Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '14px' }}>
                  {proj.stack.map(tech => (
                    <span key={tech} className="badge badge-cyan" style={{ textTransform: 'none', fontWeight: 600 }}>
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Must-have Capabilities Checklist */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Must-Have Capabilities</span>
                    <span>{builtCaps} / {caps.length} built ({capPct}%)</span>
                  </div>
                  <div className="progress-track" style={{ height: '5px', marginBottom: '10px' }}>
                    <div className={`progress-fill ${isDone ? 'progress-fill-emerald' : ''}`} style={{ width: `${capPct}%` }} />
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                    {caps.map((cap, cIdx) => {
                      const checked = !!pState.capabilities?.[cIdx];
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          className={`concept-chip ${checked ? 'checked' : ''}`}
                          onClick={() => toggleProjectCapability(proj.id, cIdx)}
                        >
                          {checked && <Check size={12} />}
                          {cap}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="callout-emerald">
                  <strong>Interview Value:</strong> {proj.interviewValue}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 8-Phase 2-Month Intensive Roadmap */}
      <section>
        <div className="glass-panel" style={{ padding: '22px 28px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-cyan"><Layers size={12} /> 2-Month Intensive Sprint</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>8-Week Engineering Timeline (1 Phase / Week)</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Full-time 2-month sprint: complete 1 phase per week and ship its deliverable before advancing.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
          {phases.map(phase => {
            const sec = sections.find(s => s.phase === phase.id);
            const items = sec?.items || [];
            const mastered = items.filter(it => {
              const s = itemsState[it.id];
              return s && (s.status === 'mastered' || s.checked);
            }).length;
            const pct = items.length > 0 ? Math.round((mastered / items.length) * 100) : 0;
            const isComplete = items.length > 0 && mastered === items.length;

            return (
              <div
                key={phase.id}
                className="glass-panel"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                  borderTop: `3px solid ${isComplete ? 'var(--accent-emerald)' : pct > 0 ? 'var(--accent-cyan)' : 'var(--border-strong)'}`
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--accent-cyan-light)', fontWeight: 600 }}>{phase.time}</span>
                    <span className={`badge ${isComplete ? 'badge-emerald' : 'badge-cyan'}`}>{pct}%</span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '6px' }}>{phase.name}</h3>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{phase.goal}</p>
                  <div className="progress-track" style={{ height: '6px', marginBottom: '10px' }}>
                    <div className={`progress-fill ${isComplete ? 'progress-fill-emerald' : ''}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#a7f3d0', background: 'rgba(16,185,129,0.08)', padding: '8px 10px', borderRadius: '8px' }}>
                    <strong>Deliverable:</strong> {phase.deliverable}
                  </div>
                </div>

                <button className="btn btn-secondary" onClick={() => navigateToPhase(phase.id)} style={{ width: '100%' }}>
                  Open {items.length} Topics <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Industry Hiring Signals + Target Roles */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <TrendingUp size={18} color="var(--accent-cyan)" />
            <h3 style={{ fontSize: '1.15rem' }}>Recurring Industry Skill Clusters</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {hiring.skillClusters.map(sc => (
              <div key={sc.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '5px' }}>
                  <span>{sc.name}</span>
                  <span style={{ color: sc.level === 'Core' ? 'var(--accent-cyan-light)' : 'var(--accent-amber)', fontWeight: 700 }}>
                    {sc.level}
                  </span>
                </div>
                <div className="progress-track" style={{ height: '7px' }}>
                  <div className="progress-fill" style={{ width: `${sc.weight}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Sparkles size={18} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.15rem' }}>Target Engineering Roles</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {hiring.targetRoles.map(role => (
              <div key={role.title} className="glass-card" style={{ padding: '14px' }}>
                <h4 style={{ fontSize: '0.94rem', marginBottom: '6px' }}>{role.title}</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{role.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {role.tags.map(t => (
                    <span key={t} className="badge badge-tier2" style={{ fontSize: '0.68rem', textTransform: 'none' }}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications & Sources */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Award size={18} color="var(--accent-amber)" />
            <h3 style={{ fontSize: '1.15rem' }}>Certification Strategy</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {certifications.map(cert => {
              const status = certsState[cert.id] || 'planned';
              return (
                <div
                  key={cert.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{cert.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cert.reason}</div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--accent-amber)' }}>Priority: {cert.priority}</span>
                  </div>
                  <button
                    className={`status-pill ${
                      status === 'earned' ? 'status-mastered' : status === 'in_progress' ? 'status-in_progress' : 'status-not_started'
                    }`}
                    onClick={() => cycleCertStatus(cert.id)}
                    title="Click to cycle status"
                  >
                    {status === 'earned' ? 'Earned' : status === 'in_progress' ? 'In Progress' : 'Planned'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <ExternalLink size={18} color="var(--accent-cyan)" />
            <h3 style={{ fontSize: '1.15rem' }}>Industry Research Sources</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sources.map((src, idx) => (
              <a
                key={idx}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card"
                style={{ padding: '12px 14px', textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--accent-cyan-light)' }}>{src.title}</span>
                  <ExternalLink size={13} color="var(--text-muted)" />
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{src.summary}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
