import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Shuffle,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Cpu,
  Network,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';

const GROUP_META = {
  aiQuestions: { icon: Cpu, color: 'var(--accent-cyan)' },
  designQuestions: { icon: Network, color: 'var(--accent-purple)' },
  distributedQuestions: { icon: Sparkles, color: 'var(--accent-amber)' },
  leadQuestions: { icon: Users, color: 'var(--accent-emerald)' }
};

export default function InterviewsView({ checklistData, progressState, updateProgressState }) {
  const [spotlightQuestion, setSpotlightQuestion] = useState(null);

  const interviewPrep = checklistData?.interviewPrep || { rounds: [], questionGroups: {}, readinessItems: [] };
  const questionsState = progressState.questions || {};
  const readinessState = progressState.readiness || {};

  const groups = Object.values(interviewPrep.questionGroups || {});
  const allQuestions = groups.flatMap(g => g.items.map(item => ({ ...item, groupLabel: g.label })));
  const readinessItems = interviewPrep.readinessItems || [];

  const doneQuestions = allQuestions.filter(q => questionsState[q.id]).length;
  const doneReadiness = readinessItems.filter(r => readinessState[r.id]).length;
  const totalCount = allQuestions.length + readinessItems.length;
  const totalPct = totalCount > 0 ? Math.round(((doneQuestions + doneReadiness) / totalCount) * 100) : 0;

  const toggleQuestion = (qId) => {
    const nextVal = !questionsState[qId];
    updateProgressState(prev => ({
      ...prev,
      questions: {
        ...(prev.questions || {}),
        [qId]: nextVal
      }
    }));
  };

  const toggleReadiness = (rId) => {
    const nextVal = !readinessState[rId];
    updateProgressState(prev => ({
      ...prev,
      readiness: {
        ...(prev.readiness || {}),
        [rId]: nextVal
      }
    }));
    if (nextVal && doneReadiness + 1 === readinessItems.length) {
      confetti({ particleCount: 50, spread: 75, origin: { y: 0.65 } });
    }
  };

  const pickRandomQuestion = () => {
    const unpracticed = allQuestions.filter(q => !questionsState[q.id]);
    const pool = unpracticed.length > 0 ? unpracticed : allQuestions;
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setSpotlightQuestion(picked);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>

      {/* Header Banner */}
      <section
        className="glass-panel"
        style={{
          padding: '24px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-golden"><Briefcase size={12} /> Senior / Staff Interview System</span>
            <span className="badge badge-cyan">{totalPct}% Ready</span>
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '4px' }}>Interview Preparation Hub</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Drill {allQuestions.length} core questions across AI, System Design, Distributed Systems, and Leadership + {readinessItems.length} readiness gates.
          </p>
        </div>

        <button className="btn btn-primary" onClick={pickRandomQuestion}>
          <Shuffle size={16} /> Random Mock Question
        </button>
      </section>

      {/* Spotlight Mock Question */}
      {spotlightQuestion && (
        <section
          className="glass-panel animate-fade-in"
          style={{
            padding: '22px 26px',
            border: '1px solid var(--border-glow)',
            background: 'linear-gradient(125deg, rgba(20, 32, 66, 0.92), rgba(14, 34, 48, 0.9))'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <span className="badge badge-cyan"><MessageSquare size={12} /> Mock Spotlight · {spotlightQuestion.groupLabel}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className={`btn ${questionsState[spotlightQuestion.id] ? 'btn-emerald' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                onClick={() => toggleQuestion(spotlightQuestion.id)}
              >
                <CheckCircle2 size={14} />
                {questionsState[spotlightQuestion.id] ? 'Practiced' : 'Mark Practiced'}
              </button>
              <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={pickRandomQuestion}>
                Next Question
              </button>
            </div>
          </div>
          <h3 style={{ fontSize: '1.25rem', lineHeight: 1.4 }}>{spotlightQuestion.text}</h3>
        </section>
      )}

      {/* 6-Round Interview Sequence */}
      <section className="glass-panel" style={{ padding: '22px 26px' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '14px' }}>Typical 6-Round Interview Sequence</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          {interviewPrep.rounds.map((round, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--accent-cyan-light)', marginBottom: '5px' }}>
                {round.title}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{round.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Question Banks */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '18px' }}>
        {groups.map(group => {
          const meta = GROUP_META[group.id] || { icon: MessageSquare, color: 'var(--accent-cyan)' };
          const Icon = meta.icon;
          const done = group.items.filter(q => questionsState[q.id]).length;

          return (
            <div key={group.id} className="glass-panel" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <Icon size={18} color={meta.color} />
                  <h3 style={{ fontSize: '1.1rem' }}>{group.label}</h3>
                </div>
                <span className="badge badge-cyan">{done} / {group.items.length}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {group.items.map(q => {
                  const checked = !!questionsState[q.id];
                  return (
                    <label
                      key={q.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: checked ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.025)',
                        border: `1px solid ${checked ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        fontSize: '0.86rem',
                        color: checked ? '#a7f3d0' : 'var(--text-main)',
                        transition: 'var(--transition)'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleQuestion(q.id)}
                        style={{ accentColor: 'var(--accent-emerald)', width: '16px', height: '16px', marginTop: '3px', flexShrink: 0 }}
                      />
                      <span style={{ textDecoration: checked ? 'line-through' : 'none' }}>{q.text}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Interview Readiness Checklist */}
      <section className="glass-panel" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <ShieldCheck size={20} color="var(--accent-emerald)" />
            <h2 style={{ fontSize: '1.25rem' }}>Interview Readiness Checklist</h2>
          </div>
          <span className={`badge ${doneReadiness === readinessItems.length ? 'badge-emerald' : 'badge-golden'}`}>
            {doneReadiness} / {readinessItems.length} Verified
          </span>
        </div>

        <div className="progress-track" style={{ height: '7px', marginBottom: '16px' }}>
          <div
            className="progress-fill progress-fill-emerald"
            style={{ width: `${readinessItems.length > 0 ? Math.round((doneReadiness / readinessItems.length) * 100) : 0}%` }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '10px' }}>
          {readinessItems.map(item => {
            const checked = !!readinessState[item.id];
            return (
              <label
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  background: checked ? 'rgba(16, 185, 129, 0.09)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${checked ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-color)'}`,
                  cursor: 'pointer',
                  fontSize: '0.86rem',
                  color: checked ? '#6ee7b7' : 'var(--text-main)'
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleReadiness(item.id)}
                  style={{ accentColor: 'var(--accent-emerald)', width: '16px', height: '16px', marginTop: '3px', flexShrink: 0 }}
                />
                <span>{item.text}</span>
              </label>
            );
          })}
        </div>
      </section>

    </div>
  );
}
