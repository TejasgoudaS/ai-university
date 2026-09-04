import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Map, 
  Layers, 
  Smartphone, 
  Flame, 
  Search,
  Sparkles
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  completionPercentage, 
  streak, 
  searchQuery, 
  setSearchQuery,
  openSyncModal 
}) {
  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', gap: '16px', flexWrap: 'wrap' }}>
        
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-indigo))', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)'
          }}>
            <Sparkles size={22} color="#ffffff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', lineHeight: 1.2 }} className="gradient-text">AI Engineer Mastery</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Systematic Learning & Interview Tracker</p>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', flex: '1', maxWidth: '380px', minWidth: '220px' }}>
          <Search size={18} color="var(--text-dim)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text"
            className="input-search"
            placeholder="Search 1,600+ topics, DSA, RAG, LoRA..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTab !== 'tracker') setActiveTab('tracker');
            }}
          />
        </div>

        {/* Tab Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button 
            className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('overview')}
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          >
            <LayoutDashboard size={16} />
            Overview
          </button>

          <button 
            className={`btn ${activeTab === 'tracker' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('tracker')}
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          >
            <CheckSquare size={16} />
            Checklist
          </button>

          <button 
            className={`btn ${activeTab === 'roadmap' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('roadmap')}
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          >
            <Map size={16} />
            Roadmap
          </button>

          <button 
            className={`btn ${activeTab === 'flashcards' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('flashcards')}
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          >
            <Layers size={16} />
            Flashcards
          </button>
        </nav>

        {/* Right Status Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Study Streak */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            background: 'rgba(245, 158, 11, 0.12)', 
            border: '1px solid rgba(245, 158, 11, 0.3)',
            padding: '6px 12px', 
            borderRadius: '9999px',
            fontSize: '0.85rem',
            color: '#fbbf24',
            fontWeight: 600
          }}>
            <Flame size={16} color="#f59e0b" fill="#f59e0b" />
            <span>{streak} Day Streak</span>
          </div>

          {/* Progress Ring / Bar Badge */}
          <div style={{ 
            background: 'rgba(6, 182, 212, 0.1)', 
            border: '1px solid rgba(6, 182, 212, 0.3)',
            padding: '6px 12px', 
            borderRadius: '9999px',
            fontSize: '0.85rem',
            color: 'var(--accent-cyan)',
            fontWeight: 700
          }}>
            {completionPercentage}% Complete
          </div>

          {/* Cross Device Sync Button */}
          <button 
            className="btn btn-secondary"
            onClick={openSyncModal}
            title="Scan QR code to open on mobile or sync across devices"
            style={{ padding: '8px 12px', fontSize: '0.85rem' }}
          >
            <Smartphone size={16} color="var(--accent-cyan)" />
            Mobile Sync
          </button>
        </div>

      </div>
    </header>
  );
}
