/**
 * Everything on the home page that is not a case study.
 * Every fact here comes from the resume. See .kiro/specs/portfolio-site/content-outline.md.
 */

export interface ScaleFigure {
  value: string;
  label: string;
  /** The work the figure comes from. */
  source: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Role {
  dates: string;
  title: string;
  employer: string;
  location?: string;
  /** One short line with no numbers. The numbers are in the scale strip and the case studies. */
  summary: string;
}

export const profile = {
  name: 'Kuladeep Allam',
  jobTitle: 'Senior Software Engineer',
  metaDescription:
    'Kuladeep Allam is a senior full-stack and cloud engineer in St. Louis. .NET, React/TypeScript, Azure, and GKE, with AI-native delivery gated in CI.',

  hero: {
    kicker: ['.NET', 'React/TypeScript', 'Azure', 'GKE'],
    lead: 'Senior full-stack and cloud engineer. I lead my team’s AI-native delivery:',
    emphasis: 'specs before code, evaluation gates before deploy.',
    lede: '8+ years building distributed systems in .NET and React/TypeScript on Azure and Google Cloud.',
  },

  scale: [
    { value: '100K+', label: 'weekly tasks routed', source: 'Evolve platform, Charter' },
    { value: '10M+', label: 'connected devices', source: 'UK smart metering, Accenture' },
    { value: '1M+', label: 'daily sensor readings per 50,000 sq ft', source: 'Facilisight Manager, 75F' },
  ] satisfies ScaleFigure[],

  // TODO(owner): the resume has nothing personal for About (what you want next, how you like to work).
  about:
    'I’m a senior full-stack and cloud engineer in St. Louis, with 8+ years across .NET, React/TypeScript, Azure, and Google Cloud. At Charter Communications I’m the technical owner of an enterprise platform rebuild. I also lead how my team works with AI: reviewed specs before code generation, code-review agent hooks, and a RAG platform whose prompt, chunking, and model changes are gated in CI on evaluation scores.',

  /** The six groups, as on the resume. Plain lists: no ratings. */
  skills: [
    {
      group: 'AI-SDLC and agentic engineering',
      items: [
        'Spec-driven development (Kiro)',
        'custom code-review agent hooks',
        'automated CI/CD evaluation gates (golden-set hit rate, groundedness, answer relevance)',
        'Claude (Anthropic) LLMs',
        'hybrid vector/keyword RAG pipelines',
        'reranking',
        'structure-aware chunking',
        'prompt engineering',
      ],
    },
    {
      group: 'Languages and frameworks',
      items: ['C#', '.NET 10', 'ASP.NET Core', 'Python', 'FastAPI', 'TypeScript', 'JavaScript', 'SQL', 'React', 'Angular', 'dnd-kit'],
    },
    {
      group: 'Distributed architecture and APIs',
      items: [
        'Event-driven microservices',
        'REST',
        'GraphQL',
        'canonical domain modeling',
        'claim-based / app-scope authorization',
        'end-to-end payload encryption',
      ],
    },
    {
      group: 'Cloud, containers, and DevOps',
      items: [
        'Microsoft Azure (Functions, Service Bus, Blob Storage, Application Insights)',
        'Google Cloud Platform (GKE)',
        'Kubernetes',
        'Helm',
        'Docker',
        'GitLab CI/CD',
      ],
    },
    {
      group: 'Data and observability',
      items: ['SQL Server', 'Azure Cosmos DB', 'MongoDB', 'InfluxDB', 'Application Insights', 'distributed alerting'],
    },
    {
      group: 'Quality and automated testing',
      items: ['xUnit', 'FsCheck (property-based testing)', 'Vitest', 'Playwright'],
    },
  ] satisfies SkillGroup[],

  experience: [
    {
      dates: 'May 2023 to present',
      title: 'Senior Software Engineer (Contract)',
      employer: 'Charter Communications (Spectrum)',
      location: 'St. Louis, MO',
      summary:
        'Technical owner of the Evolve platform rebuild. I also lead the team’s AI-SDLC and RAG platform engineering.',
    },
    {
      dates: 'June 2021 to March 2023',
      title: 'Application Developer',
      employer: 'Accenture',
      summary: 'Event-driven microservices for a UK smart-metering program.',
    },
    {
      dates: 'June 2018 to June 2021',
      title: 'Software Engineer',
      employer: '75F APAC',
      location: 'Bengaluru, India',
      summary: 'Facilisight Manager, on a commercial smart-building IoT platform.',
    },
  ] satisfies Role[],

  education: {
    degree: 'Bachelor of Technology, Computer Science',
    school: 'REVA University',
    location: 'Bengaluru, India',
    years: '2014 to 2018',
  },

  certification: {
    name: 'Claude Certified Architect – Foundations',
    issuer: 'Anthropic',
  },
} as const;
