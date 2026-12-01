export const PHASE_8_CONCEPTS = {
  // === p8-t1: Architecture leadership ===
  "architecture principles": {
    title: "Architecture Principles",
    tagline: "High-leverage engineering guardrails ('Boring technology by default', 'Explicit trust boundaries', 'Eval before optimize') guiding team autonomy.",
    diagramType: "default",
    intuition: "Staff engineers don't approve every PR—they establish clear principles so 10 teams independently make consistent, sound decisions.",
    howItWorks: [
      "Keep principles concrete and opinionated (e.g., 'Deterministic code before autonomous loops', 'Single primary DB until proven bottleneck').",
      "Pair each principle with its rationale and exception criteria."
    ],
    deepDive: `Good principles resolve tie-breakers in design reviews quickly without politics.`,
    codeExample: { language: "text", title: "Core AI Architecture Principles", code: `1. Measure before optimizing   2. Isolate untrusted context
3. Bound every loop & budget   4. Standardize on OpenAI/OTel contracts` },
    tradeoffs: {
      pros: ["Scales architectural quality across multiple squads without micromanagement."],
      cons: ["Vague platitudes ('Write clean code') add zero value."],
      pitfalls: ["Turning principles into rigid dogma that blocks justified exceptions."]
    },
    interviewQA: [
      { q: "What makes an Architecture Principle actually useful to an engineering org?", a: "It must be specific enough to force a trade-off decision (e.g., 'Default to Postgres+pgvector before adding a dedicated vector DB') and state when to deviate." }
    ]
  },

  "quality attributes": {
    title: "Quality Attributes (Ilities)",
    tagline: "Explicitly prioritizing Availability, Latency, Security, Cost-Efficiency, Modifiability, and Observability per system.",
    diagramType: "default",
    intuition: "You can't maximize every '-ility' simultaneously (max security + max speed + min cost conflict!). Quality attributes force you to rank what matters most.",
    howItWorks: [
      "Rank top 3 non-negotiable attributes for the product (e.g., Latency + Tenant Isolation + Cost for B2B chat).",
      "Tie each attribute to a measurable metric/SLO."
    ],
    deepDive: `In AI systems, **Evaluability** (how easily you can measure quality regressions) is a first-class quality attribute alongside Availability and Latency.`,
    codeExample: { language: "text", title: "Quality Attribute Scenarios", code: `Security: Zero cross-tenant leaks | Latency: p95 TTFT < 700ms | Evaluability: CI eval < 5m` },
    tradeoffs: {
      pros: ["Prevents accidental over-investment in the wrong dimension."],
      cons: ["Requires stakeholder alignment upfront."],
      pitfalls: ["Claiming 'everything is P0' with no trade-off ranking."]
    },
    interviewQA: [
      { q: "Why is 'Evaluability' a critical quality attribute for AI architectures?", a: "If you cannot isolate, trace, and benchmark prompt/retrieval/model changes independently, every iteration becomes blind guesswork." }
    ]
  },

  "adrs": {
    title: "ADRs (Architecture Decision Records)",
    tagline: "Short, immutable Markdown docs in Git recording Context, Decision, Alternatives Considered, and Consequences.",
    diagramType: "default",
    intuition: "Six months from now, a new engineer asks 'Why on earth did we use pgvector instead of Pinecone?' An ADR answers in 2 minutes—including what would trigger revisiting it.",
    howItWorks: [
      "Write 1–2 page Markdown docs in `docs/adr/0004-use-pgvector.md`.",
      "Include: Status, Context, Decision, Options Rejected + Why, Consequences, Revisit Trigger."
    ],
    deepDive: `ADRs are **immutable**: if you change your mind later, write \`ADR-0012\` superseding \`ADR-0004\` rather than erasing history.`,
    codeExample: { language: "markdown", title: "Concise ADR Template", code: `# ADR-004: Use PostgreSQL pgvector for Phase 1 RAG
Status: Accepted | Context: <5M vectors, strict SQL ACLs needed
Decision: pgvector HNSW (halfvec) | Rejected: Dedicated vector DB (dual-write ops)
Revisit Trigger: >30M vectors or >500 QPS filtered ANN bottleneck` },
    tradeoffs: {
      pros: ["Preserves institutional memory and speeds up onboarding & reviews."],
      cons: ["Ignored if kept in scattered Google Docs instead of alongside code in Git."],
      pitfalls: ["Recording only *what* was decided without *why* alternatives were rejected."]
    },
    interviewQA: [
      { q: "What is the most valuable section of an ADR for future engineers?", a: "The 'Alternatives Rejected & Consequences / Revisit Triggers' section—it explains *why* the choice made sense under those constraints and *when* it's time to outgrow it." }
    ]
  },

  "design reviews": {
    title: "Design Reviews (RFCs)",
    tagline: "Collaborative peer review of architecture docs *before* coding to catch scaling, security, and cost flaws early.",
    diagramType: "default",
    intuition: "Fixing a broken data model or missing tenant isolation in a 2-page RFC takes 1 hour; fixing it after 6 weeks of coding takes 3 weeks.",
    howItWorks: [
      "Share RFC 48 hours ahead; focus live meeting on open questions and risks, not reading slides.",
      "Check: failure modes, security boundaries, cost math, migration/rollback plan, and eval strategy."
    ],
    deepDive: `Good reviewers ask curious, constructive questions ('What happens if Redis is down?') rather than gatekeeping or bikeshedding variable names.`,
    codeExample: { language: "text", title: "Staff Design Review Checklist", code: `[ ] Clear non-goals  [ ] Data model & ACLs  [ ] Failure modes & fallback
[ ] Unit cost math   [ ] Eval & rollout/rollback plan` },
    tradeoffs: {
      pros: ["Catches expensive architectural mistakes early and builds shared ownership."],
      cons: ["Slows velocity if required for trivial 1-day changes (reserve for cross-cutting/high-risk work)."],
      pitfalls: ["Using design reviews as a rubber stamp after code is already written."]
    },
    interviewQA: [
      { q: "What do you look for first when reviewing a colleague's AI system design RFC?", a: "Non-functional constraints (scale/latency/cost math), data & security boundaries (tenant isolation, prompt injection), failure modes, and how quality will be evaluated." }
    ]
  },

  "interface standards": {
    title: "Interface Standards",
    tagline: "Organizational contracts (OpenAPI, OpenTelemetry, OpenAI-compatible Model Gateway, MCP) enabling independent team velocity.",
    diagramType: "default",
    intuition: "Standard interfaces are why USB devices work on any laptop. When every AI team speaks OTel + OpenAI-compatible gateway + standard error envelopes, tools and dashboards compose automatically.",
    howItWorks: [
      "Standardize internal/external APIs (OpenAPI/Protobuf), LLM calls (Model Gateway), and telemetry (OTel GenAI conventions).",
      "Provide paved-road Python/TS templates so doing the right thing is the easiest path."
    ],
    deepDive: `Paved roads beat mandates: give teams a starter FastAPI + OTel + Gateway template and they'll adopt your standards gladly.`,
    codeExample: { language: "text", title: "Paved-Road Platform Standards", code: `LLM Calls -> Internal Model Gateway | Telemetry -> OTel OTLP
Tools     -> MCP / Typed Pydantic   | Errors    -> Standard JSON Envelope` },
    tradeoffs: {
      pros: ["Cross-team interoperability, shared dashboards, easy model swaps."],
      cons: ["Overly rigid standards can slow down genuinely novel R&D prototypes (allow sandbox exceptions)."],
      pitfalls: ["Mandating standards with docs only and no shared SDK/template."]
    },
    interviewQA: [
      { q: "How do you drive adoption of interface standards across multiple autonomous teams?", a: "Build 'paved roads' (reusable templates, SDKs, CI checks, and a central Model Gateway) so following the standard is faster than building custom glue." }
    ]
  },

  "platform boundaries and technical roadmap ownership": {
    title: "Platform Boundaries & Technical Roadmap Ownership",
    tagline: "Defining what the shared AI Platform owns vs what Product teams own, and sequencing multi-quarter technical bets.",
    diagramType: "default",
    intuition: "If 5 product teams each build their own PDF parser, Model Gateway, and Eval runner, you waste 4× engineering effort. The Platform owns shared primitives; Product teams own domain prompts, tools, and UX.",
    howItWorks: [
      "Platform owns: Model Gateway, Auth/Guardrails, Ingestion/Vector infra, Eval/Trace harness, GPU serving.",
      "Product owns: Domain prompts, specialist tools, domain golden sets, UI/UX.",
      "Sequence roadmap by highest bottleneck/ROI (e.g., Evals & Observability before Multi-Agent orchestration)."
    ],
    deepDive: `Staff engineers connect technical debt paydown to business outcomes ('Cutting TTFT by 40% and token cost by 60% unlocks Enterprise tier margin').`,
    codeExample: { language: "text", title: "Platform vs Product Split", code: `AI Platform: Gateway, Guardrails, Vector Infra, Eval Harness, GPU Serving
Product Teams: Domain Prompts, Custom Tools, Golden Sets, User Workflows` },
    tradeoffs: {
      pros: ["Eliminates duplicated infra across teams and accelerates new AI product launches."],
      cons: ["Platform teams risk building ivory-tower abstractions if they don't co-build with 1–2 real product teams first!"],
      pitfalls: ["Building a generic 'AI Platform' in isolation for 6 months before any product team uses it."]
    },
    interviewQA: [
      { q: "How do you avoid building an ivory-tower AI platform nobody uses?", a: "Extract platform abstractions from 1–2 real product use cases ('Rule of Three'), co-develop with early adopter teams, and measure platform adoption & time-to-ship." }
    ]
  },

  // === p8-t2: Principal-level system design ===
  "multi-region architecture": {
    title: "Multi-Region Architecture",
    tagline: "Deploying across geographic regions for sub-100ms global latency, data residency (EU/US), and regional disaster survival.",
    diagramType: "distributed-resilience",
    intuition: "Users in Frankfurt shouldn't wait 300ms per round-trip to Virginia—and GDPR often forbids their data leaving the EU anyway. Multi-region puts compute and data close to users.",
    howItWorks: [
      "Active-Passive (DR): Primary region serves traffic; async backups/replication to standby region.",
      "Active-Active (Geo-routed): GeoDNS/Anycast routes EU users to `eu-central-1` (regional DB + Bedrock EU) and US users to `us-east-1`."
    ],
    deepDive: `Keep **tenant data pinned to a single home region** (cell/pod-based architecture) whenever possible—cross-region synchronous DB writes add ~80–150ms per commit and hurt availability!`,
    codeExample: { language: "text", title: "Geo-Pinned Regional Cells", code: `EU Tenant -> eu-central-1 (ALB + EKS + RDS + Vector + EU LLM Endpoint)
US Tenant -> us-east-1    (ALB + EKS + RDS + Vector + US LLM Endpoint)` },
    tradeoffs: {
      pros: ["Low global latency, GDPR data residency, regional outage resilience."],
      cons: ["2×+ infra cost, complex cross-region DB replication/failover, CI/CD fan-out."],
      pitfalls: ["Doing active-active cross-region writes on one shared Postgres primary without understanding WAN RTT."]
    },
    interviewQA: [
      { q: "Why is regional tenant pinning ('cell architecture') preferred over global active-active database writes?", a: "Pinning each tenant to a home region keeps all DB/vector reads & writes fast and local, satisfies data residency laws, and avoids cross-ocean replication conflicts." }
    ]
  },

  "multi-tenancy": {
    title: "Enterprise Multi-Tenancy",
    tagline: "Serving thousands of organizations safely on shared vs siloed compute/data tiers with strict isolation and noisy-neighbor protection.",
    diagramType: "security-guardrails",
    intuition: "Startup tier customers share one multi-tenant pool efficiently; regulated Enterprise customers may pay for dedicated schemas, KMS keys, or isolated GPU pools.",
    howItWorks: [
      "Pool model: Shared compute + shared DB/vector store with strict `tenant_id` RLS/filters.",
      "Bridge/Silo model: Dedicated DB/collection or dedicated VPC/cluster for top-tier enterprise.",
      "Enforce per-tenant rate limits, token quotas, and fair-share queuing."
    ],
    deepDive: `Postgres **Row-Level Security (RLS)** acts as a database-level safety net (\`CREATE POLICY tenant_iso ON docs USING (tenant_id = current_setting('app.tenant_id'))\`) in case an engineer forgets a \`WHERE tenant_id = ...\` clause!`,
    codeExample: { language: "sql", title: "Postgres Row-Level Security Safety Net", code: `ALTER TABLE doc_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON doc_chunks
  USING (tenant_id = current_setting('app.current_tenant', true));` },
    tradeoffs: {
      pros: ["Pool gives great unit economics; Silo wins regulated enterprise deals."],
      cons: ["Siloing every small tenant multiplies operational overhead."],
      pitfalls: ["Sharing semantic caches or fine-tuned LoRA adapters across tenants without strict scoping."]
    },
    interviewQA: [
      { q: "How does PostgreSQL Row-Level Security (RLS) protect multi-tenant RAG?", a: "Even if application code omits a `WHERE tenant_id = ...` filter, Postgres enforces the session's `tenant_id` policy at the storage engine level, blocking cross-tenant leaks." }
    ]
  },

  "control plane/data plane": {
    title: "Control Plane / Data Plane Separation",
    tagline: "Isolating configuration, auth, billing, and routing management (Control Plane) from the high-QPS runtime path (Data Plane).",
    diagramType: "default",
    intuition: "If your admin dashboard or billing database goes down for maintenance, live user chat (Data Plane) MUST keep running uninterrupted!",
    howItWorks: [
      "Data Plane: Ultra-fast, minimal-dependency runtime serving `/chat/stream` and `/retrieve` using cached/local snapshots of configs/policies.",
      "Control Plane: Manages tenant onboarding, prompt/model configs, API keys, quotas, and pushes config snapshots to the Data Plane."
    ],
    deepDive: `AWS/Cloudflare/Databricks all use Control/Data plane separation: the Data Plane caches routing & policy state locally so Control Plane outages have zero impact on live inference.`,
    codeExample: { language: "text", title: "Plane Separation", code: `Control Plane (Admin UI, Configs, Billing) --[Async Config Push]--> Data Plane (Gateway, RAG, vLLM)` },
    tradeoffs: {
      pros: ["High Data Plane availability and clean security/blast-radius isolation."],
      cons: ["Config changes propagate with brief eventual consistency (seconds)."],
      pitfalls: ["Having every Data Plane request synchronously query the Control Plane admin DB!"]
    },
    interviewQA: [
      { q: "Why should the Data Plane cache routing/policy snapshots instead of querying the Control Plane DB on every request?", a: "So a Control Plane outage, deployment, or spike never takes down live customer inference traffic, and Data Plane latency stays minimal." }
    ]
  },

  "fleet management": {
    title: "Fleet Management",
    tagline: "Operating, upgrading, patching, and monitoring fleets of GPU nodes, model servers, and edge/worker clusters.",
    diagramType: "default",
    intuition: "Managing 2 GPU pods by hand is easy; managing 200 GPUs across 3 regions with zero-downtime driver upgrades, CUDA patches, and model rollouts requires fleet automation.",
    howItWorks: [
      "Immutable node images (AMIs) + GitOps (ArgoCD) + automated node health checks (NVIDIA DCGM XID error detection).",
      "Auto-cordon & drain nodes with GPU hardware/ECC memory errors (XID errors happen on real GPU fleets!)."
    ],
    deepDive: `GPU fleets experience far higher hardware fault rates (NVLink drops, HBM ECC errors) than CPU fleets—automated node-problem-detector + drain/replace is mandatory at scale.`,
    codeExample: { language: "text", title: "Automated GPU Node Self-Healing", code: `DCGM detects ECC/XID Error -> Cordon & Drain Node -> Karpenter provisions healthy GPU` },
    tradeoffs: {
      pros: ["High fleet reliability with minimal manual SRE toil."],
      cons: ["Requires upfront investment in node health daemons and GitOps."],
      pitfalls: ["Leaving a GPU with silent ECC memory errors in rotation, corrupting inference/training."]
    },
    interviewQA: [
      { q: "What hardware-specific failure must automated GPU fleet management detect and remediate?", a: "NVIDIA GPU XID errors, uncorrectable HBM ECC memory errors, and thermal/NVLink throttling—automatically cordoning, draining, and replacing faulty nodes." }
    ]
  },

  "model routing": {
    title: "Fleet-Scale Model Routing",
    tagline: "Intelligent traffic steering across self-hosted GPUs, cloud APIs, regions, and model tiers based on cost, latency, and load.",
    diagramType: "default",
    intuition: "Think of an air-traffic controller for LLM requests: sending simple requests to cheap local 8B GPUs, overflow bursts to cloud APIs, and complex tasks to frontier models.",
    howItWorks: [
      "Gateway inspects request tier, token length, required capabilities (vision/tools), and live backend health/queue depth.",
      "Routes to optimal backend with circuit-breaker failover."
    ],
    deepDive: `Latency-aware / prefix-affinity routing (routing requests with the same system/doc prefix to the same vLLM replica!) boosts **prefix cache hit rates** dramatically across a GPU fleet!`,
    codeExample: { language: "text", title: "Prefix-Affinity Routing", code: `Hash(first_512_tokens) -> Consistent-Hash to vLLM Pod #3 (90% KV Prefix Cache Hit!)` },
    tradeoffs: {
      pros: ["Maximizes prefix-cache hits, cuts GPU spend, and guarantees high availability."],
      cons: ["Consistent hashing needs overload spill-over so one hot prefix doesn't overload 1 pod."],
      pitfalls: ["Pure round-robin load balancing across 8 vLLM pods, cutting prefix-cache hit rate by 8×!"]
    },
    interviewQA: [
      { q: "Why does pure round-robin load balancing hurt vLLM prefix caching across multiple replicas?", a: "Each replica maintains its own GPU KV cache; round-robin scatters identical prefixes across all pods. Consistent-hashing on the prompt prefix (with bounded-load spillover) maximizes cache hits." }
    ]
  },

  "workload isolation": {
    title: "Workload Isolation",
    tagline: "Separating latency-sensitive interactive traffic from heavy batch/eval/training jobs across compute, queues, and DBs.",
    diagramType: "distributed-resilience",
    intuition: "Never let a nightly 100k-document batch eval share the same GPU pool or DB connection pool as live paying customers.",
    howItWorks: [
      "Dedicated node pools, vLLM clusters, and worker queues per workload class (`interactive-p0` vs `batch-p2`).",
      "Route analytics queries to Read Replicas, never Primary OLTP."
    ],
    deepDive: `Interactive traffic pays the bills; batch traffic can wait—use spare/spot capacity for batch!`,
    codeExample: { language: "text", title: "Isolated Lanes", code: `Lane 1 (Interactive): Dedicated GPUs + Fast Pool + P0 Queue
Lane 2 (Batch/Eval) : Spot GPUs + Async Kafka + P2 Queue` },
    tradeoffs: {
      pros: ["Rock-solid p95 interactive latency regardless of background batch spikes."],
      cons: ["Dedicated pools can have idle capacity off-peak unless batch borrows with preemption."],
      pitfalls: ["Running ad-hoc backfill scripts against production Primary Postgres or live vLLM pods."]
    },
    interviewQA: [
      { q: "How can you share GPU capacity between interactive and batch workloads safely?", a: "Run interactive pods on reserved GPUs with strict concurrency/PriorityClass, and let batch jobs use Spot GPUs or lower-priority preemptible capacity." }
    ]
  },

  "resilience and cost governance": {
    title: "Resilience & Cost Governance",
    tagline: "Combining multi-layer fault tolerance with automated FinOps quotas, chargebacks, and unit-cost guardrails.",
    diagramType: "distributed-resilience",
    intuition: "At Principal scale, reliability and cost are two sides of the same coin: infinite retries cost money AND cause outages; smart caching and routing save money AND cut latency.",
    howItWorks: [
      "Tag every cloud/GPU/LLM dollar by `tenant_id`, `team`, and `feature`.",
      "Enforce automated budgets, idle-GPU shutdowns, and cost-anomaly alerts.",
      "Review Cost-per-Successful-Task monthly alongside SLOs."
    ],
    deepDive: `Showback/chargeback dashboards make teams naturally optimize prompts, caching, and model sizes.`,
    codeExample: { language: "text", title: "FinOps + Resilience Loop", code: `Tag Spend -> Measure $/Task -> Optimize (Cache / Route / Distill) -> Enforce Quotas` },
    tradeoffs: {
      pros: ["Sustainable AI unit economics at scale."],
      cons: ["Requires consistent tagging across gateways, K8s, and cloud billing."],
      pitfalls: ["Treating AI inference cost as an untagged shared bucket nobody owns."]
    },
    interviewQA: [
      { q: "How do you drive down AI unit costs by 50–80% without hurting quality?", a: "1) Prefix & exact caching, 2) Model routing (small models for easy tasks), 3) Context trimming/compaction, 4) FP8/INT4 quantization or distillation for high-volume paths." }
    ]
  },

  // === p8-t3: Technical decision-making ===
  "build versus buy": {
    title: "Build vs Buy",
    tagline: "Evaluating whether to build custom in-house vs adopt SaaS/open-source based on core differentiation, TCO, and lock-in.",
    diagramType: "default",
    intuition: "Build what differentiates your company (your domain agent logic, proprietary data pipeline); buy or adopt OSS for undifferentiated heavy lifting (auth, observability, managed Postgres, foundational LLMs).",
    howItWorks: [
      "Assess: Is this our core IP? What is 2-year TCO (including engineering maintenance!)? How hard is migration/lock-in?",
      "Keep clean adapter interfaces (`ModelGateway`, `VectorStore`) so you can start by buying and build later if scale demands it."
    ],
    deepDive: `Engineers chronically underestimate **ongoing maintenance cost** of 'free' self-hosted tools (upgrades, on-call, security patches).`,
    codeExample: { language: "text", title: "Build vs Buy Matrix", code: `Core IP / High Scale + Custom Needs -> Build (behind clean interface)
Commodity / Undifferentiated       -> Buy SaaS or Managed OSS` },
    tradeoffs: {
      pros: ["Focuses scarce engineering talent on high-leverage business differentiators."],
      cons: ["SaaS vendors can raise prices or lack niche compliance controls."],
      pitfalls: ["Building a custom observability UI or auth server instead of shipping product."]
    },
    interviewQA: [
      { q: "How do you protect against vendor lock-in when choosing to 'Buy' an LLM or Vector SaaS?", a: "Wrap it behind a clean internal interface (OpenAI-compatible Model Gateway, repository pattern for retrieval) and keep raw documents/evals in your own S3/Postgres." }
    ]
  },

  "vendor selection": {
    title: "Vendor Selection",
    tagline: "Structured evaluation of AI/cloud vendors across quality, latency, security/ZDR, compliance, pricing, and exit strategy.",
    diagramType: "default",
    intuition: "Don't pick a vendor from a slick sales demo. Run a time-boxed POC on *your* data with security, legal, and exit-cost checklists.",
    howItWorks: [
      "Score candidates on: Benchmark quality/latency, Security (SOC2, ZDR, PrivateLink, data residency), Pricing predictability, and Migration/Exit cost."
    ],
    deepDive: `Always check **rate limits and enterprise SLAs**—a great model with a tiny TPM cap will stall your launch.`,
    codeExample: { language: "text", title: "Vendor Scorecard", code: `40% Technical Fit/Evals | 25% Security/ZDR/Compliance | 20% TCO | 15% Exit/Lock-In` },
    tradeoffs: {
      pros: ["Objective, defensible procurement decisions."],
      cons: ["Thorough security/legal reviews take weeks—start early."],
      pitfalls: ["Ignoring ZDR/training-opt-out clauses in vendor terms."]
    },
    interviewQA: [
      { q: "What are the top 3 security questions to ask any third-party AI/LLM vendor?", a: "1) Do you offer Zero Data Retention and guarantee no training on our data? 2) Are regional endpoints (EU/US) and PrivateLink supported? 3) What compliance certs (SOC2/HIPAA/ISO) and sub-processors do you have?" }
    ]
  },

  "migration strategy": {
    title: "Migration Strategy",
    tagline: "Executing zero-downtime migrations (DBs, vector stores, models, monolith-to-service) via Strangler Fig and dual-write/shadow phases.",
    diagramType: "default",
    intuition: "Never do a 'big bang' weekend cutover if you can avoid it! Migrate incrementally: Dual-write → Backfill → Shadow-read/verify → Shift traffic 5%→100% → Retire old.",
    howItWorks: [
      "Strangler Fig: Route new/migrated endpoints to the new system while old system handles the rest.",
      "Shadow & Parity Check: Compare old vs new outputs/scores before flipping live reads.",
      "Always maintain a clean **rollback path** until old system is retired."
    ],
    deepDive: `For embedding/vector DB migrations: dual-write new chunks to both stores, backfill historical docs in background, shadow-query to verify Recall@K parity, then flip reads!`,
    codeExample: { language: "text", title: "Zero-Downtime Migration Steps", code: `1. Dual-Write -> 2. Backfill -> 3. Shadow Verify -> 4. Canary Read Shift -> 5. Cleanup` },
    tradeoffs: {
      pros: ["Near-zero risk of catastrophic cutover outages."],
      cons: ["Temporary dual-write/shadow complexity during migration window."],
      pitfalls: ["Big-bang cutovers with no verified rollback."]
    },
    interviewQA: [
      { q: "How do you migrate 20M embeddings from an old embedding model/DB to a new one with zero downtime?", a: "Spin up the new index/collection, dual-write new ingestion to both, backfill historical docs asynchronously, run shadow recall/eval comparison, shift read traffic via canary, then decommission the old index." }
    ]
  },

  "risk analysis": {
    title: "Technical Risk Analysis",
    tagline: "Identifying top architectural, operational, security, and schedule risks early and assigning concrete mitigations.",
    diagramType: "default",
    intuition: "Every bold technical plan has 3–5 things that could go sideways. Naming them upfront ('Risk: 300ms reranker blows latency budget → Mitigation: test quantized BGE-small or async') turns surprises into managed plans.",
    howItWorks: [
      "List risks with Likelihood × Impact.",
      "Assign an owner and either Mitigate (prototype early), Transfer, or Explicitly Accept."
    ],
    deepDive: `Tackle the **highest-uncertainty technical risk first** with a 2-day spike/prototype rather than building easy CRUD boilerplate for 3 weeks first.`,
    codeExample: { language: "text", title: "Risk Register Entry", code: `Risk: H100 quota unavailable in us-east-1 | Impact: High
Mitigation: Request quota Week 1 + configure multi-region Bedrock fallback` },
    tradeoffs: {
      pros: ["De-risks projects early and builds leadership trust."],
      cons: ["Pointless if written once and never revisited."],
      pitfalls: ["Hiding known risks to make a project timeline look optimistic."]
    },
    interviewQA: [
      { q: "What does 'de-risking the highest uncertainty first' look like in an AI project?", a: "Before building UI/billing/auth, build a quick 2-day eval spike on real customer docs to prove retrieval + LLM accuracy can actually meet the product bar." }
    ]
  },

  "technical debt": {
    title: "Technical Debt Management",
    tagline: "Distinguishing deliberate, time-boxed shortcuts from reckless rot—and paying down high-interest debt systematically.",
    diagramType: "default",
    intuition: "Taking a shortcut to hit a launch deadline is like taking a loan—fine if you record it and pay it back; deadly if you ignore it until interest (outages, 2-week deploys) bankrupts velocity.",
    howItWorks: [
      "Leave low-impact debt alone; prioritize high-interest debt that blocks velocity or causes incidents.",
      "Bundle debt paydown into feature work ('Boy Scout rule') or reserve ~15–20% capacity."
    ],
    deepDive: `Frame tech debt to leadership in **business impact** ('Fixing our prompt-eval pipeline cuts release cycles from 5 days to 2 hours'), not 'the code isn't pretty'.`,
    codeExample: { language: "text", title: "Tech Debt Prioritization", code: `High Interest (Pay Now)  : Flaky CI, missing timeouts, unversioned prompts
Low Interest  (Leave It) : Slightly ugly helper in rarely touched admin script` },
    tradeoffs: {
      pros: ["Sustains fast engineering velocity over years."],
      cons: ["Purist rewrites ('rewrite everything from scratch!') usually fail and stall product delivery."],
      pitfalls: ["Pitching a 3-month 'refactor sprint' with no measurable reliability or velocity goal."]
    },
    interviewQA: [
      { q: "How do you convince product leadership to invest in paying down technical debt?", a: "Quantify the drag in business terms—incident hours, slower feature lead time, or cloud waste—and propose incremental paydown tied to upcoming roadmap deliverables rather than a big-bang rewrite." }
    ]
  },

  "deprecation and long-term maintainability": {
    title: "Deprecation & Long-Term Maintainability",
    tagline: "Gracefully sunsetting old APIs, models, and prompts with telemetry, migration guides, and clear sunset dates.",
    diagramType: "default",
    intuition: "Shipping v2 is half the job; retiring v1 so you don't maintain 4 legacy models forever is the other half.",
    howItWorks: [
      "Instrument usage per version/client so you know *who* still calls v1.",
      "Announce deprecation + `Sunset` headers + migration guide; reach out to top remaining callers.",
      "Brownout/disable cleanly after sunset."
    ],
    deepDive: `Simplicity is maintainability: every deprecated model or dead feature flag you delete removes future bugs and cognitive load.`,
    codeExample: { language: "http", title: "Standard Deprecation Headers", code: `Deprecation: true
Sunset: Sat, 01 Mar 2027 00:00:00 GMT` },
    tradeoffs: {
      pros: ["Keeps codebase lean and reduces operational surface area."],
      cons: ["Requires proactive client communication and migration support."],
      pitfalls: ["Keeping 5 old prompt/model paths alive 'just in case' for years."]
    },
    interviewQA: [
      { q: "Walk through how you safely deprecate a widely used v1 AI API endpoint.", a: "Track per-client usage telemetry, ship v2 with clear migration docs, add `Deprecation`/`Sunset` headers, proactively assist remaining heavy callers, run brief brownouts if needed, then retire v1." }
    ]
  },

  // === p8-t4: Engineering leadership ===
  "mentoring": {
    title: "Technical Mentoring",
    tagline: "Multiplying team impact through coaching, pairing, design feedback, and creating stretch opportunities.",
    diagramType: "default",
    intuition: "A senior engineer solves hard problems; a Staff engineer levels up 10 engineers so *they* solve hard problems independently.",
    howItWorks: [
      "Guide via Socratic questions ('What happens if this queue backs up?') rather than taking over the keyboard.",
      "Delegate visible ownership (RFCs, incident lead, architecture modules) with a safety net."
    ],
    deepDive: `Written review feedback and shared debugging walkthroughs scale mentoring across the whole org.`,
    codeExample: { language: "text", title: "Force-Multiplier Mentoring", code: `Explain the 'Why' -> Co-review first RFC -> Hand over ownership -> Celebrate wins` },
    tradeoffs: {
      pros: ["Builds autonomous senior engineers and resilient teams."],
      cons: ["Takes more patience upfront than just writing the code yourself."],
      pitfalls: ["Hero-coding everything yourself, creating a single point of failure."]
    },
    interviewQA: [
      { q: "How do you mentor a mid-level engineer taking on their first AI system design?", a: "Help them structure the RFC (requirements, failure modes, cost math), point them to good prior ADRs, review drafts early, and let them present and own the decision." }
    ]
  },

  "code review": {
    title: "High-Leverage Code Review",
    tagline: "Focusing reviews on correctness, concurrency, security, contracts, and maintainability while automating style.",
    diagramType: "default",
    intuition: "Let `ruff` and `mypy` nitpick formatting; humans should focus on race conditions, SQL/prompt injection, missing timeouts, and unclear abstractions.",
    howItWorks: [
      "Automate style/types/tests in CI first.",
      "Review for: edge cases, concurrency/locking, tenant isolation, error handling, test quality.",
      "Distinguish blocking issues (`[blocking]`) from optional suggestions (`[nit]`)."
    ],
    deepDive: `Fast, respectful code reviews (< 24h turnaround) are one of the highest-ROI ways to raise engineering velocity and morale.`,
    codeExample: { language: "text", title: "Constructive Review Labels", code: `[blocking] Missing tenant_id filter on vector query
[suggestion] Consider extracting retry helper
[nit] Typo in docstring` },
    tradeoffs: {
      pros: ["Catches subtle production bugs and spreads domain knowledge."],
      cons: ["Slow/nitpicky reviews frustrate teams and stall shipping."],
      pitfalls: ["Bikeshedding variable names while missing an unauthenticated endpoint or missing timeout."]
    },
    interviewQA: [
      { q: "What are the top things you check when reviewing an AI/backend PR?", a: "Correctness & edge cases, tenant/auth isolation, timeouts/retries/idempotency, token/cost bounds, observability, and meaningful tests." }
    ]
  },

  "incident leadership": {
    title: "Incident Leadership",
    tagline: "Staying calm under pressure, coordinating triage tracks, driving fast mitigation, and leading blameless follow-through.",
    diagramType: "distributed-resilience",
    intuition: "When prod is down and executives are watching, the Incident Leader brings calm structure: clear roles, clear status updates, and fast mitigation.",
    howItWorks: [
      "Establish Incident Commander, Comms Lead, and Subject-Matter Investigators.",
      "Bias toward safe mitigation (rollback, failover, feature flag) over live experimentation.",
      "Drive postmortem action items to completion."
    ],
    deepDive: `De-escalating panic and keeping everyone focused on facts & hypotheses cuts MTTR in half.`,
    codeExample: { language: "text", title: "IC Cadence", code: `Every 15 min: Summarize current state -> Confirm active hypotheses -> Update stakeholders` },
    tradeoffs: {
      pros: ["Faster recovery, clearer customer communication, stronger team trust."],
      cons: ["High cognitive load—hand off IC role on long multi-hour incidents."],
      pitfalls: ["Letting 8 people talk over each other with no single decision-maker."]
    },
    interviewQA: [
      { q: "Describe how you lead a high-severity production outage.", a: "Take/assign IC role, isolate comms & investigation tracks, prioritize immediate mitigation (rollback/failover/kill switch), send timed updates, and run a blameless postmortem afterward." }
    ]
  },

  "cross-functional communication": {
    title: "Cross-Functional Communication",
    tagline: "Translating complex AI trade-offs (latency, hallucinations, GPU cost) clearly for Product, Legal, Security, and Execs.",
    diagramType: "default",
    intuition: "Legal doesn't care about HNSW `efSearch`; Product doesn't care about CUDA kernels. Translate technical realities into user risk, timeline, and business impact.",
    howItWorks: [
      "Tailor depth to the audience: Execs want options/ROI/risk; Security wants data flows/controls; Product wants UX/latency/accuracy.",
      "Be honest about probabilistic AI limits (hallucinations, eval variance) early."
    ],
    deepDive: `Writing crisp 1-page executive summaries (TL;DR → Options → Recommendation → Impact) opens doors across the whole company.`,
    codeExample: { language: "text", title: "Executive Framing", code: `Instead of: "We need 4×H100s for PagedAttention"
Say: "Investing $10k/mo in dedicated GPUs cuts response time 3x and saves $28k/mo in API fees"` },
    tradeoffs: {
      pros: ["Faster alignment, fewer late-stage legal/security surprises."],
      cons: ["Oversimplifying too much can hide important technical constraints—offer appendix details."],
      pitfalls: ["Using heavy ML jargon with non-technical stakeholders or promising 100% hallucination-free AI."]
    },
    interviewQA: [
      { q: "How do you explain LLM hallucinations and probabilistic accuracy to a Product or Legal stakeholder?", a: "Frame it clearly as statistical confidence rather than deterministic software, show concrete eval metrics (e.g., 94% faithfulness), and explain the layered mitigations (citations, abstention, HITL)." }
    ]
  },

  "stakeholder alignment": {
    title: "Stakeholder Alignment",
    tagline: "Building consensus across Engineering, Product, Security, and Leadership before major architectural shifts.",
    diagramType: "default",
    intuition: "Surprising Security or Finance on launch week guarantees a block. Pre-wiring key stakeholders early turns blockers into co-owners.",
    howItWorks: [
      "Identify key decision-makers and skeptical voices early.",
      "Have 1:1 pre-reads before big RFC reviews to surface concerns.",
      "Document agreed trade-offs and non-goals explicitly."
    ],
    deepDive: `Disagree and commit: once a decision is made with all voices heard, align behind executing it well.`,
    codeExample: { language: "text", title: "Pre-Wiring Loop", code: `Draft RFC -> 1:1s with Security/Product/Infra -> Incorporate feedback -> Group Sign-Off` },
    tradeoffs: {
      pros: ["Smooth execution and zero launch-week surprises."],
      cons: ["Takes extra upfront communication time on cross-org initiatives."],
      pitfalls: ["Launching a customer-facing AI feature without looping in Security/Legal until 2 days before GA."]
    },
    interviewQA: [
      { q: "How do you align two teams that disagree on an architectural choice (e.g., Build vs Buy)?", a: "Bring both into a shared criteria matrix weighted by agreed quality attributes, run a short time-boxed spike if data is missing, and document the decision & revisit trigger in an ADR." }
    ]
  },

  "conflict resolution and raising engineering standards": {
    title: "Conflict Resolution & Raising Engineering Standards",
    tagline: "Resolving technical disagreements constructively with data/experiments and raising the org's quality bar sustainably.",
    diagramType: "default",
    intuition: "When two senior engineers argue passionately about Option A vs B, shift from opinions to a 2-day benchmark or explicit trade-off table.",
    howItWorks: [
      "Separate people from ideas; focus on shared user/business goals.",
      "Resolve deadlocks with objective experiments/data or an explicit 'two-way door' trial.",
      "Raise standards via automation (CI gates, templates, golden evals) rather than nagging."
    ],
    deepDive: `Jeff Bezos's **One-Way vs Two-Way Door** framework is gold for resolving debates: if a choice is easily reversible (two-way door), bias toward action and measure!`,
    codeExample: { language: "text", title: "Two-Way vs One-Way Door", code: `Two-Way Door (Reversible) -> Decide fast, measure in canary
One-Way Door (Hard to undo) -> Rigorous RFC, spike, security & ADR review` },
    tradeoffs: {
      pros: ["Healthy engineering culture and continuously rising reliability."],
      cons: ["Raising standards too abruptly without tooling support causes friction."],
      pitfalls: ["Letting technical debates drag on for weeks over reversible two-way-door choices."]
    },
    interviewQA: [
      { q: "How do you break a deadlock between two engineers advocating different technical approaches?", a: "Clarify whether it's a reversible two-way door, agree on the evaluation criteria (latency, cost, ops), run a small time-boxed prototype/benchmark if needed, and record the final decision in an ADR." }
    ]
  },

  // === p8-t5: Business and product thinking ===
  "use-case selection": {
    title: "AI Use-Case Selection",
    tagline: "Picking AI problems where probabilistic intelligence creates huge value and errors are cheap or easily verified.",
    diagramType: "default",
    intuition: "Best AI use cases: high human toil, rich context/synthesis, and **easy human verification** (like code diffs, draft emails, ticket triage)—not high-stakes unverified auto-pilot.",
    howItWorks: [
      "Evaluate: (1) Value/frequency of pain, (2) Cost of an error, (3) Verification speed ('Generation is hard, verification is fast'), (4) Data availability."
    ],
    deepDive: `Sometimes a simple SQL filter or deterministic rule beats an LLM—always ask 'Does this actually need AI?'`,
    codeExample: { language: "text", title: "High-ROI AI Sweet Spot", code: `High Pain + Rich Unstructured Text + Fast Human Verification + Clear Baseline Metric` },
    tradeoffs: {
      pros: ["High adoption and measurable ROI."],
      cons: ["Saying 'no' to shiny low-value AI hype takes backbone."],
      pitfalls: ["Building an LLM chatbot where a 3-button UI form would be 10× faster and 100% accurate."]
    },
    interviewQA: [
      { q: "What makes a problem a great fit for Generative AI vs traditional deterministic software?", a: "Unstructured inputs/outputs, high synthesis effort, and tasks where errors are tolerable or fast for a human/verifier to check—whereas exact deterministic workflows belong in standard code." }
    ]
  },

  "roi": {
    title: "AI ROI & Unit Economics",
    tagline: "Measuring net business value: `(Time/Cost Saved + Revenue Lift) - (Build + Inference + Eval + Maintenance Cost)`.",
    diagramType: "default",
    intuition: "A cool demo that costs \$20k/month in GPUs and saves \$5k/month in support time is negative ROI. Know your unit economics.",
    howItWorks: [
      "Define baseline before AI (e.g., average ticket resolution = 12 min, \$8/ticket).",
      "Measure total AI cost per resolved task (tokens + vector DB + GPU + human review).",
      "Track net lift via A/B tests or pre/post cohorts."
    ],
    deepDive: `Include **human-review time** in ROI math—if an AI saves 5 minutes of drafting but takes 6 minutes of careful fact-checking, net ROI is negative!`,
    codeExample: { language: "text", title: "AI Feature Unit Economics", code: `Gross Margin = Revenue_per_User - (LLM_Tokens + Vector_Infra + Compute_Cost)` },
    tradeoffs: {
      pros: ["Secures executive backing for scaling successful AI systems."],
      cons: ["Early prototypes often run negative ROI on frontier models before optimization/distillation—plan the cost curve."],
      pitfalls: ["Ignoring token costs in freemium tiers (power users bankrupting margins!)."]
    },
    interviewQA: [
      { q: "How do you price or protect margins when heavy AI power users consume 50× more tokens than average users?", a: "Use tiered token/usage quotas, smart model routing (small models for routine turns), prefix caching, and usage-based overages or fair-use caps." }
    ]
  },

  "adoption": {
    title: "User Adoption & Trust",
    tagline: "Designing UX (streaming, citations, inline diffs, low friction) so users actually trust and use AI features daily.",
    diagramType: "default",
    intuition: "Accuracy on paper means nothing if users abandon the tool after one hallucination. Fast TTFT, clickable citations, and seamless workflow integration drive real adoption.",
    howItWorks: [
      "Embed AI right inside existing workflows (not an isolated empty chat box!).",
      "Show verifiable sources/citations and honest uncertainty.",
      "Track DAU/WAU retention and acceptance rate, not just 'total queries'."
    ],
    deepDive: `Empty chat boxes suffer the 'blank page problem'—contextual buttons, suggested prompts, and inline diffs see 3–5× higher adoption.`,
    codeExample: { language: "text", title: "Adoption Drivers", code: `In-Workflow Placement + Sub-1s TTFT + Clickable Citations + 1-Click Undo/Edit` },
    tradeoffs: {
      pros: ["Turns prototypes into indispensable daily products."],
      cons: ["Requires close iteration between AI engineers and UX designers."],
      pitfalls: ["Launching a generic chat sidebar with no citations or workflow integration."]
    },
    interviewQA: [
      { q: "Why do many enterprise AI chatbots have high Week-1 novelty traffic and low Week-8 retention?", a: "Slow latency, unverified hallucinations without citations, poor workflow integration (forcing copy-paste), and lack of domain-specific context/ACLs." }
    ]
  },

  "workflow redesign": {
    title: "AI-Native Workflow Redesign",
    tagline: "Rethinking end-to-end human+AI processes rather than just bolting a chatbot onto a legacy manual workflow.",
    diagramType: "default",
    intuition: "Bolting a chatbot onto a 10-step form saves 10%. Redesigning the workflow so AI pre-fills the entire draft and the human reviews/approves 1 screen saves 80%!",
    howItWorks: [
      "Map the full human workflow from trigger to completion.",
      "Automate prep, triage, and drafting in the background (event-driven); surface a crisp review/approval card to the human."
    ],
    deepDive: `Background/proactive agents (triggered by a new Jira ticket or PR) often deliver far more value than reactive chat UIs.`,
    codeExample: { language: "text", title: "Bolt-On vs Redesigned", code: `Bolt-On   : Human opens ticket -> copies text -> pastes into chat -> copies reply
Redesigned: Ticket arrives -> Agent drafts grounded reply + sources -> Human 1-click sends` },
    tradeoffs: {
      pros: ["Step-change productivity gains (50–80% time reduction)."],
      cons: ["Requires change management and UI redesign."],
      pitfalls: ["Measuring 'number of chat messages' instead of end-to-end workflow completion time."]
    },
    interviewQA: [
      { q: "Give an example of redesigning a workflow around AI vs bolting AI onto it.", a: "Instead of making support agents copy-paste into a chat sidebar, trigger an async RAG agent on ticket creation to pre-populate a cited draft response and action preview right inside the ticket view." }
    ]
  },

  "latency/cost budgets": {
    title: "Product Latency & Cost Budgets",
    tagline: "Setting hard UX latency ceilings (TTFT < 700ms) and per-request cost caps during architecture design.",
    diagramType: "default",
    intuition: "If Product says 'this feature must feel instant (< 800ms) and cost < \$0.005/query', that immediately rules out 5-step sequential frontier agent loops!",
    howItWorks: [
      "Work backward from UX & unit economics to set latency/cost budgets.",
      "Allocate budget across retrieval, reranking, guardrails, and LLM decode."
    ],
    deepDive: `Budgeting backward from product constraints prevents building technically impressive architectures that fail commercially.`,
    codeExample: { language: "text", title: "Backward Budget Allocation", code: `Target: <$0.004/req, <800ms TTFT -> Single-Pass Hybrid RAG + Mini Model + Prefix Cache` },
    tradeoffs: {
      pros: ["Keeps architecture grounded in product reality."],
      cons: ["Requires saying no to multi-hop reflection on real-time paths."],
      pitfalls: ["Designing a 12-second, $0.15/query pipeline for an autocomplete/search box."]
    },
    interviewQA: [
      { q: "How does a 500ms TTFT budget constrain your RAG/Agent architecture?", a: "It rules out sequential multi-query LLM rewrites and multi-step agent loops on the hot path—pushing you toward semantic routers, fast hybrid search, lightweight rerankers, prefix caching, and small/fast models." }
    ]
  },

  "risk acceptance": {
    title: "Risk Acceptance & Ownership",
    tagline: "Making residual AI risks (e.g., rare hallucinations or fallback downtime) explicit so business/legal leaders sign off knowingly.",
    diagramType: "default",
    intuition: "Zero risk doesn't exist in software or AI. After adding reasonable guardrails, document the remaining residual risk clearly and get explicit sign-off.",
    howItWorks: [
      "Present residual risk with concrete numbers (e.g., '1.5% hallucination rate mitigated by inline citations & human review').",
      "Document sign-off in the launch review / Risk Register."
    ],
    deepDive: `Never hide edge-case failure rates—transparent risk acceptance builds deep executive trust.`,
    codeExample: { language: "text", title: "Risk Acceptance Statement", code: `Residual Risk: ~2% edge-case misclassifications -> Mitigated by confidence threshold + 1-click undo. Accepted by VP Product.` },
    tradeoffs: {
      pros: ["Enables shipping imperfect-but-valuable AI safely with organizational alignment."],
      cons: ["Requires measurable eval numbers rather than hand-waving."],
      pitfalls: ["Shipping without disclosing known failure modes, leaving teams blindsided by the first bad screenshot on social media."]
    },
    interviewQA: [
      { q: "Why is explicit Risk Acceptance important before launching a generative AI product?", a: "Because probabilistic models can never achieve 0.00% error; quantifying residual risk and mitigations lets Engineering, Product, and Legal launch responsibly with shared accountability." }
    ]
  },

  "service ownership and measurable business outcomes": {
    title: "Service Ownership & Measurable Business Outcomes",
    tagline: "End-to-end 'you build it, you run it, you measure its impact' ownership tied to real KPIs.",
    diagramType: "default",
    intuition: "Shipping code to prod isn't the finish line—owning its SLOs, on-call, cost, eval drift, and whether it actually moved the business KPI is.",
    howItWorks: [
      "Define clear owner team for every service, pipeline, and model endpoint.",
      "Tie technical metrics (TTFT, faithfulness) to business KPIs (ticket deflection, conversion, engineering hours saved)."
    ],
    deepDive: `Staff engineers stay engaged post-launch to verify metrics actually moved—and deprecate features that didn't deliver value!`,
    codeExample: { language: "text", title: "Outcome Scorecard", code: `Tech: 99.95% avail, 94% faithfulness -> Business: -32% handle time, +14 CSAT` },
    tradeoffs: {
      pros: ["Drives true accountability and high-impact engineering."],
      cons: ["Teams need dedicated ops/eval time—not 100% new feature crunch."],
      pitfalls: ["Celebrating 'launched AI bot' without ever checking if it improved business outcomes 60 days later."]
    },
    interviewQA: [
      { q: "What does true end-to-end service ownership look like for an AI system?", a: "Owning architecture, CI/CD eval gates, production SLOs/on-call, cost/token budgets, drift monitoring, and tracking whether the system actually moves its target business metric." }
    ]
  },

  // === p8-t6: Interview storytelling ===
  "star narratives": {
    title: "STAR Narratives (Behavioral Mastery)",
    tagline: "Structuring impactful behavioral stories: Situation, Task, Action (your specific decisions), and quantified Result.",
    diagramType: "default",
    intuition: "Rambling for 8 minutes about what 'we' did loses interviewers. A crisp 2–3 minute STAR story spotlights *your* decisions, trade-offs, and measurable impact.",
    howItWorks: [
      "Situation & Task (20%): Brief context and stakes.",
      "Action (55%): Specifically what *you* designed, built, or aligned (use 'I', not just 'we').",
      "Result (25%): Quantified metrics (latency, cost, reliability, revenue) + 1-sentence lesson learned."
    ],
    deepDive: `Prepare 5–6 versatile STAR stories covering: (1) Hardest architecture/scale problem, (2) Production outage/incident, (3) Cross-team conflict, (4) Ambiguous product pivot, (5) Mentoring/raising standards.`,
    codeExample: { language: "text", title: "2-Minute STAR Pacing", code: `S/T (30s): Context & stakes -> Action (75s): Your specific technical/leadership moves -> Result (30s): Quantified impact` },
    tradeoffs: {
      pros: ["Clear, compelling, easy for interviewers to score against Staff rubrics."],
      cons: ["Over-rehearsed scripts sound robotic—memorize bullet anchors, not word-for-word prose."],
      pitfalls: ["Spending 3 minutes on background context and rushing through your actual actions and results."]
    },
    interviewQA: [
      { q: "What is the #1 mistake senior/staff candidates make in behavioral STAR answers?", a: "Saying 'we decided...' without clarifying *their* individual technical leadership, trade-offs weighed, and concrete quantified outcome." }
    ]
  },

  "project deep dives": {
    title: "Architecture & Project Deep Dives",
    tagline: "Walking interviewers smoothly from 10,000-ft business context down into your hardest technical bottleneck and design choices.",
    diagramType: "default",
    intuition: "Interviewers want to know you didn't just call `openai.chat()`—they want to see how you handled scale, evals, security, and production failures.",
    howItWorks: [
      "Start with a 60-second overview: problem, scale, architecture diagram.",
      "Highlight 2–3 interesting engineering challenges (e.g., hybrid retrieval + ACLs, vLLM KV-cache tuning, checkpointed HITL).",
      "Let the interviewer steer which box to zoom into."
    ],
    deepDive: `Prepare honest answers for 'What would you do differently if rebuilding it today?'—self-awareness is a huge Staff signal!`,
    codeExample: { language: "text", title: "Deep-Dive Flow", code: `1. Problem & Scale (1m) -> 2. Architecture Sketch (2m) -> 3. Hardest Bottleneck & Trade-offs (10m)` },
    tradeoffs: {
      pros: ["Demonstrates genuine hands-on production mastery."],
      cons: ["Dumping every minor detail upfront bores interviewers—use progressive disclosure."],
      pitfalls: ["Unable to explain *why* a component was chosen or its failure modes."]
    },
    interviewQA: [
      { q: "Why do interviewers always ask 'What would you change if you rebuilt this system today?'", a: "It tests engineering maturity, honesty about trade-offs/tech debt, and whether you learned from real production bottlenecks." }
    ]
  },

  "trade-off explanations": {
    title: "Trade-Off Explanations",
    tagline: "Articulating why you chose Approach A over B given specific constraints—proving Staff-level judgment.",
    diagramType: "default",
    intuition: "There are no 'best' architectures in a vacuum—only trade-offs. Saying 'We chose pgvector over Qdrant because X, accepting Y, and our revisit trigger is Z' is pure Staff gold.",
    howItWorks: [
      "State the options considered.",
      "Compare along Latency, Cost, Reliability, Security, and Ops Complexity.",
      "Explain why your choice fit the current scale/constraints and when you'd switch."
    ],
    deepDive: `Never say 'We used Kafka because Kafka is best.' Always tie choices to concrete requirements (replay, fan-out, ordering).`,
    codeExample: { language: "text", title: "Trade-Off Formula", code: `Chose [X] over [Y] because [Constraint], accepting [Downside], mitigated by [Guardrail].` },
    tradeoffs: {
      pros: ["Signals senior architectural judgment immediately."],
      cons: ["Requires knowing the downsides of your *own* preferred stack!"],
      pitfalls: ["Pitching your favorite tool as having zero downsides."]
    },
    interviewQA: [
      { q: "Give a crisp 2-sentence trade-off explanation for choosing SSE over WebSockets in an AI chat app.", a: "We chose SSE over WebSockets because token streaming is unidirectional server-to-client, letting us use standard stateless HTTP auth, load balancers, and auto-reconnect without sticky-session complexity—knowing we'd switch to WebRTC/WebSockets only if we add full-duplex voice barge-in." }
    ]
  },

  "failure stories": {
    title: "Failure & Incident Stories",
    tagline: "Owning mistakes, outages, or failed projects candidly and showing the systemic fixes you built afterward.",
    diagramType: "distributed-resilience",
    intuition: "Saying 'I've never caused an outage or failed' signals either junior scope or lack of candor. Great engineers own failures openly and show how they made the system stronger.",
    howItWorks: [
      "Pick a real technical mistake/outage (e.g., missing timeout, bad migration, un-gated prompt regression).",
      "Own your part without blaming teammates.",
      "Detail the fast mitigation, root cause, and permanent systemic guardrail added."
    ],
    deepDive: `Focus 70% of the story on the **diagnosis, fix, and systemic prevention**, not beating yourself up.`,
    codeExample: { language: "text", title: "Failure Story Arc", code: `Mistake/Outage -> Impact & Fast Mitigation -> Root Cause -> Permanent Systemic Fix` },
    tradeoffs: {
      pros: ["Builds immediate credibility and shows ownership/growth."],
      cons: ["Picking a trivial 'humblebrag' failure ('I worked too hard') hurts credibility."],
      pitfalls: ["Blaming QA, a junior engineer, or 'requirements changed'."]
    },
    interviewQA: [
      { q: "What makes a 'biggest technical failure' interview answer strong?", a: "Genuine ownership, clear root-cause analysis, calm incident mitigation, and concrete systemic safeguards (CI gates, circuit breakers, runbooks) that prevented recurrence." }
    ]
  },

  "impact metrics": {
    title: "Quantified Impact Metrics",
    tagline: "Backing engineering claims with concrete before/after numbers (latency, cost, reliability, adoption, revenue).",
    diagramType: "default",
    intuition: "'Improved RAG performance' is vague. 'Cut p95 TTFT from 2.4s to 650ms and slashed token spend 58% via prefix caching + hybrid reranking, lifting task completion +14%' is unforgettable.",
    howItWorks: [
      "Record baseline metrics *before* every major optimization.",
      "Capture before/after % and absolute numbers across Speed, Cost, Quality, and Reliability."
    ],
    deepDive: `Even for internal/portfolio projects, run real benchmarks (\`k6\`, \`vllm bench\`, golden evals) so you have authentic measured numbers!`,
    codeExample: { language: "text", title: "Impact Bullet Formula", code: `[Action] -> [Measured Metric Delta] -> [Business/User Outcome]` },
    tradeoffs: {
      pros: ["Proves real engineering impact on resumes and in interviews."],
      cons: ["Requires measuring baselines before optimizing."],
      pitfalls: ["Inventing inflated percentages you can't explain how you measured."]
    },
    interviewQA: [
      { q: "How should you present metrics if you're under NDA or didn't have full production revenue numbers?", a: "Share relative percentage improvements (e.g., '-62% p95 latency', '+18% Recall@10', '-45% GPU cost per 1M tokens') and sanitized order-of-magnitude scale." }
    ]
  },

  "architecture walkthroughs and concise technical communication": {
    title: "Architecture Walkthroughs & Concise Communication",
    tagline: "Leading structured 45-minute system design sessions with clear pacing, diagrams, and crisp answers.",
    diagramType: "default",
    intuition: "In a 45-minute system design interview, you drive the bus: 5m requirements, 10m high-level API/data/components, 20m deep dives on bottlenecks/evals/security, 10m failure modes & scaling.",
    howItWorks: [
      "Check in with the interviewer ('Shall I dive into the ingestion pipeline or retrieval & guardrails next?').",
      "Draw clean boxes with arrows labeled with protocols & data.",
      "Answer direct questions in 30–60s headlines first, then offer to go deeper."
    ],
    deepDive: `Pause periodically to ask 'Does this address your concern, or should we go deeper on X?'—turning the interview into a collaborative Staff design session.`,
    codeExample: { language: "text", title: "45-Minute System Design Pacing", code: `0-5m: Scope & SLOs | 5-15m: APIs, Data Model, High-Level Diagram
15-35m: Deep Dives (RAG/Agents/Infra/Evals) | 35-45m: Failures, Security, Cost` },
    tradeoffs: {
      pros: ["Shows leadership, structure, and collaborative clarity."],
      cons: ["Rigidly ignoring interviewer hints breaks rapport—stay adaptable."],
      pitfalls: ["Spending 25 minutes on basic auth/CRUD and running out of time for the core AI/distributed systems depth."]
    },
    interviewQA: [
      { q: "How do you avoid running out of time in a 45-minute AI System Design interview?", a: "Time-box requirements to 5 minutes, sketch the high-level 3-plane diagram by minute 15, and explicitly ask the interviewer which 2–3 deep-dive areas (retrieval, serving, agents, reliability, security) they want to prioritize." }
    ]
  },

  // === p8-t7: Portfolio and public proof ===
  "architecture diagrams": {
    title: "Portfolio Architecture Diagrams",
    tagline: "Clean, readable system diagrams showing data flows, async queues, trust boundaries, and observability.",
    diagramType: "default",
    intuition: "A great diagram lets a hiring manager understand your entire platform in 15 seconds before reading a single line of code.",
    howItWorks: [
      "Use Excalidraw or Mermaid in READMEs with consistent color coding (online path, async path, storage, security boundary).",
      "Label protocols (HTTPS/SSE, gRPC, Kafka, SQL) and key decisions on arrows."
    ],
    deepDive: `Separate your diagram into **Online Request Path** vs **Async Background Path** so lines don't cross into spaghetti.`,
    codeExample: { language: "text", title: "Diagram Clarity Rules", code: `Max 10-12 boxes | Label every arrow | Show trust boundaries | Include legend` },
    tradeoffs: {
      pros: ["Immediate visual proof of systems-thinking."],
      cons: ["Diagrams rot if not updated when architecture changes (Mermaid in Markdown stays versioned!)."],
      pitfalls: ["Tiny illegible screenshots or 40-box cloud-icon soup."]
    },
    interviewQA: [
      { q: "What makes a GitHub README architecture diagram stand out to Staff/Principal interviewers?", a: "Clear separation of sync vs async paths, explicit data stores, security/trust boundaries, and annotations showing where caching, retries, and observability live." }
    ]
  },

  "sanitized case studies": {
    title: "Sanitized Case Studies",
    tagline: "Writing compelling, NDA-safe public engineering write-ups explaining real problems, trade-offs, and measured outcomes.",
    diagramType: "default",
    intuition: "You can't share proprietary company code, but you *can* share generalized architectural lessons, sanitized metrics, and trade-offs.",
    howItWorks: [
      "Remove all proprietary names, schemas, customer data, and internal URLs.",
      "Focus on: Problem Constraints → Architecture Evolution → Bottleneck Solved → Measured % Impact."
    ],
    deepDive: `Writing 2–3 deep sanitized case studies builds massive credibility for Staff/Principal roles.`,
    codeExample: { language: "markdown", title: "Case Study Structure", code: `1. Context & Constraints (Scale, SLOs)
2. Initial Baseline & Bottleneck
3. Architecture Change & Trade-Offs
4. Verified Results (% latency/cost/quality)` },
    tradeoffs: {
      pros: ["Showcases real-world production battle scars safely."],
      cons: ["Must strictly respect employer NDAs and confidentiality."],
      pitfalls: ["Accidentally leaving internal hostnames, customer names, or proprietary metrics in blog posts."]
    },
    interviewQA: [
      { q: "How do you talk about proprietary work in public portfolios or interviews without violating NDAs?", a: "Discuss architectural patterns, generalized scale orders of magnitude, relative percentage improvements, and technical trade-offs without revealing proprietary business logic, customer identities, or internal code." }
    ]
  },

  "benchmark methodology": {
    title: "Reproducible Benchmark Methodology",
    tagline: "Publishing transparent load-test and eval methodologies (hardware, dataset, concurrency, p50/p95/p99) so results are credible.",
    diagramType: "default",
    intuition: "'My RAG is super fast!' means nothing. 'Tested on 500 queries, 100k chunks, 20 concurrent users on 1×A10G: p95 TTFT 420ms, Recall@10 91%' proves engineering rigor.",
    howItWorks: [
      "Document hardware, model/quantization, dataset size, concurrency, warmup runs, and exact metrics (p50/p95/p99, Recall@K, Faithfulness).",
      "Commit benchmark scripts in `benchmarks/` so anyone can reproduce."
    ],
    deepDive: `Always include **baseline vs optimized** side-by-side in the same environment!`,
    codeExample: { language: "markdown", title: "Benchmark Report Header", code: `Hardware: 1×L40S 48GB | Engine: vLLM 0.6 | Model: Qwen2.5-14B-FP8
Load: 25 concurrent, avg 1.5k in / 300 out | p95 TTFT: 310ms | p95 TPOT: 28ms` },
    tradeoffs: {
      pros: ["Instant engineering credibility; catches regressions in your own repos."],
      cons: ["Takes discipline to run controlled A/B baselines."],
      pitfalls: ["Publishing cherry-picked `concurrency=1` numbers without hardware or prompt-length context."]
    },
    interviewQA: [
      { q: "What details must accompany any LLM latency or RAG accuracy claim to make it credible?", a: "Hardware/provider, exact model & quantization, dataset/corpus size, prompt/output token lengths, concurrency level, and percentile metrics (p50/p95/p99)." }
    ]
  },

  "test reports": {
    title: "Test & Eval Reports",
    tagline: "Surfacing automated unit, integration, and AI evaluation summaries cleanly in GitHub Actions and repo docs.",
    diagramType: "default",
    intuition: "Showing a green CI badge plus a real RAG eval summary table proves your project actually works—not just 'runs on my machine'.",
    howItWorks: [
      "Export JUnit/coverage and eval JSON/Markdown tables in CI.",
      "Include sample eval reports in repo docs."
    ],
    deepDive: `Pairing deterministic pytest reports with a golden RAG/agent eval table immediately sets a portfolio repo apart from 95% of tutorial clones.`,
    codeExample: { language: "markdown", title: "Sample CI Eval Summary", code: `| Metric | Baseline | Current | Gate |
|---|---|---|---|
| Recall@10 | 0.81 | 0.92 | >=0.88 |
| Faithfulness | 0.86 | 0.94 | >=0.90 |` },
    tradeoffs: {
      pros: ["Verifiable proof of engineering discipline and quality."],
      cons: ["Needs maintenance if eval datasets evolve."],
      pitfalls: ["A repo with zero tests or mocked-out empty test files."]
    },
    interviewQA: [
      { q: "What impresses a hiring manager most when inspecting a candidate's AI repo?", a: "Clean modular code, real unit/integration tests, an actual evaluation suite with golden data, proper error handling/timeouts, and clear architectural docs." }
    ]
  },

  "readmes": {
    title: "Engineering READMEs",
    tagline: "Clear, scannable repository documentation covering Why, Architecture, Quickstart, Evals, and Trade-offs.",
    diagramType: "default",
    intuition: "A hiring manager spends 60 seconds on your GitHub README. Lead with what it does, a crisp diagram, benchmark results, and a 3-command quickstart.",
    howItWorks: [
      "Sections: Overview & Demo GIF/Screenshot → Architecture Diagram → Key Engineering Highlights → Quickstart → Benchmarks/Evals → Design Trade-offs."
    ],
    deepDive: `Avoid walls of boilerplate text—use concise bullets, tables, and a visual diagram right near the top.`,
    codeExample: { language: "markdown", title: "High-Impact README Outline", code: `1. Title + 1-line value prop + Demo/Diagram
2. Architecture & Design Decisions
3. Evaluation & Benchmark Results
4. 3-Step Local Quickstart` },
    tradeoffs: {
      pros: ["Maximizes visibility of your best engineering work in 60 seconds."],
      cons: ["Outdated quickstart commands frustrate reviewers—test them on a clean clone!"],
      pitfalls: ["No architecture diagram or broken setup instructions."]
    },
    interviewQA: [
      { q: "What should be visible in the first screenful of a portfolio project's README?", a: "A crisp 1–2 sentence problem statement, tech stack badges, and an architecture diagram or demo visual." }
    ]
  },

  "demos": {
    title: "Live Demos & Walkthroughs",
    tagline: "Short 2-minute recorded video walkthroughs and reliable live/hosted demos showing real system behavior.",
    diagramType: "default",
    intuition: "Nobody wants to install 4 Docker containers just to see your UI—a crisp 90-second video + live URL lets anyone experience it in one click.",
    howItWorks: [
      "Record a 90–120s Loom/video showing: query → live streaming + citations → trace/eval dashboard → HITL approval.",
      "Pre-seed realistic sample data so demos never show empty screens."
    ],
    deepDive: `Always have a recorded backup video even for live interview demos—demo gods love breaking Wi-Fi!`,
    codeExample: { language: "text", title: "90-Second Demo Script", code: `0:00 Problem -> 0:15 Live Query + Citations -> 0:45 HITL/Agent Trace -> 1:15 Evals & Metrics` },
    tradeoffs: {
      pros: ["Immediate, tangible proof of end-to-end execution."],
      cons: ["Hosted live demos with public LLM endpoints need strict rate limits/auth to avoid API bill abuse!"],
      pitfalls: ["Leaving an unauthenticated public demo endpoint wired to your personal OpenAI key."]
    },
    interviewQA: [
      { q: "How do you protect a public portfolio AI demo from draining your OpenAI/cloud bill?", a: "Require auth/CAPTCHA or demo tokens, enforce strict per-IP/daily rate limits, cap `max_tokens`, and set hard billing caps on the API key." }
    ]
  },

  "technical articles and reproducible setup instructions": {
    title: "Technical Articles & Reproducible Setup",
    tagline: "Publishing clear engineering deep-dives and one-command Docker/Makefile setups that work out of the box.",
    diagramType: "default",
    intuition: "Teaching what you built in a crisp technical article cements your own mastery and attracts recruiters/peers—while a working `docker compose up` proves your code actually runs.",
    howItWorks: [
      "Write articles on real lessons ('Why Naive RAG Failed on Tables and How Hybrid + Reranking Fixed It').",
      "Provide `.env.example`, `docker-compose.yml`, and `Makefile` (`make up`, `make test`, `make eval`) tested from a fresh clone."
    ],
    deepDive: `Test your setup instructions on a fresh directory or Codespace—missing \`.env.example\` variables are the #1 reason reviewers can't run a repo.`,
    codeExample: { language: "makefile", title: "Clean Developer Makefile", code: `.PHONY: up test eval
up:   ; docker compose up -d
test: ; uv run pytest
eval: ; uv run python evals/run.py` },
    tradeoffs: {
      pros: ["Builds public technical reputation and frictionless repo evaluation."],
      cons: ["Maintaining Docker Compose setups takes a bit of polish."],
      pitfalls: ["Hardcoding local `/Users/yourname/...` paths or missing `.env.example`."]
    },
    interviewQA: [
      { q: "What is the quickest way to verify your portfolio repo is truly reproducible?", a: "Clone it into a fresh temp directory (or GitHub Codespace), copy `.env.example` to `.env`, and run your documented `make up && make test` commands verbatim." }
    ]
  }
};
