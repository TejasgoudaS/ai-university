import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Award, 
  Target, 
  TrendingUp, 
  ArrowRight,
  BookOpen,
  Sparkles,
  Zap,
  ShieldCheck,
  Compass
} from 'lucide-react';

export default function DashboardOverview({ checklistData, progressState, setActiveTab, onSelectItem }) {
  if (!checklistData) return null;

  const totalItems = checklistData.totalItemsCount || 1;
  const itemsState = progressState.items || {};

  let masteredCount = 0;
  let inProgressCount = 0;
  let revisionNeededCount = 0;

  Object.values(itemsState).forEach(item => {
    if (item.status === 'mastered' || item.checked) masteredCount++;
    else if (item.status === 'in_progress') inProgressCount++;
    else if (item.status === 'revision_needed') revisionNeededCount++;
  });

  const notStartedCount = Math.max(0, totalItems - masteredCount - inProgressCount - revisionNeededCount);
  const overallPercentage = Math.round((masteredCount / totalItems) * 100);

  // Phase Metrics
  const phaseStats = (checklistData.phases || []).map(phase => {
    let phaseTotal = 0;
    let phaseMastered = 0;

    (checklistData.sections || []).forEach(sec => {
      if (sec.phase === phase.id) {
        const collectItemIds = (arr) => {
          arr.forEach(it => {
            phaseTotal++;
            const s = itemsState[it.id];
            if (s && (s.status === 'mastered' || s.checked)) phaseMastered++;
          });
        };

        collectItemIds(sec.items || []);
        (sec.subsections || []).forEach(sub => {
          collectItemIds(sub.items || []);
          (sub.content || []).forEach(c => {
            if (c.items) collectItemIds(c.items);
          });
        });
      }
    });

    const percent = phaseTotal > 0 ? Math.round((phaseMastered / phaseTotal) * 100) : 0;
    return { ...phase, total: phaseTotal, mastered: phaseMastered, percent };
  });

  // Tier Metrics
  const getTierStats = (tierName) => {
    let total = 0;
    let mastered = 0;

    (checklistData.sections || []).forEach(sec => {
      if (sec.tier === tierName) {
        const checkItems = (arr) => {
          arr.forEach(it => {
            total++;
            const s = itemsState[it.id];
            if (s && (s.status === 'mastered' || s.checked)) mastered++;
          });
        };
        checkItems(sec.items || []);
        (sec.subsections || []).forEach(sub => {
          checkItems(sub.items || []);
          (sub.content || []).forEach(c => {
            if (c.items) checkItems(c.items);
          });
        });
      }
    });

    return { total, mastered, percent: total > 0 ? Math.round((mastered / total) * 100) : 0 };
  };

  const goldenStats = getTierStats('Golden 20');
  const tier1Stats = getTierStats('Tier 1');
  const tier2Stats = getTierStats('Tier 2');

  // Recommendations
  const recommendations = [];
  (checklistData.sections || []).forEach(sec => {
    if (sec.tier === 'Golden 20' || sec.tier === 'Tier 1') {
      const inspectItem = (it, subTitle = '') => {
        const s = itemsState[it.id];
        if (!s || (s.status !== 'mastered' && !s.checked)) {
          if (recommendations.length < 6) {
            recommendations.push({
              secId: sec.id,
              secTitle: sec.title,
              subTitle: subTitle,
              item: it,
              tier: sec.tier
            });
          }
        }
      };

      (sec.items || []).forEach(it => inspectItem(it));
      (sec.subsections || []).forEach(sub => {
        (sub.items || []).forEach(it => inspectItem(it, sub.title));
        (sub.content || []).forEach(c => {
          if (c.items) c.items.forEach(it => inspectItem(it, `${sub.title} > ${c.title || ''}`));
        });
      });
    }
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Hero Banner */}
      <div className="glass-panel" style={{ padding: '28px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '-40px', top: '-40px', width: '320px', height: '320px', background: 'radial-gradient(circle, rgba(6,182,212,0.18) 0%, rgba(168,85,247,0.1) 50%, transparent 75%)', pointerEvents: 'none' }} />
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="badge badge-golden"><Sparkles size={13} /> Senior AI Engineer Roadmap</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>105 Sections • 1,652 Concepts</span>
            </div>
            <h1 style={{ fontSize: '2.1rem', marginBottom: '10px', lineHeight: 1.2 }}>
              Mastery Dashboard & <span className="gradient-text">Interview Command Center</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Track your systematic learning journey across Python, DSA, ML, Transformers, RAG, Agents, MLOps, System Design, and Senior Behavioral Leadership.
            </p>
          </div>

          {/* Master Progress Circle Container */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(255,255,255,0.03)', padding: '16px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1 }} className="gradient-text">
                {overallPercentage}%
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>Overall Completion</span>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '2px' }}>{masteredCount} of {totalItems} Topics</div>
            </div>
            
            <div style={{ width: '80px', height: '80px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="80" height="80" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="transparent" />
                <circle 
                  cx="50" cy="50" r="40" 
                  stroke="url(#gradientCyan)" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * overallPercentage) / 100}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
                <defs>
                  <linearGradient id="gradientCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 Metrics Grid */}
      <div className="grid-metrics">
        <div className="glass-card" style={{ padding: '22px', display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={26} color="#34d399" />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{masteredCount}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Mastered Topics</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '22px', display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={26} color="#fde047" />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{inProgressCount}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>In Learning Process</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '22px', display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(244, 63, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertCircle size={26} color="#fda4af" />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{revisionNeededCount}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Needs Revision</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '22px', display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={26} color="#a5b4fc" />
          </div>
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{notStartedCount}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Remaining Unopened</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
        
        {/* Left Column: Recommended Focus */}
        <div className="glass-panel" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Target size={22} color="var(--accent-cyan)" />
              <h3 style={{ fontSize: '1.25rem' }}>Recommended Focus Topics</h3>
            </div>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
              onClick={() => setActiveTab('tracker')}
            >
              Open Tracker <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommendations.length === 0 ? (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                🎉 Outstanding! All Golden 20 & Tier 1 topics are mastered. Keep testing yourself in Flashcard mode!
              </div>
            ) : (
              recommendations.map((rec, idx) => (
                <div 
                  key={idx}
                  className="glass-card" 
                  style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => {
                    setActiveTab('tracker');
                    if (onSelectItem) onSelectItem(rec.item.id);
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className={`badge ${rec.tier === 'Golden 20' ? 'badge-golden' : 'badge-tier1'}`}>
                        {rec.tier}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{rec.secTitle}</span>
                    </div>
                    <div style={{ fontSize: '0.98rem', fontWeight: 600 }}>{rec.item.title}</div>
                    {rec.subTitle && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rec.subTitle}</div>}
                  </div>
                  <ArrowRight size={18} color="var(--text-muted)" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Priority Tiers Mastery Breakdown */}
        <div className="glass-panel" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={22} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.25rem' }}>Priority Tiers Mastery</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Golden 20 */}
            <div className="glass-card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="badge badge-golden">🏆 Golden 20 (Must Master First)</span>
                <span style={{ fontWeight: 800, color: '#fde047', fontSize: '1.1rem' }}>{goldenStats.percent}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: `${goldenStats.percent}%`, background: 'linear-gradient(90deg, #f59e0b, #fde047)' }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{goldenStats.mastered} of {goldenStats.total} Topics Mastered</span>
                <span>Critical Core Topics</span>
              </div>
            </div>

            {/* Tier 1 */}
            <div className="glass-card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="badge badge-tier1">🔥 Tier 1: Absolutely Must Know</span>
                <span style={{ fontWeight: 800, color: '#fda4af', fontSize: '1.1rem' }}>{tier1Stats.percent}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: `${tier1Stats.percent}%`, background: 'linear-gradient(90deg, #f43f5e, #fda4af)' }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{tier1Stats.mastered} of {tier1Stats.total} Topics Mastered</span>
                <span>Essential Senior Concepts</span>
              </div>
            </div>

            {/* Tier 2 */}
            <div className="glass-card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="badge badge-tier2">⚡ Tier 2: Strongly Expected</span>
                <span style={{ fontWeight: 800, color: '#a5b4fc', fontSize: '1.1rem' }}>{tier2Stats.percent}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: `${tier2Stats.percent}%`, background: 'linear-gradient(90deg, #6366f1, #a5b4fc)' }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{tier2Stats.mastered} of {tier2Stats.total} Topics Mastered</span>
                <span>Advanced Systems Knowledge</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Section: 9 Preparation Phases Progress Bars */}
      <div className="glass-panel" style={{ padding: '26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={22} color="var(--accent-indigo)" />
            <h3 style={{ fontSize: '1.25rem' }}>9-Phase Preparation Roadmap Progress</h3>
          </div>
          <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => setActiveTab('roadmap')}>
            Roadmap View <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '18px' }}>
          {phaseStats.map((phase) => (
            <div key={phase.id} className="glass-card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{phase.name}</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{phase.percent}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: '8px' }}>
                <div className="progress-fill" style={{ width: `${phase.percent}%` }} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{phase.mastered} / {phase.total} Items Mastered</span>
                <span>Phase {phase.id} of 9</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
