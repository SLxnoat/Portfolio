import { act, renderHook } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTilt3D } from '../hooks/useTilt3D';

describe('useTilt3D', () => {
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

  it('computes bounded rotateX/rotateY and resets on mouseLeave', () => {
    const { result } = renderHook(() => useTilt3D({ maxTilt: 8 }));

    const mockEvent = {
      clientX: 200,
      clientY: 0,
      currentTarget: {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
      },
    } as unknown as MouseEvent<HTMLElement>;

    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
    });

    expect(result.current.tilt.isHovered).toBe(true);
    expect(result.current.tilt.rotateY).toBe(8);
    expect(result.current.tilt.rotateX).toBe(8);
    expect(result.current.tilt.glareX).toBe(100);
    expect(result.current.tilt.glareY).toBe(0);

    act(() => {
      result.current.handlers.onMouseLeave();
    });

    expect(result.current.tilt.isHovered).toBe(false);
    expect(result.current.tilt.rotateX).toBe(0);
    expect(result.current.tilt.rotateY).toBe(0);
  });

  it('disables 3D tilt when prefers-reduced-motion: reduce is active', () => {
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

    const { result } = renderHook(() => useTilt3D({ maxTilt: 8 }));

    const mockEvent = {
      clientX: 200,
      clientY: 0,
      currentTarget: {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
      },
    } as unknown as MouseEvent<HTMLElement>;

    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
    });

    expect(result.current.isReducedMotion).toBe(true);
    expect(result.current.tilt.rotateX).toBe(0);
    expect(result.current.tilt.rotateY).toBe(0);
    expect(result.current.tilt.isHovered).toBe(false);
  });

  it('cleans up pending animation frame on unmount', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 42);

    const { result, unmount } = renderHook(() => useTilt3D());
    const mockEvent = {
      clientX: 50,
      clientY: 50,
      currentTarget: {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
      },
    } as unknown as MouseEvent<HTMLElement>;

    act(() => {
      result.current.handlers.onMouseMove(mockEvent);
      unmount();
    });

    expect(cancelSpy).toHaveBeenCalledWith(42);
  });
});
