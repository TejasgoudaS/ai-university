export const PHASE_7_CONCEPTS = {
  // === p7-t1: Mathematical foundations ===
  "vectors": {
    title: "Vectors",
    tagline: "Ordered arrays of numbers representing points or directions in high-dimensional semantic/feature space.",
    diagramType: "default",
    intuition: "In AI, everything—words, sentences, images, user preferences—becomes a list of numbers (e.g., 1536 floats). Similar things point in similar directions!",
    howItWorks: [
      "Represent data as a 1D tensor `v ∈ ℝ^d`.",
      "Compute length (L2 norm) `||v|| = √(Σ vᵢ²)` and similarity via dot product / cosine."
    ],
    deepDive: `High-dimensional geometry has surprises: random vectors in 1536 dimensions are nearly orthogonal (~90° apart), giving huge capacity to pack distinct concepts without collisions.`,
    codeExample: { language: "python", title: "Vector Norm & Unit Vector", code: `import torch
v = torch.tensor([3.0, 4.0])
unit_v = v / torch.linalg.norm(v)  # length = 1.0` },
    tradeoffs: {
      pros: ["Uniform mathematical representation for text, audio, images, and graphs."],
      cons: ["Curse of dimensionality makes exact grid indexing fail—hence HNSW/IVF."],
      pitfalls: ["Adding vectors from different embedding spaces."]
    },
    interviewQA: [
      { q: "Why are two random vectors in 1536-dimensional space almost always orthogonal?", a: "Due to concentration of measure in high dimensions, the variance of their dot product shrinks as `1/√d`, clustering cosine similarity tightly around 0." }
    ]
  },

  "matrices": {
    title: "Matrices",
    tagline: "2D grids of numbers representing linear transformations, weight layers, and batches of token embeddings.",
    diagramType: "default",
    intuition: "A matrix is a transformation machine: feed it an input vector (a token embedding) and it rotates, stretches, and projects it into a new feature space.",
    howItWorks: [
      "Batch of tokens: `(batch, seq_len, d_model)`.",
      "Linear layer weight: `(d_in, d_out)` transforming features.",
      "Transpose, rank, and low-rank decomposition (`W ≈ A × B` in LoRA)."
    ],
    deepDive: `Understanding matrix **rank** explains LoRA: pretrained weight updates during fine-tuning have very low intrinsic rank, so two skinny matrices \`A(d×r)\` and \`B(r×k)\` capture 99% of the adaptation!`,
    codeExample: { language: "python", title: "Low-Rank Matrix Factorization Intuition", code: `# Full: 4096 x 4096 = 16.7M params
# LoRA (r=16): (4096 x 16) + (16 x 4096) = 131k params (128x smaller!)` },
    tradeoffs: {
      pros: ["Maps directly onto GPU Tensor Cores for massive parallelism."],
      cons: ["Large dense matrices dominate VRAM and memory bandwidth."],
      pitfalls: ["Shape/broadcasting bugs (`(B, S, D)` vs `(D, B, S)`)."]
    },
    interviewQA: [
      { q: "How does matrix rank connect to LoRA fine-tuning?", a: "Fine-tuning updates ΔW empirically lie in a low-dimensional subspace (low intrinsic rank), allowing `ΔW = A × B` with rank `r ≪ d` to match full fine-tuning at <1% parameters." }
    ]
  },

  "matrix multiplication": {
    title: "Matrix Multiplication (GEMM)",
    tagline: "The core compute kernel of deep learning (`C = A @ B`), governing GPU Tensor Core utilization and FLOPs.",
    diagramType: "default",
    intuition: "95% of Transformer compute—Q/K/V projections, attention scores, and MLP layers—is matrix multiplication (`@`). GPUs are literally giant matrix-multiplication factories.",
    howItWorks: [
      "Multiply `(M, K) @ (K, N) -> (M, N)` using `2 * M * N * K` FLOPs.",
      "Arithmetic Intensity = FLOPs / Bytes_Moved. High intensity (Prefill, large batch) = compute-bound; Low intensity (Decode batch=1, `M=1`) = memory-bandwidth-bound!"
    ],
    deepDive: `Tensor Cores on NVIDIA GPUs run fastest when dimensions are multiples of 8 or 16 (FP16) / 32 (FP8) and when \`M\` (batch × tokens) is large enough to saturate compute.`,
    codeExample: { language: "python", title: "Batched MatMul in PyTorch", code: `scores = torch.matmul(Q, K.transpose(-2, -1)) / math.sqrt(d_k)` },
    tradeoffs: {
      pros: ["Massively parallelizable on GPU Tensor Cores."],
      cons: ["`M=1` matrix-vector multiply during single-user decode underutilizes Tensor Cores badly."],
      pitfalls: ["Unaligned tensor shapes or unnecessary `.contiguous()` copies killing kernel speed."]
    },
    interviewQA: [
      { q: "Using Arithmetic Intensity, explain why Prefill is compute-bound and Decode is memory-bandwidth-bound.", a: "Prefill multiplies large `(seq_len, d) @ (d, d)` matrices (reusing loaded weights across hundreds of tokens = high FLOPs/byte). Decode multiplies `(1, d) @ (d, d)` (loading the entire weight matrix just for 1 token = low FLOPs/byte)." }
    ]
  },

  "probability": {
    title: "Probability & Conditional Likelihood",
    tagline: "Modeling uncertainty and autoregressive token likelihoods `P(x_t | x_<t)` using Bayes' rule and chain rule.",
    diagramType: "sampling-logits",
    intuition: "An LLM is literally a conditional probability distribution over the next token given everything before it: `P(text) = ∏ P(token_t | token_1..t-1)`.",
    howItWorks: [
      "Apply chain rule of probability across sequence tokens.",
      "Work in **log-probabilities** (`log P`) so multiplying 1,000 tiny numbers doesn't underflow to 0.0 (`sum(log P)` instead of `prod(P)`!)."
    ],
    deepDive: `Perplexity (\`exp(-1/N Σ log P)\`) measures how surprised a language model is by a test corpus—lower perplexity = better next-token prediction.`,
    codeExample: { language: "python", title: "Log-Space Sequence Probability", code: `seq_logprob = sum(math.log(p) for p in token_probs)  # avoids float underflow` },
    tradeoffs: {
      pros: ["Principled foundation for sampling, cross-entropy loss, and calibration."],
      cons: ["Low perplexity doesn't automatically guarantee factual truth or instruction following."],
      pitfalls: ["Multiplying raw probabilities in float32 over long sequences (underflows to 0.0)."]
    },
    interviewQA: [
      { q: "Why do LLMs sum log-probabilities instead of multiplying raw probabilities?", a: "Multiplying hundreds of probabilities `< 1.0` rapidly underflows IEEE floating-point precision to `0.0`; log-space turns products into numerically stable sums." }
    ]
  },

  "distributions": {
    title: "Probability Distributions",
    tagline: "Categorical (next-token), Gaussian (weight init/noise), and Softmax distributions in ML and LLMs.",
    diagramType: "sampling-logits",
    intuition: "Categorical distribution = rolling a weighted 100,000-sided die for the next token. Normal (Gaussian) distribution = the bell curve used for initializing weights and LayerNorm.",
    howItWorks: [
      "Categorical: Discrete probabilities over V tokens summing to 1.",
      "Normal `N(μ, σ²)`: Continuous bell curve; neural nets normalize activations to ~N(0,1) for stable gradients.",
      "KL Divergence `D_KL(P || Q)`: Measures how much distribution P diverges from reference Q (used in RLHF/DPO/distillation!)."
    ],
    deepDive: `KL-divergence penalty in RLHF/GRPO keeps the fine-tuned policy from drifting too far from the base model's fluent distribution ('reward hacking').`,
    codeExample: { language: "python", title: "KL Divergence Between Student & Teacher", code: `kl = F.kl_div(student_log_probs, teacher_probs, reduction="batchmean")` },
    tradeoffs: {
      pros: ["KL regularization prevents catastrophic forgetting and reward hacking."],
      cons: ["KL penalty too high prevents the model from learning the new task."],
      pitfalls: ["Passing raw probabilities instead of `log_probs` as first arg to `F.kl_div` in PyTorch!"]
    },
    interviewQA: [
      { q: "Why does RLHF/post-training add a KL-divergence penalty against the reference model?", a: "To prevent the policy from exploiting loopholes in the reward model ('reward hacking') and collapsing into repetitive or incoherent gibberish." }
    ]
  },

  "expectation": {
    title: "Expectation",
    tagline: "The probability-weighted average value (`E[X] = Σ x·P(x)`), forming the basis of loss functions and Monte Carlo estimates.",
    diagramType: "default",
    intuition: "If you roll a die or sample 1,000 tokens from an LLM, Expectation is the long-run average outcome—the exact quantity gradient descent optimizes over training batches.",
    howItWorks: [
      "Empirical Expectation over a mini-batch: `L_batch = (1/B) Σ loss(xᵢ)`.",
      "Variance reduction: Larger batch sizes give cleaner gradient expectations."
    ],
    deepDive: `In evals, reporting expected pass rate (\`pass@k\` or mean score across 5 samples) matters when sampling with \`temperature > 0\`.`,
    codeExample: { language: "python", title: "Monte Carlo Expectation Estimate", code: `expected_pass = sum(run_eval(x) for _ in range(N)) / N` },
    tradeoffs: {
      pros: ["Lets us optimize huge datasets via small mini-batch expectations (SGD/Adam)."],
      cons: ["Expectations hide tail risk—a model with high average score can still have dangerous rare failures."],
      pitfalls: ["Reporting single-run `temperature=0.7` eval scores without averaging or fixing seed."]
    },
    interviewQA: [
      { q: "Why does mini-batch SGD work without computing the gradient over the entire 10TB dataset?", a: "The mini-batch average gradient is an unbiased estimator of the true dataset expectation, letting the model take thousands of fast updates per epoch." }
    ]
  },

  "variance": {
    title: "Variance & Bias-Variance Trade-Off",
    tagline: "Measuring spread around the mean (`Var(X)`)—governing gradient stability, overfitting, and LLM output consistency.",
    diagramType: "default",
    intuition: "High variance means your model/eval swings wildly on small input changes (overfitting or high temperature). Controlling variance makes training converge and evals trustworthy.",
    howItWorks: [
      "Compute `Var(X) = E[(X - μ)²]`, Standard Deviation `σ = √Var`.",
      "Attention scaling (`1 / √d_k`) keeps dot-product variance at `1.0` so Softmax gradients don't vanish!"
    ],
    deepDive: `That \`1 / √d_k\` in Transformers is pure variance math: if Q and K have variance 1, their dot product of length \`d_k\` has variance \`d_k\`—dividing by \`√d_k\` restores variance to \`1\`!`,
    codeExample: { language: "text", title: "Variance in Self-Attention", code: `Var(q · k) = d_k  -->  Var((q · k) / √d_k) = 1.0  (Prevents Softmax saturation!)` },
    tradeoffs: {
      pros: ["Scaling variance keeps deep networks trainable and evals reproducible."],
      cons: ["Underfitting (high bias) if regularized too aggressively."],
      pitfalls: ["Ignoring variance in LLM benchmarks—always report confidence intervals or run multiple seeds when deltas are small."]
    },
    interviewQA: [
      { q: "Why does Scaled Dot-Product Attention divide `QKᵀ` by `√d_k`?", a: "Assuming unit-variance entries, `QKᵀ` has variance `d_k`; for large `d_k`, large magnitudes push Softmax into flat regions with tiny gradients. Dividing by `√d_k` normalizes variance back to 1." }
    ]
  },

  "gradients": {
    title: "Gradients",
    tagline: "Vectors of partial derivatives pointing in the direction of steepest loss increase—telling optimizers how to update weights.",
    diagramType: "default",
    intuition: "Imagine standing blindfolded on a foggy mountain trying to reach the valley floor (minimum loss). The gradient tells you which direction slopes uphill, so you step the opposite way (`w = w - lr * ∇L`).",
    howItWorks: [
      "Forward pass computes loss `L`.",
      "Backward pass (`loss.backward()`) applies chain rule to compute `∂L/∂w` for every parameter.",
      "Clip gradient norms (`clip_grad_norm_(1.0)`) to prevent exploding spikes."
    ],
    deepDive: `Residual connections (\`x + Layer(x)\`) and LayerNorm/RMSNorm exist primarily so gradients flow cleanly through 80+ Transformer layers without vanishing or exploding!`,
    codeExample: { language: "python", title: "Gradient Clipping in Training Loop", code: `loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
optimizer.step()` },
    tradeoffs: {
      pros: ["Enables end-to-end learning across billions of parameters."],
      cons: ["Storing activations for gradients eats huge VRAM (mitigated by gradient checkpointing)."],
      pitfalls: ["Forgetting `optimizer.zero_grad()` (PyTorch accumulates gradients by default!)."]
    },
    interviewQA: [
      { q: "How do Residual Connections (`x + F(x)`) solve vanishing gradients in deep Transformers?", a: "During backpropagation, the derivative of `x + F(x)` is `1 + ∂F/∂x`, creating an unimpeded gradient highway straight back to early layers." }
    ]
  },

  "optimization and basic information theory": {
    title: "Optimization & Information Theory (Cross-Entropy)",
    tagline: "Minimizing Cross-Entropy loss (bits of surprise) via SGD/AdamW and cosine learning-rate schedules.",
    diagramType: "default",
    intuition: "Cross-entropy asks: 'How many bits of surprise did the model feel when seeing the true next token?' Training minimizes that surprise using AdamW.",
    howItWorks: [
      "Cross-Entropy Loss `H(P, Q) = -log Q(y_true)` penalizes confident wrong predictions heavily.",
      "AdamW adapts learning rate per parameter using momentum + variance + decoupled weight decay.",
      "Use linear LR warmup + cosine decay for stable Transformer training."
    ],
    deepDive: `Entropy \`H(P) = -Σ P log P\` also measures **uncertainty**: low-entropy token distributions mean the model is certain; high-entropy means many tokens are plausible.`,
    codeExample: { language: "python", title: "Cross-Entropy Loss in PyTorch", code: `loss = F.cross_entropy(logits.view(-1, vocab_size), targets.view(-1))` },
    tradeoffs: {
      pros: ["AdamW converges reliably on Transformers without tedious per-layer LR tuning."],
      cons: ["AdamW stores 2 float32 state tensors (momentum + variance) per param—8 bytes/param extra VRAM!"],
      pitfalls: ["Skipping LR warmup at the start of Transformer training (causes early gradient instability)."]
    },
    interviewQA: [
      { q: "Why does full fine-tuning with AdamW require ~4× more VRAM than inference weights alone?", a: "Besides FP16 weights (2B/param) and gradients (2B/param), AdamW maintains FP32 master weights, first moment, and second moment (12B/param), plus activation memory." }
    ]
  },

  // === p7-t2: Deep learning and transformers ===
  "neural networks": {
    title: "Neural Networks",
    tagline: "Stacked linear projections + non-linear activations (`GELU`/`SwiGLU`) learning hierarchical representations.",
    diagramType: "default",
    intuition: "Without non-linearities (ReLU, GELU, SwiGLU), stacking 100 linear layers collapses into just 1 linear layer! Non-linear activations let networks bend and model complex patterns.",
    howItWorks: [
      "Linear transform `y = Wx + b` followed by element-wise activation (`SwiGLU` in modern LLMs).",
      "Stack layers with residual connections and normalization."
    ],
    deepDive: `In Transformers, the MLP/FFN block (\`SwiGLU\`) actually holds ~2/3 of the model's parameters and acts like key-value factual memory!`,
    codeExample: { language: "python", title: "SwiGLU FFN Block", code: `out = self.w2(F.silu(self.w1(x)) * self.w3(x))` },
    tradeoffs: {
      pros: ["Universal function approximators that scale smoothly with data and compute."],
      cons: ["Opaque internals; data-hungry compared to XGBoost on small tabular data."],
      pitfalls: ["Using deep MLPs on small 5k-row tabular datasets where XGBoost/LightGBM is faster and more accurate."]
    },
    interviewQA: [
      { q: "Why are non-linear activation functions mandatory between neural network layers?", a: "A composition of linear transformations `W₂(W₁x)` is still a single linear transformation `(W₂W₁)x`—only non-linearities unlock universal representation power." }
    ]
  },

  "loss functions": {
    title: "Loss Functions",
    tagline: "Differentiable objective functions (`Cross-Entropy`, `MSE`, `Contrastive/InfoNCE`) steering model training.",
    diagramType: "default",
    intuition: "The loss function is the scoreboard: 'How wrong was the prediction?' Choosing the right loss defines what the model learns.",
    howItWorks: [
      "Cross-Entropy: Classification & next-token LLM pretraining/SFT.",
      "InfoNCE / Contrastive Loss: Training embedding models (pull positive `(query, doc)` pairs close, push negatives apart).",
      "DPO Loss: Directly optimizing LLM preference (`chosen > rejected`) without a separate reward model."
    ],
    deepDive: `In SFT (Supervised Fine-Tuning), mask loss (\`ignore_index = -100\`) on prompt/user tokens so the model only trains to predict **assistant** tokens!`,
    codeExample: { language: "python", title: "Masking User Prompt Tokens in SFT Loss", code: `labels[:prompt_len] = -100  # PyTorch cross_entropy ignores -100` },
    tradeoffs: {
      pros: ["Aligns gradients directly with task objective."],
      cons: ["Misaligned loss (e.g., training on user prompt tokens) wastes capacity."],
      pitfalls: ["Computing SFT loss on the system/user prompt instead of masking with `-100`."]
    },
    interviewQA: [
      { q: "Why should you mask user/system prompt tokens with `-100` during Supervised Fine-Tuning (SFT)?", a: "So gradients only update weights to generate the assistant's response rather than wasting capacity memorizing user prompt phrasing." }
    ]
  },

  "backpropagation": {
    title: "Backpropagation",
    tagline: "Efficient reverse-mode automatic differentiation computing gradients from output loss back to every weight.",
    diagramType: "default",
    intuition: "Instead of nudging 70 billion weights one by one to see what happens, backprop walks backward from the loss once using the chain rule and computes *all* 70 billion gradients in one pass.",
    howItWorks: [
      "Forward pass caches intermediate activations in VRAM.",
      "Backward pass applies chain rule layer-by-layer from loss to inputs.",
      "Activation Checkpointing trades ~30% extra compute to recompute activations on-the-fly, slashing activation VRAM!"
    ],
    deepDive: `Always wrap evaluation/inference in \`torch.inference_mode()\` (faster than \`no_grad()\`) so PyTorch doesn't build a computation graph or cache activations!`,
    codeExample: { language: "python", title: "Zero-Overhead Inference Mode", code: `with torch.inference_mode():
    logits = model(input_ids)` },
    tradeoffs: {
      pros: ["Computes exact gradients for billions of parameters in O(1) backward pass."],
      cons: ["Caching forward activations consumes huge VRAM on long sequences."],
      pitfalls: ["Running evaluation loops without `torch.inference_mode()`, causing silent VRAM OOMs."]
    },
    interviewQA: [
      { q: "What is Activation (Gradient) Checkpointing and what trade-off does it make?", a: "It discards intermediate layer activations during the forward pass and recomputes them during backprop—trading ~25–33% extra compute for massive VRAM savings." }
    ]
  },

  "optimizers": {
    title: "Optimizers (AdamW, 8-bit Adam)",
    tagline: "Algorithms updating weights from gradients (`AdamW`, `8-bit paged AdamW`) using adaptive momentum and weight decay.",
    diagramType: "default",
    intuition: "Plain SGD takes equal-sized steps everywhere; AdamW remembers momentum (smoothing noisy batches) and scales step sizes per parameter automatically.",
    howItWorks: [
      "Tracks exponential moving averages of gradients (m) and squared gradients (v).",
      "Applies decoupled weight decay (`w -= lr * wd * w`) for clean L2 regularization.",
      "8-bit / Paged AdamW (bitsandbytes) shrinks optimizer state VRAM by 4× for QLoRA!"
    ],
    deepDive: `Decoupled weight decay in **AdamW** fixed a subtle bug in classic Adam where L2 regularization interacted badly with adaptive step scaling.`,
    codeExample: { language: "python", title: "Standard Transformer AdamW Setup", code: `optimizer = torch.optim.AdamW(model.parameters(), lr=2e-4, weight_decay=0.01)` },
    tradeoffs: {
      pros: ["Fast, stable convergence across Transformers with minimal tuning."],
      cons: ["Standard AdamW uses 8 bytes/param of extra VRAM for `m` and `v` states."],
      pitfalls: ["Applying weight decay to LayerNorm/bias parameters (conventionally excluded)."]
    },
    interviewQA: [
      { q: "Why does QLoRA use `paged_adamw_8bit`?", a: "Quantizing optimizer states to 8-bit cuts optimizer VRAM by 4×, and paging offloads spikes to CPU RAM so consumer/single GPUs don't OOM." }
    ]
  },

  "attention": {
    title: "Attention Mechanism",
    tagline: "Dynamically weighting which parts of an input sequence are most relevant when computing each output representation.",
    diagramType: "default",
    intuition: "When translating or reading 'The animal didn't cross the street because **it** was too tired', attention lets '**it**' look back and bind strongly to 'animal' rather than 'street'.",
    howItWorks: [
      "Compute relevance scores between Query (what I'm looking for) and Keys (what each token offers).",
      "Normalize with Softmax into attention weights summing to 1.",
      "Take the weighted sum of Values."
    ],
    deepDive: `Cross-Attention (used in encoder-decoder models and multimodal VLMs) has Queries from text/decoder attending to Keys/Values from an image/encoder.`,
    codeExample: { language: "text", title: "Attention Intuition", code: `Attention(Q, K, V) = softmax(Q · Kᵀ / √d_k) · V` },
    tradeoffs: {
      pros: ["Direct O(1) path between any two tokens regardless of distance (unlike RNNs)."],
      cons: ["Standard attention is O(N²) in sequence length N."],
      pitfalls: ["Forgetting causal masking (`triu`) in autoregressive decoders, letting tokens peek at future answers!"]
    },
    interviewQA: [
      { q: "How does Attention overcome the bottleneck of RNNs/LSTMs on long sequences?", a: "RNNs compress all history into one fixed hidden state sequentially (O(N) steps, vanishing memory); Attention connects every token directly to every prior token in parallel." }
    ]
  },

  "self-attention": {
    title: "Self-Attention & FlashAttention",
    tagline: "Tokens within the same sequence attending to each other (`softmax(QKᵀ/√dₖ)V`)—accelerated with IO-aware FlashAttention.",
    diagramType: "default",
    intuition: "Every token asks every other token 'How relevant are you to my meaning here?' FlashAttention computes the exact same math in fast GPU SRAM tiles without ever materializing the giant N×N matrix in HBM!",
    howItWorks: [
      "Project input X into Q, K, V matrices; split into multiple heads (`Multi-Head` or `GQA`).",
      "Apply causal mask (so token i only attends to ≤ i).",
      "FlashAttention tiles Q/K/V into fast on-chip SRAM, cutting HBM memory from O(N²) to O(N) and speeding up 2–4× with exact math!"
    ],
    deepDive: `FlashAttention-2/3 is **exact** (not an approximation) and is the reason 128k-context training and serving are feasible today.`,
    codeExample: { language: "python", title: "PyTorch Scaled Dot-Product Attention (Uses FlashAttention Automatically)", code: `out = F.scaled_dot_product_attention(q, k, v, is_causal=True)` },
    tradeoffs: {
      pros: ["Parallel across sequence; FlashAttention makes memory O(N) instead of O(N²)."],
      cons: ["Compute FLOPs still scale O(N²) with context length."],
      pitfalls: ["Writing manual `torch.softmax(q @ k.T)` in custom code instead of `F.scaled_dot_product_attention`."]
    },
    interviewQA: [
      { q: "Does FlashAttention approximate Self-Attention, and why is it so much faster?", a: "It is 100% mathematically exact! It is faster because it fuses and tiles the Softmax + MatMul inside fast on-chip GPU SRAM, avoiding slow O(N²) reads/writes to HBM VRAM." }
    ]
  },

  "positional encoding": {
    title: "Positional Encoding (RoPE)",
    tagline: "Injecting token order into order-agnostic self-attention—modern LLMs use Rotary Position Embeddings (RoPE).",
    diagramType: "default",
    intuition: "Without positional encoding, 'Dog bites man' and 'Man bites dog' look identical to self-attention (a bag of words!). RoPE rotates Q and K vectors by an angle proportional to their position.",
    howItWorks: [
      "RoPE rotates pairs of dimensions in Q and K by `m · θ` (position `m`).",
      "Because `R(m)ᵀ R(n) = R(n - m)`, the dot product `Q_m · K_n` depends cleanly on **relative distance `(n - m)`**!",
      "Context extension (YaRN / NTK scaling) adjusts RoPE base frequency to stretch 8k models to 128k."
    ],
    deepDive: `RoPE is applied inside attention to Q and K (not added to input embeddings), giving strong relative-position generalization.`,
    codeExample: { language: "text", title: "Why RoPE Wins", code: `Q_m · K_n depends only on (m - n) -> natural relative position awareness!` },
    tradeoffs: {
      pros: ["Clean relative-distance decay; extensible to longer contexts via YaRN."],
      cons: ["Extrapolating far beyond trained context length without YaRN tuning degrades perplexity sharply."],
      pitfalls: ["Bumping `max_position_embeddings` in config without proper RoPE scaling/continued training."]
    },
    interviewQA: [
      { q: "Why did modern LLMs (Llama, Qwen, Mistral) switch from absolute sinusoidal embeddings to RoPE?", a: "RoPE naturally encodes *relative* token distance `(m - n)` inside the Q·K dot product and generalizes/scales far better to long contexts." }
    ]
  },

  "transformer blocks and normalization": {
    title: "Transformer Blocks & Normalization (Pre-Norm + RMSNorm)",
    tagline: "The repeating building block of LLMs: Pre-RMSNorm → Attention → Residual → Pre-RMSNorm → SwiGLU MLP → Residual.",
    diagramType: "default",
    intuition: "Stacking 32–80 of these identical blocks builds progressively deeper understanding—from syntax in early layers to abstract reasoning in middle/late layers.",
    howItWorks: [
      "Pre-Norm: Normalize *before* Attention and MLP (`x + Attn(RMSNorm(x))`) for rock-solid gradient flow.",
      "RMSNorm: Normalizes only by Root-Mean-Square (skips mean subtraction & bias), ~10–15% faster than LayerNorm with equal quality."
    ],
    deepDive: `Pre-Norm vs Post-Norm: Original 2017 Transformer used Post-Norm (hard to train without careful warmup); modern LLMs all use Pre-Norm + RMSNorm.`,
    codeExample: { language: "python", title: "Pre-Norm Transformer Block", code: `x = x + self.attn(self.norm1(x))
x = x + self.mlp(self.norm2(x))` },
    tradeoffs: {
      pros: ["Stable deep training (80+ layers), fast RMSNorm kernels."],
      cons: ["Pre-Norm can slightly under-utilize very deep layers if residual scale isn't managed."],
      pitfalls: ["Using Post-Norm without heavy LR warmup on deep networks."]
    },
    interviewQA: [
      { q: "Why do modern LLMs use Pre-Norm + RMSNorm instead of Post-Norm + LayerNorm?", a: "Pre-Norm keeps the residual path unscaled for clean gradient flow in deep networks, and RMSNorm drops mean-centering for faster fused GPU execution with identical quality." }
    ]
  },

  // === p7-t3: PyTorch engineering ===
  "tensors": {
    title: "PyTorch Tensors",
    tagline: "N-dimensional GPU/CPU arrays with explicit `dtype` (FP16/BF16/FP32), `device`, and strided memory layouts.",
    diagramType: "default",
    intuition: "Tensors are NumPy arrays supercharged to run on NVIDIA GPUs and track gradients automatically.",
    howItWorks: [
      "Always be explicit about `.shape`, `.dtype` (`torch.bfloat16`), and `.device` (`cuda:0`).",
      "Views (`reshape`, `transpose`) share underlying storage; `.contiguous()` copies when needed."
    ],
    deepDive: `Never mix CPU and CUDA tensors in one op (\`RuntimeError: Expected all tensors to be on the same device\`)—or FP32 and BF16 without \`autocast\`.`,
    codeExample: { language: "python", title: "Creating Device- & Dtype-Safe Tensors", code: `x = torch.zeros((batch, seq), dtype=torch.bfloat16, device="cuda")` },
    tradeoffs: {
      pros: ["Zero-copy views, GPU acceleration, seamless NumPy interop on CPU."],
      cons: ["Silent broadcasting bugs if shapes `(B, 1)` vs `(B,)` aren't checked!"],
      pitfalls: ["Calling `.item()` or `.cpu()` inside a hot training loop, forcing a slow CPU-GPU sync!"]
    },
    interviewQA: [
      { q: "Why does calling `loss.item()` on every single training step slow down GPU training?", a: "It forces the CPU to block and synchronize with the GPU stream to copy a scalar back—log `.item()` only every N steps." }
    ]
  },

  "autograd": {
    title: "PyTorch Autograd",
    tagline: "Dynamic tape-based automatic differentiation recording tensor operations to compute `.backward()` gradients.",
    diagramType: "default",
    intuition: "As your forward pass runs, Autograd records every math operation on a dynamic graph so `.backward()` knows exactly how to differentiate through `if` statements and loops.",
    howItWorks: [
      "Tensors with `requires_grad=True` track `grad_fn`.",
      "Call `loss.backward()` to populate `.grad` on leaf parameters.",
      "Use `with torch.inference_mode():` when you don't need gradients."
    ],
    deepDive: `Common memory leak: storing \`total_loss += loss\` (with graph attached!) instead of \`total_loss += loss.detach()\`!`,
    codeExample: { language: "python", title: "Avoiding Autograd Graph Memory Leak", code: `running_loss += loss.detach()  # NEVER accumulate raw loss tensor across steps!` },
    tradeoffs: {
      pros: ["Pythonic, debuggable dynamic graphs."],
      cons: ["Keeping references to non-detached tensors leaks entire computation graphs in VRAM."],
      pitfalls: ["In-place operations (`x += 1`) on tensors needed for gradient computation."]
    },
    interviewQA: [
      { q: "What happens if you do `losses.append(loss)` instead of `losses.append(loss.item())` in a training loop?", a: "Each `loss` holds a reference to the entire forward computation graph, causing GPU VRAM to leak linearly until OOM." }
    ]
  },

  "modules": {
    title: "`nn.Module` & Composition",
    tagline: "PyTorch's base class for layers and models managing parameters, buffers, train/eval modes, and device movement.",
    diagramType: "default",
    intuition: "`nn.Module` registers all sub-layers and weights cleanly so `model.to('cuda')`, `model.parameters()`, and `state_dict()` work automatically.",
    howItWorks: [
      "Subclass `nn.Module`, register sub-layers in `__init__`, implement `forward()`.",
      "Use `nn.ModuleList` (never plain Python `list`!) so PyTorch tracks sub-layers.",
      "Toggle `model.train()` vs `model.eval()` (controls Dropout & BatchNorm!)."
    ],
    deepDive: `Forgetting \`model.eval()\` during validation/inference leaves Dropout active, adding random noise to your evals!`,
    codeExample: { language: "python", title: "Proper ModuleList & Eval Mode", code: `self.layers = nn.ModuleList([Block(d) for _ in range(n_layers)])
model.eval()  # Disable dropout before evaluation!` },
    tradeoffs: {
      pros: ["Clean parameter/buffer management and serialization."],
      cons: ["Storing layers in plain Python lists hides their parameters from optimizers and `.to(device)`."],
      pitfalls: ["Forgetting `model.eval()` before validation or `model.train()` after."]
    },
    interviewQA: [
      { q: "Why must you use `nn.ModuleList` instead of a plain Python `list` for dynamic layers?", a: "PyTorch only discovers parameters and moves devices for modules registered directly as attributes or inside `nn.ModuleList`/`nn.ModuleDict`." }
    ]
  },

  "dataloaders": {
    title: "DataLoaders & Streaming Datasets",
    tagline: "Multi-process, prefetched batch loading (`num_workers`, `pin_memory`) so GPUs never sit idle waiting on disk/tokenization.",
    diagramType: "default",
    intuition: "If your H100 GPU finishes a batch in 50ms but your DataLoader takes 200ms to read from disk, your GPU sits 75% idle! Prefetching keeps the GPU fed.",
    howItWorks: [
      "Set `num_workers > 0` (parallel CPU prefetching) and `pin_memory=True` (faster DMA transfer to GPU).",
      "For huge multi-TB LLM corpora, use streaming/iterable datasets (WebDataset / Mosaic Streaming) with deterministic shuffling."
    ],
    deepDive: `Use \`non_blocking=True\` on \`.to('cuda', non_blocking=True)\` paired with \`pin_memory=True\` to overlap CPU-to-GPU transfer with GPU compute.`,
    codeExample: { language: "python", title: "Fast GPU-Fed DataLoader", code: `loader = DataLoader(ds, batch_size=32, shuffle=True, num_workers=4, pin_memory=True)` },
    tradeoffs: {
      pros: ["Eliminates CPU/I/O data-loading bottlenecks."],
      cons: ["Too many `num_workers` can eat host RAM via forked dataset copies."],
      pitfalls: ["Leaving `num_workers=0` (single-threaded loading) on large datasets."]
    },
    interviewQA: [
      { q: "What do `pin_memory=True` and `non_blocking=True` do together?", a: "They allocate host batches in page-locked (pinned) RAM so the GPU DMA engine can copy batches asynchronously while the GPU computes the previous step." }
    ]
  },

  "training loops": {
    title: "Training Loops",
    tagline: "The canonical `zero_grad -> forward -> loss -> backward -> clip -> step -> scheduler` cycle with gradient accumulation.",
    diagramType: "default",
    intuition: "If your target batch size is 64 but only 8 fit in VRAM, **Gradient Accumulation** runs 8 micro-batches of 8 before stepping the optimizer once—identical math, 8× less VRAM!",
    howItWorks: [
      "Scale loss by `1 / accum_steps`, call `loss.backward()` on each micro-batch.",
      "Every `accum_steps`: clip grads, `optimizer.step()`, `scheduler.step()`, `optimizer.zero_grad(set_to_none=True)`."
    ],
    deepDive: `Using \`zero_grad(set_to_none=True)\` is faster and saves memory compared to zeroing tensors.`,
    codeExample: { language: "python", title: "Training Step with Gradient Accumulation", code: `(loss / accum_steps).backward()
if (step + 1) % accum_steps == 0:
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    optimizer.step()
    optimizer.zero_grad(set_to_none=True)` },
    tradeoffs: {
      pros: ["Simulates large global batch sizes on limited GPU VRAM."],
      cons: ["Sequential micro-batches take longer wall-clock time than multi-GPU DDP."],
      pitfalls: ["Forgetting to divide `loss / accum_steps`, effectively multiplying learning rate by `accum_steps`!"]
    },
    interviewQA: [
      { q: "Why must you divide the loss by `accum_steps` when using gradient accumulation?", a: "PyTorch sums gradients across `.backward()` calls; without dividing by `accum_steps`, the accumulated gradient is `accum_steps`× too large." }
    ]
  },

  "checkpoints": {
    title: "Training Checkpoints",
    tagline: "Saving model weights, optimizer/scheduler state, step count, and RNG state atomically so preempted runs resume cleanly.",
    diagramType: "default",
    intuition: "On Spot GPUs or multi-day runs, machines *will* get preempted. Saving full checkpoints (model + optimizer + step) to S3 lets you resume without losing days of compute.",
    howItWorks: [
      "Save `model.state_dict()`, `optimizer.state_dict()`, `scheduler.state_dict()`, `step`, and RNG states.",
      "Write to a temp file and `os.replace()` (or upload async to S3) so a crash mid-save never corrupts the previous checkpoint!"
    ],
    deepDive: `Keep the last K checkpoints + best validation checkpoint rather than keeping every step (optimizer states are huge!).`,
    codeExample: { language: "python", title: "Full Resumable Checkpoint", code: `torch.save({"step": step, "model": model.state_dict(), "opt": opt.state_dict()}, tmp_path)
os.replace(tmp_path, ckpt_path)` },
    tradeoffs: {
      pros: ["Survives Spot preemptions and enables selecting the best pre-overfit checkpoint."],
      cons: ["Optimizer checkpoints are 2–4× larger than weights alone."],
      pitfalls: ["Saving only `model.state_dict()` without `optimizer`/`scheduler` state—resuming resets Adam momentum and spikes loss!"]
    },
    interviewQA: [
      { q: "Why should a training checkpoint save `optimizer` and `scheduler` state in addition to model weights?", a: "Without AdamW's momentum/variance buffers and the LR scheduler step, resuming training causes a sudden optimization shock and loss spike." }
    ]
  },

  "gpu placement": {
    title: "GPU Placement & Distributed Training (DDP / FSDP)",
    tagline: "Scaling across GPUs: single-GPU `.to('cuda')`, Data Parallel (`DDP`), and sharded weights/states (`FSDP`).",
    diagramType: "default",
    intuition: "If the model fits on 1 GPU, **DDP** copies it to 8 GPUs and splits the data batch (8× faster!). If the model is too big for 1 GPU, **FSDP** shards weights/gradients/optimizer states across all GPUs.",
    howItWorks: [
      "Single GPU: `model.to('cuda')`.",
      "DDP (`DistributedDataParallel`): Replicates model per GPU, averages gradients via AllReduce.",
      "FSDP / DeepSpeed ZeRO: Shards optimizer states (ZeRO-1), gradients (ZeRO-2), and weights (ZeRO-3) across GPUs."
    ],
    deepDive: `Always prefer \`DDP\` over legacy \`nn.DataParallel\` (single-process \`DataParallel\` bottlenecks on GIL and GPU-0 memory!).`,
    codeExample: { language: "bash", title: "Launching Multi-GPU DDP/FSDP with torchrun", code: `torchrun --nproc_per_node=4 train.py` },
    tradeoffs: {
      pros: ["Near-linear training speedup with DDP; trains huge models with FSDP."],
      cons: ["FSDP AllGather communication needs fast NVLink/InfiniBand."],
      pitfalls: ["Using legacy `nn.DataParallel` instead of `DistributedDataParallel` (`torchrun`)."]
    },
    interviewQA: [
      { q: "When do you move from DDP to FSDP (Fully Sharded Data Parallel)?", a: "When the model weights, gradients, and AdamW optimizer states exceed a single GPU's VRAM—FSDP shards them across GPUs." }
    ]
  },

  "mixed precision and reproducibility": {
    title: "Mixed Precision (BF16/FP16) & Reproducibility",
    tagline: "Training in `bfloat16` for 2–3× Tensor Core speed and 2× VRAM savings, while seeding RNGs cleanly.",
    diagramType: "default",
    intuition: "FP32 precision is overkill for neural net weights. `bfloat16` keeps FP32's huge dynamic range (no overflow/GradScaler needed!) in half the bits—2× faster and half the memory.",
    howItWorks: [
      "Use `torch.autocast('cuda', dtype=torch.bfloat16)` on Ampere+ (A100/H100/L40S).",
      "(Only if using older FP16 on T4/V100: pair with `GradScaler` to prevent underflow.)",
      "Seed `random`, `numpy`, `torch.manual_seed`, and log git SHA + dataset hash."
    ],
    deepDive: `Always prefer **BF16 over FP16** on modern GPUs (Ampere/Hopper/Ada)—BF16 has 8 exponent bits (same as FP32), eliminating FP16 NaN/overflow headaches!`,
    codeExample: { language: "python", title: "BF16 Mixed Precision Forward Pass", code: `with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
    logits = model(x)
    loss = criterion(logits, y)` },
    tradeoffs: {
      pros: ["2–3× faster training throughput and ~50% activation VRAM reduction."],
      cons: ["Strict bitwise GPU determinism (`use_deterministic_algorithms`) slows kernels by 10–30%."],
      pitfalls: ["Using FP16 without `GradScaler` (NaN loss!), or forgetting to keep master weights/reductions in FP32."]
    },
    interviewQA: [
      { q: "Why is `bfloat16` strongly preferred over `float16` for training Transformers on A100/H100 GPUs?", a: "`bfloat16` has the same 8-bit exponent range as `float32` (preventing overflow/underflow NaNs without needing a `GradScaler`), while halving memory and unlocking Tensor Cores." }
    ]
  },

  // === p7-t4: Fine-tuning and adaptation ===
  "supervised fine-tuning": {
    title: "Supervised Fine-Tuning (SFT)",
    tagline: "Training a pretrained/chat model on curated `(prompt, ideal_response)` pairs to specialize format, domain style, or tool use.",
    diagramType: "default",
    intuition: "Pretraining teaches the model *all of language*; SFT teaches it *how to act like your domain specialist* (e.g., strict medical coding JSON, your company's SQL dialect).",
    howItWorks: [
      "Curate 500–10,000 high-quality `(messages)` examples matching exact prod chat template.",
      "Mask prompt tokens (`-100`) so loss only trains assistant turns.",
      "Train for 1–3 epochs with low LR (e.g., `2e-5` full, `1e-4` LoRA) and evaluate on held-out validation set."
    ],
    deepDive: `**Data quality beats data quantity**: 1,000 clean, diverse, human-verified examples consistently outperform 50,000 noisy scraped examples!`,
    codeExample: { language: "json", title: "SFT Chat Training Example (JSONL)", code: `{"messages": [{"role":"system","content":"..."},{"role":"user","content":"..."},{"role":"assistant","content":"..."}]}` },
    tradeoffs: {
      pros: ["Teaches specialized tone, schema adherence, and domain reasoning; can distill a 70B model into an 8B model."],
      cons: ["Cannot reliably inject large fast-changing factual knowledge (use RAG for facts!)."],
      pitfalls: ["Fine-tuning to fix a retrieval/knowledge problem instead of fixing RAG."]
    },
    interviewQA: [
      { q: "What tasks are best suited for SFT vs RAG?", a: "SFT excels at teaching behavior, style, output structure, domain jargon, and distilling frontier capabilities into a small fast model. RAG excels at injecting dynamic, citeable, access-controlled facts." }
    ]
  },

  "instruction tuning": {
    title: "Instruction Tuning",
    tagline: "Fine-tuning a raw base model (which only completes text) into a helpful assistant that follows multi-turn instructions.",
    diagramType: "default",
    intuition: "A raw base model asked 'What is 2+2?' might continue with 'What is 3+3? What is 4+4?' Instruction tuning teaches it to answer the question and stop at `<EOS>`.",
    howItWorks: [
      "Format diverse tasks (Q&A, summarization, coding, refusal, tool use) into a consistent chat template.",
      "Include negative/refusal examples so the model learns when to say 'I don't know'."
    ],
    deepDive: `In practice, you almost always start fine-tuning from an already \`-Instruct\` model rather than a raw base model unless you're doing heavy continual pretraining.`,
    codeExample: { language: "text", title: "Base vs Instruct Behavior", code: `Base Model     : "Explain RAG" -> "Explain RAG in 2026. Part 2: Explain..."
Instruct Model : "Explain RAG" -> "RAG (Retrieval-Augmented Generation)..." <EOS>` },
    tradeoffs: {
      pros: ["Unlocks zero-shot following of arbitrary user instructions and chat roles."],
      cons: ["Overly narrow instruction tuning can cause catastrophic forgetting of general skills."],
      pitfalls: ["Fine-tuning an `-Instruct` model using a mismatched chat template!"]
    },
    interviewQA: [
      { q: "Why is it critical to use the exact same chat template during SFT as the base `-Instruct` model?", a: "The model's special role tokens (`<|im_start|>`, `<|eot_id|>`) were learned during its original instruction tuning; changing them confuses role boundaries and EOS stopping." }
    ]
  },

  "lora": {
    title: "LoRA (Low-Rank Adaptation)",
    tagline: "Freezing base weights W₀ and training tiny low-rank adapter matrices `A × B` (<1% parameters) that merge cleanly at inference.",
    diagramType: "lora-peft",
    intuition: "Instead of rewriting a 70 GB textbook to teach 1 new chapter, LoRA clips a tiny 50 MB sticky-note adapter onto the attention/MLP layers—and you can even merge it back in for 0ms overhead!",
    howItWorks: [
      "Freeze `W₀ (d×k)`; inject `ΔW = (α/r) · (A × B)` where `A(d×r)` and `B(r×k)` with rank `r ∈ [8, 64]`.",
      "Target all linear layers (`q, k, v, o, gate, up, down`) for best quality (not just `q, v`!).",
      "At serving: merge `W' = W₀ + ΔW` (0ms latency) OR hot-swap multiple tenant LoRAs in vLLM!"
    ],
    deepDive: `LoRA adapters are tiny (10–150 MB), making version control, A/B testing, and multi-tenant specialization super cheap.`,
    codeExample: { language: "python", title: "Configuring LoRA with HuggingFace PEFT", code: `from peft import LoraConfig
cfg = LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", lora_dropout=0.05, task_type="CAUSAL_LM")` },
    tradeoffs: {
      pros: ["99% fewer trainable params, tiny checkpoints, zero inference latency when merged, multi-LoRA serving."],
      cons: ["Slightly lower capacity than full fine-tuning for massive domain-shift continual pretraining."],
      pitfalls: ["Targeting only `q_proj, v_proj` instead of `all-linear`, leaving MLP capacity unadapted."]
    },
    interviewQA: [
      { q: "How does LoRA achieve zero extra inference latency in production?", a: "Because `W' = W₀ + (α/r)(A × B)` is linear, you can pre-compute and merge `A × B` directly into `W₀` once before serving." }
    ]
  },

  "qlora": {
    title: "QLoRA (Quantized LoRA)",
    tagline: "Loading frozen base weights in 4-bit NormalFloat (NF4) while training BF16 LoRA adapters—fitting 70B fine-tuning on 1–2 GPUs.",
    diagramType: "lora-peft",
    intuition: "QLoRA shrinks the frozen base model 4× in VRAM (using 4-bit NF4 + double quantization) while keeping the tiny LoRA adapters in BF16—cutting VRAM from 140 GB down to ~40 GB!",
    howItWorks: [
      "Quantize frozen `W₀` to 4-bit NF4 (information-theoretically optimal for normal-distributed weights).",
      "Dequantize on-the-fly to BF16 during forward/backward matmuls.",
      "Use `paged_adamw_8bit` to avoid optimizer OOM spikes."
    ],
    deepDive: `Note: QLoRA saves massive VRAM during **training**, though dequantizing on-the-fly makes training steps ~20–30% slower than BF16 LoRA. At inference, re-quantize or merge cleanly.`,
    codeExample: { language: "python", title: "4-bit NF4 Config for QLoRA", code: `bnb_cfg = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)` },
    tradeoffs: {
      pros: ["Fine-tunes 32B–70B models on a single 48GB–80GB GPU with near-full-FT quality."],
      cons: ["~20–30% slower training step time due to NF4 dequantization; merging into 4-bit base loses precision unless merged into FP16."],
      pitfalls: ["Merging a QLoRA adapter back into a 4-bit quantized base directly (always merge into the unquantized FP16/BF16 base!)."]
    },
    interviewQA: [
      { q: "What three memory-saving techniques does QLoRA combine?", a: "4-bit NormalFloat (NF4) frozen base weights, Double Quantization (quantizing the quantization constants), and Paged 8-bit AdamW optimizers." }
    ]
  },

  "peft": {
    title: "PEFT (Parameter-Efficient Fine-Tuning)",
    tagline: "Family of adaptation methods (LoRA, QLoRA, DoRA, Prefix Tuning) updating <1% of weights to prevent catastrophic forgetting.",
    diagramType: "lora-peft",
    intuition: "Updating all 8 billion weights to learn one narrow task risks wiping out general reasoning (catastrophic forgetting). PEFT freezes 99% of the brain and tunes only a tiny adapter.",
    howItWorks: [
      "Freeze pretrained backbone; train small adapter parameters.",
      "Preserve general capabilities while adapting style/domain."
    ],
    deepDive: `**DoRA** (Weight-Decomposed Low-Rank Adaptation) splits updates into magnitude + direction, often beating standard LoRA at low ranks.`,
    codeExample: { language: "text", title: "PEFT Ecosystem", code: `LoRA / QLoRA / DoRA -> Industry standards for LLM adaptation` },
    tradeoffs: {
      pros: ["Massive VRAM/storage savings, modular multi-tenant adapters, less forgetting."],
      cons: ["Less effective for teaching a model a completely new language from scratch."],
      pitfalls: ["Over-training PEFT for 10+ epochs on a small dataset and memorizing verbatim."]
    },
    interviewQA: [
      { q: "How does PEFT help mitigate catastrophic forgetting compared to full fine-tuning?", a: "Keeping 99%+ of base weights frozen anchors the model's general capabilities while restricting adaptation to a small low-rank subspace." }
    ]
  },

  "dataset preparation": {
    title: "Fine-Tuning Dataset Preparation",
    tagline: "Cleaning, deduplicating, formatting, and filtering synthetic or production logs into high-signal training data.",
    diagramType: "default",
    intuition: "80% of fine-tuning success happens *before* `trainer.train()`. One corrupted format or leaked refusal ruins the whole checkpoint.",
    howItWorks: [
      "Deduplicate near-identical prompts (prevents memorization).",
      "Filter out low-quality/refusal/truncated responses and scrub PII.",
      "Verify token lengths fit `max_seq_length` without cutting off the assistant's closing JSON/EOS!"
    ],
    deepDive: `Never truncate a training example mid-JSON—drop or chunk examples exceeding \`max_seq_length\` cleanly!`,
    codeExample: { language: "python", title: "Filtering Over-Length Examples Cleanly", code: `valid = [ex for ex in dataset if len(tok.encode(ex)) <= MAX_SEQ_LEN]` },
    tradeoffs: {
      pros: ["Clean data yields better models in fewer epochs and lower GPU cost."],
      cons: ["Takes careful curation and automated quality checks."],
      pitfalls: ["Training on truncated examples without EOS tokens (teaches the model to ramble forever!)."]
    },
    interviewQA: [
      { q: "What happens if your SFT pipeline truncates training examples before the `<EOS>` token?", a: "The model never learns when to stop generating on long outputs and will ramble until `max_tokens`." }
    ]
  },

  "train/validation split": {
    title: "Train / Validation / Test Split",
    tagline: "Strict group-aware splitting so near-duplicates or same-document chunks never leak between training and evaluation.",
    diagramType: "default",
    intuition: "If Chunk 1 of `policy.pdf` is in Train and Chunk 2 (with 15% overlap!) is in Test, your eval score is fake! Split by `doc_id` or `user_id` or time.",
    howItWorks: [
      "Group split by `doc_id` / `conversation_id` / `tenant_id`.",
      "For time-series/logs, use a chronological split (train on Oct, validate on Nov).",
      "Keep a locked Test set touched only at the very end."
    ],
    deepDive: `Data leakage is the #1 silent bug in ML/fine-tuning—always check for exact and near-duplicate overlap between splits.`,
    codeExample: { language: "python", title: "Group-Aware Split by Document ID", code: `from sklearn.model_selection import GroupShuffleSplit
splitter = GroupShuffleSplit(test_size=0.15, n_splits=1, random_state=42)` },
    tradeoffs: {
      pros: ["Honest generalization metrics that hold up in production."],
      cons: ["Requires tracking group IDs during dataset prep."],
      pitfalls: ["Randomly shuffling individual chunks or turns before splitting."]
    },
    interviewQA: [
      { q: "Why is a random row-level train/test split invalid for RAG chunks or multi-turn chats?", a: "Overlapping chunks from the same document or turns from the same session leak into both train and test, inflating eval scores." }
    ]
  },

  "overfitting and evaluation": {
    title: "Overfitting & Fine-Tune Evaluation",
    tagline: "Detecting when a fine-tuned model memorizes training data (`train_loss ↓` while `val_loss ↑`) and testing general regression.",
    diagramType: "default",
    intuition: "Training too long makes the model memorize exact training answers while getting *worse* on new user questions AND forgetting general skills.",
    howItWorks: [
      "Watch `val_loss` every quarter-epoch; stop early when `val_loss` plateaus or rises.",
      "Evaluate BOTH **in-domain task metrics** AND **general capability/safety benchmarks** to catch catastrophic forgetting."
    ],
    deepDive: `For LLM SFT, 1–3 epochs is usually plenty! Note that \`val_loss\` can tick up slightly even while downstream task accuracy still improves—always evaluate task accuracy on checkpoints, not just loss.`,
    codeExample: { language: "text", title: "2-Axis Fine-Tune Eval", code: `1. Target Task Eval (JSON/SQL/Domain F1) -> Must improve!
2. General & Safety Holdout              -> Must NOT regress!` },
    tradeoffs: {
      pros: ["Picks the optimal checkpoint before memorization or forgetting."],
      cons: ["Evaluating every checkpoint adds GPU/judge cost."],
      pitfalls: ["Picking the final epoch blindly without evaluating intermediate checkpoints."]
    },
    interviewQA: [
      { q: "Why should you evaluate a fine-tuned LLM on BOTH your target task and a general/safety holdout set?", a: "To verify the fine-tune actually improved your target task *without* causing catastrophic forgetting of instruction following, tool use, or safety refusals." }
    ]
  },

  // === p7-t5: Model selection and benchmarking ===
  "quality/latency/cost trade-offs": {
    title: "Quality / Latency / Cost Trade-Offs",
    tagline: "Plotting candidate models on the Pareto frontier to pick the cheapest, fastest model that meets your quality bar.",
    diagramType: "default",
    intuition: "Don't default to the biggest, most expensive model for everything. Often a 8B–32B model (or Mini tier) hits 98% of the accuracy at 1/10th the cost and 3× the speed!",
    howItWorks: [
      "Benchmark 3–4 candidate models (Frontier, Mid, Small/Self-Hosted) on your exact golden dataset.",
      "Measure Quality, p95 TTFT/E2E, and $/1k requests.",
      "Pick the Pareto-optimal winner—or route easy vs hard queries!"
    ],
    deepDive: `Distillation workflow: prototype with a frontier model to prove product value, collect verified traces, then fine-tune a small fast model to match it at 10× lower cost.`,
    codeExample: { language: "text", title: "Pareto Comparison Table", code: `Frontier: 94% qual | 1.8s p95 | $12 / 1k req
Mid Tier: 92% qual | 0.6s p95 | $1.5 / 1k req  <-- Best ROI!
Small 8B: 84% qual | 0.3s p95 | $0.3 / 1k req` },
    tradeoffs: {
      pros: ["Maximizes product margins and UX speed."],
      cons: ["Needs periodic re-benchmarking as new model generations drop every few months."],
      pitfalls: ["Choosing models based on public leaderboards (LMSYS/MMLU) instead of your own domain golden set."]
    },
    interviewQA: [
      { q: "Why are public LLM leaderboards insufficient for picking a production model?", a: "Public benchmarks measure generic trivia/math and may suffer contamination; your production workload has unique schemas, latency SLOs, domain jargon, and cost targets." }
    ]
  },

  "benchmark design": {
    title: "Custom Benchmark Design",
    tagline: "Building realistic, contamination-free internal benchmarks mirroring production prompt lengths, tools, and edge cases.",
    diagramType: "default",
    intuition: "If your benchmark only has 2-line questions while prod has 8k-token RAG prompts with 10 tools, your benchmark results won't predict prod.",
    howItWorks: [
      "Sample stratified real/sanitized production inputs matching real token lengths.",
      "Use automated deterministic + calibrated judge metrics.",
      "Test under realistic concurrency when measuring latency."
    ],
    deepDive: `Include **negative/abstention** cases and **long-context** cases in your benchmark so models aren't rewarded for guessing.`,
    codeExample: { language: "text", title: "Benchmark Dimensions", code: `Accuracy + Format Compliance + Abstention + p95 Latency @ Concurrency + Cost` },
    tradeoffs: {
      pros: ["Reliable, apples-to-apples model comparisons."],
      cons: ["Upfront curation investment."],
      pitfalls: ["Benchmarking latency with `max_tokens=10` when prod generates 400 tokens."]
    },
    interviewQA: [
      { q: "What makes an internal AI benchmark realistic for latency and quality?", a: "Matching production prompt token lengths, tool schemas, output lengths, edge/abstention cases, and measuring latency under target concurrency." }
    ]
  },

  "domain fit": {
    title: "Domain Fit",
    tagline: "Evaluating how well a model handles specialized terminology (legal, medical, finance, specific coding languages).",
    diagramType: "default",
    intuition: "A model great at Python might be weak at Rust or COBOL; a general chat model might misinterpret clinical abbreviations.",
    howItWorks: [
      "Test domain-specific jargon, acronyms, and reasoning patterns.",
      "Check tokenizer fertility (tokens per word) on your domain text/language."
    ],
    deepDive: `High tokenizer fertility (e.g., 3 tokens/word in agglutinative languages or domain XML) inflates both cost and latency—check tokenization efficiency across candidate models!`,
    codeExample: { language: "python", title: "Checking Tokenizer Fertility", code: `tokens_per_word = len(tok.encode(domain_sample)) / len(domain_sample.split())` },
    tradeoffs: {
      pros: ["Prevents picking a model with hidden domain blind spots or poor tokenization."],
      cons: ["Requires domain-expert-labeled eval examples."],
      pitfalls: ["Assuming general English fluency implies accuracy on specialized legal/medical/code tasks."]
    },
    interviewQA: [
      { q: "How does tokenizer efficiency affect model selection for non-English or code-heavy domains?", a: "Models with vocabularies tuned for your language/code pack text into 30–50% fewer tokens, directly cutting TTFT, decode time, and API cost." }
    ]
  },

  "context limits": {
    title: "Effective Context Limits",
    tagline: "Testing where a model's *effective* reasoning accuracy drops—which is often much smaller than its advertised max window.",
    diagramType: "context-window",
    intuition: "A model advertised as '128k context' might score 95% at 16k tokens and drop to 65% on multi-hop reasoning at 100k tokens!",
    howItWorks: [
      "Run multi-needle / long-context reasoning benchmarks across 8k, 32k, 64k, 128k.",
      "Verify KV-cache VRAM and TTFT at target lengths."
    ],
    deepDive: `Always distinguish **Advertised Context Window** (max positional limit) from **Effective Context Length** (where reasoning & recall stay high).`,
    codeExample: { language: "text", title: "Context Degradation Curve", code: `8k: 95% acc (0.4s TTFT) -> 32k: 90% acc (1.2s) -> 128k: 72% acc (5.5s)` },
    tradeoffs: {
      pros: ["Sets realistic RAG chunking and history budgets."],
      cons: ["Long-context evals are slower/costlier to run."],
      pitfalls: ["Assuming 100% reasoning accuracy at the edge of a 128k–1M window."]
    },
    interviewQA: [
      { q: "What is the difference between a model's advertised context window and its effective context length?", a: "Advertised is the hard token limit before crashing; effective is the length up to which retrieval/multi-hop reasoning accuracy actually holds without 'lost in the middle' degradation." }
    ]
  },

  "multilingual quality": {
    title: "Multilingual Quality",
    tagline: "Evaluating accuracy, safety, and token efficiency across non-English languages and code-switching.",
    diagramType: "default",
    intuition: "Many models are 95% accurate in English and drop to 70% in Hindi, Japanese, or Arabic—and safety guardrails often degrade in low-resource languages too!",
    howItWorks: [
      "Evaluate native speakers' real queries per target language (not machine-translated English!).",
      "Check both task quality AND safety/injection resistance in non-English languages."
    ],
    deepDive: `Cross-lingual RAG tip: multilingual embeddings (e.g., BGE-M3, Cohere Embed v3) allow querying in Spanish and retrieving English company docs cleanly!`,
    codeExample: { language: "text", title: "Multilingual Eval Checklist", code: `[ ] Native-speaker test set   [ ] Tokenizer fertility check
[ ] Non-English safety/injection check   [ ] Cross-lingual RAG recall` },
    tradeoffs: {
      pros: ["Consistent global UX and safety."],
      cons: ["Requires native-language evaluation sets."],
      pitfalls: ["Testing safety guardrails only in English (attackers bypass them in low-resource languages!)."]
    },
    interviewQA: [
      { q: "Why do LLM safety guardrails often fail on non-English prompts?", a: "Safety alignment and guardrail classifiers are heavily English-centric, leaving low-resource languages under-aligned against jailbreaks." }
    ]
  },

  "safety behavior and model regression": {
    title: "Safety Behavior & Model Regression",
    tagline: "Testing refusal calibration (blocking harm without over-refusing benign requests) and catching behavioral shifts on upgrades.",
    diagramType: "security-guardrails",
    intuition: "A model upgrade can fix coding bugs while suddenly becoming overly preachy ('As an AI, I cannot kill a Linux process!') or weaker against prompt injections. Test both!",
    howItWorks: [
      "Track **Attack Success Rate (ASR)** on red-team prompts.",
      "Track **False Refusal Rate (FRR)** on benign edge cases ('how to kill a zombie process').",
      "Run full behavioral diff before any model version bump."
    ],
    deepDive: `Balancing ASR (security) vs FRR (usability) is key to avoiding frustrating false refusals.`,
    codeExample: { language: "text", title: "Safety Balance Metrics", code: `ASR (Attack Success Rate)   -> Minimize (e.g. < 1%)
FRR (False Refusal Rate)    -> Minimize (e.g. < 2% on benign edge cases)` },
    tradeoffs: {
      pros: ["Catches both security regressions and annoying over-refusals."],
      cons: ["Requires maintaining both adversarial and benign-edge-case suites."],
      pitfalls: ["Upgrading model snapshots without checking False Refusal Rate."]
    },
    interviewQA: [
      { q: "What is False Refusal Rate (over-refusal) and why track it alongside Attack Success Rate?", a: "FRR measures how often a model wrongly refuses harmless requests (e.g., containing words like 'kill' or 'attack' in tech contexts); tracking both ensures security improvements don't ruin usability." }
    ]
  },

  // === p7-t6: Compression and optimization ===
  "quantization formats": {
    title: "Quantization Formats (FP8, AWQ, GPTQ, GGUF)",
    tagline: "Comparing server GPU formats (FP8, AWQ, GPTQ) vs CPU/edge formats (GGUF) and calibration needs.",
    diagramType: "default",
    intuition: "Not all 4-bit formats are equal: FP8 shines on H100/Ada GPUs; AWQ/GPTQ shine on A10G/A100 GPUs via vLLM; GGUF shines on Apple Silicon/CPU laptops.",
    howItWorks: [
      "FP8: 8-bit floating point; native H100/L40S Tensor Cores, minimal calibration, near-lossless.",
      "AWQ (Activation-Aware Weight Quantization): Protects the ~1% salient weight channels based on activation magnitudes; fast INT4 kernels in vLLM.",
      "GPTQ: Layer-wise Hessian-based INT4 quantization.",
      "GGUF: llama.cpp format for CPU / Apple Metal / hybrid offloading."
    ],
    deepDive: `Always calibrate AWQ/GPTQ using a small sample of **your domain data** (not just generic WikiText) so salient domain weights are protected!`,
    codeExample: { language: "text", title: "Quantization Format Cheat Sheet", code: `H100 / L40S Server -> FP8 (fast + near-lossless)
A10G / A100 Server -> AWQ / GPTQ (4-bit VRAM fit)
Mac / CPU / Edge   -> GGUF (Q4_K_M / Q8_0)` },
    tradeoffs: {
      pros: ["2–4× VRAM savings and faster memory-bound decoding."],
      cons: ["Different hardware architectures accelerate different formats."],
      pitfalls: ["Deploying GGUF on a datacenter H100 cluster instead of FP8/AWQ in vLLM."]
    },
    interviewQA: [
      { q: "How does AWQ preserve accuracy better than naive round-to-nearest INT4 quantization?", a: "AWQ observes that ~1% of weight channels carry disproportionately large activations and scales those salient channels before quantization to protect them." }
    ]
  },

  "pruning concepts": {
    title: "Model Pruning Concepts",
    tagline: "Removing redundant weights, attention heads, or entire layers (2:4 structured sparsity, depth pruning) to shrink models.",
    diagramType: "default",
    intuition: "Large neural networks are over-parameterized. Pruning trims away dead-weight connections or redundant layers—and **structured** pruning actually speeds up GPUs.",
    howItWorks: [
      "Unstructured pruning: Zeros out individual weights (saves size only with sparse kernels, rarely faster on GPUs).",
      "Structured 2:4 Sparsity: Exactly 2 of every 4 weights are zero—hardware-accelerated 2× on NVIDIA Ampere/Hopper Tensor Cores!",
      "Depth/Width Pruning (e.g., Minitron): Drops entire layers/heads, followed by short distillation recovery."
    ],
    deepDive: `In practice, **Quantization + Distillation** are far more widely used in production LLMOps than unstructured pruning.`,
    codeExample: { language: "text", title: "Unstructured vs Structured Pruning", code: `Unstructured (random zeros) -> Hard for GPU Tensor Cores to speed up
Structured (2:4 / drop layers) -> Real wall-clock speedup + VRAM savings` },
    tradeoffs: {
      pros: ["Structured pruning + distillation yields genuinely smaller, faster models."],
      cons: ["Requires recovery fine-tuning/distillation after pruning to restore accuracy."],
      pitfalls: ["Expecting unstructured 50% zeroing to run 2× faster on standard dense CUDA kernels."]
    },
    interviewQA: [
      { q: "Why doesn't unstructured 50% weight pruning automatically make a model 2× faster on GPUs?", a: "GPUs execute dense matrix blocks; irregular zero patterns still require dense fetches unless using hardware-supported structured sparsity (like NVIDIA 2:4) or dropping whole heads/layers." }
    ]
  },

  "distillation": {
    title: "Knowledge Distillation",
    tagline: "Training a small, fast Student model (e.g., 8B) to mimic a large Teacher model (70B/frontier) on your specific task.",
    diagramType: "default",
    intuition: "Instead of paying frontier-model prices forever, use the frontier Teacher to label 10,000 examples (with reasoning traces!), then fine-tune a tiny 8B Student to reproduce it 10× cheaper and faster.",
    howItWorks: [
      "Logit Distillation (white-box): Student minimizes KL divergence against Teacher's full next-token probability distribution (richer 'dark knowledge' than hard labels).",
      "Data/Trajectory Distillation (black-box): Generate verified `(input, reasoning, output)` pairs from a frontier API and SFT a small open model."
    ],
    deepDive: `Check vendor Terms of Service before distilling proprietary API outputs into competing commercial models!`,
    codeExample: { language: "text", title: "Black-Box Task Distillation Pipeline", code: `10k Prod Inputs -> Teacher (Frontier) + Verifier -> Clean Dataset -> SFT Student (8B)` },
    tradeoffs: {
      pros: ["Matches frontier accuracy on narrow tasks at 5–20× lower latency and cost."],
      cons: ["Student is specialized—won't match Teacher on out-of-domain general tasks."],
      pitfalls: ["Distilling unverified Teacher outputs (garbage/hallucinations get baked into the Student!)."]
    },
    interviewQA: [
      { q: "Why does logit distillation teach a Student model better than training on hard 1-hot labels alone?", a: "Teacher logits reveal relative similarity between plausible alternatives ('dark knowledge'—e.g., 'Lyon' is closer to 'Paris' than 'Banana'), giving richer gradient signal." }
    ]
  },

  "kv-cache efficiency": {
    title: "KV-Cache Efficiency",
    tagline: "Reducing KV-cache VRAM via GQA/MQA, FP8 KV quantization, prefix sharing, and sliding-window attention.",
    diagramType: "kv-cache",
    intuition: "At high concurrency or 64k context, KV cache—not model weights—is what fills your GPU VRAM. Shrinking KV cache directly multiplies how many users 1 GPU can serve!",
    howItWorks: [
      "Architecture: GQA (Grouped-Query Attention) / MLA (Multi-Head Latent Attention in DeepSeek) shrinks KV size 4–16×.",
      "Runtime: FP8 KV-cache quantization (`--kv-cache-dtype fp8`) halves VRAM.",
      "Prefix Caching: Shares common system/doc KV blocks across requests."
    ],
    deepDive: `Doubling KV-cache efficiency lets you double batch size on the exact same GPU hardware—cutting serving cost nearly in half!`,
    codeExample: { language: "bash", title: "Enabling FP8 KV Cache in vLLM", code: `vllm serve model --kv-cache-dtype fp8 --enable-prefix-caching` },
    tradeoffs: {
      pros: ["Directly increases max concurrent sequences and long-context capacity per GPU."],
      cons: ["FP8 KV-cache can cause tiny quality dips on extreme needle-in-haystack tasks—eval first."],
      pitfalls: ["Ignoring KV-cache footprint when selecting a model architecture for long-context RAG."]
    },
    interviewQA: [
      { q: "Name three ways to reduce KV-cache memory consumption during LLM inference.", a: "1) Model architectures with GQA or MLA, 2) FP8/INT8 KV-cache quantization, and 3) PagedAttention + Automatic Prefix Caching." }
    ]
  },

  "memory bandwidth": {
    title: "GPU Memory Bandwidth",
    tagline: "The GB/s speed limit of moving weights/KV-cache from GPU HBM into Tensor Cores—the true bottleneck of LLM decoding.",
    diagramType: "kv-cache",
    intuition: "Imagine a chef (Tensor Cores) who can chop 1,000 carrots/sec, but the delivery truck (Memory Bandwidth) only brings 10 carrots/sec. During single-user decode, the GPU compute sits mostly idle waiting on HBM bandwidth!",
    howItWorks: [
      "Decode time/token ≈ `(Weight_Bytes + KV_Bytes) / Effective_HBM_Bandwidth`.",
      "Speed up decode by: smaller weights (quantization), higher-bandwidth GPUs (H100/H200/B200), or larger batches (amortizing weight reads!)."
    ],
    deepDive: `That single formula—\`Weight_Bytes / HBM_Bandwidth\`—lets you estimate maximum theoretical single-stream tokens/sec for *any* GPU + model in 5 seconds!`,
    codeExample: { language: "text", title: "Theoretical Decode Speed Ceiling", code: `70B FP16 (140 GB) on H100 (3,350 GB/s):
Min time/token ≈ 140 / 3350 ≈ 42 ms -> ~24 tok/s ceiling (batch=1)` },
    tradeoffs: {
      pros: ["Explains hardware performance accurately without guessing."],
      cons: ["Cannot be fixed by faster clock speeds alone—requires quantization, batching, or HBM3e."],
      pitfalls: ["Picking GPUs by TFLOPS alone while ignoring HBM GB/s for decode-heavy chatbots."]
    },
    interviewQA: [
      { q: "Estimate the theoretical single-stream tokens/sec ceiling for an 8B FP16 model (16 GB) on an A100 (2,000 GB/s).", a: "At minimum `16 GB / 2,000 GB/s = 8 ms/token`, giving a theoretical ceiling of ~125 tok/s (in practice ~80–100 tok/s after kernel/KV overhead)." }
    ]
  },

  "batch sizing and inference profiling": {
    title: "Batch Sizing & Inference Profiling",
    tagline: "Sweeping concurrency and prompt/output lengths with `nsys`/vLLM benchmarks to find optimal batch/latency operating points.",
    diagramType: "default",
    intuition: "Don't guess `--max-num-seqs`! Profile your exact prompt/output distribution across concurrency 1, 8, 32, 64, 128 to see where TPOT crosses your SLO.",
    howItWorks: [
      "Use `vllm bench serve` (or GenAI-Perf) with realistic input/output token distributions.",
      "Plot TTFT p95, TPOT p95, and Total tok/s vs Request Rate (QPS).",
      "Inspect NVIDIA Nsight Systems (`nsys`) traces for Python/CPU overhead or CUDA sync stalls."
    ],
    deepDive: `Look for the 'knee of the curve' where throughput stops climbing and TTFT/TPOT shoots up—that's your per-replica concurrency ceiling for autoscaling!`,
    codeExample: { language: "bash", title: "Benchmarking vLLM Throughput & Latency", code: `vllm bench serve --model Qwen/Qwen2.5-7B-Instruct --num-prompts 500 --request-rate 15` },
    tradeoffs: {
      pros: ["Data-backed autoscaling thresholds and accurate GPU cost forecasting."],
      cons: ["Synthetic uniform prompts don't match skewed prod lengths (use real length histograms)."],
      pitfalls: ["Setting autoscaling targets above the latency knee, causing p99 timeouts during spikes."]
    },
    interviewQA: [
      { q: "What is the 'knee of the curve' in an inference latency-vs-throughput benchmark?", a: "The concurrency/QPS point where GPU compute/KV-cache saturates—beyond this point, throughput plateaus while queueing delay causes TTFT and TPOT to spike sharply." }
    ]
  },

  // === p7-t7: Multimodal systems ===
  "image inputs": {
    title: "Multimodal Image Inputs (VLMs)",
    tagline: "Feeding images/PDF pages into Vision-Language Models via patch encoders (ViT) mapped into LLM token space.",
    diagramType: "default",
    intuition: "A Vision-Language Model chops an image into 14×14 pixel patches, turns each patch into an embedding vector via a Vision Transformer (ViT), and feeds them into the LLM right alongside text tokens.",
    howItWorks: [
      "Resize/tile image to supported resolution (high-res tiles = more visual tokens!).",
      "Pass through ViT + projection adapter into LLM embedding space.",
      "Send as base64 data URI or pre-signed URL in `image_url` content block."
    ],
    deepDive: `Cost/Latency tip: A high-res 4K image can consume **1,500–3,000+ input tokens**! Downscale screenshots/photos to the minimum resolution needed (e.g., 1024px) unless reading tiny dense PDF text.`,
    codeExample: { language: "json", title: "OpenAI-Compatible Multimodal Message", code: `{"role":"user","content":[{"type":"text","text":"Extract total:"},{"type":"image_url","image_url":{"url":"https://.../receipt.jpg","detail":"high"}}]}` },
    tradeoffs: {
      pros: ["Reads charts, diagrams, screenshots, and scanned forms without brittle OCR heuristics."],
      cons: ["High token cost per image and larger Prefill TTFT."],
      pitfalls: ["Sending raw 12MB 4000×3000 images when 1024px `detail: low` works 5× faster and cheaper."]
    },
    interviewQA: [
      { q: "How do Vision-Language Models represent images inside an LLM's context window?", a: "A Vision Transformer (ViT) encodes image patches into visual embeddings projected into the LLM's token-embedding dimension, consuming hundreds to thousands of context tokens per image." }
    ]
  },

  "audio transcription/speech": {
    title: "Audio Transcription & Speech Agents",
    tagline: "Building low-latency voice pipelines (`STT -> LLM -> TTS` or native Speech-to-Speech) with VAD and barge-in handling.",
    diagramType: "streaming",
    intuition: "Voice feels broken if there's a 3-second pause after you stop speaking. Streaming Audio → Whisper/Deepgram STT → Streaming LLM → Streaming TTS keeps turn latency under ~500–800ms!",
    howItWorks: [
      "Voice Activity Detection (VAD, e.g., Silero) detects when the user stops speaking.",
      "Cascaded: Streaming STT → Streaming LLM (sentence-chunked) → Streaming TTS over WebSockets/WebRTC.",
      "Native Speech-to-Speech (Realtime API): Single multimodal model processes & outputs audio directly (preserves tone/emotion, lowest latency)."
    ],
    deepDive: `Always support **Barge-In** (interruption): if VAD detects the user speaking while the AI is talking, immediately cancel TTS audio playback and LLM generation!`,
    codeExample: { language: "text", title: "Low-Latency Voice Pipeline", code: `Mic (WebRTC) -> VAD -> Streaming STT -> Streaming LLM -> Streaming TTS -> Speaker` },
    tradeoffs: {
      pros: ["Natural real-time voice UX; cascaded pipelines allow custom RAG/tools easily."],
      cons: ["Cascaded STT→LLM→TTS compounds latency; native audio models cost more and need careful tool-calling."],
      pitfalls: ["Waiting for the entire LLM response to finish before starting Text-to-Speech (adds 3+ seconds of awkward silence!)."]
    },
    interviewQA: [
      { q: "How do you achieve sub-second turn latency in a cascaded Voice AI agent?", a: "Use streaming VAD for fast endpointing, streaming STT, streaming LLM piped sentence-by-sentence into streaming TTS over WebRTC/WebSockets, and immediate cancellation on user barge-in." }
    ]
  },

  "video frame processing": {
    title: "Video Frame Processing",
    tagline: "Sampling keyframes, scene-change frames, and audio transcripts cleanly without blowing token/VRAM budgets.",
    diagramType: "default",
    intuition: "A 10-minute 30fps video has 18,000 frames—sending all 18,000 frames would cost a fortune! Smart pipelines sample 1 fps or scene-change keyframes + Whisper audio transcript.",
    howItWorks: [
      "Extract audio track → transcribe with timestamps.",
      "Sample frames at fixed FPS (e.g., 0.5–1 fps) or PySceneDetect keyframe changes.",
      "Index `(timestamp, frame_caption/embedding, transcript_chunk)` for video RAG."
    ],
    deepDive: `Deduplicating near-identical consecutive frames (via perceptual hash or SSIM) cuts frame token costs by 5–10× on slide decks and surveillance/demo videos.`,
    codeExample: { language: "bash", title: "Extracting 1 FPS Keyframes with ffmpeg", code: `ffmpeg -i input.mp4 -vf fps=1,scale=720:-1 frames/frame_%04d.jpg` },
    tradeoffs: {
      pros: ["Handles long videos within normal token and latency budgets."],
      cons: ["Low FPS sampling can miss fast 0.2s visual events (use motion/scene triggers when needed)."],
      pitfalls: ["Feeding 30fps video frames directly to a VLM."]
    },
    interviewQA: [
      { q: "How do you make Video RAG cost-effective for 1-hour videos?", a: "Combine timestamped audio transcription with scene-change/deduplicated keyframe sampling (downscaled resolution) and store aligned multimodal chunks." }
    ]
  },

  "multimodal embeddings and modality-specific evaluation": {
    title: "Multimodal Embeddings & Modality-Specific Evaluation",
    tagline: "Shared text-image vector spaces (CLIP/SigLIP/ColPali) and tailored evals for OCR, spatial accuracy, and audio WER.",
    diagramType: "rag-pipeline",
    intuition: "ColPali/CLIP embeds an entire PDF page *as an image* directly—preserving charts, diagrams, and complex tables without brittle PDF-to-text parsing!",
    howItWorks: [
      "Embeddings: CLIP/SigLIP (single vector) or ColPali (multi-vector late interaction per page patch) maps text queries straight to matching page images.",
      "Evals: Measure WER (Word Error Rate) for STT, visual grounding/IoU for images, and end-to-end factual accuracy across modalities."
    ],
    deepDive: `ColPali + VLM generation is transforming complex visual-PDF RAG (engineering blueprints, financial charts) by bypassing fragile OCR altogether.`,
    codeExample: { language: "text", title: "Visual PDF RAG (ColPali Pattern)", code: `PDF Page -> Image -> Vision Embedding Index -> Query retrieves Page Image -> VLM answers` },
    tradeoffs: {
      pros: ["Zero OCR/table-parsing loss on visually rich documents; unified cross-modal search."],
      cons: ["Multi-vector ColPali indexes use more storage; VLM generation costs more per page than text."],
      pitfalls: ["Evaluating multimodal RAG only on text-only queries and missing chart/table reading failures."]
    },
    interviewQA: [
      { q: "How does ColPali-style visual retrieval solve complex PDF table and chart RAG?", a: "Instead of extracting text/OCR, it embeds rendered PDF page images directly using a Vision-Language encoder and passes the top retrieved page images straight to a VLM to answer." }
    ]
  }
};
