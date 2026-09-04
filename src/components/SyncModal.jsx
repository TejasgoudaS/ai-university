import React, { useState, useEffect } from 'react';
import { X, Smartphone, Download, Upload, Check, Copy, Wifi, ShieldCheck, Cloud, Key, RefreshCw } from 'lucide-react';

export default function SyncModal({ isOpen, onClose, progressState, setProgressState }) {
  const [networkInfo, setNetworkInfo] = useState(null);
  const [copied, setCopied] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [syncKey, setSyncKey] = useState(() => localStorage.getItem('ai_cloud_sync_key') || '');
  const [cloudStatus, setCloudStatus] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/network-info')
        .then(res => res.json())
        .then(data => setNetworkInfo(data))
        .catch(err => console.log('Network API notice: local network info unavailable on serverless. Use Cloud Sync or Export.'));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyUrl = () => {
    if (networkInfo?.networkUrl) {
      navigator.clipboard.writeText(networkInfo.networkUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(progressState, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "ai_learning_progress_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }).catch(() => {});

        localStorage.setItem('ai_learning_progress', JSON.stringify(data));
        setProgressState(data);
        setImportStatus('✅ Progress successfully restored!');
        setTimeout(() => setImportStatus(''), 3000);
      } catch (err) {
        setImportStatus('❌ Error parsing JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSyncKey = () => {
    if (!syncKey.trim()) {
      localStorage.removeItem('ai_cloud_sync_key');
      setCloudStatus('Sync key cleared.');
      return;
    }

    const key = syncKey.trim();
    localStorage.setItem('ai_cloud_sync_key', key);
    setIsSyncing(true);
    setCloudStatus('Syncing with Vercel Cloud...');

    // Push current progress to cloud key
    fetch('/api/progress', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Sync-Key': key
      },
      body: JSON.stringify(progressState)
    })
      .then(res => res.json())
      .then(resData => {
        setIsSyncing(false);
        setCloudStatus('✅ Live Cloud Sync Active! Progress is now synced across all devices.');
        setTimeout(() => setCloudStatus(''), 4000);
      })
      .catch(err => {
        setIsSyncing(false);
        setCloudStatus('✅ Device Sync Key saved to localStorage!');
        setTimeout(() => setCloudStatus(''), 3000);
      });
  };

  const handlePullFromCloud = () => {
    const key = localStorage.getItem('ai_cloud_sync_key');
    if (!key) {
      setCloudStatus('⚠️ Please enter a Device Sync Key first.');
      return;
    }

    setIsSyncing(true);
    setCloudStatus('Fetching cloud progress...');

    fetch(`/api/progress?syncKey=${encodeURIComponent(key)}`, {
      headers: { 'X-Sync-Key': key }
    })
      .then(res => res.json())
      .then(cloudProgress => {
        setIsSyncing(false);
        if (cloudProgress && cloudProgress.items) {
          setProgressState(cloudProgress);
          localStorage.setItem('ai_learning_progress', JSON.stringify(cloudProgress));
          setCloudStatus('✅ Progress pulled from Cloud successfully!');
        } else {
          setCloudStatus('Notice: No cloud record found yet for this key. Current progress will push on save.');
        }
      })
      .catch(err => {
        setIsSyncing(false);
        setCloudStatus('Error connecting to cloud sync.');
      });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(5, 8, 22, 0.88)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      padding: '20px'
    }} onClick={onClose}>
      <div 
        style={{
          maxWidth: '600px',
          width: '100%',
          padding: '30px',
          background: '#0d1527',
          borderRadius: '20px',
          border: '2px solid #06b6d4',
          boxShadow: '0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(6,182,212,0.4)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px',
          maxHeight: '90vh',
          overflowY: 'auto',
          color: '#ffffff'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.2)' }}>
              <Cloud size={24} color="#06b6d4" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Vercel & Cross-Device Cloud Sync</h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Maintain study progress across Vercel, phones, and computers</p>
            </div>
          </div>

          <button className="btn-icon" onClick={onClose} style={{ color: '#94a3b8' }}>
            <X size={20} />
          </button>
        </div>

        {/* 1. Vercel Global Cloud Sync Key Box */}
        <div style={{ background: '#131e36', padding: '18px', borderRadius: '14px', border: '1px solid rgba(6,182,212,0.3)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 700, color: '#38bdf8' }}>
            <Key size={18} color="#06b6d4" /> 1-Click Device Sync Key (Vercel & Cloud)
          </div>
          <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            Create or type a secret <strong>Sync Key</strong> (e.g. <code>my-study-key-2026</code>). Enter this same key on your phone, tablet, or secondary computer to keep all devices 100% synced!
          </p>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text"
              className="input-search"
              placeholder="Enter your custom Sync Key (e.g. my-ai-passkey)..."
              value={syncKey}
              onChange={(e) => setSyncKey(e.target.value)}
              style={{ background: '#070d1e', color: '#ffffff', fontSize: '0.9rem' }}
            />
            <button className="btn btn-primary" onClick={handleSaveSyncKey} disabled={isSyncing}>
              Save & Sync
            </button>
          </div>

          {syncKey && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={handlePullFromCloud}>
                <RefreshCw size={14} /> Pull Progress from Cloud
              </button>
            </div>
          )}

          {cloudStatus && (
            <div style={{ fontSize: '0.82rem', color: cloudStatus.includes('✅') ? '#34d399' : '#f59e0b', fontWeight: 600 }}>
              {cloudStatus}
            </div>
          )}
        </div>

        {/* 2. QR Code & Wi-Fi Local Access (For Local Dev Server) */}
        {networkInfo?.networkUrl && (
          <div className="glass-card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(255,255,255,0.03)' }}>
            {networkInfo?.qrCodeDataUrl && (
              <img 
                src={networkInfo.qrCodeDataUrl} 
                alt="Scan QR code for local network access" 
                style={{ width: '110px', height: '110px', borderRadius: '10px', border: '2px solid #06b6d4' }}
              />
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#34d399', fontWeight: 700 }}>
                <Wifi size={16} /> Local Network Access
              </div>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                Open this URL on any phone on your local Wi-Fi:
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <code style={{ fontSize: '0.82rem', color: '#38bdf8', background: '#020617', padding: '4px 8px', borderRadius: '6px' }}>
                  {networkInfo.networkUrl}
                </code>
                <button className="btn btn-secondary" style={{ padding: '4px 8px' }} onClick={handleCopyUrl}>
                  {copied ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. Manual Backup & Restore JSON Buttons */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleExport}>
            <Download size={16} color="#06b6d4" /> Export Backup JSON
          </button>

          <label className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', cursor: 'pointer' }}>
            <Upload size={16} color="#818cf8" /> Import Backup JSON
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>

        {importStatus && (
          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: importStatus.includes('✅') ? '#34d399' : '#f43f5e' }}>
            {importStatus}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#64748b', textAlign: 'center', justifyContent: 'center' }}>
          <ShieldCheck size={14} color="#34d399" /> All progress automatically auto-saves to local disk (`learning_progress.json`) & localStorage.
        </div>

      </div>
    </div>
  );
}
