import React from 'react';

/**
 * Renders a crisp, dark-theme-native SVG diagram tailored to the sub-concept.
 * Falls back to a structured conceptual flow diagram when no specialized diagram is specified.
 */
export default function ConceptDiagram({ diagramType, title, steps = [] }) {
  const renderSpecialized = () => {
    switch (diagramType) {
      case 'tokenization':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowCyan" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            {/* Raw Text */}
            <rect x="16" y="45" width="150" height="80" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="91" y="72" fill="#94a3b8" fontSize="11" textAnchor="middle" fontWeight="600">1. RAW TEXT</text>
            <text x="91" y="98" fill="#f1f5f9" fontSize="13" textAnchor="middle" fontFamily="monospace">"unbelievable!"</text>

            <line x1="166" y1="85" x2="208" y2="85" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowCyan)" />

            {/* Subword Tokens */}
            <rect x="214" y="30" width="215" height="110" rx="10" fill="#0f172a" stroke="#a855f7" strokeWidth="1.5" />
            <text x="321" y="54" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="600">2. BPE SUBWORD TOKENS</text>
            <rect x="228" y="68" width="40" height="28" rx="6" fill="rgba(34,211,238,0.16)" stroke="#22d3ee" />
            <text x="248" y="86" fill="#67e8f9" fontSize="12" textAnchor="middle" fontFamily="monospace">un</text>
            <rect x="274" y="68" width="66" height="28" rx="6" fill="rgba(168,85,247,0.18)" stroke="#a855f7" />
            <text x="307" y="86" fill="#e9d5ff" fontSize="12" textAnchor="middle" fontFamily="monospace">believ</text>
            <rect x="346" y="68" width="44" height="28" rx="6" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="368" y="86" fill="#6ee7b7" fontSize="12" textAnchor="middle" fontFamily="monospace">able</text>
            <rect x="396" y="68" width="22" height="28" rx="6" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" />
            <text x="407" y="86" fill="#fde047" fontSize="12" textAnchor="middle" fontFamily="monospace">!</text>
            <text x="321" y="122" fill="#94a3b8" fontSize="10" textAnchor="middle">Common roots stay intact; rare words split</text>

            <line x1="429" y1="85" x2="471" y2="85" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowCyan)" />

            {/* Token IDs & Vectors */}
            <rect x="477" y="30" width="266" height="110" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="1.5" />
            <text x="610" y="54" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="600">3. TOKEN IDs → EMBEDDINGS</text>
            <text x="610" y="84" fill="#f1f5f9" fontSize="13" textAnchor="middle" fontFamily="monospace">[ 359, 28419, 481, 0 ]</text>
            <text x="610" y="108" fill="#94a3b8" fontSize="10.5" textAnchor="middle">Looked up in Vocab Matrix (e.g. 100k × d_model)</text>
            <text x="610" y="124" fill="#67e8f9" fontSize="10.5" textAnchor="middle">→ 4 × [0.12, -0.44, ..., 0.89] vectors</text>

            <text x="380" y="185" fill="#94a3b8" fontSize="11.5" textAnchor="middle">
              Rule of thumb: 1 token ≈ 4 chars or ~0.75 English words. Non-English &amp; whitespace can use 2–4× more tokens.
            </text>
          </svg>
        );

      case 'context-window':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <text x="380" y="26" fill="#67e8f9" fontSize="12" textAnchor="middle" fontWeight="700">
              CONTEXT WINDOW = TOTAL TOKEN BUDGET (INPUT + OUTPUT)
            </text>
            {/* Outer Window */}
            <rect x="24" y="44" width="712" height="76" rx="10" fill="#0b1122" stroke="#38bdf8" strokeWidth="2" />
            {/* Segments */}
            <rect x="32" y="52" width="110" height="60" rx="6" fill="rgba(168,85,247,0.22)" stroke="#a855f7" />
            <text x="87" y="79" fill="#e9d5ff" fontSize="11" textAnchor="middle" fontWeight="700">System</text>
            <text x="87" y="96" fill="#cbd5e1" fontSize="10" textAnchor="middle">Rules &amp; Tools</text>

            <rect x="148" y="52" width="170" height="60" rx="6" fill="rgba(59,130,246,0.22)" stroke="#3b82f6" />
            <text x="233" y="79" fill="#93c5fd" fontSize="11" textAnchor="middle" fontWeight="700">Retrieved Docs (RAG)</text>
            <text x="233" y="96" fill="#cbd5e1" fontSize="10" textAnchor="middle">Grounded Context</text>

            <rect x="324" y="52" width="150" height="60" rx="6" fill="rgba(34,211,238,0.18)" stroke="#22d3ee" />
            <text x="399" y="79" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">Chat History</text>
            <text x="399" y="96" fill="#cbd5e1" fontSize="10" textAnchor="middle">User + Assistant Turns</text>

            <rect x="480" y="52" width="90" height="60" rx="6" fill="rgba(245,158,11,0.2)" stroke="#f59e0b" />
            <text x="525" y="79" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">Query</text>
            <text x="525" y="96" fill="#cbd5e1" fontSize="10" textAnchor="middle">Latest Turn</text>

            <rect x="576" y="52" width="150" height="60" rx="6" fill="rgba(16,185,129,0.2)" stroke="#10b981" strokeDasharray="4 3" />
            <text x="651" y="79" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">Generated Output</text>
            <text x="651" y="96" fill="#cbd5e1" fontSize="10" textAnchor="middle">max_tokens reserved</text>

            {/* Attention / Lost in the Middle */}
            <rect x="24" y="140" width="712" height="58" rx="8" fill="rgba(244,63,94,0.08)" stroke="rgba(244,63,94,0.35)" />
            <text x="380" y="163" fill="#fda4af" fontSize="11.5" textAnchor="middle" fontWeight="700">
              KV Cache Memory grows linearly with sequence length; Attention cost grows O(N²)
            </text>
            <text x="380" y="183" fill="#cbd5e1" fontSize="11" textAnchor="middle">
              "Lost in the Middle": Models recall start &amp; end of long contexts better than buried middle tokens.
            </text>
          </svg>
        );

      case 'sampling-logits':
        return (
          <svg viewBox="0 0 760 240" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowS" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            {/* Logits */}
            <rect x="16" y="34" width="160" height="145" rx="10" fill="#0f172a" stroke="#6366f1" strokeWidth="1.5" />
            <text x="96" y="56" fill="#a5b4fc" fontSize="11" textAnchor="middle" fontWeight="700">1. RAW LOGITS (z)</text>
            <text x="32" y="84" fill="#f1f5f9" fontSize="12" fontFamily="monospace">"Paris":   6.2</text>
            <text x="32" y="108" fill="#cbd5e1" fontSize="12" fontFamily="monospace">"Lyon":    3.1</text>
            <text x="32" y="132" fill="#cbd5e1" fontSize="12" fontFamily="monospace">"London":  1.4</text>
            <text x="32" y="156" fill="#64748b" fontSize="12" fontFamily="monospace">"Banana": -4.0</text>

            <line x1="176" y1="106" x2="214" y2="106" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowS)" />

            {/* Softmax / Temperature */}
            <rect x="220" y="34" width="175" height="145" rx="10" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.5" />
            <text x="307" y="56" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">2. SOFTMAX(z / T)</text>
            <text x="307" y="82" fill="#cbd5e1" fontSize="11" textAnchor="middle">T → 0: Greedy / Sharp</text>
            <text x="307" y="102" fill="#6ee7b7" fontSize="11" textAnchor="middle">T = 0.2: Focused</text>
            <text x="307" y="122" fill="#fde047" fontSize="11" textAnchor="middle">T = 1.0: Creative</text>
            <text x="307" y="142" fill="#fda4af" fontSize="11" textAnchor="middle">T &gt; 1.5: Chaotic</text>
            <text x="307" y="164" fill="#94a3b8" fontSize="10" textAnchor="middle">Converts logits → probs</text>

            <line x1="395" y1="106" x2="433" y2="106" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowS)" />

            {/* Top-p Nucleus */}
            <rect x="439" y="34" width="175" height="145" rx="10" fill="#0f172a" stroke="#a855f7" strokeWidth="1.5" />
            <text x="526" y="56" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">3. TOP-P NUCLEUS</text>
            <rect x="455" y="72" width="120" height="16" rx="4" fill="#10b981" />
            <text x="460" y="84" fill="#042f2e" fontSize="10" fontWeight="700">Paris 88%</text>
            <rect x="455" y="96" width="38" height="16" rx="4" fill="#22d3ee" />
            <text x="498" y="108" fill="#cbd5e1" fontSize="10">Lyon 9% (Σ=97%)</text>
            <line x1="450" y1="120" x2="600" y2="120" stroke="#f43f5e" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="526" y="135" fill="#fda4af" fontSize="10" textAnchor="middle">Cutoff if top_p = 0.95</text>
            <text x="526" y="156" fill="#64748b" fontSize="10" textAnchor="middle">London 2.9%, Banana 0%</text>

            <line x1="614" y1="106" x2="646" y2="106" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowS)" />

            {/* Sampled Token */}
            <rect x="652" y="66" width="92" height="80" rx="10" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="1.5" />
            <text x="698" y="92" fill="#6ee7b7" fontSize="10.5" textAnchor="middle" fontWeight="700">4. SAMPLED</text>
            <text x="698" y="118" fill="#ffffff" fontSize="14" textAnchor="middle" fontFamily="monospace">"Paris"</text>

            <text x="380" y="212" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Next-token prediction repeats this loop autoregressively, appending each chosen token back into the input.
            </text>
          </svg>
        );

      case 'tool-calling':
        return (
          <svg viewBox="0 0 760 230" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowT" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            <rect x="16" y="55" width="135" height="90" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="83" y="84" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">USER + SYSTEM</text>
            <text x="83" y="106" fill="#f1f5f9" fontSize="10.5" textAnchor="middle">"Weather in Tokyo?"</text>
            <text x="83" y="124" fill="#94a3b8" fontSize="10" textAnchor="middle">+ Tool JSON Schema</text>

            <line x1="151" y1="100" x2="191" y2="100" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowT)" />

            <rect x="197" y="45" width="155" height="110" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="274" y="70" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">LLM (STEP 1)</text>
            <text x="274" y="92" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">Emits tool_call:</text>
            <text x="274" y="112" fill="#fde047" fontSize="10" textAnchor="middle" fontFamily="monospace">get_weather(</text>
            <text x="274" y="127" fill="#fde047" fontSize="10" textAnchor="middle" fontFamily="monospace">city="Tokyo")</text>

            <line x1="352" y1="100" x2="392" y2="100" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowT)" />

            <rect x="398" y="45" width="160" height="110" rx="10" fill="#0f172a" stroke="#f59e0b" />
            <text x="478" y="70" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">YOUR APP RUNTIME</text>
            <text x="478" y="92" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">1. Validate args</text>
            <text x="478" y="110" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">2. Execute API/DB</text>
            <text x="478" y="128" fill="#6ee7b7" fontSize="10" textAnchor="middle" fontFamily="monospace">role:"tool" → 22°C</text>

            <line x1="558" y1="100" x2="598" y2="100" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowT)" />

            <rect x="604" y="55" width="140" height="90" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="674" y="84" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">LLM (STEP 2)</text>
            <text x="674" y="106" fill="#ffffff" fontSize="10.5" textAnchor="middle">"It is currently 22°C</text>
            <text x="674" y="122" fill="#ffffff" fontSize="10.5" textAnchor="middle">and clear in Tokyo."</text>

            <text x="380" y="198" fill="#94a3b8" fontSize="11" textAnchor="middle">
              The LLM NEVER executes tools directly — it emits structured JSON; your backend runs it and returns a Tool Message.
            </text>
          </svg>
        );

      case 'structured-outputs':
        return (
          <svg viewBox="0 0 760 210" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowSO" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#10b981" />
              </marker>
            </defs>
            <rect x="20" y="38" width="190" height="112" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="115" y="62" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">1. JSON SCHEMA</text>
            <text x="115" y="84" fill="#cbd5e1" fontSize="10.5" textAnchor="middle" fontFamily="monospace">{`{ name: string,`}</text>
            <text x="115" y="102" fill="#cbd5e1" fontSize="10.5" textAnchor="middle" fontFamily="monospace">{`  score: number }`}</text>
            <text x="115" y="128" fill="#94a3b8" fontSize="10" textAnchor="middle">Compiled to Finite State Machine</text>

            <line x1="210" y1="94" x2="255" y2="94" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowSO)" />

            <rect x="261" y="38" width="230" height="112" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="376" y="62" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">2. CONSTRAINED DECODING</text>
            <text x="376" y="86" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">At each token step, invalid</text>
            <text x="376" y="104" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">tokens get logit = -∞ (masked)</text>
            <text x="376" y="128" fill="#6ee7b7" fontSize="10" textAnchor="middle">Only schema-valid tokens survive</text>

            <line x1="491" y1="94" x2="536" y2="94" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowSO)" />

            <rect x="542" y="38" width="198" height="112" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="641" y="62" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">3. GUARANTEED JSON</text>
            <text x="641" y="88" fill="#ffffff" fontSize="11" textAnchor="middle" fontFamily="monospace">{`{"name": "Ada",`}</text>
            <text x="641" y="106" fill="#ffffff" fontSize="11" textAnchor="middle" fontFamily="monospace">{` "score": 98}`}</text>
            <text x="641" y="130" fill="#6ee7b7" fontSize="10" textAnchor="middle">Zero markdown fences / parse errors</text>

            <text x="380" y="185" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Guarantees syntactic validity (100% parseable), though semantic accuracy still depends on model reasoning.
            </text>
          </svg>
        );

      case 'streaming':
        return (
          <svg viewBox="0 0 760 210" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            {/* Non-streaming */}
            <text x="30" y="42" fill="#fda4af" fontSize="11.5" fontWeight="700">Blocking HTTP (No Streaming)</text>
            <rect x="30" y="54" width="520" height="32" rx="6" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" />
            <text x="290" y="74" fill="#fda4af" fontSize="11" textAnchor="middle">User waits 4.5s staring at a spinner... then gets entire response at once</text>

            {/* Streaming SSE */}
            <text x="30" y="118" fill="#6ee7b7" fontSize="11.5" fontWeight="700">Server-Sent Events (SSE) Streaming</text>
            <rect x="30" y="130" width="60" height="32" rx="6" fill="rgba(34,211,238,0.2)" stroke="#22d3ee" />
            <text x="60" y="150" fill="#67e8f9" fontSize="10" textAnchor="middle">TTFT</text>
            <rect x="98" y="130" width="75" height="32" rx="6" fill="rgba(16,185,129,0.2)" stroke="#10b981" />
            <text x="135" y="150" fill="#6ee7b7" fontSize="10" textAnchor="middle">data: "The"</text>
            <rect x="181" y="130" width="85" height="32" rx="6" fill="rgba(16,185,129,0.2)" stroke="#10b981" />
            <text x="223" y="150" fill="#6ee7b7" fontSize="10" textAnchor="middle">data: " quick"</text>
            <rect x="274" y="130" width="85" height="32" rx="6" fill="rgba(16,185,129,0.2)" stroke="#10b981" />
            <text x="316" y="150" fill="#6ee7b7" fontSize="10" textAnchor="middle">data: " fox"</text>
            <rect x="367" y="130" width="110" height="32" rx="6" fill="rgba(168,85,247,0.2)" stroke="#a855f7" />
            <text x="422" y="150" fill="#d8b4fe" fontSize="10" textAnchor="middle">data: [DONE]</text>

            <text x="380" y="192" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Streaming cuts perceived latency via fast Time-To-First-Token (TTFT ~200–500ms) while tokens decode.
            </text>
          </svg>
        );

      case 'rag-pipeline':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            <rect x="16" y="50" width="120" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="76" y="82" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">1. QUERY</text>
            <text x="76" y="104" fill="#cbd5e1" fontSize="10" textAnchor="middle">Rewrite + Embed</text>

            <line x1="136" y1="93" x2="170" y2="93" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowR)" />

            <rect x="176" y="36" width="160" height="114" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="256" y="60" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">2. HYBRID RETRIEVAL</text>
            <text x="256" y="84" fill="#cbd5e1" fontSize="10" textAnchor="middle">Dense Vector (HNSW)</text>
            <text x="256" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">+ Sparse BM25</text>
            <text x="256" y="122" fill="#6ee7b7" fontSize="10" textAnchor="middle">+ ACL / Metadata Filter</text>

            <line x1="336" y1="93" x2="370" y2="93" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowR)" />

            <rect x="376" y="50" width="150" height="86" rx="10" fill="#0f172a" stroke="#f59e0b" />
            <text x="451" y="80" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">3. RERANKER</text>
            <text x="451" y="100" fill="#cbd5e1" fontSize="10" textAnchor="middle">Cross-Encoder scores</text>
            <text x="451" y="116" fill="#cbd5e1" fontSize="10" textAnchor="middle">Top-50 → Top-5 chunks</text>

            <line x1="526" y1="93" x2="560" y2="93" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowR)" />

            <rect x="566" y="42" width="178" height="102" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="655" y="70" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">4. GROUNDED LLM</text>
            <text x="655" y="92" fill="#ffffff" fontSize="10" textAnchor="middle">Prompt + Top-5 Chunks</text>
            <text x="655" y="112" fill="#6ee7b7" fontSize="10" textAnchor="middle">→ Answer + [Citations]</text>

            <text x="380" y="190" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Retrieval quality caps generation quality: bad chunks in = hallucinated or incomplete answers out.
            </text>
          </svg>
        );

      case 'agent-loop':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowA" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#a855f7" />
              </marker>
            </defs>
            <rect x="40" y="52" width="145" height="76" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="112" y="82" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">THOUGHT (Reason)</text>
            <text x="112" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">Plan next step from state</text>

            <line x1="185" y1="90" x2="235" y2="90" stroke="#a855f7" strokeWidth="2" markerEnd="url(#arrowA)" />

            <rect x="241" y="52" width="145" height="76" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="313" y="82" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">ACTION (Tool Call)</text>
            <text x="313" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">Invoke API / DB / Code</text>

            <line x1="386" y1="90" x2="436" y2="90" stroke="#a855f7" strokeWidth="2" markerEnd="url(#arrowA)" />

            <rect x="442" y="52" width="145" height="76" rx="10" fill="#0f172a" stroke="#f59e0b" />
            <text x="514" y="82" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">OBSERVATION</text>
            <text x="514" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">Inspect tool output/error</text>

            {/* Loop back */}
            <path d="M514,128 L514,162 L112,162 L112,134" fill="none" stroke="#22d3ee" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#arrowA)" />
            <text x="313" y="155" fill="#67e8f9" fontSize="10" textAnchor="middle">Repeat until done or max_steps / budget reached</text>

            <line x1="587" y1="90" x2="625" y2="90" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowA)" />
            <rect x="631" y="58" width="110" height="64" rx="10" fill="rgba(16,185,129,0.18)" stroke="#10b981" />
            <text x="686" y="94" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">FINAL ANSWER</text>
          </svg>
        );

      case 'kv-cache':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="20" y="34" width="340" height="125" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="190" y="58" fill="#67e8f9" fontSize="11.5" textAnchor="middle" fontWeight="700">PREFILL PHASE (Compute-Bound)</text>
            <text x="190" y="82" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">Processes all prompt tokens in parallel</text>
            <text x="190" y="102" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">Populates K &amp; V tensors in GPU VRAM</text>
            <text x="190" y="128" fill="#fde047" fontSize="10.5" textAnchor="middle">Determines TTFT (Time To First Token)</text>

            <rect x="396" y="34" width="344" height="125" rx="10" fill="#0f172a" stroke="#10b981" />
            <text x="568" y="58" fill="#6ee7b7" fontSize="11.5" textAnchor="middle" fontWeight="700">DECODE PHASE (Memory-Bandwidth-Bound)</text>
            <text x="568" y="82" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">Generates 1 token per step using cached K, V</text>
            <text x="568" y="102" fill="#cbd5e1" fontSize="10.5" textAnchor="middle">Turns O(N²) recomputation into O(N)</text>
            <text x="568" y="128" fill="#67e8f9" fontSize="10.5" textAnchor="middle">Determines TPOT (Time Per Output Token)</text>

            <text x="380" y="190" fill="#94a3b8" fontSize="11" textAnchor="middle">
              PagedAttention (vLLM) splits KV Cache into non-contiguous blocks to eliminate VRAM fragmentation.
            </text>
          </svg>
        );

      case 'distributed-resilience':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowD" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            <rect x="20" y="48" width="130" height="80" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="85" y="82" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">CLIENT / CALLER</text>
            <text x="85" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">Timeout + Idempotency</text>

            <line x1="150" y1="88" x2="195" y2="88" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowD)" />

            <rect x="201" y="34" width="180" height="108" rx="10" fill="#0f172a" stroke="#f59e0b" />
            <text x="291" y="58" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">CIRCUIT BREAKER</text>
            <text x="291" y="80" fill="#6ee7b7" fontSize="10" textAnchor="middle">CLOSED → Normal traffic</text>
            <text x="291" y="98" fill="#fda4af" fontSize="10" textAnchor="middle">OPEN → Fast-fail (shed load)</text>
            <text x="291" y="116" fill="#67e8f9" fontSize="10" textAnchor="middle">HALF-OPEN → Probe recovery</text>

            <line x1="381" y1="88" x2="426" y2="88" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowD)" />

            <rect x="432" y="48" width="150" height="80" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="507" y="82" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">BACKOFF + JITTER</text>
            <text x="507" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">wait = min(cap, 2ⁿ) + rand</text>

            <line x1="582" y1="88" x2="622" y2="88" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowD)" />

            <rect x="628" y="48" width="115" height="80" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="685" y="82" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">FALLBACK / DLQ</text>
            <text x="685" y="102" fill="#cbd5e1" fontSize="10" textAnchor="middle">Graceful degrade</text>

            <text x="380" y="180" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Jitter prevents synchronized retry storms (thundering herd); Circuit breakers stop cascading failures.
            </text>
          </svg>
        );

      case 'security-guardrails':
        return (
          <svg viewBox="0 0 760 210" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowSec" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#10b981" />
              </marker>
            </defs>
            <rect x="16" y="48" width="145" height="84" rx="10" fill="#0f172a" stroke="#f43f5e" />
            <text x="88" y="78" fill="#fda4af" fontSize="11" textAnchor="middle" fontWeight="700">UNTRUSTED INPUT</text>
            <text x="88" y="98" fill="#cbd5e1" fontSize="10" textAnchor="middle">User Prompt /</text>
            <text x="88" y="114" fill="#cbd5e1" fontSize="10" textAnchor="middle">Retrieved Web/Docs</text>

            <line x1="161" y1="90" x2="196" y2="90" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowSec)" />

            <rect x="202" y="40" width="165" height="100" rx="10" fill="#0f172a" stroke="#f59e0b" />
            <text x="284" y="66" fill="#fde047" fontSize="11" textAnchor="middle" fontWeight="700">INPUT GUARDRAILS</text>
            <text x="284" y="88" fill="#cbd5e1" fontSize="10" textAnchor="middle">• PII Redaction</text>
            <text x="284" y="106" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Injection Classifier</text>
            <text x="284" y="124" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Scope / ACL Check</text>

            <line x1="367" y1="90" x2="402" y2="90" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowSec)" />

            <rect x="408" y="40" width="150" height="100" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="483" y="66" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">SANDBOXED LLM</text>
            <text x="483" y="88" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Least-privilege tools</text>
            <text x="483" y="106" fill="#cbd5e1" fontSize="10" textAnchor="middle">• HITL for writes</text>
            <text x="483" y="124" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Scoped tokens</text>

            <line x1="558" y1="90" x2="593" y2="90" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowSec)" />

            <rect x="599" y="40" width="145" height="100" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="671" y="66" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">OUTPUT POLICY</text>
            <text x="671" y="88" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Schema Validation</text>
            <text x="671" y="106" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Secret/Leak Scan</text>
            <text x="671" y="124" fill="#cbd5e1" fontSize="10" textAnchor="middle">• Audit Log</text>

            <text x="380" y="178" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Defense-in-depth: never rely solely on system prompt instructions to stop prompt injection or exfiltration.
            </text>
          </svg>
        );

      case 'lora-peft':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="40" y="34" width="210" height="120" rx="10" fill="#0f172a" stroke="#64748b" />
            <text x="145" y="62" fill="#cbd5e1" fontSize="11.5" textAnchor="middle" fontWeight="700">FROZEN BASE WEIGHTS W₀</text>
            <text x="145" y="88" fill="#94a3b8" fontSize="11" textAnchor="middle">(d × k) — e.g. 4096 × 4096</text>
            <text x="145" y="112" fill="#67e8f9" fontSize="11" textAnchor="middle">No gradients computed</text>
            <text x="145" y="132" fill="#67e8f9" fontSize="10" textAnchor="middle">4-bit quantized in QLoRA</text>

            <text x="280" y="100" fill="#f1f5f9" fontSize="22" textAnchor="middle" fontWeight="700">+</text>

            <rect x="310" y="34" width="210" height="120" rx="10" fill="rgba(168,85,247,0.16)" stroke="#a855f7" />
            <text x="415" y="62" fill="#d8b4fe" fontSize="11.5" textAnchor="middle" fontWeight="700">TRAINABLE ADAPTER (A × B)</text>
            <text x="415" y="88" fill="#f1f5f9" fontSize="11" textAnchor="middle">A (d × r) · B (r × k), r = 8–64</text>
            <text x="415" y="112" fill="#6ee7b7" fontSize="11" textAnchor="middle">&lt; 1% trainable parameters</text>
            <text x="415" y="132" fill="#cbd5e1" fontSize="10" textAnchor="middle">Scaled by α / r</text>

            <text x="550" y="100" fill="#f1f5f9" fontSize="22" textAnchor="middle" fontWeight="700">=</text>

            <rect x="580" y="48" width="145" height="92" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10b981" />
            <text x="652" y="78" fill="#6ee7b7" fontSize="11.5" textAnchor="middle" fontWeight="700">MERGED W'</text>
            <text x="652" y="102" fill="#ffffff" fontSize="11" textAnchor="middle">W₀ + (α/r)AB</text>
            <text x="652" y="122" fill="#6ee7b7" fontSize="10" textAnchor="middle">0ms extra latency</text>

            <text x="380" y="188" fill="#94a3b8" fontSize="11" textAnchor="middle">
              LoRA adapters are tiny (10–100 MB) and can be hot-swapped per tenant or merged into base weights for serving.
            </text>
          </svg>
        );

      default: {
        // Dynamic 3-stage visual flow based on the concept's own steps
        const s1 = steps[0] ? steps[0].slice(0, 42) + (steps[0].length > 42 ? '…' : '') : 'Input / Trigger';
        const s2 = steps[1] ? steps[1].slice(0, 42) + (steps[1].length > 42 ? '…' : '') : 'Core Mechanism';
        const s3 = steps[2] ? steps[2].slice(0, 42) + (steps[2].length > 42 ? '…' : '') : 'Verified Output';
        return (
          <svg viewBox="0 0 760 175" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowGen" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#22d3ee" />
              </marker>
            </defs>
            <rect x="16" y="30" width="215" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" />
            <text x="123" y="56" fill="#67e8f9" fontSize="11" textAnchor="middle" fontWeight="700">1. INPUT &amp; SETUP</text>
            <text x="123" y="82" fill="#e2e8f0" fontSize="10.5" textAnchor="middle">{s1}</text>

            <line x1="231" y1="73" x2="266" y2="73" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowGen)" />

            <rect x="272" y="30" width="215" height="86" rx="10" fill="#0f172a" stroke="#a855f7" />
            <text x="379" y="56" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">2. CORE EXECUTION</text>
            <text x="379" y="82" fill="#e2e8f0" fontSize="10.5" textAnchor="middle">{s2}</text>

            <line x1="487" y1="73" x2="522" y2="73" stroke="#22d3ee" strokeWidth="2" markerEnd="url(#arrowGen)" />

            <rect x="528" y="30" width="215" height="86" rx="10" fill="rgba(16,185,129,0.14)" stroke="#10b981" />
            <text x="635" y="56" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">3. OUTCOME &amp; GUARANTEES</text>
            <text x="635" y="82" fill="#ffffff" fontSize="10.5" textAnchor="middle">{s3}</text>

            <text x="380" y="148" fill="#94a3b8" fontSize="11" textAnchor="middle">
              Architecture flow for {title} — see step-by-step mechanics and production trade-offs below.
            </text>
          </svg>
        );
      }
    }
  };

  return (
    <div
      style={{
        background: 'rgba(4, 7, 17, 0.9)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: '14px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowX: 'auto'
      }}
    >
      {renderSpecialized()}
    </div>
  );
}
