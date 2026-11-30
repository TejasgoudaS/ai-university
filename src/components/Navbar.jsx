import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Rocket,
  Briefcase,
  Layers,
  Smartphone,
  Flame,
  Search,
  Cpu,
  X
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  completionPercentage,
  masteredCount,
  totalItems,
  streak,
  searchQuery,
  setSearchQuery,
  openSyncModal
}) {
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tracker', label: 'Curriculum', icon: CheckSquare },
    { id: 'roadmap', label: 'Projects & Roadmap', icon: Rocket },
    { id: 'interviews', label: 'Interview Prep', icon: Briefcase },
    { id: 'flashcards', label: 'Flashcards', icon: Layers }
  ];

  return (
    <header
      className="glass-panel"
      style={{
        borderRadius: 0,
        borderTop: 0,
        borderLeft: 0,
        borderRight: 0,
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}
    >
      <div
        className="app-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '11px 24px',
          gap: '14px',
          flexWrap: 'wrap'
        }}
      >
        {/* Brand */}
        <div
          onClick={() => setActiveTab('overview')}
          style={{ display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer' }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '11px',
              background: 'linear-gradient(135deg, #06b6d4, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 18px rgba(34, 211, 238, 0.35)'
            }}
          >
            <Cpu size={20} color="#ffffff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', lineHeight: 1.15 }} className="gradient-text">
              AI Systems & Agentic AI
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              12-Month Staff / Principal Roadmap
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', flex: '1', maxWidth: '330px', minWidth: '200px' }}>
          <Search
            size={16}
            color="var(--text-dim)"
            style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            ref={searchInputRef}
            type="text"
            className="input-search"
            placeholder="Search topics, LangGraph, vLLM, Kafka..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTab !== 'tracker') setActiveTab('tracker');
            }}
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex'
              }}
            >
              <X size={15} />
            </button>
          ) : (
            <span
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-dim)',
                background: 'rgba(255,255,255,0.06)',
                padding: '2px 6px',
                borderRadius: '5px',
                pointerEvents: 'none'
              }}
            >
              ⌘K
            </span>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(id)}
                style={{ padding: '7px 13px', fontSize: '0.82rem' }}
              >
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Status Pills & Sync */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            title="Study Streak"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              padding: '5px 11px',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              color: '#fbbf24',
              fontWeight: 600
            }}
          >
            <Flame size={14} color="#f59e0b" fill="#f59e0b" />
            <span>{streak}d</span>
          </div>

          <div
            title={`${masteredCount} of ${totalItems} topics mastered`}
            style={{
              background: 'rgba(34, 211, 238, 0.1)',
              border: '1px solid rgba(34, 211, 238, 0.3)',
              padding: '5px 12px',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              color: 'var(--accent-cyan-light)',
              fontWeight: 700
            }}
          >
            {completionPercentage}% · {masteredCount}/{totalItems}
          </div>

          <button
            className="btn btn-secondary"
            onClick={openSyncModal}
            title="Mobile QR, Cloud Sync & JSON Backup"
            style={{ padding: '7px 12px', fontSize: '0.82rem' }}
          >
            <Smartphone size={15} color="var(--accent-cyan)" />
            Sync
          </button>
        </div>
      </div>
    </header>
  );
}
