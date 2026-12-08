import type { ProjectItem, StackGroup } from '../types/portfolio';

export const PROFILE = {
  name: 'Ansh Gupta',
  handle: 'Ansh-gupta-07',
  role: 'Frontend & Full-Stack Developer',
  location: 'Dehradun, India',
  education: 'B.Tech CSE, Uttaranchal University (2023–2027)',
  email: 'anshgupta3117@gmail.com',
  githubUrl: 'https://github.com/Ansh-gupta-07',
  linkedinUrl: 'https://linkedin.com/in/ansh-gupta-406381294',
  liveUrl: 'https://the-ansh-experience.onrender.com/',
  devsyncUrl: 'https://devsync-connect.pages.dev/',
  heroEyebrow: 'B.Tech CSE (2023–2027) · Frontend & Full-Stack Developer',
  heroLine1: 'Build useful things.',
  heroLine2: 'Make them dependable.',
  heroSubline:
    "I'm a frontend-leaning full-stack developer finishing a B.Tech in Computer Science at Uttaranchal University. I work in React, Python, and Django REST—building DevSync (150+ users), HOPE OS, and tradeAlgo.",
};

export const PROJECTS: ProjectItem[] = [
  {
    index: '01',
    id: 'devsync',
    title: 'DevSync',
    summary:
      'Team-matching platform where developers discover active projects, form balanced teams, and apply to open engineering roles.',
    contribution:
      'I built the React frontend, the Django REST API, and institutional ERP authentication using JWT and OAuth.',
    metric: '150+ users',
    stack: ['React', 'Django REST', 'PostgreSQL', 'JWT', 'OAuth'],
    image: '/projects/devsync.svg',
    imageAlt: 'DevSync system architecture diagram showing JWT/OAuth gateway, Django REST API, and 150+ active users',
    links: [
      { label: 'Live app', href: 'https://devsync-connect.pages.dev/' },
      { label: 'Source', href: 'https://github.com/Ansh-gupta-07/Devsync_Connect' },
    ],
  },
  {
    index: '02',
    id: 'hope-os',
    title: 'HOPE OS / Trust Exam Shield',
    summary:
      'Offline, kiosk-mode exam environment that boots straight into a locked testing interface without a desktop environment, shell, or network access.',
    contribution:
      'I co-built the hardened Arch Linux kiosk wrapper and the React/TypeScript exam interface with AES-256-GCM encryption.',
    metric: '150 MB RAM · 3 processes',
    stack: ['Arch Linux', 'React', 'TypeScript', 'Shell', 'AES-256-GCM'],
    image: '/projects/hope-os.svg',
    imageAlt: 'HOPE OS isolation layers showing Arch Linux kiosk runtime, AES-256-GCM encrypted canvas, 150 MB RAM, and 3 processes',
    links: [
      { label: 'Kiosk OS', href: 'https://github.com/Ansh-gupta-07/examos' },
      { label: 'Frontend', href: 'https://github.com/Ansh-gupta-07/trust-exam-shield' },
    ],
  },
  {
    index: '03',
    id: 'tradealgo',
    title: 'tradeAlgo',
    summary:
      'Multi-exchange algorithmic trading engine spanning Indian markets, US equities, and digital assets.',
    contribution:
      "I'm building the C++20 execution core alongside a Python and FastAPI service layer for strategy orchestration.",
    metric: 'C++20 · Multi-market',
    stack: ['C++20', 'Python', 'FastAPI'],
    image: '/projects/tradealgo.svg',
    imageAlt: 'tradeAlgo execution diagram showing C++20 core, Python/FastAPI gateway, and multi-market step signals',
    links: [],
    note: 'Private repository — architecture walkthrough available on request.',
  },
];

export const STACK_GROUPS: StackGroup[] = [
  {
    category: 'Frontend',
    items: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    category: 'Backend',
    items: ['Django REST', 'FastAPI', 'Python', 'Java', 'Spring Boot'],
  },
  {
    category: 'Data & security',
    items: ['PostgreSQL', 'MongoDB', 'MySQL', 'JWT', 'OAuth', 'AES-256-GCM'],
  },
  {
    category: 'Systems & cloud',
    items: ['C++20', 'Linux', 'Arch Linux', 'Shell', 'AWS', 'Cloudflare', 'Git'],
  },
];

export const ABOUT_FACTS = [
  { label: 'Degree', value: 'B.Tech CSE, Uttaranchal University (2023–2027)' },
  { label: 'Target roles', value: 'Frontend Developer / Full-Stack Developer' },
  { label: 'Production users', value: '150+ users on DevSync with JWT/OAuth ERP auth' },
  { label: 'Hackathons', value: 'Smart India Hackathon 2024 · Zuup Far Away 2026 · SSCBS 2026' },
];
