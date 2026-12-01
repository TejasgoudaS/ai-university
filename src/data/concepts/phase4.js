export const PHASE_4_CONCEPTS = {
  // === p4-t1: Distributed systems fundamentals ===
  "processes versus threads": {
    title: "Processes vs Threads",
    tagline: "OS isolation units: independent memory spaces (processes) vs shared-memory execution paths (threads).",
    diagramType: "default",
    intuition: "Processes are separate houses with locked doors (crash in one doesn't crash the other); threads are roommates sharing the same kitchen (fast communication, but one can mess up the other's ingredients).",
    howItWorks: [
      "Process: Independent virtual memory, file descriptors, and Python GIL; communicates via IPC/pipes/sockets.",
      "Thread: Shares process heap memory; lightweight context switch, but requires locks/mutexes for shared writes."
    ],
    deepDive: `In Python web servers (Uvicorn/Gunicorn), we run multiple **processes** (workers) to use all CPU cores and isolate crashes, and **async/threads** inside each process for high-concurrency I/O.`,
    codeExample: { language: "bash", title: "Multi-Process Uvicorn Workers", code: `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4` },
    tradeoffs: {
      pros: ["Processes give crash isolation & bypass GIL; threads/coroutines give cheap shared-memory concurrency."],
      cons: ["Processes duplicate base RAM; threads risk race conditions."],
      pitfalls: ["Forking a process after initializing GPU/CUDA or DB connection pools."]
    },
    interviewQA: [
      { q: "Why do Python AI APIs scale using multiple worker processes instead of multiple threads?", a: "Each process gets its own GIL and memory space, utilizing multiple CPU cores while isolating memory leaks or segfaults in C extensions." }
    ]
  },

  "network partitions": {
    title: "Network Partitions",
    tagline: "Splits in network connectivity where nodes are alive but cannot reach each other.",
    diagramType: "distributed-resilience",
    intuition: "In a distributed system, you can't tell the difference between 'Node B crashed' and 'the network cable between A and B is cut'. Both look like silence.",
    howItWorks: [
      "Packets drop or delay indefinitely between two subsets of nodes.",
      "Nodes on both sides may still receive client traffic, risking split-brain writes unless consensus/quorum is enforced."
    ],
    deepDive: `Partitions are inevitable in cloud networks (AZ blips, BGP flaps, GC pauses). Every distributed system must decide ahead of time: during a partition, reject writes (CP) or accept divergent writes and reconcile later (AP).`,
    codeExample: { language: "text", title: "Split-Brain Risk", code: `Client 1 -> [Node A]  |X PARTITION X|  [Node B] <- Client 2
If both accept writes without quorum, data diverges!` },
    tradeoffs: {
      pros: ["Designing for partitions prevents silent data corruption."],
      cons: ["Requires consensus (Raft/Paxos) or conflict resolution (CRDTs/LWW)."],
      pitfalls: ["Assuming 'we're on AWS in one region so partitions never happen'."]
    },
    interviewQA: [
      { q: "Why can't a distributed node distinguish a crashed peer from a network partition?", a: "In an asynchronous network, both manifest identically as no response within the timeout—known as the impossibility of perfect failure detection." }
    ]
  },

  "partial failure": {
    title: "Partial Failure",
    tagline: "When some components of a request succeed while others fail, hang, or return stale data.",
    diagramType: "distributed-resilience",
    intuition: "On a single laptop, either the whole program crashes or it works. Across 10 microservices, Postgres might commit while Kafka times out—leaving you half-done.",
    howItWorks: [
      "Assume any remote call can fail, time out, or succeed *after* your timeout fired.",
      "Use Outbox pattern, idempotency keys, sagas, and bounded retries to recover cleanly."
    ],
    deepDive: `An operation that timed out on the client may STILL have succeeded on the server! Always design downstream handlers to be idempotent.`,
    codeExample: { language: "text", title: "Ambiguous Timeout State", code: `Client sends POST -> Server executes -> Response lost!
Client sees Timeout: did it happen or not? -> Retry with Idempotency-Key!` },
    tradeoffs: {
      pros: ["Eliminates silent inconsistency and duplicate side effects."],
      cons: ["Requires idempotency and async reconciliation."],
      pitfalls: ["Assuming a client-side `TimeoutError` means the server did NOT execute the request."]
    },
    interviewQA: [
      { q: "If an HTTP POST times out on the client, did the server execute it?", a: "Unknown—it could have failed before reaching the server, failed mid-flight, or succeeded right before the response dropped. Only idempotency keys make retrying safe." }
    ]
  },

  "clocks": {
    title: "Clocks & Time Ordering",
    tagline: "Why wall-clock timestamps (`time.time()`) cannot be trusted across machines—and how monotonic/logical clocks work.",
    diagramType: "default",
    intuition: "Server A's clock says `12:00:00.100` and Server B's says `12:00:00.050` due to NTP drift or leap seconds. Never use wall clocks to measure durations or order distributed events!",
    howItWorks: [
      "Monotonic clock (`time.monotonic()` / `perf_counter()`): Never jumps backward; always use for timeouts and latency.",
      "Wall clock (`time.time()`): Can jump backward on NTP sync; use only for human display.",
      "Logical clocks (Lamport timestamps / Vector clocks) or DB sequences order causal events without synchronized physical clocks."
    ],
    deepDive: `Google Spanner uses GPS + atomic clocks (TrueTime) to bound clock uncertainty; most systems use monotonic clocks for leases/timeouts and DB/Raft log indices for ordering.`,
    codeExample: { language: "python", title: "Always Use Monotonic Clock for Latency/Timeouts", code: `start = time.perf_counter()
# ... do work ...
elapsed_ms = (time.perf_counter() - start) * 1000` },
    tradeoffs: {
      pros: ["Prevents negative durations and broken lease expirations during NTP jumps."],
      cons: ["Monotonic clocks are local to one machine and cannot be compared across hosts."],
      pitfalls: ["Using `datetime.utcnow()` for distributed Last-Write-Wins conflict resolution under heavy concurrency."]
    },
    interviewQA: [
      { q: "Why should you use `time.monotonic()` instead of `time.time()` for measuring elapsed time or timeouts?", a: "`time.time()` is wall-clock time and can jump forward or backward due to NTP adjustments, whereas `time.monotonic()` is guaranteed to move forward steadily." }
    ]
  },

  "cap theorem": {
    title: "CAP Theorem",
    tagline: "During a network partition (P), a distributed data store must choose between Consistency (C) or Availability (A).",
    diagramType: "default",
    intuition: "When two database replicas can't talk to each other, you either freeze writes so nobody sees stale data (CP) or keep accepting writes on both sides and merge later (AP).",
    howItWorks: [
      "C (Linearizability): Every read sees the most recent write or an error.",
      "A (Availability): Every non-failing node returns a non-error response (not guaranteed latest).",
      "P (Partition Tolerance): Mandatory in any networked system—so the real choice during a partition is CP vs AP."
    ],
    deepDive: `PACELC extends CAP: even when there is NO partition (E), you still trade off Latency (L) vs Consistency (C) (e.g., sync replication = higher latency, stronger consistency).`,
    codeExample: { language: "text", title: "CP vs AP Examples", code: `CP (Consistency over Availability): Postgres + Raft/Patroni, etcd, ZooKeeper
AP (Availability over Consistency): Cassandra, DynamoDB (eventual mode)` },
    tradeoffs: {
      pros: ["Clarifies architectural trade-offs for billing/locks (CP) vs feeds/analytics (AP)."],
      cons: ["Often oversimplified—many systems allow per-query tunable consistency."],
      pitfalls: ["Saying 'we chose CA' in a distributed cloud system (partitions are not optional!)."]
    },
    interviewQA: [
      { q: "Why is 'CA' not a realistic choice for a distributed cloud database?", a: "Network partitions (P) are unavoidable in real networks, so when a partition occurs you must choose between Consistency (CP) and Availability (AP)." }
    ]
  },

  "consistency models": {
    title: "Consistency Models",
    tagline: "Spectrum of guarantees from Strict Linearizability and Sequential Consistency down to Eventual Consistency.",
    diagramType: "default",
    intuition: "If you update your password and immediately refresh, you expect to log in with the new password (Read-Your-Own-Writes), even if a friend in Tokyo sees the update 200ms later (Eventual).",
    howItWorks: [
      "Linearizability: Single global real-time order of operations.",
      "Causal / Read-Your-Writes: Users always see their own writes immediately (e.g., route user's reads to primary briefly after a write).",
      "Eventual Consistency: Replicas converge if writes stop, with temporary stale reads."
    ],
    deepDive: `In RAG systems, eventual consistency between Postgres and a vector DB is usually fine (seconds of lag)—except for **permissions/ACL revocations**, which must be strongly consistent!`,
    codeExample: { language: "text", title: "Consistency Hierarchy", code: `Linearizable (Strongest) > Sequential > Causal / Read-Your-Writes > Eventual (Weakest)` },
    tradeoffs: {
      pros: ["Weaker consistency enables lower read latency and higher availability via local replicas."],
      cons: ["Stale reads can confuse users (e.g., seeing a just-deleted item reappear)."],
      pitfalls: ["Routing a user's immediate `GET` after `POST` to an async read replica with replication lag."]
    },
    interviewQA: [
      { q: "How do you prevent a user from not seeing their own newly created record when using Postgres read replicas?", a: "Implement Read-Your-Own-Writes: route reads for that user/session to the primary DB for a short window (e.g., 5s) after a write, or check replica LSN." }
    ]
  },

  "replication": {
    title: "Replication (Sync vs Async)",
    tagline: "Copying data across multiple nodes/AZs for fault tolerance and read scaling.",
    diagramType: "default",
    intuition: "Keeping 1 copy of your database means a single disk failure wipes you out. Replication keeps copies on standby nodes—synchronously (zero data loss, slower writes) or asynchronously (fast writes, tiny lag).",
    howItWorks: [
      "Single-Leader (Postgres): All writes go to Leader; followers stream WAL asynchronously (read scaling) or synchronously (zero RPO failover).",
      "Multi-Leader / Leaderless (Dynamo): Writes accepted by multiple nodes; requires conflict resolution."
    ],
    deepDive: `Postgres synchronous replication to 1 standby in another AZ gives RPO=0 (zero data loss on primary crash) at the cost of ~1–2ms cross-AZ network RTT per commit.`,
    codeExample: { language: "text", title: "Sync vs Async Trade-off", code: `Sync Replication : RPO = 0 (no data loss), higher write latency
Async Replication: Fast writes, possible data loss of last few ms on crash` },
    tradeoffs: {
      pros: ["High availability, disaster recovery, and horizontal read scaling."],
      cons: ["Sync hurts write latency; async risks replication lag and stale reads."],
      pitfalls: ["Treating a read replica as a backup (if someone runs `DROP TABLE`, it replicates immediately!)."]
    },
    interviewQA: [
      { q: "Why is a database replica NOT a substitute for backups?", a: "Accidental deletes, bad migrations, or ransomware replicate to followers immediately; you still need point-in-time recovery (PITR) snapshots." }
    ]
  },

  "quorum concepts": {
    title: "Quorum Concepts (R + W > N)",
    tagline: "Requiring overlapping read and write node majorities so reads always intersect the latest write.",
    diagramType: "default",
    intuition: "With 3 replicas, if every write confirms on 2 nodes (W=2) and every read checks 2 nodes (R=2), at least 1 node in every read *must* have the latest write (2 + 2 > 3)!",
    howItWorks: [
      "Let N = total replicas, W = write quorum, R = read quorum.",
      "Strong overlap holds when `W + R > N` (commonly N=3, W=2, R=2).",
      "Tolerates up to `N - max(W, R)` node failures."
    ],
    deepDive: `Even with \`R + W > N\`, sloppy quorums or concurrent writes still need version numbers / timestamps / Raft log terms to know *which* of the R responses is newest.`,
    codeExample: { language: "text", title: "Standard 3-Node Quorum", code: `N = 3, W = 2, R = 2 -> W + R = 4 > 3 (Overlap guaranteed!)` },
    tradeoffs: {
      pros: ["Tolerates minority node failures while maintaining consistency."],
      cons: ["Higher write/read latency than R=1, W=1."],
      pitfalls: ["Using an even number of voting nodes (e.g., 2 or 4)—an even split 2 vs 2 cannot form a strict majority! Always use odd N (3, 5)."]
    },
    interviewQA: [
      { q: "Why do consensus clusters (Raft, etcd, ZooKeeper) use 3 or 5 nodes instead of 2 or 4?", a: "A strict majority quorum requires `floor(N/2) + 1`. With 4 nodes, majority is 3 (tolerates only 1 failure, same as 3 nodes!), while 2 nodes has majority 2 (tolerates 0 failures)." }
    ]
  },

  "leader election and failure detectors": {
    title: "Leader Election & Failure Detectors",
    tagline: "Consensus protocols (Raft) and heartbeat/lease mechanisms that elect a single authoritative leader cleanly.",
    diagramType: "default",
    intuition: "If the leader crashes, the remaining nodes vote using monotonic term numbers so only ONE new leader is elected—never two leaders at once.",
    howItWorks: [
      "Leader sends periodic heartbeats to followers.",
      "If a follower's randomized election timeout expires, it increments `term` and requests votes.",
      "Candidate winning a strict majority (`N/2 + 1`) becomes Leader; stale leaders step down on seeing a higher term."
    ],
    deepDive: `Phi Accrual Failure Detectors (used in Akka/Cassandra) output a continuous suspicion level instead of a brittle binary timeout, adapting to network jitter.`,
    codeExample: { language: "text", title: "Raft Election Safety", code: `Randomized timeouts (150-300ms) prevent split votes.
At most 1 leader can win majority in any given term.` },
    tradeoffs: {
      pros: ["Prevents split-brain without manual operator intervention."],
      cons: ["Requires odd-numbered cluster and low-latency inter-node networking."],
      pitfalls: ["Setting heartbeat/election timeouts too tight, causing constant spurious re-elections during GC pauses."]
    },
    interviewQA: [
      { q: "How does Raft prevent two candidates from splitting votes forever?", a: "Each node chooses a randomized election timeout (e.g., 150–300ms) so one node usually starts an election first and secures a majority before others time out." }
    ]
  },

  // === p4-t2: Concurrency, locking and coordination ===
  "race conditions": {
    title: "Race Conditions",
    tagline: "Bugs where correctness depends on the unpredictable timing/interleaving of concurrent threads, tasks, or pods.",
    diagramType: "default",
    intuition: "Two workers read `balance = 100`, both subtract `30`, and both write `70`—losing \$30! That classic Read-Modify-Write race happens whenever check and update aren't atomic.",
    howItWorks: [
      "Identify shared mutable state accessed concurrently (DB rows, Redis keys, in-memory dicts).",
      "Eliminate races via atomic SQL updates, optimistic versioning, locks, or single-writer queues."
    ],
    deepDive: `Time-of-Check to Time-of-Use (TOCTOU) is the most common race in APIs: checking \`if quota > 0\` in Python and then calling the LLM before deducting.`,
    codeExample: { language: "sql", title: "Atomic Update Eliminating Read-Modify-Write Race", code: `UPDATE quotas SET used = used + $1
WHERE tenant_id = $2 AND used + $1 <= limit
RETURNING used;` },
    tradeoffs: {
      pros: ["Atomic DB operations fix races with zero external lock servers."],
      cons: ["Complex multi-resource invariants still require transactions or distributed locks."],
      pitfalls: ["Checking a condition in `SELECT` and updating in a separate `UPDATE` without locking."]
    },
    interviewQA: [
      { q: "What is a TOCTOU race condition and how do you fix it in SQL?", a: "Time-of-Check to Time-of-Use: checking a condition in one query/step and acting in another while another worker mutates it. Fix by combining check+mutate into one atomic `UPDATE ... WHERE` or `SELECT ... FOR UPDATE`." }
    ]
  },

  "locks": {
    title: "Locks (Mutexes & Read/Write Locks)",
    tagline: "Mutual exclusion primitives ensuring only one thread/coroutine enters a critical section at a time.",
    diagramType: "default",
    intuition: "A mutex is a single bathroom key: whoever holds it has exclusive access; everyone else waits until it's returned.",
    howItWorks: [
      "Use `asyncio.Lock` for coroutines on one event loop, `threading.Lock` for threads.",
      "Always acquire via `async with lock:` / `with lock:` so exceptions never leave it locked.",
      "Keep critical sections tiny—never hold a lock across slow network calls if avoidable."
    ],
    deepDive: `Read-Write locks allow multiple concurrent readers OR one exclusive writer, boosting throughput for read-heavy shared caches.`,
    codeExample: { language: "python", title: "Safe Async Mutex", code: `lock = asyncio.Lock()
async with lock:
    await update_shared_cache()` },
    tradeoffs: {
      pros: ["Simple, strong mutual exclusion within a single process."],
      cons: ["Serializes execution; only protects *one* process (useless across multiple K8s pods!)."],
      pitfalls: ["Using `threading.Lock` inside an `async def` coroutine—can deadlock the entire event loop!"]
    },
    interviewQA: [
      { q: "Why doesn't `asyncio.Lock` protect a shared resource in Kubernetes?", a: "`asyncio.Lock` only coordinates coroutines inside a single process; multiple pods/workers need a DB lock or distributed lock." }
    ]
  },

  "optimistic concurrency": {
    title: "Optimistic Concurrency Control (OCC)",
    tagline: "Assuming conflicts are rare: read a `version` number, then update only `WHERE version = old_version`.",
    diagramType: "default",
    intuition: "Instead of locking a row while a user edits a document for 5 minutes, let them edit freely and check at Save time: 'Did anyone else bump the version while I was editing?'",
    howItWorks: [
      "Add an integer `version` (or `etag`) column to the table.",
      "Read `row` with `version = 5`.",
      "Execute `UPDATE table SET data = $1, version = 6 WHERE id = $2 AND version = 5`.",
      "If `rowcount == 0`, someone else updated it—retry or return `409 Conflict`."
    ],
    deepDive: `OCC has zero lock-holding overhead during slow operations and is ideal for document editing, agent state updates, and low-contention counters.`,
    codeExample: { language: "sql", title: "Optimistic Version Check in SQL", code: `UPDATE workflows SET state = $1, version = version + 1
WHERE id = $2 AND version = $3;` },
    tradeoffs: {
      pros: ["No long-held locks, no deadlocks, scales great when conflicts are rare."],
      cons: ["High contention causes frequent retries/409s (use pessimistic locking when contention is high)."],
      pitfalls: ["Forgetting to check `rowcount == 1` after the conditional `UPDATE`!"]
    },
    interviewQA: [
      { q: "When should you choose Optimistic Concurrency over Pessimistic Locking?", a: "When conflicts are relatively rare or edits span user think-time/API calls; use pessimistic locking when contention on the same row is very high." }
    ]
  },

  "distributed locks": {
    title: "Distributed Locks",
    tagline: "Coordinating exclusive access across multiple servers/pods using Redis, etcd, or Postgres advisory locks.",
    diagramType: "default",
    intuition: "When 10 Kubernetes pods want to run a singleton cron job or re-index the same document, a distributed lock ensures only 1 pod wins.",
    howItWorks: [
      "Acquire lock atomically (`SET lock:doc_1 <random_token> NX PX 30000`).",
      "Release ONLY if the token still matches (via Lua script) so you never delete another worker's lock after expiry!",
      "Pair with **Fencing Tokens** for true correctness."
    ],
    deepDive: `Martin Kleppmann's famous warning: a Redis lock alone is NOT enough for strict correctness if a GC pause outlives the TTL—always pair locks with **fencing tokens** at the storage layer!`,
    codeExample: { language: "lua", title: "Safe Redis Lock Release (Compare-and-Delete Lua)", code: `if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else return 0 end` },
    tradeoffs: {
      pros: ["Prevents duplicate work across distributed pods."],
      cons: ["Adds coordination latency; TTL expiry during slow pauses can allow overlapping execution without fencing."],
      pitfalls: ["Calling plain `DEL lock_key` on release (can accidentally delete the *next* holder's lock!)."]
    },
    interviewQA: [
      { q: "Why must a Redis lock store a unique random owner token and release via a Lua script?", a: "If Worker A stalls past the lock TTL, Worker B acquires the lock; if A wakes up and calls plain `DEL`, it would delete B's active lock. Compare-and-delete prevents that." }
    ]
  },

  "leases": {
    title: "Leases",
    tagline: "Time-bounded locks that automatically expire if a worker crashes without releasing them.",
    diagramType: "default",
    intuition: "If Worker A grabs a permanent lock and then gets `kill -9`'d, the system is stuck forever. A lease says 'You own this for 30 seconds unless you renew your heartbeat.'",
    howItWorks: [
      "Grant ownership with an explicit TTL (e.g., 30s).",
      "Worker renews lease periodically while actively working.",
      "If worker dies, lease expires automatically so another worker can take over."
    ],
    deepDive: `Used everywhere: Kafka consumer group heartbeats, Kubernetes leader election (\`Lease\` objects), and S3/SQS visibility timeouts.`,
    codeExample: { language: "text", title: "Lease Lifecycle", code: `Acquire (TTL=30s) -> Heartbeat/Renew every 10s -> Crash? Auto-expires in <=30s` },
    tradeoffs: {
      pros: ["Self-healing recovery from crashed workers with zero manual intervention."],
      cons: ["Too-short leases expire during GC/network pauses; too-long leases delay failover."],
      pitfalls: ["Forgetting to renew the lease during a 2-minute LLM/ingestion job."]
    },
    interviewQA: [
      { q: "What happens if a job takes longer than its queue visibility timeout / lease?", a: "Another worker picks up the same job while the first is still running, causing duplicate execution unless the lease is renewed or work is idempotent." }
    ]
  },

  "fencing tokens": {
    title: "Fencing Tokens",
    tagline: "Monotonically increasing tokens issued with each lock/lease so storage rejects stale writes from paused workers.",
    diagramType: "default",
    intuition: "If Worker A got Lock #33, froze for 40s, and Worker B got Lock #34, when A wakes up and tries to write, the storage server sees `33 < 34` and rejects A's stale write!",
    howItWorks: [
      "Lock service (etcd/ZooKeeper/DB sequence) issues a strictly increasing `fencing_token` on each lock grant.",
      "Worker includes `fencing_token` in every write to the storage service.",
      "Storage rejects any write with `token < last_seen_token`."
    ],
    deepDive: `Fencing tokens close the famous GC-pause/clock-drift hole in TTL-based distributed locks.`,
    codeExample: { language: "sql", title: "Storage-Side Fencing Token Enforcement", code: `UPDATE docs SET content = $1, last_token = $2
WHERE id = $3 AND last_token < $2;` },
    tradeoffs: {
      pros: ["Mathematically prevents stale-leader/paused-worker corruption."],
      cons: ["Requires the downstream storage/API to enforce monotonic token checks."],
      pitfalls: ["Issuing a random UUID instead of a monotonically increasing integer as the fencing token."]
    },
    interviewQA: [
      { q: "How do fencing tokens fix the safety flaw of TTL-based distributed locks?", a: "Even if a paused worker wakes up after its lock expired and another worker acquired a new lock, the storage layer rejects its writes because its fencing token is older than the new holder's token." }
    ]
  },

  "atomic operations": {
    title: "Atomic Operations",
    tagline: "Indivisible single-step operations (`INCR`, `SET NX`, `UPDATE ... RETURNING`) that cannot be interleaved.",
    diagramType: "default",
    intuition: "An atomic operation happens all-at-once from every other worker's perspective—no half-finished state is ever visible.",
    howItWorks: [
      "Use Redis `INCR`, `SET key val NX EX 60`, or Lua scripts.",
      "Use SQL `INSERT ... ON CONFLICT DO UPDATE` or `UPDATE ... WHERE ... RETURNING`."
    ],
    deepDive: `Prefer a single atomic DB/Redis operation over acquiring a distributed lock whenever possible—fewer network round-trips and zero lock-expiry bugs!`,
    codeExample: { language: "sql", title: "Atomic Upsert in PostgreSQL", code: `INSERT INTO token_usage (tenant_id, day, tokens)
VALUES ($1, CURRENT_DATE, $2)
ON CONFLICT (tenant_id, day)
DO UPDATE SET tokens = token_usage.tokens + EXCLUDED.tokens;` },
    tradeoffs: {
      pros: ["Lock-free, fast, immune to client crashes mid-operation."],
      cons: ["Limited to single-shard/single-DB scope."],
      pitfalls: ["Assuming multiple separate Redis commands (`GET` then `SET`) are atomic without a Lua script or `MULTI`."]
    },
    interviewQA: [
      { q: "How do you safely increment a daily token counter in Postgres under high concurrency?", a: "Use `INSERT ... ON CONFLICT (tenant_id, day) DO UPDATE SET tokens = token_usage.tokens + EXCLUDED.tokens`—a single atomic statement." }
    ]
  },

  "compare-and-set": {
    title: "Compare-And-Set (CAS)",
    tagline: "Updating a value only if its current state matches an expected value (`expected -> new`), forming the basis of lock-free algorithms.",
    diagramType: "default",
    intuition: "CAS says: 'Change status from `queued` to `running` ONLY IF it is still `queued` right now.' If two workers race, exactly one succeeds.",
    howItWorks: [
      "Specify both the expected current value and the desired new value.",
      "The DB/Redis/CPU executes the compare-and-swap atomically.",
      "Caller checks if the swap succeeded; if not, another worker won."
    ],
    deepDive: `CAS is ideal for state-machine transitions (\`pending -> approved\`, \`queued -> running\`) without heavy locking.`,
    codeExample: { language: "sql", title: "CAS State Transition", code: `UPDATE agent_runs SET status = 'running', worker_id = $1
WHERE id = $2 AND status = 'queued'
RETURNING id;` },
    tradeoffs: {
      pros: ["Zero deadlocks, clean idempotent state transitions."],
      cons: ["ABA problem in memory (solve with version numbers)."],
      pitfalls: ["Ignoring the return count of a CAS update and proceeding as if you won."]
    },
    interviewQA: [
      { q: "How do you use Compare-And-Set to ensure only one worker claims an agent run?", a: "Run `UPDATE runs SET status='running' WHERE id=$1 AND status='queued' RETURNING id`; only the worker that gets a row back proceeds." }
    ]
  },

  "deadlocks and starvation": {
    title: "Deadlocks & Starvation",
    tagline: "Circular lock waits that freeze workers forever (deadlocks) and low-priority tasks never getting resources (starvation).",
    diagramType: "default",
    intuition: "Worker 1 holds Lock A and waits for Lock B; Worker 2 holds Lock B and waits for Lock A. Neither moves until killed.",
    howItWorks: [
      "Deadlock prevention: Always acquire locks in a strict global order (e.g., sort resource IDs ascending).",
      "Always set lock/statement timeouts so deadlocks fail fast instead of hanging forever.",
      "Starvation prevention: Use fair queues, aging, or per-tenant fair-share scheduling."
    ],
    deepDive: `In Postgres, deadlock detection runs automatically after \`deadlock_timeout\` (1s) and aborts one victim transaction (SQLSTATE \`40P01\`)—your app should catch and retry \`40P01\` cleanly.`,
    codeExample: { language: "python", title: "Canonical Lock Ordering", code: `first, second = sorted([acct_a, acct_b])
# Lock first, then second -> circular wait is impossible!` },
    tradeoffs: {
      pros: ["Eliminates system-wide freezes and noisy-neighbor starvation."],
      cons: ["Global lock ordering can require sorting resource IDs upfront."],
      pitfalls: ["One large batch job monopolizing all worker slots while interactive user requests starve."]
    },
    interviewQA: [
      { q: "What is the simplest way to guarantee deadlocks never occur when locking two accounts?", a: "Enforce a canonical global lock order—always lock the smaller account ID first, then the larger ID." }
    ]
  },

  // === p4-t3: Messaging, streaming and event-driven systems ===
  "kafka topics": {
    title: "Kafka Topics",
    tagline: "Durable, append-only, replayable event logs categorized by domain (`doc.ingested`, `agent.events`).",
    diagramType: "default",
    intuition: "Unlike a traditional queue that deletes a message once read, a Kafka topic is a durable log (like a DVR)—multiple independent consumers can read it at their own pace or replay from yesterday.",
    howItWorks: [
      "Producers append immutable events to named topics.",
      "Brokers persist events to disk for a configured retention period (e.g., 7 days) or compacted by key.",
      "Multiple consumer groups read the same topic independently (e.g., Search Indexer + Analytics + Billing)."
    ],
    deepDive: `Topics decouple ingestion, embedding, evaluation, and billing cleanly without synchronous coupling.`,
    codeExample: { language: "text", title: "Event-Driven AI Pipeline Topics", code: `doc.uploaded -> [Parser] -> doc.parsed -> [Embedder] -> index.updated` },
    tradeoffs: {
      pros: ["High throughput, durable replay, multi-consumer fan-out."],
      cons: ["Higher operational complexity than Redis/SQS for small workloads."],
      pitfalls: ["Creating thousands of topics instead of partitioning a few well-designed domain topics."]
    },
    interviewQA: [
      { q: "How does a Kafka topic differ fundamentally from an SQS/RabbitMQ queue?", a: "Kafka is a durable, replayable append-only log where reading does not delete messages—allowing multiple independent consumer groups and historical replay." }
    ]
  },

  "partitions": {
    title: "Kafka Partitions",
    tagline: "Sharding a topic into ordered, parallelizable append-only logs keyed by `tenant_id` or `doc_id`.",
    diagramType: "default",
    intuition: "One single log can only be read sequentially by 1 consumer at a time. Splitting a topic into 12 partitions lets 12 consumers work in parallel while keeping events for the *same* `doc_id` strictly in order.",
    howItWorks: [
      "Producer hashes `message.key` (e.g., `doc_id`) to pick `partition = hash(key) % num_partitions`.",
      "Ordering is guaranteed **within a single partition**, NOT across partitions.",
      "Max parallelism in one consumer group = number of partitions."
    ],
    deepDive: `Hot-partition warning: If 90% of your traffic comes from one giant \`tenant_id\` and you partition by \`tenant_id\`, that single partition bottlenecks while others sit idle!`,
    codeExample: { language: "python", title: "Keyed Produce for Per-Doc Ordering", code: `producer.produce("doc.events", key=doc_id, value=event_bytes)` },
    tradeoffs: {
      pros: ["Linear horizontal throughput scaling while preserving per-key ordering."],
      cons: ["Increasing partitions later changes `hash(key) % N` routing; hot keys can skew load."],
      pitfalls: ["Using `key=None` (round-robin) when `update` and `delete` events for the same doc must stay ordered!"]
    },
    interviewQA: [
      { q: "If a topic has 6 partitions and you deploy 10 consumer instances in one group, what happens?", a: "6 consumers each get 1 partition, and 4 consumers sit completely idle—because a partition is assigned to at most one consumer per group." }
    ]
  },

  "offsets": {
    title: "Kafka Offsets",
    tagline: "Sequential integer positions tracking where each consumer group has read up to in each partition.",
    diagramType: "default",
    intuition: "An offset is your bookmark in a book. If your worker crashes at offset 4,102, when it restarts it resumes right from 4,102—or you can rewind the bookmark to 0 to reprocess everything!",
    howItWorks: [
      "Each message in a partition gets a monotonic offset (`0, 1, 2...`).",
      "Consumer commits offsets **after** successfully processing (and persisting) the batch.",
      "Disable `enable.auto.commit` when you need at-least-once guarantees!"
    ],
    deepDive: `If \`auto.commit\` is on, Kafka might commit offset 500 while your worker is still embedding it—if the worker crashes, message 500 is lost forever! Always commit manually *after* work is durable.`,
    codeExample: { language: "python", title: "Manual Commit After Durable Processing", code: `msg = consumer.poll(1.0)
process_and_save_to_db(msg)
consumer.commit(msg, asynchronous=False)` },
    tradeoffs: {
      pros: ["Crash recovery and exact time-travel replay."],
      cons: ["Manual commit after processing can reprocess the last message on crash (needs idempotency)."],
      pitfalls: ["Leaving `enable.auto.commit=True` for critical jobs, silently losing messages on crashes."]
    },
    interviewQA: [
      { q: "Why should you disable `enable.auto.commit` for critical AI ingestion workers?", a: "Auto-commit commits offsets on a timer regardless of whether processing finished, risking silent data loss on crash. Commit manually only after durable completion." }
    ]
  },

  "consumer groups": {
    title: "Consumer Groups",
    tagline: "Coordinating a pool of worker instances so each partition is processed by one worker for load balancing, while different groups broadcast.",
    diagramType: "default",
    intuition: "Put 4 Search Workers in `group='indexer'` to share the load; put 2 Billing Workers in `group='billing'` to independently receive every same event.",
    howItWorks: [
      "Consumers with the same `group.id` split partitions among themselves.",
      "Rebalance occurs when a consumer joins, leaves, or misses `max.poll.interval.ms`."
    ],
    deepDive: `Watch out for \`max.poll.interval.ms\` in AI workers! If one LLM/OCR batch takes 6 minutes and \`max.poll.interval.ms\` is 5 minutes, Kafka kicks the worker out of the group, triggers a rebalance storm, and hands the same message to another worker!`,
    codeExample: { language: "text", title: "Group Fan-Out vs Load Sharing", code: `Same group.id      -> Load balanced (each event processed once by group)
Different group.id -> Broadcast (each group receives all events)` },
    tradeoffs: {
      pros: ["Automatic failover and horizontal scaling per service."],
      cons: ["Stop-the-world rebalances if `max.poll.interval.ms` is exceeded by slow AI jobs."],
      pitfalls: ["Blocking the Kafka poll thread with a 10-minute synchronous OCR/LLM call."]
    },
    interviewQA: [
      { q: "What causes a 'rebalance storm' in slow AI/LLM Kafka consumers and how do you fix it?", a: "Exceeding `max.poll.interval.ms` during slow LLM/OCR processing causes Kafka to assume the consumer died. Fix by polling small batches, processing asynchronously/offloading, or tuning `max.poll.interval.ms` and using cooperative sticky assignors." }
    ]
  },

  "ordering": {
    title: "Event Ordering",
    tagline: "Preserving causal sequence for entity updates via partition keys while avoiding global ordering bottlenecks.",
    diagramType: "default",
    intuition: "If `doc.updated` and `doc.deleted` arrive out of order, you might resurrect a deleted document! Partitioning by `doc_id` keeps all events for that document in strict order.",
    howItWorks: [
      "Partition by entity ID (`doc_id` or `thread_id`).",
      "Include a monotonic `version` / `sequence_num` in the event payload so consumers can also ignore stale out-of-order events."
    ],
    deepDive: `Caution with retries: if message #1 fails and goes to a retry topic while message #2 succeeds immediately, you just broke ordering! Either block the partition briefly or enforce version checks at the DB.`,
    codeExample: { language: "sql", title: "Version-Guarded Consumer Upsert", code: `UPDATE docs SET body = $1, version = $2
WHERE id = $3 AND version < $2;` },
    tradeoffs: {
      pros: ["Prevents stale-overwrite bugs on rapidly changing documents."],
      cons: ["Strict partition ordering means one poison-pill message can stall that partition unless routed to a DLQ."],
      pitfalls: ["Assuming global ordering across a multi-partition topic."]
    },
    interviewQA: [
      { q: "How do you prevent a delayed retry from overwriting a newer event?", a: "Attach a monotonic `version` / `updated_at` sequence number to each event and make the consumer update conditional (`WHERE version < event.version`)." }
    ]
  },

  "delivery semantics": {
    title: "Delivery Semantics",
    tagline: "At-most-once, at-least-once, and effectively-once (idempotent) message processing guarantees.",
    diagramType: "default",
    intuition: "At-most-once = fire and forget (fast, may lose data). At-least-once = retry until acked (no loss, may duplicate). Effectively-once = at-least-once + idempotent consumer!",
    howItWorks: [
      "At-most-once: Commit offset *before* processing.",
      "At-least-once: Process *before* committing offset (standard default).",
      "Effectively-once: At-least-once delivery + idempotent DB upsert / deduplication key."
    ],
    deepDive: `True end-to-end 'exactly-once' across external APIs (like OpenAI or Stripe) does NOT exist via Kafka transactions alone—you achieve it via **at-least-once + idempotency**!`,
    codeExample: { language: "text", title: "The Practical Formula", code: `At-Least-Once Delivery + Idempotent Consumer = Effectively-Once Outcomes` },
    tradeoffs: {
      pros: ["Effectively-once prevents both data loss and duplicate charges/emails."],
      cons: ["Requires storing processed `event_id`s or natural idempotent upserts."],
      pitfalls: ["Believing Kafka's `exactly_once` config magically makes external HTTP/LLM calls execute once."]
    },
    interviewQA: [
      { q: "Why is 'at-least-once + idempotency' the standard pattern over distributed exactly-once?", a: "Kafka transactions only cover Kafka-to-Kafka hops; as soon as a worker writes to Postgres, Redis, or an external API, only idempotent consumers guarantee effectively-once results." }
    ]
  },

  "at-most/at-least/exactly-once caveats": {
    title: "At-Most / At-Least / Exactly-Once Caveats",
    tagline: "Understanding where Kafka's EOS (`enable.idempotence` + transactions) stops and why external side effects still duplicate.",
    diagramType: "default",
    intuition: "Kafka can guarantee an event is written to a Kafka topic once—but if your worker calls an LLM, writes to Postgres, and crashes right before committing the offset, the LLM & Postgres already ran!",
    howItWorks: [
      "Producer idempotence (`acks=all`, `enable.idempotence=True`) prevents broker duplicates from producer network retries.",
      "Kafka Transactions only span `consume -> produce` within Kafka.",
      "For external DBs, write `processed_events(event_id)` in the *same* DB transaction as your business write."
    ],
    deepDive: `Combining a Postgres \`processed_events\` table in the same transaction as your business update gives true atomic deduplication.`,
    codeExample: { language: "sql", title: "Atomic Consumer Deduplication", code: `BEGIN;
INSERT INTO processed_events (event_id) VALUES ($1); -- fails on duplicate!
UPDATE accounts SET credits = credits + $2 WHERE id = $3;
COMMIT;` },
    tradeoffs: {
      pros: ["Eliminates duplicate DB mutations even under consumer crashes and rebalances."],
      cons: ["Requires periodic pruning of old `processed_events` rows."],
      pitfalls: ["Turning on `exactly_once` in Kafka and assuming your external email/LLM tool won't be called twice on a crash."]
    },
    interviewQA: [
      { q: "How do you achieve effectively-once processing when a Kafka consumer writes to PostgreSQL?", a: "Insert the `event_id` into a `processed_events` table (with PK/unique constraint) inside the exact same Postgres transaction as the business state update." }
    ]
  },

  "schema registry": {
    title: "Schema Registry",
    tagline: "Centralized governance of Avro/Protobuf/JSON event schemas with automated compatibility checks.",
    diagramType: "structured-outputs",
    intuition: "If the ingestion team renames `doc_id` to `documentId` in a Kafka event, 5 downstream consumers crash. Schema Registry blocks incompatible changes in CI before they ever publish.",
    howItWorks: [
      "Register versioned schemas (Avro/Protobuf/JSON Schema) per topic.",
      "Enforce `BACKWARD`, `FORWARD`, or `FULL` compatibility rules.",
      "Messages carry a 5-byte schema ID header instead of repeating full field names."
    ],
    deepDive: `Add new fields as optional with defaults (backward-compatible) and never rename or change types of existing fields in-place.`,
    codeExample: { language: "text", title: "Compatibility Modes", code: `BACKWARD: New consumer can read old events (add optional fields)
FORWARD : Old consumer can read new events
FULL    : Both backward and forward compatible` },
    tradeoffs: {
      pros: ["Prevents silent cross-team event-pipeline breakages."],
      cons: ["Extra infrastructure service and schema evolution discipline."],
      pitfalls: ["Pushing unversioned raw JSON dicts into shared Kafka topics."]
    },
    interviewQA: [
      { q: "Which Schema Registry compatibility mode lets you safely deploy consumers before or after producers?", a: "`FULL` compatibility (both backward and forward compatible—e.g., adding/removing only fields that have defaults)." }
    ]
  },

  "outbox pattern and dead-letter queues": {
    title: "Outbox Pattern & Dead-Letter Queues (DLQ)",
    tagline: "Reliably publishing events alongside DB writes (Outbox) and isolating poison-pill messages (DLQ).",
    diagramType: "distributed-resilience",
    intuition: "Outbox solves 'Postgres committed, Kafka publish failed'. DLQ solves 'one corrupted PDF crashes my consumer in an infinite loop'.",
    howItWorks: [
      "Transactional Outbox: Write business row + `outbox` row in ONE Postgres transaction; a relay/Debezium CDC publishes to Kafka.",
      "DLQ: After N failed retries, move the poison message + error metadata to `<topic>.dlq` so healthy messages keep flowing."
    ],
    deepDive: `Never leave DLQs as a 'black hole'! Alert on DLQ depth > 0 and build a simple replay tool once the bug is fixed.`,
    codeExample: { language: "sql", title: "Transactional Outbox Table", code: `BEGIN;
INSERT INTO documents (id, title) VALUES ($1, $2);
INSERT INTO outbox (topic, key, payload) VALUES ('doc.created', $1, $3);
COMMIT;` },
    tradeoffs: {
      pros: ["Zero lost events on dual-writes; one bad message never blocks 10,000 good ones."],
      cons: ["Outbox adds a small relay lag (ms); DLQ needs monitoring and replay tooling."],
      pitfalls: ["Writing to Postgres and then calling `kafka.produce()` outside the transaction (dual-write race!)."]
    },
    interviewQA: [
      { q: "What is the 'dual-write problem' and how does the Transactional Outbox pattern solve it?", a: "Updating Postgres and publishing to Kafka are two separate systems—one can succeed while the other fails. The Outbox pattern writes the event into a Postgres `outbox` table in the same ACID transaction, and a relay/CDC reliably forwards it to Kafka." }
    ]
  },

  // === p4-t4: Reliability and resilience patterns ===
  "timeouts": {
    title: "Distributed Timeouts",
    tagline: "Setting strict connect, read, and end-to-end deadline budgets across every network hop.",
    diagramType: "distributed-resilience",
    intuition: "If Service A has a 5s deadline, it shouldn't give Service B a 30s timeout—propagate remaining deadline budgets downstream.",
    howItWorks: [
      "Set connect (2–3s) and read timeouts on every HTTP/gRPC/DB client.",
      "Propagate remaining deadline (`deadline - now`) across service hops."
    ],
    deepDive: `Infinite timeouts turn a slow downstream dependency into a total thread/connection-pool exhaustion outage.`,
    codeExample: { language: "python", title: "Deadline Propagation", code: `remaining_s = max(0.1, request_deadline - time.monotonic())
await downstream_call(timeout=min(remaining_s, 5.0))` },
    tradeoffs: {
      pros: ["Contains slow dependencies and protects upstream worker pools."],
      cons: ["Must be tuned carefully to avoid premature aborts on legitimate slow LLM calls."],
      pitfalls: ["Retrying a 5s call 3 times when the caller's own timeout is already 5s."]
    },
    interviewQA: [
      { q: "What is deadline propagation?", a: "Passing the remaining time budget from the original caller down through downstream RPCs so a backend doesn't waste work on a request whose caller already timed out." }
    ]
  },

  "bounded retries": {
    title: "Bounded Retries",
    tagline: "Limiting retry attempts and total retry budget so failing dependencies aren't hammered into total collapse.",
    diagramType: "distributed-resilience",
    intuition: "Retrying once or twice fixes blips; retrying 50 times across 1,000 clients DDoS'es your own recovery.",
    howItWorks: [
      "Cap `max_attempts` (e.g., 2–3) and only retry idempotent transient errors.",
      "Enforce a system-wide retry budget (e.g., stop retrying if >10% of requests are retries)."
    ],
    deepDive: `Retry at the **outermost** sensible layer rather than at every hop in a deep call chain.`,
    codeExample: { language: "python", title: "Bounded Retry Cap", code: `MAX_ATTEMPTS = 3  # 1 initial + 2 retries max` },
    tradeoffs: {
      pros: ["Recovers from transient faults without amplifying outages."],
      cons: ["Will fail faster during prolonged outages (which is actually desirable!)."],
      pitfalls: ["Retrying non-retryable 400/401/422 errors."]
    },
    interviewQA: [
      { q: "Why should retries be bounded both per-request and globally?", a: "Per-request bounds prevent infinite loops; global retry budgets prevent all clients from multiplying traffic 3× during a real outage." }
    ]
  },

  "exponential backoff": {
    title: "Exponential Backoff",
    tagline: "Doubling wait intervals between retry attempts (`1s -> 2s -> 4s -> 8s`) with a cap to give overloaded services breathing room.",
    diagramType: "distributed-resilience",
    intuition: "If a server is choking, pounding it every 10ms makes it worse. Backing off exponentially gives it time to drain queues and recover.",
    howItWorks: [
      "`delay = min(max_cap, base_delay * (2 ** attempt))`.",
      "Always combine with **Jitter**!"
    ],
    deepDive: `Respect \`Retry-After\` headers from 429/503 responses when present—they tell you the exact recovery window.`,
    codeExample: { language: "python", title: "Capped Exponential Backoff", code: `delay = min(16.0, 0.5 * (2 ** attempt))` },
    tradeoffs: {
      pros: ["Reduces pressure on recovering services exponentially."],
      cons: ["Adds tail latency on failed attempts."],
      pitfalls: ["Using exponential backoff *without* jitter (everyone still wakes up at the exact same second!)."]
    },
    interviewQA: [
      { q: "When should you override exponential backoff with a fixed wait?", a: "When the server explicitly sends a `Retry-After` header (common on LLM 429 rate-limit responses)." }
    ]
  },

  "jitter": {
    title: "Jitter",
    tagline: "Adding randomness to retry delays and cache TTLs to desynchronize clients and prevent thundering herds.",
    diagramType: "distributed-resilience",
    intuition: "If 1,000 clients fail at 12:00:00 and all back off exactly 2.000 seconds, all 1,000 slam the server together at 12:00:02! Random jitter spreads them smoothly across time.",
    howItWorks: [
      "Full Jitter: `sleep = random.uniform(0, min(cap, base * 2**attempt))`.",
      "Also add ±10% jitter to cache TTLs so keys don't expire simultaneously."
    ],
    deepDive: `AWS's classic 'Exponential Backoff And Jitter' study showed Full Jitter minimizes both total completion time and server collision rate.`,
    codeExample: { language: "python", title: "Full Jitter Formula", code: `sleep_s = random.uniform(0, min(max_delay, base * (2 ** attempt)))` },
    tradeoffs: {
      pros: ["Eliminates synchronized retry waves (thundering herd)."],
      cons: ["Slightly non-deterministic retry timing in tests (seed RNG in tests)."],
      pitfalls: ["Forgetting jitter on cache expiration or scheduled cron jobs (e.g., all tenants syncing at `:00`!)."]
    },
    interviewQA: [
      { q: "What is the 'thundering herd' problem and where else besides retries does jitter prevent it?", a: "Synchronized traffic spikes when many clients act at the exact same instant. Besides retries, jitter prevents thundering herds on cache TTL expirations and periodic cron/polling jobs." }
    ]
  },

  "circuit breakers": {
    title: "Circuit Breakers",
    tagline: "Automatically tripping to fast-fail requests when a downstream dependency's error rate crosses a threshold.",
    diagramType: "distributed-resilience",
    intuition: "Like an electrical breaker in your house: if OpenAI/Redis is 100% down, stop waiting 15 seconds to time out on every request—trip OPEN, fail fast in 1ms (or route to fallback), and probe again in 30s.",
    howItWorks: [
      "CLOSED: Normal traffic flows; track rolling error/timeout rate.",
      "OPEN: Threshold tripped (e.g., >50% errors over 20 calls) → fast-fail or route to fallback immediately.",
      "HALF-OPEN: After cooldown (e.g., 30s), allow 1–3 probe requests; if healthy, close; else re-open."
    ],
    deepDive: `Circuit breakers protect **your own service** from thread/connection exhaustion as much as they protect the failing downstream service.`,
    codeExample: { language: "text", title: "Circuit Breaker State Machine", code: `CLOSED --(error_rate > 50%)--> OPEN --(30s cooldown)--> HALF-OPEN --(probe ok)--> CLOSED` },
    tradeoffs: {
      pros: ["Prevents cascading failures and 15s timeout pile-ups; enables instant provider failover."],
      cons: ["Can cause brief false trips if thresholds are too sensitive on low-traffic endpoints."],
      pitfalls: ["Counting 400 Bad Request client errors toward tripping the circuit breaker! Only count 5xx/timeouts."]
    },
    interviewQA: [
      { q: "Which HTTP errors should trip a Circuit Breaker and which should NOT?", a: "Only count downstream availability faults (5xx, connection errors, timeouts)—never count 4xx client validation errors." }
    ]
  },

  "bulkheads": {
    title: "Bulkheads",
    tagline: "Partitioning thread pools, connection pools, and worker queues so one failing feature cannot sink the whole ship.",
    diagramType: "distributed-resilience",
    intuition: "Ships have watertight compartments (bulkheads): if one compartment floods, the rest of the ship stays afloat. Give slow batch jobs their own pool separate from live user chat!",
    howItWorks: [
      "Isolate connection pools, semaphores, and worker queues per workload/tenant tier.",
      "Separate interactive low-latency API pods from heavy background ingestion/eval pods."
    ],
    deepDive: `In AI platforms, a slow PDF OCR ingestion spike should NEVER share the same worker pool or DB pool as interactive RAG user queries.`,
    codeExample: { language: "python", title: "Separate Semaphores per Downstream", code: `openai_sem = asyncio.Semaphore(50)
slow_scraper_sem = asyncio.Semaphore(5)` },
    tradeoffs: {
      pros: ["Contains blast radius of slow dependencies or noisy tenants."],
      cons: ["Slightly lower peak resource sharing when one pool is idle."],
      pitfalls: ["Sharing one global worker pool across fast chat and 5-minute batch jobs."]
    },
    interviewQA: [
      { q: "Give a concrete example of the Bulkhead pattern in an AI platform.", a: "Allocating separate HTTP connection pools / worker queues for interactive chat vs background document ingestion, or separate queues for Free vs Enterprise tenants." }
    ]
  },

  "rate limiting": {
    title: "Rate Limiting",
    tagline: "Enforcing request and token quotas per user/tenant/IP to protect capacity and fair usage.",
    diagramType: "distributed-resilience",
    intuition: "A traffic light on a highway on-ramp that meters cars onto the freeway so traffic keeps moving smoothly for everyone.",
    howItWorks: [
      "Track Token Bucket or Sliding Window counters in Redis.",
      "Enforce both RPM and TPM for AI endpoints.",
      "Return `429` + `Retry-After`."
    ],
    deepDive: `Rate limiting is proactive (before overload); load shedding is reactive (when already overloaded). Production systems need both.`,
    codeExample: { language: "text", title: "Layered Rate Limits", code: `Edge WAF (IP DDoS) -> API Gateway (Tenant RPM/TPM) -> Model Gateway (Provider Quotas)` },
    tradeoffs: {
      pros: ["Protects cost, fairness, and upstream quotas."],
      cons: ["Legitimate bursts can be throttled if bucket size is too small."],
      pitfalls: ["Failing open vs failing closed blindly if Redis blips—decide intentionally per endpoint."]
    },
    interviewQA: [
      { q: "Should an API rate limiter fail-open or fail-closed if Redis goes down?", a: "For most user-facing SaaS endpoints, fail-open (allow traffic with local in-memory fallback) to avoid a Redis blip causing a total outage; for strict security/billing endpoints, fail-closed." }
    ]
  },

  "load shedding": {
    title: "Load Shedding",
    tagline: "Intentionally dropping excess or low-priority requests early when a service nears saturation.",
    diagramType: "distributed-resilience",
    intuition: "When 5,000 requests hit a server that can handle 1,000, trying to serve all 5,000 makes *all 5,000* time out. Shedding 4,000 immediately lets 1,000 succeed cleanly!",
    howItWorks: [
      "Monitor in-flight concurrency, queue depth, or event-loop lag.",
      "Reject excess requests at the door with `503 Service Unavailable` (shedding low-priority/batch traffic first)."
    ],
    deepDive: `Priority-based load shedding (dropping background/free-tier traffic before paid interactive traffic) preserves core SLOs during massive spikes.`,
    codeExample: { language: "python", title: "In-Flight Concurrency Load Shedder", code: `if active_requests >= MAX_INFLIGHT:
    raise HTTPException(status_code=503, detail="Overloaded, retry later")` },
    tradeoffs: {
      pros: ["Prevents total collapse / OOM death spirals under extreme traffic."],
      cons: ["Rejected callers see 503s during spikes."],
      pitfalls: ["Health-check endpoints getting shed or blocked—always exempt `/healthz` from load shedding!"]
    },
    interviewQA: [
      { q: "How does Load Shedding differ from Rate Limiting?", a: "Rate limiting enforces per-client quotas regardless of server load; Load Shedding protects the server itself based on real-time saturation (queue depth, CPU, in-flight requests)." }
    ]
  },

  "idempotency and graceful degradation": {
    title: "Idempotency & Graceful Degradation",
    tagline: "Ensuring safe retries (idempotency) and falling back to simpler, reliable behavior when AI/dependencies fail.",
    diagramType: "distributed-resilience",
    intuition: "If the fancy reranker or primary LLM is down, don't crash with a blank 500 page—degrade gracefully to a backup model, cached answer, or raw search snippets.",
    howItWorks: [
      "Idempotency: Key state mutations by `Idempotency-Key` so retries are harmless.",
      "Graceful Degradation: Primary LLM → Fallback LLM → Cached/BM25 Snippets → Polite 'try again' message."
    ],
    deepDive: `Design every non-critical AI enrichment (e.g., 'suggested follow-up questions' or 'auto-title') to fail silently without failing the main response!`,
    codeExample: { language: "python", title: "Non-Critical Feature Degradation", code: `try:
    suggestions = await generate_followups(answer, timeout=1.5)
except Exception:
    suggestions = []  # Never fail main response for optional UI candy` },
    tradeoffs: {
      pros: ["High perceived reliability and zero cascading failures from optional features."],
      cons: ["Requires testing fallback paths in staging/chaos tests so they actually work during outages."],
      pitfalls: ["Untested fallback code that itself crashes when an outage finally happens."]
    },
    interviewQA: [
      { q: "What is an example of graceful degradation in a RAG or Agentic UI?", a: "If the primary LLM times out, fail over to a smaller model or return the top BM25/vector search snippets directly; if optional follow-up generation fails, return `[]`." }
    ]
  },

  // === p4-t5: Microservices, RPC and workflows ===
  "service boundaries": {
    title: "Service Boundaries",
    tagline: "Decomposing systems along domain/scaling/security boundaries rather than creating a distributed monolith.",
    diagramType: "default",
    intuition: "Start with a clean Modular Monolith! Only split out a microservice when it has a genuinely different scaling profile (e.g., GPU inference, heavy PDF OCR) or team/security boundary.",
    howItWorks: [
      "Group tightly coupled data and business logic together (own their own DB tables).",
      "Split out heavy/specialized workloads: `api-gateway`, `rag-ingestion-worker`, `gpu-inference-service`."
    ],
    deepDive: `If Service A and Service B share the same database tables and must always deploy together, you built a **distributed monolith**—all the network latency with none of the independence.`,
    codeExample: { language: "text", title: "Clean AI Platform Boundaries", code: `1. Core App / API (FastAPI + Postgres)
2. Async Ingestion Workers (OCR / Chunking / Embedding)
3. Model Serving / Gateway (vLLM / LiteLLM)` },
    tradeoffs: {
      pros: ["Independent scaling (CPU vs GPU), fault isolation, clear ownership."],
      cons: ["Network latency, distributed tracing, and eventual consistency overhead."],
      pitfalls: ["Splitting into 15 microservices on Day 1 for a 3-person team."]
    },
    interviewQA: [
      { q: "What are valid reasons to split an AI service out from the main backend?", a: "Different hardware/scaling needs (GPU VRAM vs CPU), heavy bursty batch workloads (PDF OCR), or strict security isolation (sandboxed code execution)." }
    ]
  },

  "synchronous versus asynchronous calls": {
    title: "Synchronous vs Asynchronous Calls",
    tagline: "Choosing real-time request-response (REST/gRPC) vs decoupled queue/event-driven execution (Kafka/SQS).",
    diagramType: "default",
    intuition: "If the user is staring at the screen waiting (< 2s), use sync HTTP/SSE. If ingesting 500 PDFs or running a 2-minute deep-research agent, enqueue it asynchronously!",
    howItWorks: [
      "Sync (HTTP/gRPC): Caller blocks (or streams SSE) waiting for immediate reply.",
      "Async (Queue/Event): Caller gets `202 Accepted`, worker processes in background, notifies via webhook/SSE/polling."
    ],
    deepDive: `Sync chains (\`A -> B -> C -> D\`) multiply availability risk: if each has 99.9% uptime, 4 in a row drop availability and add tail latency. Async queues decouple availability!`,
    codeExample: { language: "text", title: "Sync vs Async Rule of Thumb", code: `< 2-5s & user waiting -> Sync HTTP / SSE Stream
> 5s or batch/fan-out -> Async Queue (202 Accepted + Status/Webhook)` },
    tradeoffs: {
      pros: ["Async absorbs traffic spikes and survives downstream blips."],
      cons: ["Async requires job status tracking, UI polling/SSE, and idempotency."],
      pitfalls: ["Running a 60-second multi-file ingestion inside a synchronous HTTP POST request."]
    },
    interviewQA: [
      { q: "How do asynchronous queues improve system availability compared to synchronous RPC chains?", a: "If a downstream worker/LLM goes down temporarily, incoming requests still succeed (`202 Accepted`) and buffer safely in the queue until the worker recovers." }
    ]
  },

  "api gateway": {
    title: "Internal / Edge API Gateway",
    tagline: "Centralizing cross-cutting routing, auth, rate limiting, and TLS termination for backend services.",
    diagramType: "default",
    intuition: "One smart front door so backend services can focus purely on business logic.",
    howItWorks: [
      "Terminate TLS, validate JWT/API keys, apply rate limits.",
      "Route to upstream microservices and inject trace headers."
    ],
    deepDive: `In AI platforms, a specialized **Model/AI Gateway** also handles provider routing, fallback, token counting, and semantic caching.`,
    codeExample: { language: "text", title: "Gateway Routing", code: `Client -> Edge Gateway (Auth/RateLimit) -> [App API | Model Gateway]` },
    tradeoffs: {
      pros: ["Consistent security and telemetry across all services."],
      cons: ["Single choke point if not scaled/replicated properly."],
      pitfalls: ["Putting complex business logic inside the API Gateway instead of keeping it thin."]
    },
    interviewQA: [
      { q: "What belongs in an API Gateway vs inside backend microservices?", a: "Gateway: TLS, AuthN, rate limiting, routing, CORS, request logging. Microservices: domain AuthZ, business logic, DB transactions." }
    ]
  },

  "service discovery": {
    title: "Service Discovery",
    tagline: "How services dynamically locate healthy backend pod IPs (via Kubernetes DNS/Services) as pods scale and restart.",
    diagramType: "default",
    intuition: "Pod IPs change every time a container restarts. Service Discovery gives you a stable name like `http://rag-service:8000` that always routes to healthy pods.",
    howItWorks: [
      "Kubernetes `Service` (ClusterIP) maintains live healthy pod `Endpoints` from readiness probes.",
      "CoreDNS resolves `rag-service.prod.svc.cluster.local`.",
      "Note: gRPC uses persistent HTTP/2 connections—use headless service + client-side load balancing or Envoy mesh so new pods get traffic!"
    ],
    deepDive: `Classic gotcha: HTTP/1.1 opens multiple connections, while **gRPC (HTTP/2)** multiplexes over ONE TCP connection—meaning standard K8s kube-proxy L4 load balancing sends 100% of gRPC traffic to 1 pod unless you use L7 load balancing (Envoy/Linkerd/client-side)!`,
    codeExample: { language: "text", title: "K8s DNS Service Name", code: `http://embedding-svc.ai-prod.svc.cluster.local:8080/embed` },
    tradeoffs: {
      pros: ["Zero hardcoded IPs; automatic removal of failing pods."],
      cons: ["DNS TTL caching and HTTP/2 sticky connections need L7 awareness."],
      pitfalls: ["Using standard K8s ClusterIP for gRPC without L7 load balancing."]
    },
    interviewQA: [
      { q: "Why does Kubernetes default `ClusterIP` load balancing fail to distribute gRPC traffic evenly?", a: "gRPC uses long-lived HTTP/2 connections, and kube-proxy load-balances at L4 (per TCP connection), pinning all RPCs to whichever pod answered the initial connection. Use L7 load balancing (Envoy/service mesh) or client-side balancing." }
    ]
  },

  "grpc basics": {
    title: "gRPC Basics",
    tagline: "High-performance binary RPC framework using Protocol Buffers over HTTP/2 with strict contracts and streaming.",
    diagramType: "default",
    intuition: "REST sends verbose text JSON over HTTP/1.1. gRPC sends compact binary Protobuf over HTTP/2—fast, strongly typed, and built for internal service-to-service calls.",
    howItWorks: [
      "Define service & messages in a `.proto` file.",
      "Generate strongly typed client/server stubs for Python, Go, Rust, etc.",
      "Supports unary, server-streaming, client-streaming, and bidirectional streaming."
    ],
    deepDive: `In AI infra, Triton Inference Server and Qdrant expose gRPC endpoints for high-throughput tensor/vector payloads where JSON base64 overhead would be huge.`,
    codeExample: { language: "protobuf", title: "Minimal gRPC Service Definition", code: `service Embedder {
  rpc Embed (EmbedRequest) returns (EmbedResponse);
}` },
    tradeoffs: {
      pros: ["Compact binary payloads, strict `.proto` contracts, native streaming."],
      cons: ["Not directly human-readable in curl/browser without gRPC-Web/tools; HTTP/2 L4 LB caveat."],
      pitfalls: ["Reusing Protobuf field tag numbers after deleting a field (use `reserved`)."]
    },
    interviewQA: [
      { q: "Why do vector DBs and inference servers like Triton prefer gRPC over REST JSON for high throughput?", a: "Binary Protobuf avoids expensive JSON parsing and float-array text serialization, while HTTP/2 multiplexing and streaming cut connection overhead." }
    ]
  },

  "rest contracts": {
    title: "REST Contracts (OpenAPI)",
    tagline: "Machine-readable OpenAPI specifications serving as the single source of truth for REST endpoints, docs, and SDKs.",
    diagramType: "default",
    intuition: "FastAPI auto-generates an OpenAPI JSON spec from your Pydantic models—giving you interactive Swagger docs, client SDK generation, and contract testing for free.",
    howItWorks: [
      "Define request/response Pydantic models and explicit `status_code` / `responses`.",
      "Export `openapi.json` in CI and diff against `main` to catch accidental breaking changes."
    ],
    deepDive: `Automating OpenAPI diffing in CI (\`oasdiff\`) prevents accidental breaking changes to public or frontend contracts.`,
    codeExample: { language: "python", title: "Explicit FastAPI Response Contract", code: `@app.post("/v1/query", response_model=QueryResponse, status_code=200)
async def query_rag(req: QueryRequest): ...` },
    tradeoffs: {
      pros: ["Zero-drift docs, auto-generated TypeScript/Python clients, CI breaking-change checks."],
      cons: ["Requires disciplined use of `response_model` instead of returning raw dicts."],
      pitfalls: ["Returning untyped `dict` from FastAPI routes, leaving OpenAPI schemas empty."]
    },
    interviewQA: [
      { q: "How can you catch breaking REST API changes automatically in CI?", a: "Export the OpenAPI schema (`openapi.json`) on each PR and run a diff tool (like `oasdiff`) against the base branch to fail on removed fields or tightened types." }
    ]
  },

  "saga pattern": {
    title: "Saga Pattern",
    tagline: "Managing multi-service workflows as a sequence of local transactions with compensating undo actions on failure.",
    diagramType: "default",
    intuition: "Booking a trip (Flight + Hotel + Car) across 3 separate APIs can't use one SQL transaction. If Car fails, the Saga runs compensating actions: cancel Hotel, cancel Flight.",
    howItWorks: [
      "Choreography: Services react to domain events (simple for 2–3 steps, hard to trace at 10).",
      "Orchestration: A central orchestrator (Temporal, LangGraph, workflow engine) drives steps and triggers compensating actions on failure."
    ],
    deepDive: `Every compensating action (\`refund_charge\`, \`release_inventory\`) MUST be **idempotent** and **retryable** until it succeeds!`,
    codeExample: { language: "text", title: "Orchestrated Saga with Compensations", code: `1. Reserve Credits -> 2. Provision GPU -> 3. Bill Card
If (3) fails -> Compensate (2) Release GPU -> Compensate (1) Refund Credits` },
    tradeoffs: {
      pros: ["Achieves eventual consistency across services/APIs without 2-Phase Commit locks."],
      cons: ["No isolation (intermediate states are visible); compensating logic must be written and tested."],
      pitfalls: ["Assuming compensating actions never fail—they must be retried idempotently!"]
    },
    interviewQA: [
      { q: "When do you prefer Orchestration vs Choreography for a Saga?", a: "Use Orchestration (a central coordinator) for workflows with >3 steps, complex branching, or clear visibility/debugging needs; Choreography fits simple 2-step event reactions." }
    ]
  },

  "distributed transactions and version compatibility": {
    title: "Distributed Transactions & Version Compatibility",
    tagline: "Why 2-Phase Commit (2PC) is avoided in microservices and how to deploy backward-compatible rolling updates.",
    diagramType: "default",
    intuition: "2PC locks all databases across the network while waiting for everyone to vote—if one node stalls, everyone stalls. Meanwhile, rolling deploys mean v1 and v2 pods run side-by-side briefly.",
    howItWorks: [
      "Replace cross-service 2PC with Sagas + Transactional Outbox.",
      "Ensure **N-1 compatibility** during rolling deploys: v2 code must read v1 DB rows/events, and v1 code must tolerate v2 additive fields."
    ],
    deepDive: `Always test rolling-upgrade compatibility mentally: 'If Pod A is running v1 and Pod B is running v2 right now, will anything crash?'`,
    codeExample: { language: "text", title: "N-1 Rolling Compatibility Rule", code: `Deploy 1: Add nullable field / backward-compatible reader
Deploy 2: Start writing new field / new event version` },
    tradeoffs: {
      pros: ["Zero-downtime rolling deployments and high availability."],
      cons: ["Requires multi-step rollouts for breaking schema changes."],
      pitfalls: ["Deploying a breaking DB/event change and new app code in a single big-bang deploy."]
    },
    interviewQA: [
      { q: "Why is Two-Phase Commit (2PC) rarely used across microservices?", a: "2PC is a blocking protocol that holds locks across network calls; if the coordinator or a participant crashes mid-prepare, resources remain locked and availability drops." }
    ]
  },

  // === p4-t6: Data architecture at scale ===
  "postgresql transactions": {
    title: "PostgreSQL Transactions & MVCC",
    tagline: "How Postgres uses Multi-Version Concurrency Control (MVCC) so readers never block writers, and why VACUUM matters.",
    diagramType: "default",
    intuition: "Instead of overwriting a row in place and blocking readers, Postgres writes a new row version tagged with transaction IDs—like keeping snapshots so everyone reads consistently without waiting.",
    howItWorks: [
      "Updates create a new tuple version and mark the old one dead (`xmax`).",
      "`autovacuum` reclaims dead tuples and prevents Transaction ID (XID) wraparound."
    ],
    deepDive: `Long-running idle-in-transaction sessions prevent \`autovacuum\` from cleaning dead tuples, causing table bloat and index slowdown! Set \`idle_in_transaction_session_timeout = '30s'\`.`,
    codeExample: { language: "sql", title: "Protecting Postgres from Hung Transactions", code: `SET idle_in_transaction_session_timeout = '30s';
SET statement_timeout = '10s';` },
    tradeoffs: {
      pros: ["Non-blocking concurrent reads and writes."],
      cons: ["Update-heavy tables accumulate dead tuples and rely on healthy `autovacuum`."],
      pitfalls: ["Leaving `idle in transaction` connections open while calling external APIs."]
    },
    interviewQA: [
      { q: "How does PostgreSQL's MVCC prevent readers from blocking writers?", a: "Each transaction reads a consistent snapshot of row tuple versions (`xmin`/`xmax`) rather than taking read locks on live rows." }
    ]
  },

  "read replicas": {
    title: "Read Replicas",
    tagline: "Scaling read-heavy dashboards, analytics, and vector searches across asynchronous follower replicas.",
    diagramType: "default",
    intuition: "If 90% of your DB load is `SELECT` queries, send those to read replicas so the Primary stays fast for writes.",
    howItWorks: [
      "Primary streams WAL (Write-Ahead Log) continuously to one or more Read Replicas.",
      "Route read-only analytics/reporting queries to replica connection pools.",
      "Keep critical read-after-write flows on the Primary."
    ],
    deepDive: `Always monitor \`replication_lag_bytes\` / \`pg_last_xact_replay_timestamp()\`. If lag spikes > 5s, circuit-break or warn.`,
    codeExample: { language: "python", title: "Primary vs Replica Routing", code: `await primary_db.execute("INSERT INTO runs ...")
rows = await replica_db.fetch("SELECT * FROM daily_usage_stats")` },
    tradeoffs: {
      pros: ["Linear read scaling and isolates heavy analytics from OLTP writes."],
      cons: ["Replication lag causes eventual consistency on replicas."],
      pitfalls: ["Reading immediately after writing from a replica and getting 404 Not Found."]
    },
    interviewQA: [
      { q: "Which queries should NEVER go to an asynchronous read replica?", a: "Immediate read-after-write flows (e.g., loading a newly created checkout/auth record) and transactional state checks like quota deduction." }
    ]
  },

  "partitioning": {
    title: "Table Partitioning",
    tagline: "Splitting massive tables (logs, traces, embeddings) by time or `tenant_id` so queries and drops stay fast.",
    diagramType: "default",
    intuition: "Deleting 100M old trace rows with `DELETE FROM traces WHERE ts < ...` chokes Postgres. With monthly partitions, dropping last quarter is `DROP TABLE traces_2026_01`—instant in 10ms!",
    howItWorks: [
      "Declare `PARTITION BY RANGE (created_at)` or `PARTITION BY LIST (tenant_id)`.",
      "Query planner uses **partition pruning** to scan only matching partitions.",
      "Drop expired time partitions cleanly with zero vacuum bloat."
    ],
    deepDive: `In multi-tenant pgvector, partitioning (or clustering) by \`tenant_id\` or \`created_at\` keeps active HNSW indexes hot in RAM.`,
    codeExample: { language: "sql", title: "Time-Range Partitioned Traces Table", code: `CREATE TABLE llm_traces (
  id UUID, created_at TIMESTAMPTZ NOT NULL, payload JSONB
) PARTITION BY RANGE (created_at);` },
    tradeoffs: {
      pros: ["Instant retention drops, smaller per-partition indexes, partition pruning."],
      cons: ["Unique/Primary keys must include the partition key (`created_at`)."],
      pitfalls: ["Querying without the partition key in `WHERE`, forcing Postgres to scan all 36 partitions."]
    },
    interviewQA: [
      { q: "Why is time-range partitioning far better than `DELETE` for expiring old LLM trace logs?", a: "`DROP TABLE old_partition` frees disk space instantaneously with zero WAL/vacuum overhead, whereas `DELETE` creates millions of dead tuples." }
    ]
  },

  "connection pooling": {
    title: "Database Connection Pooling",
    tagline: "Multiplexing app workers onto a bounded pool of Postgres backend connections via `asyncpg` and `PgBouncer`.",
    diagramType: "default",
    intuition: "Each Postgres connection costs ~5–10MB RAM and process scheduling overhead. Pooling keeps 500 app workers happily sharing 40 DB connections.",
    howItWorks: [
      "App-level pool reuses connections across requests within one pod.",
      "PgBouncer (transaction pooling) returns a server connection to the pool immediately when `COMMIT` finishes."
    ],
    deepDive: `Remember: in PgBouncer \`transaction\` mode, disable \`prepared_statements\` (\`statement_cache_size=0\` in asyncpg) unless PgBouncer ≥ 1.21 protocol-level prepared statement support is enabled.`,
    codeExample: { language: "python", title: "asyncpg with PgBouncer Transaction Mode", code: `pool = await asyncpg.create_pool(DSN, max_size=10, statement_cache_size=0)` },
    tradeoffs: {
      pros: ["Prevents `too many clients` errors during pod autoscaling."],
      cons: ["Requires disabling session-scoped state across transactions."],
      pitfalls: ["Leaving `statement_cache_size` enabled with older PgBouncer transaction pooling, causing `prepared statement does not exist` errors."]
    },
    interviewQA: [
      { q: "What is the difference between PgBouncer Session Pooling and Transaction Pooling?", a: "Session pooling holds a DB connection for the entire client session; Transaction pooling only assigns a DB connection for the duration of a single transaction, achieving much higher multiplexing." }
    ]
  },

  "redis caching": {
    title: "Redis Caching",
    tagline: "Offloading hot reads, session state, and rate-limit counters to in-memory Redis for sub-millisecond speed.",
    diagramType: "default",
    intuition: "If 10,000 requests/sec ask for the same tenant config or FAQ answer, hitting Redis takes 0.5ms instead of hammering Postgres.",
    howItWorks: [
      "Cache-Aside: App checks Redis → on miss, reads DB and writes Redis with TTL.",
      "Write-Through / Invalidation: Delete or version cache key on DB update."
    ],
    deepDive: `Always set \`maxmemory-policy allkeys-lru\` (or \`volatile-lru\`) on cache-only Redis instances so they evict old keys cleanly instead of crashing writes when RAM fills.`,
    codeExample: { language: "python", title: "Cache-Aside with JSON Serialization", code: `if (hit := await redis.get(key)): return json.loads(hit)
data = await db.fetch_config(tenant_id)
await redis.setex(key, 300, json.dumps(data))` },
    tradeoffs: {
      pros: ["Sub-ms read latency; shields primary DB from read spikes."],
      cons: ["Stale data window during TTL; RAM cost."],
      pitfalls: ["Using the same Redis instance for both volatile cache (`allkeys-lru`) and durable queues (eviction deletes jobs!)."]
    },
    interviewQA: [
      { q: "Why shouldn't you run a volatile cache and a durable job queue on the same Redis instance?", a: "If cache hits `maxmemory` with `allkeys-lru`, Redis can evict queued jobs; conversely, `noeviction` for queues causes cache writes to fail." }
    ]
  },

  "cache stampede": {
    title: "Cache Stampede",
    tagline: "When a hot cache key expires and hundreds of concurrent requests simultaneously miss and overwhelm the DB/LLM.",
    diagramType: "distributed-resilience",
    intuition: "Imagine 500 people waiting at a locked store door; the second it opens, everyone rushes the single cashier at once. Request coalescing sends 1 person in and shares the answer.",
    howItWorks: [
      "Singleflight / Lock: Only 1 worker recomputes the expired key while others wait briefly or read stale.",
      "Stale-While-Revalidate: Serve slightly stale value immediately while refreshing asynchronously in the background.",
      "Jittered TTL: Add random ±15% to TTLs."
    ],
    deepDive: `For expensive LLM/RAG caches, a cache stampede doesn't just hurt Postgres—it can trigger 500 duplicate LLM API calls! Singleflight coalescing is huge here.`,
    codeExample: { language: "python", title: "Jittered Cache TTL", code: `ttl = int(base_ttl * random.uniform(0.85, 1.15))` },
    tradeoffs: {
      pros: ["Protects DB and LLM budgets during hot-key expiry."],
      cons: ["Singleflight adds slight coordination logic."],
      pitfalls: ["Setting identical fixed TTLs (e.g., `3600`) across 10,000 keys warmed at boot—they all expire together!"]
    },
    interviewQA: [
      { q: "Name three techniques to prevent a Cache Stampede.", a: "1) Request coalescing / singleflight locking, 2) Stale-while-revalidate (background refresh before expiry), and 3) Jittered TTLs." }
    ]
  },

  "event sourcing concepts": {
    title: "Event Sourcing Concepts",
    tagline: "Storing every state change as an immutable sequence of domain events rather than overwriting current state in place.",
    diagramType: "default",
    intuition: "A bank doesn't just store `balance = $500`—it stores every deposit and withdrawal event, and your balance is the sum! You get a complete audit log and time-travel for free.",
    howItWorks: [
      "Append immutable events (`RunStarted`, `ToolCalled`, `ApprovalGranted`) to an event store.",
      "Reconstruct current state by replaying events (with periodic snapshots for speed)."
    ],
    deepDive: `LangGraph checkpoints and agent trajectory logs are closely related to event sourcing: full auditability and replay, though full event sourcing adds schema-evolution complexity so use it selectively where audit/replay is core.`,
    codeExample: { language: "json", title: "Immutable Event Stream", code: `[
  {"seq": 1, "type": "RunStarted", "user": "u1"},
  {"seq": 2, "type": "ToolCalled", "tool": "search"},
  {"seq": 3, "type": "RunCompleted", "tokens": 840}
]` },
    tradeoffs: {
      pros: ["Complete audit trail, temporal queries, deterministic state replay."],
      cons: ["Event schema versioning and GDPR deletion ('crypto-shredding') are harder."],
      pitfalls: ["Adopting full event sourcing for simple CRUD tables that don't need it."]
    },
    interviewQA: [
      { q: "How do you handle GDPR 'right to be forgotten' in an immutable Event Sourcing log?", a: "Use crypto-shredding: encrypt PII fields per user with a user-specific key in a KMS/key table, and delete that user's encryption key on erasure request." }
    ]
  },

  "cqrs trade-offs": {
    title: "CQRS (Command Query Responsibility Segregation)",
    tagline: "Separating write models (normalized commands) from read models (denormalized, indexed projections).",
    diagramType: "default",
    intuition: "Writing an agent run needs strict ACID normalization; displaying a dashboard of 1M runs needs fast pre-aggregated views or ElasticSearch/ClickHouse. CQRS separates the two.",
    howItWorks: [
      "Commands mutate the write store (Postgres) and emit events.",
      "Projectors asynchronously update optimized read views (materialized views, Redis, Elasticsearch, ClickHouse)."
    ],
    deepDive: `You don't need Kafka + two databases to do CQRS—even a Postgres read replica or materialized view fed by your write model is lightweight CQRS.`,
    codeExample: { language: "text", title: "CQRS Flow", code: `Write Path: POST /runs -> Postgres (ACID) -> Outbox/Event
Read Path : Projector -> ClickHouse / Materialized View -> GET /analytics` },
    tradeoffs: {
      pros: ["Independent scaling and optimal data shapes for reads vs writes."],
      cons: ["Eventual consistency lag between write and read view; extra operational moving parts."],
      pitfalls: ["Using CQRS on simple CRUD where a single Postgres table + index is plenty."]
    },
    interviewQA: [
      { q: "What is the main user-facing trade-off introduced by asynchronous CQRS?", a: "Eventual consistency between the write model and read model—the UI must handle brief lag after a write (e.g., optimistic UI updates)." }
    ]
  },

  "data retention": {
    title: "Data Retention & Lifecycle",
    tagline: "Automated TTL, archival to cold object storage (S3), and compliant deletion of prompts, traces, and embeddings.",
    diagramType: "default",
    intuition: "Storing every raw prompt and trace forever explodes storage bills and compliance liability. Define explicit retention tiers (hot 30d → cold S3 1yr → purge).",
    howItWorks: [
      "Classify data tiers (operational traces: 14–30d, audit logs: 1–7yr, user docs: until deleted).",
      "Automate deletion via time-partition drops, Redis TTLs, and S3 Lifecycle rules."
    ],
    deepDive: `Remember to cascade deletions to **derived data**: when a user deletes a document, delete its chunks from pgvector/Qdrant AND invalidate related caches!`,
    codeExample: { language: "text", title: "3-Tier Retention Policy", code: `Hot (Postgres/Trace UI): 30 days -> Archive (S3 Parquet): 1 year -> Purge` },
    tradeoffs: {
      pros: ["Controls storage costs and minimizes breach/GDPR liability."],
      cons: ["Requires cascading deletes across primary DB, vector store, and caches."],
      pitfalls: ["Deleting a file from S3/Postgres while leaving its chunks searchable in the vector DB!"]
    },
    interviewQA: [
      { q: "When a customer deletes a document or account, what derived stores must also be purged?", a: "Vector DB chunks, BM25/full-text indexes, semantic/exact caches, extracted long-term memories, and scheduled backups/logs per policy." }
    ]
  },

  // === p4-t7: Performance, scalability and capacity ===
  "horizontal scaling": {
    title: "Horizontal Scaling",
    tagline: "Adding more stateless worker/API instances behind a load balancer rather than just buying a bigger single machine.",
    diagramType: "default",
    intuition: "One giant server has a ceiling and a single point of failure. Ten stateless pods scale smoothly and survive losing a node.",
    howItWorks: [
      "Keep API and worker pods **stateless** (store sessions/checkpoints in Redis/Postgres).",
      "Scale pods horizontally via Kubernetes HPA based on CPU, queue depth, or in-flight requests."
    ],
    deepDive: `Remember: stateless API pods scale horizontally effortlessly, which just shifts the bottleneck to stateful layers (Postgres connections, LLM rate limits, GPU VRAM)!`,
    codeExample: { language: "text", title: "Stateless Horizontal Scaling", code: `Load Balancer -> [Pod 1, Pod 2, ..., Pod N] -> Shared (PgBouncer/Postgres + Redis)` },
    tradeoffs: {
      pros: ["High availability, zero-downtime rolling updates, elastic capacity."],
      cons: ["Exposes downstream bottlenecks (DB connections, upstream TPM quotas)."],
      pitfalls: ["Storing user session state or LangGraph `MemorySaver` in pod RAM, breaking multi-pod routing."]
    },
    interviewQA: [
      { q: "What usually breaks first when you horizontally scale a stateless FastAPI service from 2 pods to 50 pods?", a: "Database `max_connections` exhaustion (solved with PgBouncer) and upstream LLM API RPM/TPM rate limits." }
    ]
  },

  "queues": {
    title: "Work Queues (Load Leveling)",
    tagline: "Buffering bursty ingestion and long-running agent tasks in durable queues (Redis/SQS/Kafka) for steady worker consumption.",
    diagramType: "default",
    intuition: "If 1,000 PDFs are uploaded at 9:00 AM, a queue absorbs the spike instantly and lets 20 workers chew through them steadily without crashing.",
    howItWorks: [
      "API validates request, enqueues job ID, returns `202 Accepted`.",
      "Workers pull jobs with visibility timeout/ack, process, and update DB status."
    ],
    deepDive: `Queues enable **queue-depth autoscaling**: spin up extra GPU/ingestion workers when queue lag > 100 jobs, and scale down to 1 overnight.`,
    codeExample: { language: "text", title: "Queue-Based Load Leveling", code: `Bursty Uploads (1000/min) -> [Durable Queue] -> Steady Workers (50/min)` },
    tradeoffs: {
      pros: ["Absorbs spikes, protects downstream APIs, enables retries & DLQs."],
      cons: ["Adds async state management and queue monitoring."],
      pitfalls: ["Passing huge 20MB file payloads *inside* the queue message instead of storing in S3 and passing the S3 URI."]
    },
    interviewQA: [
      { q: "Why should queue messages carry S3/DB references instead of large raw file payloads?", a: "Message brokers have small payload limits (e.g., 256KB in SQS, 1MB default in Kafka) and large blobs bloat broker RAM/disk and slow down rebalancing." }
    ]
  },

  "throughput": {
    title: "Throughput (RPS & Tokens/sec)",
    tagline: "Measuring system capacity in Requests Per Second (RPS) or Output Tokens Per Second (tok/s).",
    diagramType: "default",
    intuition: "Latency is how fast *one* request finishes; throughput is how many requests the system finishes *per second*.",
    howItWorks: [
      "Compute concurrency via Little's Law: `Concurrency = Throughput × Latency`.",
      "For LLM serving, measure both **System Throughput** (total tok/s across all users) and **Per-User Speed** (tok/s per stream)."
    ],
    deepDive: `Little's Law is pure gold for capacity planning: if you serve 50 RPS and each RAG request takes 2.0 seconds, you MUST support \`50 × 2 = 100\` concurrent in-flight requests!`,
    codeExample: { language: "text", title: "Little's Law Capacity Check", code: `L (Concurrency) = λ (50 req/s) × W (2.0 s latency) = 100 concurrent connections` },
    tradeoffs: {
      pros: ["Batching boosts system throughput dramatically."],
      cons: ["Large batches can hurt individual request latency (throughput vs latency trade-off)."],
      pitfalls: ["Confusing single-user latency with system throughput under concurrency."]
    },
    interviewQA: [
      { q: "Using Little's Law, how many concurrent requests must your server hold if traffic is 40 RPS and average LLM latency is 3 seconds?", a: "`40 × 3 = 120` concurrent in-flight requests—meaning your async event loop, HTTP client pool, and worker slots must comfortably exceed 120." }
    ]
  },

  "p50/p95/p99 latency": {
    title: "p50 / p95 / p99 Latency",
    tagline: "Percentile latency metrics capturing typical experience (p50) and tail latency (p95/p99) that averages hide.",
    diagramType: "default",
    intuition: "If 99 users wait 100ms and 1 user waits 10 seconds, the *average* is 199ms—looks fine, right? Except your busiest power users are hitting 10-second stalls! Percentiles expose the tail.",
    howItWorks: [
      "p50 (median): Half of requests are faster, half slower.",
      "p95 / p99: 95% or 99% of requests finish within this bound.",
      "Track TTFT (Time To First Token) and Total Generation Time separately for streaming."
    ],
    deepDive: `Tail latency amplifies in fan-out calls: if a page makes 10 parallel RPCs each with 99% chance of <100ms, the chance *all 10* finish in <100ms is \`0.99¹⁰ ≈ 90.4%\`!`,
    codeExample: { language: "text", title: "Why Averages Lie", code: `9 requests @ 100ms + 1 request @ 5000ms -> Avg = 590ms, p90 = 5000ms!` },
    tradeoffs: {
      pros: ["Accurately reflects worst-case user experience and SLO compliance."],
      cons: ["Cannot average percentiles across pods—must aggregate raw histograms (Prometheus HDR/buckets)."],
      pitfalls: ["Averaging `p99` values across 10 servers (mathematically invalid—use histogram buckets!)."]
    },
    interviewQA: [
      { q: "Why is it mathematically wrong to average p99 latencies across multiple pods?", a: "Percentiles are non-additive; you must merge underlying latency histograms (e.g., Prometheus `histogram_quantile`) to compute the true fleet-wide p99." }
    ]
  },

  "load testing": {
    title: "Load Testing",
    tagline: "Simulating realistic concurrent traffic (Locust / k6) to find breaking points and tail latency before users do.",
    diagramType: "default",
    intuition: "Testing with 1 user on localhost tells you nothing about connection pool exhaustion, GC pauses, or vLLM KV-cache preemption at 200 concurrent users.",
    howItWorks: [
      "Use `k6` or `Locust` with realistic prompt-length distributions and arrival rates (open-model arrival rate, not just closed-loop!).",
      "Run baseline, stress (find breaking point), and soak (find memory leaks over 2+ hours) tests."
    ],
    deepDive: `Always measure **open-loop** arrival rates (e.g., 20 new requests/sec regardless of response time) to avoid 'coordinated omission' where slow responses artificially slow down the test generator!`,
    codeExample: { language: "javascript", title: "k6 Load Test Scenario", code: `export const options = {
  scenarios: { steady: { executor: "constant-arrival-rate", rate: 20, duration: "5m", preAllocatedVUs: 100 } }
};` },
    tradeoffs: {
      pros: ["Reveals connection leaks, OOMs, and GPU queueing bottlenecks pre-launch."],
      cons: ["Load testing against paid external LLM APIs costs money (use mock/replay or dedicated staging models)."],
      pitfalls: ["Testing with identical 5-word prompts (hits prefix cache 100% and fakes unrealistic speed!)."]
    },
    interviewQA: [
      { q: "Why do identical prompts in an LLM load test produce misleadingly fast benchmarks?", a: "Prefix caching and semantic caches serve 99% cache hits after the first request, hiding true prefill compute and KV-cache VRAM pressure." }
    ]
  },

  "bottleneck analysis": {
    title: "Bottleneck Analysis",
    tagline: "Systematically locating the single slowest/most-saturated resource (CPU, GPU VRAM, I/O, DB locks, external quota).",
    diagramType: "default",
    intuition: "Speeding up a 10ms Python function when a 2,000ms vector query or LLM prefill is the bottleneck saves 0.5%. Always optimize the #1 bottleneck first.",
    howItWorks: [
      "Inspect distributed trace waterfalls to see which span eats the most wall-clock time.",
      "Check USE metrics (Utilization, Saturation, Errors) on CPU, RAM, Disk I/O, Network, GPU, and DB pools."
    ],
    deepDive: `In RAG: usually Reranker or LLM TTFT/decode dominates, not vector search (which is <15ms). In vLLM: Prefill is compute-bound; Decode is memory-bandwidth-bound.`,
    codeExample: { language: "text", title: "Trace Waterfall Breakdown", code: `Total: 1,400ms = Auth(5ms) + Embed(25ms) + HybridSearch(18ms) + Rerank(80ms) + LLM(1,272ms)` },
    tradeoffs: {
      pros: ["Focuses engineering time on changes that actually move p95 latency."],
      cons: ["Fixing Bottleneck #1 immediately reveals Bottleneck #2 (iterative process)."],
      pitfalls: ["Micro-optimizing code before looking at a trace waterfall."]
    },
    interviewQA: [
      { q: "In a typical 1.5s RAG request, where does 80%+ of the latency usually go?", a: "LLM generation (prefill + autoregressive decode) and occasionally cross-encoder reranking or sequential multi-query LLM rewrites—rarely the vector DB lookup itself." }
    ]
  },

  "capacity planning": {
    title: "Capacity Planning",
    tagline: "Forecasting compute, GPU VRAM, DB storage, and API quota needed for projected traffic growth.",
    diagramType: "default",
    intuition: "Capacity planning answers: 'If we onboard 50,000 new users next month, how many H100 GPUs, Postgres GBs, and OpenAI TPM quota do we need—and what will it cost?'",
    howItWorks: [
      "Model peak RPS (often 3–5× average RPS) and average input/output tokens per request.",
      "Calculate concurrency (Little's Law), GPU VRAM (weights + KV cache per concurrent user), and vector RAM.",
      "Maintain 30–40% headroom for spikes and AZ failover."
    ],
    deepDive: `Always size for **N-1 redundancy** (e.g., if one availability zone or GPU node dies, the remaining nodes still handle peak load).`,
    codeExample: { language: "text", title: "Quick Peak Capacity Sizing", code: `Daily Requests: 1M -> Avg RPS: ~11.6 -> Peak (4x): ~46 RPS
@ 2s avg latency -> ~92 concurrent streams -> Size for ~130 slots (headroom)` },
    tradeoffs: {
      pros: ["Prevents surprise outages during launches and controls cloud spend."],
      cons: ["Forecasts drift as prompt sizes and user behavior evolve—revisit monthly."],
      pitfalls: ["Sizing infrastructure for 24-hour *average* traffic instead of peak business-hour bursts."]
    },
    interviewQA: [
      { q: "Why should capacity planning size for peak RPS rather than 24-hour average RPS?", a: "Traffic is heavily skewed toward peak business hours and bursts; sizing for the daily average guarantees outages every afternoon." }
    ]
  },

  "autoscaling signals and resource isolation": {
    title: "Autoscaling Signals & Resource Isolation",
    tagline: "Scaling pods/GPUs on true saturation signals (queue depth, in-flight requests, GPU KV-cache) rather than lagging CPU%.",
    diagramType: "default",
    intuition: "An async FastAPI pod waiting on 500 OpenAI streams sits at 8% CPU! If you autoscale on 70% CPU, it will *never* scale up. Scale on in-flight requests or queue depth instead.",
    howItWorks: [
      "I/O-bound APIs: Scale on active in-flight requests per pod or HTTP latency.",
      "Async Workers: Scale on queue depth / consumer lag (KEDA).",
      "GPU Inference (vLLM): Scale on KV-cache utilization % and waiting request queue."
    ],
    deepDive: `Set \`minReplicas >= 2\` across multiple AZs for high availability and configure \`stabilizationWindowSeconds\` on scale-down so pods don't flap.`,
    codeExample: { language: "yaml", title: "KEDA Queue-Depth Scaling Concept", code: `triggers:
  - type: kafka
    metadata: { topic: "doc.ingest", lagThreshold: "50" }` },
    tradeoffs: {
      pros: ["Scales accurately before queues back up; avoids wasted idle pods."],
      cons: ["GPU pods have 30–120s cold starts (weights download/load)—scale up early!"],
      pitfalls: ["Autoscaling an I/O-bound LLM proxy solely on CPU%."]
    },
    interviewQA: [
      { q: "Why is CPU utilization a poor autoscaling metric for both FastAPI LLM proxies and vLLM GPU servers?", a: "FastAPI proxies spend time waiting on network I/O (low CPU), while GPU servers bottleneck on VRAM/KV-cache and tensor cores (also not reflected in host CPU%). Scale on in-flight requests, queue depth, or KV-cache usage." }
    ]
  },

  // === p4-t8: System design mastery ===
  "requirements": {
    title: "System Design Requirements (Functional & Non-Functional)",
    tagline: "Clarifying exact scope, scale, latency SLOs, consistency, cost, and compliance constraints before designing.",
    diagramType: "default",
    intuition: "Designing a 10-user internal doc bot and a 10M-user multi-tenant enterprise platform are completely different architectures. Always nail requirements in the first 5 minutes.",
    howItWorks: [
      "Functional: Core user flows, modalities, tools, citations, HITL.",
      "Non-Functional: QPS, p95 TTFT/latency, availability SLO (99.9%), data freshness, tenant isolation, compliance (SOC2/GDPR), budget."
    ],
    deepDive: `In interviews and real Architecture Design Docs (ADRs), explicitly writing down **out-of-scope** items prevents scope creep.`,
    codeExample: { language: "text", title: "5-Minute Requirements Checklist", code: `Scale: 50 peak RPS, 10M chunks | SLO: p95 TTFT < 800ms, 99.9% avail
Freshness: < 5 min | Security: Strict tenant ACLs, no PII in logs` },
    tradeoffs: {
      pros: ["Prevents over-engineering or under-sizing the architecture."],
      cons: ["Takes discipline not to jump straight into drawing boxes."],
      pitfalls: ["Designing a complex distributed system without asking QPS, corpus size, or latency targets."]
    },
    interviewQA: [
      { q: "What are the top 4 non-functional numbers to clarify before designing an AI system?", a: "Peak QPS/concurrency, corpus size & freshness SLO, latency SLO (TTFT & total), and security/tenancy/compliance requirements." }
    ]
  },

  "apis": {
    title: "System Design APIs",
    tagline: "Defining clean external/internal API contracts, streaming endpoints, async job endpoints, and pagination/idempotency.",
    diagramType: "default",
    intuition: "APIs are the skeleton of your system design—showing how clients submit work, stream tokens, approve HITL actions, and check status.",
    howItWorks: [
      "Sync/Streaming: `POST /v1/chat/completions` (SSE).",
      "Async Jobs: `POST /v1/runs` (`202 Accepted` + `Idempotency-Key`) + `GET /v1/runs/{id}`.",
      "HITL: `POST /v1/runs/{id}/approve`."
    ],
    deepDive: `Always include auth headers, pagination cursors, and error/rate-limit responses in your API contract.`,
    codeExample: { language: "text", title: "Core AI Platform Endpoints", code: `POST /v1/documents          (async ingest -> 202)
POST /v1/chat/stream        (SSE token + citation stream)
POST /v1/runs/{id}/resume   (HITL approval resumption)` },
    tradeoffs: {
      pros: ["Makes data flow and sync-vs-async boundaries crystal clear."],
      cons: ["Needs versioning once external clients adopt it."],
      pitfalls: ["Forgetting idempotency keys or async status endpoints on long-running jobs."]
    },
    interviewQA: [
      { q: "How do you design APIs for an agent that might pause for human approval?", a: "Support streaming or async run creation returning a `run_id`, emit an `awaiting_approval` status with an action preview, and expose `POST /runs/{id}/resume` with auth + idempotency." }
    ]
  },

  "data model": {
    title: "System Design Data Model",
    tagline: "Choosing the right stores (Postgres, pgvector/Qdrant, Redis, S3, Kafka) and designing core schemas & indexes.",
    diagramType: "default",
    intuition: "Your data model decides whether queries are 5ms or 5 seconds, and whether tenant isolation is airtight or leaky.",
    howItWorks: [
      "Relational state (`tenants`, `users`, `documents`, `runs`, `audit_logs`) in Postgres.",
      "Raw files/artifacts in S3/Object Storage.",
      "Embeddings + BM25 in pgvector/Qdrant with `tenant_id` & `acl` metadata.",
      "Ephemeral cache/rate-limits in Redis."
    ],
    deepDive: `Explicitly justify **why** each store is chosen and how data stays consistent across them (e.g., Transactional Outbox).`,
    codeExample: { language: "text", title: "Polyglot Persistence Map", code: `S3 (Raw Docs) + Postgres (Metadata/State/Audit) + pgvector/Qdrant (Chunks) + Redis (Cache/Limits)` },
    tradeoffs: {
      pros: ["Right tool for each access pattern (ACID vs ANN vs sub-ms cache)."],
      cons: ["More stores = more operational/consistency overhead."],
      pitfalls: ["Storing 50MB PDFs inside Postgres `BYTEA` columns instead of S3."]
    },
    interviewQA: [
      { q: "Why store raw uploaded PDFs in S3/Object Storage instead of Postgres?", a: "Object storage is ~10× cheaper per GB, scales infinitely, supports presigned direct uploads, and keeps Postgres small so backups and buffer caches stay fast." }
    ]
  },

  "component diagram": {
    title: "Component Diagram",
    tagline: "Mapping services, queues, databases, caches, and external LLM/tool boundaries into a clear architecture.",
    diagramType: "default",
    intuition: "A clean component diagram separates the **Online Query Path** (low-latency), **Offline Ingestion Path** (async/throughput), and **Control/Observability Plane**.",
    howItWorks: [
      "Draw Client → Edge/API Gateway → Online Service (RAG/Agent) → Model Gateway → LLM.",
      "Draw Async Ingestion: Upload → S3 → Queue → Workers → Vector/DB.",
      "Show Observability/Eval sidecar (OTel traces, audit logs)."
    ],
    deepDive: `Separating the Online Query Path from Offline Ingestion ensures a 10,000-page PDF upload never degrades live chat latency.`,
    codeExample: { language: "text", title: "3-Plane AI Architecture", code: `1. Online Path: Gateway -> Agent/RAG API -> Model Gateway -> LLM
2. Async Path : S3 -> Kafka -> Ingestion Workers -> Vector/SQL
3. Governance : OTel Collector -> Traces/Evals + Policy/Audit` },
    tradeoffs: {
      pros: ["Clarifies blast radius, scaling units, and data flow at a glance."],
      cons: ["Boxes without traffic/failure annotations hide real bottlenecks."],
      pitfalls: ["Drawing a spaghetti diagram where every box talks synchronously to every other box."]
    },
    interviewQA: [
      { q: "Why should the Ingestion Pipeline be decoupled from the Online Query Service?", a: "Ingestion is bursty, CPU/OCR-heavy, and latency-tolerant; isolating it via queues prevents bulk uploads from starving interactive user queries." }
    ]
  },

  "sequence flows": {
    title: "Sequence Flows",
    tagline: "Tracing step-by-step chronological interactions across components for happy paths, tool calls, and failures.",
    diagramType: "tool-calling",
    intuition: "A component diagram shows *what* exists; a sequence flow shows *in what exact order* messages travel—catching hidden race conditions and latency hops.",
    howItWorks: [
      "Walk through end-to-end steps: Auth → Rate Limit → Cache Check → Hybrid Search → Rerank → LLM Stream → Async Trace/Memory.",
      "Trace failure/retry paths explicitly."
    ],
    deepDive: `Counting sequential network hops in a sequence flow immediately reveals opportunities to parallelize (e.g., running Auth/ACL fetch and Query Embedding concurrently).`,
    codeExample: { language: "text", title: "Parallelizing Independent Hops", code: `User Query -> [Embed Query || Fetch User ACLs] -> Filtered Hybrid Search -> Rerank -> Stream LLM` },
    tradeoffs: {
      pros: ["Exposes hidden serial latency and dual-write race conditions early."],
      cons: ["Takes extra effort to draw for every edge case."],
      pitfalls: ["Running independent steps sequentially (Embed → Wait → Fetch ACLs → Wait → Search)."]
    },
    interviewQA: [
      { q: "How do sequence flows help optimize p95 latency?", a: "They reveal sequential dependencies that can be run in parallel (like embedding the query concurrently with fetching user permissions/memory) or moved off the hot path (like async memory extraction)." }
    ]
  },

  "failure modes": {
    title: "System Failure Modes",
    tagline: "Proactively identifying what happens when any dependency crashes, slows down, or returns garbage.",
    diagramType: "distributed-resilience",
    intuition: "Staff engineers don't just design for sunny days—they walk every box on the diagram and ask: 'What happens when *this* box hangs for 30 seconds or drops packets?'",
    howItWorks: [
      "LLM Provider outage/429 → Circuit breaker + Model Gateway fallback + graceful snippet degradation.",
      "Vector DB slow/down → Timeout + BM25-only fallback or cached answers.",
      "Redis down → Fail-open rate limit with local limiter + bypass cache to DB.",
      "Worker crash mid-job → Lease expiry + idempotent retry + DLQ."
    ],
    deepDive: `Documenting failure modes + mitigations in your design doc before writing code is one of the highest-signal habits in Staff/Principal reviews.`,
    codeExample: { language: "text", title: "Component Failure Matrix", code: `LLM 429/5xx   -> Backoff+Jitter -> Fallback Provider -> Cached/Search Snippets
Redis Down    -> Bypass cache, local rate-limit fallback
Worker Crash  -> Checkpoint / Lease expiry -> Idempotent retry -> DLQ` },
    tradeoffs: {
      pros: ["Turns potential full outages into minor degraded modes."],
      cons: ["Fallback paths must be periodically tested (chaos/game days) or they rot."],
      pitfalls: ["Having a fallback provider configured that was never tested with your structured output schema."]
    },
    interviewQA: [
      { q: "What happens in your RAG system if Redis goes completely offline?", a: "Rate limiting degrades to per-pod in-memory limits (or fails open), caching is bypassed directly to Postgres/Vector DB with concurrency semaphores protecting DB load." }
    ]
  },

  "security boundaries": {
    title: "Security Boundaries",
    tagline: "Explicit trust zones separating untrusted internet/documents from internal services, tools, secrets, and tenant data.",
    diagramType: "security-guardrails",
    intuition: "Draw dashed red lines around trust zones: everything outside (user prompts, scraped web pages, uploaded PDFs) is untrusted; everything inside enforces AuthN/AuthZ and least privilege.",
    howItWorks: [
      "Edge boundary: TLS, OAuth2/JWT, WAF, payload limits.",
      "Data boundary: Mandatory `tenant_id` + ACL filtering in DB/Vector queries.",
      "Agent/Tool boundary: Sandboxed code execution (gVisor/Firecracker), least-privilege tool credentials, HITL for writes."
    ],
    deepDive: `In AI systems, **retrieved documents and tool outputs cross a trust boundary** back into the LLM prompt—mark them clearly as untrusted data!`,
    codeExample: { language: "text", title: "Trust Zones", code: `[Untrusted: User / Web / Docs] --(Sanitize+AuthN)--> [App + LLM] --(Least Priv + HITL)--> [Tools / DB]` },
    tradeoffs: {
      pros: ["Prevents lateral movement, SSRF, and cross-tenant data leaks."],
      cons: ["Sandboxing (e.g., Firecracker/E2B for code execution) adds latency and infra cost."],
      pitfalls: ["Running LLM-generated Python with `exec()` inside your main API container!"]
    },
    interviewQA: [
      { q: "How should you safely execute LLM-generated Python code for a data-analysis agent?", a: "Run it in an isolated, ephemeral microVM/container sandbox (e.g., Firecracker/gVisor/E2B) with no access to internal VPC metadata IPs, host filesystem, or production secrets, and strict CPU/RAM/time limits." }
    ]
  },

  "cost estimates and trade-off communication": {
    title: "Cost Estimates & Trade-Off Communication",
    tagline: "Back-of-the-envelope unit economics (tokens, GPUs, DB, egress) and articulating why Option A beats Option B.",
    diagramType: "default",
    intuition: "An architecture that works technically but costs \$12 per user/month on a \$10 subscription is a failed design. Always run quick math on tokens, storage, and compute—and explain trade-offs clearly.",
    howItWorks: [
      "Estimate monthly LLM cost: `requests/mo × (avg_in_tokens × $/1M_in + avg_out_tokens × $/1M_out)`.",
      "Compare self-hosted GPU (fixed hourly cost, needs high utilization) vs API (pay-per-token, elastic).",
      "Present trade-offs explicitly: 'We chose pgvector over Qdrant for ACID ACLs & ops simplicity; we'll revisit at 50M+ vectors.'"
    ],
    deepDive: `Staff-level communication formula: **Context → Options Considered → Trade-offs (Latency/Cost/Ops) → Decision & Revisit Trigger**.`,
    codeExample: { language: "text", title: "Back-of-the-Envelope LLM Cost Math", code: `1M req/mo × (3,000 in @ $0.50/1M + 400 out @ $1.50/1M)
= 1M × ($0.0015 + $0.0006) = $2,100 / month` },
    tradeoffs: {
      pros: ["Aligns engineering architecture with business ROI and avoids surprise cloud bills."],
      cons: ["Estimates depend on prompt/output length assumptions—monitor actuals post-launch."],
      pitfalls: ["Proposing a 70B self-hosted GPU cluster for 5,000 requests/day when a serverless API costs $20/month."]
    },
    interviewQA: [
      { q: "When is self-hosting an open-weights LLM cheaper than calling a hosted token API?", a: "When sustained GPU utilization is high (>40–60% 24/7) with predictable traffic, or when data residency/custom fine-tunes/latency SLAs require dedicated GPUs; for bursty or low-volume traffic, pay-per-token APIs win." }
    ]
  }
};
