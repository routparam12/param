import { EXPERIENCE, FAQ, PROFILE, getAllProjects, getCraftAndSkills } from '../src/data/portfolio-data.js';

export default {
  name: 'ask-portfolio',
  title: 'Ask About Paramjeet Rout',
  description:
    'Answer any question about Paramjeet Rout using only verified portfolio facts (profile, 17 prioritized projects, live demos, work experience, 63 skills, education, certifications, FAQ, and contact links).',
  readOnly: true,
  http: { method: 'POST' },
  tags: ['qa', 'search', 'portfolio', 'assistant'],
  examples: [
    'What are Paramjeet’s live demo projects?',
    'What production RAG or fraud detection work has Paramjeet shipped?',
    'How can I hire or book mentorship with Paramjeet?',
  ],
  inputSchema: {
    type: 'object',
    required: ['question'],
    properties: {
      question: {
        type: 'string',
        minLength: 1,
        maxLength: 500,
        description: 'Natural-language question about Paramjeet Rout’s work, projects, skills, or contact details.',
      },
    },
    additionalProperties: false,
  },
  async run({ question }, context = {}) {
    const q = String(question || '').trim();
    const lower = q.toLowerCase();
    const origin = String(context.origin || '').replace(/\/$/, '');
    const projects = getAllProjects();
    const skills = getCraftAndSkills();

    const matchedProjects = projects.filter((p) => {
      const text = [p.id, p.title, p.shortTitle, p.description, p.role, ...(p.tech || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return lower
        .split(/[^a-z0-9+.#-]+/)
        .filter((tok) => tok.length >= 3)
        .some((tok) => text.includes(tok));
    });

    const wantsLive = /\b(live|demo|deployed|website|url|try|interactive)\b/.test(lower);
    const wantsProjects = /\b(project|projects|build|built|repo|github|surveysense|papershield|nyay|fraud|plant|vigybag|vasundhara)\b/.test(lower);
    const wantsExperience = /\b(experience|work|job|career|company|unimrkt|tech mahindra|gssoc|jwoc|years|role|roles)\b/.test(lower);
    const wantsSkills = /\b(skill|skills|stack|tech|technology|tools|langgraph|langchain|python|pytorch|rag|ml|backend|cloud|vector)\b/.test(lower);
    const wantsContact = /\b(contact|email|hire|hiring|resume|cv|linkedin|github|substack|mentor|mentorship|reach|talk)\b/.test(lower);
    const wantsEducation = /\b(education|degree|college|b\.?tech|cgpa|cert|certification|anthropic|dp-900|microsoft)\b/.test(lower);

    const sections = {};
    const summaryParts = [];

    if (wantsLive) {
      const liveProjects = projects.filter((p) => p.hasLiveDemo);
      sections.liveDemoProjects = liveProjects.map((p) => ({
        rank: p.rank,
        title: p.title,
        liveUrl: p.liveUrl,
        githubUrl: p.url,
        role: p.role || null,
      }));
      summaryParts.push(
        `Paramjeet has ${liveProjects.length} projects with live demos (ordered right after Project 01 SurveySenseAI): ${liveProjects.map((p) => p.shortTitle || p.title).join(', ')}.`,
      );
    }

    if (wantsProjects || matchedProjects.length > 0) {
      const selected = matchedProjects.length > 0 ? matchedProjects.slice(0, 6) : projects.slice(0, 9);
      sections.projects = selected.map((p) => ({
        rank: p.rank,
        id: p.id,
        title: p.title,
        description: p.description,
        tech: p.tech,
        liveUrl: p.liveUrl,
        githubUrl: p.url,
      }));
      summaryParts.push(
        `Top matching projects (${selected.length} of ${projects.length} total): ${selected.map((p) => `#${p.rank} ${p.title}`).join('; ')}.`,
      );
    }

    if (wantsExperience) {
      sections.experience = EXPERIENCE;
      summaryParts.push(
        `${PROFILE.experienceSummary} Roles: ${EXPERIENCE.map((r) => `${r.role} at ${r.organization} (${r.period})`).join('; ')}.`,
      );
    }

    if (wantsSkills) {
      sections.skills = skills;
      summaryParts.push(
        `Core stack spans ${skills.totalTechnologies} technologies across ${skills.techStack.length} domains (including Python, FastAPI, LangChain, LangGraph, LlamaIndex, FAISS, ChromaDB, PyTorch, scikit-learn, MLflow, PostgreSQL, Elasticsearch, and Azure).`,
      );
    }

    if (wantsEducation) {
      sections.education = PROFILE.education;
      sections.certifications = PROFILE.certifications;
      summaryParts.push(
        `Education: ${PROFILE.education[0].degree} (${PROFILE.education[0].institution}, ${PROFILE.education[0].score}). Certifications: ${PROFILE.certifications.map((c) => c.name).join(', ')}.`,
      );
    }

    if (wantsContact) {
      sections.contact = {
        email: PROFILE.links.email,
        resumeUrl: origin ? `${origin}${PROFILE.links.resumePath}` : PROFILE.links.resumePath,
        linkedin: PROFILE.links.linkedin,
        github: PROFILE.links.github,
        substack: PROFILE.links.substack,
        availability: PROFILE.availability,
      };
      summaryParts.push(
        `Reach Paramjeet at ${PROFILE.links.email} or download his resume at ${origin ? `${origin}${PROFILE.links.resumePath}` : PROFILE.links.resumePath}.`,
      );
    }

    if (summaryParts.length === 0) {
      sections.profile = PROFILE;
      sections.topProjects = projects.slice(0, 5).map((p) => ({
        rank: p.rank,
        title: p.title,
        liveUrl: p.liveUrl,
        githubUrl: p.url,
      }));
      sections.faq = FAQ;
      summaryParts.push(
        `${PROFILE.name} (${PROFILE.headline}) is based in ${PROFILE.location}. ${PROFILE.experienceSummary} Flagship project #1 is SurveySenseAI, followed by 8 live-demo builds and 8 additional ML/GitHub projects.`,
      );
    }

    return {
      question: q,
      verified: true,
      source: 'paramjeet-rout-portfolio',
      answer: summaryParts.join(' '),
      data: sections,
    };
  },
};
