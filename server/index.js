import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import os from 'os';
import QRCode from 'qrcode';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 5000;
const VITE_PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const checklistPath = path.join(rootDir, 'src', 'data', 'checklist_data.json');
const progressPath = path.join(rootDir, 'learning_progress.json');

// Helper to get local IP addresses for cross-device access
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const k in interfaces) {
    for (const k2 in interfaces[k]) {
      const address = interfaces[k][k2];
      if (address.family === 'IPv4' && !address.internal) {
        addresses.push(address.address);
      }
    }
  }
  return addresses.length > 0 ? addresses : ['127.0.0.1'];
}

// Ensure default progress file exists
function loadProgress() {
  if (fs.existsSync(progressPath)) {
    try {
      const data = fs.readFileSync(progressPath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading progress file:', e);
    }
  }
  return { items: {}, streak: 0, lastActive: null, notes: {}, targetDate: null };
}

function saveProgress(data) {
  try {
    fs.writeFileSync(progressPath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('Error saving progress file:', e);
    return false;
  }
}

// API Routes
app.get('/api/checklist', (req, res) => {
  if (fs.existsSync(checklistPath)) {
    res.sendFile(checklistPath);
  } else {
    res.status(404).json({ error: 'Checklist data not found. Please run parser.' });
  }
});

app.get('/api/progress', (req, res) => {
  const progress = loadProgress();
  res.json(progress);
});

app.post('/api/progress', (req, res) => {
  const newProgress = req.body;
  const current = loadProgress();
  
  // Calculate study streak
  const today = new Date().toISOString().split('T')[0];
  let streak = current.streak || 0;
  let lastActive = current.lastActive;

  if (lastActive !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (lastActive === yesterday) {
      streak += 1;
    } else if (!lastActive) {
      streak = 1;
    } else {
      streak = 1;
    }
    lastActive = today;
  }

  const updated = {
    ...current,
    ...newProgress,
    streak,
    lastActive,
    updatedAt: new Date().toISOString()
  };

  if (saveProgress(updated)) {
    res.json({ success: true, progress: updated });
  } else {
    res.status(500).json({ error: 'Failed to persist progress to disk' });
  }
});

app.get('/api/network-info', async (req, res) => {
  const ips = getLocalIPs();
  const primaryIP = ips[0];
  const networkUrl = `http://${primaryIP}:${VITE_PORT}`;

  let qrCodeDataUrl = '';
  try {
    qrCodeDataUrl = await QRCode.toDataURL(networkUrl, {
      margin: 1,
      color: { dark: '#06b6d4', light: '#0f172a' }
    });
  } catch (err) {
    console.error('QR code generation failed:', err);
  }

  res.json({
    localIPs: ips,
    primaryIP,
    vitePort: VITE_PORT,
    serverPort: PORT,
    networkUrl,
    qrCodeDataUrl
  });
});

app.get('/api/export', (req, res) => {
  const progress = loadProgress();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=ai_learning_progress_backup.json');
  res.send(JSON.stringify(progress, null, 2));
});

app.post('/api/import', (req, res) => {
  const importedData = req.body;
  if (!importedData || typeof importedData !== 'object') {
    return res.status(400).json({ error: 'Invalid backup format' });
  }
  if (saveProgress(importedData)) {
    res.json({ success: true, progress: importedData });
  } else {
    res.status(500).json({ error: 'Failed to import backup' });
  }
});

// Serve frontend in production build if dist exists
const distPath = path.join(rootDir, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log(`====================================================`);
  console.log(`🚀 AI Learning Tracker Backend running on port ${PORT}`);
  console.log(`📱 Local Access: http://localhost:${PORT}`);
  ips.forEach(ip => {
    console.log(`🌐 Network Access (Phone/Tablet): http://${ip}:${VITE_PORT}`);
  });
  console.log(`====================================================`);
});
