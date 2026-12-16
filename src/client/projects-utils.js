/**
 * Pure utilities for normalizing, classifying, filtering, and scroll-syncing
 * portfolio projects across curated Selected Work and synced GitHub repositories.
 */

export const CATEGORY_ORDER = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live Demos' },
  { id: 'contributor', label: 'Contributor' },
  { id: 'featured', label: 'Selected' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'python', label: 'Python' },
  { id: 'web-apps', label: 'Web & Apps' },
];

/**
 * Known live deployment URLs for public GitHub and curated projects.
 */
export const LIVE_PROJECT_URLS = {
  papershield: 'https://paper-shield-ai-exam-engine-for-lea.vercel.app/',
  'papershield-ai-exam-engine-for-leak-proof-assessments':
    'https://paper-shield-ai-exam-engine-for-lea.vercel.app/',
  'plant-scienctist': 'https://plantscientist.vercel.app/',
  'nyay-flow': 'https://nyayflow.in/dashboard',
  'machinelearning-with-bittu': 'https://ml-with-bittu.routparamjeet.workers.dev/',
  'searching-sorting': 'https://searching-sorting.routparamjeet.workers.dev/hi/',
};

/**
 * Resolves a project's live deployment URL if one exists.
 */
export function resolveLiveUrl(project) {
  if (project?.liveUrl && /^https?:\/\//i.test(project.liveUrl)) {
    return project.liveUrl;
  }
  const slug = String(project?.shortTitle || project?.title || '')
    .trim()
    .toLowerCase();
  if (slug && LIVE_PROJECT_URLS[slug]) {
    return LIVE_PROJECT_URLS[slug];
  }
  const urlMatch = String(project?.url || '').match(/github\.com\/[^/]+\/([^/?#]+)/i);
  if (urlMatch) {
    const repoKey = urlMatch[1].toLowerCase();
    if (LIVE_PROJECT_URLS[repoKey]) {
      return LIVE_PROJECT_URLS[repoKey];
    }
  }
  return null;
}

/**
 * Deduplicates near-identical tagline + description text produced by GitHub README fallbacks.
 */
export function dedupeDescription(tagline, description) {
  const cleanTagline = String(tagline || '').replace(/\s+/g, ' ').trim();
  const cleanDesc = String(description || '').replace(/\s+/g, ' ').trim();

  if (!cleanDesc) return cleanTagline || 'Public repository on GitHub.';
  if (!cleanTagline) return cleanDesc;

  const normTag = cleanTagline.toLowerCase().replace(/[.\u2026]+$/, '');
  const normDesc = cleanDesc.toLowerCase();

  if (normDesc === normTag || normDesc.startsWith(normTag)) {
    return cleanDesc;
  }
  if (normTag.startsWith(normDesc)) {
    return cleanTagline;
  }
  return cleanDesc;
}

/**
 * Normalizes a tech string ("LANGCHAIN · FAISS · REDIS") into clean individual tokens.
 */
export function parseTechList(techInput) {
  if (Array.isArray(techInput)) {
    return techInput.map((item) => String(item || '').trim()).filter(Boolean);
  }
  return String(techInput || '')
    .split(/[·•,|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Assigns filter categories to a project based on its source, live URL, role, technologies, and summary.
 */
export function classifyProject(project) {
  const categories = new Set(['all']);
  if (project.source === 'selected') {
    categories.add('featured');
  }
  if (
    project.source === 'contributor' ||
    project.isContributor === true ||
    /\bcontributor\b/i.test(String(project.role || ''))
  ) {
    categories.add('contributor');
  }
  if (resolveLiveUrl(project)) {
    categories.add('live');
  }

  const haystack = [
    project.title,
    project.description,
    project.kicker,
    project.role,
    ...(project.tech || []),
  ]
    .join(' ')
    .toLowerCase();

  if (
    /\b(rag|llm|genai|ai|ml|agent|orchestration|relevancy|langchain|langgraph|llamaindex|faiss|chromadb|gemini|scikit|mlflow|machine-learning|classification|regression|face|detection|opencv|yolo|pathology|fine-tuning)\b/.test(
      haystack,
    )
  ) {
    categories.add('ai-ml');
  }

  if (/\b(python|fastapi|streamlit|scikit-learn|mlflow|opencv)\b/.test(haystack)) {
    categories.add('python');
  }

  if (
    /\b(typescript|javascript|kotlin|astro|html|css|react|web|mobile|wedding|album|sorting|searching|github project|platform|commerce|packaging|legal|dashboard)\b/.test(
      haystack,
    )
  ) {
    categories.add('web-apps');
  }

  return Array.from(categories);
}

/**
 * Computes item counts for each category tab.
 */
export function computeCategoryCounts(projects) {
  const counts = {};
  for (const cat of CATEGORY_ORDER) {
    counts[cat.id] = 0;
  }

  for (const project of projects) {
    const cats = project.categories || classifyProject(project);
    for (const catId of cats) {
      if (catId in counts) {
        counts[catId] += 1;
      }
    }
  }
  return counts;
}

/**
 * Identifies the flagship SurveySenseAI project that should always appear first.
 */
export function isSurveySenseProject(project) {
  if (!project) return false;
  if (project.id === 'dora-chatbot') return true;
  const label = `${project.title || ''} ${project.shortTitle || ''}`;
  return /surveysenseai/i.test(label);
}

/**
 * Orders projects without removing any item:
 * 1. SurveySenseAI (Project 01)
 * 2. Projects with a live demo URL (preserving relative order)
 * 3. All remaining projects (preserving relative order)
 */
export function prioritizeProjects(projects) {
  if (!Array.isArray(projects) || projects.length <= 1) {
    return Array.isArray(projects) ? [...projects] : [];
  }

  return projects
    .map((project, originalIndex) => {
      let tier = 2;
      if (isSurveySenseProject(project)) {
        tier = 0;
      } else if (resolveLiveUrl(project)) {
        tier = 1;
      }
      return { project, tier, originalIndex };
    })
    .sort((a, b) => (a.tier !== b.tier ? a.tier - b.tier : a.originalIndex - b.originalIndex))
    .map((entry) => entry.project);
}

/**
 * Filters projects by category id ('all' returns every project).
 */
export function filterProjects(projects, categoryId) {
  if (!categoryId || categoryId === 'all') {
    return projects;
  }
  return projects.filter((project) => {
    const cats = project.categories || classifyProject(project);
    return cats.includes(categoryId);
  });
}

/**
 * Picks the project index whose focal point is closest to the viewport focal line.
 * Each itemMetric has `{ top, height }`.
 */
export function findActiveProjectIndex(itemMetrics, focalY, fallbackIndex = 0) {
  if (!Array.isArray(itemMetrics) || itemMetrics.length === 0) {
    return 0;
  }

  let bestIdx = Math.max(0, Math.min(itemMetrics.length - 1, fallbackIndex));
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < itemMetrics.length; i += 1) {
    const { top, height } = itemMetrics[i];
    const anchorY = top + Math.min(height * 0.42, 130);
    const distance = Math.abs(anchorY - focalY);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIdx = i;
    }
  }

  return bestIdx;
}

/**
 * Picks the active project index inside a scrollable project list container.
 * Guarantees top/bottom scroll edges map to the first/last cards and prefers
 * cards that are completely visible inside the container viewport.
 *
 * @param {Array<{ top: number, height: number }>} itemMetrics
 * @param {{ top: number, height: number, scrollTop: number, scrollHeight: number, clientHeight: number }} containerMetrics
 * @param {number} [fallbackIndex=0]
 */
export function findActiveIndexInContainer(itemMetrics, containerMetrics, fallbackIndex = 0) {
  if (!Array.isArray(itemMetrics) || itemMetrics.length === 0) {
    return 0;
  }

  const { top: containerTop, height: containerHeight, scrollTop, scrollHeight, clientHeight } =
    containerMetrics;

  if (scrollTop <= 2) {
    return 0;
  }

  if (scrollHeight > clientHeight + 2 && scrollTop + clientHeight >= scrollHeight - 2) {
    return itemMetrics.length - 1;
  }

  const containerBottom = containerTop + containerHeight;
  const focalY = containerTop + containerHeight * 0.36;

  let bestVisibleIdx = -1;
  let bestVisibleDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < itemMetrics.length; i += 1) {
    const { top, height } = itemMetrics[i];
    const bottom = top + height;
    const isFullyVisible = top >= containerTop - 2 && bottom <= containerBottom + 2;
    if (isFullyVisible) {
      const anchorY = top + height * 0.42;
      const distance = Math.abs(anchorY - focalY);
      if (distance < bestVisibleDistance) {
        bestVisibleDistance = distance;
        bestVisibleIdx = i;
      }
    }
  }

  if (bestVisibleIdx !== -1) {
    return bestVisibleIdx;
  }

  return findActiveProjectIndex(itemMetrics, focalY, fallbackIndex);
}

/**
 * Computes progress scale ratio (0..1) for the stage caption bar.
 */
export function computeProgressRatio(activeIndex, totalCount) {
  if (!totalCount || totalCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(totalCount - 1, activeIndex));
  return Number(((clamped + 1) / totalCount).toFixed(4));
}

/**
 * Formats a GitHub or live project URL into a crisp browser address bar label.
 */
export function formatDisplayUrl(rawUrl, fallbackSlug = 'project') {
  try {
    const parsed = new URL(rawUrl);
    const cleanedHost = parsed.host.replace(/^www\./i, '');
    const cleanedPath = parsed.pathname.replace(/\/$/, '');
    return `${cleanedHost}${cleanedPath}`;
  } catch {
    return `github.com/routparam12/${fallbackSlug}`;
  }
}
