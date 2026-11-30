import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import DashboardOverview from './components/DashboardOverview.jsx';
import TrackerView from './components/TrackerView.jsx';
import RoadmapView from './components/RoadmapView.jsx';
import InterviewsView from './components/InterviewsView.jsx';
import FlashcardView from './components/FlashcardView.jsx';
import SyncModal from './components/SyncModal.jsx';

import fallbackChecklistData from './data/checklist_data.json';

const DEFAULT_PROGRESS = {
  items: {},
  subConcepts: {},
  projects: {},
  questions: {},
  readiness: {},
  certifications: {},
  weeklyChecks: {},
  notes: {},
  streak: 1,
  lastActive: null
};

const STORAGE_KEY = 'ai_learning_progress';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhaseFilter, setSelectedPhaseFilter] = useState('all');
  const [checklistData, setChecklistData] = useState(fallbackChecklistData);
  const [progressState, setProgressState] = useState(DEFAULT_PROGRESS);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const persistProgress = useCallback((newState) => {
    const syncKey = localStorage.getItem('ai_cloud_sync_key');
    const headers = { 'Content-Type': 'application/json' };
    if (syncKey) headers['X-Sync-Key'] = syncKey;

    fetch('/api/progress', {
      method: 'POST',
      headers,
      body: JSON.stringify(newState)
    }).catch(() => {});

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
  }, []);

  // Load roadmap checklist and progress on launch
  useEffect(() => {
    fetch('/api/checklist')
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (data && data.phases && data.sections) {
          setChecklistData(data);
        }
      })
      .catch(() => console.log('Using bundled roadmap data'));

    const syncKey = localStorage.getItem('ai_cloud_sync_key');
    const progressUrl = syncKey ? `/api/progress?syncKey=${encodeURIComponent(syncKey)}` : '/api/progress';

    fetch(progressUrl, syncKey ? { headers: { 'X-Sync-Key': syncKey } } : undefined)
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (data && typeof data === 'object') {
          setProgressState({ ...DEFAULT_PROGRESS, ...data });
        }
        setIsLoading(false);
      })
      .catch(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          try {
            setProgressState({ ...DEFAULT_PROGRESS, ...JSON.parse(saved) });
          } catch (e) {}
        }
        setIsLoading(false);
      });
  }, []);

  const updateProgressState = useCallback((updater) => {
    setProgressState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const merged = { ...DEFAULT_PROGRESS, ...next, updatedAt: new Date().toISOString() };
      persistProgress(merged);
      return merged;
    });
  }, [persistProgress]);

  const updateItemProgress = useCallback((itemId, updates) => {
    updateProgressState(prev => {
      const currentItems = prev.items || {};
      const existing = currentItems[itemId] || {};
      return {
        ...prev,
        items: {
          ...currentItems,
          [itemId]: { ...existing, ...updates }
        }
      };
    });
  }, [updateProgressState]);

  const toggleSubConcept = useCallback((topicId, conceptIdx) => {
    const key = `${topicId}::${conceptIdx}`;
    updateProgressState(prev => {
      const current = prev.subConcepts || {};
      return {
        ...prev,
        subConcepts: {
          ...current,
          [key]: !current[key]
        }
      };
    });
  }, [updateProgressState]);

  const bulkUpdateSection = useCallback((section, targetStatus = 'mastered') => {
    updateProgressState(prev => {
      const updatedItems = { ...(prev.items || {}) };
      const applyToItem = (it) => {
        updatedItems[it.id] = {
          ...(updatedItems[it.id] || {}),
          checked: targetStatus === 'mastered',
          status: targetStatus,
          confidence: targetStatus === 'mastered' ? 5 : 0,
          updatedAt: new Date().toISOString()
        };
      };

      (section.items || []).forEach(applyToItem);
      return { ...prev, items: updatedItems };
    });
  }, [updateProgressState]);

  const navigateToPhase = useCallback((phaseId) => {
    setSelectedPhaseFilter(String(phaseId));
    setActiveTab('tracker');
  }, []);

  // Compute overall completion percentage
  const totalItems = checklistData.totalItemsCount || 1;
  let masteredCount = 0;
  (checklistData.sections || []).forEach(sec => {
    (sec.items || []).forEach(it => {
      const s = (progressState.items || {})[it.id];
      if (s && (s.status === 'mastered' || s.checked)) masteredCount++;
    });
  });
  const overallPercentage = Math.round((masteredCount / totalItems) * 100);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100vh', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-cyan)' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid rgba(34,211,238,0.2)', borderTopColor: 'var(--accent-cyan)', animation: 'spin 0.8s linear infinite' }} />
        <h2 style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Loading AI Systems & Agentic AI Roadmap...</h2>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        completionPercentage={overallPercentage}
        masteredCount={masteredCount}
        totalItems={totalItems}
        streak={progressState.streak || 1}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        openSyncModal={() => setIsSyncModalOpen(true)}
      />

      <main className="app-container" style={{ flex: 1, paddingBottom: '64px' }}>
        {activeTab === 'overview' && (
          <DashboardOverview
            checklistData={checklistData}
            progressState={progressState}
            setActiveTab={setActiveTab}
            navigateToPhase={navigateToPhase}
            updateProgressState={updateProgressState}
          />
        )}

        {activeTab === 'tracker' && (
          <TrackerView
            checklistData={checklistData}
            progressState={progressState}
            updateItemProgress={updateItemProgress}
            toggleSubConcept={toggleSubConcept}
            updateProgressState={updateProgressState}
            bulkUpdateSection={bulkUpdateSection}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedPhaseFilter={selectedPhaseFilter}
            setSelectedPhaseFilter={setSelectedPhaseFilter}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            checklistData={checklistData}
            progressState={progressState}
            updateProgressState={updateProgressState}
            navigateToPhase={navigateToPhase}
          />
        )}

        {activeTab === 'interviews' && (
          <InterviewsView
            checklistData={checklistData}
            progressState={progressState}
            updateProgressState={updateProgressState}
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

      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        progressState={progressState}
        setProgressState={(next) => {
          const merged = { ...DEFAULT_PROGRESS, ...next };
          setProgressState(merged);
          persistProgress(merged);
        }}
      />
    </div>
  );
}
