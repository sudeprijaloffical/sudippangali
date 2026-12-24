export interface ContactSectionCopy {
  pillLabel: string;
  pillAriaLabel: string;
  modalEyebrow: string;
  modalTitle: string;
  modalSubtitle: string;
  privacyNote: string;
}

export function publicAssetUrl(
  relativePath: string,
  baseUrl: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/',
): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

export const MANDALA_ORNAMENT_SRC = publicAssetUrl(
  'assets/aistudio/beautiful-floral-mandala-design-creative-ornamental-decorative-element-circle-shape_1302-5692_34bd034c.png',
);

export const SUDX_LOGO_SRC = publicAssetUrl(
  'assets/aistudio/b962d7f9-9033-4443-8a72-c1cd26cc317f_633c8d5c.png',
);

export const HERO_IDLE_PORTRAIT_SRC = publicAssetUrl(
  'assets/aistudio/71d2325c-fed4-4b3e-bd2d-9fb3880c992f_57ce4fea.png',
);

export const PORTFOLIO_CONTACT_UI: ContactSectionCopy = {
  pillLabel: 'Contact via Email',
  pillAriaLabel: 'Open private email contact form',
  modalEyebrow: 'Private Inbox',
  modalTitle: 'Send an Email',
  modalSubtitle:
    'Send a message directly for design collaborations, IT projects, or cybersecurity inquiries.',
  privacyNote: 'Delivered privately without exposing the inbox address',
};

export interface SocialProfileLink {
  id: 'github' | 'linkedin';
  label: string;
  handle: string;
  url: string;
  ariaLabel: string;
}

export type HeroNavId = 'home' | 'about' | 'projects' | 'skills' | 'contact';

export interface HeroNavItem {
  id: HeroNavId;
  label: string;
}

export const HERO_NAV_ITEMS: readonly HeroNavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

export const HERO_LANDING_COPY = {
  brandName: 'SUDX',
  roleBadge: 'Graphic Designer',
  greetingPrefix: "Hey, I'm",
  personName: 'Sudip Pangali.',
  headlineLine1: "Let's build",
  headlinePrefix: 'something',
  headlineAccent: 'great.',
  subtitle:
    'I craft bold brand visuals, scroll-stopping social media designs, and high-impact YouTube thumbnails.',
  primaryCta: 'Explore My Work',
  topCta: "Let's Talk",
  scrollHint: 'Scroll to explore',
} as const;

export const PORTFOLIO_SOCIAL_LINKS: readonly SocialProfileLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'sudeprijaloffical',
    url: 'https://github.com/sudeprijaloffical',
    ariaLabel: 'Visit Sudip Pangali on GitHub',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'sudip-pangali',
    url: 'https://www.linkedin.com/in/sudip-pangali-b472223a4/',
    ariaLabel: 'Visit Sudip Pangali on LinkedIn',
  },
] as const;

export interface PortfolioTopicItem {
  title: string;
  detail: string;
  meta: string;
  icon: 'network' | 'shield-globe' | 'laptop-lock' | 'design' | 'cube' | 'shield-check' | 'layout' | 'pointer' | 'terminal';
  badges?: readonly string[];
}

export interface PortfolioTopic {
  id: 'about' | 'work' | 'cybersecurity';
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  summary: string;
  items: PortfolioTopicItem[];
}

export const PORTFOLIO_TOPICS: Record<'about' | 'work' | 'cybersecurity', PortfolioTopic> = {
  about: {
    id: 'about',
    eyebrow: 'Creative Profile',
    titlePrefix: 'About',
    titleAccent: 'Sudip Pangali.',
    summary:
      'Passionate graphic designer specializing in branding, social media post design, typography & layout, and high-impact YouTube thumbnails.',
    items: [
      {
        title: 'Experience & Client Work',
        detail:
          'Thumbnail Designer for Gurung Eating Channel (YouTube) and Graphic Designer for New Shiv Shankar Trades, plus work for Newa Falcha Restaurant and Mr Gole.',
        meta: '2025 – Present',
        icon: 'design',
      },
      {
        title: 'Creative Fields & Software',
        detail:
          'Typography & layout, thumbnails, and social posts crafted with Photoshop, Illustrator, Lightroom, CapCut, Canva, Figma, and Notion.',
        meta: 'Design · Tools',
        icon: 'cube',
      },
      {
        title: 'Education & Foundations',
        detail:
          'Higher Level Education at Ambition College (2025), Secondary Level at Jan Jagriti Secondary School (2023), and Basic Level at NVEBS (2020).',
        meta: '2020 – 2025',
        icon: 'shield-check',
      },
    ],
  },
  work: {
    id: 'work',
    eyebrow: 'Selected Focus',
    titlePrefix: 'Explore My',
    titleAccent: 'Work.',
    summary:
      'Bridging clean interface craft with practical IT systems—focused on clarity, speed, and thoughtful visual structure.',
    items: [
      {
        title: 'Interface & Visual Systems',
        detail:
          'Minimalist web interfaces, glassmorphism studies, and typography-driven layouts built with React and Tailwind CSS.',
        meta: 'Design · Front-end',
        icon: 'layout',
      },
      {
        title: 'Interactive Web Experiences',
        detail:
          'Motion-choreographed hero experiences, responsive components, and accessible micro-interactions.',
        meta: 'Motion · Prototyping',
        icon: 'pointer',
      },
      {
        title: 'IT & Systems Foundations',
        detail:
          'Practical scripting, structured troubleshooting, and clean deployment workflows across modern web stacks.',
        meta: 'IT · Architecture',
        icon: 'terminal',
      },
    ],
  },
  cybersecurity: {
    id: 'cybersecurity',
    eyebrow: 'Verified Credentials & Practice',
    titlePrefix: 'Skills &',
    titleAccent: 'Certificates.',
    summary:
      'Hands-on foundations across networking, cybersecurity, Linux command line, and database systems backed by verified credentials.',
    items: [
      {
        title: 'Networking & Cybersecurity Basics',
        detail:
          'Certified by Cisco Networking Academy in Networking Basics (Aug 2026) and Introduction to Cybersecurity (Aug 2026).',
        meta: 'Cisco · Certified',
        icon: 'network',
        badges: ['Networking Basics', 'Intro to Cybersecurity'],
      },
      {
        title: 'Linux Command Line & Systems',
        detail:
          'Statement of Achievement for Linux Unhatched (Oct 2026) by Cisco Networking Academy & NDG covering CLI, users, permissions, and scripting.',
        meta: 'Cisco & NDG · Oct 2026',
        icon: 'laptop-lock',
        badges: ['Linux Unhatched', 'File Permissions', 'Shell Scripts'],
      },
      {
        title: 'Database Management (DBMS)',
        detail:
          'Scaler Topics Certificate of Excellence (Aug 2026) covering 74 video tutorials, 16 modules, and 16 hands-on challenges.',
        meta: 'Scaler · Aug 2026',
        icon: 'shield-globe',
        badges: ['DBMS Fundamentals', '16 Modules', '16 Challenges'],
      },
    ],
  },
};

export function formatContactActionLabel(copy: ContactSectionCopy): string {
  const trimmed = copy.pillLabel.trim();
  return trimmed.length > 0 ? trimmed : 'Contact via Email';
}
