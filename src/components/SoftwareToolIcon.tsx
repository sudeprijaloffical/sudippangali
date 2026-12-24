import { publicAssetUrl } from '../config/portfolio';

interface SoftwareToolIconProps {
  code: string;
  name: string;
  className?: string;
}

/**
 * Crisp vector brand app icons matching the original desktop/mobile icons
 * for Adobe Photoshop, Illustrator, Lightroom, CapCut, Canva, Figma, and Notion.
 * Rendered inline as SVGs so they stay Retina-sharp and work reliably offline.
 */
export function SoftwareToolIcon({ code, name, className = 'h-11 w-11' }: SoftwareToolIconProps) {
  const baseClass = `${className} shrink-0 rounded-[11px] shadow-[0_6px_14px_-6px_rgba(20,5,7,0.32)]`;

  switch (code) {
    case 'Ps':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <rect width="48" height="48" rx="10.5" fill="#001E36" />
          <rect
            x="1"
            y="1"
            width="46"
            height="46"
            rx="9.5"
            stroke="#31A8FF"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <path
            d="M11.6 33.4V14.4h7.15c3.95 0 6.55 2.22 6.55 5.95 0 3.72-2.66 6.08-6.68 6.08h-2.95v6.97H11.6Zm4.07-10.42h2.78c1.73 0 2.78-.98 2.78-2.6 0-1.6-1.05-2.55-2.78-2.55h-2.78v5.15Z"
            fill="#31A8FF"
          />
          <path
            d="M32.42 33.76c-2.68 0-4.97-.86-6.28-1.92l1.2-2.85c1.14.87 2.86 1.62 4.86 1.62 1.66 0 2.52-.62 2.52-1.56 0-1.02-.86-1.45-2.94-2.06-2.98-.88-4.98-2.02-4.98-4.74 0-2.78 2.26-4.76 5.94-4.76 2.15 0 4.02.58 5.26 1.4l-1.15 2.74c-.98-.6-2.36-1.16-3.98-1.16-1.42 0-2.24.58-2.24 1.46 0 .92.76 1.32 2.8 1.92 3.12.9 5.14 2.02 5.14 4.84 0 3.06-2.34 5.06-6.15 5.06Z"
            fill="#31A8FF"
          />
        </svg>
      );

    case 'Ai':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <rect width="48" height="48" rx="10.5" fill="#330000" />
          <rect
            x="1"
            y="1"
            width="46"
            height="46"
            rx="9.5"
            stroke="#FF9A00"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <path
            d="M23.62 33.4h-4.38l-1.44-4.42h-6.64L9.72 33.4H5.48l6.76-19h4.62l6.76 19Zm-6.86-7.74-2.28-7.08-2.28 7.08h4.56Z"
            fill="#FF9A00"
          />
          <path
            d="M29.42 17.54c-1.36 0-2.3-.9-2.3-2.16 0-1.26.94-2.16 2.3-2.16 1.38 0 2.3.9 2.3 2.16 0 1.26-.92 2.16-2.3 2.16ZM27.44 33.4V19.6h3.96v13.8h-3.96Z"
            fill="#FF9A00"
            transform="translate(1.9 0)"
          />
        </svg>
      );

    case 'Lr':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <rect width="48" height="48" rx="10.5" fill="#001E36" />
          <rect
            x="1"
            y="1"
            width="46"
            height="46"
            rx="9.5"
            stroke="#31A8FF"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <path d="M12.2 33.4V14.4h4.14v15.42h7.98v3.58H12.2Z" fill="#31A8FF" />
          <path
            d="M27.38 33.4V19.48h3.76v2.76c.86-1.88 2.4-3.04 4.5-3.04.46 0 .88.06 1.18.14l-.18 3.74c-.36-.08-.8-.14-1.32-.14-2.34 0-3.98 1.54-3.98 4.46v6h-3.96Z"
            fill="#31A8FF"
          />
        </svg>
      );

    case 'Cc':
      return (
        <span
          className={`${baseClass} inline-flex items-center justify-center overflow-hidden bg-white border border-[#140507]/12`}
        >
          <img
            src={publicAssetUrl('assets/aistudio/image_ed1055d5.png')}
            alt={`${name} icon`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain scale-[1.08]"
          />
        </span>
      );

    case 'Cv':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <defs>
            <linearGradient id="canva-bg" x1="4" y1="6" x2="44" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="52%" stopColor="#3E6CE8" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="10.5" fill="url(#canva-bg)" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12.6"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="Georgia, 'Times New Roman', serif"
            letterSpacing="-0.3"
          >
            Canva
          </text>
        </svg>
      );

    case 'Fg':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <rect width="48" height="48" rx="10.5" fill="#1E1E1E" />
          <rect
            x="0.75"
            y="0.75"
            width="46.5"
            height="46.5"
            rx="9.75"
            stroke="#FFFFFF"
            strokeOpacity="0.08"
            strokeWidth="1.2"
          />
          <g transform="translate(13.5, 8.2) scale(1.05)">
            {/* Bottom-left mint teardrop */}
            <path d="M5 30a5 5 0 0 0 5-5v-5H5a5 5 0 0 0 0 10Z" fill="#0ACF83" />
            {/* Mid-left purple */}
            <path d="M0 15a5 5 0 0 1 5-5h5v10H5a5 5 0 0 1-5-5Z" fill="#A259FF" />
            {/* Top-left red-orange */}
            <path d="M0 5a5 5 0 0 1 5-5h5v10H5A5 5 0 0 1 0 5Z" fill="#F24E1E" />
            {/* Top-right coral */}
            <path d="M10 0h5a5 5 0 0 1 0 10h-5V0Z" fill="#FF7262" />
            {/* Mid-right sky blue circle */}
            <circle cx="15" cy="15" r="5" fill="#1ABCFE" />
          </g>
        </svg>
      );

    case 'N':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          role="img"
          aria-label={`${name} icon`}
          className={baseClass}
        >
          <rect width="48" height="48" rx="10.5" fill="#FFFFFF" />
          <rect
            x="0.75"
            y="0.75"
            width="46.5"
            height="46.5"
            rx="9.75"
            stroke="#140507"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
          {/* Authentic Notion 3D tilted cube mark */}
          <path
            d="M11.6 12.1L30.2 10.6C32.4 10.4 33 10.6 34.4 11.6L38.3 14.3C39 14.8 39.2 15 39.2 15.6V34.1C39.2 35.6 38.6 36.4 36.9 36.5L15.4 37.8C14 37.9 13.4 37.7 12.7 36.8L9.6 32.8C8.9 31.8 8.6 31.1 8.6 30.1V15.3C8.6 13.6 9.3 12.3 11.6 12.1Z"
            fill="#FFFFFF"
          />
          <path
            d="M10.4 14.4L13.1 16.5C13.7 16.9 14 17 15.1 16.9L36.2 15.7M13.5 16.9V35.8M11.6 12.1L30.2 10.6C32.4 10.4 33 10.6 34.4 11.6L38.3 14.3C39 14.8 39.2 15 39.2 15.6V34.1C39.2 35.6 38.6 36.4 36.9 36.5L15.4 37.8C14 37.9 13.4 37.7 12.7 36.8L9.6 32.8C8.9 31.8 8.6 31.1 8.6 30.1V15.3C8.6 13.6 9.3 12.3 11.6 12.1Z"
            stroke="#000000"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M18.9 21.1V20.1L23.9 19.8L29.6 28.7V20.9L27.9 20.6V19.6L33.2 19.3V20.3L31.7 20.7V32.4L29.5 32.6L22.5 21.8V31.5L24.4 31.9V32.9L19.1 33.2V32.2L20.8 31.8V21.5L18.9 21.1Z"
            fill="#000000"
          />
        </svg>
      );

    default:
      return (
        <span
          aria-hidden="true"
          className={`${baseClass} inline-flex items-center justify-center bg-[#7B0B15] text-[14px] font-black text-white`}
        >
          {code}
        </span>
      );
  }
}
