import { getCraftAndSkills } from '../src/data/portfolio-data.js';

export default {
  name: 'get-skills',
  title: 'Get Tech Stack & Craft Pillars',
  description:
    'Return Paramjeet Rout’s 4 engineering craft pillars (Data engineering, Generative AI, Analytics & BI, Craft & ethos) and all 63 technologies grouped by domain.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['skills', 'tech-stack', 'craft', 'genai', 'ml'],
  examples: ['What technologies does Paramjeet use for GenAI and ML?', 'List Paramjeet’s full tech stack.'],
  inputSchema: {
    type: 'object',
    properties: {
      domain: {
        type: 'string',
        maxLength: 100,
        description: 'Optional domain filter (e.g. Backend, Generative AI, Cloud, ML, Data, Language).',
      },
    },
    additionalProperties: false,
  },
  async run({ domain = '' } = {}) {
    const data = getCraftAndSkills();
    const q = String(domain || '').trim().toLowerCase();
    if (!q) {
      return data;
    }

    const techStack = data.techStack.filter(
      (group) =>
        group.category.toLowerCase().includes(q) ||
        group.technologies.some((t) => t.toLowerCase().includes(q)),
    );
    const pillars = data.pillars.filter((p) =>
      `${p.title} ${p.badge} ${p.plainEnglish} ${p.underTheHood} ${p.tags.join(' ')}`
        .toLowerCase()
        .includes(q),
    );

    return {
      filter: q,
      pillars,
      techStack,
      totalTechnologies: techStack.reduce((sum, g) => sum + g.count, 0),
    };
  },
};
