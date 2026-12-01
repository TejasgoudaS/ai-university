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
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '9px',
              background: '#18181b',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Cpu size={17} color="#fafafa" />
          </div>
          <div>
            <h2 style={{ fontSize: '0.96rem', fontWeight: 600, lineHeight: 1.15, color: '#fafafa' }}>
              AI Systems &amp; Agentic AI
            </h2>
            <p style={{ fontSize: '0.71rem', color: 'var(--text-dim)' }}>
              8-Week Engineering Workbench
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

        {/* Segmented Navigation Tabs */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            flexWrap: 'wrap',
            background: 'rgba(255, 255, 255, 0.025)',
            border: '1px solid var(--border-color)',
            borderRadius: '9px',
            padding: '3px'
          }}
        >
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 600 : 500,
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--text-muted)'
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Status Pills & Sync */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            title="Study Streak"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-color)',
              padding: '5px 10px',
              borderRadius: '6px',
              fontSize: '0.78rem',
              color: '#fbbf24',
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            <Flame size={13} color="#f59e0b" fill="#f59e0b" />
            <span>{streak}d</span>
          </div>

          <div
            title={`${masteredCount} of ${totalItems} topics mastered`}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-color)',
              padding: '5px 10px',
              borderRadius: '6px',
              fontSize: '0.78rem',
              color: 'var(--text-main)',
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {completionPercentage}% · {masteredCount}/{totalItems}
          </div>

          <button
            className="btn btn-secondary"
            onClick={openSyncModal}
            title="Mobile QR, Cloud Sync & JSON Backup"
            style={{ padding: '6px 11px', fontSize: '0.78rem' }}
          >
            <Smartphone size={14} color="var(--text-muted)" />
            Sync
          </button>
        </div>
      </div>
    </header>
  );
}
