import { PHASE_1_CONCEPTS } from './phase1.js';
import { PHASE_2_CONCEPTS } from './phase2.js';
import { PHASE_3_CONCEPTS } from './phase3.js';
import { PHASE_4_CONCEPTS } from './phase4.js';
import { PHASE_5_CONCEPTS } from './phase5.js';
import { PHASE_6_CONCEPTS } from './phase6.js';
import { PHASE_7_CONCEPTS } from './phase7.js';
import { PHASE_8_CONCEPTS } from './phase8.js';

export const ALL_CONCEPTS = {
  ...PHASE_1_CONCEPTS,
  ...PHASE_2_CONCEPTS,
  ...PHASE_3_CONCEPTS,
  ...PHASE_4_CONCEPTS,
  ...PHASE_5_CONCEPTS,
  ...PHASE_6_CONCEPTS,
  ...PHASE_7_CONCEPTS,
  ...PHASE_8_CONCEPTS,
  "cqrs trade-offs and data retention": {
    ...PHASE_4_CONCEPTS["cqrs trade-offs"],
    title: "CQRS Trade-offs & Data Retention",
    tagline: "Separating write/read models (CQRS) while enforcing automated TTL, archival, and deletion cascades (Data Retention).",
    howItWorks: [
      ...PHASE_4_CONCEPTS["cqrs trade-offs"].howItWorks,
      ...PHASE_4_CONCEPTS["data retention"].howItWorks
    ]
  },
  "rate limits and token budget management": {
    ...PHASE_5_CONCEPTS["token budget management"],
    title: "Rate Limits & Token Budget Management",
    tagline: "Protecting upstream LLM quotas (RPM/TPM) while capping per-tenant token spend and preventing runaway loops.",
    diagramType: "distributed-resilience",
    howItWorks: [
      ...PHASE_4_CONCEPTS["rate limiting"].howItWorks,
      ...PHASE_5_CONCEPTS["token budget management"].howItWorks
    ]
  }
};

function resolveSmartDiagramType(existingType, key, topicTitle) {
  if (existingType && existingType !== 'default') return existingType;
  const text = `${key} ${topicTitle}`.toLowerCase();

  if (/async|event loop|thread|process|gil|semaphore|queue|concurrency|lock|race|deadlock|compare-and-set|lease|fencing/.test(text)) return 'async-concurrency';
  if (/rest|http|api|pagination|versioning|gateway|grpc|service boundary|service discovery|saga|distributed transaction/.test(text)) return 'api-gateway';
  if (/sql|join|index|query plan|transaction|isolation|pool|migration|normalization|jsonb|redis|replica|partition|cqrs|data retention|data model/.test(text)) return 'database-sql';
  if (/unit|integration|contract|pytest|mock|property-based|testcontainer|static analysis|linting|type checking|coverage|test report/.test(text)) return 'testing-pyramid';
  if (/embedding|vector|cosine|dot product|normalization|nearest neighbour|hnsw|ivf|recall\/latency/.test(text)) return 'embeddings-vector';
  if (/file parsing|ocr|layout-aware|chunk|overlap|table handling|deduplication|ingestion|contextual retrieval/.test(text)) return 'chunking-ingestion';
  if (/eval|golden|precision|recall|mrr|ndcg|relevance|faithfulness|human review|judge|kappa|agreement|regression|benchmark/.test(text)) return 'evals-triad';
  if (/langgraph|graph state|nodes|edges|conditional|reducer|cycle|checkpoint|interrupt|resumption|subgraph/.test(text)) return 'langgraph-state';
  if (/mcp|host|client|server|resource|transport|tool discovery|capability/.test(text)) return 'mcp-protocol';
  if (/cap theorem|consistency|replication|quorum|leader election|partition/.test(text)) return 'cap-consensus';
  if (/kafka|topic|offset|consumer group|ordering|delivery semantic|outbox|dead-letter|dlq/.test(text)) return 'kafka-events';
  if (/docker|image|multi-stage|kubernetes|pod|deployment|service|ingress|config map|probe|requests\/limits|autoscaling|gpu scheduling|node pool|quota|cold start|terraform|gitops|helm|canary|fleet/.test(text)) return 'kubernetes-cluster';
  if (/metric|log|trace|opentelemetry|otel|red\/use|dashboard|alert|sli|slo|sla|error budget|monitoring|runbook|postmortem|observability/.test(text)) return 'otel-observability';
  if (/attention|transformer|positional|rope|rmsnorm|neural|loss function|backprop|optimizer|gradient|tensor|autograd|module|dataloader|training loop|gpu placement|mixed precision|matrix|vector/.test(text)) return 'self-attention';
  if (/quantization|fp8|awq|gptq|gguf|pruning|distillation|sft|fine-tuning|instruction tuning|dataset preparation|overfitting/.test(text)) return 'quantization-sft';
  if (/rag|retrieval|rerank|bm25|hybrid|citation/.test(text)) return 'rag-pipeline';
  if (/agent|react|plan-and-execute|supervisor|handoff|specialist|memory|summarization/.test(text)) return 'agent-loop';
  if (/prompt|token|context|model routing|model registry|model versioning/.test(text)) return 'context-window';
  if (/security|iam|vpc|subnet|kms|privatelink|audit|pii|injection|sandbox|policy|consent|compliance|risk/.test(text)) return 'security-guardrails';
  return 'default';
}

export function getSubConceptGuide(conceptName, topicTitle = '', phaseTitle = '', topicDescription = '') {
  const raw = (conceptName || '').trim();
  const key = raw.toLowerCase();

  if (ALL_CONCEPTS[key]) {
    const entry = ALL_CONCEPTS[key];
    return { ...entry, diagramType: resolveSmartDiagramType(entry.diagramType, key, topicTitle) };
  }

  // Fallback normalized lookup (strip punctuation/extra spaces)
  const normalized = key.replace(/\s+/g, ' ');
  if (ALL_CONCEPTS[normalized]) {
    const entry = ALL_CONCEPTS[normalized];
    return { ...entry, diagramType: resolveSmartDiagramType(entry.diagramType, normalized, topicTitle) };
  }

  // Safe contextual fallback if an unknown concept is ever added to checklist_data.json
  return {
    title: raw,
    tagline: `Core sub-concept of ${topicTitle || 'AI Systems Engineering'}.`,
    diagramType: 'default',
    intuition: `${raw} is an essential building block within ${topicTitle || 'this phase'}. ${topicDescription || ''}`,
    howItWorks: [
      `Define the role and boundaries of ${raw} within ${topicTitle}.`,
      `Implement ${raw} with explicit validation, error handling, and observability.`,
      `Benchmark latency, cost, and reliability under realistic production load.`
    ],
    deepDive: `${raw} is part of ${phaseTitle} (${topicTitle}). Apply production engineering rigor: enforce clear contracts, bound latency and resource usage, instrument with OpenTelemetry traces, and verify behavior with automated tests and evaluations.`,
    codeExample: null,
    tradeoffs: {
      pros: [`Strengthens reliability and clarity within ${topicTitle}.`],
      cons: [`Adds configuration and operational surface area that must be monitored.`],
      pitfalls: [`Shipping ${raw} without timeouts, validation, or automated regression tests.`]
    },
    interviewQA: [
      {
        q: `How do you design and evaluate ${raw} in a production ${topicTitle} system?`,
        a: `Start from clear functional/non-functional requirements, enforce deterministic boundaries and observability, and validate both happy paths and failure modes.`
      }
    ]
  };
}
