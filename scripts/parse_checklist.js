import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mdPath = path.join(__dirname, '..', 'Senior_AI_Engineer_Interview_Master_Checklist.md');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'checklist_data.json');

// Ensure directory exists
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const content = fs.readFileSync(mdPath, 'utf8');

// Mapping section numbers to Phase (1-9) and Tiers based on section 99, 100, 102
const GOLDEN_20_NUMBERS = [1, 2, 5, 8, 12, 71, 15, 16, 19, 18, 29, 32, 33, 34, 38, 40, 41, 43, 44, 36, 43, 44, 48, 56, 55];
const TIER1_NUMBERS = [1, 2, 5, 8, 12, 71, 15, 16, 19, 18, 38, 29, 32, 33, 34, 36, 43, 4.3, 4.1, 56, 3.1, 48, 55, 59];
const TIER2_NUMBERS = [43, 44, 41, 40, 45, 22, 22.3, 24, 25, 26, 27, 28, 53, 52, 54, 50, 51, 57, 58, 68, 49, 66, 67];

function getPhaseForSection(num, title) {
  const t = title.toLowerCase();
  if (num === 1 || num === 2 || num === 5 || num === 3 || num === 4) return 1; // Phase 1: Core SW Dev
  if (num === 6 || num === 7 || num === 8 || num === 9 || num === 10 || num === 11 || num === 12 || num === 71) return 2; // Phase 2: Math & Deep Learning
  if (num >= 13 && num <= 21) return 3; // Phase 3: Transformers & LLM Arch
  if (num >= 29 && num <= 37) return 4; // Phase 4: RAG & Vector DBs
  if (num >= 38 && num <= 47) return 5; // Phase 5: Agents & Orchestration
  if (num >= 22 && num <= 28) return 6; // Phase 6: Fine-tuning & Serving
  if (num >= 52 && num <= 58) return 7; // Phase 7: MLOps, Cloud & Infra
  if ((num >= 59 && num <= 67) || num === 66 || num === 67) return 8; // Phase 8: Security & Optimization
  if (num >= 48 || num >= 76) return 9; // Phase 9: System Design & Deep Dives
  return 1;
}

function getTierForSection(num, title) {
  if (GOLDEN_20_NUMBERS.includes(num)) return 'Golden 20';
  if (TIER1_NUMBERS.includes(num)) return 'Tier 1';
  if (TIER2_NUMBERS.includes(num)) return 'Tier 2';
  return 'Tier 3';
}

function parseChecklist() {
  const lines = content.split('\n');
  const sections = [];
  let currentSection = null;
  let currentSubsection = null;
  let currentSubSub = null;
  let codeBlock = [];
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCode) {
        // closing code block
        inCode = false;
        const codeText = codeBlock.join('\n');
        codeBlock = [];
        if (currentSubSub) {
          currentSubSub.content.push({ type: 'code', text: codeText });
        } else if (currentSubsection) {
          currentSubsection.content.push({ type: 'code', text: codeText });
        } else if (currentSection) {
          currentSection.content.push({ type: 'code', text: codeText });
        }
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeBlock.push(line);
      continue;
    }

    // Match main heading "# 0. Mental Model" or "# 1. Python"
    const mainHeadingMatch = line.match(/^#\s+(\d+)\.\s+(.*)/);
    if (mainHeadingMatch) {
      const num = parseInt(mainHeadingMatch[1], 10);
      const title = mainHeadingMatch[2].trim();
      currentSection = {
        id: `sec-${num}`,
        num: num,
        title: title,
        tier: getTierForSection(num, title),
        phase: getPhaseForSection(num, title),
        subsections: [],
        items: [],
        content: []
      };
      sections.push(currentSection);
      currentSubsection = null;
      currentSubSub = null;
      continue;
    }

    // Match H2 "## 1.1 Python Fundamentals" or "## Tier 1"
    const h2Match = line.match(/^##\s+(.*)/);
    if (h2Match && currentSection) {
      const title = h2Match[1].trim();
      currentSubsection = {
        id: `${currentSection.id}-sub-${currentSection.subsections.length + 1}`,
        title: title,
        items: [],
        content: []
      };
      currentSection.subsections.push(currentSubsection);
      currentSubSub = null;
      continue;
    }

    // Match H3 "### Regression"
    const h3Match = line.match(/^###\s+(.*)/);
    if (h3Match && currentSubsection) {
      const title = h3Match[1].trim();
      currentSubSub = {
        id: `${currentSubsection.id}-group-${currentSubsection.content.length + 1}`,
        title: title,
        items: [],
        content: []
      };
      currentSubsection.content.push(currentSubSub);
      continue;
    }

    // Match bullet point "- item" or "- [ ] item"
    const bulletMatch = line.match(/^\s*-\s+(\[[\s xX]\]\s*)?(.*)/);
    if (bulletMatch) {
      const rawText = bulletMatch[2].trim();
      if (!rawText) continue;

      const itemObj = {
        id: '',
        title: rawText,
        checked: false
      };

      if (currentSubSub) {
        itemObj.id = `${currentSubSub.id}-item-${currentSubSub.items.length + 1}`;
        currentSubSub.items.push(itemObj);
      } else if (currentSubsection) {
        itemObj.id = `${currentSubsection.id}-item-${currentSubsection.items.length + 1}`;
        currentSubsection.items.push(itemObj);
      } else if (currentSection) {
        itemObj.id = `${currentSection.id}-item-${currentSection.items.length + 1}`;
        currentSection.items.push(itemObj);
      }
      continue;
    }

    // Paragraph text or quotes
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('---') && !trimmed.startsWith('>')) {
      if (currentSubSub) {
        currentSubSub.content.push({ type: 'text', text: trimmed });
      } else if (currentSubsection) {
        currentSubsection.content.push({ type: 'text', text: trimmed });
      } else if (currentSection) {
        currentSection.content.push({ type: 'text', text: trimmed });
      }
    }
  }

  // Count total subtopics across all sections
  let totalItemsCount = 0;
  sections.forEach(sec => {
    let secItems = sec.items.length;
    sec.subsections.forEach(sub => {
      secItems += sub.items.length;
      sub.content.forEach(c => {
        if (c.items) secItems += c.items.length;
      });
    });
    sec.totalItems = secItems;
    totalItemsCount += secItems;
  });

  const output = {
    generatedAt: new Date().toISOString(),
    totalSections: sections.length,
    totalItemsCount: totalItemsCount,
    phases: [
      { id: 1, name: 'Phase 1: Python, DSA, SQL & Backend' },
      { id: 2, name: 'Phase 2: Math, ML & Deep Learning' },
      { id: 3, name: 'Phase 3: Transformers & LLM Arch' },
      { id: 4, name: 'Phase 4: RAG, Chunking & Vector DBs' },
      { id: 5, name: 'Phase 5: Tool Calling, Agents & MCP' },
      { id: 6, name: 'Phase 6: Fine-Tuning & Quantization' },
      { id: 7, name: 'Phase 7: MLOps, Cloud & Infrastructure' },
      { id: 8, name: 'Phase 8: Security & Optimization' },
      { id: 9, name: 'Phase 9: System Design & Leadership' }
    ],
    sections: sections
  };

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`Successfully parsed ${sections.length} sections and ${totalItemsCount} total items into ${outputPath}`);
}

parseChecklist();
