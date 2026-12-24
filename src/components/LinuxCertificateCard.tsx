import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Maximize2,
  Printer,
  QrCode,
  Terminal,
  X,
} from 'lucide-react';
import {
  LINUX_UNHATCHED_META,
  LINUX_UNHATCHED_SKILLS,
} from '../config/linuxCredential';
import { computeSpriteCropStyle } from '../utils/smoothScroll';

interface LinuxCertificateCardProps {
  onOpenLightbox: () => void;
}

interface CropBox {
  boxX: number;
  boxY: number;
  boxWidth: number;
  boxHeight: number;
}

function DocumentCropImage({
  box,
  alt,
  className = '',
  imgClassName = '',
}: {
  box: CropBox;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const crop = useMemo(
    () =>
      computeSpriteCropStyle({
        sheetWidth: LINUX_UNHATCHED_META.sheetWidth,
        sheetHeight: LINUX_UNHATCHED_META.sheetHeight,
        boxWidth: box.boxWidth,
        boxHeight: box.boxHeight,
        boxX: box.boxX,
        boxY: box.boxY,
      }),
    [box.boxHeight, box.boxWidth, box.boxX, box.boxY],
  );

  return (
    <div
      style={{ aspectRatio: crop.aspectRatio }}
      className={`relative overflow-hidden select-none ${className}`}
    >
      <img
        src={LINUX_UNHATCHED_META.imageSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        draggable={false}
        style={{
          width: crop.imgWidthPercent,
          height: crop.imgHeightPercent,
          left: crop.imgLeftPercent,
          top: crop.imgTopPercent,
        }}
        className={`absolute max-w-none mix-blend-multiply ${imgClassName}`}
      />
    </div>
  );
}

function GuillocheWaveWatermark({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  const paths = useMemo(() => {
    const lines: string[] = [];
    for (let i = 0; i < 22; i++) {
      const yOffset = i * 6.8;
      const cx1 = 300 + i * 16;
      const cy1 = -40 + yOffset * 0.9;
      const cx2 = 670 - i * 8;
      const cy2 = 175 + yOffset * 0.45;
      const endY = 6 + yOffset * 1.45;
      lines.push(`M ${-60 + i * 26} ${190 + yOffset * 0.3} C ${cx1} ${cy1}, ${cx2} ${cy2}, 1060 ${endY}`);
    }
    return lines;
  }, []);

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 1000 320"
      preserveAspectRatio="xMaxYMin slice"
      initial={prefersReducedMotion ? undefined : { opacity: 0 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute inset-x-0 top-0 h-[28%] sm:h-[42%] w-full select-none opacity-55 sm:opacity-100"
    >
      {paths.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke={idx > 14 ? '#BCC9D4' : '#DCE4EA'}
          strokeWidth={idx % 4 === 0 ? 1.15 : 0.85}
          opacity={Math.max(0.28, 0.85 - Math.abs(idx - 12) * 0.035)}
        />
      ))}
    </motion.svg>
  );
}

export function LinuxCertificateCard({ onOpenLightbox }: LinuxCertificateCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isCardInView = useInView(cardRef, { once: true, amount: 'some' });
  const shouldShow = prefersReducedMotion || isCardInView;
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [exploredIds, setExploredIds] = useState<Set<string>>(() => new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  // Smooth subtle 3D tilt for fine desktop pointers
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 190, damping: 24, mass: 0.4 });
  const smoothY = useSpring(pointerY, { stiffness: 190, damping: 24, mass: 0.4 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.2, 2.2]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [1.8, -1.8]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse' || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
      pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
    },
    [pointerX, pointerY, prefersReducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  useEffect(() => {
    if (!qrOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQrOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [qrOpen]);

  const handleToggleSkill = useCallback((id: string) => {
    setActiveSkillId((prev) => (prev === id ? null : id));
    setExploredIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleCopyCommand = useCallback(async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = command;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 1800);
  }, []);

  const handleDownload = useCallback(() => {
    const link = document.createElement('a');
    link.href = LINUX_UNHATCHED_META.imageSrc;
    link.download = 'Sudip-Pangali-Linux-Unhatched-Certificate.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const exploredCount = exploredIds.size;

  return (
    <div
      data-testid="linux-certificate-featured"
      className="w-full max-w-[980px] mx-auto"
    >
      {/* Subtle perspective wrapper */}
      <div style={{ perspective: '1400px' }}>
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 26, scale: 0.985 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          style={prefersReducedMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="group relative bg-[#EAEAEA] p-[5px] sm:p-[9px] rounded-[6px] shadow-[0_24px_60px_-24px_rgba(12,34,64,0.28),0_4px_18px_-6px_rgba(42,10,12,0.12)] print:shadow-none print:p-0"
        >
          {/* Inner Authentic Crisp White Document Surface */}
          <article
            aria-label="Linux Unhatched Statement of Achievement for Sudip Pangali"
            className="relative overflow-hidden bg-white border border-[#D4D8DD] px-5 py-6 sm:px-10 sm:py-9 md:px-14 md:py-10 text-[#1A1A1A]"
          >
            {/* Upper-Right Guilloché Vector Waves */}
            <GuillocheWaveWatermark prefersReducedMotion={prefersReducedMotion} />

            {/* Subtle Hover Foil Sheen */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#00A8E0]/[0.045] to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full print:hidden"
              />
            )}

            <div className="relative z-10">
              {/* Top Brand Logos Row (Exact Cisco Networking Academy + NDG pairing) */}
              <div className="flex items-center justify-between gap-4 sm:gap-8 sm:max-w-[74%]">
                <DocumentCropImage
                  box={LINUX_UNHATCHED_META.crops.ciscoLogo}
                  alt="Cisco Networking Academy"
                  className="w-[140px] sm:w-[178px] md:w-[196px] shrink-0"
                />
                <DocumentCropImage
                  box={LINUX_UNHATCHED_META.crops.ndgLogo}
                  alt="NDG"
                  className="w-[96px] sm:w-[126px] md:w-[142px] shrink-0"
                />
              </div>

              {/* Document Title */}
              <motion.h3
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
                animate={shouldShow ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 sm:mt-7 font-sans font-bold tracking-[-0.025em] leading-[1.1] text-[#0C2340] text-[clamp(1.6rem,4.2vw,2.55rem)]"
              >
                {LINUX_UNHATCHED_META.title}
              </motion.h3>

              {/* Recipient Name */}
              <motion.p
                initial={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                animate={shouldShow ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 sm:mt-6 italic font-medium tracking-[-0.01em] text-[#0082B3] text-[clamp(1.3rem,2.8vw,1.75rem)]"
              >
                {LINUX_UNHATCHED_META.recipient}
              </motion.p>

              {/* Achievement Statement */}
              <p className="mt-2.5 sm:mt-3 max-w-[780px] italic leading-[1.45] text-[#222222] text-[14px] sm:text-[16.5px] md:text-[17.5px]">
                has successfully achieved student level credential for completing the{' '}
                <strong className="font-semibold italic text-[#111111]">
                  {LINUX_UNHATCHED_META.courseName}
                </strong>{' '}
                course, provided by Cisco Networking Academy in collaboration with NDG.
              </p>

              {/* Lead-In */}
              <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-between gap-2">
                <p className="italic text-[#222222] text-[14px] sm:text-[16.5px]">
                  The graduate is able to proficiently:
                </p>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#007CA8] print:hidden">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Click any skill to preview its command</span>
                </span>
              </div>

              {/* Interactive 9-Item Verbatim Competency List */}
              <ul className="mt-2 sm:mt-2.5 space-y-0.5">
                {LINUX_UNHATCHED_SKILLS.map((skill, idx) => {
                  const isOpen = activeSkillId === skill.id;
                  const isExplored = exploredIds.has(skill.id);
                  const isCopied = copiedId === skill.id;

                  return (
                    <motion.li
                      key={skill.id}
                      initial={prefersReducedMotion ? undefined : { opacity: 0, x: -6 }}
                      animate={shouldShow ? { opacity: 1, x: 0 } : undefined}
                      transition={{
                        duration: 0.3,
                        delay: prefersReducedMotion ? 0 : 0.03 * idx,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="rounded-md"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleSkill(skill.id)}
                        aria-expanded={isOpen}
                        data-testid={`linux-skill-${skill.id}`}
                        className={`w-full flex items-start justify-between gap-3 rounded-md px-2 sm:px-2.5 py-1 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0082B3] ${
                          isOpen
                            ? 'bg-[#EEF7FB] text-[#0C2340]'
                            : 'hover:bg-[#F3F8FA] text-[#222222]'
                        }`}
                      >
                        <span className="flex items-start gap-2.5 sm:gap-3 text-[13.5px] sm:text-[15.5px] leading-[1.4] italic">
                          <span
                            aria-hidden="true"
                            className={`mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full transition-colors ${
                              isExplored ? 'bg-[#3C9A47]' : 'bg-[#222222]'
                            }`}
                          />
                          <span>{skill.statement}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 shrink-0 print:hidden">
                          {isExplored && (
                            <Check
                              className="h-3.5 w-3.5 text-[#3C9A47]"
                              aria-label="Explored"
                            />
                          )}
                          <ChevronDown
                            aria-hidden="true"
                            className={`h-4 w-4 text-[#0082B3]/70 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#0082B3]' : ''
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key={`${skill.id}-panel`}
                            initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden print:hidden"
                          >
                            <div className="mx-2 sm:mx-5 my-1.5 rounded-lg border border-[#0C2340]/15 bg-[#0C2340] p-3 sm:p-4 text-[#E6F1F8] shadow-inner">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                                <span className="text-[11px] font-mono text-[#7DD3FC]">
                                  sudip@linux:~$
                                </span>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleCopyCommand(skill.id, skill.command);
                                  }}
                                  data-testid={`linux-copy-${skill.id}`}
                                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium text-white/90 bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                                >
                                  {isCopied ? (
                                    <Check className="h-3 w-3 text-[#6EE7B7]" aria-hidden="true" />
                                  ) : (
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                  )}
                                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                </button>
                              </div>
                              <pre className="mt-2 overflow-x-auto font-mono text-[12px] sm:text-[13px] leading-relaxed text-[#F8FAFC]">
                                <code>{`$ ${skill.command}`}</code>
                              </pre>
                              <pre className="mt-1.5 overflow-x-auto font-mono text-[11.5px] sm:text-[12.5px] leading-relaxed text-[#94E2D5]">
                                <code>{skill.sampleOutput}</code>
                              </pre>
                              <p className="mt-2 text-[12px] leading-snug text-white/75 font-sans not-italic">
                                {skill.explanation}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  );
                })}
              </ul>

              {/* Bottom Seal, Real Scannable QR Code & Animated Signature Row */}
              <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-12 items-end gap-6 sm:gap-4">
                {/* Left: Verified Badge + QR Code */}
                <div className="sm:col-span-6 flex items-end gap-5 sm:gap-6">
                  <motion.div
                    initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
                    animate={shouldShow ? { opacity: 1, scale: 1 } : undefined}
                    transition={{ duration: 0.45, delay: 0.12 }}
                    className="relative shrink-0"
                  >
                    <DocumentCropImage
                      box={LINUX_UNHATCHED_META.crops.verifiedBadge}
                      alt="Cisco Networking Academy Verified Linux Unhatched Badge"
                      className="w-[78px] sm:w-[88px] md:w-[94px] rounded-[8px]"
                    />
                    {!prefersReducedMotion && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 flex h-3 w-3 print:hidden"
                      >
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-70" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-[#22C55E] ring-2 ring-white" />
                      </span>
                    )}
                  </motion.div>

                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    aria-label="Enlarge QR code to verify certificate"
                    data-testid="linux-qr-button"
                    className="group/qr flex flex-col items-center gap-1 rounded-md p-1 transition-colors hover:bg-[#F3F8FA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0082B3]"
                  >
                    <DocumentCropImage
                      box={LINUX_UNHATCHED_META.crops.qrCode}
                      alt="QR code to verify Linux Unhatched certificate"
                      className="w-[62px] sm:w-[70px] transition-transform duration-200 group-hover/qr:scale-105"
                    />
                    <span className="text-[11px] italic text-[#333333] group-hover/qr:text-[#0082B3]">
                      Scan to Verify
                    </span>
                  </button>
                </div>

                {/* Right: Animated Handwritten Signature Block */}
                <div className="sm:col-span-6 flex flex-col sm:items-end justify-end">
                  <motion.div
                    data-testid="linux-signature-block"
                    initial={
                      prefersReducedMotion
                        ? undefined
                        : { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }
                    }
                    animate={
                      shouldShow
                        ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
                        : undefined
                    }
                    transition={{ duration: 0.95, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-[250px] sm:max-w-[270px]"
                  >
                    <DocumentCropImage
                      box={LINUX_UNHATCHED_META.crops.signatureBlock}
                      alt="Signed by Lynn Bloomer, Director, Cisco Networking Academy"
                      className="w-full"
                    />
                  </motion.div>
                </div>
              </div>

              {/* Bottom-Left Issued Date */}
              <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11.5px] sm:text-[12px] font-medium text-[#0082B3] tabular-nums">
                  Issued on: {LINUX_UNHATCHED_META.issuedDate}
                </p>
                <p className="text-[11.5px] text-[#5C6B73] tabular-nums print:hidden">
                  {exploredCount} / {LINUX_UNHATCHED_SKILLS.length} commands explored
                </p>
              </div>
            </div>
          </article>
        </motion.div>
      </div>

      {/* Functional Action Toolbar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-b border-[#2A0A0C]/12 py-3 px-1 print:hidden">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#5C3F41]">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[#22C55E]"
          />
          <span>Interactive Statement of Achievement · Cisco &amp; NDG</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            data-testid="linux-action-verify"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A0A0C]/20 bg-white px-3.5 py-2 min-h-[38px] text-[12.5px] font-semibold text-[#2A0A0C] transition-colors hover:border-[#0082B3]/50 hover:text-[#0082B3] cursor-pointer whitespace-nowrap"
          >
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Verify QR</span>
          </button>

          <button
            type="button"
            onClick={onOpenLightbox}
            data-testid="linux-action-inspect"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A0A0C]/20 bg-white px-3.5 py-2 min-h-[38px] text-[12.5px] font-semibold text-[#2A0A0C] transition-colors hover:border-[#8B0D18]/40 hover:text-[#8B0D18] cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect Original</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            data-testid="linux-action-download"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A0A0C]/20 bg-white px-3.5 py-2 min-h-[38px] text-[12.5px] font-semibold text-[#2A0A0C] transition-colors hover:border-[#8B0D18]/40 hover:text-[#8B0D18] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            data-testid="linux-action-print"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0C2340] px-4 py-2 min-h-[38px] text-[12.5px] font-semibold text-white transition-colors hover:bg-[#143760] cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* High-Contrast QR Verification Modal */}
      <AnimatePresence>
        {qrOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Scan QR code to verify Linux Unhatched credential"
            data-testid="linux-qr-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2340]/55 backdrop-blur-[5px] print:hidden"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[368px] rounded-[20px] bg-white border border-[#0C2340]/15 p-6 text-center shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0C2340]/10">
                <p className="text-sm font-bold text-[#0C2340]">Scan to Verify</p>
                <button
                  type="button"
                  onClick={() => setQrOpen(false)}
                  aria-label="Close QR verification modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0C2340]/15 text-[#0C2340] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 flex justify-center rounded-xl bg-white p-4 border border-[#E2E8F0]">
                <DocumentCropImage
                  box={LINUX_UNHATCHED_META.crops.qrCode}
                  alt="Enlarged verification QR code for Linux Unhatched"
                  className="w-[210px]"
                  imgClassName="[image-rendering:pixelated]"
                />
              </div>
              <p className="mt-4 text-xs font-semibold text-[#0082B3]">
                {LINUX_UNHATCHED_META.courseName} · {LINUX_UNHATCHED_META.recipient}
              </p>
              <p className="mt-1 text-xs text-[#5C6B73]">
                Issued {LINUX_UNHATCHED_META.issuedDate}
              </p>
              <p className="text-xs text-[#5C6B73]">
                Cisco Networking Academy &amp; NDG
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
