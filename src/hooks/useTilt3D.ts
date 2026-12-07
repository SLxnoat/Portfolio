import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

export interface UseTilt3DOptions {
  maxTilt?: number;
  perspective?: number;
  scale?: number;
  disabled?: boolean;
}

export interface Tilt3DState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  isHovered: boolean;
}

export interface UseTilt3DResult {
  tilt: Tilt3DState;
  style: CSSProperties;
  isReducedMotion: boolean;
  handlers: {
    onMouseMove: (event: MouseEvent<HTMLElement>) => void;
    onMouseLeave: () => void;
  };
}

const INITIAL_TILT: Tilt3DState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  isHovered: false,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

/**
 * Provides GPU-composited 3D pointer tilt (rotateX/rotateY) and specular glare
 * coordinates with rAF throttling and prefers-reduced-motion support.
 */
export function useTilt3D({
  maxTilt = 6,
  perspective = 1000,
  scale = 1.015,
  disabled = false,
}: UseTilt3DOptions = {}): UseTilt3DResult {
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(getPrefersReducedMotion);
  const [tilt, setTilt] = useState<Tilt3DState>(INITIAL_TILT);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    setIsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const onMouseMove = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (disabled || isReducedMotion) return;

      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const normX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const normY = clamp((event.clientY - rect.top) / rect.height, 0, 1);

      const nextRotateY = Math.round((normX - 0.5) * 2 * maxTilt * 100) / 100;
      const nextRotateX = Math.round((0.5 - normY) * 2 * maxTilt * 100) / 100;
      const nextGlareX = Math.round(normX * 1000) / 10;
      const nextGlareY = Math.round(normY * 1000) / 10;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setTilt({
          rotateX: nextRotateX,
          rotateY: nextRotateY,
          glareX: nextGlareX,
          glareY: nextGlareY,
          isHovered: true,
        });
      });
    },
    [disabled, isReducedMotion, maxTilt],
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setTilt(INITIAL_TILT);
  }, []);

  const active = !(disabled || isReducedMotion);
  const currentScale = active && tilt.isHovered ? scale : 1;

  const style: CSSProperties = {
    transform: active
      ? `perspective(${perspective}px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${currentScale}, ${currentScale}, 1)`
      : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: tilt.isHovered ? 'transform 120ms ease-out' : 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
    transformStyle: 'preserve-3d',
    willChange: active ? 'transform' : 'auto',
    ['--glare-x' as string]: `${tilt.glareX}%`,
    ['--glare-y' as string]: `${tilt.glareY}%`,
  };

  return {
    tilt: active ? tilt : INITIAL_TILT,
    style,
    isReducedMotion,
    handlers: {
      onMouseMove,
      onMouseLeave,
    },
  };
}
