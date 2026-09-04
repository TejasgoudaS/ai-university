import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const tmpProgressPath = join(tmpdir(), 'learning_progress.json');

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Sync-Key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const syncKey = req.headers['x-sync-key'] || req.query.syncKey || 'user_progress';

  // 1. Vercel KV / Upstash Redis (Lightweight 1-Click Storage on Vercel)
  if (kvUrl && kvToken) {
    if (req.method === 'GET') {
      try {
        const response = await fetch(`${kvUrl}/get/${syncKey}`, {
          headers: { Authorization: `Bearer ${kvToken}` }
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.result) {
            const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
            return res.status(200).json(parsed);
          }
        }
      } catch (err) {
        console.error('Vercel KV fetch error:', err);
      }
    } else if (req.method === 'POST') {
      try {
        await fetch(`${kvUrl}/set/${syncKey}`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${kvToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(JSON.stringify(req.body))
        });
        return res.status(200).json({ success: true, progress: req.body });
      } catch (err) {
        console.error('Vercel KV save error:', err);
      }
    }
  }

  // 2. Serverless / Local Disk Fallback
  if (req.method === 'GET') {
    if (existsSync(tmpProgressPath)) {
      try {
        const data = JSON.parse(readFileSync(tmpProgressPath, 'utf8'));
        return res.status(200).json(data);
      } catch(e){}
    }
    return res.status(200).json({ items: {}, streak: 1, lastActive: null, notes: {} });
  }

  if (req.method === 'POST') {
    try {
      writeFileSync(tmpProgressPath, JSON.stringify(req.body, null, 2));
    } catch(e){}
    return res.status(200).json({ success: true, progress: req.body });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
