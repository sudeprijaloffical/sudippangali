import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Loader2, Shield, X } from 'lucide-react';
import { PORTFOLIO_CONTACT_UI, PORTFOLIO_TOPICS } from '../config/portfolio';

export type ActivePanel = 'work' | 'cybersecurity' | 'contact' | null;

interface HeroModalProps {
  activePanel: ActivePanel;
  onClose: () => void;
  onOpenShowcase?: () => void;
}

export function HeroModal({ activePanel, onClose, onOpenShowcase }: HeroModalProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activePanel) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          website,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMessage(
          payload.error ||
            payload.message ||
            'Could not send your message right now. Please try again.',
        );
        return;
      }

      setStatusMessage(payload.message || 'Message sent! Thank you for reaching out.');
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMessage('Network error while sending your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const topic =
    activePanel === 'work' || activePanel === 'cybersecurity'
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0A0C]/20 backdrop-blur-sm p-4 sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="portfolio-glass-panel w-full max-w-xl rounded-[24px] p-6 sm:p-8 text-left relative max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A0A0C]/15 bg-[#F9EBE7]/80 text-[#2A0A0C] transition-colors hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {topic ? (
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#992B2E]">
                  {topic.eyebrow}
                </p>
                <h2
                  id="hero-modal-title"
                  className="mt-1.5 text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#2A0A0C]"
                >
                  {topic.title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[#684446]">
                  {topic.summary}
                </p>

                <div className="mt-6 space-y-3">
                  {topic.items.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#2A0A0C]/[0.09] bg-[#FFF8F6]/70 p-4 transition-colors hover:bg-[#FFFBF9]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-[15px] font-semibold text-[#2A0A0C]">
                          {item.title}
                        </h3>
                        <span className="shrink-0 text-[12px] font-medium text-[#684446]">
                          {item.meta}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-[#684446]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
                {activePanel === 'work' && onOpenShowcase && (
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenShowcase();
                      }}
                      data-cursor-tone="accent"
                      className="inline-flex items-center gap-2 rounded-full bg-[#992B2E] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#7F2225] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>View Live Laptop Showcase</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#992B2E]">
                  {PORTFOLIO_CONTACT_UI.modalEyebrow}
                </p>
                <h2
                  id="hero-modal-title"
                  className="mt-1.5 text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#2A0A0C]"
                >
                  {PORTFOLIO_CONTACT_UI.modalTitle}
                </h2>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#684446]">
                  {PORTFOLIO_CONTACT_UI.modalSubtitle}
                </p>

                <form onSubmit={handleSubmitMessage} noValidate className="mt-5 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[13px] font-medium text-[#2A0A0C] mb-1"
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
                          setErrorMessage(null);
                          setStatusMessage(null);
                          setSenderName(e.target.value);
                        }}
                        placeholder="Alex"
                        className="w-full rounded-xl border border-[#2A0A0C]/15 bg-[#FFF9F7]/90 px-3.5 py-2.5 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#992B2E]/30"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[13px] font-medium text-[#2A0A0C] mb-1"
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
                          setErrorMessage(null);
                          setStatusMessage(null);
                          setSenderEmail(e.target.value);
                        }}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#2A0A0C]/15 bg-[#FFF9F7]/90 px-3.5 py-2.5 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#992B2E]/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-[13px] font-medium text-[#2A0A0C] mb-1"
                    >
                      Subject <span className="text-[#684446] font-normal">(optional)</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      maxLength={150}
                      value={subject}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setStatusMessage(null);
                        setSubject(e.target.value);
                      }}
                      placeholder="Design, IT, or cybersecurity inquiry"
                      className="w-full rounded-xl border border-[#2A0A0C]/15 bg-[#FFF9F7]/90 px-3.5 py-2.5 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#992B2E]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[13px] font-medium text-[#2A0A0C] mb-1"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      maxLength={4000}
                      value={message}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setStatusMessage(null);
                        setMessage(e.target.value);
                      }}
                      placeholder="What are we building together?"
                      className="w-full rounded-xl border border-[#2A0A0C]/15 bg-[#FFF9F7]/90 px-3.5 py-2.5 text-[14px] text-[#2A0A0C] placeholder:text-[#684446]/60 focus:outline-none focus:ring-2 focus:ring-[#992B2E]/30 resize-none"
                    />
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
                      className="rounded-xl border border-[#992B2E]/25 bg-[#992B2E]/[0.06] px-3.5 py-2 text-[13px] font-medium text-[#992B2E]"
                    >
                      {errorMessage}
                    </p>
                  )}

                  {statusMessage && (
                    <p
                      role="status"
                      data-testid="contact-success"
                      className="inline-flex w-full items-center gap-2 rounded-xl border border-emerald-700/20 bg-emerald-50/80 px-3.5 py-2.5 text-[13px] font-medium text-emerald-900"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{statusMessage}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#684446]">
                      <Shield className="h-3.5 w-3.5 shrink-0" />
                      <span>{PORTFOLIO_CONTACT_UI.privacyNote}</span>
                    </span>
                    <button
                      type="submit"
                      disabled={sending}
                      data-testid="contact-submit"
                      data-cursor-tone="accent"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#992B2E] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#7F2225] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {sending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Email</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
