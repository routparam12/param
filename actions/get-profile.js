import { PROFILE } from '../src/data/portfolio-data.js';

export default {
  name: 'get-profile',
  title: 'Get Paramjeet Rout Profile',
  description:
    'Return Paramjeet Rout’s verified profile: headline, ~3 years experience summary, specialties, bio, location, education, certifications, availability, and links.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['profile', 'bio', 'about', 'resume'],
  examples: ['Who is Paramjeet Rout?', 'Get Paramjeet’s bio, education, and certifications.'],
  inputSchema: {
    type: 'object',
    properties: {},
    additionalProperties: false,
  },
  async run() {
    return { ...PROFILE };
  },
};
