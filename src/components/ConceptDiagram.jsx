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

      case 'async-concurrency':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="20" y="30" width="225" height="135" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="132" y="55" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">ASYNCIO EVENT LOOP (1 Core)</text>
            <text x="132" y="80" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Coroutines yield at await I/O</text>
            <text x="132" y="102" fill="#a1a1aa" fontSize="10" textAnchor="middle">1000s of concurrent HTTP/DB calls</text>
            <text x="132" y="124" fill="#fbbf24" fontSize="10" textAnchor="middle">Bounded by Semaphore / Queue</text>
            <text x="132" y="148" fill="#fda4af" fontSize="9.5" textAnchor="middle">Never block with time.sleep()!</text>

            <rect x="268" y="30" width="224" height="135" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="380" y="55" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">THREAD POOL (asyncio.to_thread)</text>
            <text x="380" y="80" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Offloads blocking sync I/O</text>
            <text x="380" y="102" fill="#a1a1aa" fontSize="10" textAnchor="middle">&amp; GIL-releasing C libs (NumPy)</text>
            <text x="380" y="124" fill="#a1a1aa" fontSize="10" textAnchor="middle">Shared memory within 1 process</text>
            <text x="380" y="148" fill="#fbbf24" fontSize="9.5" textAnchor="middle">Pure-Python CPU still hits GIL</text>

            <rect x="515" y="30" width="225" height="135" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="627" y="55" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">PROCESS POOL (Multi-Core)</text>
            <text x="627" y="80" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Separate OS Python + own GIL</text>
            <text x="627" y="102" fill="#a1a1aa" fontSize="10" textAnchor="middle">True parallel CPU (PDF/parsing)</text>
            <text x="627" y="124" fill="#a1a1aa" fontSize="10" textAnchor="middle">IPC via pickle across pipes</text>
            <text x="627" y="148" fill="#6ee7b7" fontSize="9.5" textAnchor="middle">Use Uvicorn --workers N</text>

            <text x="380" y="196" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              I/O-bound → asyncio | Sync C/I/O → ThreadPool | Pure-Python CPU-bound → ProcessPool
            </text>
          </svg>
        );

      case 'api-gateway':
        return (
          <svg viewBox="0 0 760 210" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowAG" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="48" width="130" height="86" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="83" y="78" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">CLIENT</text>
            <text x="83" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">Bearer JWT +</text>
            <text x="83" y="114" fill="#d4d4d8" fontSize="10" textAnchor="middle">Idempotency-Key</text>

            <line x1="148" y1="91" x2="188" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowAG)" />

            <rect x="194" y="34" width="215" height="114" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="301" y="58" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">API / MODEL GATEWAY</text>
            <text x="301" y="80" fill="#d4d4d8" fontSize="10" textAnchor="middle">1. TLS + AuthN (JWKS / API Key)</text>
            <text x="301" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">2. Rate Limits (RPM / TPM)</text>
            <text x="301" y="116" fill="#d4d4d8" fontSize="10" textAnchor="middle">3. Schema Validation + Trace ID</text>
            <text x="301" y="134" fill="#6ee7b7" fontSize="10" textAnchor="middle">4. SSE Stream / Route / Fallback</text>

            <line x1="409" y1="91" x2="449" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowAG)" />

            <rect x="455" y="48" width="135" height="86" rx="10" fill="#111115" stroke="#f59e0b" />
            <text x="522" y="78" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">APP SERVICE</text>
            <text x="522" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">AuthZ (RBAC/ABAC)</text>
            <text x="522" y="114" fill="#d4d4d8" fontSize="10" textAnchor="middle">Business Logic</text>

            <line x1="590" y1="91" x2="625" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowAG)" />

            <rect x="631" y="48" width="112" height="86" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="687" y="78" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">RESPONSE</text>
            <text x="687" y="98" fill="#ffffff" fontSize="10" textAnchor="middle">200 / 202 / SSE</text>
            <text x="687" y="114" fill="#a1a1aa" fontSize="10" textAnchor="middle">or 429 / 422</text>

            <text x="380" y="182" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Edge handles AuthN, TLS, and quotas; backend services enforce object-level AuthZ and idempotency.
            </text>
          </svg>
        );

      case 'database-sql':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowDB" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="54" width="125" height="80" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="80" y="84" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">APP PODS</text>
            <text x="80" y="104" fill="#d4d4d8" fontSize="10" textAnchor="middle">asyncpg pool</text>

            <line x1="143" y1="76" x2="188" y2="54" stroke="#e4e4e7" strokeWidth="1.6" markerEnd="url(#arrowDB)" />
            <line x1="143" y1="112" x2="188" y2="136" stroke="#e4e4e7" strokeWidth="1.6" markerEnd="url(#arrowDB)" />

            <rect x="194" y="22" width="175" height="68" rx="10" fill="#111115" stroke="#f43f5e" />
            <text x="281" y="46" fill="#fda4af" fontSize="11" textAnchor="middle" fontWeight="700">REDIS CACHE-ASIDE</text>
            <text x="281" y="66" fill="#d4d4d8" fontSize="10" textAnchor="middle">Sub-ms reads + TTL + Jitter</text>

            <rect x="194" y="106" width="175" height="72" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="281" y="132" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">PGBOUNCER POOL</text>
            <text x="281" y="152" fill="#d4d4d8" fontSize="10" textAnchor="middle">Transaction multiplexing</text>

            <line x1="369" y1="142" x2="412" y2="142" stroke="#e4e4e7" strokeWidth="1.6" markerEnd="url(#arrowDB)" />

            <rect x="418" y="34" width="160" height="144" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="498" y="60" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">POSTGRES PRIMARY</text>
            <text x="498" y="84" fill="#e4e4e7" fontSize="10" textAnchor="middle">ACID Writes + MVCC</text>
            <text x="498" y="104" fill="#d4d4d8" fontSize="10" textAnchor="middle">B-Tree / GIN / HNSW</text>
            <text x="498" y="124" fill="#d4d4d8" fontSize="10" textAnchor="middle">JSONB + Partitions</text>
            <text x="498" y="144" fill="#fbbf24" fontSize="10" textAnchor="middle">SKIP LOCKED / Outbox</text>

            <line x1="578" y1="106" x2="616" y2="106" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrowDB)" />

            <rect x="622" y="58" width="120" height="96" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="682" y="88" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">READ REPLICA</text>
            <text x="682" y="110" fill="#d4d4d8" fontSize="10" textAnchor="middle">WAL Streaming</text>
            <text x="682" y="128" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Analytics &amp; Dashboards</text>

            <text x="380" y="206" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Keep transactions short, index foreign keys, multiplex with PgBouncer, and shield reads with Redis + Replicas.
            </text>
          </svg>
        );

      case 'testing-pyramid':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <polygon points="380,22 470,74 290,74" fill="rgba(168,85,247,0.18)" stroke="#a855f7" strokeWidth="1.5" />
            <text x="380" y="58" fill="#e9d5ff" fontSize="10.5" textAnchor="middle" fontWeight="700">E2E &amp; Contract (Few)</text>

            <polygon points="290,78 470,78 545,126 215,126" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="380" y="107" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">Integration + Testcontainers (Real Postgres/Redis)</text>

            <polygon points="215,130 545,130 620,178 140,178" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="1.5" />
            <text x="380" y="159" fill="#6ee7b7" fontSize="11.5" textAnchor="middle" fontWeight="700">Unit + Property-Based + Static Analysis (Fast, Many)</text>

            <text x="380" y="202" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Run Ruff + Mypy + Unit tests in &lt;5s; Testcontainers for real SQL/pgvector; Golden Evals for AI behavior.
            </text>
          </svg>
        );

      case 'embeddings-vector':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowEV" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="42" width="175" height="96" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="105" y="68" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">1. EMBED &amp; NORMALIZE</text>
            <text x="105" y="92" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">"Reset password"</text>
            <text x="105" y="114" fill="#6ee7b7" fontSize="10" textAnchor="middle" fontFamily="monospace">[0.14, -0.82, ...] ||v||=1</text>

            <line x1="193" y1="90" x2="233" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowEV)" />

            <rect x="239" y="28" width="245" height="124" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="361" y="52" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">2. HNSW / IVF ANN INDEX</text>
            <circle cx="290" cy="82" r="5" fill="#a855f7" /><circle cx="420" cy="78" r="5" fill="#a855f7" />
            <line x1="295" y1="82" x2="415" y2="78" stroke="#a855f7" strokeDasharray="3 2" />
            <circle cx="275" cy="120" r="4" fill="#38bdf8" /><circle cx="345" cy="118" r="4" fill="#38bdf8" />
            <circle cx="400" cy="126" r="4" fill="#10b981" /><circle cx="445" cy="114" r="4" fill="#38bdf8" />
            <line x1="279" y1="120" x2="341" y2="118" stroke="#475569" />
            <line x1="349" y1="118" x2="396" y2="126" stroke="#475569" />
            <text x="361" y="143" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Express hops top → dense local search Layer 0</text>

            <line x1="484" y1="90" x2="524" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowEV)" />

            <rect x="530" y="42" width="212" height="96" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="636" y="68" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">3. SIMILARITY RANKING</text>
            <text x="636" y="92" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">cos(A,B) = A·B (when ||v||=1)</text>
            <text x="636" y="114" fill="#fbbf24" fontSize="10" textAnchor="middle">Recall@K vs Latency (efSearch)</text>

            <text x="380" y="190" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Unit-normalized vectors make Cosine Similarity, Dot Product, and L2 ranking identical and SIMD-fast.
            </text>
          </svg>
        );

      case 'chunking-ingestion':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowCI" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="16" y="44" width="150" height="92" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="91" y="70" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">1. PARSE &amp; OCR</text>
            <text x="91" y="94" fill="#d4d4d8" fontSize="10" textAnchor="middle">PDF / HTML / Tables</text>
            <text x="91" y="112" fill="#a1a1aa" fontSize="10" textAnchor="middle">Layout + Reading Order</text>

            <line x1="166" y1="90" x2="202" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowCI)" />

            <rect x="208" y="34" width="195" height="112" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="305" y="58" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">2. CHUNK &amp; OVERLAP</text>
            <rect x="224" y="70" width="90" height="24" rx="4" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" />
            <text x="269" y="86" fill="#7dd3fc" fontSize="9.5" textAnchor="middle">Chunk 1</text>
            <rect x="294" y="70" width="90" height="24" rx="4" fill="rgba(168,85,247,0.18)" stroke="#a855f7" />
            <text x="339" y="86" fill="#e9d5ff" fontSize="9.5" textAnchor="middle">Chunk 2</text>
            <text x="305" y="114" fill="#fbbf24" fontSize="9.5" textAnchor="middle">10–15% overlap preserves seams</text>
            <text x="305" y="130" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">+ Section/ACL/Version Metadata</text>

            <line x1="403" y1="90" x2="439" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowCI)" />

            <rect x="445" y="44" width="140" height="92" rx="10" fill="#111115" stroke="#f59e0b" />
            <text x="515" y="70" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">3. DEDUP HASH</text>
            <text x="515" y="94" fill="#d4d4d8" fontSize="10" textAnchor="middle">Skip unchanged</text>
            <text x="515" y="112" fill="#a1a1aa" fontSize="10" textAnchor="middle">SHA-256 content</text>

            <line x1="585" y1="90" x2="621" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowCI)" />

            <rect x="627" y="44" width="118" height="92" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="686" y="70" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">4. UPSERT v+1</text>
            <text x="686" y="94" fill="#e4e4e7" fontSize="10" textAnchor="middle">Insert new ver</text>
            <text x="686" y="112" fill="#a1a1aa" fontSize="10" textAnchor="middle">Purge ver &lt;= v</text>

            <text x="380" y="184" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Incremental versioned upserts avoid re-embedding unchanged docs and prevent search blackouts during updates.
            </text>
          </svg>
        );

      case 'evals-triad':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="24" y="34" width="215" height="120" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="131" y="58" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">RETRIEVAL METRICS</text>
            <text x="131" y="84" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Recall@K &amp; Precision@K</text>
            <text x="131" y="106" fill="#d4d4d8" fontSize="10.5" textAnchor="middle">MRR &amp; NDCG@10</text>
            <text x="131" y="128" fill="#a1a1aa" fontSize="10" textAnchor="middle">Context Precision / Recall</text>

            <rect x="272" y="34" width="215" height="120" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="379" y="58" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">GENERATION &amp; AGENT EVALS</text>
            <text x="379" y="84" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Faithfulness (No Hallucination)</text>
            <text x="379" y="106" fill="#d4d4d8" fontSize="10.5" textAnchor="middle">Answer Relevance &amp; Task Success</text>
            <text x="379" y="128" fill="#a1a1aa" fontSize="10" textAnchor="middle">Tool Accuracy &amp; Trajectory</text>

            <rect x="520" y="34" width="216" height="120" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="628" y="58" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">CI GATE &amp; CALIBRATION</text>
            <text x="628" y="84" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">Golden + Adversarial Sets</text>
            <text x="628" y="106" fill="#d4d4d8" fontSize="10.5" textAnchor="middle">Human Calibration (Kappa κ)</text>
            <text x="628" y="128" fill="#fbbf24" fontSize="10" textAnchor="middle">Online Canary + Feedback</text>

            <text x="380" y="192" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Evaluate Retrieval separately from Generation, calibrate LLM Judges against human labels, and gate CI merges.
            </text>
          </svg>
        );

      case 'langgraph-state':
        return (
          <svg viewBox="0 0 760 225" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowLG" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="20" y="56" width="115" height="68" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="77" y="84" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">START / STATE</text>
            <text x="77" y="104" fill="#a1a1aa" fontSize="10" textAnchor="middle">TypedDict + Reducers</text>

            <line x1="135" y1="90" x2="175" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowLG)" />

            <rect x="181" y="48" width="135" height="84" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="248" y="76" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">AGENT NODE</text>
            <text x="248" y="96" fill="#d4d4d8" fontSize="10" textAnchor="middle">LLM / Subgraph</text>
            <text x="248" y="114" fill="#6ee7b7" fontSize="9.5" textAnchor="middle">Returns partial dict</text>

            <line x1="316" y1="90" x2="358" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowLG)" />

            <rect x="364" y="48" width="145" height="84" rx="10" fill="#111115" stroke="#f59e0b" />
            <text x="436" y="76" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">CONDITIONAL EDGE</text>
            <text x="436" y="96" fill="#d4d4d8" fontSize="10" textAnchor="middle">Tools / Interrupt / END</text>
            <text x="436" y="114" fill="#fda4af" fontSize="9.5" textAnchor="middle">Enforces max_steps</text>

            <path d="M436,132 L436,162 L248,162 L248,138" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arrowLG)" />
            <text x="342" y="155" fill="#7dd3fc" fontSize="9.5" textAnchor="middle">Controlled Cycle (tools → agent)</text>

            <line x1="509" y1="90" x2="549" y2="90" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#arrowLG)" />

            <rect x="555" y="42" width="185" height="96" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="647" y="68" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">POSTGRES CHECKPOINT</text>
            <text x="647" y="90" fill="#e4e4e7" fontSize="10" textAnchor="middle">Saved every super-step</text>
            <text x="647" y="110" fill="#d4d4d8" fontSize="10" textAnchor="middle">HITL interrupt() &amp; resume</text>
            <text x="647" y="126" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Replay / Crash recovery</text>

            <text x="380" y="198" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Checkpoints persist graph state after every node, enabling crash recovery and zero-compute HITL pauses.
            </text>
          </svg>
        );

      case 'mcp-protocol':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowMCP" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="20" y="38" width="185" height="114" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="112" y="64" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">AI HOST APP</text>
            <text x="112" y="88" fill="#d4d4d8" fontSize="10" textAnchor="middle">LLM Loop + User UI</text>
            <text x="112" y="106" fill="#6ee7b7" fontSize="10" textAnchor="middle">Enforces HITL &amp; Trust</text>
            <text x="112" y="126" fill="#a1a1aa" fontSize="10" textAnchor="middle">Manages MCP Clients (1:1)</text>

            <line x1="205" y1="95" x2="258" y2="95" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowMCP)" />
            <text x="231" y="84" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">JSON-RPC</text>

            <rect x="264" y="48" width="185" height="94" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="356" y="74" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">TRANSPORT LAYER</text>
            <text x="356" y="96" fill="#e4e4e7" fontSize="10" textAnchor="middle">Local: stdio (stdin/stdout)</text>
            <text x="356" y="116" fill="#6ee7b7" fontSize="10" textAnchor="middle">Remote: Streamable HTTP + OAuth</text>

            <line x1="449" y1="95" x2="502" y2="95" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowMCP)" />

            <rect x="508" y="34" width="232" height="122" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="624" y="58" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">MCP SERVER CAPABILITIES</text>
            <text x="624" y="82" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">• Tools (Model-controlled actions)</text>
            <text x="624" y="102" fill="#d4d4d8" fontSize="10.5" textAnchor="middle">• Resources (App/User read URIs)</text>
            <text x="624" y="122" fill="#d4d4d8" fontSize="10.5" textAnchor="middle">• Prompts (User-invoked templates)</text>
            <text x="624" y="142" fill="#fbbf24" fontSize="9.5" textAnchor="middle">Scoped RBAC &amp; Capability Boundaries</text>

            <text x="380" y="192" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              MCP standardizes Host ↔ Server interoperability so any AI app connects cleanly to vetted tool/data servers.
            </text>
          </svg>
        );

      case 'cap-consensus':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="20" y="34" width="225" height="122" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="132" y="58" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">CAP ON PARTITION (P)</text>
            <text x="132" y="84" fill="#6ee7b7" fontSize="10.5" textAnchor="middle">CP: Reject writes on minority</text>
            <text x="132" y="102" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">(Locks, Quotas, Raft/etcd)</text>
            <text x="132" y="126" fill="#fbbf24" fontSize="10.5" textAnchor="middle">AP: Accept writes, reconcile</text>
            <text x="132" y="144" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">(Feeds, Caches, Dynamo)</text>

            <rect x="268" y="34" width="225" height="122" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="380" y="58" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">QUORUM (W + R &gt; N)</text>
            <text x="380" y="84" fill="#e4e4e7" fontSize="11" textAnchor="middle">N=3 Replicas, W=2, R=2</text>
            <text x="380" y="108" fill="#d4d4d8" fontSize="10" textAnchor="middle">Every read overlaps ≥1 node</text>
            <text x="380" y="126" fill="#d4d4d8" fontSize="10" textAnchor="middle">from the latest write!</text>
            <text x="380" y="144" fill="#6ee7b7" fontSize="9.5" textAnchor="middle">Use odd N (3, 5) for majority</text>

            <rect x="515" y="34" width="225" height="122" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="627" y="58" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">RAFT LEADER &amp; LEASES</text>
            <text x="627" y="84" fill="#e4e4e7" fontSize="10.5" textAnchor="middle">1 Leader per monotonic Term</text>
            <text x="627" y="106" fill="#d4d4d8" fontSize="10" textAnchor="middle">Heartbeats + Fencing Tokens</text>
            <text x="627" y="128" fill="#fda4af" fontSize="10" textAnchor="middle">Stale writers rejected (&lt; token)</text>

            <text x="380" y="190" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Monotonic clocks govern leases/timeouts; Raft terms &amp; fencing tokens prevent split-brain corruption.
            </text>
          </svg>
        );

      case 'kafka-events':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowKF" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="42" width="145" height="96" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="90" y="68" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">DB + OUTBOX</text>
            <text x="90" y="92" fill="#d4d4d8" fontSize="10" textAnchor="middle">Atomic ACID write</text>
            <text x="90" y="110" fill="#a1a1aa" fontSize="10" textAnchor="middle">Key = doc_id</text>

            <line x1="163" y1="90" x2="203" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowKF)" />

            <rect x="209" y="28" width="215" height="124" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="316" y="52" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">KAFKA TOPIC PARTITIONS</text>
            <rect x="225" y="66" width="183" height="22" rx="4" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" />
            <text x="316" y="81" fill="#7dd3fc" fontSize="9.5" textAnchor="middle" fontFamily="monospace">P0: [0][1][2][3] (ordered)</text>
            <rect x="225" y="95" width="183" height="22" rx="4" fill="rgba(168,85,247,0.14)" stroke="#a855f7" />
            <text x="316" y="110" fill="#e9d5ff" fontSize="9.5" textAnchor="middle" fontFamily="monospace">P1: [0][1][2] (parallel)</text>
            <text x="316" y="138" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Durable log with replayable offsets</text>

            <line x1="424" y1="90" x2="464" y2="90" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowKF)" />

            <rect x="470" y="34" width="150" height="112" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="545" y="58" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">CONSUMER GROUP</text>
            <text x="545" y="82" fill="#e4e4e7" fontSize="10" textAnchor="middle">Idempotent handler</text>
            <text x="545" y="102" fill="#d4d4d8" fontSize="10" textAnchor="middle">Commit offset AFTER</text>
            <text x="545" y="120" fill="#6ee7b7" fontSize="10" textAnchor="middle">durable DB write</text>

            <line x1="620" y1="90" x2="648" y2="90" stroke="#f43f5e" strokeWidth="1.8" markerEnd="url(#arrowKF)" />

            <rect x="654" y="52" width="90" height="76" rx="10" fill="rgba(244,63,94,0.1)" stroke="#f43f5e" />
            <text x="699" y="84" fill="#fda4af" fontSize="11" textAnchor="middle" fontWeight="700">DLQ</text>
            <text x="699" y="104" fill="#d4d4d8" fontSize="9.5" textAnchor="middle">Poison pills</text>

            <text x="380" y="190" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              At-least-once delivery + idempotent consumers = effectively-once outcomes; DLQ isolates poison messages.
            </text>
          </svg>
        );

      case 'kubernetes-cluster':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowK8" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="48" width="125" height="86" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="80" y="78" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">INGRESS / ALB</text>
            <text x="80" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">TLS + SSE no-buffer</text>

            <line x1="143" y1="91" x2="180" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowK8)" />

            <rect x="186" y="48" width="125" height="86" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="248" y="78" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">K8S SERVICE</text>
            <text x="248" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">Ready Endpoints</text>
            <text x="248" y="114" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">(readinessProbe)</text>

            <line x1="311" y1="91" x2="348" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowK8)" />

            <rect x="354" y="34" width="215" height="114" rx="10" fill="rgba(16,185,129,0.08)" stroke="#10b981" />
            <text x="461" y="58" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">PODS (Deployment + HPA/KEDA)</text>
            <text x="461" y="80" fill="#e4e4e7" fontSize="10" textAnchor="middle">Multi-stage slim non-root image</text>
            <text x="461" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">startupProbe + IRSA + Secrets</text>
            <text x="461" y="116" fill="#fbbf24" fontSize="10" textAnchor="middle">Requests/Limits + Graceful SIGTERM</text>

            <line x1="569" y1="91" x2="602" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowK8)" />

            <rect x="608" y="42" width="135" height="98" rx="10" fill="#111115" stroke="#f59e0b" />
            <text x="675" y="70" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">GPU NODE POOL</text>
            <text x="675" y="92" fill="#d4d4d8" fontSize="10" textAnchor="middle">Tainted GPU VMs</text>
            <text x="675" y="110" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">MIG / Karpenter</text>
            <text x="675" y="126" fill="#6ee7b7" fontSize="9.5" textAnchor="middle">Private VPC Subnets</text>

            <text x="380" y="186" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              GitOps (ArgoCD) + Helm/Canary rollouts + IRSA workload identity keep clusters secure and reproducible.
            </text>
          </svg>
        );

      case 'otel-observability':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <rect x="20" y="28" width="440" height="132" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="240" y="50" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">DISTRIBUTED TRACE WATERFALL (traceparent)</text>
            <rect x="36" y="64" width="405" height="18" rx="4" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" />
            <text x="44" y="77" fill="#e4e4e7" fontSize="9.5">POST /v1/chat/stream (1,180 ms)</text>
            <rect x="52" y="88" width="90" height="16" rx="4" fill="rgba(168,85,247,0.25)" stroke="#a855f7" />
            <text x="58" y="99" fill="#e9d5ff" fontSize="9">hybrid_search 24ms</text>
            <rect x="148" y="88" width="80" height="16" rx="4" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" />
            <text x="154" y="99" fill="#fde047" fontSize="9">rerank 72ms</text>
            <rect x="234" y="110" width="205" height="18" rx="4" fill="rgba(16,185,129,0.22)" stroke="#10b981" />
            <text x="242" y="122" fill="#6ee7b7" fontSize="9.5">llm.generate (TTFT 310ms, 420 tok)</text>
            <text x="240" y="148" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">PII scrubbed in OTel Collector · Tail-sampled on errors/slow</text>

            <rect x="480" y="28" width="260" height="132" rx="10" fill="#111115" stroke="#10b981" />
            <text x="610" y="50" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">SLOs + METRICS + LOGS</text>
            <text x="610" y="76" fill="#e4e4e7" fontSize="10" textAnchor="middle">RED: Rate, Errors, Duration (p95/p99)</text>
            <text x="610" y="96" fill="#d4d4d8" fontSize="10" textAnchor="middle">USE: GPU/Pool Util &amp; Queue Saturation</text>
            <text x="610" y="116" fill="#fbbf24" fontSize="10" textAnchor="middle">Error Budget Burn Alerts → Runbook</text>
            <text x="610" y="136" fill="#a1a1aa" fontSize="10" textAnchor="middle">JSON Logs linked by trace_id</text>

            <text x="380" y="192" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Unsampled metrics drive SLO alerts; PII-redacted traces &amp; JSON logs pinpoint exact root causes.
            </text>
          </svg>
        );

      case 'self-attention':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <defs>
              <marker id="arrowSA" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#e4e4e7" />
              </marker>
            </defs>
            <rect x="18" y="48" width="135" height="86" rx="10" fill="#111115" stroke="#38bdf8" />
            <text x="85" y="76" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">PRE-RMSNORM</text>
            <text x="85" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">Input x + RoPE</text>
            <text x="85" y="114" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Relative pos (m - n)</text>

            <line x1="153" y1="91" x2="190" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowSA)" />

            <rect x="196" y="34" width="215" height="114" rx="10" fill="#111115" stroke="#a855f7" />
            <text x="303" y="58" fill="#d8b4fe" fontSize="11" textAnchor="middle" fontWeight="700">MULTI-HEAD / GQA ATTENTION</text>
            <text x="303" y="82" fill="#e4e4e7" fontSize="10.5" textAnchor="middle" fontFamily="monospace">softmax(QKᵀ / √d_k) · V</text>
            <text x="303" y="104" fill="#6ee7b7" fontSize="10" textAnchor="middle">FlashAttention: O(N) SRAM tiling</text>
            <text x="303" y="124" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Causal mask blocks future tokens</text>

            <line x1="411" y1="91" x2="448" y2="91" stroke="#e4e4e7" strokeWidth="1.8" markerEnd="url(#arrowSA)" />

            <rect x="454" y="48" width="145" height="86" rx="10" fill="#111115" stroke="#f59e0b" />
            <text x="526" y="76" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">RESIDUAL + MLP</text>
            <text x="526" y="98" fill="#d4d4d8" fontSize="10" textAnchor="middle">x + Attn(x) → SwiGLU</text>
            <text x="526" y="114" fill="#a1a1aa" fontSize="9.5" textAnchor="middle">Gradient highway</text>

            <line x1="599" y1="91" x2="632" y2="91" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#arrowSA)" />

            <rect x="638" y="54" width="106" height="74" rx="10" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
            <text x="691" y="84" fill="#6ee7b7" fontSize="11" textAnchor="middle" fontWeight="700">NEXT BLOCK</text>
            <text x="691" y="104" fill="#d4d4d8" fontSize="10" textAnchor="middle">× 32–80 layers</text>

            <text x="380" y="186" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              BF16 Mixed Precision + Pre-RMSNorm + FlashAttention + RoPE form the modern Transformer backbone.
            </text>
          </svg>
        );

      case 'quantization-sft':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: '760px', height: 'auto' }}>
            <text x="380" y="28" fill="#e4e4e7" fontSize="11.5" textAnchor="middle" fontWeight="700">
              70B MODEL WEIGHT FOOTPRINT &amp; HBM BANDWIDTH SCALING
            </text>
            {/* Bars */}
            <text x="30" y="68" fill="#a1a1aa" fontSize="11" fontWeight="600">FP16 / BF16 (16-bit)</text>
            <rect x="190" y="52" width="460" height="24" rx="5" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" />
            <text x="420" y="68" fill="#fda4af" fontSize="10.5" textAnchor="middle" fontWeight="600">140 GB VRAM (Needs 2×80GB H100)</text>

            <text x="30" y="106" fill="#a1a1aa" fontSize="11" fontWeight="600">FP8 (8-bit Hopper)</text>
            <rect x="190" y="90" width="230" height="24" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" />
            <text x="305" y="106" fill="#7dd3fc" fontSize="10.5" textAnchor="middle" fontWeight="600">70 GB (~2× faster)</text>

            <text x="30" y="144" fill="#a1a1aa" fontSize="11" fontWeight="600">INT4 AWQ / NF4</text>
            <rect x="190" y="128" width="115" height="24" rx="5" fill="rgba(16,185,129,0.24)" stroke="#10b981" />
            <text x="435" y="144" fill="#6ee7b7" fontSize="10.5" fontWeight="600">35 GB (Fits on 1×80GB GPU with 45GB left for KV Cache!)</text>

            <text x="380" y="188" fill="#a1a1aa" fontSize="11" textAnchor="middle">
              Lower bit-width cuts VRAM 2–4× and directly accelerates memory-bandwidth-bound LLM decoding.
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
        background: '#0a0a0d',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '10px',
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
