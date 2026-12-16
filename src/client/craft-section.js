/**
 * Consolidated "THE CRAFT" section configuration and renderer.
 * Edit metrics, copy, tech stacks, or links directly inside CRAFT_CONFIG below.
 */

const SHOW_CRAFT_QUOTE_ATTRIBUTION = false;
const SHOW_TECH_MARQUEE_ANIMATION = false;

export const CRAFT_CONFIG = {
  eyebrow: 'Craft',
  title: 'The craft',
  subtitle: 'How I build for production',
  leadLines: [
    'How I approach data, GenAI and reporting work.',
    '',
  ],
  headerMetrics: [],
  headerActions: [
    { label: 'View work', arrow: '↓', href: '#projects', external: false, hidden: false },
    { label: '1:1 Mentorship', arrow: '↓', href: '#contact-mentorship', external: false, hidden: true },
    { label: 'Say Hello', arrow: '↗', href: 'mailto:routparamjeet@gmail.com', external: false, hidden: true },
  ],
  pillars: [
    {
      id: 'data-engineering',
      accent: 'cyan',
      columnLabel: 'Data engineering',
      badge: 'Data engineering',
      claudeAsset: { kind: 'sprite', sprite: 'rosette', tone: 'cyan', phase: 0 },
      title: 'From Raw Records to Reliable Pipelines',
      plainEnglish:
        'Move live operational records into fast analytics stores continuously, without slowing down the apps customers use.',
      underTheHood:
        'Decoupled OLTP-to-OLAP ingestion via PostgreSQL → Logstash → Elasticsearch with schema checks and isolated query load.',
      metricValue: '3 MIN',
      metricCaption: 'incremental sync · OLTP → OLAP',
      diagram: 'pipeline',
      tags: ['Python', 'SQL', 'PostgreSQL', 'Elasticsearch', 'Logstash', 'Pandas', 'NumPy'],
    },
    {
      id: 'generative-ai',
      accent: 'blue',
      columnLabel: 'Generative AI',
      badge: 'Generative AI',
      claudeAsset: { kind: 'sprite', sprite: 'nodes', tone: 'warm', phase: 45 },
      title: 'Multi-Agent AI that Retrieves, Reasons & Responds',
      plainEnglish:
        'Ground LLM responses in live company data and run verification checks before an answer ever reaches the user.',
      underTheHood:
        'LangGraph state machines, hybrid FAISS/SQL retrieval, multi-provider fallback routing, and MLflow/RAGAS evaluation gates.',
      metricValue: 'Guardrails + RAGAS',
      metricCaption: 'evaluation on every release',
      diagram: 'agents',
      tags: ['LangChain', 'LangGraph', 'FAISS', 'ChromaDB', 'MLflow', 'Scikit-learn', 'Gemini API', 'FastAPI', 'Redis'],
    },
    {
      id: 'analytics-bi',
      accent: 'violet',
      columnLabel: 'Analytics & BI',
      badge: 'Analytics & BI',
      claudeAsset: { kind: 'spot', name: 'spot-summit' },
      title: 'Self-serve dashboards for leadership',
      plainEnglish:
        'Replace brittle spreadsheets with self-serve executive views that refresh automatically and explain what changed.',
      underTheHood:
        'Star-schema dimensional models, tuned DAX measures, and automated XML/Python report compilation pipelines.',
      metricValue: '4h → 1h',
      metricCaption: 'automated XML report compile time',
      diagram: 'dashboard',
      tags: ['Power BI', 'Advanced DAX', 'SQL', 'Python', 'XML Automation'],
    },
    {
      id: 'craft-ethos',
      accent: 'amber',
      columnLabel: 'Craft & ethos',
      badge: 'Craft & ethos',
      claudeAsset: { kind: 'sprite', sprite: 'sphere', tone: 'ink', phase: 95 },
      title: 'How I work',
      quote:
        'I care about the invisible work: clean data, honest evaluation, and tools people can actually trust.',
      quoteAuthor: 'PARAMJEET ROUT',
      quoteRole: 'Data Scientist — GenAI & ML Systems',
      bridges: [
        {
          heading: 'For Students & Juniors',
          body: 'Notebooks are for exploration. Shipping means APIs, error handling, tests, and readable Git history.',
        },
        {
          heading: 'For Engineering Teams',
          body: 'Reproducible experiments, grounded retrieval, explicit fallback behavior, and zero vanity metrics.',
        },
      ],
      closingHighlight: {
        title: 'From prototype to production',
        body: 'Reverse-engineering bottlenecks into dependable, measurable AI systems, from first prototype to production.',
      },
    },
  ],
  footer: {
    pageTag: 'Tech stack',
    summary: '63 tools & concepts across 6 engineering domains',
    ctaLabel: 'Jump to Projects & Live Demos ↓',
    ctaHref: '#projects',
  },
  techStack: [
    {
      category: 'Language & Libraries',
      accent: 'cyan',
      items: [
        { name: 'Python', icon: 'python' },
        { name: 'Rust', icon: 'rust' },
        { name: 'Pandas', icon: 'pandas' },
        { name: 'NumPy', icon: 'numpy' },
        { name: 'Polars', icon: 'polars' },
        { name: 'Scikit', icon: 'scikit' },
        { name: 'Matplotlib', icon: 'matplotlib' },
        { name: 'Pydantic', icon: 'pydantic' },
      ],
    },
    {
      category: 'Backend',
      accent: 'teal',
      items: [
        { name: 'FastAPI', icon: 'fastapi' },
        { name: 'Redis', icon: 'redis' },
        { name: 'Docker', icon: 'docker' },
        { name: 'Git/GitHub', icon: 'github' },
        { name: 'Streamlit', icon: 'streamlit' },
      ],
    },
    {
      category: 'Generative AI & LLM Observability',
      accent: 'blue',
      items: [
        { name: 'LangChain', icon: 'langchain' },
        { name: 'LangGraph', icon: 'langgraph' },
        { name: 'LlamaIndex', icon: 'llamaindex' },
        { name: 'Hugging Face', icon: 'huggingface' },
        { name: 'RAG Pipelines', icon: 'rag' },
        { name: 'Agentic AI', icon: 'agentic' },
        { name: 'Multi-Agent Systems', icon: 'multiagent' },
        { name: 'Prompt Engineering', icon: 'prompt' },
        { name: 'Natural Language Processing (NLP)', icon: 'nlp' },
        { name: 'Feature Engineering', icon: 'feature' },
        { name: 'Model Evaluation (Precision/Recall/F1)', icon: 'evaluation' },
        { name: 'Azure OpenAI', icon: 'azure-openai' },
        { name: 'Anthropic API', icon: 'anthropic' },
        { name: 'Google AI Studio', icon: 'google-ai' },
        { name: 'Token Optimization', icon: 'token' },
        { name: 'Model Fallback', icon: 'fallback' },
        { name: 'RAGAS', icon: 'ragas' },
        { name: 'LangSmith', icon: 'langsmith' },
        { name: 'Langfuse', icon: 'langfuse' },
      ],
    },
    {
      category: 'ML, Deep Learning & Speech Recognition',
      accent: 'violet',
      items: [
        { name: 'PyTorch', icon: 'pytorch' },
        { name: 'scikit-learn', icon: 'scikit' },
        { name: 'XGBoost', icon: 'xgboost' },
        { name: 'Decision Tree', icon: 'decision-tree' },
        { name: 'MLflow', icon: 'mlflow' },
        { name: 'YOLO', icon: 'yolo' },
        { name: 'Speech-to-Text', icon: 'stt' },
        { name: 'Text-to-Speech', icon: 'tts' },
        { name: 'Whisper', icon: 'whisper' },
        { name: 'Sarvam AI', icon: 'sarvam' },
        { name: 'Bhashini', icon: 'bhashini' },
        { name: 'RNN/LSTM', icon: 'rnn' },
        { name: 'Transfer Learning & Fine-tuning (Image Classification)', icon: 'transfer' },
      ],
    },
    {
      category: 'Data Processing & Vector DB',
      accent: 'emerald',
      items: [
        { name: 'OLTP', icon: 'oltp' },
        { name: 'OLAP', icon: 'olap' },
        { name: 'ETL Pipelines', icon: 'etl' },
        { name: 'Logstash', icon: 'logstash' },
        { name: 'FAISS', icon: 'faiss' },
        { name: 'ChromaDB', icon: 'chromadb' },
        { name: 'Pgvector', icon: 'pgvector' },
        { name: 'Elasticsearch', icon: 'elasticsearch' },
        { name: 'Pinecone', icon: 'pinecone' },
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'SQL Server', icon: 'sqlserver' },
        { name: 'ClickHouse', icon: 'clickhouse' },
      ],
    },
    {
      category: 'Cloud',
      accent: 'amber',
      items: [
        { name: 'AWS EC2', icon: 'aws-ec2' },
        { name: 'Lambda', icon: 'aws-lambda' },
        { name: 'Vertex AI', icon: 'vertex' },
        { name: 'Azure Pipelines', icon: 'azure-pipelines' },
        { name: 'Azure AI Foundry', icon: 'azure-foundry' },
        { name: 'GitHub Actions', icon: 'github-actions' },
      ],
    },
  ],
};

/**
 * Escapes HTML special characters for safe template rendering.
 */
export function escapeCraftHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates that a CRAFT_CONFIG object has all 4 pillars and valid links.
 */
export function validateCraftConfig(config) {
  if (!config || !Array.isArray(config.pillars) || config.pillars.length !== 4) {
    return { valid: false, reason: 'Expected exactly 4 craft pillars.' };
  }
  const missingTitles = config.pillars.filter((p) => !p.title || !p.badge);
  if (missingTitles.length > 0) {
    return { valid: false, reason: 'Every craft pillar requires a title and badge.' };
  }
  return { valid: true, pillarCount: config.pillars.length };
}

function renderMiniDiagram(kind) {
  if (kind === 'pipeline') {
    return `
      <div class="craft-mini-viz craft-viz-pipeline" aria-hidden="true">
        <svg viewBox="0 0 156 58" fill="none">
          <rect x="6" y="13" width="32" height="24" rx="5" stroke="currentColor" stroke-opacity="0.32" fill="currentColor" fill-opacity="0.06"/>
          <ellipse cx="22" cy="18" rx="8" ry="2.6" stroke="#22D3EE" stroke-width="1.2"/>
          <path d="M14 18v10c0 1.4 3.6 2.6 8 2.6s8-1.2 8-2.6V18" stroke="#22D3EE" stroke-width="1.2"/>
          <path d="M40 25h15" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M52 22l3 3-3 3" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="59" y="13" width="38" height="24" rx="5" stroke="#22D3EE" stroke-opacity="0.45" fill="#22D3EE" fill-opacity="0.08"/>
          <text x="78" y="28" text-anchor="middle" fill="currentColor" font-size="7.5" font-family="IBM Plex Mono, monospace">ETL</text>
          <path d="M99 25h15" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M111 22l3 3-3 3" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="118" y="13" width="32" height="24" rx="5" stroke="currentColor" stroke-opacity="0.32" fill="currentColor" fill-opacity="0.06"/>
          <ellipse cx="134" cy="18" rx="8" ry="2.6" stroke="#38BDF8" stroke-width="1.2"/>
          <path d="M126 18v10c0 1.4 3.6 2.6 8 2.6s8-1.2 8-2.6V18" stroke="#38BDF8" stroke-width="1.2"/>
          <text x="22" y="49" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="6.5" font-family="IBM Plex Mono, monospace">OLTP</text>
          <text x="78" y="49" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="6.5" font-family="IBM Plex Mono, monospace">3m Sync</text>
          <text x="134" y="49" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="6.5" font-family="IBM Plex Mono, monospace">OLAP</text>
        </svg>
      </div>
    `;
  }

  if (kind === 'agents') {
    return `
      <div class="craft-mini-viz craft-viz-agents" aria-hidden="true">
        <svg viewBox="0 0 156 58" fill="none">
          <text x="78" y="11" text-anchor="middle" fill="#60A5FA" font-size="6.8" font-family="IBM Plex Mono, monospace">LangGraph</text>
          <path d="M28 29h18M76 29h14M122 29h10" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.15"/>
          <path d="M61 21v-5h35v5M61 37v6h35v-6" stroke="#60A5FA" stroke-opacity="0.5" stroke-width="1"/>
          <rect x="4" y="21" width="24" height="16" rx="4" stroke="currentColor" stroke-opacity="0.26" fill="currentColor" fill-opacity="0.05"/>
          <text x="16" y="31.5" text-anchor="middle" fill="currentColor" font-size="6.5" font-family="IBM Plex Mono, monospace">Qry</text>
          <rect x="46" y="21" width="30" height="16" rx="4" stroke="#60A5FA" stroke-opacity="0.55" fill="#60A5FA" fill-opacity="0.1"/>
          <text x="61" y="31.5" text-anchor="middle" fill="currentColor" font-size="6.5" font-family="IBM Plex Mono, monospace">RAG</text>
          <rect x="90" y="21" width="32" height="16" rx="4" stroke="#60A5FA" stroke-opacity="0.45" fill="currentColor" fill-opacity="0.06"/>
          <text x="106" y="31.5" text-anchor="middle" fill="currentColor" font-size="6.5" font-family="IBM Plex Mono, monospace">Agent</text>
          <rect x="132" y="21" width="20" height="16" rx="4" stroke="#22C55E" stroke-opacity="0.55" fill="#22C55E" fill-opacity="0.1"/>
          <text x="142" y="31.5" text-anchor="middle" fill="#22C55E" font-size="6.5" font-family="IBM Plex Mono, monospace">OK</text>
          <text x="78" y="53" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="6.2" font-family="IBM Plex Mono, monospace">FAISS · Redis · Eval</text>
        </svg>
      </div>
    `;
  }

  return `
    <div class="craft-mini-viz craft-viz-dashboard" aria-hidden="true">
      <svg viewBox="0 0 156 58" fill="none">
        <rect x="6" y="6" width="144" height="46" rx="6" stroke="currentColor" stroke-opacity="0.22" fill="currentColor" fill-opacity="0.04"/>
        <line x1="6" y1="16" x2="150" y2="16" stroke="currentColor" stroke-opacity="0.14"/>
        <circle cx="14" cy="11" r="1.8" fill="currentColor" fill-opacity="0.35"/>
        <circle cx="20" cy="11" r="1.8" fill="currentColor" fill-opacity="0.35"/>
        <path d="M14 42 L28 34 L40 37 L56 24 L72 28 L86 21" stroke="#A78BFA" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="96" y="34" width="6" height="10" rx="1.5" fill="#A78BFA" fill-opacity="0.45"/>
        <rect x="105" y="28" width="6" height="16" rx="1.5" fill="#A78BFA" fill-opacity="0.7"/>
        <rect x="114" y="23" width="6" height="21" rx="1.5" fill="#A78BFA"/>
        <circle cx="134" cy="34" r="8" stroke="currentColor" stroke-opacity="0.18" stroke-width="3"/>
        <path d="M134 26 A8 8 0 1 1 126.5 36.8" stroke="#22D3EE" stroke-width="3" stroke-linecap="round"/>
      </svg>
    </div>
  `;
}

function renderClaudeAssetBadge(asset) {
  if (!asset) return '';
  if (asset.kind === 'sprite') {
    const toneClass = asset.tone ? ` claude-sprite-${escapeCraftHtml(asset.tone)}` : '';
    const phase = Number.isFinite(asset.phase) ? asset.phase : 0;
    return `
      <div class="craft-card-claude" aria-hidden="true">
        <span class="claude-sprite${toneClass}" data-claude-sprite="${escapeCraftHtml(asset.sprite)}" data-claude-phase="${phase}"></span>
      </div>
    `;
  }
  if (asset.kind === 'spot' && asset.name) {
    const base = escapeCraftHtml(asset.name);
    return `
      <div class="craft-card-claude" aria-hidden="true">
        <span class="claude-spot">
          <img class="claude-spot-dark" src="public/assets/claude/${base}-dark.svg" alt="" width="44" height="44" loading="lazy">
          <img class="claude-spot-light" src="public/assets/claude/${base}.svg" alt="" width="44" height="44" loading="lazy">
        </span>
      </div>
    `;
  }
  return '';
}

function renderPillarCard(pillar) {
  const claudeVisual = renderClaudeAssetBadge(pillar.claudeAsset);
  if (pillar.quote) {
    const bridgesMarkup = (pillar.bridges || [])
      .map(
        (b) => `
          <div class="craft-bridge-box">
            <h4>${escapeCraftHtml(b.heading)}</h4>
            <p>${escapeCraftHtml(b.body)}</p>
          </div>
        `,
      )
      .join('');

    return `
      <div class="craft-col">
        <p class="craft-col-label section-label">${escapeCraftHtml(pillar.columnLabel)}</p>
        <article class="craft-card craft-accent-${escapeCraftHtml(pillar.accent)}">
          <div class="craft-card-top craft-card-top-row">
            <div class="craft-card-top-copy">
              <span class="craft-tag">${escapeCraftHtml(pillar.badge)}</span>
              <h3>${escapeCraftHtml(pillar.title)}</h3>
            </div>
            ${claudeVisual}
          </div>

          <blockquote class="craft-quote-box">
            <p>${escapeCraftHtml(pillar.quote)}</p>
            <div class="craft-quote-author"${SHOW_CRAFT_QUOTE_ATTRIBUTION ? '' : ' hidden'}>
              <strong>— ${escapeCraftHtml(pillar.quoteAuthor)}</strong>
              <span>${escapeCraftHtml(pillar.quoteRole)}</span>
            </div>
          </blockquote>

          <div class="craft-bridge-grid">
            ${bridgesMarkup}
          </div>

          <div class="craft-highlight-box">
            <strong>${escapeCraftHtml(pillar.closingHighlight.title)}</strong>
            <p>${escapeCraftHtml(pillar.closingHighlight.body)}</p>
          </div>
        </article>
      </div>
    `;
  }

  const tagsMarkup = (pillar.tags || [])
    .map((tag) => `<span class="craft-skill-chip">${escapeCraftHtml(tag)}</span>`)
    .join('');

  return `
    <div class="craft-col">
      <p class="craft-col-label section-label">${escapeCraftHtml(pillar.columnLabel)}</p>
      <article class="craft-card craft-accent-${escapeCraftHtml(pillar.accent)}">
        <div class="craft-card-top craft-card-top-row">
          <div class="craft-card-top-copy">
            <span class="craft-tag">${escapeCraftHtml(pillar.badge)}</span>
            <h3>${escapeCraftHtml(pillar.title)}</h3>
          </div>
          ${claudeVisual}
        </div>

        <div class="craft-layer craft-layer-junior">
          <span class="craft-layer-label"><span aria-hidden="true">◦</span> PLAIN ENGLISH</span>
          <p>${escapeCraftHtml(pillar.plainEnglish)}</p>
        </div>

        <div class="craft-hood-disclosure">
          <button
            type="button"
            class="craft-hood-toggle"
            data-craft-hood-toggle
            aria-expanded="false"
            aria-controls="craft-hood-${escapeCraftHtml(pillar.id)}"
          >
            <span class="craft-layer-label">
              <span class="craft-hood-caret" aria-hidden="true">▸</span>
              <span>UNDER THE HOOD</span>
              <span class="sr-only"> for ${escapeCraftHtml(pillar.badge)}</span>
            </span>
            <span class="craft-hood-state" data-craft-hood-state>Details</span>
          </button>
          <div
            class="craft-layer craft-layer-senior craft-hood-panel"
            id="craft-hood-${escapeCraftHtml(pillar.id)}"
            hidden
          >
            <p>${escapeCraftHtml(pillar.underTheHood)}</p>
          </div>
        </div>

        <div class="craft-metric-box">
          <div class="craft-metric-copy">
            <strong>${escapeCraftHtml(pillar.metricValue)}</strong>
            <span>${escapeCraftHtml(pillar.metricCaption)}</span>
          </div>
          ${renderMiniDiagram(pillar.diagram)}
        </div>

        <div class="craft-tags" aria-label="${escapeCraftHtml(pillar.title)} technologies">
          ${tagsMarkup}
        </div>
      </article>
    </div>
  `;
}

/**
 * Official original brand logos stored locally under /public/assets/logos/.
 * Conceptual skills without an official brand mark intentionally omit an icon
 * rather than fabricating custom SVG logos.
 */
export const TECH_LOGO_ASSETS = {
  // Languages & Libraries
  python: { src: 'public/assets/logos/python.svg' },
  rust: { src: 'public/assets/logos/rust.svg', themeAdapt: 'invert-light' },
  pandas: { src: 'public/assets/logos/pandas.svg', themeAdapt: 'brighten-dark' },
  numpy: { src: 'public/assets/logos/numpy.svg' },
  polars: { src: 'public/assets/logos/polars.svg' },
  scikit: { src: 'public/assets/logos/scikit.svg' },
  matplotlib: { src: 'public/assets/logos/matplotlib.svg' },
  pydantic: { src: 'public/assets/logos/pydantic.svg' },

  // Backend
  fastapi: { src: 'public/assets/logos/fastapi.svg' },
  redis: { src: 'public/assets/logos/redis.svg' },
  docker: { src: 'public/assets/logos/docker.svg' },
  github: { src: 'public/assets/logos/github.svg', themeAdapt: 'invert-light' },
  streamlit: { src: 'public/assets/logos/streamlit.svg' },

  // Generative AI & LLM Observability
  langchain: { src: 'public/assets/logos/langchain.svg' },
  langgraph: { src: 'public/assets/logos/langgraph.svg', themeAdapt: 'invert-dark' },
  llamaindex: { src: 'public/assets/logos/llamaindex.svg' },
  huggingface: { src: 'public/assets/logos/huggingface.svg' },
  'azure-openai': { src: 'public/assets/logos/azure-openai.svg' },
  anthropic: { src: 'public/assets/logos/anthropic.svg' },
  'google-ai': { src: 'public/assets/logos/google-ai.svg', themeAdapt: 'invert-dark' },
  ragas: { src: 'public/assets/logos/ragas.png' },
  langsmith: { src: 'public/assets/logos/langsmith.svg', themeAdapt: 'invert-dark' },
  langfuse: { src: 'public/assets/logos/langfuse.svg' },

  // ML, Deep Learning & Speech Recognition
  pytorch: { src: 'public/assets/logos/pytorch.svg' },
  xgboost: { src: 'public/assets/logos/xgboost.png' },
  mlflow: { src: 'public/assets/logos/mlflow.svg' },
  yolo: { src: 'public/assets/logos/yolo.svg' },
  whisper: { src: 'public/assets/logos/whisper.svg', themeAdapt: 'invert-dark' },
  sarvam: { src: 'public/assets/logos/sarvam.ico' },
  bhashini: { src: 'public/assets/logos/bhashini.ico' },

  // Data Processing & Vector DB
  logstash: { src: 'public/assets/logos/logstash.svg' },
  faiss: { src: 'public/assets/logos/faiss.svg' },
  chromadb: { src: 'public/assets/logos/chromadb.svg' },
  pgvector: { src: 'public/assets/logos/pgvector.svg' },
  elasticsearch: { src: 'public/assets/logos/elasticsearch.svg' },
  pinecone: { src: 'public/assets/logos/pinecone.svg', themeAdapt: 'invert-dark' },
  postgresql: { src: 'public/assets/logos/postgresql.svg' },
  sqlserver: { src: 'public/assets/logos/sqlserver.svg' },
  clickhouse: { src: 'public/assets/logos/clickhouse.svg' },

  // Cloud
  'aws-ec2': { src: 'public/assets/logos/aws-ec2.svg' },
  'aws-lambda': { src: 'public/assets/logos/aws-lambda.svg' },
  vertex: { src: 'public/assets/logos/vertex.svg' },
  'azure-pipelines': { src: 'public/assets/logos/azure-pipelines.svg' },
  'azure-foundry': { src: 'public/assets/logos/azure-foundry.svg' },
  'github-actions': { src: 'public/assets/logos/github-actions.svg' },
};

export function renderTechIcon(iconKey) {
  const asset = TECH_LOGO_ASSETS[iconKey];
  if (!asset) return '';
  const adaptClass = asset.themeAdapt ? ` logo-${escapeCraftHtml(asset.themeAdapt)}` : '';
  return `<img class="marquee-logo${adaptClass}" src="${escapeCraftHtml(asset.src)}" alt="" width="24" height="24" loading="lazy" decoding="async">`;
}

export function renderTechMarquee(techStack = CRAFT_CONFIG.techStack) {
  const groupItems = (techStack || [])
    .map((group) => {
      const divider = `<span class="marquee-cat-divider marquee-cat-${escapeCraftHtml(group.accent)}"><i></i>${escapeCraftHtml(group.category)}</span>`;
      const items = (group.items || [])
        .map((item) => {
          const logoMarkup = renderTechIcon(item.icon);
          const itemClass = logoMarkup ? 'marquee-item' : 'marquee-item marquee-item-concept';
          return `
            <span class="${itemClass}">
              ${logoMarkup}
              <span>${escapeCraftHtml(item.name)}</span>
            </span>
          `;
        })
        .join('');
      return `<div class="marquee-category-row">${divider}<div class="marquee-category-items">${items}</div></div>`;
    })
    .join('');

  return `
    <div class="marquee craft-marquee${SHOW_TECH_MARQUEE_ANIMATION ? '' : ' is-static-stack'}" aria-label="Full technical stack across languages, backend, GenAI, ML, data, and cloud">
      <div class="marquee-track">
        <div class="marquee-group">${groupItems}</div>
        <div class="marquee-group marquee-group-clone" aria-hidden="true">${groupItems}</div>
      </div>
    </div>
  `;
}

export function renderCraftMarkup(config = CRAFT_CONFIG) {
  const metricsMarkup = config.headerMetrics
    .map(
      (m, i) =>
        `${i > 0 ? '<span class="craft-header-dot" aria-hidden="true">•</span>' : ''}<span><strong>${escapeCraftHtml(m.value)}</strong> ${escapeCraftHtml(m.label)}</span>`,
    )
    .join('');

  const actionsMarkup = config.headerActions
    .map((a) => {
      const targetAttr = a.external ? ' target="_blank" rel="noreferrer"' : '';
      const hiddenAttr = a.hidden ? ' hidden' : '';
      const hiddenClass = a.hidden ? ' is-hidden-cta' : '';
      return `<a class="craft-action-btn${hiddenClass}" href="${escapeCraftHtml(a.href)}"${targetAttr}${hiddenAttr}><span>${escapeCraftHtml(a.label)}</span><span aria-hidden="true">${escapeCraftHtml(a.arrow)}</span></a>`;
    })
    .join('');

  const leadMarkup = (config.leadLines || [])
    .filter(Boolean)
    .map((line) => escapeCraftHtml(line))
    .join('<br>');

  const pillarsMarkup = config.pillars.map(renderPillarCard).join('');

  return `
    <div class="craft-shell">
      <div class="craft-header">
        <div class="craft-header-left">
          <p class="craft-eyebrow section-label">${escapeCraftHtml(config.eyebrow)}</p>
          <div class="craft-title-row">
            <h2 class="craft-display-title" id="craft-section-title">${escapeCraftHtml(config.title)}</h2>
            <span class="claude-sprite claude-sprite-warm craft-title-sprite" data-claude-sprite="rosette" data-claude-phase="18" aria-hidden="true"></span>
          </div>
          <p class="craft-subheadline">${escapeCraftHtml(config.subtitle)}</p>
          <p class="craft-lead">
            ${leadMarkup}
          </p>
        </div>

        <div class="craft-header-right">
          ${metricsMarkup ? `<div class="craft-header-metrics" aria-label="Experience and project highlights">${metricsMarkup}</div>` : ''}
          <div class="craft-header-actions">
            ${actionsMarkup}
          </div>
        </div>
      </div>

      <div class="craft-grid" id="capabilities">
        ${pillarsMarkup}
      </div>
    </div>
  `;
}

export function renderTechStackSectionMarkup(config = CRAFT_CONFIG) {
  const marqueeMarkup = renderTechMarquee(config.techStack);
  const titleText = config.footer?.pageTag || 'Tech stack';
  const summaryText = config.footer?.summary || '';
  const ctaLabel = config.footer?.ctaLabel || 'Jump to Projects & Live Demos ↓';
  const ctaHref = config.footer?.ctaHref || '#projects';

  return `
    <div class="tech-stack-shell">
      <div class="tech-stack-header">
        <div class="tech-stack-header-left">
          <p class="tech-stack-eyebrow section-label">${escapeCraftHtml(titleText)}</p>
          <h2 class="tech-stack-heading" id="tech-stack-title">${escapeCraftHtml(titleText)}</h2>
          ${summaryText ? `<p class="tech-stack-lead">${escapeCraftHtml(summaryText)}</p>` : ''}
        </div>
        <div class="tech-stack-header-right">
          <a class="craft-action-btn" href="${escapeCraftHtml(ctaHref)}">${escapeCraftHtml(ctaLabel)}</a>
        </div>
      </div>
      ${marqueeMarkup}
    </div>
  `;
}

function bindCraftHoodToggles(root) {
  if (!root) return;
  root.querySelectorAll('[data-craft-hood-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const nextExpanded = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(nextExpanded));
      panel.hidden = !nextExpanded;
      const stateEl = btn.querySelector('[data-craft-hood-state]');
      if (stateEl) {
        stateEl.textContent = nextExpanded ? 'Hide' : 'Details';
      }
    });
  });
}

function initCraftSection() {
  const mount = document.querySelector('#craft-root');
  if (mount) {
    mount.innerHTML = renderCraftMarkup(CRAFT_CONFIG);
    bindCraftHoodToggles(mount);
  }
  const techMount = document.querySelector('#tech-stack-root');
  if (techMount) {
    techMount.innerHTML = renderTechStackSectionMarkup(CRAFT_CONFIG);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCraftSection);
  } else {
    initCraftSection();
  }
}
