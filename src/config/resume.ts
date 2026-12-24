import { publicAssetUrl } from './portfolio';

export interface ResumeExperienceItem {
  period: string;
  organization: string;
  role: string;
}

export interface ResumeEducationItem {
  year: string;
  level: string;
  institution: string;
}

export interface ResumeSoftwareItem {
  code: string;
  name: string;
  category: string;
}

export interface ResumeClientItem {
  name: string;
  workType: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  credentialType: string;
  credentialId?: string;
  summary: string;
  highlights: readonly string[];
  imageSrc: string;
}

export const RESUME_PROFILE = {
  fullName: 'Sudip Pangali',
  roleTitle: 'Graphic Designer',
  introduction:
    "I'm Sudip Pangali, a passionate and creative graphic designer with a strong eye for detail and visual storytelling. I specialize in branding, social media designs, and thumbnail creation. My goal is to help individuals and businesses stand out with unique, professional, and engaging designs that leave a lasting impression. I'm dedicated to delivering high-quality work that meets every client's vision.",
  creativeFields: [
    'Typography & Layout',
    'Thumbnail Design',
    'Social Media Post Design',
  ] as const,
  experience: [
    {
      period: '2025 – Present',
      organization: 'Gurung Eating Channel (YouTube)',
      role: 'Thumbnail Designer',
    },
    {
      period: '2025 – Present',
      organization: 'New Shiv Shankar Trades',
      role: 'Graphic Designer',
    },
  ] as readonly ResumeExperienceItem[],
  software: [
    { code: 'Ps', name: 'Adobe Photoshop', category: 'Design & Compositing' },
    { code: 'Ai', name: 'Adobe Illustrator', category: 'Vector & Branding' },
    { code: 'Lr', name: 'Adobe Lightroom', category: 'Color Grading' },
    { code: 'Cc', name: 'CapCut', category: 'Video Editing' },
    { code: 'Cv', name: 'Canva', category: 'Rapid Layouts' },
    { code: 'Fg', name: 'Figma', category: 'UI/UX & Prototyping' },
    { code: 'N', name: 'Notion', category: 'Planning & Docs' },
  ] as readonly ResumeSoftwareItem[],
  education: [
    {
      year: '2025',
      level: 'Higher Level Education',
      institution: 'Ambition College',
    },
    {
      year: '2023',
      level: 'Secondary Level Education',
      institution: 'Jan Jagriti Secondary School',
    },
    {
      year: '2020',
      level: 'Basic Level Education',
      institution: 'NVEBS',
    },
  ] as readonly ResumeEducationItem[],
  clients: [
    { name: 'Gurung Eating Channel', workType: 'YouTube Thumbnails' },
    { name: 'New Shiv Shankar Trades', workType: 'Graphic Design' },
    { name: 'Newa Falcha Restaurant', workType: 'Brand & Food Creatives' },
    { name: 'Mr Gole', workType: 'Visual Design' },
  ] as readonly ResumeClientItem[],
} as const;

export const CERTIFICATES: readonly CertificateItem[] = [
  {
    id: 'cisco-networking-basics',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    issuedDate: '12 Aug 2026',
    credentialType: 'Certificate of Completion',
    credentialId: 'e9801b42-0d8a-46d1-838e-2e659440b632',
    summary:
      'Completed core networking fundamentals offered through the Cisco Networking Academy program.',
    highlights: ['Network Fundamentals', 'IP Addressing & Protocols', 'Packet Flow'],
    imageSrc: publicAssetUrl('assets/aistudio/1786545599886_2b397c34.jpg'),
  },
  {
    id: 'cisco-intro-cybersecurity',
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    issuedDate: '26 Aug 2026',
    credentialType: 'Certificate of Completion',
    credentialId: 'ce9e0736-2285-42fc-860a-6a9854847e25',
    summary:
      'Completed foundational cybersecurity training covering threats, defense principles, and online safety.',
    highlights: ['Threat Landscape', 'Defensive Principles', 'Network Protection'],
    imageSrc: publicAssetUrl('assets/aistudio/1787739270948_fa02b50a.jpg'),
  },
  {
    id: 'cisco-ndg-linux-unhatched',
    title: 'Linux Unhatched',
    issuer: 'Cisco Networking Academy & NDG',
    issuedDate: '12 Oct 2026',
    credentialType: 'Statement of Achievement',
    summary:
      'Hands-on student credential covering the Linux command line, file management, scripting, users, and permissions.',
    highlights: ['Linux CLI & Navigation', 'Permissions & Users', 'Simple Shell Scripts'],
    imageSrc: publicAssetUrl('assets/aistudio/image_00004cc5.png'),
  },
  {
    id: 'scaler-dbms-course',
    title: 'DBMS Course — Master the Fundamentals and Advanced Concepts',
    issuer: 'Scaler Topics',
    issuedDate: '10 Aug 2026',
    credentialType: 'Certificate of Excellence',
    summary:
      'Completed 74 video tutorials, 16 modules, and 16 hands-on challenges covering database fundamentals and advanced concepts.',
    highlights: ['74 Video Tutorials', '16 Modules', '16 Challenges'],
    imageSrc: publicAssetUrl('assets/aistudio/1786379233219_9011a1f5.jpg'),
  },
] as const;

export function formatResumePlainText(): string {
  const lines: string[] = [
    `${RESUME_PROFILE.fullName.toUpperCase()} — ${RESUME_PROFILE.roleTitle}`,
    '',
    'INTRODUCTION',
    RESUME_PROFILE.introduction,
    '',
    'CREATIVE FIELDS',
    ...RESUME_PROFILE.creativeFields.map((field) => `- ${field}`),
    '',
    'EXPERIENCE',
    ...RESUME_PROFILE.experience.map(
      (item) => `- ${item.period} | ${item.organization} — ${item.role}`,
    ),
    '',
    'SOFTWARE & TOOLS',
    RESUME_PROFILE.software.map((tool) => tool.name).join(', '),
    '',
    'EDUCATION',
    ...RESUME_PROFILE.education.map(
      (item) => `- ${item.year} | ${item.level} — ${item.institution}`,
    ),
    '',
    'CLIENTS',
    RESUME_PROFILE.clients.map((client) => client.name).join(', '),
    '',
    'CERTIFICATES',
    ...CERTIFICATES.map((cert) => {
      const idSuffix = cert.credentialId ? ` (Cert ID: ${cert.credentialId})` : '';
      return `- ${cert.title} — ${cert.issuer}, ${cert.issuedDate}${idSuffix}`;
    }),
    '',
    'CONTACT',
    'Please reach out via the private Contact form on this portfolio.',
  ];

  return lines.join('\n');
}
