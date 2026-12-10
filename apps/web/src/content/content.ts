import { contentSchema } from './schema.ts';

// All text that is not in the CV or the repos is marked "TODO".
// `npm run check:content` must pass before the first publication.
// Education months are not in the CV (years only) and were confirmed by the owner.
export const content = contentSchema.parse({
  profile: {
    name: 'Filip Liljenberg',
    title: 'Frontend Developer with Full-Stack Skills',
    tagline:
      'Looking for my first role as a frontend or full-stack developer. Based in Gothenburg and open to relocating.',
    about:
      "Frontend developer with full-stack skills in React, TypeScript, and Node.js. During my internship at Plejd, I built an internal full-stack system from scratch, used by employees to navigate infrastructure and generate pentest reports. I thrive in teams, am used to a fast pace and high-pressure situations from playing football at a high level, and I'm driven by building things that are actually used.",
    email: 'filipliljenberg9@gmail.com',
    githubUrl: 'https://github.com/Liljenberg89',
    cvPdfPath: 'cv/FilipLiljenberg_CV.pdf',
  },
  timeline: [
    {
      kind: 'work',
      title: 'Delivery Administrator',
      organization: 'Volvo Car Retail',
      start: '2026-09',
      description:
        'Reviews and quality-assures documentation and records prior to vehicle deliveries, and ensures administrative routines and processes are correctly followed.',
    },
    {
      kind: 'work',
      title: 'System Developer (Internship)',
      organization: 'Plejd',
      start: '2025-11',
      end: '2026-05',
      description:
        'Independently developed an internal full-stack system in React, TypeScript, and Node.js/Express, from idea to finished product, using an agile workflow. The system generates structured pentest reports with AI-generated summaries, making the reports accessible even to non-technical recipients, and enabled all employees, not just the security team, to generate reports themselves.',
    },
    {
      kind: 'work',
      title: 'Vehicle Assembler',
      organization: 'Volvo Cars (via Lernia)',
      start: '2024-04',
      end: '2024-09',
      description: 'Night shifts on the production line in Torslanda.',
    },
    {
      kind: 'work',
      title: 'Web Developer and Receptionist',
      organization: 'Distriktsläkarna',
      start: '2021-06',
      end: '2023-11',
      description:
        'Designed and built public websites in WordPress for Distriktsläkarna Mölndal and Kviberg, from design to launch. Worked in reception with customer service and administration, and logged test results during the COVID-19 pandemic.',
    },
    {
      kind: 'education',
      title: 'Frontend Development',
      organization: "Jensen's YH",
      start: '2024-08',
      end: '2026-06',
    },
    {
      kind: 'education',
      title: 'High school engineer, Software Design',
      organization: 'NTI Johanneberg',
      start: '2021-08',
      end: '2022-06',
    },
    {
      kind: 'education',
      title: 'Technology',
      organization: 'Elof Lindälvs Gymnasium',
      start: '2017-08',
      end: '2020-06',
    },
  ],
  skills: [
    {
      name: 'Frontend',
      skills: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
    },
    { name: 'Backend', skills: ['Node.js', 'Express', 'MongoDB'] },
    { name: 'Mobile', skills: ['React Native', 'Expo'] },
    {
      name: 'Testing & CI',
      skills: ['Vitest', 'Testing Library', 'Cypress', 'GitHub Actions'],
    },
    { name: 'Tools', skills: ['Git', 'GitHub', 'Figma', 'WordPress'] },
    { name: 'Languages', skills: ['Swedish (native)', 'English (fluent)'] },
  ],
  projects: [
    {
      title: 'PuderSäkert',
      description:
        'Which week most often gives powder? For 40 ski resorts in the Nordics and the Alps, it shows how often each week of the season has had a powder day over the last 5, 10 or 20 winters. A data script turns hourly historical weather from the Open-Meteo API into weekly aggregates, and the site is prerendered from them with no backend.',
      tech: [
        'TypeScript',
        'React',
        'React Router',
        'Vite',
        'zod',
        'Open-Meteo API',
      ],
      repo: 'Liljenberg89/PuderS-kert',
      screenshot: {
        src: 'projects/pudersakert.webp',
        alt: 'PuderSäkert start page: "Which week most often gives powder?" with a skier in deep snow, above the week and country filters.',
      },
      featured: true,
    },
    {
      title: 'Step Tracker',
      description:
        'A mobile app that helps you reach a daily step goal. It reads the phone\x27s pedometer in real time, with user accounts and a backend that stores goals and progress.',
      tech: ['React Native', 'Expo', 'Node.js', 'Express', 'MongoDB'],
      repo: 'Liljenberg89/step-tracker',
      screenshot: {
        src: 'projects/step-tracker.webp',
        alt: 'Three Step Tracker screens on a phone: log in, profile with height and weight, and today\x27s steps (1,457 of a 6,000 goal) with distance.',
      },
    },
    {
      title: 'Schema',
      description:
        'A to-do list with a weekly schedule view, where every task shows up on the right day. Covered by unit tests, Cypress end-to-end tests and a CI pipeline in GitHub Actions.',
      tech: ['React', 'Vitest', 'Testing Library', 'Cypress', 'GitHub Actions'],
      repo: 'Liljenberg89/schema',
    },
    {
      title: 'VM-tipparen',
      description:
        'A prediction game for football championships with friends, in progress for EURO 2028. Each player predicts the whole tournament once: every group match, a knockout bracket built from their own predicted group tables, and the top scorer, and the same prediction counts in every league they join. The group-table and bracket engine follows UEFA\x27s tiebreak rules and is tested against EURO 2024.',
      tech: [
        'TypeScript',
        'React',
        'Express',
        'MongoDB',
        'Better Auth',
        'Tailwind CSS',
      ],
      screenshot: {
        src: 'projects/vm-tipparen.webp',
        alt: 'VM-tipparen start page: "Tippa EM med gänget." over a dark football pitch, with Skapa konto and Logga in buttons.',
      },
    },
  ],
});
