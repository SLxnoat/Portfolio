import { useEffect, type DependencyList, type RefObject } from 'react';
import { animate, stagger } from 'animejs';

export interface UseAnimeSequenceOptions {
  selector?: string;
  translateY?: number;
  duration?: number;
  staggerMs?: number;
  delay?: number;
  disabled?: boolean;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

/**
 * Orchestrates staggered Anime.js entrance animations on matching child elements
 * inside a container ref, respecting prefers-reduced-motion and cleaning up on unmount.
 */
export function useAnimeSequence(
  containerRef: RefObject<HTMLElement | null>,
  {
    selector = '[data-anime]',
    translateY = 18,
    duration = 620,
    staggerMs = 75,
    delay = 0,
    disabled = false,
  }: UseAnimeSequenceOptions = {},
  deps: DependencyList = [],
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    if (disabled || getPrefersReducedMotion()) {
      targets.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0)';
      });
      return;
    }

    const anim = animate(targets, {
      opacity: [0, 1],
      translateY: [translateY, 0],
      duration,
      delay: stagger(staggerMs, { start: delay }),
      ease: 'outCubic',
    });

    return () => {
      anim.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, delay, disabled, duration, selector, staggerMs, translateY, ...deps]);
}
