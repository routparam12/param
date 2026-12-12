import { getAllProjects } from '../src/data/portfolio-data.js';
import { filterProjects } from '../src/client/projects-utils.js';

const ALLOWED_CATEGORIES = ['all', 'live', 'featured', 'contributor', 'ai-ml', 'python', 'web-apps'];

export default {
  name: 'list-projects',
  title: 'List Portfolio Projects',
  description:
    'List Paramjeet Rout’s 17 portfolio projects in prioritized order (Project 01 = SurveySenseAI, followed by all 8 live-demo projects, then remaining projects). Supports filtering by category, liveOnly, or search query.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['projects', 'portfolio', 'live-demos', 'github'],
  examples: [
    'List all projects in prioritized order.',
    'Show only projects that have a live demo.',
    'Find AI / ML projects involving LangGraph or RAG.',
  ],
  inputSchema: {
    type: 'object',
    properties: {
      category: {
        type: 'string',
        enum: ALLOWED_CATEGORIES,
        description: 'Optional category filter (all, live, featured, contributor, ai-ml, python, web-apps).',
      },
      liveOnly: {
        type: 'boolean',
        description: 'When true, return only projects that have a deployed live demo URL.',
      },
      query: {
        type: 'string',
        maxLength: 160,
        description: 'Optional keyword search across project title, description, role, and tech stack.',
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: 50,
        description: 'Optional maximum number of projects to return.',
      },
    },
    additionalProperties: false,
  },
  async run({ category = 'all', liveOnly = false, query = '', limit } = {}) {
    let items = filterProjects(getAllProjects(), category);
    if (liveOnly) {
      items = items.filter((p) => Boolean(p.liveUrl));
    }
    const q = String(query || '').trim().toLowerCase();
    if (q) {
      items = items.filter((p) => {
        const haystack = [p.title, p.shortTitle, p.description, p.role, ...(p.tech || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }
    const totalMatched = items.length;
    if (typeof limit === 'number' && Number.isInteger(limit) && limit > 0) {
      items = items.slice(0, limit);
    }

    return {
      totalPortfolioProjects: getAllProjects().length,
      totalMatched,
      returned: items.length,
      filters: { category, liveOnly: Boolean(liveOnly), query: q || null },
      projects: items.map((p) => ({
        rank: p.rank,
        id: p.id,
        title: p.title,
        badge: p.badge,
        role: p.role || null,
        description: p.description,
        metric: p.metric || null,
        tech: p.tech,
        hasLiveDemo: p.hasLiveDemo,
        liveUrl: p.liveUrl,
        githubUrl: p.url,
        caseStudyPath: p.caseStudyPath || null,
      })),
    };
  },
};
