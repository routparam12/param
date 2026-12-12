import { FAQ, PROFILE } from '../src/data/portfolio-data.js';

export default {
  name: 'get-contact',
  title: 'Get Contact, Resume & Mentorship Info',
  description:
    'Return Paramjeet Rout’s verified contact email, resume PDF download URL, social profiles (LinkedIn, GitHub, Substack, X), and instructions for hiring or 1:1 mentorship inquiries.',
  readOnly: true,
  http: { method: 'GET' },
  tags: ['contact', 'resume', 'hiring', 'mentorship', 'social'],
  examples: ['How do I contact Paramjeet Rout?', 'Where can I download Paramjeet’s resume?'],
  inputSchema: {
    type: 'object',
    properties: {},
    additionalProperties: false,
  },
  async run(_input, context = {}) {
    const origin = String(context.origin || '').replace(/\/$/, '');
    return {
      name: PROFILE.name,
      location: PROFILE.location,
      availability: PROFILE.availability,
      email: PROFILE.links.email,
      mailto: PROFILE.links.mailto,
      resumeUrl: origin ? `${origin}${PROFILE.links.resumePath}` : PROFILE.links.resumePath,
      socials: {
        linkedin: PROFILE.links.linkedin,
        github: PROFILE.links.github,
        substack: PROFILE.links.substack,
        x: PROFILE.links.x,
        writing: PROFILE.links.writing,
      },
      faq: FAQ,
    };
  },
};
