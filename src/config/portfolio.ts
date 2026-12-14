export interface ContactSectionCopy {
  pillLabel: string;
  pillAriaLabel: string;
  modalEyebrow: string;
  modalTitle: string;
  modalSubtitle: string;
  privacyNote: string;
}

export const MANDALA_ORNAMENT_SRC =
  `${import.meta.env.BASE_URL}assets/aistudio/beautiful-floral-mandala-design-creative-ornamental-decorative-element-circle-shape_1302-5692_34bd034c.png`;

export const PORTFOLIO_CONTACT_UI: ContactSectionCopy = {
  pillLabel: 'Contact via Email',
  pillAriaLabel: 'Open private email contact form',
  modalEyebrow: 'Private Inbox',
  modalTitle: 'Send an Email',
  modalSubtitle:
    'Send a message directly for design collaborations, IT projects, or cybersecurity inquiries.',
  privacyNote: 'Delivered privately without exposing the inbox address',
};

export interface PortfolioTopic {
  id: 'work' | 'cybersecurity' | 'contact';
  title: string;
  eyebrow: string;
  summary: string;
  items: {
    title: string;
    detail: string;
    meta: string;
  }[];
}

export const PORTFOLIO_TOPICS: Record<'work' | 'cybersecurity', PortfolioTopic> = {
  work: {
    id: 'work',
    eyebrow: 'Selected Focus',
    title: 'Explore My Work',
    summary:
      'Bridging clean interface craft with practical IT systems—focused on clarity, speed, and thoughtful visual structure.',
    items: [
      {
        title: 'Interface & Visual Systems',
        detail:
          'Minimalist web interfaces, glassmorphism studies, and typography-driven layouts built with React and Tailwind CSS.',
        meta: 'Design · Front-end',
      },
      {
        title: 'Interactive Web Experiences',
        detail:
          'Motion-choreographed hero experiences, responsive components, and accessible micro-interactions.',
        meta: 'Motion · Prototyping',
      },
      {
        title: 'IT & Systems Foundations',
        detail:
          'Practical scripting, structured troubleshooting, and clean deployment workflows across modern web stacks.',
        meta: 'IT · Architecture',
      },
    ],
  },
  cybersecurity: {
    id: 'cybersecurity',
    eyebrow: 'Security Practice',
    title: 'Cybersecurity Journey',
    summary:
      'Building a defensive-first engineering mindset through continuous hands-on study of networks, threat models, and secure design.',
    items: [
      {
        title: 'Network & Protocol Fundamentals',
        detail:
          'Exploring packet analysis, DNS/TLS behavior, and traffic inspection to understand how resilient systems communicate.',
        meta: 'Networking · Analysis',
      },
      {
        title: 'Web Application Security',
        detail:
          'Studying OWASP Top 10 patterns, authentication boundaries, input validation, and secure-by-default front-end architecture.',
        meta: 'AppSec · Hardening',
      },
      {
        title: 'Lab Practice & Threat Thinking',
        detail:
          'Documenting defensive techniques, privilege hygiene, and security assessments in controlled lab environments.',
        meta: 'Labs · Defense',
      },
    ],
  },
};

export function formatContactActionLabel(copy: ContactSectionCopy): string {
  const trimmed = copy.pillLabel.trim();
  return trimmed.length > 0 ? trimmed : 'Contact via Email';
}
