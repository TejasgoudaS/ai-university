export const PHASE_5_CONCEPTS = {
  // === p5-t1: Docker and Kubernetes ===
  "docker layers": {
    title: "Docker Layers & Caching",
    tagline: "Union-filesystem layers built from Dockerfile instructions, where ordering from least-to-most-changed maximizes build cache hits.",
    diagramType: "default",
    intuition: "Every `RUN`/`COPY` in a Dockerfile creates a cached snapshot layer. If you `COPY . .` *before* `pip install`, changing one line of Python invalidates the cache and re-downloads 4 GB of PyTorch every time!",
    howItWorks: [
      "Copy `pyproject.toml` + `uv.lock` first and install dependencies.",
      "Copy application source code `src/` last so code edits rebuild in 1 second.",
      "Keep `.dockerignore` clean (exclude `.git`, `.venv`, `__pycache__`, `node_modules`)."
    ],
    deepDive: `Also combine \`apt-get update && apt-get install ... && rm -rf /var/lib/apt/lists/*\` in one \`RUN\` layer so deleted temp files don't stay trapped in a lower layer!`,
    codeExample: { language: "dockerfile", title: "Cache-Optimal Dockerfile Ordering", code: `COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
COPY src/ ./src/` },
    tradeoffs: {
      pros: ["Cuts CI build times from 8 minutes to 10 seconds."],
      cons: ["Deleting a file in a *later* `RUN` step does not shrink image size—clean up in the same `RUN`."],
      pitfalls: ["`COPY . .` before `pip/uv install` or forgetting `.dockerignore`."]
    },
    interviewQA: [
      { q: "Why does deleting a 1GB temp file in a separate `RUN rm` instruction NOT shrink a Docker image?", a: "Docker layers are immutable/additive; the file remains stored in the earlier layer and is merely hidden by a whiteout marker in the later layer." }
    ]
  },

  "image optimization": {
    title: "Container Image Optimization",
    tagline: "Shrinking container images using slim/distroless bases, non-root users, and clean caches for fast pulls and tiny CVE surface.",
    diagramType: "default",
    intuition: "A bloated 4 GB image takes minutes to pull on every Kubernetes autoscale event and ships hundreds of OS CVEs. A 180 MB slim image boots in seconds.",
    howItWorks: [
      "Use `python:3.11-slim` (or distroless) instead of full Debian/Ubuntu images.",
      "Use CPU-only PyTorch wheels on non-GPU API pods (saves ~2 GB!).",
      "Run as non-root `USER appuser`."
    ],
    deepDive: `One of the biggest AI container wins: if your API gateway or RAG orchestrator only calls external embedding/LLM APIs, never install CUDA-enabled \`torch\`!`,
    codeExample: { language: "dockerfile", title: "Hardened Non-Root Slim Runtime", code: `FROM python:3.11-slim
RUN useradd -m appuser
USER appuser` },
    tradeoffs: {
      pros: ["Faster K8s pod startup/autoscaling, lower registry cost, fewer CVEs."],
      cons: ["Distroless lacks a shell (`sh`/`bash`), requiring `kubectl debug` ephemeral containers for live troubleshooting."],
      pitfalls: ["Running containers as `root` in production."]
    },
    interviewQA: [
      { q: "Why do smaller container images directly improve Kubernetes autoscaling?", a: "New nodes must pull the image over the network before starting the pod; cutting an image from 3GB to 200MB shaves tens of seconds off cold-start scale-out." }
    ]
  },

  "multi-stage builds": {
    title: "Multi-Stage Builds",
    tagline: "Compiling C extensions and installing packages in a builder stage, then copying only the runtime `.venv` into a tiny final image.",
    diagramType: "default",
    intuition: "You need `gcc`, `build-essential`, and `git` to compile Python wheels—but you definitely don't need compilers sitting in production! Multi-stage builds leave the compiler behind.",
    howItWorks: [
      "Stage 1 (`AS builder`): Install build tools, compile wheels into `/app/.venv`.",
      "Stage 2 (`FROM python:3.11-slim`): `COPY --from=builder /app/.venv /app/.venv` and `COPY src/`."
    ],
    deepDive: `Multi-stage builds routinely cut Python/AI service images by 50–70% and eliminate build-tool CVEs.`,
    codeExample: { language: "dockerfile", title: "2-Stage Python Build", code: `FROM python:3.11-slim AS builder
RUN pip install uv && uv sync --frozen --no-dev

FROM python:3.11-slim
COPY --from=builder /app/.venv /app/.venv
ENV PATH="/app/.venv/bin:$PATH"` },
    tradeoffs: {
      pros: ["Smaller, cleaner, more secure production images."],
      cons: ["Slightly longer Dockerfile; must ensure runtime shared libs (e.g., `libpq5`) exist in final stage."],
      pitfalls: ["Copying `.venv` without matching Python minor version between builder and final stage."]
    },
    interviewQA: [
      { q: "What are the two main benefits of Docker multi-stage builds?", a: "Dramatically smaller final image sizes (faster pulls) and reduced attack surface (no compilers, git, or build secrets in production)." }
    ]
  },

  "kubernetes pods": {
    title: "Kubernetes Pods",
    tagline: "The smallest deployable K8s unit, encapsulating one or more tightly coupled containers sharing network and volumes.",
    diagramType: "default",
    intuition: "A Pod is a wrapper around your app container (plus optional sidecars like OTel collector or Cloud SQL proxy) that share `localhost` and lifecycle.",
    howItWorks: [
      "Containers inside a Pod share an IP address and `localhost` port space.",
      "Pods are **ephemeral**—never create bare Pods directly; let Deployments/StatefulSets manage them."
    ],
    deepDive: `Use Init Containers for pre-flight tasks (e.g., downloading model weights to an \`emptyDir\`/PVC before the main vLLM container starts).`,
    codeExample: { language: "yaml", title: "Pod Spec with GPU Resource Request", code: `resources:
  limits:
    nvidia.com/gpu: 1` },
    tradeoffs: {
      pros: ["Clean sidecar pattern (telemetry, auth proxy) sharing localhost."],
      cons: ["Pod IPs change on every reschedule—always route via Services."],
      pitfalls: ["Storing persistent state on a Pod's ephemeral filesystem instead of S3/Postgres/PVC."]
    },
    interviewQA: [
      { q: "Why shouldn't you deploy bare Kubernetes Pods directly without a Deployment or Job?", a: "Bare Pods are not rescheduled if a node dies and cannot perform rolling updates or horizontal scaling." }
    ]
  },

  "deployments": {
    title: "Kubernetes Deployments",
    tagline: "Declarative controllers managing ReplicaSets for zero-downtime rolling updates, scaling, and instant rollbacks.",
    diagramType: "default",
    intuition: "You tell Kubernetes 'Keep 4 healthy copies of `rag-api:v2` running', and the Deployment controller handles rolling them out one by one without dropping traffic.",
    howItWorks: [
      "Tune `maxUnavailable: 0` and `maxSurge: 1` for zero-downtime rollouts.",
      "Combine with `readinessProbe` so new pods must pass health checks before old pods terminate.",
      "Roll back instantly with `kubectl rollout undo deployment/rag-api`."
    ],
    deepDive: `For GPU Deployments where nodes are scarce, \`maxSurge: 1\` might fail if no spare GPU node exists—you may need \`Recreate\` or extra surge node capacity.`,
    codeExample: { language: "yaml", title: "Zero-Downtime Rolling Update Strategy", code: `strategy:
  type: RollingUpdate
  rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }` },
    tradeoffs: {
      pros: ["Declarative self-healing, rolling updates, and one-command rollback."],
      cons: ["`maxSurge` requires temporary extra CPU/GPU headroom during deploys."],
      pitfalls: ["Using `:latest` image tags (Kubernetes may cache stale images and rollback becomes meaningless!). Always use immutable SHA/semver tags."]
    },
    interviewQA: [
      { q: "Why should you never use `:latest` Docker tags in Kubernetes Deployments?", a: "`:latest` breaks reproducibility, makes rollbacks impossible, and risks different nodes running different code versions depending on local image cache." }
    ]
  },

  "services": {
    title: "Kubernetes Services",
    tagline: "Stable virtual IPs and DNS names (`ClusterIP`, `LoadBalancer`, `Headless`) routing traffic to healthy Pods.",
    diagramType: "default",
    intuition: "Pods come and go; a Service is the permanent phone number that forwards calls only to Pods currently passing their Readiness probe.",
    howItWorks: [
      "`ClusterIP`: Internal cluster-only virtual IP (default).",
      "`LoadBalancer`: Provisions cloud ALB/NLB for external traffic.",
      "`Headless (clusterIP: None)`: Returns all pod IPs directly in DNS (used for StatefulSets/gRPC client-side LB)."
    ],
    deepDive: `Traffic only goes to Pods in the Service's \`Endpoints\`—which are controlled directly by Readiness probes.`,
    codeExample: { language: "yaml", title: "Internal ClusterIP Service", code: `apiVersion: v1
kind: Service
metadata: { name: rag-api }
spec:
  selector: { app: rag-api }
  ports: [{ port: 80, targetPort: 8000 }]` },
    tradeoffs: {
      pros: ["Decouples callers from ephemeral Pod IPs."],
      cons: ["Default kube-proxy L4 balancing doesn't balance individual gRPC HTTP/2 streams."],
      pitfalls: ["Mismatching `selector` labels between Service and Deployment Pods (0 endpoints!)."]
    },
    interviewQA: [
      { q: "How does Kubernetes know when to stop sending Service traffic to a restarting or overloaded Pod?", a: "When the Pod's `readinessProbe` fails (or on `SIGTERM` termination), Kubernetes removes the Pod IP from the Service's `Endpoints` slice." }
    ]
  },

  "ingress": {
    title: "Kubernetes Ingress / Gateway API",
    tagline: "L7 HTTP/HTTPS routing, TLS termination, host/path rules, and streaming proxy configuration at the cluster edge.",
    diagramType: "default",
    intuition: "Ingress is the cluster's reverse proxy (NGINX/ALB/Envoy) mapping `api.acme.com/v1/rag` to your internal `rag-api` Service over HTTPS.",
    howItWorks: [
      "Terminate TLS using cert-manager + Let's Encrypt / ACM certificates.",
      "Route by host/path to backend Services.",
      "Disable proxy buffering (`proxy-buffering: off`) and raise `proxy-read-timeout` for SSE LLM streaming!"
    ],
    deepDive: `The newer **Kubernetes Gateway API** (\`HTTPRoute\`) is replacing legacy \`Ingress\` annotations for standardized canary traffic splitting (\`weight: 90 / 10\`).`,
    codeExample: { language: "yaml", title: "NGINX Ingress SSE Annotations", code: `metadata:
  annotations:
    nginx.ingress.kubernetes.io/proxy-buffering: "off"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "300"` },
    tradeoffs: {
      pros: ["Centralized TLS, path routing, and traffic splitting."],
      cons: ["Default timeouts/buffering break SSE streaming unless explicitly configured."],
      pitfalls: ["Leaving default 60s timeout & buffering on, causing SSE streams to arrive in one late lump or 504."]
    },
    interviewQA: [
      { q: "What Ingress annotations/settings are critical for streaming LLM tokens via SSE?", a: "Disable response proxy buffering (`proxy-buffering: off`) and increase `proxy-read-timeout` beyond the longest expected generation." }
    ]
  },

  "config maps": {
    title: "ConfigMaps",
    tagline: "Injecting non-sensitive environment variables and config files into Pods cleanly separated from container images.",
    diagramType: "default",
    intuition: "Same Docker image in dev, staging, and prod—only the ConfigMap changes (`LOG_LEVEL=debug` vs `info`, `MODEL_NAME`).",
    howItWorks: [
      "Store key-value pairs or config files (YAML/JSON) in a `ConfigMap`.",
      "Mount as env vars (`envFrom`) or read-only volume files."
    ],
    deepDive: `Never put API keys, passwords, or private certs in a ConfigMap—they are stored unencrypted in etcd and visible to anyone with basic read RBAC.`,
    codeExample: { language: "yaml", title: "Injecting ConfigMap Env Vars", code: `envFrom:
  - configMapRef:
      name: rag-api-config` },
    tradeoffs: {
      pros: ["Decouples configuration from code/images."],
      cons: ["Env var updates require Pod restart to take effect (use checksum annotations in Helm to auto-roll)."],
      pitfalls: ["Accidentally storing API keys in a ConfigMap instead of a Secret."]
    },
    interviewQA: [
      { q: "Why don't Pods automatically see updated environment variables when a ConfigMap changes?", a: "OS process environments are frozen at container startup; trigger a rolling restart (e.g., via a config hash annotation in the Deployment template) to pick up changes." }
    ]
  },

  "secrets": {
    title: "Kubernetes Secrets",
    tagline: "Managing sensitive credentials in K8s via External Secrets Operator / KMS encryption rather than plaintext manifests.",
    diagramType: "security-guardrails",
    intuition: "Fun fact: default Kubernetes `Secret` YAML is just base64-encoded (NOT encrypted)! Always enable etcd encryption at rest and sync from AWS/GCP Secrets Manager.",
    howItWorks: [
      "Store actual secrets in AWS/GCP Secrets Manager or Vault.",
      "Sync into K8s using External Secrets Operator (ESO) or CSI Secrets Store Driver.",
      "Restrict `get/list` on Secrets via RBAC."
    ],
    deepDive: `Even better: use **Workload Identity / IRSA** (IAM Roles for Service Accounts) so Pods authenticate to AWS S3/Bedrock/RDS via short-lived OIDC tokens with *zero* static secrets!`,
    codeExample: { language: "text", title: "Best-Practice Credential Hierarchy", code: `1. Best: Workload Identity / IRSA (zero static secrets)
2. Good: External Secrets Operator syncing from AWS/GCP Secrets Manager + etcd KMS` },
    tradeoffs: {
      pros: ["Centralized rotation, audit logs, zero secrets in Git."],
      cons: ["Requires ESO/CSI add-on setup."],
      pitfalls: ["Committing base64-encoded `kind: Secret` YAML files directly to Git!"]
    },
    interviewQA: [
      { q: "Why is committing a Kubernetes `Secret` YAML to Git unsafe even though the values are base64?", a: "Base64 is trivial encoding, not encryption—anyone with repo read access can decode it with `base64 -d`." }
    ]
  },

  "probes": {
    title: "Kubernetes Probes (Startup, Readiness, Liveness)",
    tagline: "Lifecycle health checks controlling boot grace periods, load-balancer routing, and stuck-container restarts.",
    diagramType: "default",
    intuition: "A 70B LLM takes 90 seconds to load into GPU VRAM. Without a `startupProbe`, the `livenessProbe` thinks the pod is dead at 30s and kills it in an infinite restart loop!",
    howItWorks: [
      "Startup Probe: Runs first until model/app finishes booting (disables liveness/readiness until it passes).",
      "Readiness Probe: Controls Service endpoint membership (traffic on/off).",
      "Liveness Probe: Restarts container if process is deadlocked."
    ],
    deepDive: `Always give GPU/ML inference pods a generous \`startupProbe\` (\`failureThreshold: 30, periodSeconds: 10\` = 5 min) so large model downloads/loads never trigger premature kills.`,
    codeExample: { language: "yaml", title: "Startup + Readiness Probes for Model Server", code: `startupProbe:
  httpGet: { path: /health, port: 8000 }
  failureThreshold: 30
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /health, port: 8000 }
  periodSeconds: 5` },
    tradeoffs: {
      pros: ["Prevents 502s during slow model boots and auto-heals deadlocked pods."],
      cons: ["Misconfigured liveness probes cause crash loops."],
      pitfalls: ["Missing `startupProbe` on slow-loading vLLM/embedding containers."]
    },
    interviewQA: [
      { q: "Why is `startupProbe` essential for self-hosted LLM/ML containers?", a: "Loading multi-GB weights into GPU VRAM can take 1–5 minutes; `startupProbe` prevents `livenessProbe` from killing the pod before initialization finishes." }
    ]
  },

  "requests/limits": {
    title: "CPU & Memory Requests / Limits",
    tagline: "Controlling Kubernetes scheduler placement (`requests`) and cgroup caps (`limits`) to prevent OOMKills and noisy neighbors.",
    diagramType: "default",
    intuition: "`requests` is what Kubernetes reserves for your pod on a node; `limits` is the hard ceiling before Linux OOMKills your container (memory) or throttles it (CPU).",
    howItWorks: [
      "Set `memory.request == memory.limit` (Guaranteed QoS for critical pods) so pods aren't unexpectedly OOM-evicted.",
      "Set `cpu.request` accurately; many teams omit `cpu.limit` (or set it high) to avoid artificial Linux CFS CPU throttling on bursty Python/JSON work."
    ],
    deepDive: `Never leave \`requests\` unset! Unbounded pods get scheduled onto already-full nodes and cause cluster-wide OOM instability.`,
    codeExample: { language: "yaml", title: "Pod Resource Requests & Limits", code: `resources:
  requests: { cpu: "500m", memory: "1Gi" }
  limits:   { memory: "1Gi" } # GPU pods also pin nvidia.com/gpu: 1` },
    tradeoffs: {
      pros: ["Predictable scheduling, prevents noisy-neighbor OOMs."],
      cons: ["Over-requesting wastes cluster money; under-limiting risks node-level OOM."],
      pitfalls: ["Setting tiny `cpu.limit: 200m` on Python workers, causing mysterious p99 latency spikes from CFS throttling."]
    },
    interviewQA: [
      { q: "What happens when a container exceeds its memory limit vs its CPU limit?", a: "Exceeding `memory.limit` triggers an immediate Linux OOMKill (exit code 137); exceeding `cpu.limit` throttles the container's CPU slices without killing it (spiking latency)." }
    ]
  },

  "autoscaling": {
    title: "Kubernetes Autoscaling (HPA / KEDA / Cluster Autoscaler)",
    tagline: "Automatically scaling pod replicas (HPA/KEDA) and underlying cloud nodes (Karpenter/CA) to match demand.",
    diagramType: "default",
    intuition: "HPA adds more Pods; Karpenter/Cluster Autoscaler provisions new EC2/GCE VMs (including GPU nodes) when existing nodes are full.",
    howItWorks: [
      "HPA / KEDA: Scales `replicas` based on custom metrics (RPS, queue lag, KV-cache %).",
      "Karpenter / Cluster Autoscaler: Provisions right-sized CPU or GPU nodes in ~45–90s when Pods go `Pending`."
    ],
    deepDive: `For GPU pods, keep at least 1–2 warm standby replicas (or use fast node pools + cached model weights on NVMe/S3-express) so autoscaling doesn't take 8 minutes!`,
    codeExample: { language: "text", title: "Two-Layer K8s Scaling", code: `Traffic Spike -> KEDA/HPA adds Pods -> Pods Pending -> Karpenter adds GPU/CPU Node` },
    tradeoffs: {
      pros: ["Matches capacity to demand automatically, cutting off-peak GPU bills."],
      cons: ["GPU node provisioning + weight loading takes 1–4 minutes (not instant)."],
      pitfalls: ["Scaling to 0 GPUs on interactive user-facing endpoints (causes multi-minute cold-start timeouts!)."]
    },
    interviewQA: [
      { q: "What is the difference between HPA and Karpenter/Cluster Autoscaler?", a: "HPA scales the number of *Pods* in a Deployment; Karpenter/Cluster Autoscaler scales the underlying *Nodes (VMs)* when Pods cannot be scheduled." }
    ]
  },

  "rbac and namespaces": {
    title: "Kubernetes RBAC & Namespaces",
    tagline: "Isolating workloads by environment/team (`Namespaces`) and enforcing least-privilege K8s API permissions (`RBAC`).",
    diagramType: "security-guardrails",
    intuition: "Your `dev` experiments shouldn't share a namespace or permissions with `prod-ai`. Namespaces + RBAC + NetworkPolicies keep environments isolated.",
    howItWorks: [
      "Separate `prod`, `staging`, and `evals` into distinct Namespaces with ResourceQuotas.",
      "Give each workload its own `ServiceAccount` with minimal `Role`/`RoleBinding` (most app pods need 0 K8s API permissions!).",
      "Pair with `NetworkPolicy` so compromised pods can't reach internal admin services."
    ],
    deepDive: `Disable \`automountServiceAccountToken: false\` on app Pods that don't talk to the Kubernetes API.`,
    codeExample: { language: "yaml", title: "Disabling Unneeded K8s API Token", code: `spec:
  serviceAccountName: rag-api-sa
  automountServiceAccountToken: false` },
    tradeoffs: {
      pros: ["Strong blast-radius containment and multi-team governance."],
      cons: ["Requires maintaining per-service Roles and NetworkPolicies."],
      pitfalls: ["Running all workloads in the `default` namespace with `cluster-admin` ServiceAccounts."]
    },
    interviewQA: [
      { q: "What does `automountServiceAccountToken: false` protect against?", a: "If an app pod is compromised via RCE/SSRF, the attacker cannot steal a Kubernetes API token from `/var/run/secrets/kubernetes.io/serviceaccount`." }
    ]
  },

  // === p5-t2: Cloud architecture ===
  "aws iam": {
    title: "AWS IAM (Least Privilege & Roles)",
    tagline: "Identity and Access Management governing who/what can call AWS APIs via short-lived IAM Roles instead of static keys.",
    diagramType: "security-guardrails",
    intuition: "Never create permanent `AKIA...` access keys for apps. Use IAM Roles (IRSA/Pod Identity) that automatically issue temporary, auto-rotated credentials.",
    howItWorks: [
      "Attach IAM Roles to K8s ServiceAccounts (IRSA / EKS Pod Identity) or EC2/Lambda.",
      "Scope policies to exact actions and resource ARNs (`s3:GetObject` on `arn:aws:s3:::acme-docs/*`)."
    ],
    deepDive: `Always avoid \`Action: "*"\` or \`Resource: "*"\` in production IAM policies.`,
    codeExample: { language: "json", title: "Scoped Read-Only S3 IAM Policy", code: `{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": "arn:aws:s3:::acme-rag-docs/*"
}` },
    tradeoffs: {
      pros: ["Zero static credentials, automatic rotation, full CloudTrail audit."],
      cons: ["Debugging IAM permission denials across KMS/S3/VPC takes care."],
      pitfalls: ["Sharing one broad IAM role across all pods in a cluster."]
    },
    interviewQA: [
      { q: "How do EKS Pods authenticate to AWS S3/Bedrock without storing `AWS_ACCESS_KEY_ID`?", a: "Using IRSA (IAM Roles for Service Accounts) or EKS Pod Identity, which exchanges a projected OIDC token for short-lived STS credentials." }
    ]
  },

  "vpc": {
    title: "VPC (Virtual Private Cloud)",
    tagline: "Isolated private cloud network topology separating public load balancers from private databases, workers, and GPUs.",
    diagramType: "security-guardrails",
    intuition: "A VPC is your private fenced campus in the cloud. Only the front gate (Load Balancer) faces the internet; your Postgres, Redis, and GPU nodes sit inside private fenced buildings.",
    howItWorks: [
      "Create public subnets (ALBs, NAT Gateways) and private subnets (app pods, RDS, Redis, vLLM).",
      "Spread subnets across 2–3 Availability Zones for HA."
    ],
    deepDive: `Never give RDS Postgres, Redis, or internal vLLM endpoints public IP addresses!`,
    codeExample: { language: "text", title: "Standard 3-Tier VPC Layout", code: `Internet -> [Public Subnet: ALB / NAT] -> [Private Subnet: EKS Pods / vLLM] -> [Isolated Subnet: RDS / Redis]` },
    tradeoffs: {
      pros: ["Network-level isolation from the public internet."],
      cons: ["NAT Gateway data transfer costs can surprise you when pulling huge Docker/model weights (use S3 VPC Endpoints!)."],
      pitfalls: ["Downloading 50GB HuggingFace models from S3 through a NAT Gateway instead of a free S3 Gateway VPC Endpoint!"]
    },
    interviewQA: [
      { q: "How do you avoid paying NAT Gateway data-processing fees when GPU pods pull 40GB weights from S3?", a: "Attach a free S3 Gateway VPC Endpoint to your private route tables so S3 traffic stays on the private AWS backbone." }
    ]
  },

  "subnets": {
    title: "Public vs Private Subnets",
    tagline: "IP address partitions across Availability Zones controlling whether resources have direct internet routes.",
    diagramType: "default",
    intuition: "A Public Subnet has a route to an Internet Gateway (for Load Balancers); a Private Subnet has NO direct inbound internet route (only outbound via NAT or VPC Endpoints).",
    howItWorks: [
      "Allocate CIDR blocks large enough for EKS Pod IPs (avoid `/24` running out of IPs!).",
      "Place ALBs in public subnets; place all compute, workers, and databases in private subnets."
    ],
    deepDive: `Running out of IP addresses in EKS VPC CNI subnets is a classic scaling outage—size subnets \`/20\` or \`/19\` for large clusters.`,
    codeExample: { language: "text", title: "Multi-AZ Subnet Plan", code: `AZ-a: Public (/24) + Private (/20)
AZ-b: Public (/24) + Private (/20)
AZ-c: Public (/24) + Private (/20)` },
    tradeoffs: {
      pros: ["Clean network segmentation and multi-AZ fault tolerance."],
      cons: ["Cross-AZ traffic between pods and DBs incurs small per-GB cloud charges."],
      pitfalls: ["Putting RDS or Redis in a public subnet 'temporarily for debugging'."]
    },
    interviewQA: [
      { q: "What actually makes a subnet 'public' vs 'private' in AWS?", a: "Whether its route table has a `0.0.0.0/0` route pointing to an Internet Gateway (public) vs a NAT Gateway or no internet route (private)." }
    ]
  },

  "security groups": {
    title: "Security Groups",
    tagline: "Stateful virtual firewalls attached to instances/pods/DBs allowing only explicit source-group and port traffic.",
    diagramType: "security-guardrails",
    intuition: "Security groups work by allowlist: 'Only pods with `sg-rag-api` may connect to `sg-postgres` on port `5432`.' Everything else is denied by default.",
    howItWorks: [
      "Reference Security Group IDs (not brittle IP ranges) as allowed sources.",
      "Keep inbound rules minimal (e.g., ALB → 443; App → 5432/6379)."
    ],
    deepDive: `Stateful means return traffic for an allowed inbound connection is automatically permitted outbound.`,
    codeExample: { language: "text", title: "Chained Security Group Rules", code: `sg-alb (443 from 0.0.0.0/0) -> sg-app (8000 from sg-alb) -> sg-db (5432 from sg-app)` },
    tradeoffs: {
      pros: ["Zero-trust micro-segmentation without managing IP lists."],
      cons: ["Misconfigured rules cause silent connection timeouts (harder to spot than 403s)."],
      pitfalls: ["Opening `0.0.0.0/0` on port `5432` or `22`!"]
    },
    interviewQA: [
      { q: "Why should Security Group rules reference another Security Group ID instead of CIDR IP blocks?", a: "Pod and autoscaled instance IPs change constantly; referencing `sg-app` automatically tracks all healthy app instances." }
    ]
  },

  "load balancers": {
    title: "Cloud Load Balancers (ALB / NLB)",
    tagline: "Distributing incoming TLS traffic across healthy targets in multiple AZs with health checks and sticky/streaming support.",
    diagramType: "default",
    intuition: "The ALB is the public-facing traffic cop: it terminates HTTPS, checks which pods are healthy, and spreads requests across Availability Zones.",
    howItWorks: [
      "ALB (L7 HTTP/HTTPS): Path/host routing, TLS termination, WAF integration, HTTP/2 & WebSocket/SSE support.",
      "NLB (L4 TCP/UDP): Ultra-low latency, static IPs, gRPC/raw TCP passthrough."
    ],
    deepDive: `Set ALB \`idle_timeout\` > 60s (e.g., 300s) for long-running streaming AI responses or send SSE heartbeat comments (\`: keepalive\\n\\n\`) every 15s!`,
    codeExample: { language: "python", title: "SSE Keepalive Comment Preventing LB Idle Timeout", code: `# Emit every 15s while waiting on slow reasoning model:
yield ": keepalive\\n\\n"` },
    tradeoffs: {
      pros: ["High availability across AZs, TLS offloading, WAF protection."],
      cons: ["Default 60s idle timeout drops quiet reasoning streams unless keepalives are sent."],
      pitfalls: ["Forgetting SSE keepalive heartbeats while a reasoning model thinks for 45 seconds before emitting token #1."]
    },
    interviewQA: [
      { q: "How do you prevent a Load Balancer's 60s idle timeout from killing an SSE connection while a reasoning model thinks?", a: "Increase the LB idle timeout AND emit periodic SSE comment heartbeats (`: keepalive\\n\\n`) every 15–20s until the first token arrives." }
    ]
  },

  "object storage": {
    title: "Object Storage (S3 / GCS)",
    tagline: "Virtually infinite, 11-nines durable blob storage for raw documents, datasets, checkpoints, and model weights.",
    diagramType: "default",
    intuition: "S3 is the universal hard drive of cloud AI—storing uploaded PDFs, Parquet eval datasets, and 70B safetensors weights cheaply and durably.",
    howItWorks: [
      "Upload directly from browser to S3 via short-lived **Presigned URLs** (offloading your API servers!).",
      "Enable versioning, server-side encryption (SSE-KMS), Block Public Access, and lifecycle rules."
    ],
    deepDive: `Never proxy 100MB PDF uploads through your FastAPI pods—issue a 5-minute presigned S3 PUT URL, let the browser upload straight to S3, and trigger ingestion via S3 Event → SQS/Kafka!`,
    codeExample: { language: "python", title: "Presigned Direct Upload Pattern", code: `url = s3.generate_presigned_url("put_object", Params={"Bucket": B, "Key": key}, ExpiresIn=300)` },
    tradeoffs: {
      pros: ["Ultra-cheap, 99.999999999% durability, zero disk management."],
      cons: ["Not a POSIX filesystem (high first-byte latency for tiny random reads)."],
      pitfalls: ["Routing large file uploads/downloads through API pods instead of presigned URLs."]
    },
    interviewQA: [
      { q: "Why should clients upload large documents directly to S3 via Presigned URLs?", a: "It avoids tying up API pod memory, bandwidth, and timeouts, letting S3 handle multipart/high-bandwidth transfers directly." }
    ]
  },

  "managed databases": {
    title: "Managed Databases (RDS / Cloud SQL)",
    tagline: "Cloud-managed Postgres with automated Multi-AZ failover, PITR backups, patching, and encryption.",
    diagramType: "default",
    intuition: "Running your own HA Postgres cluster on raw EC2 is a full-time SRE job. Managed RDS gives you Multi-AZ failover and Point-in-Time Recovery out of the box.",
    howItWorks: [
      "Enable Multi-AZ for automatic synchronous standby failover.",
      "Enable automated snapshots + WAL archiving for Point-in-Time Recovery (PITR).",
      "Add Read Replicas for analytics/dashboard isolation."
    ],
    deepDive: `Check parameter limits and \`pgvector\` extension version support on your managed Postgres tier before provisioning.`,
    codeExample: { language: "text", title: "Managed Postgres Production Baseline", code: `Multi-AZ: Enabled | Encryption: KMS | PITR: 14-35 days | Public Access: False` },
    tradeoffs: {
      pros: ["Eliminates manual replication, failover, and backup ops."],
      cons: ["Higher instance cost than raw VMs; some superuser/OS-level extensions restricted."],
      pitfalls: ["Disabling Multi-AZ or backups in production to save a few dollars."]
    },
    interviewQA: [
      { q: "What is Point-in-Time Recovery (PITR) and why do backups alone not give you that?", a: "PITR combines base snapshots with continuous WAL logs so you can restore to any exact second (e.g., 1 minute before an accidental `DELETE`), rather than losing up to 24 hours since last night's snapshot." }
    ]
  },

  "queues": {
    title: "Managed Queues (SQS / PubSub)",
    tagline: "Serverless, zero-ops durable message queues with visibility timeouts and built-in Dead-Letter Queues.",
    diagramType: "default",
    intuition: "If you don't need Kafka's multi-consumer log replay, SQS gives you durable async job queuing with zero brokers to patch or scale.",
    howItWorks: [
      "Producer sends job JSON to SQS.",
      "Consumer polls (`Long Polling: 20s`), processes job within `VisibilityTimeout`, and calls `DeleteMessage`.",
      "After `maxReceiveCount` failures, SQS moves the message to a DLQ automatically."
    ],
    deepDive: `Set \`VisibilityTimeout\` > worst-case job duration (or heartbeat-extend it), and use FIFO queues only when strict ordering/dedup is needed.`,
    codeExample: { language: "text", title: "SQS + DLQ Flow", code: `API -> SQS (Visibility=120s) -> Worker -> Delete (on ok) / DLQ (after 3 fails)` },
    tradeoffs: {
      pros: ["Zero ops, infinite scale, native DLQ & KEDA autoscaling."],
      cons: ["No historical replay after deletion (unlike Kafka); 256KB payload cap."],
      pitfalls: ["Using short polling (wastes API calls) or a `VisibilityTimeout` shorter than LLM/OCR runtime."]
    },
    interviewQA: [
      { q: "When would you choose SQS over Kafka?", a: "For standard background task/job queues with 1 consumer group where zero-ops simplicity matters more than event-log replay or multi-group fan-out." }
    ]
  },

  "kms": {
    title: "KMS (Key Management Service)",
    tagline: "Hardware-backed encryption key lifecycle management powering envelope encryption for S3, RDS, and Secrets.",
    diagramType: "security-guardrails",
    intuition: "KMS keeps master encryption keys inside FIPS-validated HSMs—your app never sees the master key, it just asks KMS to encrypt/decrypt data keys via IAM.",
    howItWorks: [
      "Envelope Encryption: Generate a fast local Data Encryption Key (DEK) to encrypt data, then ask KMS to encrypt the DEK with your Customer Managed Key (CMK).",
      "Enable annual automatic key rotation and CloudTrail key-usage auditing."
    ],
    deepDive: `Enterprise customers often ask for **BYOK/CMEK** (Customer-Managed Encryption Keys) so they can revoke access instantly by disabling their KMS key.`,
    codeExample: { language: "text", title: "Envelope Encryption", code: `Data + Plaintext DEK -> Ciphertext | KMS(CMK) encrypts DEK -> Encrypted DEK` },
    tradeoffs: {
      pros: ["FIPS compliance, instant revocation, full audit trail of every decryption."],
      cons: ["KMS API call quotas/latency if encrypting millions of tiny items without Data Key caching."],
      pitfalls: ["Calling `kms:Encrypt` on every single small DB row instead of using envelope encryption + local DEK caching."]
    },
    interviewQA: [
      { q: "How does Envelope Encryption avoid KMS rate limits and network latency?", a: "It encrypts data locally using a fast Data Encryption Key (DEK) and only calls KMS to wrap/unwrap the DEK (which can be cached briefly in memory)." }
    ]
  },

  "private networking": {
    title: "Private Networking (VPC Endpoints / PrivateLink)",
    tagline: "Routing traffic to cloud services, vector DBs, and model APIs (Bedrock/Vertex/OpenAI) over private cloud backbones.",
    diagramType: "security-guardrails",
    intuition: "Instead of sending sensitive enterprise prompts out over the public internet, PrivateLink keeps traffic 100% inside the cloud provider's private network.",
    howItWorks: [
      "Create Interface VPC Endpoints (PrivateLink) for Bedrock, Secrets Manager, ECR, or partner SaaS (Qdrant Cloud, Azure OpenAI).",
      "Use Gateway Endpoints for S3/DynamoDB."
    ],
    deepDive: `PrivateLink eliminates public internet exposure, satisfies strict financial/healthcare compliance, and cuts NAT Gateway egress bills.`,
    codeExample: { language: "text", title: "PrivateLink Path", code: `EKS Pod (Private Subnet) -> VPC Endpoint (Private IP) -> Bedrock / S3 (Zero Public Internet)` },
    tradeoffs: {
      pros: ["Zero public internet exposure, lower NAT egress cost, compliance-ready."],
      cons: ["Interface endpoints cost ~$7–10/mo per AZ plus per-GB fee."],
      pitfalls: ["Forgetting to enable Private DNS on Interface Endpoints so SDKs still resolve public IPs."]
    },
    interviewQA: [
      { q: "Why use AWS PrivateLink / VPC Endpoints for calling managed LLM APIs like Bedrock?", a: "Traffic stays entirely on the private AWS network (never traverses the public internet), improving security compliance and avoiding NAT Gateway charges." }
    ]
  },

  "high availability and disaster recovery": {
    title: "High Availability (HA) & Disaster Recovery (DR)",
    tagline: "Surviving AZ failures seamlessly (HA) and recovering from regional/data catastrophes within RPO & RTO targets (DR).",
    diagramType: "distributed-resilience",
    intuition: "HA means if one data center (AZ) loses power, your app keeps running with zero downtime. DR means if an entire region or database is wiped, you recover within your SLA.",
    howItWorks: [
      "HA: Run ≥2 stateless pods across ≥2–3 AZs + Multi-AZ RDS/Redis.",
      "DR: Define **RPO** (max acceptable data loss, e.g., 5 min) and **RTO** (max acceptable downtime, e.g., 30 min).",
      "Automate cross-region backups/replication and actually **test** restore drills quarterly!"
    ],
    deepDive: `An untested backup is NOT a backup. Schedule automated restore drills into an isolated account to verify your RTO.`,
    codeExample: { language: "text", title: "RPO vs RTO", code: `RPO (Recovery Point Objective): How much data can we lose? (e.g. <= 5 min)
RTO (Recovery Time Objective) : How fast must we be back up? (e.g. <= 30 min)` },
    tradeoffs: {
      pros: ["Protects business continuity against AZ outages and catastrophic data loss."],
      cons: ["Active-Active multi-region multiplies infra cost and data-sync complexity."],
      pitfalls: ["Assuming Multi-AZ RDS protects against someone running `DROP TABLE` (it doesn't—you need PITR!)."]
    },
    interviewQA: [
      { q: "What is the difference between High Availability (HA) and Disaster Recovery (DR)?", a: "HA keeps the system running automatically during localized faults (pod crash, single AZ failure) with minimal disruption; DR restores operations after catastrophic events (region outage, data corruption) within RPO/RTO targets." }
    ]
  },

  // === p5-t3: Infrastructure as code and CI/CD ===
  "terraform providers/state/modules": {
    title: "Terraform Providers, State & Modules",
    tagline: "Declarative Infrastructure as Code (IaC) managing cloud resources reproducibly via HCL modules and state tracking.",
    diagramType: "default",
    intuition: "Clicking 40 buttons in the AWS Console isn't reproducible. Terraform describes your VPC, EKS, and RDS in version-controlled code so staging and prod match identically.",
    howItWorks: [
      "Providers: Plugins talking to AWS, GCP, Kubernetes, Datadog.",
      "State: JSON map linking Terraform resource blocks to real cloud IDs.",
      "Modules: Reusable parameterized building blocks (e.g., `modules/rag-service`)."
    ],
    deepDive: `Always run \`terraform plan\` in PRs and \`terraform apply\` from CI—never from laptops!`,
    codeExample: { language: "hcl", title: "Reusable Terraform Module Call", code: `module "rag_db" {
  source         = "./modules/postgres-pgvector"
  instance_class = "db.r6g.large"
  multi_az       = true
}` },
    tradeoffs: {
      pros: ["Auditable, peer-reviewed, reproducible cloud infrastructure."],
      cons: ["State files can become a bottleneck or contain sensitive outputs if not secured."],
      pitfalls: ["Manual 'ClickOps' edits in the AWS console that drift away from Terraform code."]
    },
    interviewQA: [
      { q: "Why should Terraform state never be stored locally on a developer's laptop?", a: "Teammates can't collaborate, concurrent applies corrupt resources without locking, and state files often contain sensitive resource metadata." }
    ]
  },

  "remote state": {
    title: "Terraform Remote State & Locking",
    tagline: "Storing Terraform state in encrypted shared storage (S3 + locking) so teams never corrupt infra with concurrent applies.",
    diagramType: "default",
    intuition: "If Alice and Bob run `terraform apply` at the same time from local state files, they create duplicate conflicting resources. Remote state with locking serializes changes safely.",
    howItWorks: [
      "Configure `backend 's3'` with `encrypt = true` and state locking (`use_lockfile = true` or DynamoDB).",
      "Separate state files by environment (`prod/vpc`, `prod/eks`, `staging/eks`) to limit blast radius."
    ],
    deepDive: `Keep blast radius small: don't put your entire company's VPC, RDS, and EKS in one giant \`terraform.tfstate\`!`,
    codeExample: { language: "hcl", title: "Encrypted S3 Remote State Backend", code: `terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "prod/ai-platform/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}` },
    tradeoffs: {
      pros: ["Team-safe locking, encryption, state versioning/recovery."],
      cons: ["Requires bootstrapping the state bucket first."],
      pitfalls: ["Putting all environments in one monolithic state file."]
    },
    interviewQA: [
      { q: "Why should you split Terraform state by environment and layer (networking vs app)?", a: "To minimize blast radius, speed up `terraform plan`, and avoid accidental prod changes while editing dev." }
    ]
  },

  "drift": {
    title: "Infrastructure Drift",
    tagline: "When live cloud configuration diverges from IaC definitions due to manual console edits or out-of-band scripts.",
    diagramType: "default",
    intuition: "Someone opens port 5432 in the AWS Console during an outage and forgets to revert it—now your Terraform code lies about what's actually deployed.",
    howItWorks: [
      "Run scheduled nightly `terraform plan -detailed-exitcode` in CI to detect drift.",
      "Restrict production Console write access (read-only for humans; CI role applies)."
    ],
    deepDive: `Detecting drift early prevents surprises where the next routine deploy accidentally reverts an emergency hotfix or fails mid-apply.`,
    codeExample: { language: "bash", title: "Automated Drift Detection Exit Code", code: `terraform plan -detailed-exitcode  # exit 2 = drift detected! Alert Slack.` },
    tradeoffs: {
      pros: ["Keeps IaC as the true source of truth and catches unauthorized manual edits."],
      cons: ["Auto-scaled resources (like ASG desired count) need `lifecycle { ignore_changes }` to avoid false drift alerts."],
      pitfalls: ["Fixing prod incidents in the Console without backporting to Terraform."]
    },
    interviewQA: [
      { q: "How do you prevent HPA/autoscaler changes from triggering false Terraform drift?", a: "Use `lifecycle { ignore_changes = [desired_count] }` on autoscaled capacity attributes." }
    ]
  },

  "github actions": {
    title: "GitHub Actions CI/CD",
    tagline: "Automated pipelines for linting, unit/integration tests, container builds, security scans, and deployments.",
    diagramType: "default",
    intuition: "Every PR automatically runs ruff, mypy, pytest, Docker build, and AI evals—so broken code never reaches `main`.",
    howItWorks: [
      "Use OIDC (`aws-actions/configure-aws-credentials`) instead of long-lived AWS keys in GitHub Secrets!",
      "Cache `uv` / Docker layers for fast 1–2 minute PR feedback."
    ],
    deepDive: `Pin third-party GitHub Actions to full commit SHAs (not mutable \`@v4\` tags) in high-security repos to prevent supply-chain compromises.`,
    codeExample: { language: "yaml", title: "OIDC Auth in GitHub Actions", code: `permissions: { id-token: write, contents: read }
- uses: aws-actions/configure-aws-credentials@v4
  with: { role-to-assume: arn:aws:iam::123:role/gha-deploy }` },
    tradeoffs: {
      pros: ["Fast automated quality/security gates and keyless OIDC cloud deploys."],
      cons: ["Slow integration/eval suites can bottleneck PR merges unless split into PR vs nightly."],
      pitfalls: ["Storing static admin cloud keys in GitHub Secrets instead of OIDC."]
    },
    interviewQA: [
      { q: "Why is OIDC preferred over static IAM keys in GitHub Actions?", a: "OIDC issues short-lived, workflow-scoped tokens per job with zero static secrets to leak or rotate." }
    ]
  },

  "build/test/deploy pipelines": {
    title: "Build / Test / Deploy Pipelines",
    tagline: "Promoting immutable, tested, scanned artifacts cleanly from dev → staging → canary → production.",
    diagramType: "default",
    intuition: "Build the Docker image ONCE, test *that exact image* in staging, and promote *that exact digest* to prod—never rebuild from source separately for prod!",
    howItWorks: [
      "PR: Lint + Typecheck + Unit Tests + Eval smoke.",
      "Merge: Build immutable image (`sha-abc123`), scan CVEs, push to Registry.",
      "Deploy: Staging → E2E/Eval Gate → Canary Prod → Full Prod."
    ],
    deepDive: `Include an **AI Evaluation Gate** in your CD pipeline when prompts, chunkers, or model configs change.`,
    codeExample: { language: "text", title: "Immutable Artifact Promotion", code: `Build Once (img@sha256:...) -> Test Staging -> Eval Gate -> Promote Same Digest to Prod` },
    tradeoffs: {
      pros: ["Guarantees what you tested in staging is bit-for-bit what runs in prod."],
      cons: ["Requires environment config to live completely outside the image."],
      pitfalls: ["Rebuilding separate Docker images for staging and prod."]
    },
    interviewQA: [
      { q: "Why should you 'build once, promote everywhere' instead of rebuilding for prod?", a: "Rebuilding can pull different OS/package versions or introduce subtle differences; promoting the exact tested image digest guarantees parity." }
    ]
  },

  "artifact registries": {
    title: "Artifact Registries (ECR / GAR / GHCR)",
    tagline: "Private, encrypted, immutable registries storing Docker images, Helm charts, and signed build provenance.",
    diagramType: "default",
    intuition: "Your private warehouse for verified container images and Helm charts, located right next to your Kubernetes cluster for fast pulls.",
    howItWorks: [
      "Enable tag immutability so `v1.2.3` can never be silently overwritten.",
      "Enable lifecycle policies to clean up old untagged dev images.",
      "Sign images (Cosign) and enable pull-through cache for Docker Hub to avoid rate limits."
    ],
    deepDive: `Pulling base images from public Docker Hub during an autoscale event can hit rate limits—use an ECR/GAR pull-through cache!`,
    codeExample: { language: "text", title: "Registry Hardening", code: `Tag Immutability: ON | Scan on Push: ON | Pull-Through Cache: ON` },
    tradeoffs: {
      pros: ["Fast regional image pulls, CVE scanning, no public rate-limit outages."],
      cons: ["Storage costs grow without lifecycle cleanup rules on dev tags."],
      pitfalls: ["Allowing mutable image tags in prod or pulling directly from Docker Hub during scale-out."]
    },
    interviewQA: [
      { q: "Why enable tag immutability and a pull-through cache on your container registry?", a: "Immutability prevents overwriting deployed release tags; pull-through caching avoids public Docker Hub rate limits and outages during autoscaling." }
    ]
  },

  "image scanning": {
    title: "Container Image Scanning",
    tagline: "Scanning OS packages and Python dependencies in container images (Trivy/Grype) to block critical CVEs before deploy.",
    diagramType: "security-guardrails",
    intuition: "An automated X-ray before shipping: catches vulnerable `openssl`, `curl`, or Python packages baked into your image.",
    howItWorks: [
      "Run `trivy image --severity CRITICAL,HIGH --exit-code 1` in CI.",
      "Also scan continuously in the registry because new CVEs are discovered *after* build!"
    ],
    deepDive: `Using slim/distroless images cuts 80% of OS CVE noise immediately because there are fewer unused packages installed.`,
    codeExample: { language: "bash", title: "Trivy CI Security Gate", code: `trivy image --exit-code 1 --severity CRITICAL,HIGH --ignore-unfixed my-app:sha` },
    tradeoffs: {
      pros: ["Catches known vulnerabilities before production exposure."],
      cons: ["Noisy if you don't filter `--ignore-unfixed` or use slim base images."],
      pitfalls: ["Scanning only at build time and never re-scanning running production images."]
    },
    interviewQA: [
      { q: "Why isn't scanning container images only during CI builds sufficient?", a: "New CVEs are disclosed daily for already-built images; continuous registry/runtime scanning alerts you when an existing prod image becomes vulnerable." }
    ]
  },

  "gitops": {
    title: "GitOps (ArgoCD / Flux)",
    tagline: "Using Git as the single source of truth for cluster state, where an in-cluster agent continuously reconciles reality to Git.",
    diagramType: "default",
    intuition: "Instead of CI running `kubectl apply` with admin cluster keys, ArgoCD sits *inside* Kubernetes watching your Git repo and pulling approved changes automatically.",
    howItWorks: [
      "CI updates the image tag in a `deploy/` Git repo (via PR or automated commit).",
      "ArgoCD/Flux detects the diff and syncs Kubernetes manifests.",
      "Rollback is literally `git revert`!"
    ],
    deepDive: `GitOps eliminates giving external CI runners \`cluster-admin\` credentials and provides a complete Git audit log of every production change.`,
    codeExample: { language: "text", title: "GitOps Pull Loop", code: `Git Repo (Desired State) <--[ArgoCD Reconcile Loop]--> Kubernetes Cluster (Actual State)` },
    tradeoffs: {
      pros: ["Full Git audit trail, instant `git revert` rollback, no external cluster-admin keys in CI."],
      cons: ["Extra component (ArgoCD) to operate; secrets need ESO/SealedSecrets (never plaintext in Git)."],
      pitfalls: ["Manually running `kubectl edit` in prod when ArgoCD auto-sync is enabled (it will revert you—or drift!)."]
    },
    interviewQA: [
      { q: "How does GitOps improve Kubernetes security compared to push-based `kubectl apply` from CI?", a: "The GitOps agent runs inside the cluster and pulls from Git, so external CI platforms never need direct `cluster-admin` network access or credentials." }
    ]
  },

  "helm and progressive delivery": {
    title: "Helm & Progressive Delivery",
    tagline: "Templating Kubernetes manifests with Helm and rolling out changes safely via Canary / Blue-Green traffic shifts.",
    diagramType: "default",
    intuition: "Don't flip 100% of users onto a new model or RAG prompt at once! Progressive delivery sends 5% of traffic to the canary, watches error/eval metrics, and auto-rolls back if anything degrades.",
    howItWorks: [
      "Helm: Packages Deployment, Service, HPA, Ingress into reusable versioned charts (`values-prod.yaml`).",
      "Progressive Delivery (Argo Rollouts / Flagger): Shift 5% → 25% → 100% traffic while checking Prometheus error/latency SLOs."
    ],
    deepDive: `Pair canary rollouts with automated rollback triggers on p95 latency, 5xx rate, and online RAG faithfulness drops.`,
    codeExample: { language: "yaml", title: "Canary Traffic Steps", code: `steps:
  - setWeight: 5
  - pause: { duration: 10m } # check error rate & TTFT SLO
  - setWeight: 25
  - pause: { duration: 15m }` },
    tradeoffs: {
      pros: ["Limits blast radius of bad releases to 5% of traffic with automated rollback."],
      cons: ["Canary analysis needs sufficient traffic volume to be statistically meaningful."],
      pitfalls: ["Running a canary without automated metric gates—defeating the point!"]
    },
    interviewQA: [
      { q: "When would you choose Blue-Green vs Canary deployment?", a: "Canary gradually shifts % traffic to catch regressions on live load with tiny blast radius; Blue-Green runs two full environments for instant all-at-once cutover and instant rollback when mixed-version traffic isn't allowed." }
    ]
  },

  // === p5-t4: Model serving and inference internals ===
  "model loading": {
    title: "Model Loading",
    tagline: "Streaming multi-GB model weights from fast storage into GPU VRAM cleanly using `safetensors` and memory mapping.",
    diagramType: "kv-cache",
    intuition: "Loading a 70B model (~140 GB in FP16) over the public internet on every pod boot takes 15 minutes. Fast local NVMe / S3-express caching + `safetensors` loads it in ~20–40 seconds.",
    howItWorks: [
      "Store weights in `.safetensors` format (zero-copy mmap, safe from pickle RCE).",
      "Pre-stage weights in container image, local NVMe host cache, or fast regional object store (Run:ai Streamer / S3 Express).",
      "Guard boot with a Kubernetes `startupProbe`."
    ],
    deepDive: `Never download weights from Hugging Face Hub directly in production pods—if HF has a blip or rate limit, your autoscale fails! Mirror weights into your own S3/GCS bucket.`,
    codeExample: { language: "text", title: "Fast Production Model Loading", code: `Private S3 Mirror -> Parallel Streamer (safetensors) -> GPU VRAM (startupProbe)` },
    tradeoffs: {
      pros: ["Fast cold starts, immune to external hub outages, safe from pickle RCE."],
      cons: ["Baking 40GB+ weights into Docker images makes image pulls huge—prefer fast S3 streaming or shared NVMe."],
      pitfalls: ["Pulling weights from public Hugging Face Hub at pod startup in production."]
    },
    interviewQA: [
      { q: "How do you speed up cold starts for a 70B LLM container in Kubernetes?", a: "Mirror `.safetensors` weights in regional object storage (or local NVMe node cache), use parallel tensor streaming (e.g., Run:ai Model Streamer), and avoid baking 140GB into the Docker image." }
    ]
  },

  "tokenizer": {
    title: "Serving Tokenizer",
    tagline: "Running fast Rust-backed tokenization (`tokenizers`) and chat-template formatting on CPU without stalling GPU decode.",
    diagramType: "tokenization",
    intuition: "Every request must be tokenized before hitting the GPU and detokenized token-by-token during streaming. If tokenization blocks the Python event loop, GPU utilization drops.",
    howItWorks: [
      "Apply the model's exact `chat_template` (Jinja2) to format system/user/tool roles.",
      "Tokenize with Rust-backed `HuggingFace tokenizers` in a separate process/thread from the GPU scheduler.",
      "Detokenize incrementally during streaming (handling multi-byte UTF-8 emojis split across tokens!)."
    ],
    deepDive: `vLLM v1 isolates tokenization in a dedicated frontend process so CPU tokenization never stalls the GPU engine loop.`,
    codeExample: { language: "python", title: "Applying Exact Model Chat Template", code: `prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)` },
    tradeoffs: {
      pros: ["Keeps GPU fed 100% of the time; exact special-token formatting."],
      cons: ["Wrong chat template silently ruins model quality without throwing an error!"],
      pitfalls: ["Manually concatenating `<|im_start|>` strings instead of using `tokenizer.apply_chat_template()`."]
    },
    interviewQA: [
      { q: "What happens if an emoji (4 UTF-8 bytes) is split across two generated tokens during streaming?", a: "Naive per-token decoding emits replacement characters (``); streaming detokenizers buffer incomplete UTF-8 byte sequences until the completing token arrives." }
    ]
  },

  "prefill/decode": {
    title: "Prefill vs Decode Phases",
    tagline: "The two distinct hardware regimes of LLM inference: parallel compute-bound Prefill (TTFT) and sequential memory-bandwidth-bound Decode (TPOT).",
    diagramType: "kv-cache",
    intuition: "Reading a 10-page prompt (Prefill) uses 100% of the GPU's math cores in parallel. Writing the reply 1 word at a time (Decode) mostly waits on moving model weights from VRAM to compute cores!",
    howItWorks: [
      "Prefill: Processes all input prompt tokens in one parallel pass → computes initial KV cache → emits first token (TTFT).",
      "Decode: Generates 1 token per step using cached KV tensors → memory-bandwidth bound (TPOT)."
    ],
    deepDive: `Because Prefill is compute-bound and Decode is memory-bandwidth-bound, mixing a huge 32k-token Prefill with active Decode requests causes latency jitter—leading to **Chunked Prefill** and **Prefill/Decode Disaggregation** in modern serving!`,
    codeExample: { language: "text", title: "Inference Latency Decomposition", code: `Total Latency = TTFT (Prefill + Queue) + (Output_Tokens × TPOT (Decode))` },
    tradeoffs: {
      pros: ["Chunked prefill & P/D disaggregation keep TPOT smooth even under long prompts."],
      cons: ["P/D disaggregation requires fast RDMA/NVLink KV-cache transfer between prefill & decode GPUs."],
      pitfalls: ["Ignoring TTFT vs TPOT and only measuring total latency."]
    },
    interviewQA: [
      { q: "Why is LLM Prefill compute-bound while Decode is memory-bandwidth-bound?", a: "Prefill multiplies large matrices (all prompt tokens at once, high arithmetic intensity); Decode multiplies a single token vector against all model weights per step, bottlenecking on HBM memory bandwidth." }
    ]
  },

  "kv cache": {
    title: "KV Cache & PagedAttention",
    tagline: "Caching past Key/Value attention tensors in GPU VRAM—and managing them in virtual pages (PagedAttention) to avoid fragmentation.",
    diagramType: "kv-cache",
    intuition: "Without KV cache, generating a 500-word reply re-reads the entire prompt 500 times. KV cache saves past K/V states; PagedAttention stores them like OS virtual memory pages so VRAM isn't wasted.",
    howItWorks: [
      "Cache K and V tensors for every layer and head across tokens.",
      "KV Cache bytes/token = `2 * num_layers * num_kv_heads * head_dim * dtype_bytes`.",
      "PagedAttention allocates fixed-size KV blocks on demand, eliminating internal fragmentation and enabling copy-on-write prefix sharing."
    ],
    deepDive: `Grouped-Query Attention (GQA) in Llama-3/Qwen/Mistral shrinks KV-cache size by 4–8× compared to standard Multi-Head Attention, directly multiplying how many concurrent users fit on one GPU!`,
    codeExample: { language: "text", title: "KV Cache Memory Formula", code: `KV_bytes_per_token = 2 (K&V) × layers × kv_heads × head_dim × 2 (FP16)` },
    tradeoffs: {
      pros: ["Turns O(N²) generation into O(N); PagedAttention boosts batch concurrency 2–4×."],
      cons: ["KV cache competes directly with model weights for scarce GPU VRAM."],
      pitfalls: ["Setting `max_model_len=128k` on a small GPU, leaving almost no KV-cache blocks for concurrency."]
    },
    interviewQA: [
      { q: "How does Grouped-Query Attention (GQA) help LLM serving throughput?", a: "GQA shares Key/Value heads across multiple Query heads, slashing KV-cache VRAM per request by 4–8× and allowing much larger concurrent batches." }
    ]
  },

  "batching": {
    title: "Static Batching",
    tagline: "Grouping multiple inference requests together to amortize loading model weights from HBM into GPU compute cores.",
    diagramType: "default",
    intuition: "Loading 70GB of weights from VRAM to compute a single token for 1 user takes almost the same time as computing 1 token for 32 users at once!",
    howItWorks: [
      "Collect N requests up to `max_batch_size` or `batch_timeout_ms`.",
      "Pad shorter sequences to the longest sequence in the batch and run together."
    ],
    deepDive: `Static batching wastes huge GPU time because short requests sit idle waiting for the single longest 2,000-token request in the batch to finish—which is why **Continuous Batching** replaced it!`,
    codeExample: { language: "text", title: "Static Batching Tail Waste", code: `Req 1: [Done at 50 tokens] -------- (waiting idle!) --------|
Req 2: [Generating 500 tokens ............................]|` },
    tradeoffs: {
      pros: ["Simple to implement; boosts throughput over batch_size=1."],
      cons: ["Severe head-of-line blocking and padding waste on variable-length LLM outputs."],
      pitfalls: ["Using static batching in production LLM serving instead of continuous batching."]
    },
    interviewQA: [
      { q: "Why does static batching perform poorly for autoregressive LLM generation?", a: "Output lengths vary wildly (20 vs 2000 tokens); every finished request in a static batch wastes GPU slots waiting for the slowest request to emit EOS." }
    ]
  },

  "continuous batching": {
    title: "Continuous Batching (Iteration-Level Scheduling)",
    tagline: "Scheduling requests at every single token-generation step so finished sequences exit immediately and new ones join mid-flight.",
    diagramType: "default",
    intuition: "Instead of waiting for the whole bus to empty before letting anyone else on, Continuous Batching lets passengers hop on and off at every single token step!",
    howItWorks: [
      "After each decode step, immediately evict any sequence that emitted `<EOS>`.",
      "Immediately slot waiting requests from the queue into freed KV-cache blocks.",
      "Paired with Chunked Prefill so new prefills don't stall active decodes."
    ],
    deepDive: `Continuous batching (Orca / vLLM / TGI) increases GPU throughput by **5–15×** under realistic concurrent traffic while keeping latency low.`,
    codeExample: { language: "text", title: "Iteration-Level Scheduling", code: `Step 101: Req A finishes -> Free KV blocks -> Step 102: Req D slots in immediately!` },
    tradeoffs: {
      pros: ["Massive throughput & GPU utilization gains with zero head-of-line padding waste."],
      cons: ["Requires PagedAttention / dynamic KV-cache memory management."],
      pitfalls: ["Disabling chunked prefill when mixing 32k-token RAG prompts with short chat requests."]
    },
    interviewQA: [
      { q: "How does Continuous Batching achieve 5–15× higher throughput than static batching?", a: "It schedules at the token-iteration level rather than request level, immediately reclaiming KV-cache slots from finished sequences and admitting new requests without waiting." }
    ]
  },

  "streaming": {
    title: "Inference Streaming",
    tagline: "Flushing each decoded token over SSE as soon as the GPU produces it, decoupling perceived latency from total length.",
    diagramType: "streaming",
    intuition: "Even if a 600-token answer takes 8 seconds total, streaming shows the first word in 300ms and reads faster than humans read.",
    howItWorks: [
      "Engine yields token IDs per decode step to async frontend.",
      "Frontend detokenizes UTF-8 safely and flushes `data: ...` SSE chunks.",
      "Always include `stream_options: {include_usage: true}` so final chunk reports exact token counts."
    ],
    deepDive: `Handle client disconnects (\`request.is_disconnected()\`) to abort the inference request in vLLM immediately so wasted tokens aren't computed.`,
    codeExample: { language: "json", title: "Final SSE Usage Chunk", code: `data: {"choices":[],"usage":{"prompt_tokens":412,"completion_tokens":185}}` },
    tradeoffs: {
      pros: ["Low TTFT UX and immediate abort on client cancel."],
      cons: ["Slightly higher HTTP/serialization overhead per token."],
      pitfalls: ["Not aborting GPU generation when the client closes the browser tab."]
    },
    interviewQA: [
      { q: "Why should your inference proxy propagate client disconnects to vLLM?", a: "If a user closes their tab mid-stream, aborting the backend generation immediately frees GPU KV-cache blocks and compute for other users." }
    ]
  },

  "concurrency": {
    title: "Serving Concurrency",
    tagline: "Maximizing simultaneous active sequences on a GPU without triggering KV-cache preemption or OOM.",
    diagramType: "default",
    intuition: "More concurrent requests = higher GPU throughput, *until* KV cache fills up and vLLM has to pause/swap requests (preemption), spiking latency.",
    howItWorks: [
      "Monitor `vllm:num_requests_running` and `vllm:num_requests_waiting` + `vllm:gpu_cache_usage_perc`.",
      "Set `gpu_memory_utilization` (e.g., 0.90) to leave headroom for PyTorch activations.",
      "Autoscale or load-shed before `num_requests_waiting` grows."
    ],
    deepDive: `Concurrency limit is governed by \`(Total VRAM - Model Weights) / Average KV Cache per Request\`.`,
    codeExample: { language: "text", title: "Concurrency Capacity Math", code: `80GB H100 - 16GB (8B FP16) - 6GB (overhead) = 58GB for KV Cache
@ ~1MB/token? No, ~128KB/token -> ~450k total KV tokens across concurrent users!` },
    tradeoffs: {
      pros: ["High concurrency maximizes hardware ROI ($/million tokens)."],
      cons: ["Beyond saturation, TPOT degrades and preemptions cause latency spikes."],
      pitfalls: ["Setting `gpu_memory_utilization=0.99` and triggering CUDA OOMs on peak batch activations."]
    },
    interviewQA: [
      { q: "What happens in vLLM when `gpu_cache_usage_perc` hits 100%?", a: "vLLM preempts lower-priority running requests (swapping or recomputing their KV cache later), causing sharp tail-latency spikes—a clear signal to scale out." }
    ]
  },

  "gpu memory": {
    title: "GPU Memory (VRAM) Anatomy",
    tagline: "How GPU HBM is split across model weights, KV cache, activation buffers, and CUDA graphs.",
    diagramType: "kv-cache",
    intuition: "GPU VRAM isn't just for model weights! If a 70B FP16 model is 140 GB, it won't even fit on an 80 GB H100—and even an 8B model needs extra GBs for KV cache and CUDA overhead.",
    howItWorks: [
      "Model Weights: `params_billions × bytes_per_param` (FP16=2B, INT8=1B, INT4=0.5B).",
      "KV Cache: Scales linearly with `batch_size × seq_len`.",
      "Activations & CUDA Context/Graphs: ~2–6 GB."
    ],
    deepDive: `Quick rule of thumb: \`Weights_GB ≈ Params_B × (bits / 8)\`. Add 20–40% minimum for KV cache and activations (more for long-context or high concurrency).`,
    codeExample: { language: "text", title: "Quick VRAM Sizing", code: `Llama-3 70B FP16: 70B × 2B = 140 GB -> Needs 2×80GB (TP=2) or 4-bit (~35GB on 1×80GB)` },
    tradeoffs: {
      pros: ["Accurate VRAM sizing avoids costly OOM crashes and wrong GPU instance picks."],
      cons: ["Multi-GPU Tensor Parallelism requires fast NVLink/PCIe interconnects."],
      pitfalls: ["Buying a 24GB GPU for a 22GB model weight file—leaving only 2GB for KV cache!"]
    },
    interviewQA: [
      { q: "Why does a 14GB FP16 model (7B) often OOM or crawl at concurrency on a 16GB T4 GPU?", a: "After 14GB weights + ~1.5GB CUDA/activations, less than 0.5GB remains for KV cache—barely enough for a single short request." }
    ]
  },

  "tensor parallelism concepts and serving bottlenecks": {
    title: "Tensor Parallelism & Serving Bottlenecks",
    tagline: "Splitting individual model layers across multiple GPUs (TP) when a model exceeds single-GPU VRAM or needs lower latency.",
    diagramType: "default",
    intuition: "If a 70B model is 140 GB and each GPU has 80 GB, Tensor Parallelism slices every matrix multiply across 2 or 4 GPUs on the same node connected by ultra-fast NVLink.",
    howItWorks: [
      "Tensor Parallelism (TP): Splits weight matrices column/row-wise across GPUs on the **same node** (requires AllReduce sync after every layer!).",
      "Pipeline Parallelism (PP): Splits layers sequentially across nodes (higher latency, lower interconnect need).",
      "Data Parallelism (DP): Independent model replicas behind a load balancer (best for throughput when model fits on 1 GPU!)."
    ],
    deepDive: `Golden rule: **Never use Tensor Parallelism across separate network nodes** (AllReduce over Ethernet kills latency). Keep TP within 1 NVLink node (2, 4, or 8 GPUs), and scale replicas horizontally with Data Parallelism!`,
    codeExample: { language: "bash", title: "Launching vLLM with TP=4", code: `vllm serve meta-llama/Llama-3.3-70B-Instruct --tensor-parallel-size 4` },
    tradeoffs: {
      pros: ["Fits models >80GB and cuts per-token latency via combined HBM bandwidth."],
      cons: ["AllReduce communication overhead; if model fits on 1 GPU, 2× DP replicas usually beat TP=2 on throughput."],
      pitfalls: ["Running TP=4 across PCIe-only GPUs without NVLink (communication bottleneck!)."]
    },
    interviewQA: [
      { q: "If an 8B model fits comfortably on 1 GPU, should you run TP=4 on a 4-GPU node or 4 DP replicas?", a: "4 independent Data Parallel replicas—you avoid AllReduce synchronization overhead per layer and get higher aggregate throughput and fault isolation." }
    ]
  },

  // === p5-t5: Inference optimization and gateways ===
  "quantization": {
    title: "Inference Quantization (FP8 / AWQ / GPTQ)",
    tagline: "Compressing model weights/activations from 16-bit to 8-bit or 4-bit to cut VRAM 2–4× and speed up decode.",
    diagramType: "default",
    intuition: "Remember Decode is memory-bandwidth bound! Moving 4-bit weights from VRAM to compute cores takes 4× less bandwidth than 16-bit weights—so generation actually gets *faster* AND fits on cheaper GPUs.",
    howItWorks: [
      "FP8 (W8A8): Native hardware acceleration on H100/Ada GPUs; virtually lossless quality + ~1.6–2× speedup.",
      "INT4 Weight-Only (AWQ / GPTQ): Compresses weights to 4-bit (~3.5–4× VRAM reduction) with tiny quality loss.",
      "KV-Cache FP8: Halves KV-cache VRAM for 2× concurrency."
    ],
    deepDive: `Always run your own domain evals after quantizing! Math, coding, and tool-calling precision can degrade slightly on aggressive 4-bit quantization of small (<8B) models, while 70B+ models quantize to 4-bit remarkably well.`,
    codeExample: { language: "bash", title: "Serving FP8 / AWQ in vLLM", code: `vllm serve Qwen/Qwen2.5-32B-Instruct-AWQ --quantization awq` },
    tradeoffs: {
      pros: ["2–4× less VRAM, faster decode TPOT, lower $/token."],
      cons: ["Aggressive 4-bit on small models can hurt nuanced reasoning/JSON accuracy."],
      pitfalls: ["Using AWQ/INT4 on older GPUs without fast dequantization kernels (can actually be slower than FP16!)."]
    },
    interviewQA: [
      { q: "Why does 4-bit weight quantization speed up LLM decoding?", a: "LLM decoding is memory-bandwidth bound; halving or quartering weight bit-width reduces bytes transferred from HBM per token by 2–4×." }
    ]
  },

  "speculative decoding concepts": {
    title: "Speculative Decoding Concepts",
    tagline: "Using a tiny fast draft model (or MTP) to guess the next K tokens, then verifying all K in one parallel target-model pass.",
    diagramType: "default",
    intuition: "Generating 1 token takes 1 full target-model pass, but *verifying* 5 guessed tokens takes the *same* 1 pass! If the tiny draft model guesses easy words ('the', 'of', JSON brackets) right, you get 2–3× faster output with **100% identical mathematical distribution**!",
    howItWorks: [
      "Draft mechanism (small 0.5B–1B model, Medusa heads, or n-gram lookup) proposes K candidate tokens quickly.",
      "Target model runs 1 parallel forward pass over all K tokens.",
      "Accept matching prefix tokens via rejection sampling; resample at first mismatch."
    ],
    deepDive: `N-gram / prompt-lookup speculative decoding is awesome for **RAG and code editing** because large chunks of the answer copy exact spans from the input context!`,
    codeExample: { language: "text", title: "Speculative Decoding Speedup", code: `Draft: "The capital of France" -> Target verifies all 4 in 1 pass -> 3-4x tokens/pass!` },
    tradeoffs: {
      pros: ["2–3× lower TPOT with zero quality loss (exact target distribution preserved)."],
      cons: ["Under very high batch concurrency, extra verification compute can compete with batch throughput."],
      pitfalls: ["Using a draft model whose tokenizer differs from the target model."]
    },
    interviewQA: [
      { q: "Does Speculative Decoding degrade output quality compared to standard decoding?", a: "No—via modified rejection sampling, the output distribution is mathematically identical to sampling directly from the target model." }
    ]
  },

  "prefix/prompt caching": {
    title: "Prefix / Prompt Caching",
    tagline: "Reusing pre-computed KV-cache blocks for shared prompt prefixes (system rules, tool schemas, few-shot docs).",
    diagramType: "kv-cache",
    intuition: "If 1,000 requests all start with the same 4,000-token system prompt + tool definitions, why recompute their KV tensors 1,000 times? Compute once and reuse!",
    howItWorks: [
      "vLLM Automatic Prefix Caching (APC) / Provider Caching hashes KV-cache blocks by token prefix.",
      "When a new request shares the exact prefix, it skips Prefill compute for those tokens completely.",
      "Cuts TTFT and input token cost by 50–90%!"
    ],
    deepDive: `Design rule: Keep **all static content** (system prompt, tool definitions, shared repo/doc context) at the **very beginning** of \`messages\`, and put dynamic user IDs, dates, or queries at the **end**!`,
    codeExample: { language: "text", title: "Cache-Friendly Prompt Layout", code: `[STATIC: System + Tools + Shared Policy] -> Cache Hit (90% off TTFT!)
[DYNAMIC: Timestamp + User Query]        -> Computed fresh` },
    tradeoffs: {
      pros: ["Huge TTFT speedup and API cost savings (50–90% discount on cached input tokens)."],
      cons: ["A single changed character at token #5 busts the cache for everything after it."],
      pitfalls: ["Putting `Current time: {now()}` at line 1 of the system prompt, busting prefix caching on every request!"]
    },
    interviewQA: [
      { q: "Why does placing `{{current_timestamp}}` at the top of your system prompt ruin prompt caching?", a: "Prefix caching hashes sequentially from token 0; changing one token at the start invalidates the entire rest of the prompt's KV-cache prefix." }
    ]
  },

  "batching trade-offs": {
    title: "Batching Trade-Offs",
    tagline: "Balancing GPU utilization and $/token (larger batches) against per-request TPOT latency (smaller batches).",
    diagramType: "default",
    intuition: "Packing 128 users into one GPU decode step maximizes tokens/sec per dollar, but each individual user's stream slows down slightly.",
    howItWorks: [
      "Tune `max_num_seqs` and `max_num_batched_tokens` in vLLM.",
      "Plot TPOT (ms/token) vs Total Throughput (tok/s) across concurrency levels."
    ],
    deepDive: `Interactive chat needs TPOT ≤ 30–50ms (~20–30 tok/s per user, faster than reading speed); offline batch evals/extraction can push batch size to max for lowest $/token!`,
    codeExample: { language: "text", title: "Interactive vs Batch Profiles", code: `Interactive Chat: Optimize TTFT < 500ms, TPOT < 40ms
Offline Batch   : Maximize tok/s per GPU dollar (large max_num_batched_tokens)` },
    tradeoffs: {
      pros: ["Lets you tune one engine for either lowest latency or lowest cost."],
      cons: ["Too-large `max_num_batched_tokens` causes prefill chunks to spike decode TPOT."],
      pitfalls: ["Running offline batch jobs on the same GPU pool as interactive user chat."]
    },
    interviewQA: [
      { q: "How do `max_num_seqs` and `max_num_batched_tokens` affect vLLM performance?", a: "Higher values increase throughput and GPU utilization up to saturation, at the cost of higher per-token latency (TPOT) and KV-cache pressure." }
    ]
  },

  "throughput versus latency": {
    title: "Throughput vs Latency",
    tagline: "Understanding the fundamental inverse tension between per-user speed (TTFT/TPOT) and fleet-wide tokens/sec.",
    diagramType: "default",
    intuition: "A sports car (low latency) gets 1 person there fast; a bus (high throughput) moves 60 people cheaply. Know which one each endpoint needs.",
    howItWorks: [
      "Latency metrics: TTFT (prefill + queue), TPOT (decode speed), E2E.",
      "Throughput metric: Total output tokens/sec across all concurrent requests.",
      "Optimize latency via quantization, speculative decoding, smaller models, TP; optimize throughput via continuous batching and DP replicas."
    ],
    deepDive: `Always benchmark **under target concurrency**—a model that looks fast at concurrency=1 may collapse at concurrency=50.`,
    codeExample: { language: "text", title: "Latency vs Throughput Levers", code: `Lower Latency    -> Smaller model, FP8/INT4, Speculative Decoding, TP
Higher Throughput -> Continuous Batching, Prefix Caching, DP Replicas` },
    tradeoffs: {
      pros: ["Aligns hardware selection with product SLOs."],
      cons: ["Optimizing blindly for one degrades the other."],
      pitfalls: ["Benchmarking only `concurrency=1` and extrapolating linearly to 100 users."]
    },
    interviewQA: [
      { q: "Why is benchmarking an LLM server at `concurrency=1` misleading?", a: "At concurrency=1 you only measure single-stream latency and miss queueing delays, continuous batching behavior, and KV-cache saturation." }
    ]
  },

  "model routing": {
    title: "Model Routing",
    tagline: "Dynamically directing easy requests to fast small models and complex requests to frontier reasoning models.",
    diagramType: "default",
    intuition: "Using a \$15/1M frontier model to classify 'yes/no' or summarize a 3-line email is burning money. A Model Router sends 70% of easy traffic to a \$0.15/1M model.",
    howItWorks: [
      "Route by task type, prompt complexity, or user tier.",
      "Use a central Model Gateway (LiteLLM / Envoy AI Gateway) so model swaps require zero app code deploys."
    ],
    deepDive: `Cascading routing: try a fast cheap model first, and escalate to the frontier model only if a verifier/confidence check fails.`,
    codeExample: { language: "python", title: "Tiered Model Routing", code: `model = "frontier-reasoner" if task_complexity == "high" else "fast-mini"` },
    tradeoffs: {
      pros: ["Cuts LLM spend 50–80% and reduces average latency."],
      cons: ["Requires maintaining evals across multiple model families."],
      pitfalls: ["Hardcoding provider/model names directly in 20 places instead of routing via a Model Gateway."]
    },
    interviewQA: [
      { q: "How does a Model Gateway simplify model routing and vendor independence?", a: "It exposes one OpenAI-compatible interface while centralizing routing rules, fallback providers, rate limits, and cost tracking in config." }
    ]
  },

  "fallback": {
    title: "Provider & Model Fallback",
    tagline: "Automatically failing over to backup regions, providers, or smaller models on 429/5xx/timeout.",
    diagramType: "distributed-resilience",
    intuition: "If OpenAI `us-east` returns 503s, your Model Gateway automatically fails over to Azure OpenAI `westus` or Anthropic Claude in 50ms—users never notice.",
    howItWorks: [
      "Configure ordered fallback chains (`primary -> secondary_region -> cross_provider`).",
      "Trip circuit breakers on sustained 5xx/429s so traffic shifts immediately without waiting on retries.",
      "Verify fallback models pass your structured-output & eval suite!"
    ],
    deepDive: `Never configure an untested fallback model—differences in JSON schema support or tool-calling format can break production silently.`,
    codeExample: { language: "yaml", title: "LiteLLM-Style Fallback Config", code: `fallbacks:
  - primary-gpt: ["azure-east-gpt", "claude-sonnet-backup"]` },
    tradeoffs: {
      pros: ["Achieves 99.95%+ availability even when individual LLM providers have outages."],
      cons: ["Cross-provider fallbacks may differ slightly in style/tool behavior."],
      pitfalls: ["Failing over to a model with a smaller context window that crashes on 32k prompts."]
    },
    interviewQA: [
      { q: "What must you verify before adding a cross-provider model as an automatic fallback?", a: "Context window size, structured output / tool-calling compatibility, and passing your regression eval suite." }
    ]
  },

  "token budget management": {
    title: "Token Budget Management",
    tagline: "Tracking, capping, and alerting on token consumption per tenant, feature, and agent run.",
    diagramType: "context-window",
    intuition: "Without token budgets, one runaway agent loop or abusive tenant can rack up thousands of dollars overnight.",
    howItWorks: [
      "Enforce hard per-request `max_tokens` and per-run token caps.",
      "Track daily/monthly tenant token spend in Redis/Postgres and enforce soft alerts (80%) + hard caps (100%)."
    ],
    deepDive: `Always distinguish **input tokens** vs **output tokens** (output tokens typically cost 3–5× more!).`,
    codeExample: { language: "python", title: "Tenant Budget Guard", code: `if tenant.monthly_spend_usd >= tenant.budget_usd:
    raise HTTPException(402, "Monthly AI token budget exceeded")` },
    tradeoffs: {
      pros: ["Predictable gross margins and protection against runaway loops."],
      cons: ["Hard cutoffs can interrupt mid-task unless soft warnings are sent early."],
      pitfalls: ["Tracking only request counts instead of weighted input+output token costs."]
    },
    interviewQA: [
      { q: "Why must token budgets weight output tokens separately from input tokens?", a: "Output tokens typically cost 3–5× more per token than input tokens (and cached input tokens cost up to 90% less), so raw total-token counts distort true spend." }
    ]
  },

  // === p5-t6: Inference engines and serving ===
  "vllm": {
    title: "vLLM",
    tagline: "High-throughput open-source LLM serving engine powered by PagedAttention, continuous batching, and OpenAI-compatible APIs.",
    diagramType: "kv-cache",
    intuition: "If you self-host open-weights LLMs (Llama, Qwen, Mistral), vLLM is the industry standard—turning raw PyTorch weights into a fast, batched, OpenAI-compatible server.",
    howItWorks: [
      "Manages KV cache in virtual pages (`PagedAttention`) + continuous batching.",
      "Supports FP8/AWQ/GPTQ quantization, LoRA adapter hot-swapping, guided JSON decoding, and Prefix Caching (`--enable-prefix-caching`).",
      "Exposes `/v1/chat/completions` and `/metrics` (Prometheus)."
    ],
    deepDive: `Key flags to know: \`--enable-prefix-caching\`, \`--enable-chunked-prefill\`, \`--max-model-len\`, \`--tensor-parallel-size\`, and \`--gpu-memory-utilization\`.`,
    codeExample: { language: "bash", title: "Production vLLM Launch", code: `vllm serve Qwen/Qwen2.5-32B-Instruct \\
  --tensor-parallel-size 2 --enable-prefix-caching --enable-chunked-prefill` },
    tradeoffs: {
      pros: ["Massive throughput, rich quantization/LoRA/guided-decoding support, OpenAI API drop-in."],
      cons: ["High GPU VRAM requirements; startup takes 30–120s."],
      pitfalls: ["Leaving `--max-model-len` at 128k when your app only uses 16k, wasting KV cache."]
    },
    interviewQA: [
      { q: "What three innovations make vLLM vastly faster than naive HuggingFace `model.generate()`?", a: "PagedAttention (eliminating KV-cache fragmentation), Continuous Batching (iteration-level scheduling), and optimized CUDA kernels + Prefix Caching." }
    ]
  },

  "hugging face transformers": {
    title: "Hugging Face Transformers",
    tagline: "The universal Python library for loading, fine-tuning, and prototyping open-weights models—not meant for high-concurrency prod serving.",
    diagramType: "default",
    intuition: "`transformers` is the Swiss Army knife for training, fine-tuning, and quick experiments—but for serving 50 concurrent users, wrap the weights in vLLM/TGI/SGLang!",
    howItWorks: [
      "Provides `AutoModelForCausalLM`, `AutoTokenizer`, `Trainer`, and `pipeline()`.",
      "Great for batch offline jobs, fine-tuning (LoRA/QLoRA), and custom embedding/reranker prototyping."
    ],
    deepDive: `Knowing when to use \`transformers\` (training, fine-tuning, custom architectures) vs \`vLLM\`/\`SGLang\` (production LLM serving) is a key LLMOps distinction.`,
    codeExample: { language: "python", title: "Loading Tokenizer & Model in Transformers", code: `from transformers import AutoTokenizer, AutoModelForCausalLM
tok = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-7B-Instruct")` },
    tradeoffs: {
      pros: ["Broadest model support, essential for fine-tuning and research."],
      cons: ["Naive `generate()` lacks continuous batching and PagedAttention."],
      pitfalls: ["Deploying a raw FastAPI + `transformers.generate()` loop to production for concurrent chat."]
    },
    interviewQA: [
      { q: "Why shouldn't you serve production LLM traffic using FastAPI + Hugging Face `model.generate()`?", a: "It lacks continuous batching and PagedAttention, leading to severe GPU underutilization and tail-latency spikes under concurrency." }
    ]
  },

  "tgi/triton concepts": {
    title: "TGI / NVIDIA Triton Concepts",
    tagline: "Enterprise inference servers: Hugging Face TGI for LLMs and NVIDIA Triton for multi-model/multi-framework (TensorRT-LLM, ONNX) serving.",
    diagramType: "default",
    intuition: "While vLLM specializes in LLMs, NVIDIA Triton can host PyTorch, TensorRT-LLM, ONNX embeddings, and Whisper audio models side-by-side on one server with dynamic batching.",
    howItWorks: [
      "TGI (Text Generation Inference): Rust/Python LLM server with continuous batching, quantization, and Prometheus metrics.",
      "Triton Inference Server: Multi-backend (TensorRT-LLM, ONNX Runtime, Python) with dynamic batching, model ensembles, and gRPC/HTTP."
    ],
    deepDive: `Triton + TensorRT-LLM squeezes maximum raw performance out of NVIDIA GPUs when you need custom multi-model pipelines (e.g., OCR + Embedding + Reranker + LLM).`,
    codeExample: { language: "text", title: "Serving Engine Choice", code: `Pure LLM Serving       -> vLLM / SGLang / TGI
Multi-Modal / ONNX/TRT -> NVIDIA Triton Inference Server` },
    tradeoffs: {
      pros: ["Triton supports non-LLM models (vision, audio, embeddings) + TensorRT-LLM peak speed."],
      cons: ["TensorRT-LLM requires hardware-specific engine compilation."],
      pitfalls: ["Using heavy TensorRT compilation before validating your model actually needs that last 15% speedup."]
    },
    interviewQA: [
      { q: "When would you choose NVIDIA Triton over standalone vLLM?", a: "When serving heterogeneous models (e.g., ONNX embeddings, cross-encoder rerankers, vision/audio models alongside LLMs) or needing TensorRT-LLM ensembles over gRPC." }
    ]
  },

  "openai-compatible endpoints": {
    title: "OpenAI-Compatible Endpoints",
    tagline: "Standardizing internal and external LLM APIs around `/v1/chat/completions` and `/v1/embeddings` for zero-lock-in portability.",
    diagramType: "default",
    intuition: "Using the OpenAI request/response schema as a universal adapter means switching from GPT-4o to self-hosted vLLM or Gemini/LiteLLM is a 1-line base_url & model change.",
    howItWorks: [
      "Point `openai.AsyncOpenAI(base_url='http://vllm:8000/v1', api_key=...)` at your Model Gateway or vLLM.",
      "Keep provider-specific quirks isolated inside the Model Gateway."
    ],
    deepDive: `Standardization lets you run identical evals, tracing, and fallback logic across hosted and self-hosted models seamlessly.`,
    codeExample: { language: "python", title: "Pointing OpenAI SDK at Self-Hosted vLLM", code: `client = AsyncOpenAI(base_url="http://vllm-svc:8000/v1", api_key="internal")` },
    tradeoffs: {
      pros: ["Instant portability between cloud APIs and self-hosted vLLM/SGLang."],
      cons: ["Lowest-common-denominator interface can hide provider-specific features (e.g., custom thinking/caching controls)."],
      pitfalls: ["Coupling app business logic tightly to one vendor's proprietary SDK response object."]
    },
    interviewQA: [
      { q: "How do OpenAI-compatible endpoints help with cost optimization and vendor lock-in?", a: "Applications call one standard interface via a Model Gateway, allowing seamless A/B tests, fallbacks, or migration to self-hosted vLLM without rewriting app code." }
    ]
  },

  "model registry": {
    title: "Model Registry",
    tagline: "Central catalog versioning model weights, quantization configs, LoRA adapters, prompt pairings, and promotion stages.",
    diagramType: "default",
    intuition: "Like Docker Hub for AI artifacts: records *which* exact model weights, fine-tune dataset, and eval scores are currently `staging` vs `production`.",
    howItWorks: [
      "Store immutable model artifacts (`s3://models/llama3-fin-v4@sha256`), metadata, and benchmark scores.",
      "Track stage aliases (`@champion`, `@challenger`) rather than overwriting files."
    ],
    deepDive: `Version **model + prompt + tokenizer** together—changing any one alters behavior!`,
    codeExample: { language: "json", title: "Model Registry Entry", code: `{"name": "triage-lora", "version": 4, "base_model": "qwen2.5-7b-fp8", "eval_f1": 0.94, "stage": "production"}` },
    tradeoffs: {
      pros: ["Reproducibility, lineage tracking, instant rollback to prior champion."],
      cons: ["Requires discipline to register every fine-tune and benchmark."],
      pitfalls: ["Overwriting `model_final.safetensors` in S3 in-place."]
    },
    interviewQA: [
      { q: "What metadata should a Model Registry entry always capture?", a: "Artifact URI/SHA, base model + tokenizer version, training dataset version, quantization format, evaluation benchmark scores, and promotion stage." }
    ]
  },

  "model versioning": {
    title: "Model Versioning",
    tagline: "Pinning exact model snapshots (`gpt-4o-2024-08-06`, immutable SHA) so silent upstream updates never break production.",
    diagramType: "default",
    intuition: "Calling an unpinned alias like `model-latest` means the vendor can swap weights underneath you on a Tuesday and silently break your JSON extraction!",
    howItWorks: [
      "Pin exact dated model IDs or immutable weight digests in config.",
      "Run full regression evals before bumping any model version."
    ],
    deepDive: `For self-hosted models, pin both the HuggingFace commit SHA and the vLLM container image tag.`,
    codeExample: { language: "python", title: "Pinned Model Snapshot", code: `MODEL_ID = "claude-3-7-sonnet-20250219"  # Never use floating '-latest' in prod` },
    tradeoffs: {
      pros: ["Prevents surprise behavior shifts and formatting regressions."],
      cons: ["Pinned snapshots eventually deprecate—track vendor sunset dates."],
      pitfalls: ["Using floating `-latest` aliases in production pipelines."]
    },
    interviewQA: [
      { q: "Why is using a floating `-latest` model alias dangerous in production?", a: "Silent upstream weight updates can alter tone, refusal rates, or structured-output compliance overnight without any code deployment on your side." }
    ]
  },

  "canary releases and rollback": {
    title: "Canary Releases & Rollback",
    tagline: "Routing a small % of live traffic to a new model/prompt version, comparing quality/latency, and rolling back in seconds.",
    diagramType: "default",
    intuition: "Before switching 100% of users to a newly quantized model or prompt, test it on 5% of traffic (or shadow-mirror it) and watch error rates and user feedback.",
    howItWorks: [
      "Shadow mode (optional): Mirror prod requests asynchronously to the challenger model (zero user impact) to compare outputs/latency.",
      "Canary: Shift 5% → 25% → 100% via Model Gateway / Argo Rollouts.",
      "Rollback: Flip gateway weight back to 0% in <5 seconds on regression."
    ],
    deepDive: `Shadow traffic is golden for validating a cheaper/quantized self-hosted model against a frontier API before letting users see it.`,
    codeExample: { language: "yaml", title: "Model Gateway Canary Split", code: `routes:
  - model: vllm-qwen-fp8-v2
    weight: 10
  - model: vllm-qwen-fp8-v1
    weight: 90` },
    tradeoffs: {
      pros: ["Catches real-world latency/quality regressions with minimal user impact."],
      cons: ["Shadow mode doubles inference compute briefly during validation."],
      pitfalls: ["No automated rollback criteria—canary sits at 10% broken for hours."]
    },
    interviewQA: [
      { q: "When is Shadow Deployment better than a live 5% Canary?", a: "When testing a risky new model/quantization where you want to compare outputs and latency against production traffic with zero risk of users seeing bad answers." }
    ]
  },

  // === p5-t7: LLMOps lifecycle ===
  "prompt/version management": {
    title: "Prompt & Config Version Management",
    tagline: "Treating prompts as versioned, peer-reviewed code artifacts with rollback, A/B testing, and trace attribution.",
    diagramType: "default",
    intuition: "Prompts *are* code. Editing a prompt in a web UI without Git history or evals is like editing prod Python in nano!",
    howItWorks: [
      "Store prompts in Git (or a versioned prompt registry like Langfuse) with semantic versions (`triage_v14`).",
      "Log `prompt_version` on every trace so you can correlate quality drops to exact prompt edits.",
      "Run CI evals on every prompt PR."
    ],
    deepDive: `Tagging every production trace with \`(prompt_name, prompt_version, model_version)\` makes regression debugging instantaneous.`,
    codeExample: { language: "yaml", title: "Versioned Prompt Artifact", code: `id: rag_grounding
version: 12
model: gpt-4o-mini-2024-07-18
temperature: 0.1
template: |
  Answer strictly from <context>...</context>. Cite [id].` },
    tradeoffs: {
      pros: ["Full auditability, instant rollback, clear trace attribution."],
      cons: ["Prompt registries decoupled from Git can drift unless synced via CI."],
      pitfalls: ["Editing prompts live in production dashboards without running regression evals."]
    },
    interviewQA: [
      { q: "Why should every LLM trace record both `prompt_version` and `model_version`?", a: "So you can slice production quality/thumbs-down metrics by exact prompt+model combination and immediately pinpoint which change caused a regression." }
    ]
  },

  "model evaluation gates": {
    title: "Model Evaluation Gates",
    tagline: "Automated quality, safety, latency, and cost thresholds in CI/CD that block bad prompts or models from shipping.",
    diagramType: "default",
    intuition: "Just like unit tests block a broken PR from merging, an Eval Gate blocks a prompt/model change if Faithfulness drops from 94% to 87%.",
    howItWorks: [
      "Define minimum thresholds: `faithfulness >= 0.92`, `schema_valid == 1.0`, `p95_ttft <= 800ms`, `injection_pass >= 0.98`.",
      "Run automatically on prompt/model/retrieval PRs and fail CI if any gate regresses."
    ],
    deepDive: `Always include a **safety/adversarial gate** alongside accuracy so an accuracy tweak doesn't accidentally weaken prompt-injection defenses.`,
    codeExample: { language: "python", title: "CI Eval Gate Assertion", code: `assert report.faithfulness >= 0.92, "Faithfulness regressed!"
assert report.json_valid_rate == 1.0` },
    tradeoffs: {
      pros: ["Prevents silent quality and safety regressions before users see them."],
      cons: ["LLM-judge gates have slight variance—use deterministic judges or statistical margins."],
      pitfalls: ["Having an eval script that prints a score but never fails the build."]
    },
    interviewQA: [
      { q: "How do you handle slight LLM-judge variance in CI evaluation gates?", a: "Pin judge temperature=0, use deterministic checks where possible, run larger/stratified golden sets, and gate on statistically meaningful drops (or multi-run averages)." }
    ]
  },

  "dataset versioning": {
    title: "Dataset Versioning",
    tagline: "Snapshotting training, fine-tuning, and golden evaluation datasets with immutable hashes for reproducibility.",
    diagramType: "default",
    intuition: "If your eval score jumped from 82% to 90%, was your model better—or did someone quietly delete the 20 hardest questions from the eval CSV?",
    howItWorks: [
      "Version datasets in DVC, LakeFS, HuggingFace Datasets, or immutable S3 prefixes (`s3://evals/golden/v3/`).",
      "Record dataset hash in every experiment and CI run."
    ],
    deepDive: `Never edit a golden dataset version in-place—create \`v4\` and keep \`v3\` frozen so historical trendlines stay valid.`,
    codeExample: { language: "text", title: "Immutable Dataset Naming", code: `s3://ai-datasets/rag-golden/v2026-11-30/eval.jsonl (sha256: 9f8a...)` },
    tradeoffs: {
      pros: ["100% reproducible experiments and honest historical comparisons."],
      cons: ["Storage duplication if full copies are saved without content-addressed deduplication."],
      pitfalls: ["Mutating `eval_set.jsonl` in-place and comparing old vs new scores."]
    },
    interviewQA: [
      { q: "Why is dataset versioning critical for both fine-tuning and evaluation?", a: "Without immutable dataset versions, you cannot reproduce a model checkpoint, audit training data lineage (e.g., PII removal), or fairly compare eval scores over time." }
    ]
  },

  "experiment tracking": {
    title: "Experiment Tracking",
    tagline: "Logging hyperparameters, prompts, datasets, metrics, latency, and cost for every run (MLflow / W&B / Langfuse).",
    diagramType: "default",
    intuition: "Don't track 30 RAG chunking experiments in a messy `notes.txt`! Experiment tracking records every config and score side-by-side.",
    howItWorks: [
      "Log parameters (`chunk_size`, `top_k`, `reranker`, `lora_r`, `lr`).",
      "Log metrics (`recall@10`, `faithfulness`, `p95_ms`, `cost_per_1k`).",
      "Compare runs in a table to pick the Pareto-optimal winner."
    ],
    deepDive: `Track **cost and latency** alongside accuracy in every experiment—a 1% accuracy gain that triples cost is rarely the right winner.`,
    codeExample: { language: "python", title: "Logging a RAG Experiment Run", code: `tracker.log_params({"chunk_tokens": 384, "hybrid_k": 60, "rerank": "bge-v2"})
tracker.log_metrics({"recall@10": 0.91, "faithfulness": 0.94, "p95_ms": 620})` },
    tradeoffs: {
      pros: ["Prevents repeating failed experiments and documents why choices were made."],
      cons: ["Slight logging boilerplate."],
      pitfalls: ["Logging only accuracy metrics and forgetting latency/cost."]
    },
    interviewQA: [
      { q: "What three dimensions should every RAG/LLM experiment log?", a: "Quality metrics (recall, faithfulness, task success), Latency (TTFT, p95), and Unit Cost ($/query)." }
    ]
  },

  "deployment approvals": {
    title: "Deployment Approvals",
    tagline: "Human sign-off and automated compliance checks before promoting models or high-risk agents to production.",
    diagramType: "security-guardrails",
    intuition: "Staging deploys can be fully automated; production promotion of a new model or agent capability checks eval gates + human/lead sign-off.",
    howItWorks: [
      "Require passing Eval Gate + Security Scan + Peer Review.",
      "Use GitHub Environments / ArgoCD manual sync gate for regulated prod promotions."
    ],
    deepDive: `Keep approvals lightweight (automated gates do 95% of the checking; humans review the summary card) so velocity stays high.`,
    codeExample: { language: "yaml", title: "GitHub Environment Protection", code: `deploy-prod:
  environment: production  # requires passing evals + 1 reviewer approval` },
    tradeoffs: {
      pros: ["Prevents unreviewed risky model swaps in regulated environments."],
      cons: ["Too many manual gates slow down hotfixes (have an emergency break-glass path)."],
      pitfalls: ["Rubber-stamping approvals without attaching the eval diff report."]
    },
    interviewQA: [
      { q: "How do you balance deployment safety with engineering velocity for AI releases?", a: "Automate all objective checks (tests, CVE scans, eval gates) in CI, auto-deploy to staging, and require only a quick 1-click prod sign-off (or auto-promote low-risk prompt tweaks with canary)." }
    ]
  },

  "monitoring": {
    title: "Model & Infrastructure Monitoring",
    tagline: "Continuous tracking of GPU health, token throughput, TTFT/TPOT, error rates, and online quality signals.",
    diagramType: "default",
    intuition: "Deployment isn't the finish line. Monitoring tells you immediately when GPU KV-cache saturates, TTFT doubles, or fallback rates spike.",
    howItWorks: [
      "Infra metrics (Prometheus/Grafana): GPU utilization, VRAM/KV-cache %, queue depth, TTFT, TPOT, 429/5xx rates.",
      "Quality metrics: Online faithfulness sample, abstention rate, thumbs-down rate, schema error rate."
    ],
    deepDive: `Alert on **user-impacting SLOs** (high TTFT, high error rate, high abstention spike) rather than noisy raw CPU spikes.`,
    codeExample: { language: "text", title: "Core LLMOps Dashboard Panels", code: `1. TTFT & TPOT (p50/p95/p99)     2. Tokens/sec & Cost/hr
3. GPU KV-Cache % & Queue Depth  4. Provider 429/Fallback Rate` },
    tradeoffs: {
      pros: ["Early detection of outages, cost spikes, and silent degradations."],
      cons: ["Alert fatigue if thresholds aren't tuned to SLOs."],
      pitfalls: ["Monitoring only HTTP 200 status—an LLM returning 'I'm sorry, I can't help' 100% of the time still returns HTTP 200!"]
    },
    interviewQA: [
      { q: "Why is monitoring HTTP 200 error rate insufficient for AI services?", a: "An LLM or RAG pipeline can return HTTP 200 with empty/hallucinated answers, constant abstentions, or degraded faithfulness—requiring semantic/quality telemetry." }
    ]
  },

  "drift and rollback": {
    title: "Drift Detection & Rollback",
    tagline: "Detecting input/embedding/quality drift over time and executing fast rollbacks to known-good versions.",
    diagramType: "distributed-resilience",
    intuition: "Everything degrades eventually: new product docs use new jargon, users ask different questions, or a fine-tune overfits. Detect drift early and roll back in seconds.",
    howItWorks: [
      "Track input length distributions, retrieval top-1 score distributions, abstention rates, and online judge scores.",
      "Maintain warm previous version / instant gateway weight revert for <1 min rollback."
    ],
    deepDive: `Always practice rollbacks! Ensure database/vector schemas remain N-1 compatible so rolling back app/model versions doesn't break.`,
    codeExample: { language: "text", title: "Fast Rollback Triggers", code: `Online Faithfulness < 0.88 OR p95 TTFT > 2s OR Fallback% > 5% -> Revert Model/Prompt` },
    tradeoffs: {
      pros: ["Minimizes user-facing impact when live traffic behaves differently from offline evals."],
      cons: ["Requires baseline telemetry to distinguish real drift from normal weekend traffic shifts."],
      pitfalls: ["No easy way to revert a prompt or model version without a 15-minute full CI rebuild."]
    },
    interviewQA: [
      { q: "What signals indicate retrieval or model drift in production?", a: "Declining top-1 reranker/similarity scores, rising abstention ('I don't know') rates, rising user thumbs-down or escalation rates, and dropping online judge faithfulness." }
    ]
  },

  // === p5-t8: GPU and capacity engineering ===
  "vram sizing": {
    title: "GPU VRAM Sizing",
    tagline: "Calculating total GPU memory needed for weights + KV cache + activations + overhead before provisioning hardware.",
    diagramType: "kv-cache",
    intuition: "Picking an A10G (24GB) vs L40S (48GB) vs H100 (80GB) starts with simple VRAM math: Weights + Peak Concurrent KV Cache + 15% buffer.",
    howItWorks: [
      "Weights GB ≈ `Params_B × (bits / 8)`.",
      "KV Cache GB = `concurrency × avg_seq_len × kv_bytes_per_token`.",
      "Add ~3–5 GB for PyTorch/CUDA context and activations."
    ],
    deepDive: `Always check **HBM memory bandwidth** (GB/s) too! An H100 SXM (3,350 GB/s) decodes tokens ~3.5× faster than an L40S (864 GB/s) even when the model fits on both.`,
    codeExample: { language: "text", title: "VRAM Sizing Example (32B FP8)", code: `Weights (32B @ 8-bit): 32 GB | Overhead: 4 GB | KV Cache: 44 GB (on 80GB H100)
Fits comfortably on 1× H100 80GB with high concurrency!` },
    tradeoffs: {
      pros: ["Avoids overpaying for multi-GPU nodes or hitting OOMs under load."],
      cons: ["Long-context outliers (e.g. 64k tokens) can spike KV-cache demand unexpectedly."],
      pitfalls: ["Forgetting to budget VRAM for KV cache and CUDA graph capture."]
    },
    interviewQA: [
      { q: "Why does an H100 (3.35 TB/s) vastly outperform an L40S (864 GB/s) for LLM decoding even on a small 8B model?", a: "Because autoregressive decoding is memory-bandwidth bound—tokens/sec scales almost linearly with GPU HBM bandwidth." }
    ]
  },

  "utilization": {
    title: "GPU Utilization",
    tagline: "Measuring true GPU compute, HBM bandwidth, and KV-cache saturation rather than misleading `nvidia-smi` volatile%.",
    diagramType: "default",
    intuition: "Fun fact: `nvidia-smi` showing `100% GPU-Util` just means *some* kernel ran during the sample window—even a tiny batch=1 decode using 2% of Tensor Cores can read 100%! Measure tokens/sec and KV-cache% instead.",
    howItWorks: [
      "Track `DCGM_FI_DEV_GPU_UTIL`, Tensor Core active %, HBM bandwidth %, and vLLM `gpu_cache_usage_perc`.",
      "Use continuous batching + prefix caching to keep Tensor Cores busy."
    ],
    deepDive: `If Tensor Core utilization is low while HBM bandwidth is high, you are decode/memory-bound (add batch size or quantize).`,
    codeExample: { language: "text", title: "True GPU Efficiency Metrics", code: `Measure: Output Tokens/sec/GPU + KV-Cache % + Prefill/Decode MFU (not just nvidia-smi %)` },
    tradeoffs: {
      pros: ["Exposes hidden idle GPU capacity so you don't buy extra GPUs unnecessarily."],
      cons: ["Requires NVIDIA DCGM exporter + vLLM Prometheus metrics."],
      pitfalls: ["Scaling up GPUs because `nvidia-smi` said 99% when batch size was 2!"]
    },
    interviewQA: [
      { q: "Why is `nvidia-smi` GPU-Util% misleading for LLM serving capacity?", a: "It only measures the percentage of time *any* GPU kernel was active, not how much of the Tensor Cores or HBM bandwidth was actually saturated—a batch=1 request can show 95% util while wasting 90% of compute capacity." }
    ]
  },

  "gpu scheduling": {
    title: "GPU Scheduling (MIG / Time-Slicing / Gang)",
    tagline: "Assigning whole GPUs, MIG hardware slices, or multi-GPU nodes cleanly in Kubernetes.",
    diagramType: "default",
    intuition: "A small embedding model only needs 4 GB VRAM—giving it an entire 80 GB H100 wastes 95% of an expensive GPU. MIG slices 1 H100 into isolated hardware partitions!",
    howItWorks: [
      "Whole GPU (`nvidia.com/gpu: 1`): Standard for LLMs.",
      "MIG (Multi-Instance GPU): Hardware-isolates 1 A100/H100 into e.g. 7× 10GB slices with isolated fault/memory domains.",
      "Time-slicing: Shares 1 GPU across dev/low-QPS pods without memory isolation."
    ],
    deepDive: `Use **MIG** in production for small models (embeddings, rerankers, guardrails); never use plain time-slicing for latency-sensitive prod SLAs because one pod can OOM another!`,
    codeExample: { language: "yaml", title: "Requesting a MIG Slice in K8s", code: `resources:
  limits:
    nvidia.com/mig-1g.10gb: 1` },
    tradeoffs: {
      pros: ["MIG gives true hardware isolation and high GPU packing for small models."],
      cons: ["MIG profiles require node reboot/drain to reconfigure."],
      pitfalls: ["Using GPU time-slicing for production services that have strict memory/latency SLOs."]
    },
    interviewQA: [
      { q: "What is the difference between NVIDIA MIG and GPU Time-Slicing?", a: "MIG partitions GPU compute and memory at the hardware level with strict isolation; Time-Slicing shares the whole GPU sequentially with no memory isolation (one pod can OOM another)." }
    ]
  },

  "node pools": {
    title: "Kubernetes Node Pools (Taints & Tolerations)",
    tagline: "Separating CPU, GPU, and spot/on-demand worker groups with taints/tolerations so CPU pods never land on expensive GPUs.",
    diagramType: "default",
    intuition: "Imagine a tiny Redis or Prometheus pod accidentally scheduling onto a \$30/hr 8×H100 node! Taints keep CPU pods off GPU nodes, and tolerations let only GPU workloads in.",
    howItWorks: [
      "Taint GPU nodes: `nvidia.com/gpu=present:NoSchedule`.",
      "Add matching `tolerations` + `nodeSelector` only on GPU inference/training Pods.",
      "Separate On-Demand (interactive prod) from Spot/Preemptible (offline batch/evals)."
    ],
    deepDive: `Using Spot/Preemptible GPU nodes for offline batch embedding, synthetic data generation, and fine-tuning (with checkpointing!) cuts GPU bills by 60–70%.`,
    codeExample: { language: "yaml", title: "GPU Pod Toleration & NodeSelector", code: `tolerations:
  - key: "nvidia.com/gpu"
    operator: "Exists"
    effect: "NoSchedule"
nodeSelector:
  workload-type: gpu-inference` },
    tradeoffs: {
      pros: ["Prevents expensive GPU waste and isolates spot-preemption risk from live traffic."],
      cons: ["More node groups to manage (Karpenter automates this dynamically)."],
      pitfalls: ["Forgetting GPU node taints, allowing general DaemonSets/CPU pods to crowd GPU nodes."]
    },
    interviewQA: [
      { q: "Why should you taint GPU nodes in Kubernetes?", a: "To prevent non-GPU CPU workloads from scheduling onto expensive GPU VMs and blocking GPU capacity." }
    ]
  },

  "quota management": {
    title: "Quota Management",
    tagline: "Enforcing cloud GPU limits, Kubernetes ResourceQuotas, and per-tenant LLM TPM/cost caps.",
    diagramType: "default",
    intuition: "Cloud providers cap how many H100s you can launch per region—and inside your cluster, one team's runaway training job shouldn't starve production inference.",
    howItWorks: [
      "Request cloud GPU service quotas weeks before launch!",
      "Set Kubernetes `ResourceQuota` per team/namespace.",
      "Enforce per-tenant token/request quotas at the Model Gateway."
    ],
    deepDive: `Cloud GPU capacity isn't infinite—if you need 16×H100s for a launch, reserve capacity or verify regional quotas early.`,
    codeExample: { language: "yaml", title: "Namespace GPU ResourceQuota", code: `apiVersion: v1
kind: ResourceQuota
spec:
  hard:
    requests.nvidia.com/gpu: "4"` },
    tradeoffs: {
      pros: ["Prevents runaway spend and inter-team resource starvation."],
      cons: ["Rigid quotas can block legitimate bursts unless paired with priority classes."],
      pitfalls: ["Assuming AWS/GCP will instantly grant 32 H100s on launch day without prior quota approval."]
    },
    interviewQA: [
      { q: "How do you ensure production inference pods always win GPU resources over dev/eval jobs?", a: "Use separate Node Pools or Kubernetes `PriorityClass` (giving prod higher priority with preemption enabled for batch/dev pods)." }
    ]
  },

  "cold starts": {
    title: "GPU Cold Starts",
    tagline: "Minimizing the 1–5 minute delay to provision a GPU node, pull container images, and load multi-GB weights.",
    diagramType: "default",
    intuition: "A serverless CPU Lambda cold-starts in 200ms; a GPU pod pulling a 10GB container and 40GB weights can take 4 minutes! You must engineer around that.",
    howItWorks: [
      "Keep warm baseline replicas (`minReplicas >= 1` or `2`) for interactive prod.",
      "Cache container images & model weights on fast local NVMe or regional S3 Express.",
      "Scale out early (e.g., at 65% KV-cache utilization, not 95%!) and route overflow to serverless APIs during scale-up."
    ],
    deepDive: `Hybrid burst pattern: run steady baseline traffic on reserved self-hosted GPUs, and spill sudden 5× bursts to a cloud API fallback while new GPU nodes boot!`,
    codeExample: { language: "text", title: "Cold Start Breakdown (Target < 60s)", code: `VM Boot (30-60s) + Image Pull (15s) + Weight Stream (20s) + CUDA Init (10s)` },
    tradeoffs: {
      pros: ["Eliminates multi-minute 503s during traffic spikes."],
      cons: ["Warm standby GPUs cost money during low traffic."],
      pitfalls: ["Setting scale-to-zero on an interactive user-facing LLM endpoint."]
    },
    interviewQA: [
      { q: "How do you handle a sudden 5× traffic spike on a self-hosted GPU cluster that takes 2 minutes to scale out?", a: "Trigger scale-out early (at ~65% saturation) AND burst-route overflow requests to a hosted LLM API via the Model Gateway until the new GPU pods pass readiness." }
    ]
  },

  "cost per request and multi-tenant resource fairness": {
    title: "Cost per Request & Multi-Tenant Fairness",
    tagline: "Calculating unit GPU economics and preventing one heavy tenant from monopolizing shared inference queues.",
    diagramType: "default",
    intuition: "If Tenant A sends 100 concurrent 32k-token prompts, Tenant B's 200-token chat shouldn't stall for 20 seconds. Fair queuing + per-tenant cost tracking keeps economics and UX healthy.",
    howItWorks: [
      "Unit Cost: `(GPU_hourly_cost / 3600) / sustained_requests_per_sec` (or $/1M tokens).",
      "Fairness: Weighted Fair Queuing or per-tenant concurrency caps at the Model Gateway before hitting vLLM."
    ],
    deepDive: `Always measure cost per **successful business outcome** (e.g., cost per resolved support ticket), not just $/1M raw tokens.`,
    codeExample: { language: "text", title: "GPU Unit Cost Formula", code: `H100 @ $3.50/hr = $0.00097/sec. At 2,000 output tok/s -> ~$0.49 per 1M output tokens!` },
    tradeoffs: {
      pros: ["Clear unit economics and noisy-neighbor protection."],
      cons: ["Fair-share queuing at the gateway adds slight scheduling logic."],
      pitfalls: ["Sharing one FIFO queue across all tenants so one bulk batch script stalls everyone."]
    },
    interviewQA: [
      { q: "How do you prevent a single tenant running a bulk script from degrading TTFT for all other tenants on a shared vLLM cluster?", a: "Enforce per-tenant concurrency/TPM limits and fair-share queuing in the Model Gateway *before* requests enter vLLM's FIFO waiting queue." }
    ]
  }
};
