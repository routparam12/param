import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CRAFT_CONFIG,
  escapeCraftHtml,
  renderCraftMarkup,
  renderTechMarquee,
  renderTechStackSectionMarkup,
  validateCraftConfig,
} from '../src/client/craft-section.js';

test('CRAFT_CONFIG passes schema validation with 4 distinct pillars', () => {
  const result = validateCraftConfig(CRAFT_CONFIG);
  assert.equal(result.valid, true);
  assert.equal(result.pillarCount, 4);
});

test('validateCraftConfig rejects malformed pillar counts', () => {
  assert.equal(validateCraftConfig({ pillars: [] }).valid, false);
  assert.equal(validateCraftConfig(null).valid, false);
});

test('renderCraftMarkup includes key headings, verified metrics, accessible Under the hood toggles, and full text', () => {
  const html = renderCraftMarkup(CRAFT_CONFIG);
  assert.match(html, /The craft/);
  assert.match(html, /How I build for production/);
  assert.match(html, /PLAIN ENGLISH/);
  assert.match(html, /UNDER THE HOOD/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-controls="craft-hood-data-engineering"/);
  assert.match(html, /Decoupled OLTP-to-OLAP ingestion via PostgreSQL/);
  assert.match(html, /LangGraph state machines, hybrid FAISS\/SQL retrieval/);
  assert.match(html, /Star-schema dimensional models, tuned DAX measures/);
  assert.match(html, /3 MIN/);
  assert.match(html, /Guardrails \+ RAGAS/);
  assert.match(html, /4h → 1h/);
  assert.match(html, /id="capabilities"/);
  assert.match(html, /href="#contact-mentorship"/);
  assert.match(html, /mailto:routparamjeet@gmail\.com/);
  assert.doesNotMatch(html, /JUNIOR INTUITION/);
  assert.doesNotMatch(html, /©2026/);
});

test('renderTechStackSectionMarkup renders a proper H2 Tech stack heading and all 63 tools', () => {
  const html = renderTechStackSectionMarkup(CRAFT_CONFIG);
  assert.match(html, /<h2 class="tech-stack-heading" id="tech-stack-title">Tech stack<\/h2>/);
  assert.match(html, /63 tools &amp; concepts across 6 engineering domains/);
  assert.match(html, /Jump to Projects &amp; Live Demos/);
  assert.match(html, /Language &amp; Libraries/);
  assert.match(html, /GitHub Actions/);
});

test('renderTechMarquee renders all 63 requested technologies across 6 categories using official brand logos', () => {
  assert.equal(CRAFT_CONFIG.techStack.length, 6);
  const allItems = CRAFT_CONFIG.techStack.flatMap((g) => g.items);
  assert.equal(allItems.length, 63);

  const marqueeHtml = renderTechMarquee(CRAFT_CONFIG.techStack);
  const requiredNames = [
    'Python', 'Rust', 'Pandas', 'NumPy', 'Polars', 'Scikit', 'Matplotlib', 'Pydantic',
    'FastAPI', 'Redis', 'Docker', 'Git/GitHub', 'Streamlit',
    'LangChain', 'LangGraph', 'LlamaIndex', 'Hugging Face', 'RAG Pipelines', 'Agentic AI',
    'Multi-Agent Systems', 'Prompt Engineering', 'Natural Language Processing (NLP)',
    'Feature Engineering', 'Model Evaluation (Precision/Recall/F1)', 'Azure OpenAI',
    'Anthropic API', 'Google AI Studio', 'Token Optimization', 'Model Fallback',
    'RAGAS', 'LangSmith', 'Langfuse',
    'PyTorch', 'scikit-learn', 'XGBoost', 'Decision Tree', 'MLflow', 'YOLO',
    'Speech-to-Text', 'Text-to-Speech', 'Whisper', 'Sarvam AI', 'Bhashini', 'RNN/LSTM',
    'Transfer Learning &amp; Fine-tuning (Image Classification)',
    'OLTP', 'OLAP', 'ETL Pipelines', 'Logstash', 'FAISS', 'ChromaDB', 'Pgvector',
    'Elasticsearch', 'Pinecone', 'PostgreSQL', 'SQL Server', 'ClickHouse',
    'AWS EC2', 'Lambda', 'Vertex AI', 'Azure Pipelines', 'Azure AI Foundry', 'GitHub Actions',
  ];

  for (const name of requiredNames) {
    assert.ok(marqueeHtml.includes(name), `Missing tech item in marquee: ${name}`);
  }
  assert.equal((marqueeHtml.match(/class="marquee-group/g) || []).length, 2);

  // Must not fabricate custom inline SVG logos for technical skills
  assert.equal(marqueeHtml.includes('<svg'), false, 'Marquee should use official brand logo assets, not custom inline SVGs');

  // Every referenced logo asset must use a relative public/assets/logos/ path and exist on disk
  const logoSrcs = [...marqueeHtml.matchAll(/src="(public\/assets\/logos\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(logoSrcs.length >= 40, `Expected at least 40 official logo <img> tags, got ${logoSrcs.length}`);
  assert.equal(marqueeHtml.includes('src="/assets/'), false, 'Logo paths must not start with / (breaks GitHub Pages /param/ subpath)');
  for (const src of new Set(logoSrcs)) {
    const diskPath = path.join(process.cwd(), src);
    assert.ok(fs.existsSync(diskPath), `Logo asset missing on disk: ${diskPath}`);
  }
});

test('escapeCraftHtml neutralizes special HTML characters', () => {
  assert.equal(escapeCraftHtml('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
});
