import {
  CATEGORY_ORDER,
  classifyProject,
  computeCategoryCounts,
  computeProgressRatio,
  dedupeDescription,
  filterProjects,
  findActiveIndexInContainer,
  findActiveProjectIndex,
  formatDisplayUrl,
  parseTechList,
  prioritizeProjects,
  resolveLiveUrl,
} from './projects-utils.js';
import { pickSpriteForProject } from './claude-sprites.js';

const HIDDEN_FILTER_CATEGORIES = new Set(['python', 'contributor']);
const SHOW_FILTER_COUNTS = false;

const CURATED_SELECTED_PROJECTS = [
  {
    id: 'dora-chatbot',
    source: 'selected',
    badge: 'SELECTED WORK · 2025',
    shortLabel: 'SELECTED WORK',
    title: 'SurveySenseAI — Production RAG Assistant',
    shortTitle: 'SurveySenseAI',
    description:
      'A production Generative AI platform with 9-type persistent memory, multi-agent orchestration via LangGraph, Redis caching, and Azure CI/CD.',
    tech: ['LangChain', 'LangGraph', 'FAISS', 'Redis', 'Azure'],
    url: 'https://github.com/routparam12/Dora.ChatBot',
    liveUrl: null,
    visualKind: 'rag',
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
    shortLabel: 'BACKEND & LLM',
    title: 'PaperShield — Leak-Proof AI Exam Engine',
    shortTitle: 'PaperShield',
    role: 'Backend & LLM Integration',
    description:
      'An AI exam engine that structurally eliminates paper leaks. MCQs are generated dynamically at exam time from syllabus PDFs and never stored.',
    tech: ['LlamaIndex', 'ChromaDB', 'Gemini API', 'FastAPI'],
    url: 'https://github.com/routparam12/PaperShield-AI-Exam-Engine-for-Leak-Proof-Assessments',
    liveUrl: 'https://paper-shield-ai-exam-engine-for-lea.vercel.app/',
    embeddable: true,
    visualKind: 'exam',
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
    shortLabel: 'PRODUCTION ML',
    title: 'Fraud User Detection System',
    shortTitle: 'Fraud Detection',
    description:
      'An end-to-end ML pipeline combining fuzzy matching and Decision Tree classification to flag duplicate and high-risk accounts, tracked with MLflow.',
    tech: ['Scikit-learn', 'Fuzzy Matching', 'MLflow', 'Streamlit'],
    url: 'https://github.com/routparam12/SimilarAccountdetection.ML',
    liveUrl: null,
    visualKind: 'ml',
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
    shortLabel: 'CONTRIBUTOR · AGENTS',
    title: 'Nyay Flow — Voice-First Legal Drafting Platform',
    shortTitle: 'Nyay Flow',
    role: 'Backend + Agent orchestration + Answer relevancy check',
    description:
      'Voice-first AI legal drafting platform for Indian advocates grounded in BNS and BNSS. Contributed backend services, multi-step agent orchestration, and automated answer relevancy checks.',
    tech: ['Backend', 'Agent Orchestration', 'Answer Relevancy Check', 'LLM Integration'],
    url: 'https://github.com/codervivek5/Nyay-Flow',
    liveUrl: 'https://nyayflow.in/dashboard',
    embeddable: false,
    previewImage: 'public/assets/projects/nyayflow-live.png',
    visualKind: 'rag',
    metric: 'Backend · Agents · Relevancy',
    highlights: [
      'Role: Backend + Agent orchestration + Answer relevancy check',
      'Multi-agent legal drafting orchestration grounded in BNS and BNSS statutes',
      'Answer relevancy verification layer guarding generated legal drafts',
      'Live at nyayflow.in/dashboard · Repo: github.com/codervivek5/Nyay-Flow',
    ],
  },
  {
    id: 'vasundhara-biofibers',
    source: 'contributor',
    isContributor: true,
    badge: 'CONTRIBUTOR · BACKEND',
    shortLabel: 'CONTRIBUTOR · BACKEND',
    title: 'Vasundhara Biofibers — Sustainable Packaging Platform',
    shortTitle: 'Vasundhara Biofibers',
    role: 'Backend',
    description:
      'IIT Kanpur & IIT BHU incubated sustainable biofiber packaging platform turning agricultural waste into biodegradable packaging. Contributed backend engineering and API services.',
    tech: ['Backend', 'API Services', 'Web Platform'],
    url: null,
    liveUrl: 'https://www.vasundharabiofibers.com/',
    embeddable: false,
    previewImage: 'public/assets/projects/vasundhara-live.png',
    visualKind: 'api',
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
    shortLabel: 'CONTRIBUTOR · BACKEND',
    title: 'VigyBag — Eco-Friendly Marketplace',
    shortTitle: 'VigyBag',
    role: 'Backend',
    description:
      'Sustainable e-commerce marketplace connecting Indian artisans with eco-conscious shoppers. Contributed backend services and server-side workflows.',
    tech: ['Backend', 'Commerce APIs', 'Web Platform'],
    url: null,
    liveUrl: 'https://vigybag.in/',
    embeddable: false,
    previewImage: 'public/assets/projects/vigybag-live.png',
    visualKind: 'api',
    metric: 'Contributor · Backend',
    highlights: [
      'Role: Backend engineering contributor',
      'Eco-friendly shopping platform supporting Indian artisans',
      'Live at vigybag.in',
    ],
  },
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickVisualKind(title, tech, description) {
  const text = `${title} ${tech.join(' ')} ${description}`.toLowerCase();
  if (/\b(wedding|ceremony|album|yaadgaar|shadi)\b/.test(text)) return 'stream';
  if (/\b(face|opencv|yolo|detection|attendance)\b/.test(text)) return 'vision';
  if (/\b(plant|pathology|agronomy)\b/.test(text)) return 'bio';
  if (/\b(fine-tuning|prism|ml|machine-learning|sorting|searching|classification)\b/.test(text)) return 'algo';
  if (/\b(python|fastapi|backend|api)\b/.test(text)) return 'api';
  return 'web';
}

/**
 * Curation layer for auto-synced GitHub repositories:
 * - Fixes spelling typos in display titles while preserving real repository URLs.
 * - Filters out empty placeholder repos that lack a real README summary.
 */
const GITHUB_REPO_CURATION = {
  'plant-scienctist': {
    displayTitle: 'Plant Scientist',
  },
  'live-shadi': {
    hidden: true,
  },
  plants: {
    hidden: true,
  },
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

function readSyncedGitHubProjects(container) {
  if (!container) return [];
  const cards = Array.from(container.querySelectorAll('.generated-project-card'));

  return cards
    .map((card, idx) => {
      const rawTitle = card.querySelector('h3')?.textContent?.trim() || `GitHub Project ${idx + 1}`;
      const repoKey = rawTitle.toLowerCase();
      const curated = GITHUB_REPO_CURATION[repoKey] || {};
      if (curated.hidden) return null;

      const title = curated.displayTitle || rawTitle;
      const tagline = card.querySelector('.generated-project-tagline')?.textContent?.trim() || '';
      const paragraphs = Array.from(card.querySelectorAll('p')).filter(
        (p) =>
          !p.classList.contains('generated-project-index') &&
          !p.classList.contains('generated-project-tagline') &&
          !p.classList.contains('generated-project-tech'),
      );
      const bodyDesc = paragraphs[0]?.textContent?.trim() || '';
      const rawDescription = dedupeDescription(tagline, bodyDesc);
      const description =
        curated.description ||
        (rawDescription.toLowerCase() === rawTitle.toLowerCase() || rawDescription.toLowerCase() === 'learning'
          ? `Open-source ${rawTitle} repository. Source code and architecture available on GitHub.`
          : sentenceCase(rawDescription));
      const techText = card.querySelector('.generated-project-tech')?.textContent?.trim() || 'GITHUB PROJECT';
      const tech = parseTechList(techText).map((token) =>
        token.length <= 4 ? token.toUpperCase() : token.charAt(0).toUpperCase() + token.slice(1).toLowerCase(),
      );
      const url = card.querySelector('a.project-link')?.getAttribute('href') || 'https://github.com/routparam12';
      const primaryTech = tech[0] || 'GitHub';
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
            ? `WEB APP · ${primaryTech.toUpperCase()}`
            : `NEW FROM GITHUB · ${primaryTech.toUpperCase()}`,
        shortLabel: isPlantScientist
          ? 'CONTRIBUTOR · BACKEND'
          : liveUrl
            ? 'WEB APP'
            : 'NEW FROM GITHUB',
        title,
        shortTitle: title,
        description,
        tech,
        url,
        liveUrl,
        embeddable: Boolean(liveUrl),
        visualKind: pickVisualKind(title, tech, description),
        metric: liveUrl ? 'Interactive Live Preview' : primaryTech,
        highlights: [
          ...(isPlantScientist ? ['Role: Backend & LLM Integration'] : []),
          liveUrl ? `Deployed live at ${formatDisplayUrl(liveUrl, rawTitle)}` : 'Open-source repository on GitHub',
          `Primary stack: ${tech.slice(0, 4).join(', ')}`,
        ],
      };
    })
    .filter(Boolean);
}

function renderRichMockup(project) {
  const tagsMarkup = (project.tech || [])
    .slice(0, 5)
    .map((t) => `<span class="ps-art-tag">${escapeHtml(t)}</span>`)
    .join('');

  const oneLineDesc = String(project.description || '').split(/(?<=[.!?])\s+/)[0] || project.description || '';
  const targetUrl = project.liveUrl || project.url;
  const displayUrl = targetUrl ? formatDisplayUrl(targetUrl, project.shortTitle) : '';

  const spriteKey = pickSpriteForProject(project);
  const spriteTone = spriteKey === 'nodes' ? 'warm' : spriteKey === 'sphere' ? 'cyan' : 'ink';

  return `
    <div class="ps-stage-canvas ps-clean-preview-card">
      <div class="ps-clean-card-head">
        <span class="ps-clean-kicker">${escapeHtml(project.shortLabel || 'Project')}</span>
        <div class="ps-clean-card-head-right">
          ${project.metric ? `<span class="ps-canvas-pill">${escapeHtml(project.metric)}</span>` : ''}
          <span class="claude-sprite claude-sprite-${spriteTone} ps-preview-sprite" data-claude-sprite="${spriteKey}" aria-hidden="true"></span>
        </div>
      </div>
      <div class="ps-clean-card-body">
        <h4 class="ps-clean-title">${escapeHtml(project.title)}</h4>
        <p class="ps-clean-desc">${escapeHtml(oneLineDesc)}</p>
        ${displayUrl ? `<p class="ps-clean-url">${escapeHtml(displayUrl)}</p>` : ''}
      </div>
      <div class="ps-canvas-footer">
        <div class="ps-art-tags">${tagsMarkup}</div>
      </div>
    </div>
  `;
}

function initProjectShowcase() {
  const root = document.querySelector('#projects-showcase');
  const sourceContainer = document.querySelector('#github-projects-source');
  if (!root || !sourceContainer) return;

  const githubProjects = readSyncedGitHubProjects(sourceContainer);
  const allProjects = prioritizeProjects([
    ...CURATED_SELECTED_PROJECTS,
    ...CONTRIBUTOR_PROJECTS,
    ...githubProjects,
  ]).map((project) => ({
    ...project,
    categories: classifyProject(project),
  }));

  const countBadge = root.querySelector('#ps-total-count');
  const filterBar = root.querySelector('#ps-filters');
  const stageGrid = root.querySelector('.ps-stage-grid');
  const listContainer = root.querySelector('#ps-list');
  const slidesContainer = root.querySelector('#ps-slides');
  const stageUrlLink = root.querySelector('#ps-browser-url');
  const stageUrlText = root.querySelector('#ps-browser-url-text');
  const stageMeta = root.querySelector('#ps-stage-meta');
  const stageCounter = root.querySelector('#ps-stage-counter');
  const stageOpenLink = root.querySelector('#ps-stage-open');
  const stageProgressFill = root.querySelector('#ps-progress-fill');

  // Details dialog elements
  const detailDialog = root.querySelector('#ps-detail-dialog');
  const dialogKicker = root.querySelector('#ps-dialog-kicker');
  const dialogTitle = root.querySelector('#ps-dialog-title');
  const dialogDesc = root.querySelector('#ps-dialog-desc');
  const dialogHighlights = root.querySelector('#ps-dialog-highlights');
  const dialogTech = root.querySelector('#ps-dialog-tech');
  const dialogActions = root.querySelector('#ps-dialog-actions');
  const dialogClose = root.querySelector('#ps-dialog-close');

  if (!filterBar || !listContainer || !slidesContainer) return;

  let activeCategory = 'all';
  let filteredProjects = filterProjects(allProjects, activeCategory);
  let visibleProjects = filteredProjects;
  let scrollIndex = 0;
  let hoverIndex = null;
  let activeIndex = 0;

  const counts = computeCategoryCounts(allProjects);

  function recomputeVisibleProjects() {
    filteredProjects = filterProjects(allProjects, activeCategory);
    visibleProjects = filteredProjects;
    if (countBadge) {
      const total = filteredProjects.length;
      countBadge.textContent = `${total} ${total === 1 ? 'project' : 'projects'}`;
    }
  }

  function renderFilters() {
    filterBar.innerHTML = CATEGORY_ORDER.filter((cat) => cat.id === 'all' || counts[cat.id] > 0)
      .map((cat) => {
        const isActive = cat.id === activeCategory;
        const isHidden = HIDDEN_FILTER_CATEGORIES.has(cat.id);
        return `
          <button
            type="button"
            class="ps-filter-btn${isActive ? ' is-active' : ''}${isHidden ? ' is-hidden-filter' : ''}"
            data-category="${escapeHtml(cat.id)}"
            aria-pressed="${isActive}"${isHidden ? ' hidden' : ''}
          >
            <span>${escapeHtml(cat.label)}</span>
            <span class="ps-filter-count${SHOW_FILTER_COUNTS ? '' : ' is-hidden-count'}"${SHOW_FILTER_COUNTS ? '' : ' hidden'}>${counts[cat.id]}</span>
          </button>
        `;
      })
      .join('');
  }

  /**
   * Builds empty slide shells for the current filtered list.
   * Individual slide contents (and live iframes) are loaded on demand when a slide becomes active!
   */
  function renderSlidesShell() {
    slidesContainer.innerHTML = visibleProjects
      .map(
        (project, idx) => `
          <div
            class="ps-slide${idx === activeIndex ? ' is-on' : ''}"
            data-slide-index="${idx}"
            data-loaded="false"
            aria-hidden="${idx === activeIndex ? 'false' : 'true'}"
          ></div>
        `,
      )
      .join('');
  }

  /**
   * Loads the current project's preview inside its slide slot right when the user reaches it.
   * Live deployed web apps load inside a scaled desktop iframe with a clean loading shimmer + poster fallback.
   */
  function ensureSlideLoaded(idx) {
    const slide = slidesContainer.querySelector(`.ps-slide[data-slide-index="${idx}"]`);
    const project = visibleProjects[idx];
    if (!slide || !project) return;

    // Deployed site that restricts third-party iframe framing (X-Frame-Options / CSP frame-ancestors):
    // render clean edge-to-edge capture naturally inside the MacBook screen with zero floating status bars.
    if (project.liveUrl && project.embeddable === false && project.previewImage) {
      if (slide.dataset.loaded === 'snapshot') return;
      slide.dataset.loaded = 'snapshot';
      slide.innerHTML = `
        <a
          class="ps-live-snapshot"
          href="${escapeHtml(project.liveUrl)}"
          target="_blank"
          rel="noreferrer"
          aria-label="Open ${escapeHtml(project.title)} in a new tab"
        >
          <div class="ps-live-fallback">${renderRichMockup(project)}</div>
          <img
            class="ps-snapshot-img"
            src="${escapeHtml(project.previewImage)}"
            alt="Preview of ${escapeHtml(project.title)} running in Safari"
            loading="eager"
            referrerpolicy="no-referrer"
          >
        </a>
      `;
      const img = slide.querySelector('.ps-snapshot-img');
      if (img) {
        img.addEventListener(
          'error',
          () => {
            img.hidden = true;
          },
          { once: true },
        );
      }
      return;
    }

    // For embeddable web-app slides, mount fresh if not currently mounted
    if (project.liveUrl && project.embeddable !== false) {
      if (slide.dataset.loaded === 'live') return;
      slide.dataset.loaded = 'live';
      slide.innerHTML = `
        <div class="ps-live-stage is-loading">
          <div class="ps-live-fallback">${renderRichMockup(project)}</div>
          <div class="ps-live-loader" aria-hidden="true">
            <span class="ps-loader-spinner"></span>
            <span>Opening page…</span>
          </div>
          <div class="ps-iframe-scaler">
            <iframe
              class="ps-live-iframe"
              src="${escapeHtml(project.liveUrl)}"
              title="Live preview of ${escapeHtml(project.title)}"
              loading="eager"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerpolicy="no-referrer"
            ></iframe>
          </div>
        </div>
      `;

      const liveStage = slide.querySelector('.ps-live-stage');
      const iframe = slide.querySelector('.ps-live-iframe');
      if (iframe && liveStage) {
        const settleTimer = window.setTimeout(() => {
          liveStage.classList.remove('is-loading');
          liveStage.classList.add('is-ready');
        }, 5000);
        iframe.addEventListener(
          'load',
          () => {
            window.clearTimeout(settleTimer);
            liveStage.classList.remove('is-loading');
            liveStage.classList.add('is-ready');
          },
          { once: true },
        );
      }
      return;
    }

    if (slide.dataset.loaded === 'true') return;
    slide.dataset.loaded = 'true';
    slide.innerHTML = renderRichMockup(project);
  }

  /**
   * Unloads iframes on far-away inactive slides so scrolling across many projects stays lightweight.
   */
  function cleanupDistantIframes(currentIdx) {
    const slides = slidesContainer.querySelectorAll('.ps-slide[data-loaded="live"]');
    slides.forEach((slide) => {
      const sIdx = Number(slide.dataset.slideIndex);
      if (Math.abs(sIdx - currentIdx) > 1) {
        const proj = visibleProjects[sIdx];
        slide.dataset.loaded = 'false';
        slide.innerHTML = proj ? renderRichMockup(proj) : '';
      }
    });
  }

  function updateStage(index) {
    if (!visibleProjects.length) return;
    const clampedIndex = Math.max(0, Math.min(visibleProjects.length - 1, index));
    activeIndex = clampedIndex;
    const project = visibleProjects[clampedIndex];
    const targetUrl = project.liveUrl || project.url;

    // Load active project preview on demand
    ensureSlideLoaded(clampedIndex);
    cleanupDistantIframes(clampedIndex);

    // Crossfade slides (Ritesh-style opacity + subtle scale settle)
    const slides = slidesContainer.querySelectorAll('.ps-slide');
    slides.forEach((slide, idx) => {
      const isCurrent = idx === clampedIndex;
      slide.classList.toggle('is-on', isCurrent);
      slide.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
    });

    const browserFrame = root.querySelector('#ps-browser-frame');
    const hasWorkingUrl = Boolean(targetUrl && /^https?:\/\//i.test(targetUrl));
    const hasLiveVisual = Boolean(project.liveUrl);

    if (browserFrame) {
      browserFrame.classList.toggle('is-no-url', !hasWorkingUrl);
      browserFrame.classList.toggle('is-card-only', !hasLiveVisual);
    }

    if (stageUrlLink && stageUrlText && hasWorkingUrl) {
      stageUrlText.textContent = formatDisplayUrl(targetUrl, project.shortTitle);
      stageUrlLink.setAttribute('href', targetUrl);
    }

    if (stageOpenLink && hasWorkingUrl) {
      stageOpenLink.setAttribute('href', targetUrl);
      stageOpenLink.setAttribute('aria-label', `Open ${project.title} in new tab`);
    }

    if (stageMeta) {
      stageMeta.textContent = project.liveUrl ? 'LIVE DEMO' : project.shortLabel;
    }

    if (stageCounter) {
      const currentNum = String(clampedIndex + 1).padStart(2, '0');
      const totalNum = String(filteredProjects.length).padStart(2, '0');
      stageCounter.innerHTML = `<b>${currentNum}</b> / ${totalNum}`;
    }

    if (stageProgressFill) {
      const ratio = computeProgressRatio(clampedIndex, filteredProjects.length);
      stageProgressFill.style.transform = `scaleX(${ratio})`;
    }

    const items = listContainer.querySelectorAll('.ps-item');
    items.forEach((item, idx) => {
      const isCurrent = idx === clampedIndex;
      item.classList.toggle('is-active', isCurrent);
      item.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });
  }

  function openProjectDialog(project) {
    if (!detailDialog || !project) return;
    if (dialogKicker) dialogKicker.textContent = project.badge;
    if (dialogTitle) dialogTitle.textContent = project.title;
    if (dialogDesc) dialogDesc.textContent = project.description;

    if (dialogHighlights) {
      const list = project.highlights && project.highlights.length ? project.highlights : [];
      dialogHighlights.innerHTML = list.length
        ? `<ul>${list.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
        : '';
    }

    if (dialogTech) {
      dialogTech.innerHTML = (project.tech || [])
        .map((t) => `<span class="ps-art-tag">${escapeHtml(t)}</span>`)
        .join('');
    }

    if (dialogActions) {
      const liveBtn = project.liveUrl
        ? `<a class="ps-btn-primary" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noreferrer"><span class="ps-btn-dot is-live" aria-hidden="true"></span><span>Live demo</span><span aria-hidden="true">↗</span></a>`
        : '';
      const repoBtn = project.url
        ? `<a class="${project.liveUrl ? 'ps-btn-secondary' : 'ps-btn-primary'}" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">${project.liveUrl ? '' : '<span class="ps-btn-dot" aria-hidden="true"></span>'}<span>View on GitHub</span><span aria-hidden="true">↗</span></a>`
        : '';
      dialogActions.innerHTML = `${liveBtn}${repoBtn}`;
    }

    if (typeof detailDialog.showModal === 'function') {
      detailDialog.showModal();
    } else {
      detailDialog.setAttribute('open', '');
    }
  }

  function renderList() {
    const itemsMarkup = visibleProjects
      .map((project, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const techList = project.tech || [];
        const techDisplay =
          techList.length > 5
            ? `${escapeHtml(techList.slice(0, 5).join(' · '))} <span class="ps-tech-more">+${techList.length - 5}</span>`
            : escapeHtml(techList.join(' · '));
        const isCurrent = idx === activeIndex;
        const roleMarkup = project.role
          ? `<p class="ps-item-role"><span class="ps-role-tag">ROLE</span><span>${escapeHtml(project.role)}</span></p>`
          : '';
        const liveChip = project.liveUrl
          ? `<span class="ps-live-inline"><i class="ps-live-dot" aria-hidden="true"></i>LIVE DEMO</span>`
          : '';
        const liveLink = project.liveUrl
          ? `<a class="ps-btn-primary" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noreferrer"><span class="ps-btn-dot is-live" aria-hidden="true"></span><span>Live demo</span><span aria-hidden="true">↗</span></a>`
          : '';
        const githubLink = project.url
          ? `<a class="${project.liveUrl ? 'ps-btn-secondary ps-text-link' : 'ps-btn-primary'}" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">${project.liveUrl ? '' : '<span class="ps-btn-dot" aria-hidden="true"></span>'}<span>${project.liveUrl ? 'GitHub' : 'View on GitHub'}</span><span aria-hidden="true">↗</span></a>`
          : '';
        return `
          <article class="ps-item${isCurrent ? ' is-active' : ''}" data-index="${idx}" aria-current="${isCurrent ? 'true' : 'false'}">
            <div class="ps-num">${num}</div>

            <div class="ps-item-body">
              <p class="ps-item-kicker">
                <span>${escapeHtml(project.badge)}</span>
                ${liveChip}
              </p>
              <h3 class="ps-item-title">
                <button type="button" class="ps-title-trigger" data-select-index="${idx}">
                  ${escapeHtml(project.title)}
                </button>
              </h3>
              ${roleMarkup}
              <p class="ps-item-desc">${escapeHtml(project.description)}</p>
              <p class="ps-item-tech">${techDisplay}</p>
              <div class="ps-item-actions">
                ${liveLink}
                ${githubLink}
                <button type="button" class="ps-btn-secondary" data-detail-index="${idx}">
                  <span>Case study</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    listContainer.innerHTML = itemsMarkup;
  }

  function isListScrollContainer() {
    const overflowY = window.getComputedStyle(listContainer).overflowY;
    return overflowY === 'auto' || overflowY === 'scroll';
  }

  function prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function ensureItemVisibleInList(item) {
    if (!item) return;
    const scrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (isListScrollContainer()) {
      const listRect = listContainer.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const padding = 6;
      if (itemRect.top < listRect.top + padding) {
        const delta = itemRect.top - (listRect.top + padding);
        listContainer.scrollTo({
          top: Math.max(0, listContainer.scrollTop + delta),
          behavior: scrollBehavior,
        });
      } else if (itemRect.bottom > listRect.bottom - padding) {
        const delta = itemRect.bottom - (listRect.bottom - padding);
        listContainer.scrollTo({
          top: listContainer.scrollTop + delta,
          behavior: scrollBehavior,
        });
      }
      return;
    }

    item.scrollIntoView({ behavior: scrollBehavior, block: 'nearest' });
  }

  // Synchronize active card & preview with internal list scroll on desktop (and natural page scroll below 900px/600px)
  let ticking = false;

  function syncActiveFromScroll() {
    ticking = false;
    const items = Array.from(listContainer.querySelectorAll('.ps-item'));
    if (!items.length) return;

    const internalScrollMode = isListScrollContainer();

    if (internalScrollMode) {
      if (listContainer.scrollHeight <= listContainer.clientHeight + 2) {
        return;
      }
      const listRect = listContainer.getBoundingClientRect();
      const metrics = items.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, height: r.height };
      });

      const bestIdx = findActiveIndexInContainer(
        metrics,
        {
          top: listRect.top,
          height: listRect.height,
          scrollTop: listContainer.scrollTop,
          scrollHeight: listContainer.scrollHeight,
          clientHeight: listContainer.clientHeight,
        },
        scrollIndex,
      );
      scrollIndex = bestIdx;
      const effectiveIdx = hoverIndex !== null ? Math.min(hoverIndex, items.length - 1) : scrollIndex;
      if (effectiveIdx !== activeIndex) {
        updateStage(effectiveIdx);
      }
      return;
    }

    const sectionRect = root.getBoundingClientRect();
    if (sectionRect.bottom < 0 || sectionRect.top > window.innerHeight) return;

    const focalY = window.innerHeight * 0.5;
    const metrics = items.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, height: r.height };
    });

    const bestIdx = findActiveProjectIndex(metrics, focalY, scrollIndex);
    scrollIndex = bestIdx;
    const effectiveIdx = hoverIndex !== null ? Math.min(hoverIndex, items.length - 1) : scrollIndex;
    if (effectiveIdx !== activeIndex) {
      updateStage(effectiveIdx);
    }
  }

  const scheduleScrollSync = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(syncActiveFromScroll);
    }
  };

  listContainer.addEventListener(
    'scroll',
    () => {
      hoverIndex = null;
      scheduleScrollSync();
    },
    { passive: true },
  );
  window.addEventListener('scroll', scheduleScrollSync, { passive: true });
  window.addEventListener('resize', scheduleScrollSync, { passive: true });

  // Hover & keyboard focus preview on desktop (keeps active card fully visible in internal scroll mode)
  listContainer.addEventListener('mouseover', (event) => {
    if (window.innerWidth <= 900 || window.innerHeight <= 600) return;
    const item = event.target.closest('.ps-item');
    if (!item) return;

    if (isListScrollContainer() && listContainer.scrollHeight > listContainer.clientHeight + 2) {
      const listRect = listContainer.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const visibleTop = Math.max(listRect.top, itemRect.top);
      const visibleBottom = Math.min(listRect.bottom, itemRect.bottom);
      const visibleRatio = itemRect.height > 0 ? Math.max(0, visibleBottom - visibleTop) / itemRect.height : 0;
      if (visibleRatio < 0.85) return;
    }

    const idx = Number(item.dataset.index);
    if (!Number.isNaN(idx) && idx !== hoverIndex) {
      hoverIndex = idx;
      updateStage(idx);
    }
  });

  listContainer.addEventListener('focusin', (event) => {
    const item = event.target.closest('.ps-item');
    if (!item) return;
    const idx = Number(item.dataset.index);
    if (!Number.isNaN(idx)) {
      scrollIndex = idx;
      hoverIndex = null;
      if (idx !== activeIndex) {
        updateStage(idx);
      }
      ensureItemVisibleInList(item);
    }
  });

  if (stageGrid) {
    stageGrid.addEventListener('mouseleave', () => {
      if (hoverIndex !== null) {
        hoverIndex = null;
        updateStage(scrollIndex);
      }
    });
  }

  filterBar.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-category]');
    if (!button) return;
    const nextCat = button.dataset.category;
    if (!nextCat || nextCat === activeCategory) return;

    activeCategory = nextCat;
    scrollIndex = 0;
    hoverIndex = null;
    activeIndex = 0;
    recomputeVisibleProjects();
    renderFilters();
    renderSlidesShell();
    renderList();
    listContainer.scrollTop = 0;
    updateStage(0);
  });

  listContainer.addEventListener('click', (event) => {
    const detailBtn = event.target.closest('[data-detail-index]');
    if (detailBtn) {
      const idx = Number(detailBtn.dataset.detailIndex);
      if (!Number.isNaN(idx) && visibleProjects[idx]) {
        scrollIndex = idx;
        hoverIndex = null;
        updateStage(idx);
        openProjectDialog(visibleProjects[idx]);
      }
      return;
    }

    const selectTrigger = event.target.closest('[data-select-index]');
    if (selectTrigger) {
      const nextIdx = Number(selectTrigger.dataset.selectIndex);
      if (Number.isNaN(nextIdx) || !visibleProjects[nextIdx]) return;
      scrollIndex = nextIdx;
      hoverIndex = null;
      updateStage(nextIdx);
      openProjectDialog(visibleProjects[nextIdx]);
      return;
    }

    // Clicking anywhere on an inactive project item brings it cleanly into view and loads its preview
    if (event.target.closest('a, button')) return;
    const item = event.target.closest('.ps-item');
    if (item) {
      const nextIdx = Number(item.dataset.index);
      if (!Number.isNaN(nextIdx)) {
        scrollIndex = nextIdx;
        hoverIndex = null;
        updateStage(nextIdx);
        ensureItemVisibleInList(item);
      }
    }
  });

  if (dialogClose && detailDialog) {
    dialogClose.addEventListener('click', () => detailDialog.close());
    detailDialog.addEventListener('click', (event) => {
      if (event.target === detailDialog) {
        detailDialog.close();
      }
    });
  }

  // Initial render
  recomputeVisibleProjects();
  renderFilters();
  renderSlidesShell();
  renderList();
  updateStage(0);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProjectShowcase);
} else {
  initProjectShowcase();
}
