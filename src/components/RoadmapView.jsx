import React from 'react';
import { 
  CheckCircle2, 
  ArrowRight, 
  BookOpen, 
  Sparkles,
  MapPin
} from 'lucide-react';

export default function RoadmapView({ checklistData, progressState, setActiveTab }) {
  if (!checklistData) return null;

  const itemsState = progressState.items || {};

  const phases = checklistData.phases || [];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <span className="badge badge-golden"><Sparkles size={12} /> Sequential Preparation Roadmap</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>From Fundamentals to Senior Architect</span>
        </div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>9-Phase Master Preparation Roadmap</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '800px' }}>
          Follow this proven 9-phase sequence recommended for Senior AI Engineer interviews. Complete foundational software engineering and math before tackling advanced LLM orchestration and system design.
        </p>
      </div>

      {/* 9-Phase Vertical Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative' }}>
        
        {phases.map((phase, idx) => {
          // Calculate phase completion stats
          let totalCount = 0;
          let masteredCount = 0;
          const sectionList = [];

          (checklistData.sections || []).forEach(sec => {
            if (sec.phase === phase.id) {
              sectionList.push(sec);
              const countItems = (arr) => {
                arr.forEach(it => {
                  totalCount++;
                  const s = itemsState[it.id];
                  if (s && (s.status === 'mastered' || s.checked)) masteredCount++;
                });
              };

              countItems(sec.items || []);
              (sec.subsections || []).forEach(sub => {
                countItems(sub.items || []);
                (sub.content || []).forEach(c => {
                  if (c.items) countItems(c.items);
                });
              });
            }
          });

          const percent = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;
          const isComplete = percent === 100;
          const isInProgress = percent > 0 && percent < 100;

          return (
            <div 
              key={phase.id} 
              className="glass-panel" 
              style={{ 
                padding: '24px', 
                borderLeft: `4px solid ${isComplete ? '#10b981' : isInProgress ? '#06b6d4' : 'var(--border-color)'}` 
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ 
                    width: '42px', 
                    height: '42px', 
                    borderRadius: '50%', 
                    background: isComplete ? 'rgba(16, 185, 129, 0.2)' : isInProgress ? 'rgba(6, 182, 212, 0.2)' : 'var(--bg-tertiary)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    color: isComplete ? '#34d399' : isInProgress ? 'var(--accent-cyan)' : 'var(--text-muted)'
                  }}>
                    {phase.id}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem' }}>{phase.name}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sectionList.length} Sections • {totalCount} Topics</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: isComplete ? '#34d399' : 'var(--accent-cyan)' }}>
                      {percent}% Completed
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{masteredCount} / {totalCount} Topics</span>
                  </div>

                  <button 
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    onClick={() => setActiveTab('tracker')}
                  >
                    View Topics <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="progress-track" style={{ marginBottom: '16px' }}>
                <div className="progress-fill" style={{ width: `${percent}%` }} />
              </div>

              {/* Sections Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {sectionList.map(sec => (
                  <div 
                    key={sec.id}
                    className="glass-card"
                    style={{ padding: '8px 12px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <span className={`badge ${
                      sec.tier === 'Golden 20' ? 'badge-golden' :
                      sec.tier === 'Tier 1' ? 'badge-tier1' : 'badge-tier2'
                    }`}>
                      {sec.tier}
                    </span>
                    <span>{sec.num}. {sec.title}</span>
                  </div>
                ))}
              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}
