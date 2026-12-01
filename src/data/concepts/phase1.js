export const PHASE_1_CONCEPTS = {
  // === p1-t1: Python for production systems ===
  "typing": {
    title: "Python Type Hints (Typing)",
    tagline: "Static type annotations that catch bugs before runtime and power IDE autocomplete and Pydantic validation.",
    diagramType: "default",
    intuition: "Python is dynamically typed at runtime, which makes prototyping fast—but refactoring a 50k-line codebase without types is scary. Type hints document exact contracts and let tools like mypy/pyright catch type mismatches before your code ever runs.",
    howItWorks: [
      "Annotate function parameters, return types, and variables (`def fetch(id: str) -> User | None:`).",
      "Use `typing` / built-in generics (`list[str]`, `dict[str, Any]`, `Protocol`, `TypedDict`, `Literal`).",
      "Run a static type checker (`mypy --strict` or `pyright`) in CI to verify consistency."
    ],
    deepDive: `Modern Python (3.10+) supports clean union syntax (\`str | None\`) and built-in generics (\`list[int]\`). Note that standard Python ignores type hints at runtime—use **Pydantic** or **beartype** when you need runtime enforcement at API/LLM boundaries.`,
    codeExample: {
      language: "python",
      title: "Protocols & Typed Interfaces",
      code: `from typing import Protocol

class Embedder(Protocol):
    def embed(self, text: str) -> list[float]: ...

def index_doc(text: str, embedder: Embedder) -> int:
    vec = embedder.embed(text)
    return len(vec)`
    },
    tradeoffs: {
      pros: ["Catches None-handling and contract bugs in CI; self-documents APIs."],
      cons: ["No runtime enforcement by itself; overly complex generics can hurt readability."],
      pitfalls: ["Using `Any` everywhere or forgetting `-> None` on functions."]
    },
    interviewQA: [
      { q: "Do Python type hints affect runtime performance or enforce types at runtime?", a: "No—CPython ignores annotations at runtime (aside from storing `__annotations__`). Static checkers like mypy/pyright verify them pre-runtime, while Pydantic uses them for runtime validation." }
    ]
  },

  "dataclasses": {
    title: "Dataclasses",
    tagline: "Zero-boilerplate Python classes for structured internal data with optional immutability and slots.",
    diagramType: "default",
    intuition: "Instead of passing around mystery dictionaries like `user['nmae']` (typo!) or writing 30 lines of `__init__`, `__repr__`, and `__eq__`, `@dataclass` generates them automatically from typed fields.",
    howItWorks: [
      "Decorate a class with `@dataclass(frozen=True, slots=True)`.",
      "Python auto-generates `__init__`, `__repr__`, and `__eq__` from field annotations.",
      "`frozen=True` makes instances immutable and hashable; `slots=True` cuts per-instance RAM."
    ],
    deepDive: `Use \`@dataclass\` for internal domain objects and high-throughput structs (fast, stdlib, zero overhead). Use **Pydantic** at untrusted external boundaries (HTTP JSON, env vars, LLM tool outputs) where parsing and coercion are required.`,
    codeExample: {
      language: "python",
      title: "Immutable Slotted Dataclass",
      code: `from dataclasses import dataclass, field

@dataclass(frozen=True, slots=True)
class Chunk:
    id: str
    text: str
    tags: tuple[str, ...] = field(default_factory=tuple)`
    },
    tradeoffs: {
      pros: ["Fast, built into stdlib, great memory efficiency with `slots=True`."],
      cons: ["Does NOT validate or coerce incoming untrusted types at runtime."],
      pitfalls: ["Using a mutable default like `tags: list = []` instead of `field(default_factory=list)`."]
    },
    interviewQA: [
      { q: "When should you choose `@dataclass` vs `Pydantic BaseModel`?", a: "Use `@dataclass(slots=True)` for trusted internal data structures where speed and low memory matter; use Pydantic at external boundaries (APIs, configs, LLM outputs) where runtime validation and JSON serialization are needed." }
    ]
  },

  "pydantic models": {
    title: "Pydantic Models",
    tagline: "Rust-powered runtime data validation, coercion, and JSON Schema generation for Python.",
    diagramType: "structured-outputs",
    intuition: "Pydantic is your bouncer at the door: whether data comes from an HTTP request, environment variables, or an LLM's JSON output, Pydantic verifies every field's type and constraints—or raises a clear ValidationError.",
    howItWorks: [
      "Subclass `BaseModel` and declare fields with Python type hints and `Field(...)` constraints.",
      "Call `Model.model_validate(data)` or `Model.model_validate_json(raw)`.",
      "Export `Model.model_json_schema()` directly to LLM Structured Outputs / OpenAPI."
    ],
    deepDive: `Pydantic v2's core is written in Rust (\`pydantic-core\`), making it 5–50× faster than v1. In AI engineering, Pydantic is everywhere: FastAPI request/response schemas, \`pydantic-settings\` for config, and LLM tool/structured-output contracts.`,
    codeExample: {
      language: "python",
      title: "Strict Boundary Validation",
      code: `from pydantic import BaseModel, Field

class SearchQuery(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    top_k: int = Field(default=5, ge=1, le=50)`
    },
    tradeoffs: {
      pros: ["Runtime safety, automatic JSON Schema export, FastAPI & LLM ecosystem standard."],
      cons: ["Slightly slower than raw dicts/dataclasses for millions of tiny internal objects."],
      pitfalls: ["Allowing implicit coercion (e.g., `'123'` → `123`) when `strict=True` was intended."]
    },
    interviewQA: [
      { q: "Why is Pydantic central to LLM engineering?", a: "It serves as the single source of truth for both generating the JSON Schema sent to the LLM's structured output / tool-calling API and validating the returned JSON in Python." }
    ]
  },

  "iterators and generators": {
    title: "Iterators & Generators",
    tagline: "Lazy, memory-constant (O(1)) streaming of sequences and LLM token streams via `yield`.",
    diagramType: "streaming",
    intuition: "Loading a 10 GB log file into a `list` crashes your server. A generator reads and yields one line at a time, keeping memory flat whether you process 10 lines or 10 million.",
    howItWorks: [
      "An Iterator implements `__iter__()` and `__next__()`, raising `StopIteration` when exhausted.",
      "A Generator function uses `yield` (or `async def` + `yield` for `AsyncGenerator`) to pause execution and resume on demand.",
      "Consume lazily with `for` loops, `async for`, or `itertools`."
    ],
    deepDive: `Generators are single-pass—once exhausted, iterating again yields nothing. In AI systems, \`AsyncGenerator\` is the backbone of token streaming (\`StreamingResponse\`), chunked document ingestion, and batched embedding pipelines.`,
    codeExample: {
      language: "python",
      title: "Memory-Safe Batched Document Generator",
      code: `def batched(iterable, size=64):
    batch = []
    for item in iterable:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch`
    },
    tradeoffs: {
      pros: ["O(1) memory footprint for huge datasets and real-time streaming."],
      cons: ["Single-use (cannot index `gen[5]` or rewind without converting to a list)."],
      pitfalls: ["Accidentally calling `list(generator)` on a 10M-row stream, defeating lazy evaluation."]
    },
    interviewQA: [
      { q: "How do generators differ from lists in memory and execution?", a: "Lists materialize all elements eagerly in RAM (O(N)); generators compute and yield one item lazily on each `next()` call (O(1) memory)." }
    ]
  },

  "decorators": {
    title: "Decorators",
    tagline: "Higher-order functions that wrap functions/methods to add cross-cutting behavior like retries, caching, or timing.",
    diagramType: "default",
    intuition: "A decorator is like gift-wrapping a function: you keep the core function clean while wrapping it with logging, auth checks, rate limiting, or retry logic.",
    howItWorks: [
      "Define a wrapper function taking `func` and returning an inner `*args, **kwargs` wrapper.",
      "Use `@functools.wraps(func)` so the wrapped function keeps its original `__name__` and docstring.",
      "Apply with `@my_decorator` above `def` or `async def`."
    ],
    deepDive: `Always remember async compatibility! A sync decorator wrapping an \`async def\` without \`await\` will break coroutines. Use \`asyncio.iscoroutinefunction\` or write explicit async wrappers.`,
    codeExample: {
      language: "python",
      title: "Async Timing Decorator with functools.wraps",
      code: `import functools, time

def timed_async(fn):
    @functools.wraps(fn)
    async def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        try:
            return await fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} took {(time.perf_counter()-t0)*1000:.1f}ms")
    return wrapper`
    },
    tradeoffs: {
      pros: ["Keeps business logic DRY and separates cross-cutting concerns (metrics, retries, auth)."],
      cons: ["Deeply stacked decorators can obscure stack traces and complicate unit testing."],
      pitfalls: ["Forgetting `@functools.wraps(fn)`, which breaks FastAPI/pytest signature inspection."]
    },
    interviewQA: [
      { q: "Why is `@functools.wraps(func)` important in production Python?", a: "It preserves the wrapped function's `__name__`, `__doc__`, and `__wrapped__` signature, which frameworks like FastAPI, Click, and pytest rely on." }
    ]
  },

  "context managers": {
    title: "Context Managers (`with` / `async with`)",
    tagline: "Deterministic resource acquisition and cleanup—ensuring DB connections, files, and locks are always released.",
    diagramType: "default",
    intuition: "Ever seen a server run out of database connections because an exception skipped `conn.close()`? Context managers guarantee cleanup runs even if an error crashes halfway through.",
    howItWorks: [
      "Implement `__enter__`/`__exit__` (or `__aenter__`/`__aexit__` for async), or use `@contextlib.contextmanager`.",
      "Setup runs before `yield`; cleanup runs inside a `finally:` block after `yield`.",
      "Use `contextlib.AsyncExitStack` when managing a dynamic number of resources."
    ],
    deepDive: `In AI backends, context managers manage HTTP client pools (\`httpx.AsyncClient\`), DB transactions, OpenTelemetry spans (\`with tracer.start_as_current_span(...)\`), and temporary GPU/distributed locks.`,
    codeExample: {
      language: "python",
      title: "Async Context Manager for Timed DB/Span Scope",
      code: `from contextlib import asynccontextmanager

@asynccontextmanager
async def db_session(pool):
    conn = await pool.acquire()
    try:
        yield conn
    finally:
        await pool.release(conn)`
    },
    tradeoffs: {
      pros: ["Eliminates resource leaks (sockets, file descriptors, locks) even on exceptions."],
      cons: ["Blocking I/O inside a sync `with` block inside an async function still blocks the event loop—use `async with`."],
      pitfalls: ["Forgetting `try...finally` around `yield` in `@contextmanager`, which skips cleanup when an exception is raised."]
    },
    interviewQA: [
      { q: "What happens if an exception is raised inside a `with` block?", a: "Python passes the exception type, value, and traceback to `__exit__`. Cleanup runs, and unless `__exit__` returns `True`, the exception propagates normally." }
    ]
  },

  "exceptions": {
    title: "Exceptions & Error Handling",
    tagline: "Explicit, typed exception hierarchies that separate retryable transient faults from permanent client bugs.",
    diagramType: "default",
    intuition: "Catching bare `except Exception: pass` hides outages until customers complain. Good exception design classifies errors clearly so retries, alerts, and HTTP status codes do the right thing.",
    howItWorks: [
      "Define domain base exceptions (e.g., `AppError`, `TransientUpstreamError`, `ValidationFailedError`).",
      "Catch specific exceptions at boundaries; never swallow errors silently.",
      "Preserve root causes using `raise NewError(...) from original_exc`."
    ],
    deepDive: `Never retry permanent 4xx errors (invalid API key, malformed JSON, context length exceeded). Only retry transient 429/5xx/timeout errors. Always log the full traceback with correlation IDs at the boundary.`,
    codeExample: {
      language: "python",
      title: "Chained Domain Exceptions",
      code: `class UpstreamRateLimitError(Exception):
    """Retryable upstream 429."""

try:
    call_llm()
except RateLimitError as exc:
    raise UpstreamRateLimitError("LLM quota hit") from exc`
    },
    tradeoffs: {
      pros: ["Clean separation of retryable vs fatal failures; clear stack traces."],
      cons: ["Overly deep exception hierarchies add boilerplate."],
      pitfalls: ["Catching `asyncio.CancelledError` in `except Exception:` (in Python 3.8+ it inherits from `BaseException`, not `Exception`, for good reason—never swallow it!)."]
    },
    interviewQA: [
      { q: "Why should you use `raise X from err` instead of `raise X` inside an except block?", a: "It sets `__cause__` explicitly, preserving the original traceback so debugging doesn't lose the root cause." }
    ]
  },

  "packaging": {
    title: "Python Packaging (`pyproject.toml`)",
    tagline: "Standardized project layout, metadata, and build configuration using `pyproject.toml`.",
    diagramType: "default",
    intuition: "Packaging turns a folder of loose `.py` scripts into a clean, installable module (`pip install -e .`) where imports work identically in tests, CLI scripts, and Docker containers.",
    howItWorks: [
      "Use `src/` layout (`src/my_app/__init__.py`) to prevent accidental imports of uninstalled local folders.",
      "Declare project metadata, dependencies, and tool configs (ruff, pytest, mypy) in `pyproject.toml`.",
      "Install in editable mode (`uv pip install -e .`) during local development."
    ],
    deepDive: `Using the \`src/\` layout ensures your tests import the *installed* package rather than whatever happens to sit in the current working directory—catching missing package data or broken imports before deployment.`,
    codeExample: {
      language: "toml",
      title: "Minimal Modern pyproject.toml",
      code: `[project]
name = "rag-service"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["fastapi>=0.115", "pydantic>=2.9"]`
    },
    tradeoffs: {
      pros: ["Reproducible imports across local dev, pytest, and Docker builds."],
      cons: ["Requires editable install or PYTHONPATH setup initially."],
      pitfalls: ["Relying on `sys.path.append('..')` hacks instead of proper packaging."]
    },
    interviewQA: [
      { q: "Why is the `src/` layout recommended over flat layout for Python packages?", a: "It forces tests to run against the installed package, preventing false passes caused by Python's implicit current-directory import behavior." }
    ]
  },

  "virtual environments": {
    title: "Virtual Environments",
    tagline: "Isolated Python interpreter and site-packages directories per project to prevent dependency conflicts.",
    diagramType: "default",
    intuition: "Project A needs Pydantic v1; Project B needs Pydantic v2. Installing both globally breaks one of them. Virtual environments give each project its own private sandbox.",
    howItWorks: [
      "Create an isolated `.venv` directory (`uv venv` or `python -m venv .venv`).",
      "Activate or invoke `.venv/bin/python` directly.",
      "Keep `.venv/` out of Git (`.gitignore`) and rebuild from lockfiles."
    ],
    deepDive: `In Docker containers, you can either install into a \`.venv\` in a builder stage and copy \`/app/.venv\` to a slim runtime image (multi-stage build), keeping final images small and clean.`,
    codeExample: {
      language: "bash",
      title: "Fast Environment Setup with uv",
      code: `uv venv .venv
source .venv/bin/activate
uv sync --frozen`
    },
    tradeoffs: {
      pros: ["Complete isolation from OS Python and other projects."],
      cons: ["Each venv duplicates packages on disk (though `uv` uses hardlinks/global cache)."],
      pitfalls: ["Running global `pytest` or `python` instead of `.venv/bin/pytest`, causing mysterious ModuleNotFoundError."]
    },
    interviewQA: [
      { q: "Why shouldn't you `pip install` into the system Python on Linux servers?", a: "It can conflict with OS package-manager Python tools and mix dependencies across services." }
    ]
  },

  "dependency management": {
    title: "Dependency Management & Lockfiles",
    tagline: "Pinning exact transitive package versions and hashes with tools like `uv` or `poetry` for deterministic builds.",
    diagramType: "default",
    intuition: "If `pyproject.toml` says `openai>=1.0`, a build today and a build next Tuesday might install different sub-dependencies and break in production. A lockfile freezes the exact dependency tree.",
    howItWorks: [
      "Declare top-level direct dependencies in `pyproject.toml`.",
      "Resolve and freeze all transitive dependencies + SHA256 hashes into `uv.lock` / `poetry.lock`.",
      "Use `uv sync --frozen` in CI and Docker so every environment runs bit-for-bit identical packages."
    ],
    deepDive: `In AI/ML projects, dependency trees (PyTorch, CUDA, transformers, numpy) are huge and fragile. Lockfiles + hash verification protect against both accidental breaking minor releases and supply-chain attacks.`,
    codeExample: {
      language: "bash",
      title: "Reproducible Lockfile Workflow",
      code: `uv lock              # resolve & update uv.lock
uv sync --frozen     # install exact locked versions in CI/Docker`
    },
    tradeoffs: {
      pros: ["100% reproducible builds across laptops, CI, and production."],
      cons: ["Requires periodic `uv lock --upgrade` maintenance for security patches."],
      pitfalls: ["Committing `pip freeze > requirements.txt` with unpinned or OS-specific packages without separating direct vs transitive deps."]
    },
    interviewQA: [
      { q: "What is the difference between `pyproject.toml` and a lockfile like `uv.lock`?", a: "`pyproject.toml` specifies human-authored direct dependencies and version ranges; the lockfile records the exact resolved versions and hashes of all direct and transitive dependencies for reproducible builds." }
    ]
  },

  "profiling and memory basics": {
    title: "Profiling & Memory Basics",
    tagline: "Measuring CPU hotspots, memory allocations, and event-loop stalls instead of guessing where code is slow.",
    diagramType: "default",
    intuition: "Developers are famously bad at guessing bottlenecks. Profiling shows you the exact line eating 80% of CPU or leaking 2 GB of RAM.",
    howItWorks: [
      "CPU profiling: Use `cProfile` / `py-spy` (sampling profiler safe for production) to generate flamegraphs.",
      "Memory profiling: Use `tracemalloc` or `memray` to find growing allocations and reference cycles.",
      "Async profiling: Check for accidental blocking calls stalling the asyncio event loop."
    ],
    deepDive: `Common AI backend memory leaks: holding onto full request/response tensors, unbounded in-memory LRU caches without \`maxsize\`, or accumulating LangChain/trace objects in global lists. CPython uses reference counting + a cyclic garbage collector.`,
    codeExample: {
      language: "python",
      title: "Tracking Peak Memory with tracemalloc",
      code: `import tracemalloc
tracemalloc.start()
# ... run ingestion / chunking ...
current, peak = tracemalloc.get_traced_memory()
print(f"Current: {current/1e6:.1f}MB, Peak: {peak/1e6:.1f}MB")`
    },
    tradeoffs: {
      pros: ["Targets optimization effort where it actually moves p95 latency or RAM."],
      cons: ["Deterministic profilers (`cProfile`) add overhead; use sampling profilers (`py-spy`) in prod."],
      pitfalls: ["Optimizing micro-functions while 95% of latency is waiting on an unbatched network/LLM call."]
    },
    interviewQA: [
      { q: "Why is `py-spy` preferred over `cProfile` for profiling a live production Python service?", a: "`py-spy` is an out-of-process sampling profiler written in Rust—it inspects Python stack frames with near-zero overhead and doesn't require restarting or modifying the running app." }
    ]
  },

  // === p1-t2: Async Python and concurrency ===
  "async/await": {
    title: "async / await",
    tagline: "Cooperative multitasking syntax letting Python suspend I/O-bound coroutines and serve thousands of concurrent requests.",
    diagramType: "default",
    intuition: "Calling an LLM API takes ~2 seconds of mostly waiting on the network. Sync code sits idle for 2 seconds; `await` says 'wake me up when the network replies—meanwhile, go handle 500 other users!'",
    howItWorks: [
      "`async def` defines a coroutine function; calling it returns a coroutine object without running it yet.",
      "`await` suspends the current coroutine at an I/O boundary and yields control back to the event loop.",
      "Use `asyncio.gather()` or `asyncio.TaskGroup()` to run multiple `await`ables concurrently."
    ],
    deepDive: `Golden rule of async Python: NEVER call blocking sync I/O (\`requests.get\`, \`time.sleep\`, sync psycopg2) inside an \`async def\`! It freezes the entire event loop for all concurrent users. Use \`httpx.AsyncClient\`, \`asyncpg\`, and \`asyncio.sleep\`.`,
    codeExample: {
      language: "python",
      title: "Concurrent LLM / Tool Calls with asyncio.gather",
      code: `import asyncio, httpx

async def fetch_all(urls):
    async with httpx.AsyncClient(timeout=10.0) as client:
        return await asyncio.gather(*(client.get(u) for u in urls))`
    },
    tradeoffs: {
      pros: ["Handles thousands of concurrent I/O-bound LLM/DB calls on a single thread with tiny RAM."],
      cons: ["Does NOT speed up CPU-bound work; requires async-compatible libraries."],
      pitfalls: ["Calling `requests.post()` inside a FastAPI `async def` route, blocking the whole server."]
    },
    interviewQA: [
      { q: "What happens if you call `time.sleep(5)` inside an `async def` FastAPI endpoint?", a: "It blocks the single-threaded event loop for 5 full seconds, stalling every other concurrent request on that worker." }
    ]
  },

  "event loop": {
    title: "Event Loop",
    tagline: "The single-threaded scheduler in `asyncio` that multiplexes I/O events and resumes ready coroutines.",
    diagramType: "default",
    intuition: "Think of the event loop as a single super-fast waiter in a restaurant: instead of standing at Table 1 waiting 10 minutes for food to cook, the waiter takes orders at Tables 2, 3, and 4 and serves each dish the instant the kitchen bell rings.",
    howItWorks: [
      "Registers non-blocking sockets with the OS (`epoll` on Linux, `kqueue` on macOS, `IOCP` on Windows).",
      "Polls for ready I/O events in a continuous loop.",
      "Executes ready task callbacks until each hits its next `await`."
    ],
    deepDive: `Enable \`uvloop\` in production Linux services (used by \`uvicorn[standard]\`)—it replaces Python's pure-Python loop with libuv in C, boosting throughput 2–4×. Monitor event-loop lag: if loop tick latency spikes > 50ms, you have a blocking CPU or sync-I/O culprit.`,
    codeExample: {
      language: "python",
      title: "Measuring Event Loop Lag",
      code: `import asyncio, time
async def monitor_loop_lag():
    while True:
        t0 = time.perf_counter()
        await asyncio.sleep(0.1)
        lag_ms = (time.perf_counter() - t0 - 0.1) * 1000
        if lag_ms > 20: print(f"Warning: loop lag {lag_ms:.1f}ms")`
    },
    tradeoffs: {
      pros: ["Zero thread-switching overhead and no lock contention on shared single-thread state."],
      cons: ["Single CPU core per loop—must run multiple Uvicorn workers for multi-core CPU scaling."],
      pitfalls: ["Running heavy JSON/PDF parsing directly on the event loop instead of offloading to a thread/process pool."]
    },
    interviewQA: [
      { q: "Why do we run multiple Uvicorn workers (`--workers 4`) if asyncio is already concurrent?", a: "One asyncio event loop runs on one thread/CPU core. Multiple worker processes utilize all CPU cores for Python execution, JSON serialization, and fault isolation." }
    ]
  },

  "tasks": {
    title: "Asyncio Tasks",
    tagline: "Scheduled wrappers around coroutines that run concurrently in the background on the event loop.",
    diagramType: "default",
    intuition: "Just creating a coroutine `foo()` doesn't run it. Wrapping it in `asyncio.create_task(foo())` puts it on the event loop's active schedule immediately.",
    howItWorks: [
      "Create a task with `task = asyncio.create_task(coro)` or inside `async with asyncio.TaskGroup() as tg: tg.create_task(coro)`.",
      "Keep a strong reference to fire-and-forget tasks (asyncio only holds weak references and can garbage-collect unreferenced tasks!).",
      "Await or inspect `task.result()` / `task.exception()`."
    ],
    deepDive: `Always prefer \`asyncio.TaskGroup()\` (Python 3.11+) over bare \`create_task\` + \`gather\`: if one task fails, TaskGroup automatically cancels sibling tasks and propagates the exception cleanly.`,
    codeExample: {
      language: "python",
      title: "Structured Concurrent Tasks with TaskGroup",
      code: `async with asyncio.TaskGroup() as tg:
    t1 = tg.create_task(fetch_user(uid))
    t2 = tg.create_task(fetch_docs(uid))
# Both are guaranteed finished here`
    },
    tradeoffs: {
      pros: ["Enables concurrent fan-out and background work within the same request/service."],
      cons: ["Orphaned background tasks can silently swallow exceptions if never awaited."],
      pitfalls: ["Fire-and-forget `asyncio.create_task(...)` without storing a reference—Python GC can kill it mid-flight!"]
    },
    interviewQA: [
      { q: "Why should you always keep a reference to a background `asyncio.create_task`?", a: "The event loop only holds weak references to tasks; if your code doesn't keep a reference, the garbage collector can destroy the task before it finishes." }
    ]
  },

  "cancellation": {
    title: "Task Cancellation",
    tagline: "Cleanly aborting in-flight async operations when timeouts expire or clients disconnect.",
    diagramType: "default",
    intuition: "If a user closes their browser tab 1 second into a 20-second agent run, you want to cancel the upstream LLM stream immediately instead of burning tokens for nobody.",
    howItWorks: [
      "Calling `task.cancel()` injects `asyncio.CancelledError` at the task's next `await` point.",
      "Cleanup inside `finally:` or `async with` blocks runs normally.",
      "Always re-raise `CancelledError`—never swallow it!"
    ],
    deepDive: `In Python 3.11+, \`CancelledError\` inherits from \`BaseException\` (not \`Exception\`). If you do need an async cleanup step during cancellation, \`try ... finally\` works; only shield (\`asyncio.shield\`) truly atomic commits you cannot abort mid-way.`,
    codeExample: {
      language: "python",
      title: "Proper Cancellation Cleanup",
      code: `try:
    await stream_llm_tokens()
except asyncio.CancelledError:
    await mark_run_cancelled_in_db()
    raise  # CRITICAL: always re-raise CancelledError`
    },
    tradeoffs: {
      pros: ["Saves LLM token costs and frees server/GPU slots when clients disconnect."],
      cons: ["Half-completed side effects require idempotency or rollback in `finally`."],
      pitfalls: ["Catching `BaseException` or `CancelledError` and returning normally—breaks `asyncio.timeout` and TaskGroup!"]
    },
    interviewQA: [
      { q: "What happens if you catch `asyncio.CancelledError` and don't re-raise it?", a: "The task refuses to cancel, causing `asyncio.timeout()` and `TaskGroup` shutdowns to hang or misbehave." }
    ]
  },

  "asyncio queues": {
    title: "Asyncio Queues",
    tagline: "In-memory producer-consumer queues (`asyncio.Queue`) with bounded capacity for backpressure.",
    diagramType: "default",
    intuition: "If 500 documents arrive per second but your embedder handles 50/sec, an `asyncio.Queue(maxsize=100)` buffers bursts smoothly and slows producers down when full.",
    howItWorks: [
      "Producers `await queue.put(item)` (suspends when `maxsize` is reached).",
      "Worker tasks `await queue.get()`, process the item, and call `queue.task_done()`.",
      "Call `await queue.join()` to wait until all queued items finish."
    ],
    deepDive: `Always set \`maxsize > 0\`! An unbounded \`asyncio.Queue()\` (\`maxsize=0\`) will happily buffer millions of items until your process OOM-crashes. Note: \`asyncio.Queue\` is in-memory only—use Redis/Kafka for durable jobs across restarts.`,
    codeExample: {
      language: "python",
      title: "Bounded Worker Pool with asyncio.Queue",
      code: `q = asyncio.Queue(maxsize=50)
async def worker():
    while True:
        item = await q.get()
        try:
            await process(item)
        finally:
            q.task_done()`
    },
    tradeoffs: {
      pros: ["Built-in backpressure, clean decoupling of producers and worker pools."],
      cons: ["In-memory only—all queued items are lost if the process crashes."],
      pitfalls: ["Forgetting `q.task_done()` in a `finally:` block, causing `q.join()` to hang forever on exceptions."]
    },
    interviewQA: [
      { q: "Why should you always specify `maxsize` on `asyncio.Queue`?", a: "An unbounded queue (`maxsize=0`) provides zero backpressure and will cause an Out-Of-Memory crash if producers outpace consumers." }
    ]
  },

  "semaphores": {
    title: "Semaphores (`asyncio.Semaphore`)",
    tagline: "Concurrency limiters that cap how many async tasks can access a downstream resource simultaneously.",
    diagramType: "default",
    intuition: "You have 1,000 chunks to embed, and `asyncio.gather` would fire 1,000 simultaneous API calls—instantly getting you rate-limited (429). A Semaphore(10) ensures at most 10 run at any moment.",
    howItWorks: [
      "Initialize `sem = asyncio.Semaphore(max_concurrent)`.",
      "Wrap the protected call in `async with sem:`.",
      "Up to `max_concurrent` tasks enter; the rest wait cleanly without blocking the event loop."
    ],
    deepDive: `Semaphores are essential in RAG ingestion pipelines and multi-agent fan-outs to respect upstream LLM RPM limits and Postgres connection pool sizes.`,
    codeExample: {
      language: "python",
      title: "Capping Concurrent LLM Calls with Semaphore",
      code: `sem = asyncio.Semaphore(10)

async def safe_embed(chunk):
    async with sem:
        return await embed_api(chunk)`
    },
    tradeoffs: {
      pros: ["Prevents thundering-herd 429s and connection pool exhaustion in 2 lines of code."],
      cons: ["Per-process only; use a distributed Redis semaphore/rate-limiter across multiple pods."],
      pitfalls: ["Calling `sem.acquire()` manually without `async with`, risking leaked permits on exceptions."]
    },
    interviewQA: [
      { q: "How does `asyncio.Semaphore` differ from a Rate Limiter?", a: "A Semaphore caps *concurrent in-flight* operations (e.g., max 10 at once), whereas a Rate Limiter caps *rate over time* (e.g., max 60 per minute)." }
    ]
  },

  "thread pools": {
    title: "Thread Pools (`asyncio.to_thread`)",
    tagline: "Offloading blocking synchronous I/O or GIL-releasing C libraries to OS worker threads.",
    diagramType: "default",
    intuition: "If you must use a legacy sync library (like `boto3`, `pypdf`, or `sqlite3`) inside an async FastAPI app, `asyncio.to_thread()` runs it in a background thread so the event loop stays responsive.",
    howItWorks: [
      "Call `result = await asyncio.to_thread(sync_func, arg1)`.",
      "Asyncio dispatches `sync_func` to a `ThreadPoolExecutor` and awaits its completion.",
      "Great for blocking sync I/O and C extensions (NumPy, PyTorch, OpenCV) that release the GIL."
    ],
    deepDive: `Do NOT use thread pools for pure-Python CPU loops—the GIL forces threads to take turns on 1 core anyway. Use **Process Pools** for pure-Python CPU work.`,
    codeExample: {
      language: "python",
      title: "Running Sync PDF Parsing Without Blocking Event Loop",
      code: `text = await asyncio.to_thread(extract_pdf_sync, file_bytes)`
    },
    tradeoffs: {
      pros: ["Safely integrates sync libraries into async services with minimal code."],
      cons: ["Default thread pool size is limited (`min(32, cpu+4)`); doesn't bypass GIL for pure Python CPU."],
      pitfalls: ["Passing non-thread-safe objects (like a single SQLite/SQLAlchemy session) across threads."]
    },
    interviewQA: [
      { q: "When does `asyncio.to_thread` improve throughput vs hurt it?", a: "It helps for blocking sync I/O and GIL-releasing C/NumPy calls; for pure-Python CPU work, threads contend on the GIL and add context-switch overhead." }
    ]
  },

  "process pools": {
    title: "Process Pools (`ProcessPoolExecutor`)",
    tagline: "Spawning separate OS Python processes to achieve true multi-core parallelism bypassing the GIL.",
    diagramType: "default",
    intuition: "Each OS process gets its own Python interpreter and its own GIL. If you have 8 CPU cores and need to tokenize/hash/parse 10,000 files, a ProcessPool uses all 8 cores simultaneously.",
    howItWorks: [
      "Create `ProcessPoolExecutor(max_workers=os.cpu_count())`.",
      "Submit pure-Python CPU-heavy functions via `loop.run_in_executor(pool, fn, arg)`.",
      "Arguments and return values are serialized via `pickle` across process pipes."
    ],
    deepDive: `Because data is pickled across processes, keep payloads small (pass file paths/IDs rather than 500 MB objects). On Linux, \`spawn\` or \`forkserver\` start methods are safer than \`fork\` when threads/CUDA are initialized.`,
    codeExample: {
      language: "python",
      title: "CPU-Bound Parallelism with ProcessPoolExecutor",
      code: `from concurrent.futures import ProcessPoolExecutor
import asyncio

pool = ProcessPoolExecutor(max_workers=4)
loop = asyncio.get_running_loop()
result = await loop.run_in_executor(pool, heavy_cpu_parse, doc_path)`
    },
    tradeoffs: {
      pros: ["True multi-core CPU parallelism for pure-Python workloads."],
      cons: ["Higher RAM usage (each process loads Python + imports) and pickle serialization overhead."],
      pitfalls: ["Using `fork` after initializing PyTorch/CUDA or asyncio, causing deadlocks."]
    },
    interviewQA: [
      { q: "Why is `ProcessPoolExecutor` slower than threads for tiny, fast functions?", a: "Inter-process communication requires pickling arguments/results and OS context switches, which outweighs the work if each task takes < 1ms." }
    ]
  },

  "gil implications": {
    title: "GIL Implications",
    tagline: "How CPython's Global Interpreter Lock affects threads, async I/O, C extensions, and multi-process scaling.",
    diagramType: "default",
    intuition: "The GIL is a single baton in CPython: only one thread can execute Python bytecode at a time. Threads still help for I/O (waiting on network releases the baton), and C libraries like NumPy/PyTorch release it too—but pure-Python CPU math needs separate processes.",
    howItWorks: [
      "CPython protects internal object reference counts (`Py_INCREF`/`Py_DECREF`) with a single mutex (the GIL).",
      "Threads release the GIL during blocking OS I/O (sockets, files) and inside C-extension compute (NumPy, PyTorch, cryptography).",
      "Python 3.13+ introduced experimental free-threaded builds (`--disable-gil`), though ecosystem adoption is gradual."
    ],
    deepDive: `Important nuance: The GIL does NOT mean Python threads are thread-safe for your own data! Thread switches still happen between bytecode instructions, so \`x += 1\` or non-atomic dict updates still suffer race conditions without locks.`,
    codeExample: {
      language: "text",
      title: "Concurrency Choice Matrix",
      code: `I/O-bound (LLM APIs, DB, HTTP) -> asyncio (or threads)
CPU-bound C/GPU (NumPy, Torch) -> threads (GIL released) or GPU batching
CPU-bound pure Python          -> ProcessPoolExecutor / multiple workers`
    },
    tradeoffs: {
      pros: ["Keeps CPython single-threaded performance fast and C-extension integration simple."],
      cons: ["Prevents single-process multi-core scaling for pure-Python CPU loops."],
      pitfalls: ["Assuming the GIL makes your application code race-condition free."]
    },
    interviewQA: [
      { q: "If the GIL only lets one thread run at a time, can Python threads still have race conditions?", a: "Yes! CPython switches threads between bytecode instructions, so compound operations like read-modify-write (`count += 1`) are not atomic and still require `threading.Lock`." }
    ]
  },

  "backpressure": {
    title: "Backpressure",
    tagline: "Signaling upstream producers to slow down or shed load when downstream queues and workers are saturated.",
    diagramType: "distributed-resilience",
    intuition: "If water flows into a sink faster than the drain can empty it, the kitchen floods. Backpressure closes the tap (returns 429/503 or blocks `queue.put`) before memory overflows.",
    howItWorks: [
      "Bound every queue (`maxsize`), connection pool, and worker concurrency.",
      "When capacity is full, block producers (`await queue.put`) or fast-fail with HTTP 429/503 + `Retry-After`.",
      "Propagate slowdowns end-to-end instead of buffering infinitely."
    ],
    deepDive: `Without backpressure, slow downstream LLM APIs cause requests to pile up in RAM until OOM-kill crashes the whole pod—creating a cascading outage across healthy endpoints too.`,
    codeExample: {
      language: "python",
      title: "Fast-Fail Load Shedding when Queue is Full",
      code: `try:
    job_queue.put_nowait(job)
except asyncio.QueueFull:
    raise HTTPException(status_code=503, detail="System busy, retry shortly")`
    },
    tradeoffs: {
      pros: ["Prevents OOM crashes and keeps latency healthy for admitted requests."],
      cons: ["Callers receive 429/503 during spikes and must implement backoff retries."],
      pitfalls: ["Unbounded queues or infinite thread pools that hide overload until the server crashes."]
    },
    interviewQA: [
      { q: "Why is fast-failing with 503 better than queuing 100,000 requests in memory?", a: "By the time the 100,000th request is served, the client already timed out—meanwhile, queueing them wastes RAM and risks OOM-killing the server for everyone." }
    ]
  },

  "timeouts": {
    title: "Timeouts (Async & Network)",
    tagline: "Bounding how long any network, DB, or LLM call may wait so hung dependencies never exhaust your workers.",
    diagramType: "distributed-resilience",
    intuition: "A missing timeout is a silent time bomb: if a third-party API hangs forever, your worker hangs forever until every connection in your service is wedged.",
    howItWorks: [
      "Set granular `httpx.Timeout(connect=3.0, read=25.0, write=5.0, pool=5.0)`.",
      "Wrap composite agent workflows in `async with asyncio.timeout(30.0):` (Python 3.11+).",
      "For streaming LLM responses, set a per-chunk read timeout (not just total request timeout)."
    ],
    deepDive: `Remember: for streaming SSE responses, a 10s *total* timeout will kill long valid answers! Use a short connect timeout (3s), a reasonable first-token/chunk read timeout (15s), and an overall workflow budget.`,
    codeExample: {
      language: "python",
      title: "Granular HTTPX + Asyncio Timeout",
      code: `timeout = httpx.Timeout(connect=3.0, read=20.0, write=5.0, pool=5.0)
async with asyncio.timeout(45.0):
    resp = await client.post(url, json=payload, timeout=timeout)`
    },
    tradeoffs: {
      pros: ["Bounds tail latency and prevents resource exhaustion during partial outages."],
      cons: ["Too-short timeouts cause false failures and duplicate retries."],
      pitfalls: ["Leaving `timeout=None` (infinite) on HTTP clients or DB queries."]
    },
    interviewQA: [
      { q: "Why do streaming LLM endpoints need different timeout settings than normal REST calls?", a: "A long streaming response may legitimately take 30–60 seconds total, so you want a short connect timeout + per-chunk idle read timeout rather than a tight total-request timeout." }
    ]
  },

  "structured concurrency concepts and safe shared state": {
    title: "Structured Concurrency & Safe Shared State",
    tagline: "Scoping child task lifetimes to their parent block (`TaskGroup`) and avoiding race conditions on shared data.",
    diagramType: "default",
    intuition: "Just like structured programming replaced `goto` with `if/for` blocks, structured concurrency ensures child tasks cannot outlive the block that spawned them—and never leak silently.",
    howItWorks: [
      "Use `async with asyncio.TaskGroup() as tg:` so all child tasks finish or cancel before exiting the block.",
      "Avoid mutating shared globals across tasks; prefer immutable data, message passing (`Queue`), or `contextvars` for request-scoped state (like `trace_id`).",
      "If shared mutation is unavoidable, guard multi-step updates with `asyncio.Lock`."
    ],
    deepDive: `Use \`contextvars.ContextVar\` for request-scoped metadata (correlation ID, tenant ID) in async Python—it automatically isolates values per coroutine/task without passing arguments through 10 function layers!`,
    codeExample: {
      language: "python",
      title: "Request-Scoped State with ContextVar",
      code: `from contextvars import ContextVar

request_id_var: ContextVar[str] = ContextVar("request_id", default="none")
# Each concurrent asyncio task sees its own isolated request_id_var value!`
    },
    tradeoffs: {
      pros: ["Eliminates leaked background tasks and cross-request state contamination."],
      cons: ["Requires rethinking fire-and-forget patterns into supervised worker pools."],
      pitfalls: ["Using `threading.local()` in asyncio—all coroutines on the event loop share the same thread! Use `contextvars` instead."]
    },
    interviewQA: [
      { q: "Why does `threading.local()` fail in asyncio FastAPI apps, and what should you use instead?", a: "All asyncio tasks share one OS thread, so `threading.local()` leaks state across concurrent requests. `contextvars.ContextVar` is coroutine-aware and isolates state per task." }
    ]
  },

  // === p1-t3: API and backend engineering ===
  "rest design": {
    title: "REST Design",
    tagline: "Resource-oriented HTTP APIs using nouns for URLs, HTTP verbs for actions, and consistent error envelopes.",
    diagramType: "default",
    intuition: "Good REST APIs are predictable: `/v1/documents/{id}` with `GET/POST/DELETE` tells any developer what it does without reading a 50-page manual.",
    howItWorks: [
      "Model URLs around plural nouns (`/v1/runs`, `/v1/documents/{id}/chunks`).",
      "Use HTTP methods semantically: `GET` (safe/idempotent read), `POST` (create/action), `PUT` (full replace), `PATCH` (partial update), `DELETE` (remove).",
      "Return consistent JSON error objects (`{error: {code, message, request_id}}`)."
    ],
    deepDive: `For long-running AI agent jobs (> 5–10s), don't hold a synchronous HTTP POST open—return \`202 Accepted\` with a \`run_id\` and \`Location: /v1/runs/{id}\` (plus SSE/WebSocket stream URL).`,
    codeExample: {
      language: "json",
      title: "202 Accepted Async Job Pattern",
      code: `HTTP/1.1 202 Accepted
Location: /v1/agent-runs/run_9812
{ "run_id": "run_9812", "status": "queued", "stream_url": "/v1/agent-runs/run_9812/events" }`
    },
    tradeoffs: {
      pros: ["Universal tooling, HTTP caching, easy debugging with curl/OpenAPI."],
      cons: ["Chatty for deeply nested graphs compared to GraphQL; awkward for bidirectional streams."],
      pitfalls: ["Using `GET` for state-changing actions or returning `200 OK` with `{error: ...}`."]
    },
    interviewQA: [
      { q: "How should a REST API handle an AI workflow that takes 45 seconds?", a: "Return `202 Accepted` immediately with a job/run ID, and let the client poll `/runs/{id}`, subscribe via SSE/WebSocket, or receive a webhook." }
    ]
  },

  "http semantics": {
    title: "HTTP Semantics & Status Codes",
    tagline: "Using exact HTTP status codes, headers, and safety/idempotency guarantees so clients and proxies behave correctly.",
    diagramType: "default",
    intuition: "HTTP status codes aren't just decoration—load balancers, CDNs, and retry libraries read `429`, `503`, `400`, and `200` to decide whether to retry, cache, or abort.",
    howItWorks: [
      "2xx: `200 OK`, `201 Created`, `202 Accepted` (async), `204 No Content`.",
      "4xx (Client fault—do NOT retry): `400` Bad Request, `401` Unauthenticated, `403` Forbidden, `404` Not Found, `422` Validation Error, `429` Too Many Requests (retry after `Retry-After`).",
      "5xx (Server fault—retryable with backoff): `500`, `502` Bad Gateway, `503` Service Unavailable, `504` Gateway Timeout."
    ],
    deepDive: `Distinguish \`401 Unauthorized\` (who are you? missing/expired token) from \`403 Forbidden\` (I know who you are, and you don't have permission).`,
    codeExample: {
      language: "http",
      title: "Proper 429 Rate Limit Response",
      code: `HTTP/1.1 429 Too Many Requests
Retry-After: 12
Content-Type: application/json
{"error": {"code": "rate_limited", "message": "TPM quota exceeded"}}`
    },
    tradeoffs: {
      pros: ["Enables smart client/gateway retries, caching, and clear observability."],
      cons: ["Requires discipline across microservices to map errors consistently."],
      pitfalls: ["Returning `500` for bad user input (triggers false pager alerts) or `200` for errors."]
    },
    interviewQA: [
      { q: "What is the difference between HTTP 401 and 403?", a: "401 means unauthenticated (missing or invalid credentials); 403 means authenticated, but lacking authorization/permission for the resource." }
    ]
  },

  "pagination": {
    title: "Pagination (Cursor vs Offset)",
    tagline: "Splitting large result sets into bounded pages using cursor/keyset pagination for consistency and speed.",
    diagramType: "default",
    intuition: "Offset pagination (`OFFSET 10000 LIMIT 20`) makes Postgres read and throw away 10,000 rows, AND skips/duplicates items if new rows arrive. Cursor pagination jumps straight to the next ID in O(1) index time.",
    howItWorks: [
      "Offset (`?page=5&limit=20`): Simple, allows jumping to page N, but slow on deep pages and drifts on inserts.",
      "Cursor/Keyset (`?cursor=eyJpZCI6MTAwfQ&limit=20`): `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20`.",
      "Always enforce a hard server-side `max_limit` (e.g., 100)."
    ],
    deepDive: `Use opaque base64-encoded cursors so you can change sort keys later without breaking clients.`,
    codeExample: {
      language: "sql",
      title: "Keyset (Cursor) Pagination Query",
      code: `SELECT id, title, created_at FROM runs
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 21; -- fetch limit+1 to know if has_more=true`
    },
    tradeoffs: {
      pros: ["Cursor pagination is O(1) at any depth and immune to duplicate/skipped rows during live writes."],
      cons: ["Cursor pagination cannot jump directly to 'Page 47'."],
      pitfalls: ["Allowing `?limit=1000000` without clamping, causing OOM crashes."]
    },
    interviewQA: [
      { q: "Why does `OFFSET` pagination degrade at scale and how does keyset pagination fix it?", a: "`OFFSET N` forces the DB to scan and discard N rows, and shifts if rows are inserted. Keyset pagination uses an indexed `WHERE (ts, id) < (...)` seek, staying fast at any depth." }
    ]
  },

  "validation": {
    title: "API Input & Output Validation",
    tagline: "Enforcing strict schemas, size limits, and business invariants at the API edge before touching DBs or LLMs.",
    diagramType: "structured-outputs",
    intuition: "Never trust bytes from the internet. Validating types, string lengths, and array sizes at the API gateway stops crashes, cost-amplification attacks, and injection bugs early.",
    howItWorks: [
      "Validate headers, path/query params, and JSON bodies with Pydantic/OpenAPI.",
      "Enforce max payload sizes (e.g., max 100KB prompt, max 20MB file upload).",
      "Return `422 Unprocessable Entity` with field-level details on failure."
    ],
    deepDive: `In AI endpoints, validate token/character limits *before* calling the embedder or LLM so a 5MB paste doesn't trigger a huge token bill or timeout.`,
    codeExample: {
      language: "python",
      title: "FastAPI Request Validation",
      code: `class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    temperature: float = Field(default=0.2, ge=0.0, le=1.5)`
    },
    tradeoffs: {
      pros: ["Stops malformed data and cost-bomb payloads at the perimeter."],
      cons: ["Requires keeping schemas synchronized with client SDKs."],
      pitfalls: ["Validating only types (`str`) without bounding lengths (`max_length`)."]
    },
    interviewQA: [
      { q: "Why are length bounds (`max_length`, `le`) critical on LLM API inputs?", a: "Without bounds, a single malicious or buggy request can send megabytes of text, blowing up token costs, memory, and latency." }
    ]
  },

  "versioning": {
    title: "API Versioning",
    tagline: "Evolving APIs safely without breaking existing clients via URL/header versioning and additive changes.",
    diagramType: "default",
    intuition: "Once external apps or agents depend on your API response shape, renaming a field breaks them. Versioning lets you ship v2 while keeping v1 stable during migration.",
    howItWorks: [
      "Prefer backwards-compatible additive changes first (add optional fields, never remove/rename existing ones).",
      "When breaking changes are unavoidable, bump major version (`/v1/...` → `/v2/...` or `Accept` header).",
      "Publish deprecation headers (`Sunset`, `Deprecation`) and track v1 traffic before retiring."
    ],
    deepDive: `In AI systems, version BOTH your API contract AND your prompt/model configurations so clients know why behavior changed.`,
    codeExample: {
      language: "python",
      title: "FastAPI Versioned Router",
      code: `app.include_router(v1_router, prefix="/v1")
app.include_router(v2_router, prefix="/v2")`
    },
    tradeoffs: {
      pros: ["Zero-downtime evolution for external consumers and mobile/SDK clients."],
      cons: ["Maintaining multiple active versions increases testing and code overhead."],
      pitfalls: ["Breaking v1 clients by changing a field type (e.g., string → object) in-place."]
    },
    interviewQA: [
      { q: "What makes an API change backwards-compatible vs breaking?", a: "Adding optional request fields or new response fields is usually backwards-compatible; removing/renaming fields, tightening validation, or changing types is breaking." }
    ]
  },

  "idempotency keys": {
    title: "Idempotency Keys",
    tagline: "Ensuring retried `POST` requests execute at most once and return the original result safely.",
    diagramType: "distributed-resilience",
    intuition: "If a mobile client sends `POST /charge` or `POST /agent/run` and the Wi-Fi drops before receiving the response, the client retries. An `Idempotency-Key` ensures you don't charge twice or launch two duplicate agents.",
    howItWorks: [
      "Client generates a unique UUID per logical operation and sends `Idempotency-Key: <uuid>`.",
      "Server checks `(tenant_id, idempotency_key)` in Redis/Postgres atomically.",
      "If seen with same payload hash: return stored response (or 409 if still in-flight). If different payload: return 422.",
      "If new: execute operation, persist response + key with TTL (e.g., 24h)."
    ],
    deepDive: `Idempotency keys are mandatory for any side-effecting AI tool or payment/workflow trigger in distributed systems where network retries are inevitable.`,
    codeExample: {
      language: "http",
      title: "Idempotent POST Request",
      code: `POST /v1/agent-runs HTTP/1.1
Idempotency-Key: 7f9c2ba4-1e2d-4c8a-9b10-001122334455
Content-Type: application/json`
    },
    tradeoffs: {
      pros: ["Makes client retries safe for non-idempotent POST endpoints."],
      cons: ["Requires atomic state storage (Postgres unique constraint or Redis SET NX) and TTL cleanup."],
      pitfalls: ["Not checking that the retried request body matches the original payload hash."]
    },
    interviewQA: [
      { q: "How do you handle a retry that arrives while the first request with the same Idempotency-Key is still running?", a: "Insert an `in_progress` lock row atomically (`INSERT ... ON CONFLICT DO NOTHING`); if a concurrent retry sees `in_progress`, return `409 Conflict` or `425 Too Early` with a short `Retry-After`." }
    ]
  },

  "rate limits": {
    title: "API Rate Limits",
    tagline: "Throttling client traffic using Token Bucket or Sliding Window algorithms to protect service stability and fairness.",
    diagramType: "distributed-resilience",
    intuition: "Rate limiting is a bouncer counting how many requests each user makes per minute so one abusive bot can't take down the service for everyone else.",
    howItWorks: [
      "Token Bucket: Bucket holds B tokens refilling at rate R/sec (allows controlled bursts).",
      "Sliding Window Counter (Redis): Accurate per-minute counts without boundary-spike bugs.",
      "Return `429 Too Many Requests` with `X-RateLimit-Remaining` and `Retry-After`."
    ],
    deepDive: `Implement rate limiting in Redis using an atomic Lua script so check-and-increment has no race conditions across multiple API pods.`,
    codeExample: {
      language: "python",
      title: "Token Bucket Intuition",
      code: `# tokens = min(capacity, tokens + elapsed * refill_rate)
# if tokens >= cost: tokens -= cost; allow() else: reject_429()`
    },
    tradeoffs: {
      pros: ["Protects against DoS, runaway loops, and noisy neighbors."],
      cons: ["Adds a fast Redis round-trip (~1ms) at the gateway."],
      pitfalls: ["Using Fixed Window counters that allow 2× burst right across a minute boundary (00:59 + 01:00)."]
    },
    interviewQA: [
      { q: "Why is Token Bucket or Sliding Window preferred over Fixed Window rate limiting?", a: "Fixed windows allow double the limit in a 2-second span straddling the window reset (e.g., 100 requests at 12:00:59 and 100 at 12:01:00)." }
    ]
  },

  "authentication": {
    title: "Authentication (AuthN)",
    tagline: "Verifying who the caller is—using short-lived JWTs, OAuth tokens, or hashed API keys.",
    diagramType: "security-guardrails",
    intuition: "Authentication answers 'Who are you?' (showing your passport). Authorization answers 'What are you allowed to do?'",
    howItWorks: [
      "User/service presents a credential (Bearer JWT or `X-API-Key`).",
      "Server verifies JWT signature (RS256/EdDSA via JWKS), `exp`, `iss`, and `aud`—or hashes API key with SHA-256/HMAC and looks up DB.",
      "Attach verified `user_id` and `tenant_id` to request context."
    ],
    deepDive: `Never store raw API keys in your database—store a cryptographic hash (like SHA-256 with a server secret/HMAC) and only show the plaintext key once at creation time. Always verify JWT \`alg\` explicitly to block \`alg=none\` attacks.`,
    codeExample: {
      language: "python",
      title: "FastAPI Bearer Token Dependency",
      code: `async def get_current_user(token: str = Depends(oauth2_scheme)):
    claims = verify_jwt(token, audience="ai-api")
    return UserContext(user_id=claims["sub"], tenant_id=claims["tid"])`
    },
    tradeoffs: {
      pros: ["Stateless JWTs verify locally without DB hits; hashed API keys are easy for server-to-server."],
      cons: ["Stateless JWTs cannot be instantly revoked before expiry unless paired with a short TTL or revocation list."],
      pitfalls: ["Trusting `tenant_id` from JSON body instead of the verified auth token."]
    },
    interviewQA: [
      { q: "How do you handle instant revocation if you use stateless JWTs?", a: "Keep access-token TTLs very short (5–15 min) with refresh-token rotation, or check a fast Redis revocation/deny-list for high-privilege actions." }
    ]
  },

  "authorization": {
    title: "Authorization (AuthZ)",
    tagline: "Enforcing what an authenticated user or agent is permitted to read, write, or execute (RBAC/ABAC).",
    diagramType: "security-guardrails",
    intuition: "Just because you're logged into the building doesn't mean you can open the payroll safe. Authorization checks permissions on every resource and tool call.",
    howItWorks: [
      "RBAC (Role-Based): Users have roles (`admin`, `editor`, `viewer`) mapped to permissions.",
      "ABAC (Attribute-Based): Rules check resource attributes (`doc.tenant_id == user.tenant_id and doc.owner == user.id`).",
      "Enforce at BOTH API route AND data/tool execution layer (object-level checks prevent IDOR)."
    ],
    deepDive: `In Agentic AI, apply **delegated least privilege**: an agent acting on behalf of User A must NEVER be able to call tools or retrieve RAG docs with broader permissions than User A holds.`,
    codeExample: {
      language: "python",
      title: "Object-Level Tenant Check (Preventing IDOR)",
      code: `doc = await db.get_document(doc_id)
if not doc or doc.tenant_id != current_user.tenant_id:
    raise HTTPException(status_code=404, detail="Not found")`
    },
    tradeoffs: {
      pros: ["Prevents IDOR (Insecure Direct Object Reference) and cross-tenant leaks."],
      cons: ["Fine-grained ABAC/ReBAC adds policy evaluation complexity."],
      pitfalls: ["Checking `is_authenticated` on an endpoint without checking `resource.tenant_id == user.tenant_id`."]
    },
    interviewQA: [
      { q: "What is IDOR and how do you prevent it?", a: "Insecure Direct Object Reference occurs when changing `/docs/101` to `/docs/102` exposes another user's record. Prevent it by scoping every DB query by `tenant_id` / ownership from the verified auth context." }
    ]
  },

  "oauth2/oidc basics": {
    title: "OAuth2 / OIDC Basics",
    tagline: "Industry-standard delegated authorization (OAuth2) and identity authentication (OpenID Connect) protocols.",
    diagramType: "security-guardrails",
    intuition: "OAuth2 lets you grant an app 'permission to read your Google Drive' without giving it your password. OIDC sits on top of OAuth2 to also tell the app *who* you are via an ID Token.",
    howItWorks: [
      "Authorization Code Flow + PKCE: User logs in at Identity Provider (IdP) → app exchanges short-lived code for Access Token + ID Token.",
      "Client Credentials Flow: Machine-to-machine service authentication (`client_id` + `client_secret` → Access Token).",
      "Resource servers validate the JWT Access Token's signature against the IdP's public JWKS endpoint."
    ],
    deepDive: `Always use **PKCE** (Proof Key for Code Exchange) for Authorization Code flows—even for confidential clients—and never use the deprecated Implicit flow. For MCP servers and AI agents acting for users, OAuth2 On-Behalf-Of / scoped tokens prevent over-privileged agents.`,
    codeExample: {
      language: "text",
      title: "OAuth2 / OIDC Token Roles",
      code: `ID Token (JWT)     -> Proves WHO the user is (for the client app)
Access Token (JWT) -> Proves WHAT scopes/APIs the caller can access
Refresh Token      -> Obtains fresh short-lived Access Tokens`
    },
    tradeoffs: {
      pros: ["Centralized SSO, MFA, revocation, and standardized scoped delegation."],
      cons: ["More complex initial setup than static API keys."],
      pitfalls: ["Using an ID Token to authorize backend API calls instead of an Access Token with `aud` and `scope`."]
    },
    interviewQA: [
      { q: "What is the difference between OAuth2 and OpenID Connect (OIDC)?", a: "OAuth2 is an *authorization* framework (granting scoped access tokens to resources), while OIDC is an *authentication* layer built on OAuth2 that adds an ID Token and `/userinfo` endpoint." }
    ]
  },

  "api gateways": {
    title: "API Gateways",
    tagline: "The unified front door handling TLS, auth, rate limiting, routing, and request telemetry before backend services.",
    diagramType: "default",
    intuition: "Instead of re-implementing rate limits, CORS, JWT verification, and SSL in 12 different microservices, an API Gateway handles them once at the edge.",
    howItWorks: [
      "Terminate TLS and validate incoming headers/JWTs.",
      "Enforce rate limits, quotas, and WAF rules.",
      "Route requests (`/v1/rag/*` → RAG service, `/v1/llm/*` → Model Gateway) with correlation IDs."
    ],
    deepDive: `For AI workloads, configure generous idle/streaming timeouts on your API Gateway (e.g., Kong, Envoy, AWS API Gateway, LiteLLM proxy) and disable response buffering for SSE streams.`,
    codeExample: {
      language: "yaml",
      title: "Gateway Route Responsibilities",
      code: `edge_gateway:
  - tls_termination
  - jwt_verification & tenant_header_injection
  - token_and_request_rate_limiting
  - sse_streaming_passthrough (buffering: off)`
    },
    tradeoffs: {
      pros: ["Centralizes security, observability, and traffic shaping."],
      cons: ["Adds a network hop and becomes a single point of failure if not deployed HA."],
      pitfalls: ["Default 30s gateway buffering timeouts killing 45s SSE LLM streams."]
    },
    interviewQA: [
      { q: "What special configuration does an API Gateway need for LLM streaming endpoints?", a: "Disable proxy response buffering (`X-Accel-Buffering: no` / chunked passthrough) and tune idle read timeouts so long SSE token streams aren't buffered or prematurely closed." }
    ]
  },

  "websockets and streaming responses": {
    title: "WebSockets & Streaming Responses",
    tagline: "Choosing between unidirectional HTTP SSE (Server-Sent Events) and bidirectional WebSockets for real-time AI UX.",
    diagramType: "streaming",
    intuition: "SSE is a one-way radio broadcast from server to browser over standard HTTP—perfect for streaming LLM tokens. WebSockets are a two-way phone call—ideal for real-time voice agents where user and AI interrupt each other.",
    howItWorks: [
      "SSE: Standard HTTP `GET`/`POST` returning `text/event-stream`. Auto-reconnects, works cleanly through proxies/CDNs.",
      "WebSockets: Upgrades HTTP to persistent full-duplex TCP connection (`ws://`/`wss://`) for low-latency bidirectional frames (audio chunks, live agent interrupts)."
    ],
    deepDive: `Rule of thumb: Use **SSE** for text chat and agent status updates (much simpler scaling, works with standard HTTP auth & load balancers). Use **WebSockets** (or WebRTC) only when you truly need bidirectional low-latency streaming like live voice/audio.`,
    codeExample: {
      language: "javascript",
      title: "Consuming Streaming SSE in Browser",
      code: `const res = await fetch("/v1/chat/stream", { method: "POST", body });
const reader = res.body.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  appendTokens(decoder.decode(value));
}`
    },
    tradeoffs: {
      pros: ["SSE is simple HTTP; WebSockets support full-duplex real-time voice/events."],
      cons: ["WebSockets complicate horizontal scaling (sticky sessions / Redis pub-sub) and auth."],
      pitfalls: ["Using WebSockets for simple text streaming when SSE over POST `fetch` is simpler and more resilient."]
    },
    interviewQA: [
      { q: "When should you choose SSE vs WebSockets for an AI application?", a: "Use SSE for unidirectional server-to-client token/event streaming (simpler, HTTP-native, stateless-friendly); use WebSockets/WebRTC when you need full-duplex bidirectional streaming such as live voice with barge-in." }
    ]
  },

  // === p1-t4: Database engineering ===
  "sql joins": {
    title: "SQL Joins",
    tagline: "Combining normalized relational tables (`INNER`, `LEFT`, `CROSS`) efficiently without N+1 query explosions.",
    diagramType: "default",
    intuition: "Joins let you keep users in `users` and documents in `documents` without duplicating user emails on every row, then stitch them together cleanly in one database round-trip.",
    howItWorks: [
      "`INNER JOIN`: Returns only rows matching in both tables.",
      "`LEFT JOIN`: Keeps all left-table rows, filling NULL if no match on the right.",
      "DB planner picks Nested Loop (small/indexed), Hash Join (medium/large), or Merge Join (pre-sorted)."
    ],
    deepDive: `Watch out for the **N+1 Query Problem** in ORMs: fetching 50 runs and then looping \`run.user\` in Python fires 51 queries instead of 1 \`JOIN\` or \`WHERE id = ANY(...)\`.`,
    codeExample: {
      language: "sql",
      title: "Single-Roundtrip Join with Aggregation",
      code: `SELECT u.id, u.email, COUNT(r.id) AS total_runs
FROM users u
LEFT JOIN agent_runs r ON r.user_id = u.id
GROUP BY u.id, u.email;`
    },
    tradeoffs: {
      pros: ["Eliminates data duplication and N+1 round-trips."],
      cons: ["Multi-way joins on unindexed foreign keys trigger expensive sequential scans."],
      pitfalls: ["Forgetting to index foreign key columns (`r.user_id`)—Postgres does NOT auto-index FKs!"]
    },
    interviewQA: [
      { q: "Does PostgreSQL automatically create an index on a `FOREIGN KEY` column?", a: "No—Postgres indexes the referenced `PRIMARY KEY`/`UNIQUE` column, not the referencing foreign key column. You should add an index on the FK column manually for fast joins and deletes." }
    ]
  },

  "indexes": {
    title: "Database Indexes",
    tagline: "B-Tree, GIN, and HNSW data structures that turn O(N) full-table scans into O(log N) lookups.",
    diagramType: "default",
    intuition: "Finding a name in an unindexed 10M-row table is like reading every page of a book. An index is the sorted directory at the back that jumps straight to page 412.",
    howItWorks: [
      "B-Tree (default): Balanced tree for `=`, `<`, `>`, `BETWEEN`, `ORDER BY`.",
      "Composite Index `(tenant_id, created_at DESC)`: Leftmost prefix rule matters!",
      "GIN: Inverted index for `JSONB`, arrays (`acl`), and `tsvector` full-text search.",
      "Partial Index: `CREATE INDEX ... ON runs(status) WHERE status = 'pending'`—tiny & blazing fast."
    ],
    deepDive: `Always create indexes in production Postgres with \`CREATE INDEX CONCURRENTLY\` so you don't lock out writes on live tables!`,
    codeExample: {
      language: "sql",
      title: "Partial & GIN Indexes for AI Workloads",
      code: `CREATE INDEX CONCURRENTLY idx_runs_pending ON agent_runs(created_at)
WHERE status = 'pending';

CREATE INDEX CONCURRENTLY idx_chunks_acl ON doc_chunks USING gin(acl_groups);`
    },
    tradeoffs: {
      pros: ["Orders-of-magnitude faster reads and sorting."],
      cons: ["Every index slows down `INSERT`/`UPDATE`/`DELETE` and consumes disk/RAM."],
      pitfalls: ["Putting a low-cardinality column first or indexing `(a, b)` and querying only `WHERE b = ...`."]
    },
    interviewQA: [
      { q: "What is a Partial Index and when is it a superpower?", a: "An index with a `WHERE` clause (e.g., `WHERE status = 'pending'`). If 99.9% of rows are `completed`, the partial index is 1000× smaller, fits in RAM, and speeds up worker polling." }
    ]
  },

  "query plans": {
    title: "Query Plans (`EXPLAIN ANALYZE`)",
    tagline: "Inspecting the database optimizer's actual execution strategy, row estimates, and timing to fix slow SQL.",
    diagramType: "default",
    intuition: "Never guess why a SQL query is slow. `EXPLAIN (ANALYZE, BUFFERS)` shows you the exact execution tree, whether it used your index or fell back to a sequential scan, and how many disk blocks it touched.",
    howItWorks: [
      "Run `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` (use inside a rolled-back transaction if testing writes).",
      "Look for `Seq Scan` on large tables, huge gaps between `estimated rows` and `actual rows` (stale stats → run `ANALYZE`), and `Sort Method: external merge Disk`.",
      "Check `Buffers: shared hit` (RAM) vs `read` (disk)."
    ],
    deepDive: `Note that \`EXPLAIN ANALYZE\` actually *executes* the query! In pgvector, check whether the planner actually used your HNSW index (\`Index Scan using ...\`) or ignored it because \`LIMIT\` was missing or cost estimates were off.`,
    codeExample: {
      language: "sql",
      title: "Diagnosing a Slow Query",
      code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM doc_chunks
WHERE tenant_id = 'acme'
ORDER BY embedding <=> $1 LIMIT 10;`
    },
    tradeoffs: {
      pros: ["Objective ground truth for SQL performance tuning."],
      cons: ["`EXPLAIN ANALYZE` runs the query for real—be careful with mutating queries."],
      pitfalls: ["Testing query plans on a 100-row local DB where Postgres rightly chooses `Seq Scan`, and assuming prod with 10M rows behaves the same."]
    },
    interviewQA: [
      { q: "What does a large discrepancy between `rows=` (estimated) and `actual rows=` in `EXPLAIN ANALYZE` indicate?", a: "Stale table statistics or correlated columns—run `ANALYZE table_name` (or create extended statistics) so the query planner chooses the right join/index." }
    ]
  },

  "transactions": {
    title: "Database Transactions (ACID)",
    tagline: "Grouping multiple SQL operations into an all-or-nothing atomic unit that survives crashes and concurrency.",
    diagramType: "default",
    intuition: "Transferring \$100 means subtracting \$100 from Alice and adding \$100 to Bob. A transaction guarantees that if the power goes out halfway, neither happens—never half a transfer.",
    howItWorks: [
      "Atomicity: All statements commit together or roll back together.",
      "Consistency: Constraints (FKs, CHECK, UNIQUE) hold before and after.",
      "Isolation: Concurrent transactions don't corrupt each other's view.",
      "Durability: Committed changes survive crashes via Write-Ahead Log (WAL)."
    ],
    deepDive: `Keep transactions **short**! Never make an external HTTP or LLM API call *inside* an open SQL transaction—holding locks for 5 seconds while waiting on OpenAI will stall your entire database.`,
    codeExample: {
      language: "sql",
      title: "Atomic Outbox Write",
      code: `BEGIN;
UPDATE jobs SET status = 'completed' WHERE id = $1;
INSERT INTO outbox_events (topic, payload) VALUES ('job.done', $2);
COMMIT;`
    },
    tradeoffs: {
      pros: ["Guarantees data integrity under crashes and concurrent writes."],
      cons: ["Long-running transactions hold locks and block vacuuming in Postgres."],
      pitfalls: ["Calling an external LLM/HTTP API inside an open `BEGIN ... COMMIT` block."]
    },
    interviewQA: [
      { q: "Why is calling an external API inside a database transaction an anti-pattern?", a: "It holds DB connections and row locks open for seconds of unpredictable network latency, starving the connection pool and causing lock contention." }
    ]
  },

  "isolation levels": {
    title: "Transaction Isolation Levels",
    tagline: "Controlling what concurrent transactions can see (`Read Committed`, `Repeatable Read`, `Serializable`).",
    diagramType: "default",
    intuition: "Isolation levels trade off concurrency speed against subtle anomalies like dirty reads, non-repeatable reads, and phantom writes.",
    howItWorks: [
      "Read Committed (Postgres default): Each statement sees the latest committed snapshot. Fast, but two reads in one tx can see different values.",
      "Repeatable Read: Entire transaction sees a consistent snapshot from start; concurrent conflicting writes fail with serialization error.",
      "Serializable: Strictest—behaves as if transactions ran one by one; requires retry logic on serialization failures."
    ],
    deepDive: `Postgres uses MVCC (Multi-Version Concurrency Control), so readers never block writers and writers never block readers! When using \`Repeatable Read\` or \`Serializable\` (e.g., for financial/quota balances), your app MUST retry on SQLSTATE \`40001\`.`,
    codeExample: {
      language: "sql",
      title: "Setting Snapshot Isolation",
      code: `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
-- Consistent snapshot across multiple SELECTs
COMMIT;`
    },
    tradeoffs: {
      pros: ["Prevents subtle race conditions and lost updates without heavy table locks."],
      cons: ["Higher isolation levels can abort with `40001` serialization errors, requiring app retries."],
      pitfalls: ["Doing read-then-update balance checks under `Read Committed` without `SELECT ... FOR UPDATE` or atomic `UPDATE ... WHERE balance >= cost`."]
    },
    interviewQA: [
      { q: "Under Postgres default `Read Committed`, how do you safely deduct from a user's token quota?", a: "Use an atomic conditional update (`UPDATE quotas SET remaining = remaining - $1 WHERE tenant_id = $2 AND remaining >= $1`) or `SELECT ... FOR UPDATE`, rather than reading in Python and updating separately." }
    ]
  },

  "locking": {
    title: "Database Locking",
    tagline: "Row-level locks (`FOR UPDATE`, `SKIP LOCKED`) and advisory locks coordinating concurrent writers safely.",
    diagramType: "default",
    intuition: "When 10 background workers poll the same Postgres jobs table, `SELECT ... FOR UPDATE SKIP LOCKED` lets each worker grab a different row without blocking each other.",
    howItWorks: [
      "Row locks (`FOR UPDATE`): Lock selected rows until `COMMIT` so concurrent transactions wait.",
      "`FOR UPDATE SKIP LOCKED`: Immediately skip rows locked by other workers—ideal for DB-backed job queues.",
      "Always acquire multiple locks in a consistent order (e.g., sorted IDs) to prevent deadlocks."
    ],
    deepDive: `PostgreSQL's \`FOR UPDATE SKIP LOCKED\` is a battle-tested pattern for building reliable job queues without adding a separate broker at small-to-medium scale.`,
    codeExample: {
      language: "sql",
      title: "Concurrent Worker Claim with SKIP LOCKED",
      code: `SELECT id, payload FROM jobs
WHERE status = 'queued'
ORDER BY created_at
LIMIT 1
FOR UPDATE SKIP LOCKED;`
    },
    tradeoffs: {
      pros: ["Simple, ACID-safe coordination without extra distributed lock services."],
      cons: ["Lock contention hurts throughput on hot rows (e.g., single global counter row)."],
      pitfalls: ["Locking rows in inconsistent order across two transactions, triggering deadlocks."]
    },
    interviewQA: [
      { q: "How does `FOR UPDATE SKIP LOCKED` enable multi-worker job queues in Postgres?", a: "Each worker atomically claims the next unlocked `queued` row while immediately skipping rows currently locked by other workers, eliminating contention and duplicate processing." }
    ]
  },

  "connection pools": {
    title: "Connection Pools",
    tagline: "Reusing a bounded set of persistent DB connections (app-side + PgBouncer) to avoid handshake overhead and DB overload.",
    diagramType: "default",
    intuition: "Opening a new Postgres TCP + TLS connection takes ~20–50ms and spawns an OS backend process on the DB server. A pool keeps 10–20 warm connections ready to borrow in < 0.1ms.",
    howItWorks: [
      "App-side pool (`asyncpg` / SQLAlchemy `QueuePool`): Maintains `min_size` to `max_size` connections per worker.",
      "Proxy pool (`PgBouncer` in transaction-pooling mode): Multiplexes thousands of serverless/pod connections onto ~50–100 real Postgres connections.",
      "Configure `pool_timeout` and `max_lifetime` to recover from stale/dropped connections."
    ],
    deepDive: `Math check: If you have 20 FastAPI pods × 4 workers × pool_size=10 = **800 connections**—enough to crush a medium Postgres instance! Always size \`pods × workers × pool_size\` or put PgBouncer in front.`,
    codeExample: {
      language: "python",
      title: "Bounded asyncpg Pool",
      code: `pool = await asyncpg.create_pool(
    dsn=DATABASE_URL, min_size=2, max_size=10, command_timeout=15.0
)`
    },
    tradeoffs: {
      pros: ["Sub-millisecond connection borrow; protects Postgres RAM/CPU from connection storms."],
      cons: ["Transaction-mode PgBouncer breaks session-level features like `SET LOCAL` or prepared statements unless configured carefully."],
      pitfalls: ["Opening a new DB connection per HTTP request or scaling pods without sizing total `max_connections`."]
    },
    interviewQA: [
      { q: "Why do Kubernetes autoscaling and serverless functions often need PgBouncer?", a: "Each pod/function opens its own connection pool; scaling to 100 instances can exceed Postgres's `max_connections` and waste GBs of DB RAM unless PgBouncer multiplexes them." }
    ]
  },

  "schema migrations": {
    title: "Schema Migrations",
    tagline: "Version-controlled, zero-downtime database schema evolution using expand-and-contract patterns.",
    diagramType: "default",
    intuition: "Renaming a column in a live database while old app pods are still running crashes production immediately. Safe migrations add the new column first, backfill, switch code, and drop the old column later.",
    howItWorks: [
      "Track migrations in Git using Alembic (Python) or Flyway/Prisma.",
      "Use Expand-and-Contract: (1) Add nullable new column, (2) Deploy code writing both & reading new, (3) Backfill old rows, (4) Drop old column in a later deploy.",
      "Always use `CREATE INDEX CONCURRENTLY` and set `lock_timeout` on `ALTER TABLE`."
    ],
    deepDive: `Never run \`ALTER TABLE\` with a long lock without \`SET lock_timeout = '3s'\`—a waiting \`ALTER TABLE\` blocks *all* subsequent \`SELECT\`s behind it in Postgres's lock queue!`,
    codeExample: {
      language: "sql",
      title: "Safe Lock-Bounded Migration",
      code: `SET lock_timeout = '3s';
ALTER TABLE users ADD COLUMN org_id UUID NULL;`
    },
    tradeoffs: {
      pros: ["Zero-downtime deploys and clean rollback compatibility."],
      cons: ["Requires splitting breaking renames across 2–3 deployments."],
      pitfalls: ["Adding a `NOT NULL` column with a non-constant default on older DBs or running `CREATE INDEX` without `CONCURRENTLY` on huge tables."]
    },
    interviewQA: [
      { q: "How do you rename a column on a live 50M-row table with zero downtime?", a: "Use Expand-and-Contract: add the new column, dual-write in app code, backfill historical rows in batches, deploy code reading the new column, and finally drop the old column." }
    ]
  },

  "normalization": {
    title: "Normalization vs Denormalization",
    tagline: "Structuring relational tables to eliminate redundant data anomalies while selectively denormalizing for read speed.",
    diagramType: "default",
    intuition: "If a user's email is copied into 10,000 order rows, changing their email means updating 10,000 rows. Normalization stores it once in `users` and references `user_id`.",
    howItWorks: [
      "1NF: Atomic column values (no comma-separated lists).",
      "2NF/3NF: Every non-key column depends only on the primary key ('the key, the whole key, and nothing but the key').",
      "Denormalize intentionally (e.g., caching `chunk_count` or storing `snapshot_price` on an invoice) when read/audit requirements justify it."
    ],
    deepDive: `Some denormalization is required for historical correctness: an invoice MUST store the price at purchase time rather than joining live product price!`,
    codeExample: {
      language: "sql",
      title: "Normalized Schema with Intentional Snapshot",
      code: `-- Normalized: orders.user_id -> users.id
-- Intentional snapshot: order_items.unit_price_cents (historical fact)`
    },
    tradeoffs: {
      pros: ["Prevents update/delete anomalies and minimizes write amplification."],
      cons: ["Heavy analytical reads may require multi-table joins (solved via read replicas or materialized views)."],
      pitfalls: ["Storing comma-separated IDs in a text column instead of a junction table."]
    },
    interviewQA: [
      { q: "When is denormalization the right choice in Postgres?", a: "For immutable historical snapshots (e.g., price at checkout, prompt text at run time) or pre-aggregated counters where join cost hurts p99 read latency." }
    ]
  },

  "postgresql jsonb": {
    title: "PostgreSQL JSONB",
    tagline: "Storing, indexing (GIN), and querying semi-structured JSON documents inside relational Postgres tables.",
    diagramType: "default",
    intuition: "AI workflows produce dynamic metadata—tool arguments, LLM response headers, varying document attributes. `JSONB` stores binary-parsed JSON so you get schema flexibility without spinning up MongoDB.",
    howItWorks: [
      "Store semi-structured attributes in a `JSONB` column (parsed binary format, unlike plain `JSON`).",
      "Query fields with `->` (JSON), `->>` (text), and `@>` (containment).",
      "Add a `GIN` index (`jsonb_path_ops`) for fast containment queries."
    ],
    deepDive: `Rule of thumb: Keep core relational/filter columns (\`id\`, \`tenant_id\`, \`status\`, \`created_at\`) as typed SQL columns with B-Tree indexes, and put flexible/extensible metadata in \`JSONB\`.`,
    codeExample: {
      language: "sql",
      title: "GIN-Indexed JSONB Containment Query",
      code: `CREATE INDEX idx_chunks_meta ON doc_chunks USING gin (metadata jsonb_path_ops);

SELECT id FROM doc_chunks
WHERE metadata @> '{"source": "confluence", "lang": "en"}';`
    },
    tradeoffs: {
      pros: ["Combines relational ACID integrity with flexible document metadata in one DB."],
      cons: ["Larger storage per key than typed columns; no automatic foreign keys inside JSONB."],
      pitfalls: ["Dumping every column into one giant `JSONB` blob and losing relational constraints and clean B-Tree sorting."]
    },
    interviewQA: [
      { q: "What is the difference between `JSON` and `JSONB` in PostgreSQL?", a: "`JSON` stores raw text (re-parsed on every query), while `JSONB` stores decomposed binary data that supports GIN indexing and fast key/containment lookups." }
    ]
  },

  "redis data structures and cache invalidation": {
    title: "Redis Data Structures & Cache Invalidation",
    tagline: "In-memory strings, hashes, sorted sets, and streams for sub-ms caching, rate limits, and pub/sub—plus safe invalidation.",
    diagramType: "default",
    intuition: "Redis is your sub-millisecond scratchpad. Beyond simple key-value caching, its atomic Sorted Sets and Hashes power rate limiters, leaderboards, and session state.",
    howItWorks: [
      "Use Strings (with TTL) for cache-aside, Hashes for structured objects, Sorted Sets (`ZSET`) for sliding-window rate limits, Streams for lightweight queues.",
      "Cache-Aside: Check Redis → on miss, query DB → `SET key val EX ttl`.",
      "Invalidation: Set explicit TTLs + delete/version keys on source writes (`v2:doc:123`)."
    ],
    deepDive: `Prevent **Cache Stampede** (when a hot key expires and 500 concurrent requests all hit Postgres simultaneously) using singleflight/mutex locking or probabilistic early expiration.`,
    codeExample: {
      language: "python",
      title: "Cache-Aside with TTL",
      code: `val = redis.get(key)
if val is None:
    val = fetch_from_db(key)
    redis.setex(key, 300, val)  # 5-min TTL`
    },
    tradeoffs: {
      pros: ["Sub-millisecond latency and atomic operations (INCR, Lua scripts, ZADD)."],
      cons: ["RAM-bound cost; volatile unless AOF/RDB persistence is configured."],
      pitfalls: ["Caching without a TTL (`SET` instead of `SETEX`), or forgetting `tenant_id` in cache keys."]
    },
    interviewQA: [
      { q: "What is a Cache Stampede and how do you prevent it?", a: "When a popular cached key expires and hundreds of concurrent requests miss simultaneously and hammer the DB. Prevent it with request coalescing (singleflight/lock), jittered TTLs, or stale-while-revalidate." }
    ]
  },

  // === p1-t5: Testing and software quality ===
  "unit": {
    title: "Unit Tests",
    tagline: "Fast, isolated tests verifying individual pure functions and business logic in milliseconds.",
    diagramType: "default",
    intuition: "Unit tests check that `rrf_fuse()` or `pack_chunks()` works on edge cases (empty lists, ties, max budgets) in 2 milliseconds with zero network or database calls.",
    howItWorks: [
      "Test pure logic, edge cases, and error paths in isolation.",
      "Mock external network/LLM boundaries so tests run deterministically offline.",
      "Keep execution under a few seconds for the entire unit suite."
    ],
    deepDive: `In AI engineering, unit-test all deterministic scaffolding: chunkers, token budget packers, citation validators, Pydantic schemas, RRF fusion, and tool argument sanitizers.`,
    codeExample: {
      language: "python",
      title: "Fast Unit Test with pytest",
      code: `def test_pack_chunks_respects_budget():
    chunks = [Chunk(tokens=600), Chunk(tokens=500)]
    assert len(pack_chunks(chunks, max_tokens=800)) == 1`
    },
    tradeoffs: {
      pros: ["Instant feedback (< 1s), zero flakiness, pinpoints exact regressions."],
      cons: ["Cannot catch real SQL, network, or LLM integration bugs."],
      pitfalls: ["Over-mocking internal functions so tests only prove your mocks work."]
    },
    interviewQA: [
      { q: "Which parts of an LLM/RAG system should be covered by deterministic unit tests?", a: "Chunking/splitting, token counting & budget packing, RRF fusion, citation ID validation, Pydantic schema parsing, PII redaction, and retry/backoff logic." }
    ]
  },

  "integration": {
    title: "Integration Tests",
    tagline: "Verifying that your code works end-to-end with real databases, caches, and HTTP routers.",
    diagramType: "default",
    intuition: "Unit tests can't tell you your SQL query has a syntax error or your pgvector index fails with NULLs. Integration tests run against real Postgres/Redis instances.",
    howItWorks: [
      "Spin up real Postgres/Redis (via Docker Compose or Testcontainers).",
      "Run schema migrations and test repository/API endpoints end-to-end.",
      "Roll back transactions or truncate tables between tests for isolation."
    ],
    deepDive: `Use FastAPI's \`TestClient\` / \`httpx.AsyncClient(app=app)\` against a real test database while stubbing only external paid LLM APIs at the HTTP boundary.`,
    codeExample: {
      language: "python",
      title: "Async FastAPI Integration Test",
      code: `async def test_create_and_fetch_doc(async_client, db_session):
    res = await async_client.post("/v1/docs", json={"title": "Policy"})
    assert res.status_code == 201`
    },
    tradeoffs: {
      pros: ["Catches real SQL, migration, serialization, and auth middleware bugs."],
      cons: ["Slower than unit tests; requires container runtime in CI."],
      pitfalls: ["Testing against SQLite in CI when production uses PostgreSQL + pgvector (SQLite hides Postgres-specific bugs!)."]
    },
    interviewQA: [
      { q: "Why is testing against SQLite a bad substitute for PostgreSQL integration tests?", a: "SQLite lacks Postgres types (`JSONB`, `UUID`, `vector`), `GIN` indexes, `FOR UPDATE SKIP LOCKED`, and strict type/constraint behavior." }
    ]
  },

  "contract and end-to-end tests": {
    title: "Contract & End-to-End (E2E) Tests",
    tagline: "Ensuring API/event schemas match consumer expectations (Contract) and full user journeys work (E2E).",
    diagramType: "default",
    intuition: "Contract tests catch when Service A renames a Kafka event field that Service B depends on; E2E tests walk through the full UI/API flow like a real user.",
    howItWorks: [
      "Contract tests: Validate OpenAPI / JSON Schema / Protobuf compatibility between producer and consumer.",
      "E2E tests: Exercise full critical paths (upload doc → ingest → query → verify citation) in staging."
    ],
    deepDive: `Keep E2E tests focused on a few critical smoke journeys (they are slower and more brittle), while relying on unit + integration + contract tests for the bulk of coverage.`,
    codeExample: {
      language: "python",
      title: "Schema Contract Assertion",
      code: `def test_tool_event_contract():
    event = emit_tool_completed_event(...)
    ToolCompletedV1.model_validate(event)  # fails if breaking field change`
    },
    tradeoffs: {
      pros: ["Catches cross-service breaking changes and full-stack wiring bugs."],
      cons: ["E2E suites can be slow and flaky if tied to external live APIs."],
      pitfalls: ["Writing 200 slow E2E tests instead of following the testing pyramid."]
    },
    interviewQA: [
      { q: "What problem do Contract Tests solve in microservices and event-driven systems?", a: "They verify producer and consumer agree on exact request/event schemas independently, catching breaking changes in CI before deployment without needing all services running together." }
    ]
  },

  "pytest fixtures": {
    title: "Pytest Fixtures",
    tagline: "Composable, scoped setup/teardown helpers (`function`, `module`, `session`) for clean, DRY tests.",
    diagramType: "default",
    intuition: "Instead of copy-pasting DB setup and user creation into 50 tests, fixtures provide reusable building blocks with automatic cleanup after `yield`.",
    howItWorks: [
      "Define `@pytest.fixture(scope='session')` in `conftest.py`.",
      "Use `yield resource` to run teardown after the test finishes.",
      "Inject fixtures by parameter name in test functions."
    ],
    deepDive: `Combine \`scope="session"\` for expensive containers/migrations with \`scope="function"\` transaction rollbacks for blazing-fast, isolated DB tests.`,
    codeExample: {
      language: "python",
      title: "Yield Fixture with Automatic Cleanup",
      code: `@pytest.fixture
def temp_workspace(tmp_path):
    ws = tmp_path / "docs"
    ws.mkdir()
    yield ws
    # tmp_path is cleaned up automatically`
    },
    tradeoffs: {
      pros: ["Eliminates test boilerplate and guarantees resource teardown."],
      cons: ["Overly magical nested fixtures in `conftest.py` can be hard to trace."],
      pitfalls: ["Mutating a `session`-scoped fixture inside one test and breaking later tests."]
    },
    interviewQA: [
      { q: "How do pytest fixture scopes (`function` vs `session`) optimize test suite speed?", a: "Expensive one-time setup (DB container, migrations) uses `session` scope, while per-test isolation uses `function` scope (e.g., wrapping each test in a rolled-back DB transaction)." }
    ]
  },

  "mocks": {
    title: "Mocks, Stubs & Fakes",
    tagline: "Replacing expensive or non-deterministic external dependencies (LLM APIs, payment gateways) in tests.",
    diagramType: "default",
    intuition: "You don't want unit tests spending \$5 on OpenAI or failing because Wi-Fi blinked. A Fake/Stub returns deterministic canned responses—including simulated 429s and timeouts.",
    howItWorks: [
      "Stub/Fake: Lightweight in-memory implementation of a Protocol (e.g., `FakeLLMClient`).",
      "Mock (`unittest.mock.AsyncMock`): Verifies how many times a dependency was called and with what arguments.",
      "Use `respx` or `httpx.MockTransport` to simulate HTTP 429/500/timeouts cleanly."
    ],
    deepDive: `Prefer **Fakes** (implementing a clean \`Protocol\` interface) over \`unittest.mock.patch\` on deep internal modules—fakes survive refactors cleanly.`,
    codeExample: {
      language: "python",
      title: "Clean Protocol Fake for LLM Testing",
      code: `class FakeLLM:
    def __init__(self, reply: str): self.reply = reply
    async def generate(self, prompt: str) -> str:
        return self.reply`
    },
    tradeoffs: {
      pros: ["Deterministic, free, offline tests; easy simulation of rare 429/timeout failures."],
      cons: ["Mocks can drift from real provider behavior if never validated against contract/live tests."],
      pitfalls: ["Mocking the exact function you're supposed to be testing!"]
    },
    interviewQA: [
      { q: "Why are Protocol-based Fakes often better than `mock.patch`?", a: "Fakes test against a stable interface without coupling tests to private internal import paths, making refactoring much safer." }
    ]
  },

  "property-based testing": {
    title: "Property-Based Testing (Hypothesis)",
    tagline: "Generating hundreds of randomized edge-case inputs automatically to verify invariants hold for all inputs.",
    diagramType: "default",
    intuition: "Humans test `'hello world'`; Hypothesis tests `''`, `'\\x00'`, 10,000 emojis, and negative numbers—finding corner-case crashes you'd never think to write.",
    howItWorks: [
      "Decorate tests with `@given(st.text(), st.integers(min_value=1))`.",
      "Assert invariant properties (e.g., 'chunker never drops characters', 'token count ≤ budget').",
      "When a failure is found, Hypothesis automatically shrinks it to the minimal failing input."
    ],
    deepDive: `Awesome for parsers, chunkers, token-budget packers, PII redactors, and serialization round-trips (\`decode(encode(x)) == x\`).`,
    codeExample: {
      language: "python",
      title: "Testing Chunker Invariants with Hypothesis",
      code: `from hypothesis import given, strategies as st

@given(st.text(min_size=1), st.integers(min_value=1, max_value=100))
def test_chunks_never_exceed_limit(text, max_len):
    for chunk in split_text(text, max_len=max_len):
        assert len(chunk) <= max_len`
    },
    tradeoffs: {
      pros: ["Uncovers Unicode, empty-input, and boundary bugs automatically."],
      cons: ["Requires thinking in invariants rather than concrete input/output pairs."],
      pitfalls: ["Running Hypothesis on slow network calls instead of fast pure functions."]
    },
    interviewQA: [
      { q: "What makes a function a great candidate for property-based testing?", a: "Pure functions with clear invariants—like parsers, encoders/decoders, chunkers, and budget packers—where you can assert rules across arbitrary inputs." }
    ]
  },

  "test containers": {
    title: "Testcontainers",
    tagline: "Programmatically spinning up ephemeral Docker containers (Postgres+pgvector, Redis, Kafka) during test runs.",
    diagramType: "default",
    intuition: "Instead of mocking Postgres or maintaining a shared staging DB that tests corrupt, Testcontainers boots a fresh real Postgres+pgvector container for your test run and destroys it right after.",
    howItWorks: [
      "Install `testcontainers[postgres,redis]`.",
      "Start a session-scoped container in `conftest.py` (`pgvector/pgvector:pg16`).",
      "Run migrations, execute integration tests, and auto-cleanup on exit."
    ],
    deepDive: `Ensures 100% parity between local dev, GitHub Actions CI, and production database engines.`,
    codeExample: {
      language: "python",
      title: "Session-Scoped pgvector Testcontainer",
      code: `from testcontainers.postgres import PostgresContainer

@pytest.fixture(scope="session")
def pg_url():
    with PostgresContainer("pgvector/pgvector:pg16") as pg:
        yield pg.get_connection_url()`
    },
    tradeoffs: {
      pros: ["Real DB engine parity with zero manual setup or cross-test pollution."],
      cons: ["Requires Docker daemon available in local dev and CI; adds ~3–5s startup."],
      pitfalls: ["Booting a fresh container *per test* instead of once per test session."]
    },
    interviewQA: [
      { q: "How do Testcontainers improve CI reliability?", a: "Each CI run gets an isolated, reproducible real database/broker container matching production versions, eliminating shared-state flakiness and SQLite-vs-Postgres mismatches." }
    ]
  },

  "static analysis": {
    title: "Static Analysis",
    tagline: "Automated code inspection for security flaws, dead code, complexity, and type bugs without executing the program.",
    diagramType: "default",
    intuition: "Static analysis is an automated senior reviewer scanning every line on every commit for SQL injection, hardcoded secrets, unused imports, and type mismatches.",
    howItWorks: [
      "Run `ruff` (linting + security rules `S`), `bandit` (security), `mypy`/`pyright` (types) in pre-commit and CI.",
      "Fail builds on high-severity findings (e.g., `eval()`, hardcoded tokens, shell=True)."
    ],
    deepDive: `Fast static checks catch entire classes of bugs in < 2 seconds before human reviewers ever look at a PR.`,
    codeExample: {
      language: "bash",
      title: "Fast CI Static Analysis Gate",
      code: `ruff check . && ruff format --check . && mypy src/`
    },
    tradeoffs: {
      pros: ["Instant, consistent enforcement of security and code quality standards."],
      cons: ["Occasional false positives require targeted `# noqa` with explanation."],
      pitfalls: ["Disabling rules globally instead of fixing the underlying unsafe pattern."]
    },
    interviewQA: [
      { q: "What security bugs can static analysis catch before runtime in Python?", a: "SQL string formatting, `subprocess(..., shell=True)`, `yaml.load` instead of `safe_load`, `pickle` deserialization, and hardcoded secrets." }
    ]
  },

  "linting": {
    title: "Linting & Formatting (`ruff`)",
    tagline: "Enforcing consistent code style, import sorting, and bug-pattern rules automatically across a team.",
    diagramType: "default",
    intuition: "Arguments over single vs double quotes or unused imports waste engineering time. `ruff` formats and lints an entire repo in milliseconds.",
    howItWorks: [
      "Configure rules in `pyproject.toml` under `[tool.ruff]`.",
      "Run `ruff format` and `ruff check --fix` locally / in pre-commit.",
      "Enforce `--check` in CI."
    ],
    deepDive: `Beyond style, enable Ruff's \`B\` (flake8-bugbear), \`ASYNC\` (async pitfalls!), and \`I\` (isort) rule sets—they catch real bugs like mutable default arguments and blocking calls inside async functions.`,
    codeExample: {
      language: "toml",
      title: "Ruff Config with Async & Bugbear Rules",
      code: `[tool.ruff.lint]
select = ["E", "F", "I", "B", "ASYNC", "S"]`
    },
    tradeoffs: {
      pros: ["Zero style bikeshedding in PRs; catches real async/bugbear mistakes."],
      cons: ["Reformatting an existing large repo creates one noisy commit."],
      pitfalls: ["Running formatting only on CI without local pre-commit/IDE integration."]
    },
    interviewQA: [
      { q: "Which Ruff rule families are especially valuable for FastAPI/async AI services?", a: "`ASYNC` (catches blocking calls inside async functions), `B` (bugbear), and `S` (Bandit security checks)." }
    ]
  },

  "type checking": {
    title: "Type Checking (`mypy` / `pyright`)",
    tagline: "Verifying type soundness across all modules in CI to catch `None` dereferences and interface mismatches.",
    diagramType: "default",
    intuition: "Most Python production crashes are `AttributeError: 'NoneType' object has no attribute ...`. A type checker forces you to handle `None` before deploying.",
    howItWorks: [
      "Run `pyright` or `mypy --strict src/` in CI.",
      "Enable `disallow_untyped_defs` and `strict_optional` on new code.",
      "Narrow `Optional` types with `if x is None: raise ...`."
    ],
    deepDive: `Adopt strict typing incrementally: enable strict mode on \`src/core/\` first so legacy scripts don't block adoption.`,
    codeExample: {
      language: "toml",
      title: "Mypy Config in pyproject.toml",
      code: `[tool.mypy]
python_version = "3.11"
warn_return_any = true
disallow_untyped_defs = true`
    },
    tradeoffs: {
      pros: ["Eliminates `NoneType` crashes and makes large refactors safe."],
      cons: ["Third-party libraries without stubs may need `# type: ignore` or stub packages."],
      pitfalls: ["Using `cast()` or `# type: ignore` to silence real bugs instead of fixing types."]
    },
    interviewQA: [
      { q: "How do you introduce `mypy` into an existing untyped Python codebase?", a: "Start with `check_untyped_defs = true` globally, enforce `disallow_untyped_defs = true` per-module on new directories, and ratchet coverage upward in CI." }
    ]
  },

  "coverage and regression tests": {
    title: "Coverage & Regression Tests",
    tagline: "Tracking tested code paths (`pytest-cov`) and adding permanent tests for every production bug fixed.",
    diagramType: "default",
    intuition: "Whenever a bug hits production, write a regression test that reproduces it *before* fixing it—guaranteeing that exact bug can never come back.",
    howItWorks: [
      "Run `pytest --cov=src --cov-report=term-missing` to spot untested error/fallback branches.",
      "For every bug fix PR, require a failing-then-passing regression test.",
      "Pair code coverage with AI eval regression suites for prompt/RAG behavior."
    ],
    deepDive: `80% meaningful coverage (testing branches, errors, and edge cases) beats 100% vanity coverage that only tests happy paths without assertions.`,
    codeExample: {
      language: "bash",
      title: "Running Pytest with Branch Coverage",
      code: `pytest --cov=src --cov-branch --cov-fail-under=80`
    },
    tradeoffs: {
      pros: ["Prevents bug recurrence and highlights untested error-handling paths."],
      cons: ["Chasing 100% coverage encourages brittle, low-value tests."],
      pitfalls: ["Measuring line coverage without branch coverage or meaningful assertions."]
    },
    interviewQA: [
      { q: "Why is 100% line coverage a misleading target?", a: "Code can execute 100% of lines in happy-path tests with weak assertions while still missing edge cases, concurrency races, and error branches." }
    ]
  },

  // === p1-t6: Production readiness ===
  "structured logging": {
    title: "Structured Logging",
    tagline: "Emitting machine-parseable JSON logs with consistent fields (`level`, `trace_id`, `tenant_id`, `latency_ms`).",
    diagramType: "default",
    intuition: "Searching `print('error happened for user')` across 20 pods is hopeless. JSON logs let Datadog/ELK filter `tenant_id='acme' AND status>=500` in 1 second.",
    howItWorks: [
      "Use `structlog` or `python-json-logger` writing JSON to `stdout`.",
      "Bind request-scoped context (`request_id`, `tenant_id`) once at middleware.",
      "Never log secrets, API keys, or raw PII."
    ],
    deepDive: `Always write logs to \`stdout\`/\`stderr\` in containers—never manage local rotating log files inside ephemeral Kubernetes pods.`,
    codeExample: {
      language: "python",
      title: "Structured JSON Log Event",
      code: `logger.info("rag_query_completed", tenant_id="acme", top_k=5, latency_ms=142.3)`
    },
    tradeoffs: {
      pros: ["Instant filtering, alerting, and aggregation across distributed pods."],
      cons: ["Verbose logs can drive up log ingestion bills—use INFO/WARN wisely."],
      pitfalls: ["Logging full user prompts or JWT `Authorization` headers in plaintext."]
    },
    interviewQA: [
      { q: "Why should containerized services log JSON to `stdout` instead of local files?", a: "Containers are ephemeral; orchestrators (Kubernetes/ECS) collect `stdout` streams centrally without risking disk-full crashes inside pods." }
    ]
  },

  "correlation ids": {
    title: "Correlation IDs",
    tagline: "Propagating a unique request ID across API gateways, async workers, DB queries, and LLM calls.",
    diagramType: "default",
    intuition: "One user click might trigger an API gateway, a RAG service, a Kafka job, and 3 LLM calls. A Correlation ID stitches all their scattered logs into one readable story.",
    howItWorks: [
      "Accept `X-Request-ID` (or OpenTelemetry `traceparent`) at the edge, or generate a UUID4 if missing.",
      "Store in `contextvars` and auto-attach to every log line and outbound HTTP/Kafka header.",
      "Return the ID in the HTTP response header & error body so users can quote it to support."
    ],
    deepDive: `When using OpenTelemetry, \`trace_id\` serves as the universal correlation ID across logs, metrics exemplars, and distributed traces.`,
    codeExample: {
      language: "python",
      title: "FastAPI Correlation ID Middleware",
      code: `req_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
request_id_var.set(req_id)
response = await call_next(request)
response.headers["X-Request-ID"] = req_id`
    },
    tradeoffs: {
      pros: ["Cuts cross-service incident debugging time from hours to seconds."],
      cons: ["Requires propagation across async queues/threads explicitly."],
      pitfalls: ["Forgetting to forward `X-Request-ID` / `traceparent` when enqueuing background jobs."]
    },
    interviewQA: [
      { q: "How do you preserve a Correlation ID across an asynchronous Kafka or Celery job?", a: "Inject the `trace_id` / `correlation_id` into the message headers/payload when publishing, and restore it into `contextvars`/OTel context when the worker consumes it." }
    ]
  },

  "configuration management": {
    title: "Configuration Management",
    tagline: "Validating typed environment configuration at startup (`pydantic-settings`) following 12-Factor App principles.",
    diagramType: "default",
    intuition: "Hardcoding `localhost:5432` or discovering a missing `OPENAI_API_KEY` 3 hours after deploy is painful. Fail fast at boot if any required config is missing or invalid.",
    howItWorks: [
      "Keep config in environment variables / ConfigMaps, separate from code.",
      "Parse & validate all env vars at startup using `pydantic_settings.BaseSettings`.",
      "Never commit `.env` files with real credentials to Git."
    ],
    deepDive: `Fail-fast startup validation catches typos (\`DATABASE_URL\` missing) during rollout health checks so Kubernetes aborts the bad deploy automatically.`,
    codeExample: {
      language: "python",
      title: "Fail-Fast Config with pydantic-settings",
      code: `from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    openai_api_key: str
    max_context_tokens: int = 16384

settings = Settings()  # Crashes immediately at boot if missing!`
    },
    tradeoffs: {
      pros: ["Same Docker image runs in dev, staging, and prod; instant startup validation."],
      cons: ["Requires pod restart or dynamic reloader for runtime config changes."],
      pitfalls: ["Reading `os.getenv('KEY')` lazily inside an error handler that only runs weeks later."]
    },
    interviewQA: [
      { q: "Why should configuration be validated eagerly at application startup?", a: "Fail-fast validation causes broken deployments to fail readiness probes immediately during rollout rather than crashing on live user traffic later." }
    ]
  },

  "secrets": {
    title: "Secrets Management",
    tagline: "Storing, injecting, and rotating API keys, DB passwords, and signing keys safely outside source control.",
    diagramType: "security-guardrails",
    intuition: "Never put API keys in Git, Dockerfiles, or frontend JS. Secrets belong in a vault (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault) injected at runtime.",
    howItWorks: [
      "Store secrets in a dedicated Secrets Manager / KMS.",
      "Inject into pods via IAM roles /CSI driver at runtime (never bake into Docker `ENV` or `ARG`).",
      "Support zero-downtime key rotation (accept both old & new key briefly)."
    ],
    deepDive: `Enable pre-commit secret scanning (\`gitleaks\` / \`trufflehog\`) so an accidentally pasted key never reaches GitHub history.`,
    codeExample: {
      language: "text",
      title: "Secret Hygiene Checklist",
      code: `1. Never commit .env or keys to Git (use gitleaks)
2. Never bake secrets into Docker layers (ENV/COPY)
3. Never log settings/headers containing secrets`
    },
    tradeoffs: {
      pros: ["Audit trails, encryption at rest, easy rotation without rebuilding images."],
      cons: ["Adds IAM/KMS integration setup."],
      pitfalls: ["Printing `settings.model_dump()` at startup, leaking `openai_api_key` into CloudWatch logs!"]
    },
    interviewQA: [
      { q: "Why is passing a secret via Dockerfile `ARG` or `ENV` dangerous?", a: "Docker image layers and build metadata preserve `ARG`/`ENV` values, allowing anyone who can pull or `docker history` the image to extract the secret." }
    ]
  },

  "health checks": {
    title: "Health Checks (Liveness & Readiness)",
    tagline: "Distinguishing whether a process is alive (`/healthz`) vs ready to serve traffic (`/readyz`).",
    diagramType: "default",
    intuition: "If Postgres blips for 2 seconds, your pod shouldn't be killed and restarted (liveness)—it just needs to stop receiving new HTTP traffic until DB reconnects (readiness).",
    howItWorks: [
      "Liveness (`/healthz`): Lightweight check that the event loop isn't deadlocked. Failure = restart pod.",
      "Readiness (`/readyz`): Verifies critical dependencies (DB pool, Redis, loaded ML model). Failure = remove pod from Load Balancer.",
      "Startup probe: Gives slow-loading models (e.g., 60s GPU weight load) time before liveness kicks in."
    ],
    deepDive: `NEVER check external third-party APIs (like OpenAI) inside \`/healthz\` or \`/readyz\`—if OpenAI has a blip, Kubernetes would mark all your pods unhealthy and restart them in a death spiral!`,
    codeExample: {
      language: "python",
      title: "Separate Liveness & Readiness Endpoints",
      code: `@app.get("/healthz")
async def liveness(): return {"status": "alive"}

@app.get("/readyz")
async def readiness(pool=Depends(get_db_pool)):
    await pool.fetchval("SELECT 1")
    return {"status": "ready"}`
    },
    tradeoffs: {
      pros: ["Enables zero-downtime rolling deploys and automatic recovery from wedged pods."],
      cons: ["Putting heavy queries or external APIs in probes causes cascading restarts."],
      pitfalls: ["Checking external OpenAI/Stripe availability inside `/healthz`."]
    },
    interviewQA: [
      { q: "What is the critical difference between a Kubernetes Liveness probe and Readiness probe?", a: "Liveness restarts the container if the process itself is wedged; Readiness temporarily removes the pod from Service load-balancing when dependencies (or model warm-up) aren't ready." }
    ]
  },

  "graceful shutdown": {
    title: "Graceful Shutdown",
    tagline: "Handling `SIGTERM` cleanly so in-flight requests finish and DB/Kafka connections close without dropping users.",
    diagramType: "default",
    intuition: "When Kubernetes scales down or deploys a new version, it sends `SIGTERM` before `SIGKILL`. Graceful shutdown stops accepting *new* traffic, finishes active requests, flushes telemetry, and exits cleanly.",
    howItWorks: [
      "On `SIGTERM`, mark readiness probe failing so the Load Balancer stops sending new requests.",
      "Wait for active in-flight HTTP/SSE requests and worker tasks to finish (within `terminationGracePeriodSeconds`).",
      "Close DB pools, HTTP clients, and flush OpenTelemetry span exporters inside FastAPI `lifespan` shutdown."
    ],
    deepDive: `For long-running background workers (Kafka/Celery), stop polling new messages on \`SIGTERM\`, finish the current job (or release its lock), and exit cleanly.`,
    codeExample: {
      language: "python",
      title: "FastAPI Lifespan Resource Cleanup",
      code: `@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient()
    yield
    await app.state.http.aclose()  # runs on SIGTERM`
    },
    tradeoffs: {
      pros: ["Zero dropped 502 requests during rolling deployments."],
      cons: ["Requires tuning `terminationGracePeriodSeconds` for long-streaming AI responses."],
      pitfalls: ["Forgetting to flush OpenTelemetry/Langfuse batch exporters before process exit, losing the last traces."]
    },
    interviewQA: [
      { q: "What happens during a zero-downtime Kubernetes rolling update?", a: "K8s sends SIGTERM and removes the pod from Endpoints simultaneously; the app finishes in-flight requests, closes pools/exporters, and exits before SIGKILL." }
    ]
  },

  "retries": {
    title: "Retries (Bounded + Exponential Backoff + Jitter)",
    tagline: "Automatically recovering from transient network/429/5xx blips without causing retry storms.",
    diagramType: "distributed-resilience",
    intuition: "If an upstream LLM API returns 429 or 503, retrying once after 10ms fails immediately. Waiting 1s, then 2s, then 4s—plus random jitter—lets the upstream recover smoothly.",
    howItWorks: [
      "Only retry **idempotent** operations and **transient** errors (429, 502, 503, 504, network timeouts).",
      "Cap maximum attempts (e.g., `max_attempts=3`) and total retry time.",
      "Add full jitter: `sleep = random.uniform(0, min(cap, base * 2**attempt))`."
    ],
    deepDive: `Never retry \`400 Bad Request\`, \`401\`, \`403\`, or \`422\`—they will fail 100% of the time and waste quota. Use \`tenacity\` in Python for clean, declarative retry policies.`,
    codeExample: {
      language: "python",
      title: "Safe Retry Policy with Tenacity",
      code: `from tenacity import retry, stop_after_attempt, wait_random_exponential, retry_if_exception_type

@retry(
    stop=stop_after_attempt(3),
    wait=wait_random_exponential(min=0.5, max=8),
    retry=retry_if_exception_type(TransientUpstreamError)
)
async def call_llm_with_retry(payload): ...`
    },
    tradeoffs: {
      pros: ["Turns 99% of transient cloud/API blips into invisible successes."],
      cons: ["Amplifies load during severe outages if not paired with circuit breakers and jitter."],
      pitfalls: ["Retrying at every microservice layer (3 × 3 × 3 = 27× retry amplification!)."]
    },
    interviewQA: [
      { q: "Why is 'retry amplification' dangerous in microservice chains?", a: "If Service A retries B 3 times, and B retries C 3 times, one failure triggers 9× load on C—potentially turning a minor blip into a full outage." }
    ]
  },

  "error taxonomy": {
    title: "Error Taxonomy",
    tagline: "Classifying failures into standardized, actionable categories across APIs, tools, and agents.",
    diagramType: "default",
    intuition: "Saying 'Something went wrong' helps nobody. An error taxonomy separates `validation_error`, `rate_limited`, `upstream_timeout`, `policy_blocked`, and `internal_error` so clients, agents, and alerts know exactly what to do.",
    howItWorks: [
      "Define canonical error codes (`AUTH_FAILED`, `RATE_LIMITED`, `TOOL_TIMEOUT`, `CONTEXT_OVERFLOW`).",
      "Tag every error with `retryable: bool`, `http_status: int`, and safe `user_message`.",
      "Expose structured error codes in metrics/dashboards and tool responses."
    ],
    deepDive: `In Agentic AI, returning \`{"error_code": "INVALID_DATE_FORMAT", "retryable": true, "hint": "Use YYYY-MM-DD"}\` lets the LLM self-correct on the very next turn instead of crashing.`,
    codeExample: {
      language: "json",
      title: "Standardized Error Envelope",
      code: `{
  "error": {
    "code": "TOOL_TIMEOUT",
    "retryable": true,
    "message": "Warehouse API timed out after 5s.",
    "request_id": "req_8a91f"
  }
}`
    },
    tradeoffs: {
      pros: ["Enables smart retries, clean SLO alerting, and self-correcting AI agents."],
      cons: ["Requires discipline to map third-party exceptions consistently."],
      pitfalls: ["Leaking internal stack traces or SQL queries in public API error messages."]
    },
    interviewQA: [
      { q: "How does a clear error taxonomy help an AI agent?", a: "By distinguishing `retryable` transient errors from `invalid_input` (fixable by the agent) vs `permission_denied` (escalate to human), preventing useless retry loops." }
    ]
  },

  "dependency pinning and secure coding": {
    title: "Dependency Pinning & Secure Coding",
    tagline: "Locking package hashes, validating inputs, avoiding unsafe deserialization, and scanning for CVEs.",
    diagramType: "security-guardrails",
    intuition: "Supply-chain attacks and unsafe functions (`eval`, `pickle.loads`, raw SQL f-strings) are how modern backends get compromised. Secure coding eliminates those footguns by default.",
    howItWorks: [
      "Pin exact dependencies + hashes in lockfiles and scan with `pip-audit` / Dependabot / Trivy.",
      "Use parameterized SQL queries—never f-strings.",
      "Avoid `pickle`, `eval()`, `exec()`, and `yaml.load()` on untrusted data."
    ],
    deepDive: `Note for ML engineers: PyTorch \`.pt\`/\`.pkl\` checkpoints use \`pickle\` under the hood and can execute arbitrary code on load! Prefer **safetensors** for model weights.`,
    codeExample: {
      language: "python",
      title: "Parameterized SQL vs Vulnerable f-string",
      code: `# SAFE: parameterized query
await conn.fetch("SELECT * FROM docs WHERE id = $1", doc_id)
# UNSAFE: f"SELECT * FROM docs WHERE id = '{doc_id}'"`
    },
    tradeoffs: {
      pros: ["Prevents SQLi, RCE, and compromised dependency installs."],
      cons: ["Requires regular CVE patching and `safetensors` conversion for legacy checkpoints."],
      pitfalls: ["Loading untrusted `.pkl` / `.pt` model files from the internet without `weights_only=True` or `safetensors`."]
    },
    interviewQA: [
      { q: "Why should you prefer `.safetensors` over `.pt`/`.pkl` for loading model weights?", a: "Python `pickle` can execute arbitrary malicious code upon deserialization, whereas `safetensors` is a pure tensor-data format that is memory-safe, zero-copy, and immune to RCE." }
    ]
  }
};
