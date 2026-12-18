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
  roleBadge: 'UI/UX Designer',
  greetingPrefix: "Hey, I'm",
  personName: 'Sudip Pangali.',
  headlineLine1: "Let's build",
  headlinePrefix: 'something',
  headlineAccent: 'great.',
  subtitle:
    'I design intuitive experiences, build modern interfaces, and turn ideas into impactful digital products.',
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
      'UI/UX designer, 3D visual creator, and security-minded builder crafting intuitive interfaces and memorable digital experiences.',
    items: [
      {
        title: 'UI/UX & Interface Systems',
        detail:
          'Designing typography-driven layouts, frosted design languages, and responsive front-end experiences with clarity and precision.',
        meta: '5+ Yrs · Craft',
        icon: 'design',
      },
      {
        title: '3D Visuals & Brand Storytelling',
        detail:
          'Creating photorealistic product renders, commercial campaigns, and motion-choreographed web showcases.',
        meta: '3D · Motion',
        icon: 'cube',
      },
      {
        title: 'IT & Security Engineering',
        detail:
          'Combining modern React and TypeScript engineering with defensive security habits and structured systems thinking.',
        meta: 'IT · AppSec',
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
    eyebrow: 'Security Practice',
    titlePrefix: 'Cybersecurity',
    titleAccent: 'Journey.',
    summary:
      'Building a defensive-first engineering mindset through continuous hands-on study of networks, threat models, and secure design.',
    items: [
      {
        title: 'Network & Protocol Fundamentals',
        detail:
          'Exploring packet analysis, DNS/TLS behavior, and traffic inspection to understand how resilient systems communicate.',
        meta: 'Networking · Analysis',
        icon: 'network',
        badges: ['Wireshark', 'TCP / TLS', 'DNS Inspection'],
      },
      {
        title: 'Web Application Security',
        detail:
          'Studying OWASP Top 10 patterns, authentication bounds, input validation, and secure-by-default front-end architecture.',
        meta: 'AppSec · Hardening',
        icon: 'shield-globe',
        badges: ['OWASP Top 10', 'XSS / CSRF', 'CSP Headers'],
      },
      {
        title: 'Lab Practice & Threat Thinking',
        detail:
          'Documenting defensive techniques, privilege hygiene, and security assessments in controlled lab environments.',
        meta: 'Labs · Defense',
        icon: 'laptop-lock',
        badges: ['Linux Hardening', 'Least Privilege', 'Threat Models'],
      },
    ],
  },
};

export function formatContactActionLabel(copy: ContactSectionCopy): string {
  const trimmed = copy.pillLabel.trim();
  return trimmed.length > 0 ? trimmed : 'Contact via Email';
}
