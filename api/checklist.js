import { readFileSync } from 'fs';
import { join } from 'path';

export default function handler(req, res) {
  try {
    const filePath = join(process.cwd(), 'src', 'data', 'checklist_data.json');
    const fileData = readFileSync(filePath, 'utf8');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
    res.status(200).send(fileData);
  } catch (error) {
    res.status(500).json({ error: 'Checklist data not found' });
  }
}
