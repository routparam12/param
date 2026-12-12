/**
 * Canonical, single-source-of-truth portfolio data for Paramjeet Rout.
 * Consumed by Agent-Native actions, MCP tools, A2A tasks, and /llms.txt
 * so any external AI agent receives the exact verified facts shown on the site.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CRAFT_CONFIG } from '../client/craft-section.js';
import {
  classifyProject,
  dedupeDescription,
  formatDisplayUrl,
  prioritizeProjects,
  resolveLiveUrl,
} from '../client/projects-utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GENERATED_PROJECTS_PATH = path.resolve(__dirname, '../../data/projects.generated.json');

export const PROFILE = {
  name: 'Paramjeet Rout',
  headline: 'Data Scientist — GenAI & ML Systems',
  experienceSummary:
    'Around 3 years professional work experience with Machine learning, Data science, GenAI, Agentic AI, Backend, and Fraud detection.',
  specialties: [
    'Machine learning',
    'Data science',
    'GenAI',
    'Agentic AI',
    'Backend',
    'Fraud detection',
  ],
  location: 'Gurugram, India',
  bio:
    'I build production GenAI, applied ML, and data systems end to end. My day-to-day work covers modular RAG assistants with LangGraph and PgVector, fraud-detection models tracked in MLflow, and incremental PostgreSQL to Elasticsearch data pipelines.',
  workingStyle:
    'I care about the invisible work: clean data, honest evaluation (precision, recall, faithfulness, RAGAS), and tools people can actually trust. Every prompt, retrieval adjustment, or classifier update is measured against a fixed baseline before shipping.',
  availability:
    'Open to full-time Data Scientist and Generative AI Engineer roles, executive BI & DAX reporting builds, focused technical collaborations, and 1:1 student mentorship / portfolio reviews.',
  education: [
    {
      degree: 'B.Tech, Computer Science & Engineering',
      institution: 'GIET, Bhubaneswar',
      score: 'CGPA 8.4 / 10',
      period: '2020 – 2024',
    },
  ],
  certifications: [
    { name: 'Building with the Claude API', issuer: 'Anthropic Academy', year: '2026' },
    { name: 'Microsoft DP-900: Azure Data Fundamentals', issuer: 'Microsoft', year: '2025' },
    { name: 'Power BI Data Visualization & DAX', issuer: 'Analytics coursework', year: '2024' },
  ],
  links: {
    email: 'routparamjeet@gmail.com',
    mailto: 'mailto:routparamjeet@gmail.com',
    resumePath: '/Paramjeet_rout(01).pdf',
    github: 'https://github.com/routparam12',
    linkedin: 'https://www.linkedin.com/in/paramjeet-rout2026',
    substack: 'https://substack.com/@paramjeetrout',
    x: 'https://x.com/Paramjeet_r',
    writing: 'https://sayhelloworld.co',
  },
};

export const EXPERIENCE = [
  {
    id: 'unimrkt',
    role: 'Generative AI Engineer / Data Analyst',
    organization: 'Unimrkt Response LLP',
    location: 'Gurugram',
    period: 'Oct 2025 – Present',
    employmentType: 'Full-Time · Hybrid',
    current: true,
    metrics: [
      { value: '70%', label: 'Fraud ML Precision' },
      { value: '3-Min', label: 'OLTP → OLAP Sync' },
      { value: '3–5 yrs of data', label: 'Queried without slowing production' },
      { value: 'LangGraph', label: 'Multi-agent RAG in production' },
    ],
    highlights: [
      'Architecting a production RAG chatbot upgrade, replacing static replies with a multi-agent pipeline (LangChain + LangGraph) retrieving from live relational databases and JSON sources via FAISS before response generation.',
      'Delivered a fraud detection system (fuzzy matching + Decision Tree in scikit-learn) achieving 70% precision, tracked via MLflow for experiment versioning and evaluation.',
      'Designed an OLTP-to-OLAP architecture, ingesting PostgreSQL into Elasticsearch via Logstash with 3-minute incremental refresh, enabling 3–5 years of warehouse-scale analysis without impacting production load.',
    ],
    technologies: ['Python', 'LangChain', 'LangGraph', 'FAISS', 'MLflow', 'PostgreSQL', 'Elasticsearch', 'Logstash'],
  },
  {
    id: 'tech-mahindra',
    role: 'Data Scientist Associate',
    organization: 'Tech Mahindra',
    location: 'Ahmedabad',
    period: 'Mar 2024 – May 2025',
    employmentType: 'Full-Time · Enterprise Delivery',
    current: false,
    metrics: [
      { value: '4h → 1h', label: 'XML Compile Time' },
      { value: '30%', label: 'Less Manual BI' },
      { value: '15+ hrs/wk', label: 'Collective Time Saved' },
      { value: '3 LLMs', label: 'Unified Fallback Layer' },
    ],
    highlights: [
      'Integrated OpenAI, Gemini, and Together AI into a unified abstraction layer enabling automatic model fallback and cost-optimized inference.',
      'Automated XML test report processing with Python and PowerShell, cutting compilation time from 4 hours to 1 hour (~15+ hours saved per week collectively).',
      'Reduced manual reporting effort by 30% through optimized DAX measures and star-schema data models in Power BI.',
    ],
    technologies: ['Python', 'FastAPI', 'Gemini API', 'MLflow', 'Streamlit', 'Azure', 'Power BI & DAX'],
  },
  {
    id: 'gssoc-jwoc',
    role: 'Open-Source Project Lead & Student Mentor',
    organization: 'GSSoC & JWoC',
    location: 'Community',
    period: '2023 – 2025',
    employmentType: 'Open Source · Mentorship',
    current: false,
    metrics: [
      { value: '2 Programs', label: 'GSSoC & JWoC Mentor' },
      { value: 'Open-Source AI/ML', label: 'PR & Architecture Reviews' },
      { value: 'Notebooks → Prod', label: 'Deployable Student Builds' },
    ],
    highlights: [
      'Guided student contributors across open-source AI/ML repositories through architecture reviews, Git workflows, and production-ready project execution.',
      'Conducted practical roadmaps, resume reviews, and project feedback helping juniors transition from exploratory notebooks to deployable systems.',
    ],
    technologies: ['Python', 'Git / GitHub', 'scikit-learn', 'FastAPI', 'Docker'],
  },
];

export const FAQ = [
  {
    id: 'hiring',
    category: 'HIRING',
    question: 'What kind of production problems do you work on?',
    answer:
      'Production RAG pipelines, multi-agent AI systems, LLM integrations, OLTP-to-OLAP data pipelines, and applied machine-learning systems, especially where the goal is to turn a slow, manual, or unclear workflow into something measurable and dependable.',
  },
  {
    id: 'technical',
    category: 'TECHNICAL',
    question: 'How do you make AI/RAG systems reliable outside a notebook?',
    answer:
      'Reliability starts before the prompt. I pair clean, incremental data pipelines and grounded retrieval (FAISS / hybrid search) with honest evaluation (precision, recall, RAGAS), multi-model fallback cascades for latency and cost control, and observability via MLflow, LangSmith, and Langfuse so silent regressions never reach users.',
  },
  {
    id: 'mentorship',
    category: 'MENTORSHIP',
    question: 'How can students get 1:1 mentorship or portfolio feedback?',
    answer:
      'I help students and early-career builders structure practical Data Science and GenAI roadmaps, turn notebook prototypes into deployable portfolio projects, and sharpen resumes and technical interviews. Email routparamjeet@gmail.com with your current background and goal.',
  },
  {
    id: 'collaboration',
    category: 'COLLABORATION',
    question: 'How can we work together on roles, consulting, or BI builds?',
    answer:
      'Open to full-time Data Scientist and Generative AI Engineer roles, executive BI and DAX reporting builds, and focused technical collaborations. Email routparamjeet@gmail.com with the problem, context, and outcome you have in mind.',
  },
];

const CURATED_SELECTED_PROJECTS = [
  {
    id: 'dora-chatbot',
    source: 'selected',
    badge: 'SELECTED WORK · 2025',
    title: 'SurveySenseAI — Production RAG Assistant',
    shortTitle: 'SurveySenseAI',
    description:
      'A production Generative AI platform with 9-type persistent memory, multi-agent orchestration via LangGraph, Redis caching, and Azure CI/CD.',
    tech: ['LangChain', 'LangGraph', 'FAISS', 'Redis', 'Azure'],
    url: 'https://github.com/routparam12/Dora.ChatBot',
    liveUrl: null,
    caseStudyPath: '/case-study-surveysense.html',
    metric: '9-Type Persistent Memory',
    highlights: [
      'Multi-agent LangGraph routing across live PostgreSQL & vector indices',
      'FAISS + Redis hybrid recall layer for sub-second memory lookups',
      'Containerized Docker deployment with automated Azure CI/CD pipeline',
    ],
  },
  {
    id: 'papershield',
    source: 'selected',
    isContributor: true,
    badge: 'SELECTED WORK · BACKEND & LLM',
    title: 'PaperShield — Leak-Proof AI Exam Engine',
    shortTitle: 'PaperShield',
    role: 'Backend & LLM Integration',
    description:
      'An AI exam engine that structurally eliminates paper leaks. MCQs are generated dynamically at exam time from syllabus PDFs and never stored.',
    tech: ['LlamaIndex', 'ChromaDB', 'Gemini API', 'FastAPI'],
    url: 'https://github.com/routparam12/PaperShield-AI-Exam-Engine-for-Leak-Proof-Assessments',
    liveUrl: 'https://paper-shield-ai-exam-engine-for-lea.vercel.app/',
    metric: 'Zero Stored Question Banks',
    highlights: [
      'Just-in-time MCQ synthesis directly from verified syllabus PDFs',
      'Role-based admin ingestion with ChromaDB semantic chunking',
      'Deployed live at paper-shield-ai-exam-engine-for-lea.vercel.app',
    ],
  },
  {
    id: 'fraud-detection',
    source: 'selected',
    badge: 'PRODUCTION ML · 2026',
    title: 'Fraud User Detection System',
    shortTitle: 'Fraud Detection',
    description:
      'An end-to-end ML pipeline combining fuzzy matching and Decision Tree classification to flag duplicate and high-risk accounts, tracked with MLflow.',
    tech: ['Scikit-learn', 'Fuzzy Matching', 'MLflow', 'Streamlit'],
    url: 'https://github.com/routparam12/SimilarAccountdetection.ML',
    liveUrl: null,
    caseStudyPath: '/case-study-fraud-detection.html',
    metric: '0.82 PR-AUC (vs 0.61 baseline)',
    highlights: [
      'Phonetic & edit-distance entity resolution across user records',
      'Decision Tree classifier tracked in MLflow across production evaluations',
      'Interactive Streamlit risk monitor for analysts',
    ],
  },
];

const CONTRIBUTOR_PROJECTS = [
  {
    id: 'nyay-flow',
    source: 'contributor',
    isContributor: true,
    badge: 'CONTRIBUTOR · AGENTS & BACKEND',
    title: 'Nyay Flow — Voice-First Legal Drafting Platform',
    shortTitle: 'Nyay Flow',
    role: 'Backend + Agent orchestration + Answer relevancy check',
    description:
      'Voice-first AI legal drafting platform for Indian advocates grounded in BNS and BNSS. Contributed backend services, multi-step agent orchestration, and automated answer relevancy checks.',
    tech: ['Backend', 'Agent Orchestration', 'Answer Relevancy Check', 'LLM Integration'],
    url: 'https://github.com/codervivek5/Nyay-Flow',
    liveUrl: 'https://nyayflow.in/dashboard',
    metric: 'Backend · Agents · Relevancy',
    highlights: [
      'Role: Backend + Agent orchestration + Answer relevancy check',
      'Multi-agent legal drafting orchestration grounded in BNS and BNSS statutes',
      'Answer relevancy verification layer guarding generated legal drafts',
      'Live at nyayflow.in/dashboard',
    ],
  },
  {
    id: 'vasundhara-biofibers',
    source: 'contributor',
    isContributor: true,
    badge: 'CONTRIBUTOR · BACKEND',
    title: 'Vasundhara Biofibers — Sustainable Packaging Platform',
    shortTitle: 'Vasundhara Biofibers',
    role: 'Backend',
    description:
      'IIT Kanpur & IIT BHU incubated sustainable biofiber packaging platform turning agricultural waste into biodegradable packaging. Contributed backend engineering and API services.',
    tech: ['Backend', 'API Services', 'Web Platform'],
    url: null,
    liveUrl: 'https://www.vasundharabiofibers.com/',
    metric: 'Contributor · Backend',
    highlights: [
      'Role: Backend engineering contributor',
      'Production web platform for sustainable agricultural-waste packaging',
      'Live at vasundharabiofibers.com',
    ],
  },
  {
    id: 'vigybag',
    source: 'contributor',
    isContributor: true,
    badge: 'CONTRIBUTOR · BACKEND',
    title: 'VigyBag — Eco-Friendly Marketplace',
    shortTitle: 'VigyBag',
    role: 'Backend',
    description:
      'Sustainable e-commerce marketplace connecting Indian artisans with eco-conscious shoppers. Contributed backend services and server-side workflows.',
    tech: ['Backend', 'Commerce APIs', 'Web Platform'],
    url: null,
    liveUrl: 'https://vigybag.in/',
    metric: 'Contributor · Backend',
    highlights: [
      'Role: Backend engineering contributor',
      'Eco-friendly shopping platform supporting Indian artisans',
      'Live at vigybag.in',
    ],
  },
];

const GITHUB_REPO_CURATION = {
  'plant-scienctist': {
    displayTitle: 'Plant Scientist',
    caseStudyPath: '/case-study-plantscientist.html',
  },
  'live-shadi': { hidden: true },
  plants: { hidden: true },
  'learning-with-bittu': {
    description:
      'Interactive web-based learning sandbox exploring algorithms and ML fundamentals with step-by-step guided visuals.',
  },
};

function sentenceCase(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function loadSyncedGitHubProjects() {
  try {
    const raw = JSON.parse(fs.readFileSync(GENERATED_PROJECTS_PATH, 'utf8'));
    const list = Array.isArray(raw?.projects) ? raw.projects : [];
    return list
      .map((repo, idx) => {
        const rawTitle = String(repo.name || `GitHub Project ${idx + 1}`).trim();
        const repoKey = rawTitle.toLowerCase();
        const curated = GITHUB_REPO_CURATION[repoKey] || {};
        if (curated.hidden) return null;

        const title = curated.displayTitle || rawTitle;
        const rawDesc = dedupeDescription(repo.tagline, repo.description);
        const description =
          curated.description ||
          (rawDesc.toLowerCase() === rawTitle.toLowerCase() || rawDesc.toLowerCase() === 'learning'
            ? `Open-source ${rawTitle} repository. Source code and architecture available on GitHub.`
            : sentenceCase(rawDesc));
        const tech = Array.isArray(repo.technologies) && repo.technologies.length ? repo.technologies : ['GitHub'];
        const url = repo.url || 'https://github.com/routparam12';
        const liveUrl = resolveLiveUrl({ title: rawTitle, shortTitle: rawTitle, url });
        const isPlantScientist = repoKey === 'plant-scienctist';

        return {
          id: `gh-${idx + 1}-${repoKey.replace(/[^a-z0-9]+/g, '-')}`,
          source: 'github',
          isContributor: isPlantScientist,
          role: isPlantScientist ? 'Backend & LLM Integration' : null,
          badge: isPlantScientist
            ? 'CONTRIBUTOR · BACKEND & LLM'
            : liveUrl
              ? `WEB APP · ${String(tech[0]).toUpperCase()}`
              : `NEW FROM GITHUB · ${String(tech[0]).toUpperCase()}`,
          title,
          shortTitle: title,
          description,
          tech,
          url,
          liveUrl,
          caseStudyPath: curated.caseStudyPath || null,
          metric: liveUrl ? 'Interactive Live Preview' : String(tech[0]),
          highlights: [
            ...(isPlantScientist ? ['Role: Backend & LLM Integration'] : []),
            liveUrl ? `Deployed live at ${formatDisplayUrl(liveUrl, rawTitle)}` : 'Open-source repository on GitHub',
            `Primary stack: ${tech.slice(0, 4).join(', ')}`,
          ],
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

let cachedProjects = null;

/**
 * Returns all 17 prioritized projects (SurveySenseAI #1, Live Demos #2-#9, Remaining #10-#17).
 */
export function getAllProjects() {
  if (!cachedProjects) {
    const combined = [
      ...CURATED_SELECTED_PROJECTS,
      ...CONTRIBUTOR_PROJECTS,
      ...loadSyncedGitHubProjects(),
    ];
    cachedProjects = prioritizeProjects(combined).map((project, index) => ({
      rank: index + 1,
      ...project,
      hasLiveDemo: Boolean(project.liveUrl),
      categories: classifyProject(project),
    }));
  }
  return cachedProjects;
}

export function getCraftAndSkills() {
  return {
    pillars: CRAFT_CONFIG.pillars.map((pillar) => ({
      id: pillar.id,
      badge: pillar.badge,
      title: pillar.title,
      plainEnglish: pillar.plainEnglish || pillar.quote || '',
      underTheHood: pillar.underTheHood || pillar.closingBody || '',
      metric: pillar.metricValue ? `${pillar.metricValue} (${pillar.metricCaption || ''})`.trim() : null,
      tags: pillar.tags || [],
    })),
    techStack: CRAFT_CONFIG.techStack.map((group) => ({
      category: group.category,
      count: group.items.length,
      technologies: group.items.map((item) => item.name),
    })),
    totalTechnologies: CRAFT_CONFIG.techStack.reduce((sum, g) => sum + g.items.length, 0),
  };
}

/**
 * Concise Agent-Native discovery dossier served at /llms.txt.
 */
export function renderLlmsTxt(origin = '') {
  const base = origin.replace(/\/$/, '');
  const projects = getAllProjects();
  const topLines = projects.slice(0, 9).map((p) => {
    const live = p.liveUrl ? ` | Live: ${p.liveUrl}` : '';
    const repo = p.url ? ` | GitHub: ${p.url}` : '';
    return `${p.rank}. **${p.title}** — ${p.description}${live}${repo}`;
  });

  return [
    `# ${PROFILE.name} — ${PROFILE.headline}`,
    '',
    `> ${PROFILE.experienceSummary}`,
    '',
    `Location: ${PROFILE.location}`,
    `Email: ${PROFILE.links.email}`,
    `Resume: ${base}${PROFILE.links.resumePath}`,
    `GitHub: ${PROFILE.links.github}`,
    `LinkedIn: ${PROFILE.links.linkedin}`,
    `Substack: ${PROFILE.links.substack}`,
    '',
    '## Agent-Native Cloud Endpoints',
    '',
    'Any AI agent can query exact, verified, structured data from this portfolio using:',
    `- MCP Streamable HTTP Server (JSON-RPC 2.0): POST ${base}/mcp`,
    `- Fetch-first MCP Tool Catalog: GET ${base}/.well-known/mcp.json`,
    `- Direct Tool Call: POST ${base}/mcp/tool/:name`,
    `- A2A Agent Card: GET ${base}/.well-known/agent-card.json`,
    `- A2A JSON-RPC Endpoint: POST ${base}/_agent-native/a2a (alias: POST ${base}/a2a)`,
    `- HTTP Actions List: GET ${base}/actions`,
    `- HTTP Action Invocation: GET or POST ${base}/actions/:name`,
    `- Full Portfolio Dossier: GET ${base}/llms-full.txt`,
    '',
    '### Available Read-Only Actions',
    '- `get-profile` — Bio, headline, location, education, certifications, availability, and links.',
    '- `list-projects` — All 17 prioritized projects (SurveySenseAI #1, then Live Demos, then others). Supports category, liveOnly, and query filters.',
    '- `get-project` — Full details, highlights, role, tech stack, and live/GitHub links for a specific project.',
    '- `get-experience` — Full career history (Unimrkt Response LLP, Tech Mahindra, GSSoC & JWoC) with verified metrics.',
    '- `get-skills` — 4 engineering craft pillars and 63 technologies grouped into 6 domains.',
    '- `get-contact` — Direct email, resume download URL, social channels, and mentorship/hiring instructions.',
    '- `ask-portfolio` — Fact-grounded structured search across profile, projects, experience, skills, and FAQ.',
    '',
    '## Priority Projects (1–9 of 17)',
    ...topLines,
    '',
    `For all ${projects.length} projects, full career history, skills, and FAQ, fetch ${base}/llms-full.txt or invoke the actions above.`,
    '',
  ].join('\n');
}

/**
 * Complete verified portfolio dossier served at /llms-full.txt.
 */
export function renderLlmsFullTxt(origin = '') {
  const base = origin.replace(/\/$/, '');
  const projects = getAllProjects();
  const skills = getCraftAndSkills();

  const expSection = EXPERIENCE.map((role) => {
    const metrics = role.metrics.map((m) => `${m.value} ${m.label}`).join(' · ');
    const bullets = role.highlights.map((h) => `  - ${h}`).join('\n');
    return `### ${role.role} — ${role.organization} (${role.period}, ${role.location})\n- Metrics: ${metrics}\n- Tech: ${role.technologies.join(', ')}\n${bullets}`;
  }).join('\n\n');

  const projSection = projects
    .map((p) => {
      const parts = [
        `### ${String(p.rank).padStart(2, '0')}. ${p.title}`,
        `- Category: ${p.badge}${p.hasLiveDemo ? ' (LIVE DEMO)' : ''}`,
        p.role ? `- Role: ${p.role}` : null,
        `- Summary: ${p.description}`,
        `- Tech: ${(p.tech || []).join(', ')}`,
        p.liveUrl ? `- Live Demo: ${p.liveUrl}` : null,
        p.url ? `- GitHub: ${p.url}` : null,
        p.caseStudyPath ? `- Case Study: ${base}${p.caseStudyPath}` : null,
      ].filter(Boolean);
      return parts.join('\n');
    })
    .join('\n\n');

  const skillsSection = skills.techStack
    .map((g) => `- **${g.category}** (${g.count}): ${g.technologies.join(', ')}`)
    .join('\n');

  const faqSection = FAQ.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n');

  return [
    renderLlmsTxt(origin).trim(),
    '',
    '---',
    '',
    '## Experience',
    expSection,
    '',
    '## Education & Certifications',
    ...PROFILE.education.map((e) => `- ${e.degree}, ${e.institution} (${e.score}, ${e.period})`),
    ...PROFILE.certifications.map((c) => `- ${c.name} — ${c.issuer} (${c.year})`),
    '',
    `## All ${projects.length} Projects (Prioritized Order)`,
    projSection,
    '',
    `## Full Tech Stack (${skills.totalTechnologies} Technologies)`,
    skillsSection,
    '',
    '## Frequently Asked Questions',
    faqSection,
    '',
  ].join('\n');
}
