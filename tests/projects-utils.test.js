import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyProject,
  computeCategoryCounts,
  computeProgressRatio,
  dedupeDescription,
  filterProjects,
  findActiveProjectIndex,
  formatDisplayUrl,
  parseTechList,
  prioritizeProjects,
  resolveLiveUrl,
} from '../src/client/projects-utils.js';

test('dedupeDescription removes repeated truncated tagline prefixes', () => {
  assert.equal(dedupeDescription('Veloura', 'Veloura'), 'Veloura');
  assert.equal(
    dedupeDescription(
      'Yaadgaar streams weddings live for guests who couldn',
      'Yaadgaar streams weddings live for guests who couldn\'t attend and saves ceremonies forever.',
    ),
    'Yaadgaar streams weddings live for guests who couldn\'t attend and saves ceremonies forever.',
  );
  assert.equal(dedupeDescription('', ''), 'Public repository on GitHub.');
});

test('parseTechList splits middot-separated tech strings cleanly', () => {
  assert.deepEqual(parseTechList('LANGCHAIN · LANGGRAPH · FAISS'), [
    'LANGCHAIN',
    'LANGGRAPH',
    'FAISS',
  ]);
});

test('resolveLiveUrl maps known deployed GitHub projects to their live URLs', () => {
  assert.equal(
    resolveLiveUrl({ title: 'Plant-Scienctist', url: 'https://github.com/routparam12/Plant-Scienctist' }),
    'https://plantscientist.vercel.app/',
  );
  assert.equal(
    resolveLiveUrl({ title: 'PaperShield', url: 'https://github.com/routparam12/PaperShield-AI-Exam-Engine-for-Leak-Proof-Assessments' }),
    'https://paper-shield-ai-exam-engine-for-lea.vercel.app/',
  );
  assert.equal(
    resolveLiveUrl({ title: 'MachineLearning-with-Bittu' }),
    'https://ml-with-bittu.routparamjeet.workers.dev/',
  );
  assert.equal(
    resolveLiveUrl({ title: 'Veloura', url: 'https://github.com/routparam12/Veloura' }),
    null,
  );
});

test('classifyProject assigns accurate categories including live demos, contributor projects, and counts', () => {
  const items = [
    {
      source: 'selected',
      title: 'Dora.ChatBot',
      description: 'Multi-agent RAG pipeline using LangGraph and FAISS',
      tech: ['LANGCHAIN', 'LANGGRAPH', 'FAISS', 'PYTHON'],
    },
    {
      source: 'contributor',
      title: 'Nyay Flow',
      role: 'Backend + Agent orchestration + Answer relevancy check',
      description: 'Voice-first legal drafting platform',
      liveUrl: 'https://nyayflow.in/dashboard',
      tech: ['Backend', 'Agent Orchestration', 'Answer Relevancy Check'],
    },
    {
      source: 'github',
      title: 'Plant-Scienctist',
      isContributor: true,
      description: 'AI plant pathology diagnosis platform',
      tech: ['FASTAPI', 'GEMINI-API'],
      url: 'https://github.com/routparam12/Plant-Scienctist',
    },
    {
      source: 'github',
      title: 'Veloura',
      description: 'TypeScript web app',
      tech: ['TYPESCRIPT'],
    },
  ].map((p) => ({ ...p, categories: classifyProject(p) }));

  const counts = computeCategoryCounts(items);
  assert.equal(counts.all, 4);
  assert.equal(counts.live, 2);
  assert.equal(counts.contributor, 2);
  assert.equal(counts.featured, 1);
  assert.equal(counts['ai-ml'], 3);
  assert.equal(counts.python, 2);
  assert.equal(counts['web-apps'], 3);

  assert.equal(filterProjects(items, 'live').length, 2);
  assert.equal(filterProjects(items, 'contributor').length, 2);
  assert.equal(filterProjects(items, 'featured').length, 1);
  assert.equal(filterProjects(items, 'all').length, 4);
});

test('findActiveProjectIndex picks the project closest to the viewport focal line', () => {
  const metrics = [
    { top: -420, height: 320 },
    { top: -60, height: 320 },
    { top: 290, height: 320 },
    { top: 640, height: 320 },
  ];
  assert.equal(findActiveProjectIndex(metrics, 380, 0), 2);
  assert.equal(findActiveProjectIndex(metrics, 60, 0), 1);
  assert.equal(findActiveProjectIndex([], 380, 0), 0);
});

test('computeProgressRatio scales smoothly between 0 and 1', () => {
  assert.equal(computeProgressRatio(0, 16), 0.0625);
  assert.equal(computeProgressRatio(7, 16), 0.5);
  assert.equal(computeProgressRatio(15, 16), 1);
  assert.equal(computeProgressRatio(0, 0), 0);
});

test('formatDisplayUrl strips protocol cleanly', () => {
  assert.equal(
    formatDisplayUrl('https://github.com/routparam12/Dora.ChatBot'),
    'github.com/routparam12/Dora.ChatBot',
  );
  assert.equal(
    formatDisplayUrl('https://www.plantscientist.vercel.app/'),
    'plantscientist.vercel.app',
  );
});

test('prioritizeProjects puts SurveySenseAI first, live demos next, and preserves every project', () => {
  const input = [
    { id: 'fraud-detection', title: 'Fraud User Detection System', liveUrl: null },
    { id: 'gh-veloura', title: 'Veloura', url: 'https://github.com/routparam12/Veloura', liveUrl: null },
    { id: 'papershield', title: 'PaperShield', liveUrl: 'https://paper-shield-ai-exam-engine-for-lea.vercel.app/' },
    { id: 'dora-chatbot', title: 'SurveySenseAI — Production RAG Assistant', liveUrl: null },
    { id: 'gh-plant', title: 'Plant Scientist', url: 'https://github.com/routparam12/Plant-Scienctist' },
    { id: 'nyay-flow', title: 'Nyay Flow', liveUrl: 'https://nyayflow.in/dashboard' },
    { id: 'gh-prism', title: 'Prism', url: 'https://github.com/routparam12/Prism', liveUrl: null },
  ];

  const ordered = prioritizeProjects(input);
  assert.equal(ordered.length, input.length);
  assert.deepEqual(
    ordered.map((p) => p.id),
    [
      'dora-chatbot',
      'papershield',
      'gh-plant',
      'nyay-flow',
      'fraud-detection',
      'gh-veloura',
      'gh-prism',
    ],
  );
  // Does not mutate input
  assert.equal(input[0].id, 'fraud-detection');
});

test('findActiveIndexInContainer locks top/bottom scroll edges and prefers fully visible cards', async () => {
  const { findActiveIndexInContainer } = await import('../src/client/projects-utils.js');

  // Top edge -> first item
  assert.equal(
    findActiveIndexInContainer(
      [
        { top: 200, height: 180 },
        { top: 392, height: 180 },
        { top: 584, height: 180 },
      ],
      { top: 200, height: 420, scrollTop: 0, scrollHeight: 1600, clientHeight: 420 },
      1,
    ),
    0,
  );

  // Bottom edge -> last item
  assert.equal(
    findActiveIndexInContainer(
      [
        { top: -300, height: 180 },
        { top: 150, height: 180 },
        { top: 430, height: 180 },
      ],
      { top: 200, height: 420, scrollTop: 1180, scrollHeight: 1600, clientHeight: 420 },
      1,
    ),
    2,
  );

  // Mid-scroll: card 0 is clipped at top (top 110 < containerTop 200), card 1 is fully visible (290..470 inside 200..620),
  // card 2 is clipped at bottom (482..662 > 620) -> must choose fully visible card 1
  assert.equal(
    findActiveIndexInContainer(
      [
        { top: 110, height: 170 },
        { top: 290, height: 180 },
        { top: 482, height: 180 },
      ],
      { top: 200, height: 420, scrollTop: 320, scrollHeight: 1600, clientHeight: 420 },
      0,
    ),
    1,
  );

  // Empty metrics -> 0
  assert.equal(
    findActiveIndexInContainer([], { top: 200, height: 420, scrollTop: 100, scrollHeight: 800, clientHeight: 420 }, 0),
    0,
  );
});

