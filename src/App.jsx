import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import DashboardOverview from './components/DashboardOverview.jsx';
import TrackerView from './components/TrackerView.jsx';
import RoadmapView from './components/RoadmapView.jsx';
import FlashcardView from './components/FlashcardView.jsx';
import SyncModal from './components/SyncModal.jsx';

import fallbackChecklistData from './data/checklist_data.json';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [checklistData, setChecklistData] = useState(fallbackChecklistData);
  const [progressState, setProgressState] = useState({ items: {}, streak: 1, lastActive: null, notes: {} });
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load checklist and progress on launch
  useEffect(() => {
    fetch('/api/checklist')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => setChecklistData(data))
      .catch(() => console.log('Using local fallback checklist data'));

    fetch('/api/progress')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setProgressState(data);
        setIsLoading(false);
      })
      .catch(() => {
        const saved = localStorage.getItem('ai_learning_progress');
        if (saved) {
          try { setProgressState(JSON.parse(saved)); } catch(e){}
        }
        setIsLoading(false);
      });
  }, []);

  const updateItemProgress = (itemId, updates) => {
    setProgressState(prev => {
      const currentItems = prev.items || {};
      const existing = currentItems[itemId] || {};
      const updatedItems = {
        ...currentItems,
        [itemId]: { ...existing, ...updates }
      };

      const newState = {
        ...prev,
        items: updatedItems
      };

      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(err => console.error('API sync error:', err));

      localStorage.setItem('ai_learning_progress', JSON.stringify(newState));

      return newState;
    });
  };

  const bulkUpdateSection = (section, targetStatus = 'mastered') => {
    setProgressState(prev => {
      const updatedItems = { ...(prev.items || {}) };

      const applyToItem = (it) => {
        updatedItems[it.id] = {
          checked: targetStatus === 'mastered',
          status: targetStatus,
          confidence: targetStatus === 'mastered' ? 5 : 0,
          updatedAt: new Date().toISOString()
        };
      };

      (section.items || []).forEach(applyToItem);
      (section.subsections || []).forEach(sub => {
        (sub.items || []).forEach(applyToItem);
        (sub.content || []).forEach(c => {
          if (c.items) c.items.forEach(applyToItem);
        });
      });

      const newState = {
        ...prev,
        items: updatedItems
      };

      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      });
      localStorage.setItem('ai_learning_progress', JSON.stringify(newState));

      return newState;
    });
  };

  const totalItems = checklistData.totalItemsCount || 1;
  let masteredCount = 0;
  Object.values(progressState.items || {}).forEach(it => {
    if (it.status === 'mastered' || it.checked) masteredCount++;
  });
  const overallPercentage = Math.round((masteredCount / totalItems) * 100);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-cyan)' }}>
        <h2>Loading AI Learning Dashboard...</h2>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        completionPercentage={overallPercentage}
        streak={progressState.streak || 1}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        openSyncModal={() => setIsSyncModalOpen(true)}
      />

      {/* Main Body Content */}
      <main className="app-container" style={{ flex: 1, paddingBottom: '50px' }}>
        
        {activeTab === 'overview' && (
          <DashboardOverview 
            checklistData={checklistData}
            progressState={progressState}
            setActiveTab={setActiveTab}
            onSelectItem={() => {}}
          />
        )}

        {activeTab === 'tracker' && (
          <TrackerView 
            checklistData={checklistData}
            progressState={progressState}
            updateItemProgress={updateItemProgress}
            bulkUpdateSection={bulkUpdateSection}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView 
            checklistData={checklistData}
            progressState={progressState}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardView 
            checklistData={checklistData}
            progressState={progressState}
            updateItemProgress={updateItemProgress}
          />
        )}

      </main>

      {/* Cross Device Sync Modal */}
      <SyncModal 
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        progressState={progressState}
        setProgressState={setProgressState}
      />

    </div>
  );
}
