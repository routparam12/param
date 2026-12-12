import { getAllProjects } from '../src/data/portfolio-data.js';

export default {
  name: 'get-project',
  title: 'Get Single Project Details',
  description:
    'Return full verified details (architecture highlights, role, tech stack, live demo URL, GitHub repo, case study path) for a single project by id or name query.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['projects', 'case-study', 'details'],
  examples: ['Get full details for SurveySenseAI.', 'Tell me about PaperShield.'],
  inputSchema: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        maxLength: 100,
        description: 'Exact project id (e.g. dora-chatbot, papershield, nyay-flow, fraud-detection).',
      },
      query: {
        type: 'string',
        maxLength: 160,
        description: 'Project name or keyword (e.g. SurveySenseAI, PaperShield, Plant Scientist).',
      },
    },
    additionalProperties: false,
  },
  async run({ id = '', query = '' } = {}) {
    const projects = getAllProjects();
    const idNorm = String(id || '').trim().toLowerCase();
    const queryNorm = String(query || '').trim().toLowerCase();

    if (!idNorm && !queryNorm) {
      return {
        found: false,
        error: 'Provide either "id" or "query" to look up a project.',
        availableIds: projects.map((p) => ({ rank: p.rank, id: p.id, title: p.title })),
      };
    }

    let match = null;
    if (idNorm) {
      match = projects.find((p) => p.id.toLowerCase() === idNorm);
    }
    if (!match && (queryNorm || idNorm)) {
      const needle = queryNorm || idNorm;
      match = projects.find((p) => {
        const text = `${p.id} ${p.title} ${p.shortTitle || ''}`.toLowerCase();
        return text.includes(needle);
      });
    }

    if (!match) {
      return {
        found: false,
        query: queryNorm || idNorm,
        availableIds: projects.map((p) => ({ rank: p.rank, id: p.id, title: p.title })),
      };
    }

    return {
      found: true,
      project: {
        rank: match.rank,
        id: match.id,
        title: match.title,
        badge: match.badge,
        role: match.role || null,
        description: match.description,
        metric: match.metric || null,
        tech: match.tech,
        highlights: match.highlights || [],
        hasLiveDemo: match.hasLiveDemo,
        liveUrl: match.liveUrl,
        githubUrl: match.url,
        caseStudyPath: match.caseStudyPath || null,
        categories: match.categories,
      },
    };
  },
};
