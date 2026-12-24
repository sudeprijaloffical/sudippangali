import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Box,
  CheckCircle2,
  LayoutGrid,
  Mail,
  MousePointerClick,
  PenTool,
  Shield,
  ShieldCheck,
  Terminal,
  User,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_CONTACT_UI,
  PORTFOLIO_SOCIAL_LINKS,
  PORTFOLIO_TOPICS,
  type PortfolioTopicItem,
} from '../config/portfolio';
import { submitContactForm } from '../utils/contactClient';
import {
  MotionSubmitButton,
  PostalDeliveryScene,
  type DeliveryStatus,
} from './PostalDeliveryButton';
import { ProjectsModalPanel } from './ProjectsModalPanel';
import { GitHubLogo, LinkedInLogo } from './SocialLogos';

export type ActivePanel = 'about' | 'work' | 'cybersecurity' | 'contact' | null;

interface HeroModalProps {
  activePanel: ActivePanel;
  onClose: () => void;
  onOpenShowcase?: () => void;
  onOpenResume?: () => void;
  onOpenCertificates?: () => void;
}

function TopicCardIcon({ icon }: { icon: PortfolioTopicItem['icon'] }) {
  switch (icon) {
    case 'network':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 sm:h-[22px] sm:w-[22px]" aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="12" cy="4.5" r="1.7" />
          <circle cx="18.5" cy="8.2" r="1.7" />
          <circle cx="18.5" cy="15.8" r="1.7" />
          <circle cx="12" cy="19.5" r="1.7" />
          <circle cx="5.5" cy="15.8" r="1.7" />
          <circle cx="5.5" cy="8.2" r="1.7" />
          <path d="M12 9.8V6.2M13.9 10.9l3.1-1.8M13.9 13.1l3.1 1.8M12 14.2v3.6M10.1 13.1L7 14.9M10.1 10.9L7 9.1" strokeLinecap="round" />
        </svg>
      );
    case 'shield-globe':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="h-5 w-5 sm:h-[22px] sm:w-[22px]" aria-hidden="true">
          <path d="M12 3l7 3v5.4c0 4.6-3 8.4-7 9.6-4-1.2-7-5-7-9.6V6l7-3z" />
          <circle cx="12" cy="11.5" r="4" strokeWidth="1.5" />
          <path d="M8.3 11.5h7.4M12 7.5c1.2 1.1 1.8 2.4 1.8 4s-.6 2.9-1.8 4c-1.2-1.1-1.8-2.4-1.8-4s.6-2.9 1.8-4z" strokeWidth="1.4" />
        </svg>
      );
    case 'laptop-lock':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 sm:h-[22px] sm:w-[22px]" aria-hidden="true">
          <rect x="4" y="5" width="16" height="11" rx="1.8" />
          <path d="M2.5 18.5h19" />
          <rect x="9.8" y="9.8" width="4.4" height="3.6" rx="0.8" />
          <path d="M10.7 9.8V8.6a1.3 1.3 0 0 1 2.6 0v1.2" />
        </svg>
      );
    case 'design':
      return <PenTool className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
    case 'cube':
      return <Box className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
    case 'layout':
      return <LayoutGrid className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
    case 'pointer':
      return <MousePointerClick className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
    case 'terminal':
      return <Terminal className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden="true" />;
  }
}

export function HeroModal({
  activePanel,
  onClose,
  onOpenShowcase,
  onOpenResume,
  onOpenCertificates,
}: HeroModalProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>('idle');
  const [showPostalScene, setShowPostalScene] = useState(false);
  const [formBounds, setFormBounds] = useState({ width: 480, height: 320 });
  const formBoxRef = useRef<HTMLDivElement | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activePanel) {
      setDeliveryStatus('idle');
      setShowPostalScene(false);
      setErrorMessage(null);
      setStatusMessage(null);
    }
  }, [activePanel]);

  useEffect(() => {
    const node = formBoxRef.current;
    if (!node || activePanel !== 'contact') return;
    const updateBounds = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFormBounds({ width: rect.width, height: rect.height });
      }
    };
    updateBounds();
    const observer = new ResizeObserver(updateBounds);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activePanel]);

  useEffect(() => {
    if (!activePanel) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePanel, onClose]);

  const handleSubmitMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address so I can reply.');
      return;
    }
    if (cleanMessage.length < 5) {
      setErrorMessage('Please write a brief message (at least 5 characters).');
      return;
    }

    setSending(true);
    setDeliveryStatus('pending');
    setShowPostalScene(false);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const result = await submitContactForm({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        website,
      });

      if (!result.ok) {
        setDeliveryStatus('idle');
        setErrorMessage(result.message);
        return;
      }

      setDeliveryStatus('success');
      setShowPostalScene(true);
      setStatusMessage(result.message);
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  const resetFormFeedback = () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (deliveryStatus === 'success') {
      setDeliveryStatus('idle');
      setShowPostalScene(false);
    }
  };

  const formFilled = Boolean(
    senderName.trim() || senderEmail.trim() || subject.trim() || message.trim(),
  );
  const formReady =
    senderName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(senderEmail.trim()) &&
    message.trim().length >= 5;

  const topic =
    activePanel === 'about' || activePanel === 'work' || activePanel === 'cybersecurity'
      ? PORTFOLIO_TOPICS[activePanel]
      : null;

  return (
    <AnimatePresence>
      {activePanel && (
        <motion.div
          key="hero-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0A0C]/20 backdrop-blur-[6px] p-3 sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-modal-title"
            data-testid={`hero-modal-${activePanel}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="portfolio-glass-panel font-hero-display w-full max-w-[700px] rounded-[28px] p-5 sm:p-9 text-left relative max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/10 bg-white/95 text-[#2A0A0C] shadow-[0_6px_16px_-6px_rgba(42,10,12,0.16)] transition-all hover:bg-white hover:scale-105 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {activePanel === 'work' ? (
              <ProjectsModalPanel onClose={onClose} onOpenShowcase={onOpenShowcase} />
            ) : topic ? (
              <div>
                <div className="flex items-center gap-3.5 pr-12">
                  <p className="text-[11.5px] sm:text-[12px] font-bold uppercase tracking-[0.11em] text-[#8B0D18] whitespace-nowrap shrink-0">
                    {topic.eyebrow}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-[#8B0D18]/22 via-[#8B0D18]/8 to-transparent"
                  />
                </div>

                <h2
                  id="hero-modal-title"
                  className="mt-2.5 pr-12 text-[26px] sm:text-[38px] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#140507]"
                >
                  {topic.titlePrefix}{' '}
                  <span className="text-[#8B0D18]">{topic.titleAccent}</span>
                </h2>
                <p className="mt-2.5 max-w-[560px] text-[14px] sm:text-[15.5px] leading-[1.55] text-[#5C3F41]">
                  {topic.summary}
                </p>

                <div className="mt-6 space-y-3 sm:space-y-3.5">
                  {topic.items.map((item, idx) => (
                    <div
                      key={item.title}
                      className="rounded-[22px] sm:rounded-[26px] border border-white/95 bg-white/82 px-4 py-4 sm:px-6 sm:py-4.5 shadow-[0_10px_28px_-14px_rgba(42,10,12,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] transition-colors hover:bg-white/95"
                    >
                      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 shrink-0 pt-0.5 sm:pt-0">
                          <span className="w-8 sm:w-9 text-[22px] sm:text-[26px] font-extrabold tracking-[-0.03em] text-[#8B0D18] tabular-nums leading-none">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            aria-hidden="true"
                            className="hidden sm:block h-10 w-px bg-[#8B0D18]/18"
                          />
                          <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-[#FDE2E6] text-[#8B0D18]">
                            <TopicCardIcon icon={item.icon} />
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                            <h3 className="text-[15px] sm:text-[16.5px] font-bold tracking-[-0.012em] text-[#140507]">
                              {item.title}
                            </h3>
                            <span className="inline-flex items-center rounded-full bg-[#FDE2E6]/95 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-[11.5px] font-semibold text-[#8B0D18] whitespace-nowrap shrink-0">
                              {item.meta}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] sm:text-[13.5px] leading-[1.5] text-[#5C3F41]">
                            {item.detail}
                          </p>
                          {item.badges && item.badges.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {item.badges.map((badge) => (
                                <span
                                  key={badge}
                                  className="inline-flex items-center rounded-md border border-[#8B0D18]/12 bg-[#FFF6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#8B0D18]"
                                >
                                  {badge}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {activePanel === 'about' && (onOpenShowcase || onOpenResume) && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      {PORTFOLIO_SOCIAL_LINKS.map((social) => (
                        <a
                          key={social.id}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.ariaLabel}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#2A0A0C]/[0.08] text-[#8B0D18] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-white cursor-pointer"
                        >
                          {social.id === 'github' ? (
                            <GitHubLogo className="h-[17px] w-[17px]" />
                          ) : (
                            <LinkedInLogo className="h-[17px] w-[17px]" />
                          )}
                        </a>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {onOpenResume && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenResume();
                          }}
                          className="inline-flex items-center gap-2 rounded-full border border-[#2A0A0C]/15 bg-white/95 px-4 py-2.5 text-[13px] font-semibold text-[#2A0A0C] transition-colors hover:bg-white hover:text-[#8B0D18] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>View Text CV</span>
                        </button>
                      )}

                      {onOpenShowcase && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenShowcase();
                          }}
                          data-cursor-tone="accent"
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(139,13,24,0.5)] transition-all hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>View Full Project Gallery</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activePanel === 'cybersecurity' && onOpenCertificates && (
                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCertificates();
                      }}
                      data-cursor-tone="accent"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(139,13,24,0.5)] transition-all hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>View Verified Certificates</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3.5 pr-12">
                  <p className="text-[11.5px] sm:text-[12px] font-bold uppercase tracking-[0.11em] text-[#8B0D18] whitespace-nowrap shrink-0">
                    {PORTFOLIO_CONTACT_UI.modalEyebrow}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-[#8B0D18]/22 via-[#8B0D18]/8 to-transparent"
                  />
                </div>

                <h2
                  id="hero-modal-title"
                  className="mt-2.5 pr-12 text-[26px] sm:text-[36px] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#140507]"
                >
                  Send an <span className="text-[#8B0D18]">Email.</span>
                </h2>
                <p className="mt-2 max-w-[540px] text-[14px] sm:text-[15px] leading-[1.55] text-[#5C3F41]">
                  {PORTFOLIO_CONTACT_UI.modalSubtitle}
                </p>

                <div ref={formBoxRef} className="relative mt-5">
                  <PostalDeliveryScene
                    active={showPostalScene}
                    boundsWidth={formBounds.width}
                    boundsHeight={formBounds.height}
                    onComplete={() => setShowPostalScene(false)}
                  />

                  <form
                    onSubmit={handleSubmitMessage}
                    noValidate
                    className={`space-y-3 transition-opacity duration-300 ${
                      showPostalScene ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    {/* Step 01 Card: Sender Details */}
                    <div className="rounded-[22px] sm:rounded-[24px] border border-white/95 bg-white/82 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_10px_28px_-14px_rgba(42,10,12,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#8B0D18]/10">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <span className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.03em] text-[#8B0D18] tabular-nums leading-none">
                            01
                          </span>
                          <span aria-hidden="true" className="h-5 w-px bg-[#8B0D18]/18" />
                          <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#FDE2E6] text-[#8B0D18]">
                            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                          </span>
                          <span className="text-[14px] sm:text-[15px] font-bold text-[#140507]">
                            Your Details
                          </span>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-[#FDE2E6]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#8B0D18] whitespace-nowrap shrink-0">
                          Sender · Reply
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-[12.5px] font-semibold text-[#2A0A0C] mb-1"
                          >
                            Your name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            maxLength={100}
                            value={senderName}
                            onChange={(e) => {
                              resetFormFeedback();
                              setSenderName(e.target.value);
                            }}
                            placeholder="Alex"
                            className="w-full rounded-xl border border-[#2A0A0C]/12 bg-[#FDF8F7] px-3.5 py-2 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#8B0D18]/30 focus:bg-white transition-colors"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-[12.5px] font-semibold text-[#2A0A0C] mb-1"
                          >
                            Your email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            maxLength={160}
                            value={senderEmail}
                            onChange={(e) => {
                              resetFormFeedback();
                              setSenderEmail(e.target.value);
                            }}
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-[#2A0A0C]/12 bg-[#FDF8F7] px-3.5 py-2 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#8B0D18]/30 focus:bg-white transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Step 02 Card: Message Brief */}
                    <div className="rounded-[22px] sm:rounded-[24px] border border-white/95 bg-white/82 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_10px_28px_-14px_rgba(42,10,12,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#8B0D18]/10">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <span className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.03em] text-[#8B0D18] tabular-nums leading-none">
                            02
                          </span>
                          <span aria-hidden="true" className="h-5 w-px bg-[#8B0D18]/18" />
                          <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#FDE2E6] text-[#8B0D18]">
                            <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                          </span>
                          <span className="text-[14px] sm:text-[15px] font-bold text-[#140507]">
                            Message Brief
                          </span>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-[#FDE2E6]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#8B0D18] whitespace-nowrap shrink-0">
                          Direct · Private
                        </span>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        <div>
                          <label
                            htmlFor="contact-subject"
                            className="block text-[12.5px] font-semibold text-[#2A0A0C] mb-1"
                          >
                            Subject <span className="text-[#684446] font-normal">(optional)</span>
                          </label>
                          <input
                            id="contact-subject"
                            type="text"
                            maxLength={150}
                            value={subject}
                            onChange={(e) => {
                              resetFormFeedback();
                              setSubject(e.target.value);
                            }}
                            placeholder="Design, IT, or cybersecurity inquiry"
                            className="w-full rounded-xl border border-[#2A0A0C]/12 bg-[#FDF8F7] px-3.5 py-2 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#8B0D18]/30 focus:bg-white transition-colors"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-message"
                            className="block text-[12.5px] font-semibold text-[#2A0A0C] mb-1"
                          >
                            Message
                          </label>
                          <textarea
                            id="contact-message"
                            rows={2}
                            required
                            maxLength={4000}
                            value={message}
                            onChange={(e) => {
                              resetFormFeedback();
                              setMessage(e.target.value);
                            }}
                            placeholder="What are we building together?"
                            className="w-full rounded-xl border border-[#2A0A0C]/12 bg-[#FDF8F7] px-3.5 py-2 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#8B0D18]/30 focus:bg-white transition-colors resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Hidden honeypot input to block automated spam without affecting users */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="sr-only"
                    />

                    {errorMessage && (
                      <p
                        role="alert"
                        data-testid="contact-error"
                        className="rounded-xl border border-[#8B0D18]/25 bg-[#8B0D18]/[0.06] px-3.5 py-2 text-[13px] font-medium text-[#8B0D18]"
                      >
                        {errorMessage}
                      </p>
                    )}

                    {statusMessage && (
                      <p
                        role="status"
                        data-testid="contact-success"
                        className="inline-flex w-full items-center gap-2 rounded-xl border border-[#8B0D18]/20 bg-[#8B0D18]/[0.06] px-3.5 py-2 text-[13px] font-medium text-[#2A0A0C]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B0D18]" />
                        <span>{statusMessage}</span>
                      </p>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5C3F41]">
                        <Shield className="h-3.5 w-3.5 shrink-0 text-[#8B0D18]" />
                        <span>{PORTFOLIO_CONTACT_UI.privacyNote}</span>
                      </span>
                      <MotionSubmitButton
                        status={deliveryStatus}
                        filled={formFilled}
                        ready={formReady}
                        label="Send Message"
                        pendingLabel="Sending..."
                        successLabel="Message received"
                      />
                    </div>
                  </form>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
