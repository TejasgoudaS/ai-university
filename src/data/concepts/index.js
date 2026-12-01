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

export function getSubConceptGuide(conceptName, topicTitle = '', phaseTitle = '', topicDescription = '') {
  const raw = (conceptName || '').trim();
  const key = raw.toLowerCase();

  if (ALL_CONCEPTS[key]) {
    return ALL_CONCEPTS[key];
  }

  // Fallback normalized lookup (strip punctuation/extra spaces)
  const normalized = key.replace(/\s+/g, ' ');
  if (ALL_CONCEPTS[normalized]) {
    return ALL_CONCEPTS[normalized];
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
