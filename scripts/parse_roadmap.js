import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlPath = path.join(__dirname, '..', 'ai_systems_agentic_ai_roadmap.html');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'checklist_data.json');

fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const html = fs.readFileSync(htmlPath, 'utf8');

// Extract the <script> block and evaluate only the data constants
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  throw new Error('Could not find <script> block in ai_systems_agentic_ai_roadmap.html');
}

const scriptContent = scriptMatch[1];
const dataCutoff = scriptContent.indexOf('const STORAGE_KEY');
const dataScript = dataCutoff !== -1 ? scriptContent.slice(0, dataCutoff) : scriptContent;

const sandbox = {};
vm.runInNewContext(
  `${dataScript}\nthis.__DATA__ = { roadmap, projects, questionGroups, readinessItems };`,
  sandbox
);

const { roadmap, projects, questionGroups, readinessItems } = sandbox.__DATA__;

// Helper to split comma-separated concept description into clean concept chips
function splitConcepts(desc) {
  if (!desc) return [];
  const cleaned = desc.replace(/\.$/, '').trim();
  // Split on commas or semicolons, keeping parenthetical or slash phrases intact
  return cleaned
    .split(/,\s*|;\s*/)
    .map(s => s.replace(/^and\s+/i, '').trim())
    .filter(Boolean);
}

// Extract HTML metadata (certifications, weekly plan, hiring roles, skill clusters, interview rounds, sources)
function stripTags(str) {
  return str.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&ndash;/g, '–').trim();
}

const phases = [];
const sections = [];
let totalItemsCount = 0;

roadmap.forEach((phaseObj, pIdx) => {
  const phaseNum = pIdx + 1;
  // Split "Phase 1 · Core engineering foundations"
  const titleParts = phaseObj.title.split('·').map(s => s.trim());
  const shortTitle = titleParts[1] || phaseObj.title;

  phases.push({
    id: phaseNum,
    name: phaseObj.title,
    shortTitle,
    time: phaseObj.time,
    goal: phaseObj.goal,
    deliverable: phaseObj.deliverable,
    topicCount: phaseObj.topics.length
  });

  const topicItems = phaseObj.topics.map((t, tIdx) => {
    totalItemsCount++;
    const [title, description] = t;
    const concepts = splitConcepts(description);
    return {
      id: `p${phaseNum}-t${tIdx + 1}`,
      legacyId: `p${pIdx}t${tIdx}`,
      title,
      description,
      concepts,
      phase: phaseNum,
      phaseTitle: phaseObj.title
    };
  });

  sections.push({
    id: `phase-${phaseNum}`,
    num: phaseNum,
    title: shortTitle,
    fullTitle: phaseObj.title,
    time: phaseObj.time,
    goal: phaseObj.goal,
    deliverable: phaseObj.deliverable,
    phase: phaseNum,
    tier: phaseNum <= 3 ? 'Core' : phaseNum <= 6 ? 'Scale & Ops' : 'Mastery',
    items: topicItems,
    subsections: []
  });
});

// Structure Portfolio Projects
const structuredProjects = projects.map((p, idx) => ({
  id: `proj-${idx + 1}`,
  index: idx,
  title: p[0],
  description: p[1],
  stack: p[2].split(',').map(s => s.trim()).filter(Boolean),
  capabilities: p[3].replace(/\.$/, '').split(';').map(s => s.trim()).filter(Boolean),
  interviewValue: p[4]
}));

// Structure Interview Rounds from HTML
const rounds = [];
const roundMatches = html.matchAll(/<div class="round"><b>(.*?)<\/b><span class="muted">(.*?)<\/span><\/div>/g);
for (const m of roundMatches) {
  rounds.push({
    title: stripTags(m[1]),
    description: stripTags(m[2])
  });
}

// Structure Interview Question Groups
const structuredQuestions = {
  aiQuestions: {
    id: 'aiQuestions',
    label: 'AI & Agentic AI',
    items: questionGroups.aiQuestions.map((q, i) => ({ id: `aiQuestions-${i}`, text: q }))
  },
  designQuestions: {
    id: 'designQuestions',
    label: 'System Design',
    items: questionGroups.designQuestions.map((q, i) => ({ id: `designQuestions-${i}`, text: q }))
  },
  distributedQuestions: {
    id: 'distributedQuestions',
    label: 'Distributed Systems',
    items: questionGroups.distributedQuestions.map((q, i) => ({ id: `distributedQuestions-${i}`, text: q }))
  },
  leadQuestions: {
    id: 'leadQuestions',
    label: 'Production & Leadership',
    items: questionGroups.leadQuestions.map((q, i) => ({ id: `leadQuestions-${i}`, text: q }))
  }
};

const structuredReadiness = readinessItems.map((text, idx) => ({
  id: `readiness-${idx}`,
  text
}));

// Extract Skill Clusters
const skillClusters = [];
const skillMatches = html.matchAll(/<div class="skillrow"><span>(.*?)<\/span><div class="smallbar"><span style="width:(\d+)%"><\/span><\/div><b>(.*?)<\/b><\/div>/g);
for (const m of skillMatches) {
  skillClusters.push({
    name: stripTags(m[1]),
    weight: parseInt(m[2], 10),
    level: stripTags(m[3])
  });
}

// Extract Target Roles
const targetRoles = [];
const hiringSection = html.match(/<section id="hiring"[\s\S]*?<\/section>/);
if (hiringSection) {
  const roleMatches = hiringSection[0].matchAll(/<div class="mini"><h3>(.*?)<\/h3><p>(.*?)<\/p>((?:<span class="tag">.*?<\/span>)+)<\/div>/g);
  for (const m of roleMatches) {
    const tags = [...m[3].matchAll(/<span class="tag">(.*?)<\/span>/g)].map(t => stripTags(t[1]));
    targetRoles.push({
      title: stripTags(m[1]),
      description: stripTags(m[2]),
      tags
    });
  }
}

// Extract Certifications
const certifications = [];
const certsSection = html.match(/<section id="certs"[\s\S]*?<\/section>/);
if (certsSection) {
  const rowMatches = certsSection[0].matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g);
  for (const m of rowMatches) {
    certifications.push({
      id: `cert-${certifications.length + 1}`,
      name: stripTags(m[1]),
      reason: stripTags(m[2]),
      priority: stripTags(m[3])
    });
  }
}

// Extract Weekly Plan
const weeklyPlan = [];
const weeklySection = html.match(/<section id="weekly"[\s\S]*?<\/section>/);
if (weeklySection) {
  const rowMatches = weeklySection[0].matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g);
  for (const m of rowMatches) {
    weeklyPlan.push({
      day: stripTags(m[1]),
      focus: stripTags(m[2]),
      target: stripTags(m[3])
    });
  }
}

// Extract Sources
const sources = [];
const sourcesSection = html.match(/<section id="sources"[\s\S]*?<\/section>/);
if (sourcesSection) {
  const liMatches = sourcesSection[0].matchAll(/<li><a href="(.*?)"[^>]*>(.*?)<\/a>\s*·\s*(.*?)<\/li>/g);
  for (const m of liMatches) {
    sources.push({
      url: m[1],
      title: stripTags(m[2]),
      summary: stripTags(m[3])
    });
  }
}

const output = {
  source: 'ai_systems_agentic_ai_roadmap.html',
  title: 'AI Systems + Agentic AI + Distributed Systems',
  subtitle: '2-Month Intensive Sprint (8 Weeks) & Progress Tracker',
  generatedAt: new Date().toISOString(),
  totalSections: sections.length,
  totalItemsCount,
  phases,
  sections,
  projects: structuredProjects,
  interviewPrep: {
    rounds,
    questionGroups: structuredQuestions,
    readinessItems: structuredReadiness
  },
  hiring: {
    skillClusters,
    targetRoles
  },
  certifications,
  weeklyPlan,
  sources
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8');
console.log(
  `Parsed ${phases.length} phases, ${totalItemsCount} topics, ${structuredProjects.length} projects, ` +
  `${Object.values(structuredQuestions).reduce((n, g) => n + g.items.length, 0)} interview questions, ` +
  `and ${structuredReadiness.length} readiness items into ${outputPath}`
);
