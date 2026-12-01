import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  ChevronRight,
  Star,
  FileText,
  CheckCircle2,
  X,
  Check,
  Sparkles,
  BookOpen,
  Target,
  Filter
} from 'lucide-react';
import confetti from 'canvas-confetti';
import SubConceptModal from './SubConceptModal.jsx';

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'revision_needed', label: 'Revision Needed' },
  { value: 'mastered', label: 'Mastered' }
];

const COMPLETION_RULE_CHECKS = [
  { key: 'explain', label: 'Explain the concept clearly without notes' },
  { key: 'implement', label: 'Write a small working implementation or script' },
  { key: 'failures', label: 'Identify common failure modes & edge cases' },
  { key: 'tradeoffs', label: 'Discuss production trade-offs (latency, cost, reliability)' }
];

export default function TrackerView({
  checklistData,
  progressState,
  updateItemProgress,
  toggleSubConcept,
  updateProgressState,
  bulkUpdateSection,
  searchQuery,
  setSearchQuery,
  selectedPhaseFilter,
  setSelectedPhaseFilter
}) {
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [collapsedPhases, setCollapsedPhases] = useState({});
  const [activeTopicModal, setActiveTopicModal] = useState(null);
  const [activeSubConceptModal, setActiveSubConceptModal] = useState(null);

  const itemsState = progressState.items || {};
  const subConceptsState = progressState.subConcepts || {};
  const notesState = progressState.notes || {};

  const sections = checklistData?.sections || [];

  const togglePhaseCollapse = (secId) => {
    setCollapsedPhases(prev => ({ ...prev, [secId]: !prev[secId] }));
  };

  const expandAll = () => setCollapsedPhases({});
  const collapseAll = () => {
    const next = {};
    sections.forEach(s => { next[s.id] = true; });
    setCollapsedPhases(next);
  };

  const scrollToPhase = (secId) => {
    setSelectedPhaseFilter('all');
    setCollapsedPhases(prev => ({ ...prev, [secId]: false }));
    setTimeout(() => {
      const el = document.getElementById(secId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleStatusChange = (topicId, newStatus) => {
    updateItemProgress(topicId, {
      status: newStatus,
      checked: newStatus === 'mastered',
      confidence: newStatus === 'mastered' ? 5 : itemsState[topicId]?.confidence || 0,
      updatedAt: new Date().toISOString()
    });

    if (newStatus === 'mastered') {
      confetti({ particleCount: 28, spread: 55, origin: { y: 0.72 } });
    }
  };

  const handleConfidenceChange = (topicId, stars) => {
    updateItemProgress(topicId, {
      confidence: stars,
      updatedAt: new Date().toISOString()
    });
  };

  const handleRuleCheck = (topicId, ruleKey) => {
    const existing = itemsState[topicId] || {};
    const existingRules = existing.ruleChecks || {};
    updateItemProgress(topicId, {
      ruleChecks: {
        ...existingRules,
        [ruleKey]: !existingRules[ruleKey]
      }
    });
  };

  const handleNoteChange = (topicId, text) => {
    updateProgressState(prev => ({
      ...prev,
      notes: {
        ...(prev.notes || {}),
        [topicId]: text
      }
    }));
  };

  const filteredSections = useMemo(() => {
    const q = (searchQuery || '').toLowerCase().trim();

    return sections
      .filter(sec => selectedPhaseFilter === 'all' || String(sec.phase) === String(selectedPhaseFilter))
      .map(sec => {
        const filteredItems = (sec.items || []).filter(it => {
          const s = itemsState[it.id] || {};
          const status = s.status || (s.checked ? 'mastered' : 'not_started');
          const statusMatch = selectedStatus === 'all' || status === selectedStatus;
          const queryMatch =
            !q ||
            it.title.toLowerCase().includes(q) ||
            it.description.toLowerCase().includes(q) ||
            sec.fullTitle.toLowerCase().includes(q);
          return statusMatch && queryMatch;
        });

        return { ...sec, filteredItems };
      })
      .filter(sec => sec.filteredItems.length > 0);
  }, [sections, selectedPhaseFilter, selectedStatus, searchQuery, itemsState]);

  const totalMatchingTopics = filteredSections.reduce((acc, s) => acc + s.filteredItems.length, 0);

  return (
    <div className="animate-fade-in tracker-layout">
      {/* Left Sticky Phase Navigator */}
      <aside className="glass-panel sidebar-nav">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
            8 Learning Phases
          </span>
          {selectedPhaseFilter !== 'all' && (
            <button
              onClick={() => setSelectedPhaseFilter('all')}
              style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
            >
              Show All
            </button>
          )}
        </div>

        {sections.map(sec => {
          const total = sec.items.length;
          const done = sec.items.filter(it => {
            const s = itemsState[it.id];
            return s && (s.status === 'mastered' || s.checked);
          }).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isActive = String(selectedPhaseFilter) === String(sec.phase);

          return (
            <div
              key={sec.id}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => scrollToPhase(sec.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {sec.num}. {sec.title}
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: done === total ? '#6ee7b7' : 'var(--text-dim)' }}>
                  {done}/{total}
                </span>
              </div>
              <div className="progress-track" style={{ height: '4px' }}>
                <div
                  className={`progress-fill ${done === total ? 'progress-fill-emerald' : ''}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Filter Toolbar */}
        <div
          className="glass-panel"
          style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <Filter size={16} color="var(--accent-cyan)" />
            <select
              className="select-dark"
              value={selectedPhaseFilter}
              onChange={(e) => setSelectedPhaseFilter(e.target.value)}
            >
              <option value="all">All 8 Phases</option>
              {sections.map(s => (
                <option key={s.id} value={String(s.phase)}>
                  Phase {s.num}: {s.title}
                </option>
              ))}
            </select>

            <select
              className="select-dark"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <span className="badge badge-cyan">{totalMatchingTopics} topics</span>
            {searchQuery && (
              <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => setSearchQuery('')}>
                Clear "{searchQuery}" <X size={13} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.8rem' }} onClick={expandAll}>
              Expand All
            </button>
            <button className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.8rem' }} onClick={collapseAll}>
              Collapse All
            </button>
          </div>
        </div>

        {/* Phase Cards */}
        {filteredSections.length === 0 ? (
          <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '8px' }}>No matching topics found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
              Try clearing your search query or switching the phase/status filter.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setSearchQuery('');
                setSelectedPhaseFilter('all');
                setSelectedStatus('all');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredSections.map(sec => {
            const isCollapsed = !!collapsedPhases[sec.id];
            const total = sec.items.length;
            const mastered = sec.items.filter(it => {
              const s = itemsState[it.id];
              return s && (s.status === 'mastered' || s.checked);
            }).length;
            const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
            const isPhaseDone = total > 0 && mastered === total;

            return (
              <section
                key={sec.id}
                id={sec.id}
                className="glass-panel"
                style={{ overflow: 'hidden', scrollMarginTop: '88px' }}
              >
                {/* Phase Header */}
                <div
                  style={{
                    padding: '20px 24px',
                    background: 'linear-gradient(95deg, rgba(24, 42, 78, 0.85), rgba(16, 36, 54, 0.85))',
                    borderBottom: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
                    <div
                      onClick={() => togglePhaseCollapse(sec.id)}
                      style={{ cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}
                    >
                      <button className="btn-icon" style={{ marginTop: '2px' }} aria-label="Toggle phase">
                        {isCollapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                      </button>
                      <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan-light)', fontWeight: 600, marginBottom: '3px' }}>
                          {sec.time}
                        </div>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>{sec.fullTitle}</h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                          <strong style={{ color: 'var(--text-main)' }}>Objective:</strong> {sec.goal}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className={`badge ${isPhaseDone ? 'badge-emerald' : 'badge-cyan'}`}>
                        {mastered} / {total} Mastered ({pct}%)
                      </span>
                      {!isPhaseDone && (
                        <button
                          className="btn btn-emerald"
                          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                          onClick={() => {
                            bulkUpdateSection(sec, 'mastered');
                            confetti({ particleCount: 40, spread: 70, origin: { y: 0.65 } });
                          }}
                        >
                          <CheckCircle2 size={14} /> Mark Phase Done
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="progress-track" style={{ marginTop: '14px', height: '7px' }}>
                    <div
                      className={`progress-fill ${isPhaseDone ? 'progress-fill-emerald' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Phase Topics */}
                {!isCollapsed && (
                  <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {sec.filteredItems.map(topic => {
                      const state = itemsState[topic.id] || {};
                      const status = state.status || (state.checked ? 'mastered' : 'not_started');
                      const confidence = state.confidence || (status === 'mastered' ? 5 : 0);
                      const hasNote = !!(notesState[topic.id] && notesState[topic.id].trim());
                      const concepts = topic.concepts || [];
                      const checkedConceptsCount = concepts.filter((_, idx) => !!subConceptsState[`${topic.id}::${idx}`]).length;

                      return (
                        <div
                          key={topic.id}
                          style={{
                            padding: '16px 18px',
                            borderRadius: 'var(--radius-md)',
                            background: status === 'mastered' ? 'rgba(16, 185, 129, 0.07)' : 'rgba(11, 17, 34, 0.72)',
                            border: `1px solid ${status === 'mastered' ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-color)'}`,
                            transition: 'var(--transition)'
                          }}
                        >
                          {/* Topic Top Row */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: '1 1 320px' }}>
                              <input
                                type="checkbox"
                                checked={status === 'mastered'}
                                onChange={(e) => handleStatusChange(topic.id, e.target.checked ? 'mastered' : 'not_started')}
                                style={{
                                  accentColor: 'var(--accent-emerald)',
                                  width: '18px',
                                  height: '18px',
                                  marginTop: '4px',
                                  cursor: 'pointer',
                                  flexShrink: 0
                                }}
                              />
                              <div>
                                <h3
                                  style={{
                                    fontSize: '1.02rem',
                                    color: status === 'mastered' ? '#6ee7b7' : 'var(--text-main)',
                                    textDecoration: status === 'mastered' ? 'line-through' : 'none',
                                    marginBottom: '2px'
                                  }}
                                >
                                  {topic.title}
                                </h3>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                  {checkedConceptsCount}/{concepts.length} sub-concepts covered
                                </span>
                              </div>
                            </div>

                            {/* Controls: Confidence Stars + Status + Deep Dive */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              {/* 5-Star Confidence */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} title="Confidence Level (1-5)">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <button
                                    key={star}
                                    onClick={() => handleConfidenceChange(topic.id, star)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      cursor: 'pointer',
                                      padding: '2px',
                                      display: 'flex'
                                    }}
                                  >
                                    <Star
                                      size={14}
                                      color={star <= confidence ? '#fbbf24' : '#475569'}
                                      fill={star <= confidence ? '#fbbf24' : 'none'}
                                    />
                                  </button>
                                ))}
                              </div>

                              {/* Status Select */}
                              <select
                                className={`status-pill status-${status}`}
                                value={status}
                                onChange={(e) => handleStatusChange(topic.id, e.target.value)}
                              >
                                {STATUS_OPTIONS.map(opt => (
                                  <option key={opt.value} value={opt.value} style={{ background: '#0b1122', color: '#f1f5f9' }}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>

                              {/* Deep Dive & Notes */}
                              <button
                                className="btn btn-secondary"
                                style={{
                                  padding: '5px 11px',
                                  fontSize: '0.76rem',
                                  borderColor: hasNote ? 'rgba(34, 211, 238, 0.45)' : undefined,
                                  color: hasNote ? 'var(--accent-cyan-light)' : undefined
                                }}
                                onClick={() => setActiveTopicModal(topic)}
                              >
                                <FileText size={13} />
                                {hasNote ? 'Notes & Rule' : 'Deep Dive'}
                              </button>
                            </div>
                          </div>

                          {/* Interactive Sub-Concept Chips */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', paddingLeft: '30px' }}>
                            {concepts.map((concept, cIdx) => {
                              const isConceptChecked = !!subConceptsState[`${topic.id}::${cIdx}`];
                              return (
                                <div
                                  key={cIdx}
                                  role="button"
                                  tabIndex={0}
                                  className={`concept-chip ${isConceptChecked ? 'checked' : ''}`}
                                  onClick={() => setActiveSubConceptModal({ topic, conceptIndex: cIdx })}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      setActiveSubConceptModal({ topic, conceptIndex: cIdx });
                                    }
                                  }}
                                  title={`Click to open full guide for ${concept}`}
                                >
                                  <span
                                    role="checkbox"
                                    aria-checked={isConceptChecked}
                                    title={isConceptChecked ? 'Mark unmastered' : 'Mark mastered'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleSubConcept(topic.id, cIdx);
                                    }}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: '15px',
                                      height: '15px',
                                      borderRadius: '4px',
                                      border: `1px solid ${isConceptChecked ? '#10b981' : 'rgba(148,163,184,0.45)'}`,
                                      background: isConceptChecked ? 'rgba(16,185,129,0.28)' : 'transparent',
                                      flexShrink: 0
                                    }}
                                  >
                                    {isConceptChecked && <Check size={11} />}
                                  </span>
                                  <span>{concept}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* Phase Deliverable */}
                    <div className="callout-emerald" style={{ marginTop: '4px' }}>
                      <strong>Phase Deliverable:</strong> {sec.deliverable}
                    </div>
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Topic Deep Dive & Notes Modal */}
      {activeTopicModal &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(3, 6, 15, 0.8)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setActiveTopicModal(null)}
          >
            <div
              className="glass-panel animate-fade-in"
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '88vh',
                overflowY: 'auto',
                padding: '28px',
                background: 'var(--bg-drawer)',
                border: '1px solid var(--border-glow)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <span className="badge badge-cyan" style={{ marginBottom: '8px' }}>
                    <BookOpen size={12} /> {activeTopicModal.phaseTitle}
                  </span>
                  <h2 style={{ fontSize: '1.45rem' }}>{activeTopicModal.title}</h2>
                </div>
                <button className="btn-icon" onClick={() => setActiveTopicModal(null)}>
                  <X size={20} />
                </button>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
                {activeTopicModal.description}
              </p>

              {/* Sub-concepts checklist */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--accent-cyan-light)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Sub-Concepts to Master
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(activeTopicModal.concepts || []).map((concept, idx) => {
                    const checked = !!subConceptsState[`${activeTopicModal.id}::${idx}`];
                    return (
                      <div
                        key={idx}
                        role="button"
                        tabIndex={0}
                        className={`concept-chip ${checked ? 'checked' : ''}`}
                        onClick={() => setActiveSubConceptModal({ topic: activeTopicModal, conceptIndex: idx })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveSubConceptModal({ topic: activeTopicModal, conceptIndex: idx });
                          }
                        }}
                        title={`Click to open full guide for ${concept}`}
                      >
                        <span
                          role="checkbox"
                          aria-checked={checked}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSubConcept(activeTopicModal.id, idx);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '15px',
                            height: '15px',
                            borderRadius: '4px',
                            border: `1px solid ${checked ? '#10b981' : 'rgba(148,163,184,0.45)'}`,
                            background: checked ? 'rgba(16,185,129,0.28)' : 'transparent',
                            flexShrink: 0
                          }}
                        >
                          {checked && <Check size={11} />}
                        </span>
                        <span>{concept}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4-Point Completion Rule */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  marginBottom: '20px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Target size={16} color="var(--accent-emerald)" />
                  <h4 style={{ fontSize: '0.92rem', color: '#6ee7b7' }}>Completion Rule Self-Check</h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {COMPLETION_RULE_CHECKS.map(rule => {
                    const checked = !!(itemsState[activeTopicModal.id]?.ruleChecks?.[rule.key]);
                    return (
                      <label
                        key={rule.key}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem', cursor: 'pointer', color: checked ? '#d1fae5' : 'var(--text-muted)' }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleRuleCheck(activeTopicModal.id, rule.key)}
                          style={{ accentColor: 'var(--accent-emerald)', width: '16px', height: '16px' }}
                        />
                        {rule.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Personal Engineering Notes */}
              <div>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                  Personal Engineering Notes & Code Takeaways
                </h4>
                <textarea
                  rows={5}
                  value={notesState[activeTopicModal.id] || ''}
                  onChange={(e) => handleNoteChange(activeTopicModal.id, e.target.value)}
                  placeholder="Write architecture notes, edge cases, benchmarks, or links to your repo implementations..."
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(6, 9, 19, 0.9)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-main)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.88rem',
                    resize: 'vertical',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                <button
                  className="btn btn-emerald"
                  onClick={() => {
                    handleStatusChange(activeTopicModal.id, 'mastered');
                    setActiveTopicModal(null);
                  }}
                >
                  <Sparkles size={15} /> Mark Topic Mastered
                </button>
                <button className="btn btn-secondary" onClick={() => setActiveTopicModal(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      {/* Sub-Concept Full Learning Guide Modal */}
      <SubConceptModal
        modalState={activeSubConceptModal}
        onClose={() => setActiveSubConceptModal(null)}
        onSelectIndex={(newIdx) =>
          setActiveSubConceptModal(prev => (prev ? { ...prev, conceptIndex: newIdx } : null))
        }
        isChecked={
          activeSubConceptModal
            ? !!subConceptsState[`${activeSubConceptModal.topic.id}::${activeSubConceptModal.conceptIndex}`]
            : false
        }
        onToggleChecked={toggleSubConcept}
      />
    </div>
  );
}
