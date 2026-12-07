import { useEffect, useState, type CSSProperties } from 'react';

export interface UseParallaxOptions {
  scrollFactor?: number;
  pointerStrength?: number;
  maxOffset?: number;
  enablePointer?: boolean;
  disabled?: boolean;
}

export interface ParallaxLayerOffset {
  x: number;
  y: number;
  style: CSSProperties;
}

export interface ParallaxOffset {
  x: number;
  y: number;
  style: CSSProperties;
  far: ParallaxLayerOffset;
  mid: ParallaxLayerOffset;
  near: ParallaxLayerOffset;
  isReducedMotion: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

function makeLayer(x: number, y: number, active: boolean): ParallaxLayerOffset {
  return {
    x,
    y,
    style: {
      transform: `translate3d(${x}px, ${y}px, 0)`,
      willChange: active ? 'transform' : 'auto',
    },
  };
}

/**
 * Computes bounded GPU-composited translate3d parallax offsets (far/mid/near)
 * using passive listeners throttled with requestAnimationFrame.
 */
export function useParallax({
  scrollFactor = 0.15,
  pointerStrength = 6,
  maxOffset = 18,
  enablePointer = false,
  disabled = false,
}: UseParallaxOptions = {}): ParallaxOffset {
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(getPrefersReducedMotion);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setIsReducedMotion(event.matches);
    };

    setIsReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    if (disabled || isReducedMotion) {
      setOffset({ x: 0, y: 0 });
      return;
    }

    let rafId: number | null = null;
    let latestScrollY = window.scrollY || 0;
    let latestPointerX = 0;
    let latestPointerY = 0;

    const flush = () => {
      rafId = null;
      const scrollOffset = clamp(-(latestScrollY * scrollFactor), -maxOffset, maxOffset);
      const pointerX = enablePointer ? clamp(latestPointerX * pointerStrength, -maxOffset, maxOffset) : 0;
      const pointerY = enablePointer ? clamp(latestPointerY * pointerStrength, -maxOffset, maxOffset) : 0;

      const nextX = Math.round(pointerX * 100) / 100;
      const nextY = Math.round(clamp(scrollOffset + pointerY, -maxOffset, maxOffset) * 100) / 100;

      setOffset((prev) => (prev.x === nextX && prev.y === nextY ? prev : { x: nextX, y: nextY }));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(flush);
    };

    const handleScroll = () => {
      latestScrollY = window.scrollY || 0;
      scheduleUpdate();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!enablePointer || event.pointerType === 'touch') return;
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      latestPointerX = (event.clientX / width - 0.5) * 2;
      latestPointerY = (event.clientY / height - 0.5) * 2;
      scheduleUpdate();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    if (enablePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (enablePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [disabled, enablePointer, isReducedMotion, maxOffset, pointerStrength, scrollFactor]);

  const active = !(disabled || isReducedMotion);
  const effectiveX = active ? offset.x : 0;
  const effectiveY = active ? offset.y : 0;

  return {
    x: effectiveX,
    y: effectiveY,
    isReducedMotion,
    style: {
      transform: `translate3d(${effectiveX}px, ${effectiveY}px, 0)`,
      willChange: active ? 'transform' : 'auto',
    },
    far: makeLayer(Math.round(effectiveX * 0.5 * 100) / 100, Math.round(effectiveY * 0.5 * 100) / 100, active),
    mid: makeLayer(effectiveX, effectiveY, active),
    near: makeLayer(Math.round(effectiveX * 1.45 * 100) / 100, Math.round(effectiveY * 1.45 * 100) / 100, active),
  };
}
