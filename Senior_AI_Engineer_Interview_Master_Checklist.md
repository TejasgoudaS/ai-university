# Senior AI Engineer Interview — Complete Topic & Concept Checklist

> A comprehensive study roadmap covering software engineering, Python, DSA, ML, deep learning, LLMs, RAG, agents, MLOps, cloud, system design, security, and senior-level interview preparation.

---

# 0. Senior AI Engineer Mental Model

A senior AI engineer should understand the complete AI lifecycle:

```text
Problem
  ↓
Data
  ↓
Preprocessing
  ↓
Model / LLM
  ↓
Training / Fine-tuning
  ↓
Evaluation
  ↓
API / Application
  ↓
RAG / Agents / Tools
  ↓
Deployment
  ↓
Monitoring
  ↓
Optimization
  ↓
Security / Governance
```

Senior-level questions usually go beyond definitions:

- Why would you choose this technology?
- What alternatives did you consider?
- What are the trade-offs?
- How would you scale it?
- How would you debug it?
- How would you measure success?
- How would you make it cheaper and faster?
- What happens when a dependency fails?

---

# 1. Python

## 1.1 Python Fundamentals

- Variables
- Data types
- Integers
- Floats
- Strings
- Lists
- Tuples
- Sets
- Dictionaries
- Boolean
- `None`
- Type conversion
- Operators
- Conditional statements
- `if / elif / else`
- `for`
- `while`
- `break`
- `continue`
- `pass`
- `range()`
- `enumerate()`
- `zip()`
- List comprehensions
- Dictionary comprehensions
- Set comprehensions
- Generator expressions

## 1.2 Functions

- Function definition
- Parameters
- Arguments
- Positional arguments
- Keyword arguments
- Default arguments
- `*args`
- `**kwargs`
- Lambda functions
- Return values
- Scope
- LEGB rule
- Closures
- Higher-order functions
- Recursion
- Decorators

## 1.3 Object-Oriented Programming

- Classes
- Objects
- `__init__`
- Instance variables
- Class variables
- Instance methods
- Class methods
- Static methods
- Encapsulation
- Inheritance
- Polymorphism
- Abstraction
- Method overriding
- Multiple inheritance
- MRO
- `super()`
- Dunder methods
- `__str__`
- `__repr__`
- `__len__`
- `__eq__`
- `__hash__`

## 1.4 Advanced Python

- Iterables
- Iterators
- Generators
- `yield`
- Context managers
- `with`
- `__enter__`
- `__exit__`
- Decorators
- `@property`
- Dataclasses
- Type hints
- Generics
- `typing`
- `Optional`
- `Union`
- `Protocol`
- Abstract base classes
- Custom exceptions
- Exception handling
- Logging

## 1.5 Python Internals

- CPython
- Bytecode
- GIL
- Reference counting
- Garbage collection
- Memory management
- Mutable vs immutable objects
- Shallow copy
- Deep copy
- Stack vs heap
- Object identity
- `is` vs `==`
- Hashability

## 1.6 Python Concurrency

- Threading
- Multiprocessing
- AsyncIO
- `async`
- `await`
- Event loop
- Coroutines
- Futures
- Tasks
- ThreadPoolExecutor
- ProcessPoolExecutor
- Race conditions
- Locks
- Semaphores
- Queues

## 1.7 Python Performance

- Profiling
- `timeit`
- Memory profiling
- Vectorization
- NumPy
- Caching
- Memoization
- Lazy evaluation
- Avoiding unnecessary loops

---

# 2. Data Structures & Algorithms

## 2.1 Arrays

- Traversal
- Two pointers
- Sliding window
- Prefix sum
- Kadane's algorithm
- Sorting
- Searching

## 2.2 Strings

- Character frequency
- Palindrome
- Anagrams
- Substrings
- String manipulation
- Sliding window

## 2.3 Hash Tables

- Hash maps
- Hash sets
- Frequency counting
- Duplicate detection
- Two Sum pattern

## 2.4 Linked Lists

- Reverse linked list
- Detect cycle
- Merge lists
- Fast/slow pointers
- Middle element

## 2.5 Stack

- Parentheses
- Monotonic stack
- Expression evaluation
- Next greater element

## 2.6 Queue

- BFS
- Deque
- Sliding-window maximum

## 2.7 Trees

- Binary trees
- Binary search trees
- DFS
- BFS
- Preorder
- Inorder
- Postorder
- Level-order traversal
- Tree height
- Lowest common ancestor

## 2.8 Graphs

- BFS
- DFS
- Connected components
- Cycle detection
- Topological sorting
- Shortest path
- Dijkstra
- Graph representations

## 2.9 Heaps

- Min heap
- Max heap
- Priority queue
- Top-K problems

## 2.10 Algorithms

- Binary search
- Sorting algorithms
- Recursion
- Backtracking
- Greedy algorithms
- Dynamic programming
- Divide and conquer

## 2.11 Complexity

Know:

```text
O(1)
O(log n)
O(n)
O(n log n)
O(n²)
O(2ⁿ)
O(n!)
```

Understand:

- Time complexity
- Space complexity
- Best case
- Worst case
- Average case
- Amortized complexity

---

# 3. Git & Software Engineering

## 3.1 Git

- `git clone`
- `git pull`
- `git push`
- `git add`
- `git commit`
- Branches
- Merge
- Rebase
- Cherry-pick
- Stash
- Merge conflicts
- Reset
- Revert
- Tags
- Pull requests

## 3.2 Software Engineering

- Clean code
- SOLID principles
- DRY
- KISS
- Separation of concerns
- Dependency injection
- Design patterns
- Repository pattern
- Factory pattern
- Strategy pattern
- Adapter pattern
- Singleton
- Observer

## 3.3 Testing

- Unit testing
- Integration testing
- End-to-end testing
- Mocking
- Pytest
- Fixtures
- Test coverage
- Regression testing
- Contract testing

---

# 4. APIs & Backend Engineering

## 4.1 HTTP

- HTTP methods
- GET
- POST
- PUT
- PATCH
- DELETE
- Status codes
- Headers
- Cookies
- Authentication
- Authorization

## 4.2 REST APIs

- REST principles
- Resources
- JSON
- Request/response models
- Pagination
- Filtering
- Versioning
- Error handling

## 4.3 FastAPI

- Routes
- Path parameters
- Query parameters
- Request body
- Pydantic
- Response models
- Dependency injection
- Middleware
- Authentication
- Exception handlers
- Background tasks
- Async endpoints
- OpenAPI
- Swagger

## 4.4 API Architecture

```text
Client
  ↓
Load Balancer
  ↓
API Gateway
  ↓
FastAPI
  ↓
Service Layer
  ↓
AI/ML Layer
  ↓
Database / Vector DB / Cache
```

---

# 5. Databases

## 5.1 SQL

- SELECT
- INSERT
- UPDATE
- DELETE
- JOIN
- GROUP BY
- HAVING
- ORDER BY
- Subqueries
- CTEs
- Window functions
- Indexes
- Constraints
- Transactions

## 5.2 Database Concepts

- ACID
- CAP theorem
- Normalization
- Denormalization
- Primary keys
- Foreign keys
- Indexing
- Query optimization
- Connection pooling
- Transactions
- Isolation levels

## 5.3 NoSQL

- MongoDB
- DynamoDB concepts
- Redis
- Key-value stores
- Document databases
- Wide-column databases

## 5.4 AI Database Usage

- Metadata storage
- Conversation history
- User/session state
- Document storage
- Embedding storage
- Vector databases

---

# 6. Mathematics for AI/ML

## 6.1 Linear Algebra

- Scalars
- Vectors
- Matrices
- Tensors
- Matrix multiplication
- Dot product
- Cross product
- Transpose
- Inverse
- Determinant
- Rank
- Eigenvalues
- Eigenvectors
- Orthogonality
- Norms
- Cosine similarity
- Euclidean distance
- Manhattan distance

## 6.2 Embedding Mathematics

```text
Embedding
  ↓
Vector
  ↓
Dot product / cosine similarity
  ↓
Similarity
```

---

# 7. Probability & Statistics

## 7.1 Probability

- Probability distributions
- Conditional probability
- Bayes theorem
- Independence
- Expected value
- Variance
- Standard deviation
- Covariance
- Correlation

## 7.2 Distributions

- Normal
- Bernoulli
- Binomial
- Poisson
- Uniform

## 7.3 Statistics

- Mean
- Median
- Mode
- Percentiles
- Variance
- Standard deviation
- Sampling
- Confidence intervals
- Hypothesis testing
- p-value
- Statistical significance

---

# 8. Machine Learning Fundamentals

## 8.1 Supervised Learning

### Regression

- Linear regression
- Regularized regression
- Regression evaluation

### Classification

- Logistic regression
- Decision trees
- Random forests
- Gradient boosting
- XGBoost
- LightGBM
- CatBoost
- SVM
- KNN
- Naive Bayes

## 8.2 Unsupervised Learning

- K-Means
- Hierarchical clustering
- DBSCAN
- PCA
- Dimensionality reduction

## 8.3 Semi-Supervised Learning

- Pseudo-labeling
- Self-training

---

# 9. Core ML Concepts

- Features
- Labels
- Training set
- Validation set
- Test set
- Data leakage
- Overfitting
- Underfitting
- Bias
- Variance
- Bias-variance tradeoff
- Regularization
- L1
- L2
- Early stopping
- Cross-validation
- Hyperparameters
- Hyperparameter tuning

## 9.1 Optimization

- Gradient descent
- Batch gradient descent
- SGD
- Mini-batch gradient descent
- Learning rate
- Momentum
- Adam
- AdamW
- RMSProp

---

# 10. ML Evaluation

## 10.1 Classification Metrics

- Accuracy
- Precision
- Recall
- F1
- Confusion matrix
- ROC-AUC
- PR-AUC
- Specificity
- Sensitivity

## 10.2 Regression Metrics

- MAE
- MSE
- RMSE
- R²
- MAPE

## 10.3 Important Concepts

- Precision vs recall
- Class imbalance
- Threshold tuning
- Calibration
- False positives
- False negatives

---

# 11. Feature Engineering

- Missing values
- Imputation
- Categorical encoding
- One-hot encoding
- Label encoding
- Feature scaling
- Standardization
- Normalization
- Feature selection
- Feature extraction
- Outlier detection
- Log transformations
- Feature interactions

---

# 12. Deep Learning

## 12.1 Neural Networks

- Neuron
- Weights
- Bias
- Activation functions
- Forward propagation
- Backpropagation
- Loss functions
- Gradient descent

## 12.2 Activation Functions

- Sigmoid
- Tanh
- ReLU
- Leaky ReLU
- GELU
- Softmax

## 12.3 Loss Functions

- MSE
- Binary cross entropy
- Categorical cross entropy
- Contrastive loss
- Triplet loss

---

# 13. CNNs / Computer Vision Fundamentals

- Convolution
- Kernel
- Filter
- Stride
- Padding
- Pooling
- Max pooling
- Average pooling
- Feature maps
- Receptive field

Architectures:

- LeNet
- AlexNet
- VGG
- ResNet
- EfficientNet

---

# 14. RNNs

- RNN
- Hidden state
- Sequence modeling
- Vanishing gradients
- Exploding gradients
- LSTM
- GRU
- Bidirectional RNN

---

# 15. Attention Mechanism

**Critical topic for modern AI interviews.**

Know:

- Attention
- Self-attention
- Cross-attention
- Query
- Key
- Value
- Attention scores
- Scaled dot-product attention
- Attention weights
- Multi-head attention

Core equation:

```text
Attention(Q,K,V) =
softmax(QKᵀ / √dₖ)V
```

Conceptual flow:

```text
Q × Kᵀ
  ↓
Attention scores
  ↓
Scale
  ↓
Softmax
  ↓
Attention weights
  ↓
× V
  ↓
Output
```

Understand why scaling is required.

---

# 16. Transformers

## 16.1 Encoder

- Self-attention
- Feed-forward network
- Residual connections
- Layer normalization

## 16.2 Decoder

- Masked self-attention
- Cross-attention
- Feed-forward network
- Residual connections
- Layer normalization

## 16.3 Transformer Concepts

- Positional encoding
- Learned positional embeddings
- RoPE
- Attention heads
- Hidden dimension
- Context window
- Feed-forward layers
- LayerNorm
- RMSNorm

---

# 17. NLP Fundamentals

- Tokenization
- Stemming
- Lemmatization
- Stop words
- Bag of Words
- TF-IDF
- N-grams
- Word embeddings
- Word2Vec
- GloVe
- FastText
- Named Entity Recognition
- POS tagging
- Sentiment analysis
- Text classification
- Sequence labeling

---

# 18. Embeddings

- Embeddings
- Dense vectors
- Semantic representation
- Embedding dimensions
- Cosine similarity
- Dot product
- Euclidean distance
- Similarity search
- Embedding models
- Query embeddings
- Document embeddings

Interview questions:

- Why use embeddings?
- Why cosine similarity?
- What happens when embedding dimensions don't match?
- How do you select an embedding model?
- What affects embedding quality?

---

# 19. LLM Fundamentals

- Large Language Models
- Foundation models
- Generative AI
- Autoregressive models
- Next-token prediction
- Pretraining
- Fine-tuning
- Inference

Core architecture:

```text
Text
  ↓
Tokenizer
  ↓
Token IDs
  ↓
Embeddings
  ↓
Transformer
  ↓
Logits
  ↓
Softmax
  ↓
Next-token probability
  ↓
Token
```

---

# 20. Tokenization

- Token
- Vocabulary
- Token IDs
- BPE
- WordPiece
- SentencePiece
- Unigram tokenization
- Special tokens
- BOS
- EOS
- PAD
- Unknown tokens
- Chat templates

Understand why a word does not necessarily map to one token.

---

# 21. LLM Pretraining

- Dataset construction
- Data cleaning
- Deduplication
- Tokenization
- Next-token prediction
- Cross-entropy loss
- Distributed training
- Checkpoints
- Validation loss
- Scaling laws

Training concepts:

- Batch size
- Sequence length
- Learning rate
- Warmup
- Weight decay
- Gradient clipping
- Gradient accumulation
- Mixed precision
- FP32
- FP16
- BF16

---

# 22. Fine-Tuning

## 22.1 Full Fine-Tuning

- Update all model parameters
- Training cost
- GPU memory requirements
- Dataset requirements

## 22.2 PEFT

Parameter-efficient fine-tuning:

- LoRA
- QLoRA
- Adapters
- Prefix tuning
- Prompt tuning

## 22.3 LoRA

Understand:

```text
W' = W + ΔW

ΔW = A × B
```

Know why LoRA reduces trainable parameters.

---

# 23. Instruction Tuning

- Instruction datasets
- Supervised fine-tuning
- SFT
- Chat templates
- System/user/assistant messages
- Instruction following

---

# 24. RLHF

Understand:

- Human preference data
- Reward model
- PPO
- RLHF pipeline

Basic flow:

```text
Base Model
  ↓
SFT
  ↓
Preference Data
  ↓
Reward Model
  ↓
RL Optimization
  ↓
Aligned Model
```

---

# 25. Preference Optimization

- DPO
- Preference optimization
- GRPO concepts
- Reward modeling
- Pairwise preferences
- RLHF vs DPO

---

# 26. LLM Inference

- Temperature
- Top-K
- Top-P
- Greedy decoding
- Beam search
- Sampling
- Max tokens
- Stop sequences
- Context window

## 26.1 KV Cache

Understand:

- What KV cache is
- Why it improves generation speed
- Memory requirements
- Relationship to sequence length
- Relationship to batch size

---

# 27. LLM Quantization

- Quantization
- FP32
- FP16
- BF16
- INT8
- INT4
- GPTQ
- AWQ
- bitsandbytes

Trade-off:

```text
Memory ↓
Cost ↓
Latency ↓
Potential quality ↓
```

---

# 28. LLM Serving

Know concepts/tools:

- vLLM
- TGI
- Triton
- TensorRT-LLM
- Continuous batching
- Dynamic batching
- KV caching
- Streaming
- Throughput
- Latency
- Tokens/sec
- Requests/sec
- GPU utilization
- P50 latency
- P95 latency
- P99 latency
- TTFT
- TPOT

---

# 29. RAG — Retrieval Augmented Generation

**Must know deeply.**

Basic architecture:

```text
Documents
  ↓
Chunking
  ↓
Embedding
  ↓
Vector DB
  ↓
Retriever
  ↓
Relevant chunks
  ↓
Prompt
  ↓
LLM
  ↓
Answer
```

Understand:

- Why RAG exists
- RAG vs fine-tuning
- Retrieval failure
- Generation failure
- Grounding
- Citations
- Fresh/private knowledge

---

# 30. Document Processing

- PDF parsing
- DOCX parsing
- HTML parsing
- Markdown
- CSV
- OCR
- Tables
- Images
- Metadata extraction
- Document normalization

---

# 31. Chunking

- Fixed-size chunking
- Token-based chunking
- Sentence chunking
- Paragraph chunking
- Recursive chunking
- Semantic chunking
- Parent-child chunking

Factors for choosing chunk size:

- Document structure
- Token limits
- Retrieval precision
- Retrieval recall
- Semantic completeness
- Overlap

---

# 32. Vector Databases

Examples:

- FAISS
- Pinecone
- Weaviate
- Milvus
- Qdrant
- Chroma
- pgvector

Concepts:

- Vector indexing
- ANN
- HNSW
- IVF
- PQ
- Similarity search
- Metadata filtering
- Hybrid search

---

# 33. Retrieval

- Dense retrieval
- Sparse retrieval
- BM25
- Keyword search
- Semantic search
- Hybrid search

Pipeline:

```text
Query
  ↓
Query transformation
  ↓
Retriever
  ↓
Top-K documents
  ↓
Reranker
  ↓
Top-N context
```

---

# 34. Reranking

- Cross-encoder
- Bi-encoder
- Reranker
- First-stage retrieval
- Second-stage ranking

Key idea:

```text
Fast retrieval → high recall
Reranking → higher precision
```

---

# 35. Advanced RAG

- Query rewriting
- Query expansion
- Multi-query retrieval
- HyDE
- Parent document retrieval
- Contextual retrieval
- Multi-hop retrieval
- Recursive retrieval
- Self-query retrieval
- Metadata filtering
- Hybrid retrieval
- Reranking
- Compression
- Contextual compression
- Query decomposition

---

# 36. RAG Evaluation

## 36.1 Retrieval Metrics

- Recall@K
- Precision@K
- MRR
- NDCG

## 36.2 Generation Metrics

- Faithfulness
- Groundedness
- Relevance
- Answer correctness
- Citation correctness

## 36.3 Evaluation Approaches

- RAGAS
- LLM-as-a-judge
- Golden datasets
- Human evaluation
- Synthetic test data
- Regression evaluation

---

# 37. Hallucination

Understand:

- What hallucination is
- Factual hallucination
- Unsupported claims
- Retrieval failure
- Reasoning failure
- Prompt-induced hallucination

Mitigation:

- RAG
- Grounding
- Better prompts
- Better retrieval
- Citation requirements
- Tool use
- Structured outputs
- Verification
- Self-checking
- Evaluation

---

# 38. Prompt Engineering

- Zero-shot prompting
- Few-shot prompting
- System prompts
- User prompts
- Role prompting
- Structured prompting
- Output constraints
- XML/JSON delimiters
- Prompt templates

Advanced concepts:

- Self-consistency
- Self-reflection
- Critique
- Decomposition
- Query rewriting
- Few-shot example selection

Understand the limitations and risks of exposing hidden reasoning.

---

# 39. Structured Outputs

- JSON output
- JSON Schema
- Pydantic models
- Function calling
- Tool calling
- Schema validation
- Retry on malformed output
- Constrained generation concepts

---

# 40. Function Calling / Tool Calling

Architecture:

```text
User
  ↓
LLM
  ↓
Tool selection
  ↓
Tool arguments
  ↓
Tool execution
  ↓
Tool result
  ↓
LLM
  ↓
Final answer
```

Know:

- Tool schemas
- Argument validation
- Tool errors
- Tool timeouts
- Tool permissions
- Dangerous actions
- Human approval

---

# 41. AI Agents

- Agent
- Tool
- Planner
- Executor
- Memory
- State
- Observation
- Action
- Reasoning loop

Basic architecture:

```text
User
  ↓
Agent
  ↓
Reason
  ↓
Select tool
  ↓
Execute
  ↓
Observe
  ↓
Reason again
  ↓
Final answer
```

---

# 42. ReAct

Understand the conceptual loop:

```text
Reason
  ↓
Action
  ↓
Observation
  ↓
Reason
  ↓
Action
  ↓
Observation
  ↓
Answer
```

Compare:

- ReAct
- Function calling
- Deterministic workflow
- Agent

---

# 43. LangChain

Know:

- Models
- Prompts
- Messages
- Output parsers
- Chains
- Runnables
- Retrievers
- Tools
- Agents
- Memory
- Callbacks
- Streaming
- Document loaders
- Text splitters
- LCEL

Understand what LangChain is solving and when it adds unnecessary abstraction.

---

# 44. LangGraph

Know:

- State
- Nodes
- Edges
- Conditional edges
- Graph
- Checkpoints
- Persistence
- Human-in-the-loop
- Interrupts
- Retry
- Loops
- Multi-agent workflows

Example:

```text
START
  ↓
Router
  ↓
 ┌──────────┐
 ↓          ↓
RAG       Tool
 ↓          ↓
 └────┬─────┘
      ↓
  Validator
      ↓
     END
```

---

# 45. Multi-Agent Systems

- Multi-agent architecture
- Supervisor agent
- Worker agents
- Router
- Planner/executor
- Delegation
- Agent communication
- Shared state
- Agent memory
- Agent coordination

Example:

```text
Supervisor
 ├── Researcher
 ├── Coder
 ├── Analyst
 └── Writer
```

Understand when **not** to use multi-agent systems.

---

# 46. AI Agent Memory

- Short-term memory
- Long-term memory
- Conversation memory
- Episodic memory
- Semantic memory
- Working memory

Storage options:

- Redis
- SQL
- Vector DB
- Object storage

---

# 47. MCP — Model Context Protocol

Understand:

- MCP client
- MCP server
- Tools
- Resources
- Prompts
- Tool discovery
- Context exchange
- Authorization
- Security considerations
- MCP vs traditional function calling

Conceptual architecture:

```text
LLM / Agent
    ↓
MCP Client
    ↓
MCP Server
 ├── Tools
 ├── Resources
 └── Prompts
```

---

# 48. AI System Design

Senior candidates should be able to design:

- RAG systems
- Chatbots
- Enterprise AI assistants
- Multi-tenant RAG
- AI customer support
- AI coding assistants
- Document analyzers
- Semantic search
- Recommendation systems
- AI agents
- Multi-agent systems
- Voice assistants
- PDF Q&A
- Meeting summarization
- AI search engines
- AI analytics assistants
- Text-to-SQL
- Code-generation systems
- LLM serving infrastructure

---

# 49. Distributed Systems

- Scalability
- Availability
- Reliability
- Fault tolerance
- Load balancing
- Horizontal scaling
- Vertical scaling
- Stateless services
- Stateful services
- Queues
- Event-driven architecture
- Pub/Sub
- Kafka concepts
- Redis
- Caching
- Replication
- Sharding

---

# 50. Caching

- Application caching
- Redis
- Semantic caching
- Embedding caching
- Prompt caching
- LLM response caching
- Cache invalidation
- TTL
- LRU

---

# 51. Message Queues

Concepts:

- Kafka
- RabbitMQ
- SQS
- Pub/Sub
- Producer
- Consumer
- Topic
- Partition
- Offset
- Consumer group
- Delivery semantics
- At-least-once
- At-most-once
- Exactly-once concepts

---

# 52. MLOps

- Model lifecycle
- Model registry
- Experiment tracking
- Dataset versioning
- Model versioning
- Reproducibility
- CI/CD
- Model deployment
- Monitoring
- Rollbacks

Tools/concepts:

- MLflow
- Weights & Biases
- DVC
- Kubeflow

---

# 53. LLMOps

- Prompt versioning
- Model versioning
- Evaluation datasets
- Trace logging
- Token usage
- Cost monitoring
- Latency monitoring
- LLM evaluation
- Guardrails
- Prompt management
- Production feedback loops

---

# 54. AI Observability

## Application Metrics

- Requests/sec
- Error rate
- Latency
- P50
- P95
- P99

## LLM Metrics

- Token usage
- Input tokens
- Output tokens
- Cost
- TTFT
- Generation speed

## RAG Metrics

- Retrieval latency
- Recall
- Retrieved document quality
- Context relevance
- Groundedness

## Agent Metrics

- Number of steps
- Tool calls
- Tool failures
- Loop detection
- Agent latency
- Agent cost

---

# 55. Cloud

Know at least one cloud strongly.

## 55.1 AWS

- EC2
- ECS
- EKS
- Lambda
- S3
- RDS
- DynamoDB
- ElastiCache
- SQS
- SNS
- CloudWatch
- IAM
- VPC
- API Gateway
- Bedrock
- SageMaker

## 55.2 Azure

- Azure OpenAI
- Azure ML
- AKS
- Azure Functions
- Blob Storage
- Cosmos DB
- Key Vault
- Application Insights

## 55.3 GCP

- Vertex AI
- GKE
- Cloud Run
- Cloud Storage
- BigQuery
- Pub/Sub
- Cloud SQL

---

# 56. Docker

- Dockerfile
- Images
- Containers
- Volumes
- Networks
- Environment variables
- Multi-stage builds
- Docker Compose
- Container registries

Be able to containerize:

```text
FastAPI
+
AI application
+
Redis
+
Database
```

---

# 57. Kubernetes

- Pod
- Deployment
- Service
- Ingress
- ConfigMap
- Secret
- Namespace
- ReplicaSet
- Horizontal Pod Autoscaler
- StatefulSet
- Jobs
- CronJobs

AI-specific:

- GPU workloads
- GPU scheduling
- Model serving
- Autoscaling
- Rolling deployments

---

# 58. CI/CD

- GitHub Actions
- Jenkins concepts
- Automated testing
- Build
- Docker image
- Container registry
- Deployment
- Rollback
- Blue/green deployment
- Canary deployment

---

# 59. AI Security

## General Security

- Authentication
- Authorization
- OAuth
- JWT
- API keys
- RBAC
- Secrets management
- Encryption
- TLS
- HTTPS

## AI Security

- Prompt injection
- Indirect prompt injection
- Jailbreaking
- Data leakage
- System prompt leakage
- Tool abuse
- Excessive agency
- Model extraction
- Training data leakage
- RAG poisoning

---

# 60. Prompt Injection

Conceptual attack:

```text
User / Retrieved Content
        ↓
Malicious instruction
        ↓
LLM
        ↓
Tool
        ↓
Sensitive action
```

Mitigation:

- Input validation
- Tool permissions
- Least privilege
- Sandboxing
- Output validation
- Allowlists
- Human approval
- Separation of trusted/untrusted data
- Tool-specific authorization

---

# 61. Responsible AI

- Bias
- Fairness
- Transparency
- Explainability
- Privacy
- Safety
- Accountability
- Human oversight
- AI governance

---

# 62. Data Privacy

- PII
- Data masking
- Data anonymization
- Encryption
- Data retention
- Access controls
- Audit logs
- GDPR concepts
- Data residency
- Tenant isolation

---

# 63. AI Guardrails

- Input guardrails
- Output guardrails
- Content moderation
- Schema validation
- PII detection
- Toxicity detection
- Prompt injection detection
- Tool restrictions
- Rate limiting
- Human approval

---

# 64. LLM Evaluation

Evaluate:

- Accuracy
- Relevance
- Faithfulness
- Groundedness
- Safety
- Helpfulness
- Consistency
- Latency
- Cost

Evaluation types:

- Offline evaluation
- Online evaluation
- Human evaluation
- Automated evaluation
- LLM-as-judge
- A/B testing

---

# 65. Experimentation

- A/B testing
- Baselines
- Control group
- Treatment group
- Metrics
- Statistical significance
- Experiment tracking
- Offline vs online metrics

---

# 66. AI Cost Optimization

## LLM Cost

- Smaller models
- Prompt compression
- Caching
- Batch inference
- Quantization
- Routing
- Model cascading
- Reduce output tokens
- Reduce context
- Semantic caching

Example:

```text
Easy request → Small model
Complex request → Large model
```

---

# 67. Latency Optimization

- Streaming
- Parallel tool calls
- Async execution
- Caching
- Smaller models
- Quantization
- Batching
- KV cache
- Prompt reduction
- Retrieval optimization
- Connection pooling

---

# 68. GPU Fundamentals

- CPU vs GPU
- CUDA
- GPU memory
- VRAM
- Tensor cores
- GPU utilization
- Memory bandwidth
- Batch size
- Model size

Approximate weight memory concept:

```text
Parameters × bytes per parameter
```

Also understand memory for:

- Activations
- Gradients
- Optimizer states
- KV cache

---

# 69. Distributed Deep Learning

- Data parallelism
- Model parallelism
- Tensor parallelism
- Pipeline parallelism
- Distributed data parallelism
- Gradient synchronization
- AllReduce
- FSDP
- ZeRO

---

# 70. Hugging Face

- Transformers
- Tokenizers
- Datasets
- Model loading
- `AutoModel`
- `AutoTokenizer`
- Training arguments
- Trainer
- PEFT
- Accelerate

---

# 71. PyTorch

- Tensor
- Dataset
- DataLoader
- Model
- `nn.Module`
- Forward pass
- Loss
- Backpropagation
- Optimizer
- Training loop
- Evaluation loop
- GPU
- CUDA
- Autograd
- `model.train()`
- `model.eval()`
- `torch.no_grad()`

---

# 72. Computer Vision

Depending on the role:

- Image classification
- Object detection
- Image segmentation
- OCR
- CNNs
- Vision Transformers
- CLIP
- Multimodal models
- Image embeddings
- Image captioning

---

# 73. Multimodal AI

- Text + image
- Text + audio
- Text + video
- Vision-language models
- Multimodal embeddings
- Image understanding
- OCR + LLM
- Document intelligence

---

# 74. Speech AI

- Speech-to-text
- Text-to-speech
- ASR
- Voice activity detection
- Speaker identification
- Diarization
- Audio embeddings
- Whisper-style models
- Streaming speech

---

# 75. Generative AI Beyond LLMs

- Diffusion models
- GANs
- VAEs
- Image generation
- Video generation
- Multimodal generation

---

# 76. Data Engineering for AI

- ETL
- ELT
- Data pipelines
- Batch processing
- Streaming
- Data validation
- Data cleaning
- Deduplication
- Data lineage
- Data versioning

---

# 77. Data Quality

- Missing data
- Duplicate data
- Incorrect data
- Stale data
- Schema drift
- Distribution drift
- Label noise
- Outliers

---

# 78. Model Drift

- Data drift
- Concept drift
- Prediction drift
- Feature drift

Typical lifecycle:

```text
Monitor
  ↓
Detect drift
  ↓
Investigate
  ↓
Retrain
  ↓
Evaluate
  ↓
Deploy
```

---

# 79. Production AI Architecture

A production RAG/AI system may look like:

```text
                    ┌─────────────┐
                    │    Client   │
                    └──────┬──────┘
                           ↓
                    ┌─────────────┐
                    │ API Gateway │
                    └──────┬──────┘
                           ↓
                    ┌─────────────┐
                    │   FastAPI   │
                    └──────┬──────┘
                           ↓
                  ┌──────────────────┐
                  │ AI Orchestrator  │
                  └────────┬─────────┘
                           ↓
             ┌─────────────┼─────────────┐
             ↓             ↓             ↓
          Retriever       Tools         LLM
             ↓             ↓             ↓
        Vector DB       External APIs   Model
             │
             ↓
          Reranker
             │
             ↓
           Context
```

Additional production components:

- Redis
- PostgreSQL
- Object storage
- Message queue
- Observability
- Authentication
- Rate limiting
- Guardrails
- Audit logging

---

# 80. Text-to-SQL

Architecture:

```text
User question
  ↓
Schema retrieval
  ↓
Prompt
  ↓
LLM
  ↓
SQL
  ↓
Validation
  ↓
Database
  ↓
Result
  ↓
LLM
  ↓
Natural language answer
```

Important problems:

- SQL injection
- Schema selection
- Hallucinated tables
- Query validation
- Permissions
- Read-only access
- Query timeout
- Expensive queries

---

# 81. AI Coding Agents

- Code retrieval
- Repository indexing
- AST
- Symbol search
- Semantic search
- Code embeddings
- Tool calling
- File modification
- Test execution
- Sandboxing
- Human approval

---

# 82. Agent Reliability

Prevent infinite loops and unsafe execution with:

- Maximum iterations
- Timeouts
- Tool limits
- State validation
- Loop detection
- Budget limits
- Retry policies
- Circuit breakers
- Human escalation

---

# 83. Reliability Engineering

- Retry
- Exponential backoff
- Circuit breaker
- Timeout
- Bulkhead
- Idempotency
- Graceful degradation
- Fallbacks

Example:

```text
Primary LLM
    ↓ failure
Secondary LLM
    ↓ failure
Cached response / fallback
```

---

# 84. Rate Limiting

- Fixed window
- Sliding window
- Token bucket
- Leaky bucket

Why it matters:

- API protection
- LLM provider limits
- Cost control
- Abuse prevention

---

# 85. Prompt / Model Routing

Architecture:

```text
             Request
                ↓
             Router
          /     |      \
         /      |       \
     Small     Medium    Large
     Model      Model     Model
```

Routing criteria:

- Complexity
- Cost
- Latency
- Accuracy
- User tier
- Availability

---

# 86. Fine-Tuning vs RAG vs Prompting

## Prompting

Use when:

- Behavior needs changing
- No new knowledge is required

## RAG

Use when:

- Knowledge changes frequently
- Private/company knowledge is needed
- Citations are important
- External documents should ground answers

## Fine-Tuning

Use when:

- Behavior/style needs adaptation
- Domain-specific patterns are important
- Consistent structured behavior is required

These techniques can also be combined.

---

# 87. Model Selection

Consider:

- Quality
- Latency
- Cost
- Context length
- Tool calling
- Structured output
- Privacy
- Deployment options
- License
- Fine-tuning capability
- Multilingual performance
- Reliability
- Provider limits

---

# 88. Open vs Closed Models

## Hosted / Closed Models

Advantages:

- Easy deployment
- Strong performance
- No GPU infrastructure

Disadvantages:

- Cost
- Vendor dependency
- Data/privacy considerations

## Open Models

Advantages:

- Control
- Customization
- Self-hosting
- Fine-tuning options

Disadvantages:

- Infrastructure requirements
- GPU costs
- Scaling complexity
- Operations burden

---

# 89. AI Architecture Trade-offs

Senior interviews heavily test trade-offs.

Examples:

```text
Accuracy vs latency

Accuracy vs cost

Recall vs precision

Model size vs inference cost

RAG vs fine-tuning

Agents vs deterministic workflows

Cloud API vs self-hosted model

SQL vs NoSQL

Sync vs async

Consistency vs availability
```

Always explain:

1. Requirement
2. Options
3. Trade-offs
4. Decision
5. Failure modes
6. Scaling strategy

---

# 90. Behavioral / Leadership Questions

Prepare for:

- Tell me about yourself.
- Explain your most important AI project.
- What was your architecture?
- Why did you choose that architecture?
- What alternatives did you consider?
- What was the hardest problem?
- What went wrong?
- How did you debug it?
- How did you improve latency?
- How did you reduce cost?
- How did you measure success?
- How did you handle disagreement?
- How did you mentor engineers?
- How do you review code?
- How do you handle production incidents?
- How do you prioritize technical debt?
- How do you communicate with product managers?
- How do you explain AI limitations to non-technical stakeholders?

---

# 91. Project Deep-Dive Questions

For every AI project on your resume, prepare:

## Problem

- What problem were you solving?
- Why was AI needed?
- Who were the users?
- What was the business impact?

## Architecture

- What was the architecture?
- Why this architecture?
- What alternatives did you consider?
- What were the bottlenecks?

## Model

- Which model?
- Why?
- How did you evaluate it?
- Why not another model?

## Data

- Where did data come from?
- How was it cleaned?
- How much data?
- How was it split?
- How did you handle data quality?

## RAG

- How did you chunk?
- Which embedding model?
- Which vector DB?
- How did retrieval work?
- Did you use reranking?
- How did you evaluate retrieval?

## Performance

- What was latency?
- What was throughput?
- What was the bottleneck?
- How did you optimize it?

## Cost

- What was inference cost?
- What drove cost?
- How did you reduce cost?

## Reliability

- How did you handle failures?
- What happens if the LLM is unavailable?
- How did you handle timeouts?
- What fallback did you use?

## Security

- How did you protect data?
- How did you prevent prompt injection?
- How did you enforce authorization?

## Evaluation

- What metrics?
- What was your baseline?
- How did you know the system improved?
- How did you create test datasets?

## Production

- How was it deployed?
- How was it monitored?
- How did it scale?
- How did you roll back?

---

# 92. Coding Questions for AI Engineers

## Easy

- Reverse string
- Palindrome
- First non-repeating character
- Character frequency
- Remove duplicates
- Longest word
- Count words
- Two Sum
- Valid parentheses
- Merge sorted arrays

## Medium

- Longest substring without repeating characters
- Longest consecutive sequence
- Merge intervals
- Top K frequent elements
- Product except self
- Group anagrams
- Binary tree traversal
- Number of islands
- LRU cache
- Kth largest element

## AI-Flavored Coding

- Cosine similarity
- Euclidean distance
- Top-K similarity search
- Implement softmax
- Implement attention
- Token counter
- Chunk a document
- Sliding-window chunking
- Simple vector search
- Batch API requests
- Retry with exponential backoff
- Rate limiter
- LRU cache
- Async API calls

---

# 93. SQL Interview Questions

Practice:

- Find duplicates
- Second highest salary
- Top N per group
- Ranking
- Window functions
- Running totals
- JOIN problems
- Aggregation
- CTE
- Date manipulation
- Query optimization
- Index usage

---

# 94. Linux / DevOps

Know:

- Linux commands
- Processes
- Threads
- Memory
- CPU
- Networking
- Ports
- Environment variables
- Logs
- SSH
- `grep`
- `awk`
- `sed`
- `curl`
- `top`
- `ps`
- `kill`
- `df`
- `du`

---

# 95. Networking

- TCP
- UDP
- HTTP
- HTTPS
- DNS
- TLS
- WebSockets
- REST
- gRPC
- Load balancers
- Reverse proxies
- CDN
- SSE
- Streaming
- Chunked responses

---

# 96. System Design Fundamentals

- Scalability
- Availability
- Reliability
- CAP theorem
- Consistency
- Partition tolerance
- Load balancing
- Caching
- Queues
- Databases
- Sharding
- Replication
- Service discovery
- Microservices
- Monoliths
- Event-driven architecture

---

# 97. AI Product Thinking

Understand:

- User requirements
- Business requirements
- Success metrics
- Cost constraints
- Latency requirements
- Accuracy requirements
- Human-in-the-loop
- Failure modes
- UX

Important principle:

> The technically most accurate model is not automatically the best production solution.

---

# 98. Common "Why?" Questions

Be ready to answer:

### Why Transformers?

### Why attention?

### Why self-attention?

### Why multi-head attention?

### Why positional encoding?

### Why embeddings?

### Why vector databases?

### Why RAG?

### Why reranking?

### Why chunking?

### Why LoRA?

### Why QLoRA?

### Why quantization?

### Why LangChain?

### Why LangGraph?

### Why agents?

### Why not agents?

### Why FastAPI?

### Why Redis?

### Why Kafka?

### Why Kubernetes?

### Why async?

### Why microservices?

---

# 99. Senior AI Engineer Priority Levels

## Tier 1 — Absolutely Must Know

- Python
- Data structures
- Algorithms
- SQL
- ML fundamentals
- Deep learning
- PyTorch
- Attention
- Transformers
- LLM architecture
- Embeddings
- Prompt engineering
- RAG
- Vector databases
- Retrieval
- Reranking
- LLM evaluation
- FastAPI
- REST APIs
- Docker
- Git
- System design
- Cloud basics
- AI security

## Tier 2 — Strongly Expected for Senior Roles

- LangChain
- LangGraph
- Agents
- Tool calling
- Multi-agent systems
- Fine-tuning
- LoRA
- QLoRA
- RLHF
- DPO
- LLM inference
- Quantization
- vLLM
- LLMOps
- MLOps
- Observability
- Redis
- Message queues
- Kubernetes
- CI/CD
- GPU concepts
- Distributed systems
- Cost optimization
- Latency optimization

## Tier 3 — Depending on Job Description

- Computer Vision
- Speech
- Multimodal AI
- Diffusion models
- Recommendation systems
- Knowledge graphs
- Graph RAG
- Text-to-SQL
- MCP
- AI coding agents
- Advanced distributed training
- CUDA
- TensorRT
- Triton
- Kubernetes GPU orchestration

---

# 100. Golden 20 — If Time Is Limited

Master these first:

1. Python
2. Data structures & algorithms
3. SQL
4. ML fundamentals
5. Deep learning
6. PyTorch
7. Attention
8. Transformers
9. LLM architecture
10. Embeddings
11. RAG
12. Vector databases
13. Reranking and advanced retrieval
14. Prompt engineering
15. Agents and tool calling
16. LangChain and LangGraph
17. LLM evaluation
18. FastAPI and backend engineering
19. Docker and cloud
20. AI system design

---

# 101. What "Senior" Actually Means

Do not prepare only definitions.

For example, do not stop at:

> "RAG means Retrieval Augmented Generation."

You should be able to reason through:

```text
User query
    ↓
Query normalization
    ↓
Query rewriting
    ↓
Hybrid retrieval
    ├── BM25
    └── Dense retrieval
            ↓
          Top-K
            ↓
         Reranker
            ↓
      Context filtering
            ↓
          Prompt
            ↓
           LLM
            ↓
     Grounded response
            ↓
       Citation check
            ↓
         Response
```

Then explain:

- Why hybrid retrieval?
- Why BM25?
- Why embeddings?
- Why reranking?
- How do you choose K?
- How do you evaluate retrieval?
- How do you handle stale documents?
- How do you enforce document permissions?
- How do you prevent prompt injection?
- How do you reduce latency?
- How do you reduce token cost?
- What happens when retrieval fails?
- How do you monitor the system?

This depth of reasoning is a major difference between a mid-level and senior AI engineer.

---

# 102. Recommended Preparation Order

A practical sequence is:

```text
Phase 1
Python
  ↓
DSA
  ↓
SQL
  ↓
Git
  ↓
Backend / FastAPI

Phase 2
Math
  ↓
ML
  ↓
Deep Learning
  ↓
PyTorch

Phase 3
NLP
  ↓
Embeddings
  ↓
Attention
  ↓
Transformers
  ↓
LLMs

Phase 4
Prompt Engineering
  ↓
RAG
  ↓
Vector DB
  ↓
Retrieval
  ↓
Reranking
  ↓
RAG Evaluation

Phase 5
Function Calling
  ↓
Agents
  ↓
ReAct
  ↓
LangChain
  ↓
LangGraph
  ↓
Multi-Agent Systems
  ↓
MCP

Phase 6
Fine-tuning
  ↓
LoRA
  ↓
QLoRA
  ↓
DPO / RLHF
  ↓
Quantization
  ↓
LLM Serving

Phase 7
Docker
  ↓
Cloud
  ↓
Kubernetes
  ↓
MLOps
  ↓
LLMOps
  ↓
Observability

Phase 8
AI Security
  ↓
Guardrails
  ↓
Privacy
  ↓
Reliability
  ↓
Cost Optimization
  ↓
Latency Optimization

Phase 9
System Design
  ↓
Project Deep Dive
  ↓
Behavioral Interview
  ↓
Mock Interviews
```

---

# 103. Final Senior AI Engineer Checklist

Before an interview, you should be able to confidently answer:

- [ ] Python fundamentals
- [ ] Advanced Python
- [ ] OOP
- [ ] Async Python
- [ ] DSA
- [ ] Complexity
- [ ] SQL
- [ ] Git
- [ ] Testing
- [ ] REST
- [ ] FastAPI
- [ ] Authentication
- [ ] Databases
- [ ] Redis
- [ ] Distributed systems
- [ ] Linear algebra
- [ ] Probability
- [ ] Statistics
- [ ] ML algorithms
- [ ] ML evaluation
- [ ] Feature engineering
- [ ] Deep learning
- [ ] PyTorch
- [ ] CNN
- [ ] RNN/LSTM
- [ ] Attention
- [ ] Transformers
- [ ] NLP
- [ ] Tokenization
- [ ] Embeddings
- [ ] LLM architecture
- [ ] Pretraining
- [ ] Fine-tuning
- [ ] LoRA
- [ ] QLoRA
- [ ] RLHF
- [ ] DPO
- [ ] Inference
- [ ] KV cache
- [ ] Quantization
- [ ] LLM serving
- [ ] RAG
- [ ] Chunking
- [ ] Vector DB
- [ ] Dense retrieval
- [ ] Sparse retrieval
- [ ] BM25
- [ ] Hybrid search
- [ ] Reranking
- [ ] Advanced RAG
- [ ] RAG evaluation
- [ ] Hallucination
- [ ] Prompt engineering
- [ ] Structured outputs
- [ ] Function calling
- [ ] Tool calling
- [ ] Agents
- [ ] ReAct
- [ ] LangChain
- [ ] LangGraph
- [ ] Multi-agent systems
- [ ] Agent memory
- [ ] MCP
- [ ] AI system design
- [ ] Docker
- [ ] Kubernetes
- [ ] Cloud
- [ ] CI/CD
- [ ] MLOps
- [ ] LLMOps
- [ ] Observability
- [ ] AI security
- [ ] Prompt injection
- [ ] Guardrails
- [ ] Privacy
- [ ] Responsible AI
- [ ] GPU fundamentals
- [ ] Distributed training
- [ ] Cost optimization
- [ ] Latency optimization
- [ ] Model routing
- [ ] Reliability engineering
- [ ] Rate limiting
- [ ] Data engineering
- [ ] Data quality
- [ ] Model drift
- [ ] Text-to-SQL
- [ ] AI coding agents
- [ ] Multimodal AI
- [ ] Computer vision
- [ ] Speech AI
- [ ] Project deep dives
- [ ] Behavioral questions
- [ ] Senior-level system design
- [ ] Trade-off analysis

---

# 104. The Goal

The ultimate goal is not:

> "I know LangChain."

It is:

> "I can take an AI problem from requirements → architecture → data → model selection → RAG/agent design → implementation → evaluation → deployment → monitoring → security → cost and latency optimization."

That is the mindset to target for a **Senior AI Engineer** interview.
