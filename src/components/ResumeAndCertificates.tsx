import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Mail,
  Palette,
  PenTool,
  Settings2,
  Share2,
  Type,
  Users,
  X,
} from 'lucide-react';
import { publicAssetUrl } from '../config/portfolio';
import {
  CERTIFICATES,
  RESUME_PROFILE,
  type CertificateItem,
} from '../config/resume';
import { LinuxCertificateCard } from './LinuxCertificateCard';
import { SoftwareToolIcon } from './SoftwareToolIcon';

interface ResumeAndCertificatesProps {
  onRequestContact: () => void;
}

function CertificateImageFrame({
  cert,
  className = '',
}: {
  cert: CertificateItem;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#F9EBE7] text-center p-6 ${className}`}
      >
        <Award className="h-7 w-7 text-[#8B0D18]" aria-hidden="true" />
        <p className="text-sm font-bold text-[#2A0A0C]">{cert.title}</p>
        <p className="text-xs text-[#684446]">
          {cert.issuer} · {cert.issuedDate}
        </p>
      </div>
    );
  }

  return (
    <img
      src={cert.imageSrc}
      alt={`${cert.title} certificate issued by ${cert.issuer}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ResumeAndCertificates({ onRequestContact }: ResumeAndCertificatesProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeCertIndex, setActiveCertIndex] = useState<number | null>(null);
  const [allCertsOpen, setAllCertsOpen] = useState(false);

  const isLightboxOpen = activeCertIndex !== null;

  useEffect(() => {
    if (!isLightboxOpen && !allCertsOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isLightboxOpen) {
          setActiveCertIndex(null);
        } else if (allCertsOpen) {
          setAllCertsOpen(false);
        }
      } else if (isLightboxOpen && event.key === 'ArrowLeft') {
        setActiveCertIndex((prev) =>
          prev === null ? null : (prev - 1 + CERTIFICATES.length) % CERTIFICATES.length,
        );
      } else if (isLightboxOpen && event.key === 'ArrowRight') {
        setActiveCertIndex((prev) =>
          prev === null ? null : (prev + 1) % CERTIFICATES.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [allCertsOpen, isLightboxOpen]);

  const activeCert = activeCertIndex !== null ? CERTIFICATES[activeCertIndex] ?? null : null;

  return (
    <div className="relative z-10 w-full bg-[#FBF5F4] text-[#2A0A0C]">
      {/* Structured Text CV / Resume Band (matches image_f77c032c.png, no Resume watermark) */}
      <section
        id="resume-cv"
        aria-label="Curriculum Vitae"
        className="relative overflow-hidden w-full bg-gradient-to-b from-[#FDF8F7] via-[#FBF5F4] to-[#F9EFEF] px-4 sm:px-8 lg:px-12 py-14 sm:py-20 border-t border-[#2A0A0C]/10"
      >
        {/* Subtle Organic Blush & Deep Crimson Edge Shapes (kept safely outside text on mobile/tablet) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
          <div className="hidden sm:block absolute -left-28 -top-12 h-60 w-60 rounded-full bg-[#F4E1E3]/70" />
          <div className="hidden xl:block absolute -left-16 -top-10 h-44 w-44 rounded-full bg-[#7A0712]" />
          <div className="hidden sm:block absolute -right-24 -top-10 h-56 w-56 rounded-full bg-[#F3DEE0]/75" />
          <div className="hidden xl:block absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#7A0712]" />
          <div className="hidden sm:block absolute -left-24 bottom-8 h-52 w-52 rounded-full bg-[#F4E2E4]/75" />
          <div className="hidden xl:block absolute -left-16 bottom-12 h-40 w-40 rounded-full bg-[#7A0712]" />
          <div className="hidden xl:block absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-[#7A0712]" />
        </div>

        <div className="relative z-10 max-w-[1220px] mx-auto">
          {/* Header Row: Name + Left-Ruled Intro | Clean Action Buttons (NO Resume watermark) */}
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 pb-8 sm:pb-10"
          >
            <div className="max-w-[640px]">
              <p className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#1E080A]">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#7B0B15]" />
                <span>Curriculum Vitae – {RESUME_PROFILE.roleTitle}</span>
              </p>

              <h2 className="mt-2.5 font-black uppercase leading-[0.98] tracking-[-0.025em] text-[clamp(2.45rem,5.4vw,4rem)]">
                <span className="text-[#140507]">SUDIP </span>
                <span className="text-[#7B0B15]">PANGALI</span>
              </h2>

              <div className="mt-4 space-y-2">
                <p className="border-l-[3px] border-[#7B0B15] pl-4 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#2A1517]">
                  I&apos;m Sudip Pangali, a passionate and creative graphic designer with a strong
                  eye for detail and visual storytelling. I specialize in branding, social media
                  designs, and thumbnail creation. My goal is to help individuals and businesses
                  stand out with unique, professional, and engaging designs that leave a lasting
                  impression.
                </p>
                <p className="border-l-[2px] border-[#2A0A0C]/45 pl-4 text-[14px] sm:text-[15px] leading-[1.55] text-[#4E3336]">
                  I&apos;m dedicated to delivering high-quality work that meets every client&apos;s
                  vision.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onRequestContact}
                data-cursor-tone="accent"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#8F111E] to-[#680711] px-6 py-2.5 min-h-[44px] text-[13px] font-semibold text-white shadow-[0_12px_26px_-10px_rgba(122,7,18,0.52)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact Me</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>

          {/* 2-Column Soft Elevated Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            {/* LEFT COLUMN: Experience & Education Cards */}
            <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6">
              {/* Experience Card */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[24px] bg-gradient-to-b from-white to-[#FBF2F1] border border-white/95 p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(42,10,12,0.18),0_0_0_1px_rgba(42,10,12,0.05)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#7E0B16] to-[#5F050E] px-4 py-2 text-[14px] font-bold text-white shadow-sm shrink-0">
                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                    <span>Experience</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-[#2A0A0C]/10" />
                  <span className="hidden sm:inline text-[12.5px] italic font-medium text-[#A31826] shrink-0">
                    Professional Journey
                  </span>
                </div>

                <ol className="mt-4 divide-y divide-[#2A0A0C]/[0.08]">
                  {RESUME_PROFILE.experience.map((item) => {
                    const isYouTube = /youtube/i.test(item.organization);
                    return (
                      <li
                        key={`${item.organization}-${item.period}`}
                        className="py-4 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBE5E6] px-3.5 py-2 text-[12.5px] font-semibold text-[#7B0B15] tabular-nums shrink-0 self-start sm:self-center">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.period}</span>
                        </span>

                        <div className="flex items-center justify-between gap-3 flex-1 min-w-0">
                          <div className="min-w-0 flex-1">
                            <p className="text-[15.5px] sm:text-[16px] font-bold text-[#140507] leading-snug">
                              {item.organization}
                            </p>
                            <p className="mt-0.5 text-[13.5px] text-[#5C3F41]">{item.role}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const target = document.getElementById(
                                isYouTube ? 'thumbnails-showcase' : 'projects-showcase',
                              );
                              if (target) {
                                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }
                            }}
                            aria-label={`View ${item.organization} work`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2A0A0C]/12 bg-white text-[#7B0B15] shadow-sm transition-all duration-200 hover:bg-[#7B0B15] hover:text-white cursor-pointer"
                          >
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </motion.div>

              {/* Education Card */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col rounded-[24px] bg-gradient-to-b from-white to-[#FBF2F1] border border-white/95 p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(42,10,12,0.18),0_0_0_1px_rgba(42,10,12,0.05)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#7E0B16] to-[#5F050E] px-4 py-2 text-[14px] font-bold text-white shadow-sm shrink-0">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    <span>Education</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-[#2A0A0C]/10" />
                  <span className="hidden sm:inline text-[12.5px] italic font-medium text-[#A31826] shrink-0">
                    Academic Background
                  </span>
                </div>

                <ol className="mt-4 flex-1 flex flex-col justify-evenly divide-y divide-[#2A0A0C]/[0.08]">
                  {RESUME_PROFILE.education.map((item) => (
                    <li
                      key={`${item.year}-${item.institution}`}
                      className="py-4 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5 flex-1"
                    >
                      <span className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FBE5E6] px-4 py-2 min-w-[106px] text-[13px] font-semibold text-[#7B0B15] tabular-nums shrink-0 self-start sm:self-center">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.year}</span>
                      </span>

                      <div className="min-w-0">
                        <p className="text-[15.5px] sm:text-[16px] font-bold text-[#140507] leading-snug">
                          {item.level}
                        </p>
                        <p className="mt-0.5 text-[13.5px] text-[#5C3F41]">{item.institution}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Creative Fields, Software & Tools, Selected Clients */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              {/* Creative Fields Card */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[24px] bg-gradient-to-b from-white to-[#FBF2F1] border border-white/95 p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(42,10,12,0.18),0_0_0_1px_rgba(42,10,12,0.05)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#7E0B16] to-[#5F050E] px-4 py-2 text-[14px] font-bold text-white shadow-sm shrink-0">
                    <Palette className="h-4 w-4" aria-hidden="true" />
                    <span>Creative Fields</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-[#2A0A0C]/10" />
                  <span className="hidden sm:inline text-[12.5px] italic font-medium text-[#A31826] shrink-0">
                    What I Do
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {RESUME_PROFILE.creativeFields.map((field, idx) => {
                    const Icon = idx === 0 ? Type : idx === 1 ? PenTool : Share2;
                    return (
                      <div
                        key={field}
                        className="flex flex-col items-center justify-center text-center rounded-2xl bg-[#F8EEED]/90 border border-[#2A0A0C]/[0.05] px-3 py-4 transition-colors duration-200 hover:bg-[#F5E4E3]"
                      >
                        <Icon className="h-6 w-6 text-[#7B0B15]" aria-hidden="true" />
                        <span className="mt-2.5 text-[13.5px] font-bold leading-snug text-[#140507]">
                          {field}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Software & Tools Card */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[24px] bg-gradient-to-b from-white to-[#FBF2F1] border border-white/95 p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(42,10,12,0.18),0_0_0_1px_rgba(42,10,12,0.05)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#7E0B16] to-[#5F050E] px-4 py-2 text-[14px] font-bold text-white shadow-sm shrink-0">
                    <Settings2 className="h-4 w-4" aria-hidden="true" />
                    <span>Software &amp; Tools</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-[#2A0A0C]/10" />
                  <span className="hidden sm:inline text-[12.5px] italic font-medium text-[#A31826] shrink-0">
                    Tools I Use
                  </span>
                </div>

                {(() => {
                  const renderTool = (tool: (typeof RESUME_PROFILE.software)[number]) => (
                    <li key={tool.name} className="flex items-center gap-3 min-w-0">
                      <SoftwareToolIcon code={tool.code} name={tool.name} className="h-11 w-11" />
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-bold text-[#140507] leading-tight truncate">
                          {tool.name}
                        </p>
                        <p className="text-[12px] text-[#684446] leading-tight truncate mt-0.5">
                          {tool.category}
                        </p>
                      </div>
                    </li>
                  );
                  const leftTools = RESUME_PROFILE.software.slice(0, 4);
                  const rightTools = RESUME_PROFILE.software.slice(4);
                  return (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 sm:gap-x-6">
                      <ul className="space-y-3.5">{leftTools.map(renderTool)}</ul>
                      <ul className="space-y-3.5 sm:border-l sm:border-[#2A0A0C]/10 sm:pl-6">
                        {rightTools.map(renderTool)}
                      </ul>
                    </div>
                  );
                })()}
              </motion.div>

              {/* Selected Clients Card */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[24px] bg-gradient-to-b from-white to-[#FBF2F1] border border-white/95 p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(42,10,12,0.18),0_0_0_1px_rgba(42,10,12,0.05)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#7E0B16] to-[#5F050E] px-4 py-2 text-[14px] font-bold text-white shadow-sm shrink-0">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Selected Clients</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-[#2A0A0C]/10" />
                  <span className="hidden sm:inline text-[12.5px] italic font-medium text-[#A31826] shrink-0">
                    Trusted By
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-[#2A0A0C]/[0.07]">
                  {RESUME_PROFILE.clients.map((client, idx) => (
                    <li
                      key={client.name}
                      className="py-2.5 first:pt-1 last:pb-0 grid grid-cols-1 sm:grid-cols-[minmax(0,1.25fr)_1px_minmax(0,1fr)] sm:items-center gap-1 sm:gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {idx === 0 || idx === 3 ? (
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center">
                            <img
                              src={publicAssetUrl('assets/aistudio/image_10102c9f.png')}
                              alt={`${client.name} logo`}
                              loading="lazy"
                              decoding="async"
                              className="h-6 w-8 object-contain"
                            />
                          </span>
                        ) : idx === 2 ? (
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-[#2A0A0C]/10">
                            <img
                              src={publicAssetUrl('assets/aistudio/image_6a66d18f.png')}
                              alt={`${client.name} logo`}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain scale-[1.55]"
                            />
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/12 text-[#1D4ED8]"
                          >
                            <Palette className="h-4 w-4" />
                          </span>
                        )}
                        <span className="text-[14.5px] font-bold text-[#140507] truncate">
                          {client.name}
                        </span>
                      </div>
                      <span className="hidden sm:block h-4 w-px bg-[#2A0A0C]/14" aria-hidden="true" />
                      <span className="text-[12.5px] font-medium text-[#5C3F41] pl-11 sm:pl-0 truncate">
                        {client.workType}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* My Achievements — Certificates Section (matches image_058b2b30.png without nav/dates/download) */}
      <section
        id="certificates"
        aria-label="My Achievements and Certificates"
        className="relative overflow-hidden w-full bg-gradient-to-b from-[#FBF5F4] via-[#FCF4F3] to-[#F6E9E8] px-4 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-20 sm:pb-24 border-t border-[#2A0A0C]/10"
      >
        {/* Subtle Atmospheric Top-Left Arc & Bottom Misty Mountain Ridge */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
          <div className="hidden sm:block absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#F2DFDF]/55" />

          {/* Bottom misty Himalayan ridge silhouette */}
          <svg
            viewBox="0 0 1440 240"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-x-0 bottom-0 h-[150px] sm:h-[190px] w-full opacity-55"
          >
            <path
              d="M0,240 L0,165 L95,115 L195,148 L295,88 L415,152 L560,124 L690,178 L840,150 L980,104 L1120,145 L1275,78 L1440,136 L1440,240 Z"
              fill="#EAD7D8"
            />
            <path
              d="M0,240 L0,192 L125,146 L255,180 L380,132 L520,185 L710,168 L890,194 L1065,134 L1230,176 L1360,120 L1440,152 L1440,240 Z"
              fill="#E2CACC"
            />
          </svg>

          {/* Bottom-right deep burgundy wave accent */}
          <svg
            viewBox="0 0 360 180"
            preserveAspectRatio="xMaxYMax slice"
            className="hidden sm:block absolute bottom-0 right-0 h-[120px] sm:h-[155px] w-[260px] sm:w-[340px]"
          >
            <path d="M360,180 L360,16 C280,44 218,128 84,180 Z" fill="#6F0712" />
            <path d="M360,180 L360,48 C296,80 245,140 156,180 Z" fill="#8B0D18" opacity="0.45" />
          </svg>
        </div>

        <div className="relative z-10 max-w-[1220px] mx-auto">
          {/* Centered Header: Badge + My Achievements + Curved Double Underline */}
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-[680px] mx-auto"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 border border-[#2A0A0C]/[0.06] px-4 py-1.5 text-[13px] font-semibold text-[#1E080A] shadow-[0_8px_22px_-10px_rgba(42,10,12,0.18)]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#8B0D18]" />
              <span>My Certificates</span>
            </span>

            <h2 className="mt-4 font-extrabold leading-[1.08] tracking-[-0.025em] text-[clamp(2.25rem,5.2vw,3.65rem)]">
              <span className="text-[#140507]">My </span>
              <span className="relative inline-block text-[#7B0B15]">
                Achievements
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 320 26"
                  fill="none"
                  className="pointer-events-none absolute -bottom-2.5 left-1 right-0 w-full h-[14px] sm:h-[18px]"
                >
                  <motion.path
                    d="M4 17 C78 5, 198 3, 314 10"
                    stroke="#8B0D18"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
                    whileInView={prefersReducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M72 22 C138 15, 214 14, 294 17"
                    stroke="#A31826"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
                    whileInView={prefersReducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  />
                </motion.svg>
              </span>
            </h2>

            <p className="mt-5 sm:mt-6 text-[14.5px] sm:text-[16.5px] leading-[1.55] text-[#4E3336]">
              Certifications and recognitions that validate my skills and dedication.
            </p>
          </motion.div>

          {/* Exact 3-Card Featured Row (No dates, No download buttons) */}
          <div
            data-testid="certificates-grid"
            className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7"
          >
            {(['cisco-networking-basics', 'scaler-dbms-course', 'cisco-intro-cybersecurity'] as const).map(
              (certId, cardIdx) => {
                const certIndex = CERTIFICATES.findIndex((c) => c.id === certId);
                const cert = certIndex >= 0 ? CERTIFICATES[certIndex] : null;
                if (!cert) return null;

                const displayTitle =
                  cert.id === 'scaler-dbms-course' ? 'Master the Fundamentals' : cert.title;

                const displayDescription =
                  cert.id === 'cisco-networking-basics'
                    ? 'Completed core networking fundamentals offered through the Cisco Networking Academy program.'
                    : cert.id === 'scaler-dbms-course'
                      ? 'Completed Scaler Topics course on Master the Fundamentals.'
                      : 'Completed cybersecurity training through the Cisco Networking Academy program.';

                return (
                  <motion.article
                    key={cert.id}
                    initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
                    whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.5,
                      delay: prefersReducedMotion ? 0 : cardIdx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group relative flex flex-col overflow-hidden rounded-[24px] bg-gradient-to-b from-[#FCF7F6] to-[#F8ECEB] border border-white/90 p-4 sm:p-5 shadow-[0_18px_42px_-22px_rgba(42,10,12,0.22),0_0_0_1px_rgba(42,10,12,0.06)] transition-transform duration-300 hover:-translate-y-1"
                  >
                    {/* Signature thin burgundy top-left corner accent stroke */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-14 w-16 rounded-tl-[24px] border-t-[3px] border-l-[3px] border-[#8B0D18]"
                    />

                    {/* Subtle internal mountain watermark */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 360 110"
                      preserveAspectRatio="xMidYMax slice"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px] w-full opacity-35"
                    >
                      <path
                        d="M0,110 L75,66 L145,86 L235,34 L315,78 L360,54 L360,110 Z"
                        fill="#E5CFD0"
                      />
                    </svg>

                    {/* Real Certificate Image Preview */}
                    <button
                      type="button"
                      onClick={() => setActiveCertIndex(certIndex)}
                      aria-label={`View ${cert.title} certificate`}
                      className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-white p-1.5 border border-[#2A0A0C]/[0.08] shadow-[0_6px_18px_-8px_rgba(42,10,12,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
                    >
                      <CertificateImageFrame
                        cert={cert}
                        className="h-full w-full object-contain rounded-[11px] transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>

                    {/* Card Details (Issuer tag + Title + Short summary — NO date, NO download button) */}
                    <div className="relative z-10 mt-4 flex-1 flex flex-col">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#2A0A0C]/[0.07] px-3 py-1 text-[11.5px] font-semibold text-[#1E080A] shadow-sm">
                          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#8B0D18]" />
                          <span>{cert.issuer}</span>
                        </span>
                      </div>

                      <h3 className="mt-3 text-[18px] sm:text-[19.5px] font-bold leading-snug tracking-[-0.015em] text-[#140507]">
                        {displayTitle}
                      </h3>

                      <p className="mt-1.5 text-[13.5px] leading-[1.52] text-[#4E3336]">
                        {displayDescription}
                      </p>
                    </div>
                  </motion.article>
                );
              },
            )}
          </div>

          {/* Centered View All Certificates Button */}
          <div className="mt-9 sm:mt-11 flex justify-center">
            <button
              type="button"
              onClick={() => setAllCertsOpen(true)}
              data-testid="view-all-certificates-btn"
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#8B0D18]/80 bg-white/90 px-6 sm:px-7 py-2.5 min-h-[46px] text-[13.5px] sm:text-[14px] font-semibold text-[#7D0A14] shadow-[0_10px_24px_-12px_rgba(139,13,24,0.28)] transition-all duration-200 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
            >
              <span>View All Certificates</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </section>

      {/* All Certificates Modal (portaled above sticky header) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {allCertsOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="All Certificates"
            data-testid="all-certificates-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAllCertsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A0A0C]/55 backdrop-blur-[6px]"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[1080px] max-h-[90vh] overflow-y-auto rounded-[28px] border border-[#2A0A0C]/15 bg-[#FBF5F4] p-4 sm:p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#2A0A0C]/12">
                <div>
                  <p className="text-[12px] font-semibold text-[#8B0D18]">Complete Credentials</p>
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#140507]">
                    All Certificates ({CERTIFICATES.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAllCertsOpen(false)}
                  aria-label="Close all certificates modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 bg-white text-[#2A0A0C] hover:bg-[#8B0D18] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-8">
                <LinuxCertificateCard
                  onOpenLightbox={() => {
                    const idx = CERTIFICATES.findIndex((c) => c.id === 'cisco-ndg-linux-unhatched');
                    setAllCertsOpen(false);
                    setActiveCertIndex(idx >= 0 ? idx : 0);
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {CERTIFICATES.filter((c) => c.id !== 'cisco-ndg-linux-unhatched').map((cert) => {
                    const fullIdx = CERTIFICATES.findIndex((c) => c.id === cert.id);
                    return (
                      <button
                        key={`modal-${cert.id}`}
                        type="button"
                        onClick={() => {
                          setAllCertsOpen(false);
                          setActiveCertIndex(fullIdx);
                        }}
                        className="group flex flex-col overflow-hidden rounded-[20px] border border-[#2A0A0C]/12 bg-white text-left p-3 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                          <CertificateImageFrame
                            cert={cert}
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <p className="mt-3 text-[11px] font-semibold text-[#8B0D18]">
                          {cert.issuer}
                        </p>
                        <p className="mt-0.5 text-[14.5px] font-bold text-[#140507]">
                          {cert.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Certificate Lightbox */}
      {activeCert && activeCertIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCert.title} certificate preview`}
          data-testid="certificate-lightbox"
          onClick={() => setActiveCertIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A0A0C]/50 backdrop-blur-[6px]"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[920px] max-h-[92vh] overflow-y-auto rounded-[24px] border-2 border-[#2A0A0C] bg-[#F9EBE7] p-4 sm:p-5 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2A0A0C]/12">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#8B0D18] tabular-nums">
                  {activeCert.issuer} · {activeCertIndex + 1} / {CERTIFICATES.length}
                </p>
                <h4 className="text-base sm:text-lg font-bold text-[#140507] truncate">
                  {activeCert.title}
                </h4>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveCertIndex(
                      (activeCertIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length,
                    )
                  }
                  aria-label="Previous certificate"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCertIndex((activeCertIndex + 1) % CERTIFICATES.length)}
                  aria-label="Next certificate"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCertIndex(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center rounded-2xl bg-white p-2 sm:p-4 border border-[#2A0A0C]/10">
              <CertificateImageFrame
                cert={activeCert}
                className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>

            {activeCert.credentialId && (
              <p className="mt-3 text-center font-mono text-xs text-[#5C3F41] break-all">
                Certificate ID: {activeCert.credentialId}
              </p>
            )}
          </div>
        </div>
      )}
          </>,
          document.body,
        )}
    </div>
  );
}
