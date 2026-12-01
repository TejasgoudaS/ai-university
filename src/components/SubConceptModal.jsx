import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Lightbulb,
  Layers,
  Code2,
  Scale,
  AlertTriangle,
  MessageSquareQuote,
  Copy,
  Check,
  Cpu,
  ExternalLink,
  Image as ImageIcon
} from 'lucide-react';
import ConceptDiagram from './ConceptDiagram.jsx';
import { getSubConceptGuide } from '../data/concepts/index.js';

export default function SubConceptModal({
  modalState,
  onClose,
  onSelectIndex,
  isChecked,
  onToggleChecked
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [modalState?.topic?.id, modalState?.conceptIndex]);

  useEffect(() => {
    if (!modalState) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && modalState.conceptIndex > 0) {
        onSelectIndex(modalState.conceptIndex - 1);
      }
      if (
        e.key === 'ArrowRight' &&
        modalState.topic?.concepts &&
        modalState.conceptIndex < modalState.topic.concepts.length - 1
      ) {
        onSelectIndex(modalState.conceptIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalState, onClose, onSelectIndex]);

  if (!modalState || !modalState.topic) return null;

  const { topic, conceptIndex } = modalState;
  const concepts = topic.concepts || [];
  const conceptName = concepts[conceptIndex] || '';
  const guide = getSubConceptGuide(conceptName, topic.title, topic.phaseTitle, topic.description);

  const hasPrev = conceptIndex > 0;
  const hasNext = conceptIndex < concepts.length - 1;

  const handleCopyCode = () => {
    if (!guide.codeExample?.code) return;
    navigator.clipboard?.writeText(guide.codeExample.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 5, 14, 0.86)',
        backdropFilter: 'blur(10px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px'
      }}
      onClick={onClose}
    >
      <div
        className="glass-panel animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '960px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg-drawer)',
          border: '1px solid var(--border-strong)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header */}
        <div
          style={{
            padding: '20px 26px',
            background: 'rgba(255, 255, 255, 0.025)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ flex: '1 1 420px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <span className="badge badge-cyan">
                <BookOpen size={12} /> {topic.phaseTitle}
              </span>
              <span className="badge badge-purple">
                {topic.title}
              </span>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                Concept {conceptIndex + 1} of {concepts.length}
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', color: '#ffffff', marginBottom: '4px', lineHeight: 1.25 }}>
              {guide.title || conceptName}
            </h2>
            <p style={{ fontSize: '0.94rem', color: 'var(--accent-cyan-light)', fontWeight: 500 }}>
              {guide.tagline}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className={`btn ${isChecked ? 'btn-emerald' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
              onClick={() => onToggleChecked(topic.id, conceptIndex)}
            >
              <CheckCircle2 size={15} />
              {isChecked ? 'Mastered' : 'Mark Mastered'}
            </button>
            <button className="btn-icon" onClick={onClose} title="Close (Esc)">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            padding: '24px 28px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '22px'
          }}
        >
          {/* 1. Plain-English Intuition */}
          <section
            style={{
              padding: '16px 20px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.025)',
              border: '1px solid var(--border-color)',
              borderLeft: '3px solid #f59e0b'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Lightbulb size={18} color="#fde047" />
              <h3 style={{ fontSize: '1.02rem', color: '#ffffff' }}>Intuition &amp; Core Mental Model</h3>
            </div>
            <p style={{ fontSize: '0.95rem', color: '#e2e8f0', lineHeight: 1.7 }}>
              {guide.intuition}
            </p>
          </section>

          {/* 2. Visual Diagram */}
          <section>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Cpu size={16} color="#a1a1aa" />
                <h3 style={{ fontSize: '0.96rem', color: '#fafafa' }}>Visual Architecture &amp; Flow</h3>
              </div>
              <a
                href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${guide.title || conceptName} ${topic.title} diagram explained`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.74rem', textDecoration: 'none' }}
              >
                <ImageIcon size={13} />
                Google Images
                <ExternalLink size={12} />
              </a>
            </div>
            <ConceptDiagram
              diagramType={guide.diagramType}
              title={guide.title || conceptName}
              steps={guide.howItWorks}
            />
          </section>

          {/* 3. How It Works Step-by-Step */}
          {guide.howItWorks && guide.howItWorks.length > 0 && (
            <section
              style={{
                padding: '16px 20px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Layers size={16} color="#a1a1aa" />
                <h3 style={{ fontSize: '0.96rem', color: '#fafafa' }}>How It Works (Step-by-Step)</h3>
              </div>
              <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {guide.howItWorks.map((step, i) => (
                  <li key={i} style={{ fontSize: '0.9rem', color: '#d4d4d8', lineHeight: 1.6 }}>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* 4. Complete Technical Deep Dive */}
          <section
            style={{
              padding: '18px 20px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <BookOpen size={16} color="#a1a1aa" />
              <h3 style={{ fontSize: '0.96rem', color: '#fafafa' }}>Complete Technical Deep Dive</h3>
            </div>
            <div style={{ fontSize: '0.91rem', color: '#d4d4d8', lineHeight: 1.75, whiteSpace: 'pre-line' }}>
              {guide.deepDive}
            </div>
          </section>

          {/* 5. Practical Code / Schema Example */}
          {guide.codeExample?.code && (
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Code2 size={16} color="#10b981" />
                  <h3 style={{ fontSize: '0.96rem', color: '#fafafa' }}>
                    {guide.codeExample.title || 'Production Example'}
                  </h3>
                  {guide.codeExample.language && (
                    <span className="badge badge-cyan" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                      {guide.codeExample.language}
                    </span>
                  )}
                </div>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={handleCopyCode}
                >
                  {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: 0, lineHeight: 1.55 }}>{guide.codeExample.code}</pre>
            </section>
          )}

          {/* 6. Trade-offs & Common Pitfalls */}
          {guide.tradeoffs && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <section
                style={{
                  padding: '16px 18px',
                  borderRadius: '10px',
                  background: 'rgba(16, 185, 129, 0.04)',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Scale size={15} color="#10b981" />
                  <h4 style={{ fontSize: '0.92rem', color: '#6ee7b7' }}>Strengths &amp; Trade-Offs</h4>
                </div>
                <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(guide.tradeoffs.pros || []).map((p, i) => (
                    <li key={`p-${i}`} style={{ fontSize: '0.87rem', color: '#d4d4d8', lineHeight: 1.55 }}>
                      <strong style={{ color: '#6ee7b7' }}>Pro:</strong> {p}
                    </li>
                  ))}
                  {(guide.tradeoffs.cons || []).map((c, i) => (
                    <li key={`c-${i}`} style={{ fontSize: '0.87rem', color: '#d4d4d8', lineHeight: 1.55 }}>
                      <strong style={{ color: '#fbbf24' }}>Trade-off:</strong> {c}
                    </li>
                  ))}
                </ul>
              </section>

              <section
                style={{
                  padding: '16px 18px',
                  borderRadius: '10px',
                  background: 'rgba(244, 63, 94, 0.04)',
                  border: '1px solid rgba(244, 63, 94, 0.2)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <AlertTriangle size={15} color="#f43f5e" />
                  <h4 style={{ fontSize: '0.92rem', color: '#fda4af' }}>Common Production Pitfalls</h4>
                </div>
                <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(guide.tradeoffs.pitfalls || []).map((pit, i) => (
                    <li key={i} style={{ fontSize: '0.87rem', color: '#d4d4d8', lineHeight: 1.55 }}>
                      {pit}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {/* 7. Interview Q&A */}
          {guide.interviewQA && guide.interviewQA.length > 0 && (
            <section
              style={{
                padding: '16px 20px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <MessageSquareQuote size={16} color="#a5b4fc" />
                <h3 style={{ fontSize: '0.96rem', color: '#fafafa' }}>Senior / Staff Interview Q&amp;A</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {guide.interviewQA.map((item, i) => (
                  <div key={i} style={{ borderLeft: '2px solid rgba(129, 140, 248, 0.5)', paddingLeft: '12px' }}>
                    <div style={{ fontSize: '0.89rem', fontWeight: 600, color: '#f4f4f5', marginBottom: '4px' }}>
                      Q: {item.q}
                    </div>
                    <div style={{ fontSize: '0.87rem', color: '#a1a1aa', lineHeight: 1.6 }}>
                      <strong style={{ color: '#d4d4d8' }}>A:</strong> {item.a}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer with Prev/Next Navigation */}
        <div
          style={{
            padding: '14px 26px',
            background: 'rgba(9, 9, 11, 0.96)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelectIndex(conceptIndex - 1)}
              style={{ opacity: hasPrev ? 1 : 0.4, cursor: hasPrev ? 'pointer' : 'not-allowed', padding: '7px 14px', fontSize: '0.82rem' }}
            >
              <ChevronLeft size={16} />
              {hasPrev ? concepts[conceptIndex - 1] : 'Previous'}
            </button>
            <button
              className="btn btn-secondary"
              disabled={!hasNext}
              onClick={() => hasNext && onSelectIndex(conceptIndex + 1)}
              style={{ opacity: hasNext ? 1 : 0.4, cursor: hasNext ? 'pointer' : 'not-allowed', padding: '7px 14px', fontSize: '0.82rem' }}
            >
              {hasNext ? concepts[conceptIndex + 1] : 'Next'}
              <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className={`btn ${isChecked ? 'btn-emerald' : 'btn-primary'}`}
              style={{ padding: '7px 16px', fontSize: '0.84rem' }}
              onClick={() => onToggleChecked(topic.id, conceptIndex)}
            >
              <CheckCircle2 size={15} />
              {isChecked ? 'Mastered ✓' : 'Mark Sub-Concept Mastered'}
            </button>
            <button className="btn btn-secondary" style={{ padding: '7px 14px', fontSize: '0.84rem' }} onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
