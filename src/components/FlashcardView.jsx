import React, { useState, useMemo } from 'react';
import { 
  RotateCw, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  BookOpen,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getQuickDefinition } from '../data/topic_definitions.js';

export default function FlashcardView({ checklistData, progressState, updateItemProgress }) {
  const [filterMode, setFilterMode] = useState('revision'); // 'revision' | 'golden' | 'all'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const itemsState = progressState.items || {};

  const flashcards = useMemo(() => {
    if (!checklistData || !checklistData.sections) return [];

    const cards = [];
    checklistData.sections.forEach(sec => {
      const inspectItem = (it, subTitle = '') => {
        const state = itemsState[it.id] || {};
        const status = state.status || (state.checked ? 'mastered' : 'not_started');
        const confidence = state.confidence || 0;

        let match = false;
        if (filterMode === 'revision' && (status === 'revision_needed' || confidence === 1 || confidence === 2)) {
          match = true;
        } else if (filterMode === 'golden' && sec.tier === 'Golden 20') {
          match = true;
        } else if (filterMode === 'all') {
          match = true;
        }

        if (match) {
          cards.push({
            id: it.id,
            title: it.title,
            sectionNum: sec.num,
            sectionTitle: sec.title,
            subTitle: subTitle,
            tier: sec.tier,
            state: state,
            codeSnippet: sec.content ? sec.content.find(c => c.type === 'code')?.text : null
          });
        }
      };

      (sec.items || []).forEach(it => inspectItem(it));
      (sec.subsections || []).forEach(sub => {
        (sub.items || []).forEach(it => inspectItem(it, sub.title));
        (sub.content || []).forEach(c => {
          if (c.items) c.items.forEach(it => inspectItem(it, `${sub.title} > ${c.title || ''}`));
        });
      });
    });

    return cards;
  }, [checklistData, itemsState, filterMode]);

  const card = flashcards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev + 1) % Math.max(1, flashcards.length));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => (prev - 1 + flashcards.length) % Math.max(1, flashcards.length));
  };

  const handleMarkStatus = (status) => {
    if (!card) return;
    updateItemProgress(card.id, {
      status: status,
      checked: status === 'mastered',
      updatedAt: new Date().toISOString()
    });

    if (status === 'mastered') {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    }
    handleNext();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span className="badge badge-golden"><Sparkles size={12} /> Active Recall Quiz Mode</span>
        </div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>AI Concept Flashcards</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Practice active recall to fix concepts in memory. Click card to flip and reveal quick definitions & answers.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px' }}>
          <button 
            className={`btn ${filterMode === 'revision' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            onClick={() => { setFilterMode('revision'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            Needs Revision Cards
          </button>
          <button 
            className={`btn ${filterMode === 'golden' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            onClick={() => { setFilterMode('golden'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            Golden 20 Core
          </button>
          <button 
            className={`btn ${filterMode === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            onClick={() => { setFilterMode('all'); setCurrentIndex(0); setIsFlipped(false); }}
          >
            All Topics ({flashcards.length})
          </button>
        </div>
      </div>

      {/* Main Flashcard */}
      {!card ? (
        <div className="glass-panel" style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)' }}>
          🎉 No flashcards match current criteria! Switch filters or mark topics for revision in the Checklist.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <span>Card {currentIndex + 1} of {flashcards.length}</span>
            <span className="badge badge-golden">{card.tier}</span>
          </div>

          {/* Flip Card */}
          <div 
            className="glass-panel" 
            style={{ 
              minHeight: '340px', 
              padding: '36px', 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              alignItems: 'center',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              background: isFlipped ? 'rgba(22, 28, 56, 0.95)' : 'var(--bg-glass)',
              border: isFlipped ? '1px solid var(--accent-cyan)' : '1px solid var(--border-color)',
              position: 'relative'
            }}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
              {card.sectionNum}. {card.sectionTitle} {card.subTitle ? `> ${card.subTitle}` : ''}
            </div>

            <div style={{ margin: '20px 0' }}>
              {!isFlipped ? (
                <div>
                  <h2 style={{ fontSize: '1.7rem', marginBottom: '12px' }}>{card.title}</h2>
                  <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Click card or spacebar to flip and test answer</p>
                </div>
              ) : (
                <div style={{ animation: 'fadeIn 0.3s forwards', display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Zap size={16} /> Quick Definition & Answer
                  </div>
                  
                  <div style={{ fontSize: '1.05rem', color: 'var(--text-main)', maxWidth: '640px', lineHeight: 1.6, background: 'rgba(6,182,212,0.08)', padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(6,182,212,0.2)' }}>
                    {getQuickDefinition(card.title, card.sectionTitle, card.subTitle)}
                  </div>

                  {card.state.note && (
                    <div style={{ fontSize: '0.88rem', color: '#fde047', textAlign: 'left', width: '100%', maxWidth: '640px' }}>
                      <strong>Your Notes: </strong> {card.state.note}
                    </div>
                  )}

                  {card.codeSnippet && (
                    <pre style={{ textAlign: 'left', marginTop: '10px', maxWidth: '640px' }}>
                      <code>{card.codeSnippet}</code>
                    </pre>
                  )}
                </div>
              )}
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RotateCw size={14} /> Click card to flip ({isFlipped ? 'Viewing Answer' : 'Viewing Question'})
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={handlePrev}>
              <ArrowLeft size={16} /> Prev
            </button>

            <button className="btn" style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#fda4af', border: '1px solid rgba(244, 63, 94, 0.4)' }} onClick={() => handleMarkStatus('revision_needed')}>
              <AlertCircle size={16} /> Needs Revision
            </button>

            <button className="btn" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.4)' }} onClick={() => handleMarkStatus('mastered')}>
              <CheckCircle size={16} /> Mastered It!
            </button>

            <button className="btn btn-secondary" onClick={handleNext}>
              Next <ArrowRight size={16} />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
