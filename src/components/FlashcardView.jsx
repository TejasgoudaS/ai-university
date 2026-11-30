import React, { useState, useMemo } from 'react';
import {
  RotateCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Shuffle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function FlashcardView({ checklistData, progressState, updateItemProgress }) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'revision' | 'unmastered' | 'phase-1'..'phase-8'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const itemsState = progressState.items || {};
  const notesState = progressState.notes || {};
  const sections = checklistData?.sections || [];

  const flashcards = useMemo(() => {
    const cards = [];
    sections.forEach(sec => {
      (sec.items || []).forEach(it => {
        const state = itemsState[it.id] || {};
        const status = state.status || (state.checked ? 'mastered' : 'not_started');
        const confidence = state.confidence || 0;

        let match = false;
        if (filterMode === 'all') match = true;
        else if (filterMode === 'revision') match = status === 'revision_needed' || (confidence > 0 && confidence <= 2);
        else if (filterMode === 'unmastered') match = status !== 'mastered';
        else if (filterMode.startsWith('phase-')) match = String(sec.phase) === filterMode.replace('phase-', '');

        if (match) {
          cards.push({
            id: it.id,
            title: it.title,
            description: it.description,
            concepts: it.concepts || [],
            phaseNum: sec.num,
            phaseTitle: sec.fullTitle,
            phaseTime: sec.time,
            status,
            note: notesState[it.id] || ''
          });
        }
      });
    });
    return cards;
  }, [sections, itemsState, notesState, filterMode]);

  const safeIndex = flashcards.length > 0 ? currentIndex % flashcards.length : 0;
  const card = flashcards[safeIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev + 1) % Math.max(1, flashcards.length));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev - 1 + flashcards.length) % Math.max(1, flashcards.length));
  };

  const handleRandom = () => {
    if (flashcards.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex(Math.floor(Math.random() * flashcards.length));
  };

  const handleGrade = (status) => {
    if (!card) return;
    updateItemProgress(card.id, {
      status,
      checked: status === 'mastered',
      confidence: status === 'mastered' ? 5 : status === 'in_progress' ? 3 : 1,
      updatedAt: new Date().toISOString()
    });
    if (status === 'mastered') {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    }
    handleNext();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '920px', margin: '0 auto' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span className="badge badge-purple"><Sparkles size={12} /> Active Recall Studio</span>
        </div>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>Topic Mastery Flashcards</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '18px' }}>
          Test yourself against the Completion Rule: explain the topic, recall its sub-concepts, and identify failure modes before flipping.
        </p>

        {/* Filter Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${filterMode === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setFilterMode('all'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            All Topics
          </button>
          <button
            className={`btn ${filterMode === 'unmastered' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setFilterMode('unmastered'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            Unmastered Only
          </button>
          <button
            className={`btn ${filterMode === 'revision' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setFilterMode('revision'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            Needs Revision
          </button>
          <select
            className="select-dark"
            value={filterMode.startsWith('phase-') ? filterMode : ''}
            onChange={(e) => {
              if (e.target.value) {
                setFilterMode(e.target.value);
                setCurrentIndex(0);
                setIsFlipped(false);
              }
            }}
          >
            <option value="">Filter by Phase...</option>
            {sections.map(s => (
              <option key={s.id} value={`phase-${s.phase}`}>Phase {s.num}: {s.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Flashcard Deck */}
      {!card ? (
        <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <BookOpen size={36} color="var(--accent-cyan)" style={{ marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '6px' }}>No flashcards in this filter</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Switch to "All Topics" or "Unmastered Only" to continue practicing.
          </p>
        </div>
      ) : (
        <>
          {/* Progress & Shuffle Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Card <strong style={{ color: 'var(--text-main)' }}>{safeIndex + 1}</strong> of {flashcards.length}
            </span>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={handleRandom}>
              <Shuffle size={14} /> Shuffle
            </button>
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene" onClick={() => setIsFlipped(f => !f)} style={{ cursor: 'pointer' }}>
            <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
              {/* Front */}
              <div
                className="glass-panel flashcard-face"
                style={{
                  border: '1px solid var(--border-glow)',
                  background: 'linear-gradient(145deg, rgba(16, 26, 54, 0.92), rgba(10, 18, 36, 0.95))'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="badge badge-cyan">{card.phaseTitle}</span>
                  <span className={`status-pill status-${card.status}`}>{card.status.replace('_', ' ')}</span>
                </div>

                <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan-light)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                    {card.concepts.length} Key Sub-Concepts
                  </div>
                  <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', lineHeight: 1.25 }}>{card.title}</h2>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  <RotateCw size={14} /> Click card to reveal sub-concepts & notes
                </div>
              </div>

              {/* Back */}
              <div
                className="glass-panel flashcard-face flashcard-back"
                style={{
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  background: 'linear-gradient(145deg, rgba(12, 28, 42, 0.95), rgba(10, 18, 36, 0.96))',
                  overflowY: 'auto'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '1.15rem', color: '#6ee7b7' }}>{card.title}</h3>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Phase {card.phaseNum}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '14px' }}>
                  {card.concepts.map((c, idx) => (
                    <span key={idx} className="concept-chip checked" style={{ cursor: 'default' }}>
                      {c}
                    </span>
                  ))}
                </div>

                {card.note && (
                  <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    <strong style={{ color: 'var(--accent-cyan-light)' }}>Your Notes:</strong> {card.note}
                  </div>
                )}

                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', textAlign: 'center' }}>
                  Click card to flip back · Grade yourself below
                </div>
              </div>
            </div>
          </div>

          {/* Navigation & Grading Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <button className="btn btn-secondary" onClick={handlePrev}>
              <ArrowLeft size={16} /> Previous
            </button>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="btn"
                style={{ background: 'rgba(244, 63, 94, 0.16)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.4)' }}
                onClick={() => handleGrade('revision_needed')}
              >
                <AlertCircle size={15} /> Needs Revision
              </button>
              <button
                className="btn"
                style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fde047', border: '1px solid rgba(245, 158, 11, 0.4)' }}
                onClick={() => handleGrade('in_progress')}
              >
                <Clock size={15} /> Still Learning
              </button>
              <button className="btn btn-emerald" onClick={() => handleGrade('mastered')}>
                <CheckCircle size={15} /> Mastered
              </button>
            </div>

            <button className="btn btn-secondary" onClick={handleNext}>
              Next <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
