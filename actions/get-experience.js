import { EXPERIENCE, PROFILE } from '../src/data/portfolio-data.js';

export default {
  name: 'get-experience',
  title: 'Get Work Experience & Credentials',
  description:
    'Return Paramjeet Rout’s professional work experience (Unimrkt Response LLP, Tech Mahindra, GSSoC & JWoC) with verified impact metrics, responsibilities, education, and certifications.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['experience', 'career', 'work-history', 'metrics'],
  examples: ['Summarize Paramjeet’s work experience.', 'What did Paramjeet build at Unimrkt and Tech Mahindra?'],
  inputSchema: {
    type: 'object',
    properties: {
      company: {
        type: 'string',
        maxLength: 100,
        description: 'Optional company or organization filter (e.g. Unimrkt, Tech Mahindra, GSSoC).',
      },
    },
    additionalProperties: false,
  },
  async run({ company = '' } = {}) {
    const q = String(company || '').trim().toLowerCase();
    const roles = q
      ? EXPERIENCE.filter((r) => `${r.organization} ${r.role} ${r.id}`.toLowerCase().includes(q))
      : EXPERIENCE;

    return {
      summary: PROFILE.experienceSummary,
      totalRoles: roles.length,
      roles,
      education: PROFILE.education,
      certifications: PROFILE.certifications,
    };
  },
};
