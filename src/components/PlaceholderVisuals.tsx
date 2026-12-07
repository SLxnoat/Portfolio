import { useState } from 'react';
import { validateUrl } from '../utils/sanitize';

interface AvatarFrameProps {
  avatarUrl: string | null;
  fullName: string;
  monogram: string;
}

export function AvatarFrame({ avatarUrl, fullName, monogram }: AvatarFrameProps) {
  const [imgError, setImgError] = useState(false);
  const safeSrc = validateUrl(avatarUrl);
  const showImage = Boolean(safeSrc && !imgError);

  return (
    <div className="relative aspect-[4/5] w-full max-w-[360px] mx-auto rounded-xl border border-white/10 bg-surface overflow-hidden">
      {/* Corner reticle ticks */}
      <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-emerald/60" aria-hidden="true" />
      <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-emerald/60" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-emerald/60" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-emerald/60" aria-hidden="true" />

      {showImage && safeSrc ? (
        <img
          src={safeSrc}
          alt={`${fullName} portrait`}
          className="h-full w-full object-cover object-top"
          loading="eager"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center bg-telemetry-grid p-8 text-center"
          role="img"
          aria-label={`${fullName} geometric monogram placeholder`}
        >
          <svg
            viewBox="0 0 120 120"
            className="mb-5 h-28 w-28 text-emerald/80"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="60,8 108,34 108,86 60,112 12,86 12,34"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="rgba(16,185,129,0.06)"
            />
            <polygon
              points="60,22 96,42 96,78 60,98 24,78 24,42"
              stroke="rgba(56,189,248,0.45)"
              strokeWidth="1"
            />
            <text
              x="60"
              y="66"
              textAnchor="middle"
              fill="#F4F4F5"
              fontFamily="Space Grotesk, sans-serif"
              fontSize="24"
              fontWeight="700"
              letterSpacing="2"
            >
              {monogram || 'CMB'}
            </text>
          </svg>
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            // AVATAR_SLOT_READY
          </span>
        </div>
      )}
    </div>
  );
}

interface ProjectThumbnailProps {
  thumbnailUrl: string | null;
  title: string;
  category: string;
}

export function ProjectThumbnail({ thumbnailUrl, title, category }: ProjectThumbnailProps) {
  const [imgError, setImgError] = useState(false);
  const safeSrc = validateUrl(thumbnailUrl);
  const showImage = Boolean(safeSrc && !imgError);

  return (
    <div className="relative aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-canvas">
      {showImage && safeSrc ? (
        <img
          src={safeSrc}
          alt={`${title} preview`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center bg-telemetry-grid px-4 text-center"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 320 180"
            className="absolute inset-0 h-full w-full opacity-35"
            fill="none"
          >
            <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <line x1="160" y1="0" x2="160" y2="180" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <circle cx="160" cy="90" r="42" stroke="rgba(16,185,129,0.45)" strokeWidth="1" />
            <circle cx="160" cy="90" r="68" stroke="rgba(56,189,248,0.25)" strokeWidth="1" />
          </svg>
          <span className="relative z-10 rounded border border-emerald/30 bg-surface/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald">
            {category}
          </span>
        </div>
      )}
    </div>
  );
}
