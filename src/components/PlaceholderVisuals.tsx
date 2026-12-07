import { useState } from 'react';
import { validateUrl } from '../utils/sanitize';

interface AvatarFrameProps {
  avatarUrl: string | null;
  fullName: string;
  monogram: string;
  locationLabel?: string;
}

export function AvatarFrame({
  avatarUrl,
  fullName,
  monogram,
  locationLabel = 'SYS // NODE_01',
}: AvatarFrameProps) {
  const [imgError, setImgError] = useState(false);
  const safeSrc = validateUrl(avatarUrl);
  const showImage = Boolean(safeSrc && !imgError);

  return (
    <div className="group relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-xl border border-white/10 bg-surface transition-colors hover:border-emerald/40">
      {/* Corner crosshairs (+) */}
      <span className="pointer-events-none absolute left-2.5 top-2 z-20 font-mono text-xs text-emerald/75" aria-hidden="true">
        +
      </span>
      <span className="pointer-events-none absolute right-2.5 top-2 z-20 font-mono text-xs text-emerald/75" aria-hidden="true">
        +
      </span>
      <span className="pointer-events-none absolute bottom-2 left-2.5 z-20 font-mono text-xs text-emerald/75" aria-hidden="true">
        +
      </span>
      <span className="pointer-events-none absolute bottom-2 right-2.5 z-20 font-mono text-xs text-emerald/75" aria-hidden="true">
        +
      </span>

      {/* Top coordinate metadata */}
      <div className="pointer-events-none absolute inset-x-6 top-2.5 z-20 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-ink-muted">
        <span>{locationLabel}</span>
        <span className="text-emerald">4:5</span>
      </div>

      {showImage && safeSrc ? (
        <img
          src={safeSrc}
          alt={`${fullName} portrait`}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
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
            className="mb-5 h-32 w-32 text-emerald/85 transition-transform duration-500 group-hover:scale-105"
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
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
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
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center bg-telemetry-grid px-4 text-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 320 180"
            className="absolute inset-0 h-full w-full opacity-40"
            fill="none"
          >
            <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <line x1="160" y1="0" x2="160" y2="180" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <circle cx="160" cy="90" r="42" stroke="rgba(16,185,129,0.5)" strokeWidth="1" />
            <circle cx="160" cy="90" r="68" stroke="rgba(56,189,248,0.28)" strokeWidth="1" />
          </svg>
          <span className="relative z-10 rounded border border-emerald/35 bg-surface/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald">
            {category}
          </span>
        </div>
      )}
    </div>
  );
}
