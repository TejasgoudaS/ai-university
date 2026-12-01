import React from 'react';
import {
  CheckCircle2,
  Rocket,
  Briefcase,
  ArrowRight,
  Brain,
  Bot,
  Globe,
  Calendar,
  Sparkles,
  Target,
  Clock,
  AlertCircle,
  RotateCcw,
  Layers
} from 'lucide-react';

export default function DashboardOverview({
  checklistData,
  progressState,
  setActiveTab,
  navigateToPhase,
  updateProgressState
}) {
  if (!checklistData) return null;

  const itemsState = progressState.items || {};
  const projectsState = progressState.projects || {};
  const questionsState = progressState.questions || {};
  const readinessState = progressState.readiness || {};
  const weeklyChecks = progressState.weeklyChecks || {};

  const totalItems = checklistData.totalItemsCount || 1;
  let masteredCount = 0;
  let inProgressCount = 0;
  let revisionNeededCount = 0;

  (checklistData.sections || []).forEach(sec => {
    (sec.items || []).forEach(it => {
      const s = itemsState[it.id];
      if (!s) return;
      if (s.status === 'mastered' || s.checked) masteredCount++;
      else if (s.status === 'in_progress') inProgressCount++;
      else if (s.status === 'revision_needed') revisionNeededCount++;
    });
  });

  const overallPercentage = Math.round((masteredCount / totalItems) * 100);

  // Phase Metrics
  const phaseStats = (checklistData.phases || []).map(phase => {
    const sec = (checklistData.sections || []).find(s => s.phase === phase.id);
    const items = sec ? sec.items || [] : [];
    const total = items.length;
    let mastered = 0;
    let inProgress = 0;
    items.forEach(it => {
      const s = itemsState[it.id];
      if (s && (s.status === 'mastered' || s.checked)) mastered++;
      else if (s && s.status === 'in_progress') inProgress++;
    });
    const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return { ...phase, total, mastered, inProgress, percent, items };
  });

  const completedPhasesCount = phaseStats.filter(p => p.total > 0 && p.mastered === p.total).length;
  const activePhase = phaseStats.find(p => p.mastered < p.total) || phaseStats[0];

  // Projects Metrics
  const projectsList = checklistData.projects || [];
  const completedProjectsCount = projectsList.filter(p => projectsState[p.id]?.completed).length;

  // Interview Readiness Metrics
  const questionGroups = checklistData.interviewPrep?.questionGroups || {};
  const allQuestions = Object.values(questionGroups).flatMap(g => g.items || []);
  const readinessItems = checklistData.interviewPrep?.readinessItems || [];
  const totalInterviewItems = allQuestions.length + readinessItems.length;
  const completedQuestions = allQuestions.filter(q => questionsState[q.id]).length;
  const completedReadiness = readinessItems.filter(r => readinessState[r.id]).length;
  const interviewPct = totalInterviewItems > 0
    ? Math.round(((completedQuestions + completedReadiness) / totalInterviewItems) * 100)
    : 0;

  // Next Recommended Topics from active phase
  const nextTopics = [];
  for (const p of phaseStats) {
    for (const it of p.items) {
      const s = itemsState[it.id];
      if (!s || (s.status !== 'mastered' && !s.checked)) {
        nextTopics.push({ ...it, phaseId: p.id, phaseTitle: p.shortTitle });
        if (nextTopics.length >= 5) break;
      }
    }
    if (nextTopics.length >= 5) break;
  }

  // SVG Radial Ring geometry
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (overallPercentage / 100) * ringCircumference;

  const toggleDay = (day) => {
    updateProgressState(prev => ({
      ...prev,
      weeklyChecks: {
        ...(prev.weeklyChecks || {}),
        [day]: !(prev.weeklyChecks || {})[day]
      }
    }));
  };

  const resetWeek = () => {
    updateProgressState(prev => ({ ...prev, weeklyChecks: {} }));
  };

  const weeklyPlan = checklistData.weeklyPlan || [];
  const weeklyDoneCount = weeklyPlan.filter(w => weeklyChecks[w.day]).length;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Hero Mission Control Banner */}
      <section
        className="glass-panel"
        style={{
          padding: '28px 32px',
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(17, 17, 21, 1) 100%)',
          border: '1px solid var(--border-strong)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '28px',
          flexWrap: 'wrap',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ flex: '1 1 520px', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
            <span className="badge badge-cyan"><Sparkles size={12} /> 2026 Engineering Blueprint</span>
            <span className="badge badge-purple">8 Phases · 59 Topics · 5 Projects</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.35rem)', lineHeight: 1.12, marginBottom: '10px' }}>
            AI Systems + Agentic AI + Distributed Systems
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '700px', marginBottom: '18px' }}>
            Track every phase, master sub-concepts, ship 5 production portfolio platforms, and drill 27 senior/staff interview questions.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {activePhase && (
              <button className="btn btn-primary" onClick={() => navigateToPhase(activePhase.id)}>
                Continue Phase {activePhase.id}: {activePhase.shortTitle} <ArrowRight size={16} />
              </button>
            )}
            <button className="btn btn-secondary" onClick={() => setActiveTab('roadmap')}>
              <Rocket size={15} /> Portfolio Projects ({completedProjectsCount}/{projectsList.length})
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveTab('interviews')}>
              <Briefcase size={15} /> Interview Prep ({interviewPct}%)
            </button>
          </div>
        </div>

        {/* Radial Mastery Ring */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            padding: '16px 22px',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(6, 9, 19, 0.55)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            zIndex: 1
          }}
        >
          <div style={{ position: 'relative', width: '124px', height: '124px' }}>
            <svg width="124" height="124" style={{ transform: 'rotate(-90deg)' }}>
              <defs>
                <linearGradient id="masteryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="55%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <circle
                cx="62"
                cy="62"
                r={ringRadius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="10"
              />
              <circle
                cx="62"
                cy="62"
                r={ringRadius}
                fill="none"
                stroke="url(#masteryGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 0.7s ease' }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <span style={{ fontSize: '1.65rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                {overallPercentage}%
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Mastery
              </span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Topics Completed</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '6px' }}>
              {masteredCount} <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>/ {totalItems}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              <span style={{ color: '#fde047' }}>● {inProgressCount} In Progress</span>
              <span style={{ color: '#fda4af' }}>● {revisionNeededCount} Needs Revision</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid-metrics">
        <div className="glass-card" style={{ padding: '20px', cursor: 'pointer' }} onClick={() => setActiveTab('tracker')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Curriculum Topics</span>
            <CheckCircle2 size={18} color="#34d399" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'var(--font-heading)', marginBottom: '6px' }}>
            {masteredCount} <span style={{ fontSize: '1rem', color: 'var(--text-dim)', fontWeight: 500 }}>/ {totalItems}</span>
          </div>
          <div className="progress-track" style={{ height: '6px', marginBottom: '8px' }}>
            <div className="progress-fill progress-fill-emerald" style={{ width: `${overallPercentage}%` }} />
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {totalItems - masteredCount} topics remaining
          </span>
        </div>

        <div className="glass-card" style={{ padding: '20px', cursor: 'pointer' }} onClick={() => setActiveTab('tracker')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Phases Completed</span>
            <Layers size={18} color="#22d3ee" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'var(--font-heading)', marginBottom: '6px' }}>
            {completedPhasesCount} <span style={{ fontSize: '1rem', color: 'var(--text-dim)', fontWeight: 500 }}>/ {phaseStats.length}</span>
          </div>
          <div className="progress-track" style={{ height: '6px', marginBottom: '8px' }}>
            <div className="progress-fill" style={{ width: `${Math.round((completedPhasesCount / Math.max(1, phaseStats.length)) * 100)}%` }} />
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Active: Phase {activePhase?.id || 1} ({activePhase?.percent || 0}%)
          </span>
        </div>

        <div className="glass-card" style={{ padding: '20px', cursor: 'pointer' }} onClick={() => setActiveTab('roadmap')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Portfolio Projects</span>
            <Rocket size={18} color="#a855f7" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'var(--font-heading)', marginBottom: '6px' }}>
            {completedProjectsCount} <span style={{ fontSize: '1rem', color: 'var(--text-dim)', fontWeight: 500 }}>/ {projectsList.length}</span>
          </div>
          <div className="progress-track" style={{ height: '6px', marginBottom: '8px' }}>
            <div className="progress-fill" style={{ width: `${Math.round((completedProjectsCount / Math.max(1, projectsList.length)) * 100)}%` }} />
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Production platforms & capstone
          </span>
        </div>

        <div className="glass-card" style={{ padding: '20px', cursor: 'pointer' }} onClick={() => setActiveTab('interviews')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Interview Readiness</span>
            <Target size={18} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'var(--font-heading)', marginBottom: '6px' }}>
            {interviewPct}%
          </div>
          <div className="progress-track" style={{ height: '6px', marginBottom: '8px' }}>
            <div className="progress-fill" style={{ width: `${interviewPct}%` }} />
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {completedQuestions}/{allQuestions.length} Qs · {completedReadiness}/{readinessItems.length} checks
          </span>
        </div>
      </section>

      {/* Target Engineering Profile */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px', borderTop: '2px solid var(--accent-cyan)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Brain size={20} color="var(--accent-cyan)" />
            <h3 style={{ fontSize: '1.05rem' }}>AI Systems</h3>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            LLM application architecture, inference, serving, LLMOps, evaluation, security and cost/performance engineering.
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderTop: '2px solid var(--accent-purple)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Bot size={20} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.05rem' }}>Agentic AI</h3>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Stateful agents, planning, tool use, MCP, multi-agent coordination, durable execution and human oversight.
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderTop: '2px solid var(--accent-emerald)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Globe size={20} color="var(--accent-emerald)" />
            <h3 style={{ fontSize: '1.05rem' }}>Distributed Systems</h3>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Concurrency, messaging, consistency, fault tolerance, microservices, Kubernetes and cloud-native operations.
          </p>
        </div>
      </section>

      {/* 8-Phase Mastery Matrix */}
      <section className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>8-Phase Mastery Matrix</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Click any phase to jump directly into its topics and sub-concept checklist
            </p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigateToPhase('all')}>
            View All 59 Topics <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
          {phaseStats.map(phase => {
            const isComplete = phase.total > 0 && phase.mastered === phase.total;
            return (
              <div
                key={phase.id}
                className="glass-card"
                onClick={() => navigateToPhase(phase.id)}
                style={{
                  padding: '16px 18px',
                  cursor: 'pointer',
                  borderLeft: `3px solid ${isComplete ? 'var(--accent-emerald)' : phase.percent > 0 ? 'var(--accent-cyan)' : 'var(--border-strong)'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--accent-cyan-light)', fontWeight: 600 }}>
                    {phase.time.split('·')[0].trim()}
                  </span>
                  <span className={`badge ${isComplete ? 'badge-emerald' : 'badge-cyan'}`}>
                    {phase.mastered}/{phase.total}
                  </span>
                </div>
                <h4 style={{ fontSize: '0.98rem', marginBottom: '10px', lineHeight: 1.3 }}>
                  {phase.id}. {phase.shortTitle}
                </h4>
                <div className="progress-track" style={{ height: '6px', marginBottom: '6px' }}>
                  <div
                    className={`progress-fill ${isComplete ? 'progress-fill-emerald' : ''}`}
                    style={{ width: `${phase.percent}%` }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  <span>{phase.percent}% complete</span>
                  <span>{phase.inProgress > 0 ? `${phase.inProgress} active` : 'Open →'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Weekly Execution Plan + Next Up Topics */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Weekly Plan */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} color="var(--accent-cyan)" />
              <h3 style={{ fontSize: '1.1rem' }}>Weekly Execution Plan</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-cyan">{weeklyDoneCount}/{weeklyPlan.length} days</span>
              <button className="btn-icon" onClick={resetWeek} title="Reset weekly checks">
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {weeklyPlan.map(row => {
              const checked = !!weeklyChecks[row.day];
              return (
                <div
                  key={row.day}
                  onClick={() => toggleDay(row.day)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: checked ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid ${checked ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      style={{ accentColor: 'var(--accent-emerald)', width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600, color: checked ? '#6ee7b7' : 'var(--text-main)' }}>
                        {row.day}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{row.focus}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--accent-cyan-light)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {row.target}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Up Recommended Topics */}
        <div className="glass-panel" style={{ padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="var(--accent-amber)" />
                <h3 style={{ fontSize: '1.1rem' }}>Up Next in Your Roadmap</h3>
              </div>
              <span className="badge badge-golden">Focus Queue</span>
            </div>

            {nextTopics.length === 0 ? (
              <div className="callout-emerald">
                All 59 topics are mastered! Focus on shipping your remaining Portfolio Projects and drilling Interview Prep.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {nextTopics.map(topic => {
                  const s = itemsState[topic.id]?.status || 'not_started';
                  return (
                    <div
                      key={topic.id}
                      className="glass-card"
                      onClick={() => navigateToPhase(topic.phaseId)}
                      style={{ padding: '12px 14px', cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.74rem', color: 'var(--accent-cyan-light)', fontWeight: 600 }}>
                          Phase {topic.phaseId} · {topic.phaseTitle}
                        </span>
                        <span className={`status-pill status-${s}`} style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                          {s === 'in_progress' ? 'In Progress' : s === 'revision_needed' ? 'Revision' : 'Up Next'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '4px' }}>{topic.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {topic.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="callout-emerald" style={{ marginTop: '16px' }}>
            <strong>Completion Rule:</strong> Tick a topic as Mastered only when you can explain it without notes, write a small implementation, identify failure modes, and discuss production trade-offs.
          </div>
        </div>
      </section>

    </div>
  );
}
