import { useState } from 'react';
import { validateUrl } from '../utils/sanitize';

interface AvatarFrameProps {
  avatarUrl: string | null;
  fullName: string;
  monogram: string;
  locationLabel?: string;
  isAvailable?: boolean;
}

export function AvatarFrame({
  avatarUrl,
  fullName,
  monogram,
  locationLabel = 'SYS // NODE_01',
  isAvailable = true,
}: AvatarFrameProps) {
  const [imgError, setImgError] = useState(false);
  const safeSrc = validateUrl(avatarUrl);
  const showImage = Boolean(safeSrc && !imgError);

  return (
    <div className="preserve-3d group relative mx-auto aspect-[4/5] w-full max-w-[360px] rounded-xl border border-white/10 bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-colors hover:border-emerald/45">
      {/* Z-Plane 15: Background wireframe rings */}
      <div className="z-plane-15 pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden="true">
        <div className="absolute inset-0 bg-telemetry-grid opacity-70" />
        <svg viewBox="0 0 300 375" className="h-full w-full opacity-30" fill="none">
          <circle cx="150" cy="187" r="105" stroke="rgba(16,185,129,0.45)" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="150" cy="187" r="140" stroke="rgba(56,189,248,0.28)" strokeWidth="1" />
        </svg>
      </div>

      {/* Z-Plane 35: Monogram SVG or Uploaded Portrait */}
      <div className="z-plane-35 relative h-full w-full overflow-hidden rounded-xl">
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
            className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
            role="img"
            aria-label={`${fullName} geometric monogram placeholder`}
          >
            <svg viewBox="0 0 120 120" className="mb-5 h-32 w-32 text-emerald/90" fill="none" aria-hidden="true">
              <polygon
                points="60,8 108,34 108,86 60,112 12,86 12,34"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="rgba(16,185,129,0.08)"
              />
              <polygon
                points="60,22 96,42 96,78 60,98 24,78 24,42"
                stroke="rgba(56,189,248,0.5)"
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

      {/* Z-Plane 55: Corner crosshairs, coordinate header & floating telemetry chip */}
      <div className="z-plane-55 pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="absolute left-2.5 top-2 font-mono text-xs text-emerald/85">+</span>
        <span className="absolute right-2.5 top-2 font-mono text-xs text-emerald/85">+</span>
        <span className="absolute bottom-2 left-2.5 font-mono text-xs text-emerald/85">+</span>
        <span className="absolute bottom-2 right-2.5 font-mono text-xs text-emerald/85">+</span>

        <div className="absolute inset-x-6 top-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          <span className="truncate">{locationLabel}</span>
          <span className="text-emerald">4:5</span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-md border border-white/15 bg-canvas/85 px-3 py-1.5 font-mono text-[10px] backdrop-blur-md">
          <span className="text-ink-secondary">Z-DEPTH // 3D_STAGE</span>
          <span className={isAvailable ? 'text-emerald' : 'text-ink-muted'}>
            {isAvailable ? 'ONLINE' : 'STANDBY'}
          </span>
        </div>
      </div>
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
          <svg viewBox="0 0 320 180" className="absolute inset-0 h-full w-full opacity-40" fill="none">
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
