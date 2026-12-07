import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useParallax } from '../hooks/useParallax';

describe('useParallax', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('computes bounded translate3d offsets on scroll', () => {
    Object.defineProperty(window, 'scrollY', { value: 200, writable: true, configurable: true });
    const { result } = renderHook(() => useParallax({ scrollFactor: 0.1, maxOffset: 15 }));

    expect(result.current.y).toBe(-15);
    expect(result.current.style.transform).toBe('translate3d(0px, -15px, 0)');
  });

  it('returns zeroed offsets when prefers-reduced-motion: reduce is active', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    Object.defineProperty(window, 'scrollY', { value: 500, writable: true, configurable: true });
    const { result } = renderHook(() => useParallax({ scrollFactor: 0.2, maxOffset: 20 }));

    expect(result.current.isReducedMotion).toBe(true);
    expect(result.current.x).toBe(0);
    expect(result.current.y).toBe(0);
    expect(result.current.style.transform).toBe('translate3d(0px, 0px, 0)');
  });

  it('cleans up scroll/pointer listeners and rAF handles on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useParallax({ enablePointer: true }));

    act(() => {
      unmount();
    });

    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
  });
});
