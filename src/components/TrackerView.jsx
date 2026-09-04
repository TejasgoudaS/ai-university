import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  CheckSquare, 
  Square, 
  ChevronDown, 
  ChevronRight, 
  Star, 
  FileText, 
  Code, 
  Filter, 
  CheckCircle,
  Sparkles,
  Search,
  ListFilter,
  Layers,
  BookOpen,
  X,
  Zap,
  HelpCircle,
  ArrowRight,
  Scale,
  MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getTopicGuide, getQuickDefinition } from '../data/topic_definitions.js';

export default function TrackerView({ 
  checklistData, 
  progressState, 
  updateItemProgress, 
  bulkUpdateSection,
  searchQuery,
  setSearchQuery,
  setActiveTab
}) {
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [expandedSections, setExpandedSections] = useState({ 'sec-1': true, 'sec-2': true, 'sec-29': true, 'sec-41': true });
  const [activeSidebarSec, setActiveSidebarSec] = useState('sec-1');
  const [detailItemModal, setDetailItemModal] = useState(null);

  const itemsState = (progressState && progressState.items) ? progressState.items : {};

  const toggleSection = (secId) => {
    setExpandedSections(prev => ({ ...prev, [secId]: !prev[secId] }));
  };

  const expandAll = () => {
    const all = {};
    if (checklistData && checklistData.sections) {
      checklistData.sections.forEach(s => { all[s.id] = true; });
    }
    setExpandedSections(all);
  };

  const collapseAll = () => {
    setExpandedSections({});
  };

  const scrollToSection = (secId) => {
    setActiveSidebarSec(secId);
    setExpandedSections(prev => ({ ...prev, [secId]: true }));
    const el = document.getElementById(secId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredSections = useMemo(() => {
    if (!checklistData || !checklistData.sections) return [];

    return checklistData.sections.filter(sec => {
      if (selectedTier !== 'all' && sec.tier !== selectedTier) return false;
      if (selectedPhase !== 'all' && sec.phase !== parseInt(selectedPhase, 10)) return false;

      const query = (searchQuery || '').toLowerCase().trim();

      const itemMatches = (it) => {
        if (!it) return false;
        const titleMatch = !query || (it.title && it.title.toLowerCase().includes(query)) || (sec.title && sec.title.toLowerCase().includes(query));
        const itemState = itemsState[it.id] || {};
        const status = itemState.status || (itemState.checked ? 'mastered' : 'not_started');
        const statusMatch = selectedStatus === 'all' || status === selectedStatus;
        return titleMatch && statusMatch;
      };

      let hasMatchingItem = (sec.items || []).some(itemMatches);
      (sec.subsections || []).forEach(sub => {
        if ((sub.items || []).some(itemMatches)) hasMatchingItem = true;
        (sub.content || []).forEach(c => {
          if (c.items && c.items.some(itemMatches)) hasMatchingItem = true;
        });
      });

      return hasMatchingItem;
    });
  }, [checklistData, selectedTier, selectedPhase, selectedStatus, searchQuery, itemsState]);

  const handleItemToggle = (item, currentStatus, currentChecked) => {
    if (!item || !item.id) return;
    const newChecked = !currentChecked;
    const newStatus = newChecked ? 'mastered' : 'not_started';
    updateItemProgress(item.id, {
      checked: newChecked,
      status: newStatus,
      updatedAt: new Date().toISOString()
    });

    if (newChecked) {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.8 }
      });
    }
  };

  const handleStatusChange = (itemId, newStatus) => {
    if (!itemId) return;
    const isChecked = newStatus === 'mastered';
    updateItemProgress(itemId, {
      status: newStatus,
      checked: isChecked,
      updatedAt: new Date().toISOString()
    });
  };

  const handleConfidenceChange = (itemId, rating) => {
    if (!itemId) return;
    updateItemProgress(itemId, {
      confidence: rating,
      updatedAt: new Date().toISOString()
    });
  };

  const handleNoteChange = (itemId, text) => {
    if (!itemId) return;
    updateItemProgress(itemId, {
      note: text,
      updatedAt: new Date().toISOString()
    });
  };

  const modalGuide = detailItemModal && detailItemModal.item ? getTopicGuide(detailItemModal.item.title, detailItemModal.sec.title, detailItemModal.subTitle) : null;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Filter Control Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          
          <button 
            className={`btn ${selectedTier === 'all' && selectedStatus === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.82rem' }}
            onClick={() => { setSelectedTier('all'); setSelectedStatus('all'); setSelectedPhase('all'); }}
          >
            <ListFilter size={14} /> All Topics
          </button>

          <button 
            className={`btn ${selectedTier === 'Golden 20' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.82rem', borderColor: selectedTier === 'Golden 20' ? 'var(--accent-amber)' : 'var(--border-color)' }}
            onClick={() => setSelectedTier(selectedTier === 'Golden 20' ? 'all' : 'Golden 20')}
          >
            🏆 Golden 20
          </button>

          <button 
            className={`btn ${selectedTier === 'Tier 1' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.82rem', borderColor: selectedTier === 'Tier 1' ? 'var(--accent-rose)' : 'var(--border-color)' }}
            onClick={() => setSelectedTier(selectedTier === 'Tier 1' ? 'all' : 'Tier 1')}
          >
            🔥 Tier 1: Must Know
          </button>

          <button 
            className={`btn ${selectedStatus === 'revision_needed' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.82rem' }}
            onClick={() => setSelectedStatus(selectedStatus === 'revision_needed' ? 'all' : 'revision_needed')}
          >
            ⚡ Needs Revision
          </button>

          <select 
            value={selectedPhase} 
            onChange={e => setSelectedPhase(e.target.value)}
            className="input-search"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value="all">All 9 Phases</option>
            {checklistData && checklistData.phases && checklistData.phases.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={expandAll}>
            Expand All
          </button>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={collapseAll}>
            Collapse All
          </button>
        </div>

      </div>

      {/* Main 2-Column Section */}
      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        
        {/* Left Sidebar Navigator */}
        <div className="glass-panel sidebar-nav" style={{ display: window.innerWidth > 900 ? 'flex' : 'none' }}>
          <div style={{ paddingBottom: '10px', borderBottom: '1px solid var(--border-color)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
            <Layers size={16} /> Quick Jump Navigator
          </div>

          {checklistData && (checklistData.sections || []).map(sec => {
            let secTotal = 0;
            let secMastered = 0;
            const calcItems = (arr) => {
              arr.forEach(it => {
                secTotal++;
                const s = itemsState[it.id];
                if (s && (s.status === 'mastered' || s.checked)) secMastered++;
              });
            };
            calcItems(sec.items || []);
            (sec.subsections || []).forEach(sub => {
              calcItems(sub.items || []);
              (sub.content || []).forEach(c => { if (c.items) calcItems(c.items); });
            });
            const percent = secTotal > 0 ? Math.round((secMastered / secTotal) * 100) : 0;

            return (
              <div 
                key={sec.id}
                className={`sidebar-item ${activeSidebarSec === sec.id ? 'active' : ''}`}
                onClick={() => scrollToSection(sec.id)}
              >
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                  {sec.num}. {sec.title}
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: percent === 100 ? '#34d399' : 'var(--text-dim)' }}>
                  {percent}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right Content Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          {filteredSections.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No topics found matching current search and filter criteria.
            </div>
          ) : (
            filteredSections.map(sec => {
              const isExpanded = !!expandedSections[sec.id];
              
              let secTotal = 0;
              let secMastered = 0;

              const calcItems = (arr) => {
                arr.forEach(it => {
                  secTotal++;
                  const s = itemsState[it.id];
                  if (s && (s.status === 'mastered' || s.checked)) secMastered++;
                });
              };

              calcItems(sec.items || []);
              (sec.subsections || []).forEach(sub => {
                calcItems(sub.items || []);
                (sub.content || []).forEach(c => {
                  if (c.items) calcItems(c.items);
                });
              });

              const secPercent = secTotal > 0 ? Math.round((secMastered / secTotal) * 100) : 0;

              return (
                <div key={sec.id} id={sec.id} className="glass-panel" style={{ overflow: 'hidden' }}>
                  
                  {/* Section Header Accordion */}
                  <div 
                    style={{ 
                      padding: '18px 22px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      cursor: 'pointer',
                      background: isExpanded ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                      borderBottom: isExpanded ? '1px solid var(--border-color)' : 'none',
                      userSelect: 'none'
                    }}
                    onClick={() => toggleSection(sec.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {isExpanded ? <ChevronDown size={22} color="var(--accent-cyan)" /> : <ChevronRight size={22} color="var(--text-muted)" />}
                      
                      <span className={`badge ${
                        sec.tier === 'Golden 20' ? 'badge-golden' :
                        sec.tier === 'Tier 1' ? 'badge-tier1' :
                        sec.tier === 'Tier 2' ? 'badge-tier2' : 'badge-tier3'
                      }`}>
                        {sec.tier}
                      </span>

                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{sec.num}. {sec.title}</h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }} onClick={e => e.stopPropagation()}>
                      <button 
                        className="btn btn-secondary"
                        style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                        title="Mark all items in this section as Mastered"
                        onClick={() => bulkUpdateSection(sec, 'mastered')}
                      >
                        <CheckCircle size={14} color="#34d399" />
                        Mark Complete
                      </button>

                      <div style={{ width: '110px', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: secPercent === 100 ? '#34d399' : 'var(--accent-cyan)' }}>
                          {secMastered}/{secTotal} ({secPercent}%)
                        </span>
                        <div className="progress-track" style={{ height: '5px' }}>
                          <div className="progress-fill" style={{ width: `${secPercent}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section Content Body */}
                  {isExpanded && (
                    <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
                      
                      {sec.items && sec.items.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '14px' }}>
                          {sec.items.map(it => renderItemCard(it, sec, itemsState, handleItemToggle, handleStatusChange, handleConfidenceChange, handleNoteChange, setDetailItemModal))}
                        </div>
                      )}

                      {sec.subsections && sec.subsections.map(sub => (
                        <div key={sub.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(0,0,0,0.2)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <h4 style={{ fontSize: '0.98rem', color: 'var(--accent-cyan-light)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>{sub.title}</span>
                          </h4>

                          {sub.items && sub.items.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '12px' }}>
                              {sub.items.map(it => renderItemCard(it, sec, itemsState, handleItemToggle, handleStatusChange, handleConfidenceChange, handleNoteChange, setDetailItemModal, sub.title))}
                            </div>
                          )}

                          {sub.content && sub.content.map(c => (
                            <div key={c.id || Math.random()} style={{ marginTop: '10px' }}>
                              {c.title && <h5 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '8px' }}>{c.title}</h5>}
                              {c.items && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
                                  {c.items.map(it => renderItemCard(it, sec, itemsState, handleItemToggle, handleStatusChange, handleConfidenceChange, handleNoteChange, setDetailItemModal, `${sub.title} > ${c.title || ''}`))}
                                </div>
                              )}
                              {c.type === 'code' && (
                                <pre style={{ marginTop: '10px' }}><code>{c.text}</code></pre>
                              )}
                              {c.type === 'text' && (
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '6px 0' }}>{c.text}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}

                      {sec.content && sec.content.map((c, idx) => (
                        <div key={idx}>
                          {c.type === 'code' && <pre><code>{c.text}</code></pre>}
                          {c.type === 'text' && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.text}</p>}
                        </div>
                      ))}

                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>

      </div>

      {/* Detailed Technical Guide & Revision Modal (React Portal) */}
      {detailItemModal && detailItemModal.item && detailItemModal.sec && modalGuide && createPortal(
        <div 
          style={{
            position: 'fixed', 
            top: 0, 
            left: 0, 
            width: '100vw', 
            height: '100vh',
            background: 'rgba(3, 7, 18, 0.88)', 
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            zIndex: 99999, 
            padding: '20px'
          }}
          onClick={() => setDetailItemModal(null)}
        >
          <div 
            style={{ 
              maxWidth: '740px', 
              width: '100%', 
              padding: '32px', 
              background: '#0d1527', 
              borderRadius: '20px', 
              border: '2px solid #06b6d4', 
              boxShadow: '0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(6,182,212,0.4)',
              display: 'flex', 
              flexDirection: 'column', 
              gap: '22px', 
              position: 'relative',
              maxHeight: '90vh', 
              overflowY: 'auto', 
              color: '#ffffff'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-golden">{detailItemModal.sec.tier || 'Tier 1'}</span>
                <span className="badge" style={{ background: 'rgba(6,182,212,0.25)', color: '#67e8f9', border: '1px solid rgba(6,182,212,0.4)' }}>
                  Phase {detailItemModal.sec.phase || 1}
                </span>
              </div>
              <button className="btn-icon" onClick={() => setDetailItemModal(null)} style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.08)' }}>
                <X size={22} />
              </button>
            </div>

            {/* Title */}
            <div>
              <div style={{ fontSize: '0.88rem', color: '#38bdf8', fontWeight: 600 }}>
                {detailItemModal.sec.num || 1}. {detailItemModal.sec.title || 'Section'}
              </div>
              <h2 style={{ fontSize: '1.7rem', marginTop: '4px', color: '#ffffff', fontWeight: 700 }}>
                {detailItemModal.item.title || 'Topic'}
              </h2>
            </div>

            {/* 1. Quick Summary */}
            <div style={{ background: '#131e36', padding: '18px', borderRadius: '14px', border: '1px solid rgba(6, 182, 212, 0.4)' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#38bdf8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} color="#06b6d4" /> Quick Summary
              </div>
              <p style={{ fontSize: '0.96rem', color: '#f8fafc', lineHeight: 1.6 }}>
                {modalGuide.summary}
              </p>
            </div>

            {/* 2. Detailed Technical Breakdown & How It Works */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '18px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={18} color="#818cf8" /> Technical Mechanics & How It Works
              </div>
              <p style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                {modalGuide.details}
              </p>
            </div>

            {/* 3. Architectural Trade-offs */}
            {modalGuide.tradeoffs && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(245,158,11,0.08)', padding: '18px', borderRadius: '14px', border: '1px solid rgba(245,158,11,0.3)' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fde047', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Scale size={18} color="#f59e0b" /> Architectural Trade-offs & Considerations
                </div>
                <p style={{ fontSize: '0.92rem', color: '#fef08a', lineHeight: 1.6 }}>
                  {modalGuide.tradeoffs}
                </p>
              </div>
            )}

            {/* 4. Senior Interview Q&A */}
            {modalGuide.interviewQA && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(16,185,129,0.08)', padding: '18px', borderRadius: '14px', border: '1px solid rgba(16,185,129,0.3)' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={18} color="#10b981" /> Senior Interview Q&A Highlight
                </div>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.9rem', color: '#e2e8f0', background: 'transparent', border: 'none', padding: 0, margin: 0, lineHeight: 1.5 }}>
                  {modalGuide.interviewQA}
                </pre>
              </div>
            )}

            {/* Personal Note Editor */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#94a3b8' }}>Personal Notes & Key Takeaways:</label>
              <textarea
                style={{ 
                  minHeight: '100px', fontSize: '0.92rem', resize: 'vertical',
                  background: '#070d1e', border: '1px solid rgba(255,255,255,0.15)', color: '#ffffff',
                  padding: '12px 14px', borderRadius: '10px', fontFamily: 'inherit'
                }}
                placeholder="Type your personal study notes, definitions, or architectural trade-offs..."
                value={(itemsState && itemsState[detailItemModal.item.id]?.note) || ''}
                onChange={(e) => handleNoteChange(detailItemModal.item.id, e.target.value)}
              />
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setDetailItemModal(null);
                  if (typeof setActiveTab === 'function') setActiveTab('flashcards');
                }}
              >
                <BookOpen size={16} color="#06b6d4" /> Quiz in Flashcards
              </button>

              <button className="btn btn-primary" onClick={() => setDetailItemModal(null)}>Done</button>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

// Render individual topic item card
function renderItemCard(item, sec, itemsState, onToggle, onStatusChange, onConfidenceChange, onNoteChange, setDetailModal, subTitle = '') {
  if (!item || !sec) return null;

  const state = (itemsState && itemsState[item.id]) ? itemsState[item.id] : {};
  const isChecked = state.checked || state.status === 'mastered';
  const status = state.status || (isChecked ? 'mastered' : 'not_started');
  const confidence = state.confidence || 0;

  const quickDef = getQuickDefinition(item.title, sec.title, subTitle);

  return (
    <div 
      key={item.id}
      className="glass-card"
      style={{ 
        padding: '14px 16px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '10px',
        borderColor: isChecked ? 'rgba(16, 185, 129, 0.4)' : status === 'in_progress' ? 'rgba(245, 158, 11, 0.4)' : 'var(--border-color)',
        background: isChecked ? 'rgba(16, 185, 129, 0.04)' : 'var(--bg-card)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        
        {/* Checkbox & Title */}
        <div 
          style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', flex: 1 }}
          onClick={() => onToggle(item, status, isChecked)}
        >
          <div style={{ marginTop: '2px' }}>
            {isChecked ? (
              <CheckSquare size={20} color="#34d399" fill="rgba(16, 185, 129, 0.2)" />
            ) : (
              <Square size={20} color="var(--text-dim)" />
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ 
              fontSize: '0.92rem', 
              fontWeight: 600,
              lineHeight: 1.3,
              textDecoration: isChecked ? 'line-through' : 'none',
              color: isChecked ? 'var(--text-muted)' : 'var(--text-main)'
            }}>
              {item.title}
            </span>
          </div>
        </div>

        {/* Status Dropdown Pill */}
        <select 
          value={status} 
          onChange={(e) => onStatusChange(item.id, e.target.value)}
          className={`status-pill status-${status}`}
          style={{ outline: 'none' }}
        >
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Learning</option>
          <option value="mastered">Mastered</option>
          <option value="revision_needed">Needs Revision</option>
        </select>

      </div>

      {/* Quick Glance Definition Box */}
      <div 
        style={{ 
          fontSize: '0.78rem', 
          color: '#cbd5e1', 
          background: 'rgba(255,255,255,0.03)', 
          padding: '8px 12px', 
          borderRadius: '8px', 
          borderLeft: '3px solid #06b6d4',
          cursor: 'pointer',
          lineHeight: 1.4
        }}
        onClick={() => setDetailModal({ item, sec, subTitle })}
        title="Click for full concept revision modal"
      >
        <span style={{ color: '#38bdf8', fontWeight: 700 }}>Glance: </span>
        {quickDef.length > 95 ? quickDef.substring(0, 95) + '...' : quickDef}
      </div>

      {/* Card Footer: 5-Star Confidence & Quick Revision Trigger */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: '6px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        
        {/* 5-Star Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }} title="Set your confidence level (1-5 stars)">
          {[1, 2, 3, 4, 5].map(star => (
            <Star 
              key={star} 
              size={13} 
              color={star <= confidence ? '#f59e0b' : 'var(--text-dim)'} 
              fill={star <= confidence ? '#f59e0b' : 'transparent'} 
              style={{ cursor: 'pointer' }}
              onClick={() => onConfidenceChange(item.id, star === confidence ? 0 : star)}
            />
          ))}
        </div>

        {/* Quick Revision Modal Trigger */}
        <button 
          className="btn-icon"
          style={{ fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '4px', color: '#06b6d4', fontWeight: 600 }}
          onClick={() => setDetailModal({ item, sec, subTitle })}
          title="Open Detailed Technical Guide & Notes"
        >
          <Zap size={13} color="#06b6d4" />
          <span>⚡ Quick Revise</span>
        </button>

      </div>

    </div>
  );
}
